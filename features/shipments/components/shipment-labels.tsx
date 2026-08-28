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
import { QrCode } from "@/features/shipments/components/qr-code";
import type { ShipmentLabels as ShipmentLabelsData } from "@/lib/shipments/label-contracts";
import { formatCurrency } from "@/lib/shipments/presentation";

function LabelCard({ label, total }: { label: ShipmentLabelsData["parcels"][number]; total: number }) {
  return (
    <article className="break-inside-avoid overflow-hidden rounded-2xl border-2 border-foreground bg-white text-black shadow-sm print:rounded-none print:shadow-none">
      <div className="flex items-center justify-between gap-4 border-b-2 border-black px-5 py-4">
        <div>
          <p className="text-xs font-black tracking-[0.16em] uppercase">Pavex Express</p>
          <p className="mt-1 font-mono text-xl font-black">{label.trackingCode}</p>
        </div>
        <div className="text-right">
          <p className="text-xs font-bold uppercase">Kiện</p>
          <p className="text-2xl font-black">{label.sequence}/{total}</p>
        </div>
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
          <div className="grid grid-cols-2 gap-3 border-t border-black/20 pt-4 text-sm">
            <div><p className="text-xs uppercase">Dịch vụ</p><p className="font-black">{label.serviceLevel}</p></div>
            <div><p className="text-xs uppercase">COD</p><p className="font-black">{formatCurrency(label.codAmount)}</p></div>
          </div>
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
          <p className="mt-1 text-sm text-muted-foreground">{labels.parcels.length} nhãn · phiên bản vận đơn {labels.shipmentVersion}</p>
        </div>
        <Button type="button" size="lg" onClick={() => window.print()}><PrinterIcon /> In tất cả nhãn</Button>
      </div>
      <div className="grid gap-6 lg:grid-cols-2 print:block">
        {labels.parcels.map((label) => (
          <div key={label.parcelId} className="print:mb-0 print:break-after-page last:print:break-after-auto">
            <LabelCard label={label} total={labels.parcels.length} />
          </div>
        ))}
      </div>
    </div>
  );
}
