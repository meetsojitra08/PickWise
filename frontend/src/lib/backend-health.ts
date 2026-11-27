const BACKEND_URL =
  (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/+$/, '') ??
  '';

export const HEALTH_CHECK_URL = BACKEND_URL
  ? `${BACKEND_URL}/api/v1/health`
  : '/api/v1/health';

export interface HealthCheckResult {
  ok: boolean;
  status: number | null;
}

/**
 * Probe the backend /api/v1/health endpoint with a bounded timeout.
 * Returns `{ ok: true, status: 200 }` when the API, DB, and Redis are ready.
 */
export async function checkBackendHealth(
  timeoutMs = 5000,
  externalSignal?: AbortSignal,
): Promise<HealthCheckResult> {
  const controller = new AbortController();
  let timedOut = false;

  const timeoutId = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const handleExternalAbort = () => {
    controller.abort();
  };

  if (externalSignal) {
    if (externalSignal.aborted) {
      window.clearTimeout(timeoutId);
      return { ok: false, status: null };
    }
    externalSignal.addEventListener('abort', handleExternalAbort, {
      once: true,
    });
  }

  try {
    const response = await fetch(HEALTH_CHECK_URL, {
      method: 'GET',
      cache: 'no-store',
      headers: {
        Accept: 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      },
      signal: controller.signal,
    });

    return {
      ok: response.ok,
      status: response.status,
    };
  } catch {
    return {
      ok: false,
      status: timedOut ? 408 : null,
    };
  } finally {
    window.clearTimeout(timeoutId);
    externalSignal?.removeEventListener('abort', handleExternalAbort);
  }
}
