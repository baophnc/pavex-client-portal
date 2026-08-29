import { getClientErrorDetails } from "@/lib/auth/client-error";
import {
  type MerchantPickupAddress,
  type MerchantPickupAddressInput,
  parseMerchantPickupAddress,
  parseMerchantPickupAddresses,
} from "@/lib/merchants/contracts";

export class PickupAddressRequestError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "PickupAddressRequestError";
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
    throw new PickupAddressRequestError(
      "Không thể kết nối máy chủ. Vui lòng kiểm tra mạng và thử lại.",
      "NETWORK_ERROR",
      0,
    );
  }

  const payload = response.status === 204
    ? null
    : ((await response.json().catch(() => null)) as unknown);

  if (!response.ok) {
    const error = getClientErrorDetails(
      response,
      payload,
      "PICKUP_ADDRESS_FAILED",
      "Không thể xử lý điểm lấy hàng. Vui lòng thử lại.",
    );

    throw new PickupAddressRequestError(error.message, error.code, error.status);
  }

  return payload;
}

function record(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

export async function getMerchantPickupAddresses(): Promise<
  MerchantPickupAddress[]
> {
  const payload = record(await request("/api/merchant/pickup-addresses"));
  const addresses = parseMerchantPickupAddresses(payload?.pickupAddresses);

  if (!addresses) {
    throw new PickupAddressRequestError(
      "Phản hồi điểm lấy hàng không hợp lệ.",
      "INVALID_RESPONSE",
      502,
    );
  }

  return addresses;
}

export async function createMerchantPickupAddress(
  input: MerchantPickupAddressInput,
): Promise<MerchantPickupAddress> {
  const payload = record(await request("/api/merchant/pickup-addresses", {
    method: "POST",
    body: JSON.stringify(input),
  }));
  const address = parseMerchantPickupAddress(payload?.pickupAddress);

  if (!address) {
    throw new PickupAddressRequestError(
      "Điểm lấy hàng vừa tạo trả về không hợp lệ.",
      "INVALID_RESPONSE",
      502,
    );
  }

  return address;
}

export async function updateMerchantPickupAddress(
  addressId: string,
  input: MerchantPickupAddressInput,
): Promise<MerchantPickupAddress> {
  const payload = record(await request(
    `/api/merchant/pickup-addresses/${encodeURIComponent(addressId)}`,
    { method: "PUT", body: JSON.stringify(input) },
  ));
  const address = parseMerchantPickupAddress(payload?.pickupAddress);

  if (!address) {
    throw new PickupAddressRequestError(
      "Điểm lấy hàng cập nhật trả về không hợp lệ.",
      "INVALID_RESPONSE",
      502,
    );
  }

  return address;
}

export async function deleteMerchantPickupAddress(addressId: string) {
  await request(`/api/merchant/pickup-addresses/${encodeURIComponent(addressId)}`, {
    method: "DELETE",
  });
}

export async function setDefaultMerchantPickupAddress(addressId: string) {
  await request(
    `/api/merchant/pickup-addresses/${encodeURIComponent(addressId)}/default`,
    { method: "PATCH" },
  );
}
