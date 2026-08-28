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
  PencilIcon,
  PrinterIcon,
  RouteIcon,
  SaveIcon,
  ShieldAlertIcon,
  TruckIcon,
  UserRoundIcon,
  XCircleIcon,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ShipmentRequestError,
  getShipmentDetail,
  requestShipmentCancellation,
  updateShipmentMetadata,
} from "@/features/shipments/api/shipments";
import type { Shipment, ShipmentAddress } from "@/lib/shipments/contracts";
import {
  formatCurrency,
  formatDateTime,
  goodsCategoryLabels,
  parcelStageLabels,
  shipmentLifecycleStatusLabels,
  shipmentRouteLegStatusLabels,
  shipmentStatusLabels,
} from "@/lib/shipments/presentation";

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
        <Row label="Mã khu vực" value={`${address.provinceCode} / ${address.wardCode}`} />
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

function DetailContent({ shipment, onUpdated }: { shipment: Shipment; onUpdated: (shipment: Shipment) => void }) {
  const [showCancel, setShowCancel] = useState(false);
  const [reason, setReason] = useState("");
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [editingMetadata, setEditingMetadata] = useState(false);
  const [merchantReference, setMerchantReference] = useState(shipment.merchantReference ?? "");
  const [note, setNote] = useState(shipment.note ?? "");
  const [isSavingMetadata, setIsSavingMetadata] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  const canEditMetadata = shipment.lifecycleStatus === "Active" &&
    shipment.parcels.every((parcel) => parcel.stage === "AwaitingPickup");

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
      const updated = await requestShipmentCancellation(shipment.id, reason.trim());
      onUpdated(updated);
      setShowCancel(false);
      toast.success("Đã hủy vận đơn");
    } catch (error) {
      setCancelError(error instanceof ShipmentRequestError ? error.message : "Không thể hủy vận đơn.");
    } finally {
      setIsCancelling(false);
    }
  }

  function startEditingMetadata() {
    setMerchantReference(shipment.merchantReference ?? "");
    setNote(shipment.note ?? "");
    setEditError(null);
    setEditingMetadata(true);
  }

  function stopEditingMetadata() {
    setMerchantReference(shipment.merchantReference ?? "");
    setNote(shipment.note ?? "");
    setEditError(null);
    setEditingMetadata(false);
  }

  async function saveMetadata() {
    if (merchantReference.trim().length > 100 || note.trim().length > 1000) {
      setEditError("Mã tham chiếu tối đa 100 ký tự và ghi chú tối đa 1.000 ký tự.");
      return;
    }

    setIsSavingMetadata(true);
    setEditError(null);
    try {
      const updated = await updateShipmentMetadata(shipment.id, {
        merchantReference: merchantReference.trim() || null,
        note: note.trim() || null,
        version: shipment.version,
      });
      onUpdated(updated);
      setMerchantReference(updated.merchantReference ?? "");
      setNote(updated.note ?? "");
      setEditingMetadata(false);
      toast.success("Đã cập nhật thông tin vận đơn");
    } catch (error) {
      if (error instanceof ShipmentRequestError && error.status === 409) {
        try {
          const fresh = await getShipmentDetail(shipment.id);
          onUpdated(fresh);
          setMerchantReference(fresh.merchantReference ?? "");
          setNote(fresh.note ?? "");
          setEditingMetadata(false);
          toast.error(`${error.message} Dữ liệu mới nhất đã được tải lại.`);
          return;
        } catch {
          // Keep the original conflict visible if refreshing also fails.
        }
      }

      setEditError(error instanceof ShipmentRequestError ? error.message : "Không thể cập nhật vận đơn.");
    } finally {
      setIsSavingMetadata(false);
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
            <p className="mt-2 text-sm text-muted-foreground">Tạo lúc {formatDateTime(shipment.createdAt)} · {shipmentLifecycleStatusLabels[shipment.lifecycleStatus]}</p>
          </div>
          <div className="sm:text-right">
            <p className="text-xs font-black tracking-[0.14em] text-muted-foreground uppercase">Trạng thái</p>
            <p className="mt-2 font-heading text-xl font-black text-primary">{shipmentStatusLabels[shipment.status]}</p>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 sm:justify-end">
              <Link href={`/tracking?code=${shipment.trackingCode}`} className="text-sm font-bold text-primary hover:underline">Mở trang tracking</Link>
              <Link href={`/shipments/${shipment.id}/labels`} className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline"><PrinterIcon className="size-3.5" /> In nhãn kiện</Link>
            </div>
          </div>
        </div>
        <div className="grid gap-4 border-t p-5 sm:grid-cols-2 sm:p-7 lg:grid-cols-4">
          <Metric icon={TruckIcon} label="Dịch vụ" value={shipment.pricing.serviceLevel} />
          <Metric icon={CircleDollarSignIcon} label="Cước vận chuyển" value={formatCurrency(shipment.pricing.shippingFee)} />
          <Metric icon={PackageCheckIcon} label="Thu hộ COD" value={formatCurrency(shipment.pricing.codAmount)} />
          <Metric icon={CalendarClockIcon} label="Thời gian dự kiến" value={`${shipment.pricing.estimatedMinDays}–${shipment.pricing.estimatedMaxDays} ngày`} />
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <AddressCard title="Người gửi" address={shipment.sender} />
        <AddressCard title="Người nhận" address={shipment.recipient} />
      </div>

      <section className="rounded-3xl border bg-card p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="font-heading text-xl font-black">Thông tin Merchant</h2>
            <p className="mt-1 text-sm text-muted-foreground">Mã tham chiếu và ghi chú nội bộ đi cùng vận đơn.</p>
          </div>
          {canEditMetadata && !editingMetadata ? (
            <Button type="button" variant="outline" onClick={startEditingMetadata}>
              <PencilIcon /> Chỉnh sửa
            </Button>
          ) : null}
        </div>

        {editingMetadata ? (
          <div className="mt-5 grid gap-5">
            <label className="grid gap-2 text-sm font-semibold">
              <span>Mã tham chiếu Merchant</span>
              <Input
                value={merchantReference}
                maxLength={100}
                placeholder="Ví dụ: ORDER-SHOP-001"
                disabled={isSavingMetadata}
                onChange={(event) => setMerchantReference(event.target.value)}
              />
              <span className="text-xs font-normal text-muted-foreground">{merchantReference.length}/100 ký tự</span>
            </label>

            <label className="grid gap-2 text-sm font-semibold">
              <span>Ghi chú giao hàng</span>
              <textarea
                value={note}
                maxLength={1000}
                rows={4}
                placeholder="Ví dụ: Giao giờ hành chính"
                disabled={isSavingMetadata}
                className="w-full rounded-xl border bg-background px-3.5 py-3 text-sm font-normal outline-none focus-visible:ring-3 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-60"
                onChange={(event) => setNote(event.target.value)}
              />
              <span className="text-xs font-normal text-muted-foreground">{note.length}/1.000 ký tự</span>
            </label>

            {editError ? <p className="text-sm text-destructive">{editError}</p> : null}

            <div className="flex flex-wrap gap-2">
              <Button type="button" disabled={isSavingMetadata} onClick={() => void saveMetadata()}>
                {isSavingMetadata ? <LoaderCircleIcon className="animate-spin" /> : <SaveIcon />}
                Lưu thay đổi
              </Button>
              <Button type="button" variant="outline" disabled={isSavingMetadata} onClick={stopEditingMetadata}>Hủy chỉnh sửa</Button>
            </div>
          </div>
        ) : (
          <dl className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl bg-muted p-4">
              <dt className="text-xs text-muted-foreground">Mã tham chiếu Merchant</dt>
              <dd className="mt-1 break-words text-sm font-bold">{shipment.merchantReference || "Chưa có"}</dd>
            </div>
            <div className="rounded-2xl bg-muted p-4">
              <dt className="text-xs text-muted-foreground">Phiên bản dữ liệu</dt>
              <dd className="mt-1 text-sm font-bold">v{shipment.version}</dd>
            </div>
            <div className="rounded-2xl bg-muted p-4 sm:col-span-2">
              <dt className="text-xs text-muted-foreground">Ghi chú</dt>
              <dd className="mt-1 whitespace-pre-wrap break-words text-sm font-semibold">{shipment.note || "Chưa có ghi chú"}</dd>
            </div>
          </dl>
        )}

        {!canEditMetadata ? (
          <p className="mt-4 text-xs text-muted-foreground">Chỉ có thể sửa thông tin khi vận đơn còn hoạt động và Pavex chưa nhận bất kỳ kiện hàng nào.</p>
        ) : null}
      </section>

      <section className="rounded-3xl border bg-card p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <RouteIcon className="size-5 text-primary" />
          <h2 className="font-heading text-xl font-black">Phân tuyến hub</h2>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Hub label="Hub gửi" code={shipment.routing.originHubCode} />
          <Hub label="Hub tổng gửi" code={shipment.routing.originGatewayHubCode} />
          <Hub label="Hub tổng nhận" code={shipment.routing.destinationGatewayHubCode} />
          <Hub label="Hub nhận" code={shipment.routing.destinationHubCode} />
        </div>
        {shipment.routing.legs.length ? (
          <div className="mt-5 overflow-hidden rounded-2xl border bg-background">
            {shipment.routing.legs.map((leg) => (
              <div key={leg.id} className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3 last:border-b-0">
                <div>
                  <p className="font-mono text-sm font-black">{leg.fromHubCode} → {leg.toHubCode}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{leg.laneCode} · {leg.transportMode} · {formatDateTime(leg.departureAt)}</p>
                </div>
                <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary">
                  {shipmentRouteLegStatusLabels[leg.status]}
                </span>
              </div>
            ))}
          </div>
        ) : null}
      </section>

      <section className="rounded-3xl border bg-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <BoxIcon className="size-5 text-primary" />
            <h2 className="font-heading text-xl font-black">Kiện hàng ({shipment.parcels.length})</h2>
          </div>
        </div>
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          {shipment.parcels.map((parcel) => (
            <article key={parcel.id} className="rounded-2xl border bg-background p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <button type="button" className="font-mono text-sm font-black text-primary hover:underline" onClick={() => void copyCode(parcel.code)}>{parcel.code}</button>
                  <p className="mt-1 text-sm font-bold">{parcel.description}</p>
                </div>
                <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary">{parcelStageLabels[parcel.stage]}</span>
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                <SmallMetric label="Loại" value={goodsCategoryLabels[parcel.category]} />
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
        <ol className="mt-6 grid gap-0">
          {[...shipment.events].reverse().map((event, index, events) => (
            <li key={event.id} className="relative grid grid-cols-[2.5rem_1fr] gap-4 pb-7 last:pb-0">
              {index < events.length - 1 ? <span className="absolute top-10 bottom-0 left-[1.22rem] w-px bg-border" /> : null}
              <span className="relative z-10 flex size-10 items-center justify-center rounded-full border bg-background text-primary"><MapPinIcon className="size-4" /></span>
              <div className="pt-1">
                <p className="font-bold">{shipmentStatusLabels[event.status]}</p>
                <p className="mt-1 text-sm text-muted-foreground">{event.description}</p>
                <p className="mt-2 text-xs text-muted-foreground">{formatDateTime(event.occurredAt)}{event.locationName ? ` · ${event.locationName}` : ""}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {shipment.status === "AwaitingPickup" ? (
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

function Hub({ label, code }: { label: string; code: string }) {
  return <div className="rounded-2xl bg-muted p-4"><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 break-all font-mono text-sm font-black">{code}</p></div>;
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
