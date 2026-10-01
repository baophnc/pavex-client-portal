"use client";

import {
  AlertCircleIcon,
  BoxIcon,
  CalendarClockIcon,
  CircleDollarSignIcon,
  CopyIcon,
  LoaderCircleIcon,
  MapPinIcon,
  PackageCheckIcon,
  PrinterIcon,
  RouteIcon,
  ShieldAlertIcon,
  TruckIcon,
  UserRoundIcon,
  XCircleIcon,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Button, buttonVariants } from "@/components/ui/button";
import {
  ShipmentRequestError,
  getShipmentDetail,
  requestShipmentCancellation,
} from "@/features/shipments/api/shipments";
import { ShipmentEditForm } from "@/features/shipments/components/shipment-edit-form";
import type { Shipment, ShipmentAddress } from "@/lib/shipments/contracts";
import {
  formatCurrency,
  formatDateTime,
  goodsCategoryLabels,
  parcelStatusLabels,
  shipmentCollectionStatusLabels,
  shipmentLifecycleStatusLabels,
  shipmentServiceLevelLabels,
  shipmentStatusLabels,
} from "@/lib/shipments/presentation";
import { cn } from "@/lib/utils";

function AddressCard({ title, address }: { title: string; address: ShipmentAddress }) {
  return (
    <section className="rounded-2xl border bg-card p-5">
      <div className="flex items-center gap-3">
        <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <UserRoundIcon className="size-4.5" />
        </span>
        <h2 className="font-heading text-lg font-black">{title}</h2>
      </div>
      <dl className="mt-5 grid gap-3 text-sm">
        <Row label="Liên hệ" value={address.contactName} />
        <Row label="Điện thoại" value={address.contactPhone} />
        <Row label="Địa chỉ" value={address.addressLine} />
        <Row label="Tỉnh/Thành" value={`${address.provinceName} (${address.provinceCode})`} />
        <Row label="Phường/Xã" value={`${address.wardName} (${address.wardCode})`} />
      </dl>
    </section>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-[6.5rem_1fr] gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-semibold">{value}</dd>
    </div>
  );
}

function CollectionSection({ shipment }: { shipment: Shipment }) {
  const { collection } = shipment;
  return (
    <section className="rounded-3xl border bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <CircleDollarSignIcon className="size-5 text-primary" />
          <h2 className="font-heading text-xl font-black">Thu tiền</h2>
        </div>
        <span className={cn(
          "rounded-full px-3 py-1 text-xs font-black",
          collection.status === "COLLECTED" && "bg-emerald-100 text-emerald-700",
          collection.status === "PENDING" && "bg-primary/10 text-primary",
          (collection.status === "NOT_REQUIRED" || collection.status === "VOIDED") && "bg-muted text-muted-foreground",
        )}>
          {shipmentCollectionStatusLabels[collection.status] ?? collection.status}
        </span>
      </div>
      <dl className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <InfoBox label="Người nhận trả" value={formatCurrency(collection.amountToCollect)} />
        <InfoBox label="Trong đó tiền thu hộ" value={formatCurrency(collection.codAmount)} />
        <InfoBox label="Trong đó cước người nhận trả" value={formatCurrency(collection.recipientShippingFee)} />
        <InfoBox label="Merchant trả cước" value={formatCurrency(collection.merchantShippingFee)} />
      </dl>
      {collection.collectedAmount !== null && collection.collectedAt ? (
        <p className="mt-4 text-sm text-muted-foreground">
          Bưu tá đã thu {formatCurrency(collection.collectedAmount)} lúc {formatDateTime(collection.collectedAt)}.
        </p>
      ) : collection.status === "PENDING" ? (
        <p className="mt-4 text-sm text-muted-foreground">
          Bưu tá thu một lần khi giao thành công kiện đầu tiên.
          {shipment.shippingFeePayer === "RECIPIENT" ? " Nếu phải hoàn hàng, cước chuyển sang merchant." : ""}
        </p>
      ) : null}
    </section>
  );
}

