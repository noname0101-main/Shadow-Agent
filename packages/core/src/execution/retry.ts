/**
 * Classified API / model errors for retry and fallback decisions.
 */
export type ApiErrorKind =
  | "rate_limit"
  | "context_length"
  | "unsupported_parameter"
  | "server_error"
  | "auth_error"
  | "unknown";

export interface ClassifiedError {
  kind: ApiErrorKind;
  message: string;
  retryable: boolean;
  /** Strip unsupported params and retry (e.g. reasoning on a model). */
  stripReasoning?: boolean;
  /** Switch to a max-context model. */
  suggestMaxContext?: boolean;
  original: unknown;
}

const RATE_LIMIT = /\b(429|rate limit|too many requests|quota)\b/i;
const CONTEXT = /\b(context length|context window|maximum context|token limit|too long)\b/i;
const UNSUPPORTED = /\b(unsupported|not supported|invalid parameter|unknown parameter|reasoning)\b/i;
const SERVER = /\b(502|503|504|500|server error|overloaded|temporarily unavailable)\b/i;
const AUTH = /\b(401|403|unauthorized|invalid api key|authentication)\b/i;

/**
 * Classify an OpenRouter / agent error for retry and fallback logic.
 */
export function classifyApiError(err: unknown): ClassifiedError {
  const message = err instanceof Error ? err.message : String(err);
  const lower = message.toLowerCase();

  if (RATE_LIMIT.test(lower)) {
    return {
      kind: "rate_limit",
      message,
      retryable: true,
      original: err,
    };
  }

  if (CONTEXT.test(lower)) {
    return {
      kind: "context_length",
      message,
      retryable: true,
      suggestMaxContext: true,
      original: err,
    };
  }

  if (UNSUPPORTED.test(lower)) {
    return {
      kind: "unsupported_parameter",
      message,
      retryable: true,
      stripReasoning: /reasoning/i.test(lower),
      original: err,
    };
  }

  if (SERVER.test(lower)) {
    return {
      kind: "server_error",
      message,
      retryable: true,
      original: err,
    };
  }

  if (AUTH.test(lower)) {
    return {
      kind: "auth_error",
      message,
      retryable: false,
      original: err,
    };
  }

  return {
    kind: "unknown",
    message,
    retryable: false,
    original: err,
  };
}

/** Whether fallback to another model is appropriate for this error. */
export function shouldFallbackModel(classified: ClassifiedError, attempt: number): boolean {
  if (classified.kind === "auth_error") return false;
  if (classified.kind === "context_length" && attempt >= 1) return true;
  if (classified.kind === "unsupported_parameter" && attempt >= 1) return true;
  if (classified.kind === "rate_limit" && attempt >= 2) return true;
  if (classified.kind === "server_error" && attempt >= 2) return true;
  return false;
}

/** Compute exponential backoff delay in milliseconds. */
export function backoffDelayMs(attempt: number, baseMs = 1000, maxMs = 30_000): number {
  const exp = Math.min(maxMs, baseMs * 2 ** attempt);
  const jitter = Math.floor(Math.random() * 250);
  return exp + jitter;
}

export interface ExecutionAttempt {
  model: string;
  attempt: number;
  error?: ClassifiedError;
}

export interface ExecuteWithRetryOptions<T> {
  /** Primary model id. */
  model: string;
  /** Ordered fallback models after retries exhaust. */
  fallbackModels: string[];
  maxRetriesPerModel?: number;
  onAttempt?: (info: ExecutionAttempt) => void;
  /** Run one model call; throw on failure. */
  run: (model: string, attempt: number, opts: { stripReasoning: boolean }) => Promise<T>;
}

/**
 * Execute a model call with exponential backoff and automatic model fallback.
 */
export async function executeWithRetry<T>(
  options: ExecuteWithRetryOptions<T>,
): Promise<{ result: T; modelUsed: string }> {
  const maxRetries = options.maxRetriesPerModel ?? 3;
  const models = [options.model, ...options.fallbackModels.filter((m) => m !== options.model)];

  let stripReasoning = false;
  let lastError: ClassifiedError | undefined;

  for (const model of models) {
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      options.onAttempt?.({ model, attempt });

      try {
        const result = await options.run(model, attempt, { stripReasoning });
        return { result, modelUsed: model };
      } catch (err) {
        const classified = classifyApiError(err);
        lastError = classified;
        options.onAttempt?.({ model, attempt, error: classified });

        if (classified.stripReasoning) {
          stripReasoning = true;
        }

        if (!classified.retryable) {
          throw err instanceof Error ? err : new Error(classified.message);
        }

        if (shouldFallbackModel(classified, attempt)) {
          break;
        }

        if (attempt < maxRetries - 1) {
          await sleep(backoffDelayMs(attempt));
        }
      }
    }
  }

  throw new Error(
    lastError?.message ?? "All model attempts failed",
  );
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
