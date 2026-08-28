import {
  type PricingQuote,
  type PricingQuoteInput,
  parsePricingQuote,
} from "@/lib/pricing/contracts";

type ErrorPayload = {
  error?: {
    code?: unknown;
    message?: unknown;
  };
};

export class PricingRequestError extends Error {
  constructor(
    message: string,
    public readonly code: string,
  ) {
    super(message);
    this.name = "PricingRequestError";
  }
}

export async function requestPricingQuote(
  input: PricingQuoteInput,
): Promise<PricingQuote> {
  let response: Response;

  try {
    response = await fetch("/api/pricing/quotes", {
      method: "POST",
      credentials: "same-origin",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input),
    });
  } catch {
    throw new PricingRequestError(
      "Không thể kết nối máy chủ. Vui lòng kiểm tra mạng và thử lại.",
      "NETWORK_ERROR",
    );
  }

  const payload = (await response.json().catch(() => null)) as
    | (ErrorPayload & { quote?: unknown })
    | null;

  if (!response.ok) {
    const message = payload?.error?.message;
    const code = payload?.error?.code;

    throw new PricingRequestError(
      typeof message === "string"
        ? message
        : "Chưa thể tính cước. Vui lòng thử lại.",
      typeof code === "string" ? code : "REQUEST_FAILED",
    );
  }

  const quote = parsePricingQuote(payload?.quote);

  if (!quote) {
    throw new PricingRequestError(
      "Kết quả báo giá trả về không hợp lệ.",
      "INVALID_RESPONSE",
    );
  }

  return quote;
}
