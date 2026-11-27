import pytest
from httpx import ASGITransport, AsyncClient

from app.main import app


@pytest.mark.asyncio
async def test_health_check_endpoint():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        response = await client.get("/api/v1/health")
        # In test environment, DB or Redis might be offline if containers aren't running locally,
        # but the response envelope MUST match conventions.
        data = response.json()
        if response.status_code == 200:
            assert "data" in data
            assert data["data"]["status"] == "ok"
        else:
            assert response.status_code == 503
            assert "error" in data
            assert data["error"]["code"] == "service_unavailable"


@pytest.mark.asyncio
async def test_request_id_middleware():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        custom_id = "custom-uuid-12345"
        response = await client.get("/api/v1/health", headers={"X-Request-Id": custom_id})
        assert response.headers.get("X-Request-Id") == custom_id


@pytest.mark.asyncio
async def test_sanctum_csrf_cookie_endpoint():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        response = await client.get("/sanctum/csrf-cookie")
        assert response.status_code == 204
        assert "XSRF-TOKEN" in response.cookies


@pytest.mark.asyncio
async def test_not_found_error_envelope():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        response = await client.get("/api/v1/non-existent-route")
        assert response.status_code == 404
        data = response.json()
        assert "error" in data
        assert data["error"]["code"] == "not_found"


@pytest.mark.asyncio
async def test_storage_static_files_served():
    from app.db.generate_media import ensure_media_assets

    ensure_media_assets()
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        product_res = await client.get("/storage/products/lg-gram-16-pro-1.webp")
        assert product_res.status_code == 200
        assert product_res.headers.get("content-type", "").startswith("image/webp")

        legacy_svg_res = await client.get("/storage/products/lg-gram-16-pro/front.svg")
        assert legacy_svg_res.status_code == 200
        assert "svg" in legacy_svg_res.headers.get("content-type", "")

        brand_res = await client.get("/storage/brands/apple.svg")
        assert brand_res.status_code == 200
        assert "svg" in brand_res.headers.get("content-type", "")
