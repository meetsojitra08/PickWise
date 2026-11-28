import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BackendWakeupGate } from './BackendWakeupGate';

function createTestQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function renderGate(
  initialRoute = '/',
  props?: Partial<React.ComponentProps<typeof BackendWakeupGate>>,
) {
  const queryClient = createTestQueryClient();
  const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');

  const utils = render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialRoute]}>
        <BackendWakeupGate
          overlayDelayMs={20}
          retryIntervalMs={30}
          backoffIntervalMs={40}
          backoffAfterMs={80}
          slowMessageAfterMs={50}
          maxWaitMs={300}
          requestTimeoutMs={100}
          {...props}
        >
          <div data-testid="app-content">App Ready</div>
        </BackendWakeupGate>
      </MemoryRouter>
    </QueryClientProvider>,
  );

  return { ...utils, queryClient, invalidateSpy };
}

describe('BackendWakeupGate', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('does not show any notice when the backend responds quickly', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse({ data: { status: 'ok' } }),
    );

    renderGate('/');

    expect(screen.getByTestId('app-content')).toBeInTheDocument();
    await waitFor(() => {
      expect(globalThis.fetch).toHaveBeenCalledTimes(1);
    });
    expect(
      screen.queryByText(/Waking up live demo server/i),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText("Just a moment! We're getting things ready for you."),
    ).not.toBeInTheDocument();
  });

  it('shows non-blocking banner on / while waking up and auto-dismisses on recovery', async () => {
    let calls = 0;
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () => {
      calls += 1;
      if (calls < 3) {
        return jsonResponse(
          { error: { code: 'service_unavailable', message: 'Sleeping' } },
          503,
        );
      }
      return jsonResponse({ data: { status: 'ok' } });
    });

    const { invalidateSpy } = renderGate('/');

    expect(
      await screen.findByText(/Waking up live demo server/i),
    ).toBeInTheDocument();
    expect(screen.getByTestId('app-content')).toBeVisible();
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();

    await waitFor(() => {
      expect(screen.queryByRole('status')).not.toBeInTheDocument();
    });

    expect(calls).toBe(3);
    expect(invalidateSpy).toHaveBeenCalled();
  });

  it('shows full waiting overlay on /assistant and auto-dismisses on recovery', async () => {
    let calls = 0;
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () => {
      calls += 1;
      if (calls < 3) {
        return jsonResponse(
          { error: { code: 'service_unavailable', message: 'Sleeping' } },
          503,
        );
      }
      return jsonResponse({ data: { status: 'ok' } });
    });

    const { invalidateSpy } = renderGate('/assistant');

    expect(
      await screen.findByText(
        "Just a moment! We're getting things ready for you.",
      ),
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(
        screen.queryByText(
          "Just a moment! We're getting things ready for you.",
        ),
      ).not.toBeInTheDocument();
    });

    expect(calls).toBe(3);
    expect(invalidateSpy).toHaveBeenCalled();
    expect(screen.getByTestId('app-content')).toBeInTheDocument();
  });

  it('shows error state with Retry button after maxWaitMs and recovers on retry', async () => {
    const user = userEvent.setup();
    let shouldFail = true;

    vi.spyOn(globalThis, 'fetch').mockImplementation(async () => {
      if (shouldFail) {
        throw new TypeError('Failed to fetch');
      }
      return jsonResponse({ data: { status: 'ok' } });
    });

    renderGate('/assistant', { maxWaitMs: 60, retryIntervalMs: 25 });

    expect(
      await screen.findByText('Unable to reach the server right now.'),
    ).toBeInTheDocument();

    const retryBtn = screen.getByRole('button', { name: /Retry/i });
    expect(retryBtn).toBeInTheDocument();

    shouldFail = false;
    await user.click(retryBtn);

    await waitFor(() => {
      expect(
        screen.queryByText('Unable to reach the server right now.'),
      ).not.toBeInTheDocument();
    });
    expect(screen.getByTestId('app-content')).toBeInTheDocument();
  });

  it('bypasses health checks for standalone frontend routes like /preview/verdict', () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');

    renderGate('/preview/verdict');

    expect(screen.getByTestId('app-content')).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
