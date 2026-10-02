"use client";

import {
  AlertCircleIcon,
  ArrowRightIcon,
  LoaderCircleIcon,
  PackagePlusIcon,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { Button, buttonVariants } from "@/components/ui/button";
import { useAccountSession } from "@/features/account/components/account-provider";
import { shopChannelLinks } from "@/features/shop/channel-links";
import { VerifiedShopBadge } from "@/features/shop/components/verified-badge";
import { formatCurrency } from "@/lib/shipments/presentation";
import {
  type ShopDayStats,
  type ShopStats,
  parseShopStats,
  totalShopStats,
} from "@/lib/shop/contracts";
import { cn } from "@/lib/utils";

const RANGES = [
  { days: 7, label: "7 ngày" },
  { days: 30, label: "30 ngày" },
  { days: 90, label: "90 ngày" },
] as const;

const MEASURES = [
  { key: "created", label: "Đơn tạo", format: (value: number) => `${value} đơn` },
  { key: "delivered", label: "Đã giao", format: (value: number) => `${value} đơn` },
  { key: "codDelivered", label: "Tiền thu hộ", format: formatCurrency },
  { key: "bookedFees", label: "Cước vận chuyển", format: formatCurrency },
] as const;

type MeasureKey = (typeof MEASURES)[number]["key"];

/** Vietnamese calendar day, so "today" matches the backend's days. */
function vietnamDay(offsetDays = 0) {
  const date = new Date(Date.now() + offsetDays * 86_400_000);
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(date);
}

function shortDay(value: string) {
  const [, month, day] = value.split("-");
  return `${day}/${month}`;
}

function compactMoney(value: number) {
  if (value >= 1_000_000) return `${(value / 1_000_000).toLocaleString("vi-VN", { maximumFractionDigits: 1 })} tr`;
  if (value >= 1_000) return `${Math.round(value / 1_000).toLocaleString("vi-VN")} k`;
  return value.toLocaleString("vi-VN");
}

async function loadStats(days: number): Promise<ShopStats> {
  const search = new URLSearchParams({ from: vietnamDay(-(days - 1)), to: vietnamDay() });
  const response = await fetch(`/api/shop/stats?${search}`, { credentials: "same-origin" });
  const payload = (await response.json().catch(() => null)) as
    | { stats?: unknown; error?: { message?: unknown } }
    | null;
  if (!response.ok) {
    throw new Error(
      typeof payload?.error?.message === "string"
        ? payload.error.message
        : "Không thể tải số liệu của shop. Vui lòng thử lại.",
    );
  }
  const stats = parseShopStats(payload?.stats);
  if (!stats) throw new Error("Số liệu nhận được không hợp lệ. Vui lòng thử lại.");
  return stats;
}

function Tile({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-2xl border bg-card p-4 shadow-sm sm:p-5">
      <p className="text-xs font-semibold text-muted-foreground">{label}</p>
      <p className="mt-2 font-heading text-2xl font-black tracking-tight tabular-nums sm:text-3xl">{value}</p>
      {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

function OpenOrder({ label, value, href, tone }: {
  label: string;
  value: number;
  href: string;
  tone?: "attention";
}) {
  return (
    <Link
      href={href}
      className="group flex items-center justify-between gap-3 rounded-xl border bg-background px-4 py-3 outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/40"
    >
      <span className="text-sm font-semibold text-muted-foreground group-hover:text-foreground">{label}</span>
      <span
        className={cn(
          "font-heading text-xl font-black tabular-nums",
          tone === "attention" && value > 0 && "text-destructive",
        )}
      >
        {value}
      </span>
    </Link>
  );
}

function niceMax(value: number) {
  if (value <= 0) return 4;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  const steps = [1, 2, 2.5, 5, 10];
  const step = steps.find((candidate) => candidate * magnitude >= value) ?? 10;
  return step * magnitude;
}

function DailyColumns({ days, measure }: { days: ShopDayStats[]; measure: (typeof MEASURES)[number] }) {
  const [active, setActive] = useState<number | null>(null);
  const isMoney = measure.key === "codDelivered" || measure.key === "bookedFees";
  const values = days.map((day) => day[measure.key]);
  // Order counts are whole numbers: no half-order gridline.
  const max = Math.max(niceMax(Math.max(...values, 0)), isMoney ? 0 : 4);
  const ticks = isMoney || Number.isInteger(max / 2) ? [0, max / 2, max] : [0, max];
  const width = 640;
  const height = 220;
  const left = 44;
  const bottom = 24;
  const plotWidth = width - left - 8;
  const plotHeight = height - bottom - 8;
  const slot = plotWidth / Math.max(days.length, 1);
  const bar = Math.max(Math.min(slot - 2, 28), 2);
  const labelEvery = Math.ceil(days.length / 8);
  const y = (value: number) => 8 + plotHeight - (value / max) * plotHeight;
  const hovered = active === null ? null : days[active];

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full"
        role="img"
        aria-label={`${measure.label} theo ngày`}
        onMouseLeave={() => setActive(null)}
      >
        {ticks.map((tick) => (
          <g key={tick}>
            <line x1={left} x2={width - 8} y1={y(tick)} y2={y(tick)} className="stroke-border" strokeWidth={1} />
            <text x={left - 6} y={y(tick)} dy="0.32em" textAnchor="end" className="fill-muted-foreground text-[11px]">
              {isMoney ? compactMoney(tick) : tick.toLocaleString("vi-VN")}
            </text>
          </g>
        ))}
        {days.map((day, index) => {
          const value = day[measure.key];
          const x = left + index * slot + (slot - bar) / 2;
          const top = y(value);
          const barHeight = 8 + plotHeight - top;
          const radius = Math.min(4, bar / 2, barHeight);
          return (
            <g key={day.date}>
              {value > 0 ? (
                <path
                  d={`M${x},${8 + plotHeight} V${top + radius} Q${x},${top} ${x + radius},${top} H${x + bar - radius} Q${x + bar},${top} ${x + bar},${top + radius} V${8 + plotHeight} Z`}
                  className={cn("fill-primary transition-opacity", active !== null && active !== index && "opacity-40")}
                />
              ) : null}
              {index % labelEvery === 0 ? (
                <text x={x + bar / 2} y={height - 6} textAnchor="middle" className="fill-muted-foreground text-[11px]">
                  {shortDay(day.date)}
                </text>
              ) : null}
              <rect
                x={left + index * slot}
                y={0}
                width={slot}
                height={8 + plotHeight}
                fill="transparent"
                onMouseEnter={() => setActive(index)}
              />
            </g>
          );
        })}
      </svg>
      {hovered && active !== null ? (
        <div
          className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-lg border bg-popover px-3 py-2 text-xs shadow-md"
          style={{ left: `${((left + active * slot + slot / 2) / width) * 100}%` }}
        >
          <p className="font-semibold text-muted-foreground">{shortDay(hovered.date)}</p>
          <p className="mt-0.5 font-black text-foreground tabular-nums">{measure.format(hovered[measure.key])}</p>
        </div>
      ) : null}
    </div>
  );
}

export function ShopDashboard() {
  const { account } = useAccountSession();
  const [rangeDays, setRangeDays] = useState<number>(30);
  const [measureKey, setMeasureKey] = useState<MeasureKey>("created");
  const [stats, setStats] = useState<ShopStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    loadStats(rangeDays)
      .then((next) => {
        if (cancelled) return;
        setStats(next);
        setError(null);
      })
      .catch((cause: unknown) => {
        if (!cancelled) setError(cause instanceof Error ? cause.message : "Không thể tải số liệu của shop.");
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [rangeDays, attempt]);

  const totals = useMemo(() => (stats ? totalShopStats(stats.days) : null), [stats]);
  const measure = MEASURES.find((item) => item.key === measureKey) ?? MEASURES[0];

  function changeRange(days: number) {
    if (days === rangeDays) return;
    setIsLoading(true);
    setRangeDays(days);
  }

  return (
    <div className="grid gap-6">
      <div className="flex flex-col gap-4 rounded-3xl border bg-card p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="min-w-0">
          <VerifiedShopBadge />
          <h2 className="mt-3 truncate font-heading text-2xl font-black tracking-tight sm:text-3xl">
            {account?.merchant?.businessName ?? "Shop của bạn"}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Số liệu tính trên các đơn shop tạo trên website, theo giờ Việt Nam.
          </p>
        </div>
        <Link href="/shipments/new" className={buttonVariants({ size: "lg", className: "shrink-0" })}>
          <PackagePlusIcon />
          Tạo vận đơn
        </Link>
      </div>

      <section aria-labelledby="open-orders-title" className="rounded-3xl border bg-card p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="open-orders-title" className="font-heading text-lg font-black">Đơn đang xử lý</h2>
          {stats ? (
            <p className="text-sm text-muted-foreground">
              Tiền thu hộ chờ thu: <span className="font-bold text-foreground tabular-nums">{formatCurrency(stats.open.codPending)}</span>
            </p>
          ) : null}
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
          <OpenOrder label="Chờ lấy hàng" value={stats?.open.awaitingPickup ?? 0} href="/shipments?status=AWAITING_PICKUP" />
          <OpenOrder label="Đang vận chuyển" value={stats?.open.inTransit ?? 0} href="/shipments?status=IN_TRANSIT" />
          <OpenOrder label="Đang giao" value={stats?.open.outForDelivery ?? 0} href="/shipments?status=OUT_FOR_DELIVERY" />
          <OpenOrder label="Giao chưa thành công" value={stats?.open.needsAttention ?? 0} href="/shipments?status=DELIVERY_FAILED" tone="attention" />
          <OpenOrder label="Đang hoàn" value={stats?.open.returning ?? 0} href="/shipments?status=RETURNING" />
        </div>
      </section>

      <section aria-labelledby="sales-title" className="grid gap-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 id="sales-title" className="font-heading text-lg font-black">Kết quả bán hàng</h2>
          <div className="flex gap-1.5" role="group" aria-label="Khoảng thời gian">
            {RANGES.map((range) => (
              <Button
                key={range.days}
                type="button"
                size="sm"
                variant={rangeDays === range.days ? "default" : "outline"}
                aria-pressed={rangeDays === range.days}
                onClick={() => changeRange(range.days)}
              >
                {range.label}
              </Button>
            ))}
          </div>
        </div>

        {error ? (
          <div className="flex flex-col items-start gap-3 rounded-2xl border border-destructive/20 bg-destructive/[0.04] p-5 text-destructive">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <AlertCircleIcon className="size-4" />
              {error}
            </p>
            <Button type="button" variant="outline" size="sm" onClick={() => { setIsLoading(true); setAttempt((n) => n + 1); }}>
              Thử lại
            </Button>
          </div>
        ) : null}

        <div className={cn("grid grid-cols-2 gap-3 lg:grid-cols-4", isLoading && "opacity-60")}>
          <Tile label="Đơn đã tạo" value={(totals?.created ?? 0).toLocaleString("vi-VN")} hint={totals ? `${totals.cancelled} đơn đã huỷ` : undefined} />
          <Tile
            label="Giao thành công"
            value={(totals?.delivered ?? 0).toLocaleString("vi-VN")}
            hint={totals?.deliveryRate == null ? "Chưa có đơn hoàn tất" : `${Math.round(totals.deliveryRate * 100)}% đơn hoàn tất · ${totals.returned} đơn hoàn`}
          />
          <Tile label="Tiền thu hộ đã giao" value={formatCurrency(totals?.codDelivered ?? 0)} />
          <Tile label="Cước vận chuyển" value={formatCurrency(totals?.bookedFees ?? 0)} hint="Theo giá lúc tạo đơn" />
        </div>

        <div className="rounded-3xl border bg-card p-5 shadow-sm sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="font-heading text-base font-black">{measure.label} theo ngày</h3>
            <div className="no-scrollbar flex gap-1.5 overflow-x-auto" role="group" aria-label="Chỉ số">
              {MEASURES.map((item) => (
                <Button
                  key={item.key}
                  type="button"
                  size="sm"
                  variant={measureKey === item.key ? "secondary" : "ghost"}
                  aria-pressed={measureKey === item.key}
                  onClick={() => setMeasureKey(item.key)}
                >
                  {item.label}
                </Button>
              ))}
            </div>
          </div>
          <div className="mt-4">
            {stats ? (
              <DailyColumns days={stats.days} measure={measure} />
            ) : (
              <div className="flex h-56 items-center justify-center text-sm text-muted-foreground">
                {isLoading ? <LoaderCircleIcon className="size-5 animate-spin" /> : "Chưa có số liệu"}
              </div>
            )}
          </div>
          {stats ? (
            <details className="mt-3 text-sm">
              <summary className="cursor-pointer font-semibold text-muted-foreground hover:text-foreground">Xem bảng số liệu</summary>
              <div className="mt-3 max-h-72 overflow-auto rounded-xl border">
                <table className="w-full text-left text-xs tabular-nums">
                  <thead className="sticky top-0 bg-muted text-muted-foreground">
                    <tr>
                      <th className="px-3 py-2 font-semibold">Ngày</th>
                      <th className="px-3 py-2 text-right font-semibold">Đơn tạo</th>
                      <th className="px-3 py-2 text-right font-semibold">Đã giao</th>
                      <th className="px-3 py-2 text-right font-semibold">Giao lỗi</th>
                      <th className="px-3 py-2 text-right font-semibold">Tiền thu hộ</th>
                      <th className="px-3 py-2 text-right font-semibold">Cước</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...stats.days].reverse().map((day) => (
                      <tr key={day.date} className="border-t">
                        <td className="px-3 py-1.5">{shortDay(day.date)}</td>
                        <td className="px-3 py-1.5 text-right">{day.created}</td>
                        <td className="px-3 py-1.5 text-right">{day.delivered}</td>
                        <td className="px-3 py-1.5 text-right">{day.failed}</td>
                        <td className="px-3 py-1.5 text-right">{formatCurrency(day.codDelivered)}</td>
                        <td className="px-3 py-1.5 text-right">{formatCurrency(day.bookedFees)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          ) : null}
        </div>
      </section>

      <section aria-labelledby="channel-title">
        <h2 id="channel-title" className="font-heading text-lg font-black">Kênh bán hàng</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {shopChannelLinks.filter((link) => link.href !== "/shop").map((link) => {
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                className="group flex items-center gap-3 rounded-2xl border bg-card p-4 shadow-sm outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/40"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="size-5" />
                </span>
                <span className="flex-1 text-sm font-bold">{link.label}</span>
                <ArrowRightIcon className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