function DetailContent({ shipment, onUpdated }: { shipment: Shipment; onUpdated: (shipment: Shipment) => void }) {
  const [showCancel, setShowCancel] = useState(false);
  const [reason, setReason] = useState("");
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);

  async function copyCode(code: string) {
    await navigator.clipboard.writeText(code);
    toast.success("Đã sao chép mã PAVEX");
  }

  async function cancel() {
    if (!reason.trim()) {
      setCancelError("Vui lòng nhập lý do hủy đơn.");
      return;
    }

    setIsCancelling(true);
    setCancelError(null);
    try {
      const updated = await requestShipmentCancellation(shipment.trackingCode, reason.trim());
      onUpdated(updated);
      setShowCancel(false);
      toast.success("Đã hủy vận đơn");
    } catch (error) {
      setCancelError(error instanceof ShipmentRequestError ? error.message : "Không thể hủy vận đơn.");
    } finally {
      setIsCancelling(false);
    }
  }

  return (
    <div className="grid gap-6">
      <section className="overflow-hidden rounded-3xl border bg-card shadow-sm">
        <div className="flex flex-col gap-5 bg-surface-subtle p-5 sm:flex-row sm:items-start sm:justify-between sm:p-7">
          <div>
            <p className="text-xs font-black tracking-[0.14em] text-muted-foreground uppercase">Mã vận đơn</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <h1 className="break-all font-mono text-xl font-black text-primary sm:text-3xl">{shipment.trackingCode}</h1>
              <Button type="button" variant="ghost" size="icon" aria-label="Sao chép mã vận đơn" onClick={() => void copyCode(shipment.trackingCode)}>
                <CopyIcon />
              </Button>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              Tạo lúc {formatDateTime(shipment.createdAt)} · {shipmentLifecycleStatusLabels[shipment.lifecycleStatus]}
            </p>
          </div>
          <div className="sm:text-right">
            <p className="text-xs font-black tracking-[0.14em] text-muted-foreground uppercase">Trạng thái</p>
            <p className="mt-2 font-heading text-xl font-black text-primary">{shipmentStatusLabels[shipment.status] ?? shipment.status}</p>
            <div className="mt-3 flex flex-wrap gap-2 sm:justify-end">
              <Link href={`/shipments/${shipment.trackingCode}/labels`} className={buttonVariants({ size: "sm" })}>
                <PrinterIcon /> In nhãn kiện
              </Link>
              <Link href={`/tracking?code=${shipment.trackingCode}`} className={buttonVariants({ size: "sm", variant: "outline" })}>
                Mở trang tracking
              </Link>
            </div>
          </div>
        </div>
        <div className="grid gap-4 border-t p-5 sm:grid-cols-2 sm:p-7 lg:grid-cols-4">
          <Metric icon={TruckIcon} label="Dịch vụ" value={shipmentServiceLevelLabels[shipment.pricing.serviceLevel]} />
          <Metric icon={CircleDollarSignIcon} label="Cước vận chuyển" value={formatCurrency(shipment.pricing.shippingFee)} />
          <Metric icon={PackageCheckIcon} label="Thu người nhận" value={formatCurrency(shipment.collection.amountToCollect)} />
          <Metric icon={CalendarClockIcon} label="Thời gian dự kiến" value={`${shipment.pricing.estimatedMinDays}–${shipment.pricing.estimatedMaxDays} ngày`} />
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <AddressCard title="Người gửi" address={shipment.sender} />
        <AddressCard title="Người nhận" address={shipment.recipient} />
      </div>

      <section className="rounded-3xl border bg-card p-5 sm:p-6">
        <h2 className="font-heading text-xl font-black">Thông tin vận đơn</h2>
        <dl className="mt-5 grid gap-4 sm:grid-cols-2">
          <InfoBox label="Mã đơn của shop" value={shipment.merchantReference || "Chưa có"} />
          <InfoBox label="Người trả cước" value={shipment.shippingFeePayer === "SENDER" ? "Người gửi" : "Người nhận"} />
          <InfoBox label="Ghi chú" value={shipment.note || "Chưa có ghi chú"} wide />
          {shipment.cancellationReason ? (
            <InfoBox label="Lý do hủy" value={shipment.cancellationReason} wide />
          ) : null}
        </dl>
      </section>

      <CollectionSection shipment={shipment} />

      <section className="rounded-3xl border bg-card p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <RouteIcon className="size-5 text-primary" />
          <h2 className="font-heading text-xl font-black">Bưu cục phụ trách</h2>
        </div>
        {/* Merchants only need to know which offices handle the parcel, not the routing internals. */}
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Office label="Bưu cục nhận hàng" name={shipment.routing.originHubName} />
          <Office label="Bưu cục giao hàng" name={shipment.routing.destinationHubName} />
        </div>
      </section>

      <section className="rounded-3xl border bg-card p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <BoxIcon className="size-5 text-primary" />
          <h2 className="font-heading text-xl font-black">Kiện hàng ({shipment.parcels.length})</h2>
        </div>
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          {shipment.parcels.map((parcel) => (
            <article key={parcel.code} className="rounded-2xl border bg-background p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <button type="button" className="font-mono text-sm font-black text-primary hover:underline" onClick={() => void copyCode(parcel.code)}>{parcel.code}</button>
                  <p className="mt-1 text-sm font-bold">{parcel.description}</p>
                </div>
                <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary">{parcelStatusLabels[parcel.status] ?? parcel.status}</span>
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                <SmallMetric label="Loại" value={goodsCategoryLabels[parcel.category] ?? parcel.category} />
                <SmallMetric label="Số lượng" value={`${parcel.quantity}`} />
                <SmallMetric label="Tính cước" value={`${parcel.chargeableWeightKg} kg`} />
                <SmallMetric label="Kích thước" value={`${parcel.lengthCm}×${parcel.widthCm}×${parcel.heightCm}`} />
              </dl>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-3xl border bg-card p-5 sm:p-6">
        <h2 className="font-heading text-xl font-black">Lịch sử vận đơn</h2>
        {shipment.timeline.length ? (
          <ol className="mt-6 grid gap-0">
            {[...shipment.timeline].reverse().map((event, index, events) => (
              <li key={`${event.code}-${event.occurredAt}-${event.parcelCode ?? "shipment"}`} className="relative grid grid-cols-[2.5rem_1fr] gap-4 pb-7 last:pb-0">
                {index < events.length - 1 ? <span className="absolute top-10 bottom-0 left-[1.22rem] w-px bg-border" /> : null}
                <span className="relative z-10 flex size-10 items-center justify-center rounded-full border bg-background text-primary"><MapPinIcon className="size-4" /></span>
                <div className="pt-1">
                  <p className="font-bold">{shipmentStatusLabels[event.status] ?? event.status}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{event.description}</p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {formatDateTime(event.occurredAt)}
                    {event.locationName ? ` · ${event.locationName}` : ""}
                    {event.parcelCode ? ` · ${event.parcelCode}` : ""}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <p className="mt-4 text-sm text-muted-foreground">Chưa có mốc hành trình mới.</p>
        )}
      </section>

      {shipment.status === "AWAITING_PICKUP" && shipment.lifecycleStatus === "ACTIVE" ? (
        <ShipmentEditForm shipment={shipment} onUpdated={onUpdated} />
      ) : null}

      {shipment.status === "AWAITING_PICKUP" ? (
        <section className="rounded-3xl border border-destructive/20 bg-destructive/5 p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <ShieldAlertIcon className="mt-0.5 size-5 text-destructive" />
            <div className="flex-1">
              <h2 className="font-black text-destructive">Hủy vận đơn</h2>
              <p className="mt-1 text-sm text-muted-foreground">Bạn chỉ có thể hủy trước khi Pavex nhận kiện hàng.</p>
              {!showCancel ? (
                <Button type="button" variant="destructive" className="mt-4" onClick={() => setShowCancel(true)}><XCircleIcon /> Hủy đơn này</Button>
              ) : (
                <div className="mt-4 grid gap-3">
                  <textarea value={reason} maxLength={500} rows={3} placeholder="Lý do hủy" className="w-full rounded-xl border bg-background px-3.5 py-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/40" onChange={(event) => setReason(event.target.value)} />
                  {cancelError ? <p className="text-sm text-destructive">{cancelError}</p> : null}
                  <div className="flex gap-2">
                    <Button type="button" variant="destructive" disabled={isCancelling} onClick={() => void cancel()}>{isCancelling ? <LoaderCircleIcon className="animate-spin" /> : <XCircleIcon />} Xác nhận hủy</Button>
                    <Button type="button" variant="outline" disabled={isCancelling} onClick={() => setShowCancel(false)}>Giữ lại đơn</Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}

function Metric({ icon: Icon, label, value }: { icon: typeof TruckIcon; label: string; value: string }) {
  return <div className="rounded-2xl border bg-background p-4"><Icon className="size-5 text-primary" /><p className="mt-3 text-xs text-muted-foreground">{label}</p><p className="mt-1 text-sm font-black">{value}</p></div>;
}

function Office({ label, name }: { label: string; name: string }) {
  return <div className="rounded-2xl bg-muted p-4"><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 font-bold">{name}</p></div>;
}

function InfoBox({ label, value, wide = false }: { label: string; value: string; wide?: boolean }) {
  return <div className={`rounded-2xl bg-muted p-4 ${wide ? "sm:col-span-2" : ""}`}><dt className="text-xs text-muted-foreground">{label}</dt><dd className="mt-1 whitespace-pre-wrap break-words text-sm font-bold">{value}</dd></div>;
}

function SmallMetric({ label, value }: { label: string; value: string }) {
  return <div><dt className="text-muted-foreground">{label}</dt><dd className="mt-1 font-bold">{value}</dd></div>;
}

export function ShipmentDetail({ shipmentId }: { shipmentId: string }) {
  const [shipment, setShipment] = useState<Shipment | null>(null);
  const [error, setError] = useState<ShipmentRequestError | null>(null);

  useEffect(() => {
    let cancelled = false;
    void getShipmentDetail(shipmentId)
      .then((data) => { if (!cancelled) setShipment(data); })
      .catch((reason) => {
        if (!cancelled) setError(reason instanceof ShipmentRequestError
          ? reason
          : new ShipmentRequestError("Không thể tải vận đơn.", "REQUEST_FAILED", 500));
      });
    return () => { cancelled = true; };
  }, [shipmentId]);

  if (error) {
    return (
      <div className="rounded-3xl border border-destructive/20 bg-destructive/5 p-8 text-center">
        <AlertCircleIcon className="mx-auto size-8 text-destructive" />
        <p className="mt-3 text-sm text-destructive">{error.message}</p>
        <Link href={error.code === "UNAUTHENTICATED" ? "/login" : error.code === "MERCHANT_REQUIRED" ? "/merchant/onboarding" : "/shipments"} className={buttonVariants({ size: "lg", className: "mt-5" })}>Tiếp tục</Link>
      </div>
    );
  }

  if (!shipment) {
    return <div className="flex items-center justify-center rounded-3xl border bg-card py-24 text-muted-foreground"><LoaderCircleIcon className="mr-2 size-5 animate-spin" /> Đang tải vận đơn…</div>;
  }

  return <DetailContent shipment={shipment} onUpdated={setShipment} />;
}
