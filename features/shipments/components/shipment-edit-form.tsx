"use client";

import { LoaderCircleIcon, PencilIcon, SaveIcon } from "lucide-react";
import { type FormEvent, useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getMerchantPickupAddresses } from "@/features/merchants/api/pickup-addresses";
import { ShipmentRequestError, requestShipmentUpdate } from "@/features/shipments/api/shipments";
import type { MerchantPickupAddress } from "@/lib/merchants/contracts";
import type { Shipment, UpdateShipmentInput } from "@/lib/shipments/contracts";
import { isShipmentPhone, normalizeShipmentPhone } from "@/lib/shipments/phone";

const selectClassName =
  "h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm outline-none transition-shadow focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-50";

type Draft = {
  recipientName: string;
  recipientPhone: string;
  recipientAddressLine: string;
  note: string;
  merchantReference: string;
  pickupAddressId: string;
};

function draftOf(shipment: Shipment): Draft {
  return {
    recipientName: shipment.recipient.contactName,
    recipientPhone: shipment.recipient.contactPhone,
    recipientAddressLine: shipment.recipient.addressLine,
    note: shipment.note ?? "",
    merchantReference: shipment.merchantReference ?? "",
    pickupAddressId: shipment.pickupAddressId ?? "",
  };
}

/** Only the fields that differ from the shipment, so an untouched form sends nothing. */
function changesOf(shipment: Shipment, draft: Draft): UpdateShipmentInput {
  const before = draftOf(shipment);
  const changes: UpdateShipmentInput = {};
  if (draft.recipientName.trim() !== before.recipientName) changes.recipientName = draft.recipientName.trim();
  if (normalizeShipmentPhone(draft.recipientPhone) !== before.recipientPhone) changes.recipientPhone = draft.recipientPhone.trim();
  if (draft.recipientAddressLine.trim() !== before.recipientAddressLine) changes.recipientAddressLine = draft.recipientAddressLine.trim();
  if (draft.note.trim() !== before.note) changes.note = draft.note.trim();
  if (draft.merchantReference.trim() !== before.merchantReference) changes.merchantReference = draft.merchantReference.trim();
  if (draft.pickupAddressId && draft.pickupAddressId !== before.pickupAddressId) changes.pickupAddressId = draft.pickupAddressId;
  return changes;
}

/**
 * Edits a shipment before Pavex picks it up. Ward, COD and parcels change the price and route,
 * so for those the shop cancels and creates the shipment again.
 */
