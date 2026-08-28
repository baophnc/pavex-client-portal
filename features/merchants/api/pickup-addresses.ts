import { getClientErrorDetails } from "@/lib/auth/client-error";
import {
  type MerchantPickupAddress,
  parseMerchantPickupAddresses,
} from "@/lib/merchants/contracts";

export async function getMerchantPickupAddresses(): Promise<
  MerchantPickupAddress[]
> {
  const response = await fetch("/api/merchant/pickup-addresses", {
    credentials: "same-origin",
  });
  const payload = (await response.json().catch(() => null)) as unknown;

  if (!response.ok) {
    const error = getClientErrorDetails(
      response,
      payload,
      "PICKUP_ADDRESSES_FAILED",
      "Không thể tải địa chỉ lấy hàng.",
    );
    throw new Error(error.message);
  }

  if (
    typeof payload !== "object" ||
    payload === null ||
    !("pickupAddresses" in payload)
  ) {
    throw new Error("Phản hồi địa chỉ lấy hàng không hợp lệ.");
  }

  const addresses = parseMerchantPickupAddresses(payload.pickupAddresses);

  if (!addresses) {
    throw new Error("Phản hồi địa chỉ lấy hàng không hợp lệ.");
  }

  return addresses;
}
