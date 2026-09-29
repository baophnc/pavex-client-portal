/**
 * Shipment contacts (sender pickup points and recipients) must be reachable on a
 * 10-digit Vietnamese number, matching the Shipment API. Pickup addresses use the
 * same rule so a saved pickup point can always become a shipment sender.
 */
export function normalizeShipmentPhone(phone: string) {
  const compact = phone.trim().replace(/[().\s-]/g, "");

  if (/^\+84\d{9}$/.test(compact)) {
    return `0${compact.slice(3)}`;
  }

  if (/^84\d{9}$/.test(compact)) {
    return `0${compact.slice(2)}`;
  }

  return compact;
}

export function isShipmentPhone(phone: string) {
  return /^0\d{9}$/.test(normalizeShipmentPhone(phone));
}

export const shipmentPhoneRequirement =
  "số điện thoại Việt Nam 10 chữ số (ví dụ 0912345678)";