export function ShipmentEditForm({ shipment, onUpdated }: { shipment: Shipment; onUpdated: (shipment: Shipment) => void }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(() => draftOf(shipment));
  const [pickups, setPickups] = useState<MerchantPickupAddress[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    getMerchantPickupAddresses()
      // Only points in the same ward keep the price and the route.
      .then((items) => {
        if (!cancelled) {
          setPickups(items.filter((item) =>
            item.provinceCode === shipment.sender.provinceCode && item.wardCode === shipment.sender.wardCode,
          ));
        }
      })
      .catch(() => {
        if (!cancelled) setPickups([]);
      });
    return () => {
      cancelled = true;
    };
  }, [open, shipment.sender.provinceCode, shipment.sender.wardCode]);

  function update(patch: Partial<Draft>) {
    setDraft((current) => ({ ...current, ...patch }));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!draft.recipientName.trim() || !draft.recipientAddressLine.trim()) {
      setError("Tên và địa chỉ người nhận không được để trống.");
      return;
    }
    if (!isShipmentPhone(draft.recipientPhone)) {
      setError("Số điện thoại người nhận chưa đúng.");
      return;
    }
    const changes = changesOf(shipment, draft);
    if (!Object.keys(changes).length) {
      setOpen(false);
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const updated = await requestShipmentUpdate(shipment.trackingCode, changes);
      onUpdated(updated);
      setDraft(draftOf(updated));
      setOpen(false);
      toast.success("Đã cập nhật vận đơn");
    } catch (reason) {
      setError(reason instanceof ShipmentRequestError ? reason.message : "Không thể cập nhật vận đơn.");
    } finally {
      setSaving(false);
    }
  }

  if (!open) {
    return (
      <section className="rounded-3xl border bg-card p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-heading text-xl font-black">Sửa vận đơn</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Trước khi Pavex nhận hàng, bạn sửa được thông tin liên hệ và địa chỉ chi tiết của người nhận, ghi chú,
              mã đơn của shop và điểm lấy hàng cùng phường. Đổi phường, tiền thu hộ hay kiện hàng thì cần huỷ và tạo đơn mới.
            </p>
          </div>
          <Button type="button" variant="outline" onClick={() => { setDraft(draftOf(shipment)); setError(null); setOpen(true); }}>
            <PencilIcon /> Sửa đơn
          </Button>
        </div>
      </section>
    );
  }

  return (
    <form onSubmit={(event) => void submit(event)} className="rounded-3xl border bg-card p-5 sm:p-6">
      <h2 className="font-heading text-xl font-black">Sửa vận đơn</h2>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <Field id="edit-recipient-name" label="Tên người nhận">
          <Input id="edit-recipient-name" value={draft.recipientName} maxLength={120} onChange={(event) => update({ recipientName: event.target.value })} />
        </Field>
        <Field id="edit-recipient-phone" label="Số điện thoại người nhận">
          <Input id="edit-recipient-phone" inputMode="tel" value={draft.recipientPhone} maxLength={20} onChange={(event) => update({ recipientPhone: event.target.value })} />
        </Field>
        <Field id="edit-recipient-address" label="Địa chỉ chi tiết" hint={`${shipment.recipient.wardName}, ${shipment.recipient.provinceName} (không đổi được)`} wide>
          <Input id="edit-recipient-address" value={draft.recipientAddressLine} maxLength={500} onChange={(event) => update({ recipientAddressLine: event.target.value })} />
        </Field>
        <Field id="edit-merchant-reference" label="Mã đơn của shop" hint="Để trống để xoá mã.">
          <Input id="edit-merchant-reference" value={draft.merchantReference} maxLength={100} onChange={(event) => update({ merchantReference: event.target.value })} />
        </Field>
        <Field id="edit-pickup" label="Điểm lấy hàng" hint={`Chỉ các điểm ở ${shipment.sender.wardName}.`}>
          <select id="edit-pickup" className={selectClassName} value={draft.pickupAddressId} onChange={(event) => update({ pickupAddressId: event.target.value })}>
            {!draft.pickupAddressId || !pickups.some((item) => item.id === draft.pickupAddressId) ? (
              <option value={draft.pickupAddressId}>{shipment.sender.contactName} · {shipment.sender.addressLine}</option>
            ) : null}
            {pickups.map((item) => (
              <option key={item.id} value={item.id}>{item.name} · {item.addressLine}</option>
            ))}
          </select>
        </Field>
        <Field id="edit-note" label="Ghi chú" wide>
          <textarea
            id="edit-note"
            value={draft.note}
            maxLength={1000}
            rows={3}
            className="w-full rounded-xl border bg-background px-3.5 py-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
            onChange={(event) => update({ note: event.target.value })}
          />
        </Field>
      </div>
      {error ? <p role="alert" className="mt-4 text-sm text-destructive">{error}</p> : null}
      <div className="mt-5 flex flex-wrap gap-2">
        <Button type="submit" disabled={saving}>
          {saving ? <LoaderCircleIcon className="animate-spin" /> : <SaveIcon />} Lưu thay đổi
        </Button>
        <Button type="button" variant="outline" disabled={saving} onClick={() => setOpen(false)}>Huỷ bỏ</Button>
      </div>
    </form>
  );
}

function Field({ id, label, hint, wide = false, children }: { id: string; label: string; hint?: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <div className={wide ? "grid gap-2 sm:col-span-2" : "grid gap-2"}>
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}
