import {
  type MerchantProfile,
  type MerchantProfileInput,
  parseMerchantProfile,
} from "@/lib/merchants/contracts";

type ErrorPayload = {
  error?: {
    code?: unknown;
    message?: unknown;
  };
};

export class MerchantRequestError extends Error {
  constructor(
    message: string,
    public readonly code: string,
  ) {
    super(message);
    this.name = "MerchantRequestError";
  }
}

async function request(path: string, init?: RequestInit) {
  let response: Response;

  try {
    response = await fetch(path, {
      ...init,
      credentials: "same-origin",
      headers:
        init?.body === undefined
          ? init?.headers
          : { "content-type": "application/json", ...init.headers },
    });
  } catch {
    throw new MerchantRequestError(
      "Không thể kết nối máy chủ. Vui lòng kiểm tra mạng và thử lại.",
      "NETWORK_ERROR",
    );
  }

  const payload = (await response.json().catch(() => null)) as unknown;

  if (!response.ok) {
    const errorPayload = payload as ErrorPayload;
    const code = errorPayload?.error?.code;
    const message = errorPayload?.error?.message;

    throw new MerchantRequestError(
      typeof message === "string"
        ? message
        : "Không thể xử lý đơn đăng ký mở shop. Vui lòng thử lại.",
      typeof code === "string" ? code : "REQUEST_FAILED",
    );
  }

  return payload;
}

function merchantFromPayload(
  payload: unknown,
  nullable: true,
): MerchantProfile | null;
function merchantFromPayload(
  payload: unknown,
  nullable?: false,
): MerchantProfile;
function merchantFromPayload(payload: unknown, nullable = false) {
  if (
    typeof payload !== "object" ||
    payload === null ||
    !("merchant" in payload)
  ) {
    throw new MerchantRequestError(
      "Phản hồi từ máy chủ không hợp lệ. Vui lòng thử lại.",
      "INVALID_RESPONSE",
    );
  }

  if (nullable && payload.merchant === null) {
    return null;
  }

  const merchant = parseMerchantProfile(payload.merchant);

  if (!merchant) {
    throw new MerchantRequestError(
      "Phản hồi từ máy chủ không hợp lệ. Vui lòng thử lại.",
      "INVALID_RESPONSE",
    );
  }

  return merchant;
}

function notifyAccountChanged() {
  window.dispatchEvent(new Event("pavex:session-updated"));
}

export async function getMerchantApplication(): Promise<MerchantProfile | null> {
  return merchantFromPayload(await request("/api/merchant/profile"), true);
}

export async function createMerchantApplication(input: MerchantProfileInput) {
  const merchant = merchantFromPayload(
    await request("/api/merchant/profile", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  );
  notifyAccountChanged();
  return merchant;
}

export async function updateMerchantApplication(input: MerchantProfileInput) {
  const merchant = merchantFromPayload(
    await request("/api/merchant/profile", {
      method: "PUT",
      body: JSON.stringify(input),
    }),
  );
  notifyAccountChanged();
  return merchant;
}

export async function resubmitMerchantApplication() {
  const merchant = merchantFromPayload(
    await request("/api/merchant/profile/submit-verification", {
      method: "POST",
    }),
  );
  notifyAccountChanged();
  return merchant;
}
