export type ClientErrorDetails = {
  code: string;
  message: string;
  status: number;
  retryAfterSeconds: number | null;
};

type ErrorPayload = {
  error?: {
    code?: unknown;
    message?: unknown;
  };
};

export function getClientErrorDetails(
  response: Response,
  payload: unknown,
  fallbackCode: string,
  fallbackMessage: string,
): ClientErrorDetails {
  const error = payload as ErrorPayload;
  const retryAfterSeconds = parseRetryAfterSeconds(
    response.headers.get("retry-after"),
  );
  const message =
    typeof error?.error?.message === "string"
      ? error.error.message
      : fallbackMessage;

  const code =
    typeof error?.error?.code === "string"
      ? error.error.code
      : fallbackCode;

  if (code === "UNAUTHENTICATED" && typeof window !== "undefined") {
    window.dispatchEvent(new Event("pavex:session-expired"));
  }

  return {
    code,
    message:
      response.status === 429 && retryAfterSeconds !== null
        ? `${message} Bạn có thể thử lại sau ${retryAfterSeconds} giây.`
        : message,
    status: response.status,
    retryAfterSeconds,
  };
}

export function parseRetryAfterSeconds(value: string | null) {
  if (!value) {
    return null;
  }

  const seconds = Number(value);

  if (Number.isFinite(seconds) && seconds >= 0) {
    return Math.ceil(seconds);
  }

  const retryAt = Date.parse(value);

  if (!Number.isFinite(retryAt)) {
    return null;
  }

  return Math.max(0, Math.ceil((retryAt - Date.now()) / 1_000));
}
