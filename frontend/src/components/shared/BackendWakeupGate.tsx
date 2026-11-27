import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { AlertCircle, RotateCcw } from 'lucide-react';
import { useLocation } from 'react-router';
import { PickwiseLogo } from '@/components/shared/PickwiseLogo';
import { AiMark } from '@/components/shared/VerdictPanel';
import { Button } from '@/components/ui/button';
import { checkBackendHealth } from '@/lib/backend-health';
import { cn } from '@/lib/utils';

type GateStatus = 'checking' | 'waking' | 'ready' | 'error';

const DEFAULT_OVERLAY_DELAY_MS = 450;
const DEFAULT_REQUEST_TIMEOUT_MS = 5000;
const DEFAULT_RETRY_INTERVAL_MS = 3000;
const DEFAULT_BACKOFF_INTERVAL_MS = 5000;
const DEFAULT_BACKOFF_AFTER_MS = 30_000;
const DEFAULT_SLOW_MESSAGE_AFTER_MS = 12_000;
const DEFAULT_MAX_WAIT_MS = 90_000;
const FADE_OUT_DURATION_MS = 280;

const BYPASS_ROUTE_PREFIXES = ['/preview/verdict'];

export interface BackendWakeupGateProps {
  children: ReactNode;
  overlayDelayMs?: number;
  requestTimeoutMs?: number;
  retryIntervalMs?: number;
  backoffIntervalMs?: number;
  backoffAfterMs?: number;
  slowMessageAfterMs?: number;
  maxWaitMs?: number;
}

