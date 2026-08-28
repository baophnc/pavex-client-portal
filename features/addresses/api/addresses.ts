import {
  type AddressInput,
  type CreateAddressInput,
  type Province,
  type UserAddress,
  type Ward,
  parseProvinces,
  parseUserAddress,
  parseUserAddresses,
  parseWards,
} from "@/lib/addresses/contracts";

type ErrorPayload = {
  error?: {
    code?: unknown;
    message?: unknown;
  };
};

export class AddressRequestError extends Error {
  constructor(
    message: string,
    public readonly code: string,
  ) {
    super(message);
    this.name = "AddressRequestError";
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
    throw new AddressRequestError(
      "Không thể kết nối máy chủ. Vui lòng kiểm tra mạng và thử lại.",
      "NETWORK_ERROR",
    );
  }

  const payload = response.status === 204
    ? null
    : ((await response.json().catch(() => null)) as unknown);

  if (!response.ok) {
    const errorPayload = payload as ErrorPayload;
    const code = errorPayload?.error?.code;
    const message = errorPayload?.error?.message;

    throw new AddressRequestError(
      typeof message === "string"
        ? message
        : "Không thể xử lý địa chỉ. Vui lòng thử lại.",
      typeof code === "string" ? code : "REQUEST_FAILED",
    );
  }

  return payload;
}

function recordPayload(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

export async function getAddresses(): Promise<UserAddress[]> {
  const payload = recordPayload(await request("/api/addresses"));
  const addresses = parseUserAddresses(payload?.addresses);

  if (!addresses) {
    throw new AddressRequestError(
      "Danh sách địa chỉ trả về không hợp lệ.",
      "INVALID_RESPONSE",
    );
  }

  return addresses;
}

export async function getAddress(addressId: string): Promise<UserAddress> {
  const payload = recordPayload(
    await request(`/api/addresses/${encodeURIComponent(addressId)}`),
  );
  const address = parseUserAddress(payload?.address);

  if (!address) {
    throw invalidAddressResponse("Chi tiết địa chỉ trả về không hợp lệ.");
  }

  return address;
}

export async function createAddress(input: CreateAddressInput) {
  const payload = recordPayload(await request("/api/addresses", {
    method: "POST",
    body: JSON.stringify(input),
  }));
  const address = parseUserAddress(payload?.address);

  if (!address) {
    throw invalidAddressResponse("Địa chỉ vừa tạo trả về không hợp lệ.");
  }

  return address;
}

function invalidAddressResponse(message: string) {
  return new AddressRequestError(message, "INVALID_RESPONSE");
}

export async function updateAddress(addressId: string, input: AddressInput) {
  const payload = recordPayload(
    await request(`/api/addresses/${encodeURIComponent(addressId)}`, {
      method: "PUT",
      body: JSON.stringify(input),
    }),
  );
  const address = parseUserAddress(payload?.address);

  if (!address) {
    throw new AddressRequestError(
      "Địa chỉ cập nhật trả về không hợp lệ.",
      "INVALID_RESPONSE",
    );
  }

  return address;
}

export async function deleteAddress(addressId: string) {
  await request(`/api/addresses/${encodeURIComponent(addressId)}`, {
    method: "DELETE",
  });
}

export async function setDefaultAddress(addressId: string) {
  await request(`/api/addresses/${encodeURIComponent(addressId)}/default`, {
    method: "PATCH",
  });
}

export async function getProvinces(): Promise<Province[]> {
  const payload = recordPayload(await request("/api/locations/provinces"));
  const provinces = parseProvinces(payload?.provinces);

  if (!provinces) {
    throw new AddressRequestError(
      "Danh sách tỉnh/thành trả về không hợp lệ.",
      "INVALID_RESPONSE",
    );
  }

  return provinces;
}

export async function getWards(provinceCode: string): Promise<Ward[]> {
  const payload = recordPayload(
    await request(
      `/api/locations/provinces/${encodeURIComponent(provinceCode)}/wards`,
    ),
  );
  const wards = parseWards(payload?.wards);

  if (!wards) {
    throw new AddressRequestError(
      "Danh sách phường/xã trả về không hợp lệ.",
      "INVALID_RESPONSE",
    );
  }

  return wards;
}
