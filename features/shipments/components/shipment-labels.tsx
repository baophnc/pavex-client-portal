"use client";

import {
  AlertCircleIcon,
  LoaderCircleIcon,
  PrinterIcon,
  RefreshCwIcon,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { Button, buttonVariants } from "@/components/ui/button";
import {
  ShipmentRequestError,
  getShipmentLabelSet,
} from "@/features/shipments/api/shipments";
import { Barcode } from "@/features/shipments/components/barcode";
import { QrCode } from "@/features/shipments/components/qr-code";
import type { ShipmentLabels as ShipmentLabelsData } from "@/lib/shipments/label-contracts";
import { formatCurrency, shipmentServiceLevelLabels } from "@/lib/shipments/presentation";

function LabelCard({
  label,
  trackingCode,
  total,
}: {
  label: ShipmentLabelsData["parcels"][number];
  trackingCode: string;
  total: number;
}) {
  return (
    <article className="break-inside-avoid overflow-hidden rounded-2xl border-2 border-foreground bg-white text-black shadow-sm print:rounded-none print:shadow-none">
      <div className="flex items-center justify-between gap-4 border-b-2 border-black px-5 py-4">
        <div>
          <p className="text-xs font-black tracking-[0.16em] uppercase">Pavex Express</p>
          <p className="mt-1 font-mono text-xl font-black">{trackingCode}</p>
        </div>
        <div className="text-right">
          <p className="text-xs font-bold uppercase">Kiện</p>
          <p className="text-2xl font-black">{label.sequence}/{total}</p>
        </div>
      </div>

      <div className="flex flex-col items-center border-b-2 border-black px-5 py-4">
        <Barcode value={label.parcelCode} label={`Mã vạch kiện ${label.parcelCode}`} />
        <p className="mt-1 font-mono text-sm font-black tracking-[0.08em]">{label.parcelCode}</p>
      </div>

      <div className="grid gap-5 p-5 sm:grid-cols-[1fr_auto]">
        <div className="grid gap-4">
          <section>
            <p className="text-[0.65rem] font-black tracking-[0.14em] uppercase">Người gửi</p>
            <p className="mt-1 font-black">{label.senderName}</p>
            <p className="text-sm">{label.senderPhone}</p>
            <p className="mt-1 text-sm leading-5">{label.senderAddress}</p>
          </section>
          <section className="border-t border-black/20 pt-4">
            <p className="text-[0.65rem] font-black tracking-[0.14em] uppercase">Người nhận</p>
            <p className="mt-1 text-lg font-black">{label.recipientName}</p>
            <p className="font-bold">{label.recipientPhone}</p>
            <p className="mt-1 text-sm leading-5">{label.recipientAddress}</p>
          </section>
          <div className="grid grid-cols-3 gap-3 border-t border-black/20 pt-4 text-sm">
            <div><p className="text-xs uppercase">Dịch vụ</p><p className="font-black">{shipmentServiceLevelLabels[label.serviceLevel]}</p></div>
            <div><p className="text-xs uppercase">Tính cước</p><p className="font-black">{label.chargeableWeightKg} kg</p></div>
            <div><p className="text-xs uppercase">Bưu cục phát</p><p className="font-mono font-black">{label.destinationHubCode}</p></div>
          </div>
          <section className="rounded-lg border-2 border-black px-3 py-2">
            <p className="text-[0.65rem] font-black tracking-[0.14em] uppercase">Thu người nhận</p>
            <p className="text-2xl font-black">{formatCurrency(label.amountToCollect)}</p>
            {total > 1 ? (
              <p className="text-xs font-bold">
                {label.amountToCollect > 0 ? `Thu một lần cho cả ${total} kiện` : `Vận đơn ${total} kiện`}
              </p>
            ) : null}
          </section>
          {label.isFragile ? <p className="text-center text-sm font-black tracking-[0.14em] uppercase">Hàng dễ vỡ</p> : null}
          {label.note ? <p className="border-t border-black/20 pt-3 text-xs leading-5"><strong>Ghi chú:</strong> {label.note}</p> : null}
        </div>
        <div className="flex flex-col items-center justify-center">
          <QrCode value={label.qrPayload} label={`QR kiện ${label.parcelCode}`} />
          <p className="mt-2 font-mono text-sm font-black">{label.parcelCode}</p>
        </div>
      </div>
    </article>
  );
}

export function ShipmentLabels({ shipmentId }: { shipmentId: string }) {
  const [labels, setLabels] = useState<ShipmentLabelsData | null>(null);
  const [error, setError] = useState<ShipmentRequestError | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      setLabels(await getShipmentLabelSet(shipmentId));
    } catch (reason) {
      setLabels(null);
      setError(reason instanceof ShipmentRequestError
        ? reason
        : new ShipmentRequestError("Không thể tải nhãn kiện.", "REQUEST_FAILED", 500));
    } finally {
      setIsLoading(false);
    }
  }, [shipmentId]);

  useEffect(() => {
    let cancelled = false;

    void getShipmentLabelSet(shipmentId)
      .then((data) => {
        if (!cancelled) {
          setLabels(data);
          setError(null);
        }
      })
      .catch((reason) => {
        if (!cancelled) {
          setLabels(null);
          setError(reason instanceof ShipmentRequestError
            ? reason
            : new ShipmentRequestError("Không thể tải nhãn kiện.", "REQUEST_FAILED", 500));
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => { cancelled = true; };
  }, [shipmentId]);

  if (isLoading) {
    return <div className="flex items-center justify-center rounded-3xl border bg-card py-24 text-muted-foreground print:hidden"><LoaderCircleIcon className="mr-2 size-5 animate-spin" /> Đang tạo nhãn kiện…</div>;
  }

  if (error || !labels) {
    return (
      <div className="rounded-3xl border border-destructive/20 bg-destructive/5 p-8 text-center print:hidden">
        <AlertCircleIcon className="mx-auto size-8 text-destructive" />
        <p className="mt-3 text-sm text-destructive">{error?.message ?? "Không thể tải nhãn kiện."}</p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Button type="button" variant="outline" onClick={() => void load()}><RefreshCwIcon /> Thử lại</Button>
          <Link href={`/shipments/${shipmentId}`} className={buttonVariants({ variant: "ghost" })}>Về vận đơn</Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div>
          <p className="font-mono text-sm font-black text-primary">{labels.trackingCode}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {labels.parcelCount} nhãn · thu người nhận {formatCurrency(labels.amountToCollect)}
          </p>
        </div>
        <Button type="button" size="lg" onClick={() => window.print()}><PrinterIcon /> In tất cả nhãn</Button>
      </div>
      <div className="grid gap-6 lg:grid-cols-2 print:block">
        {labels.parcels.map((label) => (
          <div key={label.parcelCode} className="print:mb-0 print:break-after-page last:print:break-after-auto">
            <LabelCard label={label} trackingCode={labels.trackingCode} total={labels.parcelCount} />
          </div>
        ))}
      </div>
    </div>
  );
}