export function BackendWakeupGate({
  children,
  overlayDelayMs = DEFAULT_OVERLAY_DELAY_MS,
  requestTimeoutMs = DEFAULT_REQUEST_TIMEOUT_MS,
  retryIntervalMs = DEFAULT_RETRY_INTERVAL_MS,
  backoffIntervalMs = DEFAULT_BACKOFF_INTERVAL_MS,
  backoffAfterMs = DEFAULT_BACKOFF_AFTER_MS,
  slowMessageAfterMs = DEFAULT_SLOW_MESSAGE_AFTER_MS,
  maxWaitMs = DEFAULT_MAX_WAIT_MS,
}: BackendWakeupGateProps) {
  const queryClient = useQueryClient();
  const location = useLocation();
  const isBypassedRoute = BYPASS_ROUTE_PREFIXES.some((prefix) =>
    location.pathname.startsWith(prefix),
  );

  const [status, setStatus] = useState<GateStatus>(() =>
    isBypassedRoute ? 'ready' : 'checking',
  );
  const [isVisible, setIsVisible] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const [isExtendedWait, setIsExtendedWait] = useState(false);
  const [attemptCount, setAttemptCount] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [retryCycle, setRetryCycle] = useState(0);

  const startedAtRef = useRef<number>(0);
  const showedOverlayRef = useRef(false);
  const isPolling =
    !isBypassedRoute && (status === 'checking' || status === 'waking');

  const triggerRetry = useCallback(() => {
    setIsExtendedWait(false);
    setAttemptCount(0);
    setElapsedSeconds(0);
    setIsExiting(false);
    setStatus('waking');
    setIsVisible(true);
    showedOverlayRef.current = true;
    setRetryCycle((cycle) => cycle + 1);
  }, []);

  useEffect(() => {
    if (!isPolling) {
      return;
    }

    let cancelled = false;
    const abortController = new AbortController();
    let retryTimerId: number | undefined;
    let exitTimerId: number | undefined;

    startedAtRef.current = Date.now();

    const delayTimerId = window.setTimeout(() => {
      if (cancelled) return;
      showedOverlayRef.current = true;
      setStatus((prev) => (prev === 'checking' ? 'waking' : prev));
      setIsVisible(true);
    }, overlayDelayMs);

    const elapsedTimerId = window.setInterval(() => {
      if (cancelled) return;
      const elapsed = Date.now() - startedAtRef.current;
      setElapsedSeconds(Math.floor(elapsed / 1000));
      if (elapsed >= slowMessageAfterMs) {
        setIsExtendedWait(true);
      }
    }, 1000);

    async function runCheck() {
      if (cancelled) return;

      setAttemptCount((prev) => prev + 1);
      const result = await checkBackendHealth(
        requestTimeoutMs,
        abortController.signal,
      );

      if (cancelled) return;

      if (result.ok) {
        window.clearTimeout(delayTimerId);
        window.clearInterval(elapsedTimerId);

        if (showedOverlayRef.current) {
          void queryClient.invalidateQueries();
          setIsExiting(true);
          exitTimerId = window.setTimeout(() => {
            if (cancelled) return;
            setIsVisible(false);
            setIsExiting(false);
            setStatus('ready');
          }, FADE_OUT_DURATION_MS);
        } else {
          setIsVisible(false);
          setStatus('ready');
        }
        return;
      }

      const elapsed = Date.now() - startedAtRef.current;
      if (elapsed >= maxWaitMs) {
        window.clearTimeout(delayTimerId);
        window.clearInterval(elapsedTimerId);
        showedOverlayRef.current = true;
        setIsVisible(true);
        setStatus('error');
        return;
      }

      // First failure should immediately reveal the waking screen
      showedOverlayRef.current = true;
      setStatus('waking');
      setIsVisible(true);
      if (elapsed >= slowMessageAfterMs) {
        setIsExtendedWait(true);
      }

      const nextInterval =
        elapsed >= backoffAfterMs ? backoffIntervalMs : retryIntervalMs;
      retryTimerId = window.setTimeout(() => {
        void runCheck();
      }, nextInterval);
    }

    void runCheck();

    return () => {
      cancelled = true;
      abortController.abort();
      window.clearTimeout(delayTimerId);
      window.clearTimeout(retryTimerId);
      window.clearTimeout(exitTimerId);
      window.clearInterval(elapsedTimerId);
    };
  }, [
    isPolling,
    retryCycle,
    overlayDelayMs,
    requestTimeoutMs,
    retryIntervalMs,
    backoffIntervalMs,
    backoffAfterMs,
    slowMessageAfterMs,
    maxWaitMs,
    queryClient,
  ]);

  const showGate = !isBypassedRoute && isVisible && status !== 'ready';

  return (
    <>
      {children}

      {showGate && (
        <div
          role={status === 'error' ? 'alertdialog' : 'status'}
          aria-live="polite"
          aria-busy={status !== 'error'}
          aria-labelledby="wakeup-heading"
          aria-describedby="wakeup-description"
          className={cn(
            'fixed inset-0 z-50 flex items-center justify-center bg-background/95 p-4 backdrop-blur-md transition-opacity duration-300',
            isExiting ? 'pointer-events-none opacity-0' : 'opacity-100',
          )}
        >
          <div className="w-full max-w-md rounded-surface border border-border bg-card p-6 text-center shadow-float sm:p-8">
            <div className="flex justify-center">
              <PickwiseLogo />
            </div>

            {status === 'error' ? (
              <div className="mt-6 flex flex-col items-center">
                <div className="flex size-12 items-center justify-center rounded-2xl border border-negative/30 bg-negative-subtle text-negative">
                  <AlertCircle className="size-6" aria-hidden="true" />
                </div>

                <h2
                  id="wakeup-heading"
                  className="mt-4 font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl"
                >
                  Unable to reach the server right now.
                </h2>

                <p
                  id="wakeup-description"
                  className="mt-2 text-sm leading-relaxed text-muted-foreground"
                >
                  Our server took longer than expected to wake up. Please check
                  your connection and try again.
                </p>

                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <Button
                    type="button"
                    size="lg"
                    onClick={triggerRetry}
                    className="gap-2 rounded-control"
                  >
                    <RotateCcw className="size-4" aria-hidden="true" />
                    <span>Retry</span>
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="lg"
                    onClick={() => {
                      setIsVisible(false);
                      setStatus('ready');
                    }}
                    className="rounded-control text-muted-foreground"
                  >
                    Dismiss
                  </Button>
                </div>
              </div>
            ) : (
              <div className="mt-6 flex flex-col items-center">
                {/* Animated Pickwise Emblem */}
                <div className="relative flex size-14 items-center justify-center">
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 animate-ping rounded-2xl bg-accent/20"
                  />
                  <div className="relative flex size-14 items-center justify-center rounded-2xl border border-accent/40 bg-verdict-surface shadow-xs">
                    <AiMark className="size-6 text-accent" />
                  </div>
                </div>

                <h2
                  id="wakeup-heading"
                  className="mt-5 font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl"
                >
                  {isExtendedWait
                    ? 'Still waking up — almost there.'
                    : "Just a moment! We're getting things ready for you."}
                </h2>

                <p
                  id="wakeup-description"
                  className="mt-2 text-sm leading-relaxed text-muted-foreground"
                >
                  {isExtendedWait
                    ? "Free-tier hosting can take up to 45 seconds after inactivity. Hang tight, we'll connect automatically."
                    : 'Our server is waking up. This usually takes a few seconds. Please wait while we establish a connection.'}
                </p>

                {/* Indeterminate Progress Bar */}
                <div
                  aria-hidden="true"
                  className="mt-6 h-1.5 w-full overflow-hidden rounded-full bg-muted"
                >
                  <div className="h-full w-2/5 animate-wakeup-progress rounded-full bg-accent" />
                </div>

                {/* Live Connection Status Metadata */}
                <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-border/70 bg-muted/50 px-3 py-1 text-xs text-muted-foreground tabular-nums">
                  <span className="size-1.5 animate-pulse rounded-full bg-accent" />
                  <span>
                    Checking server status
                    {attemptCount > 1 ? ` · Attempt ${attemptCount}` : ''}
                    {elapsedSeconds > 0 ? ` · ${elapsedSeconds}s` : ''}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
