"use client";

import {
  AlertCircleIcon,
  CalendarDaysIcon,
  CheckCircle2Icon,
  Clock3Icon,
  LoaderCircleIcon,
  MapPinIcon,
  PackageSearchIcon,
  RouteIcon,
} from "lucide-react";
import { type FormEvent, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ShipmentRequestError,
  lookupTracking,
} from "@/features/shipments/api/shipments";
import type { PublicTracking } from "@/lib/shipments/contracts";
import { formatDateTime, statusLabel } from "@/lib/shipments/presentation";

const dateFormatter = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

function TrackingResult({ tracking }: { tracking: PublicTracking }) {
  return (
    <section className="mt-10 overflow-hidden rounded-3xl border bg-card shadow-xl shadow-primary/[0.05]">
      <div className="grid gap-5 border-b bg-surface-subtle p-5 sm:grid-cols-[1fr_auto] sm:p-7">
        <div>
          <p className="text-xs font-black tracking-[0.14em] text-muted-foreground uppercase">
            {tracking.parcelCode ? "Mã kiện hàng" : "Mã vận đơn"}
          </p>
          <p className="mt-2 break-all font-mono text-xl font-black text-primary sm:text-2xl">
            {tracking.parcelCode ?? tracking.trackingCode}
          </p>
          {tracking.parcelCode ? (
            <p className="mt-1 text-xs text-muted-foreground">
              Thuộc vận đơn {tracking.trackingCode}
            </p>
          ) : null}
        </div>
        <div className="sm:text-right">
          <p className="text-xs font-black tracking-[0.14em] text-muted-foreground uppercase">
            Trạng thái hiện tại
          </p>
          <p className="mt-2 inline-flex items-center gap-2 font-heading text-lg font-black text-primary">
            <CheckCircle2Icon className="size-5" />
            {statusLabel(tracking.status)}
          </p>
        </div>
      </div>

      <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-7 lg:grid-cols-4">
        <InfoCard icon={RouteIcon} label="Dịch vụ" value={tracking.serviceLevel === "EXPRESS" ? "Nhanh" : "Tiêu chuẩn"} />
        <InfoCard
          icon={PackageSearchIcon}
          label="Số kiện"
          value={`${tracking.parcelCount} kiện`}
        />
        <InfoCard
          icon={MapPinIcon}
          label="Vị trí gần nhất"
          value={tracking.currentLocation ?? "Chưa cập nhật"}
        />
        <InfoCard
          icon={CalendarDaysIcon}
          label="Dự kiến giao"
          value={`${dateFormatter.format(new Date(tracking.estimatedDeliveryFrom))} – ${dateFormatter.format(new Date(tracking.estimatedDeliveryTo))}`}
        />
      </div>

      <div className="border-t p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-heading text-xl font-black">Hành trình vận đơn</h2>
          <p className="text-xs text-muted-foreground">
            {tracking.origin.provinceName} / {tracking.origin.wardName}
            <span className="mx-2">→</span>
            {tracking.destination.provinceName} / {tracking.destination.wardName}
          </p>
        </div>

        {tracking.timeline.length ? (
          <ol className="mt-6 grid gap-0">
            {tracking.timeline.map((event, index) => (
              <li
                key={`${event.occurredAt}-${index}`}
                className="relative grid grid-cols-[2.5rem_1fr] gap-4 pb-7 last:pb-0"
              >
                {index < tracking.timeline.length - 1 ? (
                  <span className="absolute top-10 bottom-0 left-[1.22rem] w-px bg-border" />
                ) : null}
                <span className="relative z-10 flex size-10 items-center justify-center rounded-full border bg-background text-primary">
                  <Clock3Icon className="size-4" />
                </span>
                <div className="pt-1">
                  <p className="font-bold">{statusLabel(event.status)}</p>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">
                    {event.description}
                  </p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {formatDateTime(event.occurredAt)}
                    {event.locationName ? ` · ${event.locationName}` : ""}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <p className="mt-5 rounded-2xl bg-muted p-4 text-sm text-muted-foreground">
            Hành trình sẽ được cập nhật sau khi Pavex tiếp nhận kiện hàng.
          </p>
        )}
      </div>
    </section>
  );
}

function InfoCard({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof RouteIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border bg-background p-4">
      <Icon className="size-5 text-primary" />
      <p className="mt-3 text-xs font-bold text-muted-foreground">{label}</p>
      <p className="mt-1 text-sm font-black">{value}</p>
    </div>
  );
}

export function TrackingExperience({ initialCode = "" }: { initialCode?: string }) {
  const [code, setCode] = useState(initialCode.toUpperCase());
  const [tracking, setTracking] = useState<PublicTracking | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = code.trim().toUpperCase();

    if (!/^PAVEX[A-Z0-9]{16}(?:-\d{2})?$/.test(normalized)) {
      setTracking(null);
      setError("Mã vận đơn phải bắt đầu bằng PAVEX và đúng định dạng.");
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      setTracking(await lookupTracking(normalized));
    } catch (reason) {
      setTracking(null);
      setError(
        reason instanceof ShipmentRequestError
          ? reason.message
          : "Không thể tra cứu vận đơn. Vui lòng thử lại.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div>
      <form
        onSubmit={handleSubmit}
        className="mx-auto flex max-w-2xl flex-col gap-3 rounded-2xl border bg-background p-3 shadow-lg shadow-primary/[0.05] sm:flex-row"
      >
        <div className="relative flex-1">
          <PackageSearchIcon className="absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={code}
            onChange={(event) => setCode(event.target.value.toUpperCase())}
            placeholder="PAVEX260821… hoặc mã kiện …-01"
            aria-label="Mã vận đơn hoặc mã kiện hàng"
            className="h-12 rounded-xl pl-11 font-mono uppercase"
            maxLength={24}
            disabled={isLoading}
          />
        </div>
        <Button type="submit" size="lg" className="h-12 px-6" disabled={isLoading}>
          {isLoading ? <LoaderCircleIcon className="animate-spin" /> : <PackageSearchIcon />}
          Tra cứu
        </Button>
      </form>

      <p className="mt-4 text-center text-xs leading-5 text-muted-foreground">
        Bạn có thể nhập mã vận đơn PAVEX hoặc mã riêng của từng kiện hàng.
      </p>

      {error ? (
        <div role="alert" className="mx-auto mt-6 flex max-w-2xl items-start gap-3 rounded-2xl border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive">
          <AlertCircleIcon className="mt-0.5 size-5 shrink-0" />
          <p>{error}</p>
        </div>
      ) : null}
      {tracking ? <TrackingResult tracking={tracking} /> : null}
    </div>
  );
}
