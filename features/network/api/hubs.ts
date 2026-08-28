import {
  parsePublicHubPage,
  type PublicHubPage,
  type PublicHubType,
} from "@/lib/network/contracts";

type ErrorPayload = { error?: { code?: unknown; message?: unknown } };

export class HubDirectoryError extends Error {
  constructor(
    message: string,
    public readonly code: string,
  ) {
    super(message);
    this.name = "HubDirectoryError";
  }
}

export async function findHubs(options: {
  query?: string;
  provinceCode?: string;
  type?: PublicHubType;
  offset?: number;
  limit?: number;
  signal?: AbortSignal;
} = {}): Promise<PublicHubPage> {
  const search = new URLSearchParams({
    offset: String(options.offset ?? 0),
    limit: String(options.limit ?? 24),
  });

  if (options.query) search.set("query", options.query);
  if (options.provinceCode) search.set("provinceCode", options.provinceCode);
  if (options.type) search.set("type", options.type);

  let response: Response;

  try {
    response = await fetch(`/api/network/hubs?${search}`, {
      credentials: "same-origin",
      signal: options.signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }

    throw new HubDirectoryError(
      "Không thể kết nối dịch vụ tìm hub.",
      "NETWORK_ERROR",
    );
  }

  const payload = (await response.json().catch(() => null)) as unknown;

  if (!response.ok) {
    const error = payload as ErrorPayload;
    throw new HubDirectoryError(
      typeof error?.error?.message === "string"
        ? error.error.message
        : "Chưa thể tải danh sách hub.",
      typeof error?.error?.code === "string"
        ? error.error.code
        : "REQUEST_FAILED",
    );
  }

  if (
    typeof payload !== "object" ||
    payload === null ||
    !("page" in payload)
  ) {
    throw invalidResponse();
  }

  const page = parsePublicHubPage(payload.page);
  if (!page) throw invalidResponse();
  return page;
}

function invalidResponse() {
  return new HubDirectoryError(
    "Danh sách hub trả về không hợp lệ.",
    "INVALID_RESPONSE",
  );
}
