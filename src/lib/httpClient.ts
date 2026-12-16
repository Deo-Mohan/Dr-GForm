export class TokenExpiredError extends Error {
  constructor(message = 'Google session expired. Please reconnect account.') {
    super(message);
    this.name = 'TokenExpiredError';
  }
}

export class RateLimitError extends Error {
  retryAfterSeconds?: number;
  constructor(
    message = 'Google API rate limit reached. Please wait a moment and try again.',
    retryAfterSeconds?: number
  ) {
    super(message);
    this.name = 'RateLimitError';
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

interface RetryOptions {
  maxRetries?: number;
  baseDelayMs?: number;
  timeoutMs?: number;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function parseRetryAfterMs(headerValue: string | null): number | null {
  if (!headerValue) return null;
  const seconds = Number(headerValue);
  if (!Number.isNaN(seconds) && seconds >= 0) {
    return seconds * 1000;
  }
  const dateMs = Date.parse(headerValue);
  if (!Number.isNaN(dateMs)) {
    return Math.max(0, dateMs - Date.now());
  }
  return null;
}

/**
 * Simple client-side request pacer to avoid bursting Google API per-minute quotas.
 */
export class RequestPacer {
  private lastDispatchTime = 0;
  private queue: Promise<void> = Promise.resolve();
  private readonly minIntervalMs: number;

  constructor(minIntervalMs = 110) {
    this.minIntervalMs = minIntervalMs;
  }

  schedule<T>(task: () => Promise<T>): Promise<T> {
    const run = this.queue.then(async () => {
      const elapsed = Date.now() - this.lastDispatchTime;
      if (elapsed < this.minIntervalMs) {
        await sleep(this.minIntervalMs - elapsed);
      }
      this.lastDispatchTime = Date.now();
    });

    this.queue = run.catch(() => undefined);
    return run.then(task);
  }
}

export const googleApiPacer = new RequestPacer(110);

/**
 * Performs fetch with AbortController timeout, 401 detection, and exponential
 * backoff with jitter on HTTP 429 and transient 5xx responses.
 */
export async function fetchWithRetry(
  url: string,
  init: RequestInit,
  options: RetryOptions = {}
): Promise<Response> {
  const maxRetries = options.maxRetries ?? 3;
  const baseDelayMs = options.baseDelayMs ?? 800;
  const timeoutMs = options.timeoutMs ?? 15_000;

  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(url, {
        ...init,
        signal: controller.signal,
      });
      clearTimeout(timer);

      if (response.status === 401) {
        throw new TokenExpiredError();
      }

      const isRetryable =
        response.status === 429 ||
        response.status === 502 ||
        response.status === 503 ||
        response.status === 504;

      if (isRetryable && attempt < maxRetries) {
        const retryAfterMs = parseRetryAfterMs(
          response.headers.get('Retry-After')
        );
        const jitter = Math.floor(Math.random() * 300);
        const backoffMs =
          retryAfterMs ?? baseDelayMs * Math.pow(2, attempt) + jitter;
        await sleep(Math.min(backoffMs, 15_000));
        continue;
      }

      if (response.status === 429) {
        const retrySec = parseRetryAfterMs(
          response.headers.get('Retry-After')
        );
        throw new RateLimitError(
          'Google API rate limit reached after retries. Please wait a minute before syncing again.',
          retrySec ? Math.ceil(retrySec / 1000) : undefined
        );
      }

      if (!response.ok) {
        const body = await response.text().catch(() => '');
        if (response.status === 403 && body.toLowerCase().includes('disabled')) {
          throw new Error(
            'A required Google API (Drive, Forms, or Sheets) is not enabled in your Google Cloud Project.'
          );
        }
        throw new Error(
          `Google API error (${response.status}): ${body || response.statusText}`
        );
      }

      return response;
    } catch (err) {
      clearTimeout(timer);

      if (err instanceof TokenExpiredError || err instanceof RateLimitError) {
        throw err;
      }

      const isAbort =
        err instanceof DOMException && err.name === 'AbortError';
      lastError = isAbort
        ? new Error('Request timed out while contacting Google APIs.')
        : err instanceof Error
        ? err
        : new Error('Network error while contacting Google APIs.');

      if (attempt < maxRetries) {
        const jitter = Math.floor(Math.random() * 250);
        await sleep(baseDelayMs * Math.pow(2, attempt) + jitter);
        continue;
      }
    }
  }

  throw lastError ?? new Error('Request failed.');
}
