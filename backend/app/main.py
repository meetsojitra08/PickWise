import asyncio
import logging
import mimetypes
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from typing import Any, cast

from fastapi import FastAPI, Response
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.api.v1.router import api_v1_router
from app.core.config import settings
from app.core.exceptions import (
    AppException,
    app_exception_handler,
    generic_exception_handler,
    http_exception_handler,
    validation_exception_handler,
)
from app.core.middleware import CsrfMiddleware, RequestIdMiddleware
from app.core.security import generate_csrf_token
from app.db.generate_media import PUBLIC_STORAGE_DIR, ensure_media_assets
from app.db.seed import seed_if_empty
from app.db.session import engine

logger = logging.getLogger(__name__)


async def _background_startup_tasks() -> None:
    try:
        PUBLIC_STORAGE_DIR.mkdir(parents=True, exist_ok=True)
        await asyncio.to_thread(ensure_media_assets, PUBLIC_STORAGE_DIR)
        await seed_if_empty()
    except Exception:
        logger.exception("Background startup media/seed task failed")


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    startup_task = asyncio.create_task(_background_startup_tasks())
    try:
        yield
    finally:
        if not startup_task.done():
            startup_task.cancel()
        # Cleanup database engine connections on shutdown
        await engine.dispose()


app = FastAPI(
    title=settings.APP_NAME,
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
    lifespan=lifespan,
)

# Custom Middlewares
app.add_middleware(CsrfMiddleware)
app.add_middleware(RequestIdMiddleware)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["X-Request-Id"],
)

# Exception Handlers
app.add_exception_handler(AppException, cast(Any, app_exception_handler))
app.add_exception_handler(RequestValidationError, cast(Any, validation_exception_handler))
app.add_exception_handler(StarletteHTTPException, cast(Any, http_exception_handler))
app.add_exception_handler(Exception, cast(Any, generic_exception_handler))


# Laravel Sanctum CSRF compatibility route
@app.get("/sanctum/csrf-cookie")
@app.head("/sanctum/csrf-cookie")
async def sanctum_csrf_cookie(response: Response) -> Response:
    token = generate_csrf_token()
    response.status_code = 204
    is_secure = (
        settings.SESSION_COOKIE_SECURE
        if settings.SESSION_COOKIE_SECURE is not None
        else (settings.APP_ENV != "local" or settings.SESSION_COOKIE_SAMESITE == "none")
    )
    response.set_cookie(
        key=settings.XSRF_COOKIE_NAME,
        value=token,
        path="/",
        httponly=False,  # JavaScript in browser reads this to send X-XSRF-TOKEN header
        samesite=settings.SESSION_COOKIE_SAMESITE,
        secure=is_secure,
    )
    return response


# Framework health route
@app.get("/up", status_code=200)
async def up_check() -> dict[str, str]:
    return {"status": "ok"}


# Mount API V1 routes
app.include_router(api_v1_router, prefix="/api/v1")

# Ensure .webp is registered on minimal Linux containers (e.g. Debian slim)
mimetypes.add_type("image/webp", ".webp")

# Mount public storage files (product photos, brand/category assets)
PUBLIC_STORAGE_DIR.mkdir(parents=True, exist_ok=True)
app.mount("/storage", StaticFiles(directory=str(PUBLIC_STORAGE_DIR)), name="storage")
