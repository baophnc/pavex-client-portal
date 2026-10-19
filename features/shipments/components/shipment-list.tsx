"use client";

import {
  AlertCircleIcon,
  ArrowRightIcon,
  BoxIcon,
  LoaderCircleIcon,
  PackageOpenIcon,
  FileSpreadsheetIcon,
  PlusIcon,
  RefreshCwIcon,
  SearchIcon,
  XIcon,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ShipmentRequestError,
  listShipments,
} from "@/features/shipments/api/shipments";
import type { ShipmentStatus, ShipmentSummary } from "@/lib/shipments/contracts";
import {
  formatCurrency,
  formatDateTime,
  shipmentServiceLevelLabels,
  shipmentStatusLabels,
} from "@/lib/shipments/presentation";
import { cn } from "@/lib/utils";

const filters: Array<{ value: ShipmentStatus | ""; label: string }> = [
  { value: "", label: "Tất cả" },
  { value: "AWAITING_PICKUP", label: "Chờ lấy" },
  { value: "IN_TRANSIT", label: "Đang vận chuyển" },
  { value: "OUT_FOR_DELIVERY", label: "Đang giao" },
  { value: "DELIVERY_FAILED", label: "Giao chưa thành công" },
  { value: "DELIVERED", label: "Đã giao" },
  { value: "RETURNING", label: "Đang hoàn" },
  { value: "CANCELLED", label: "Đã hủy" },
];

function StatusBadge({ status }: { status: ShipmentStatus }) {
  return (
    <span className={cn(
      "inline-flex rounded-full px-2.5 py-1 text-xs font-bold",
      status === "DELIVERED" && "bg-emerald-100 text-emerald-700",
      status === "CANCELLED" && "bg-destructive/10 text-destructive",
      status !== "DELIVERED" && status !== "CANCELLED" && "bg-primary/10 text-primary",
    )}>
      {shipmentStatusLabels[status] ?? status}
    </span>
  );
}

function ShipmentCard({ shipment }: { shipment: ShipmentSummary }) {
  return (
    <article className="group rounded-2xl border bg-card p-5 shadow-sm transition hover:border-primary/25 hover:shadow-lg hover:shadow-primary/[0.04]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link href={`/shipments/${shipment.trackingCode}`} className="font-mono text-base font-black text-primary hover:underline">
            {shipment.trackingCode}
          </Link>
          <p className="mt-1 text-xs text-muted-foreground">
            Tạo lúc {formatDateTime(shipment.createdAt)} · {shipment.destinationProvinceName}, {shipment.destinationWardName}
          </p>
        </div>
        <StatusBadge status={shipment.status} />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-4 border-y py-4 sm:grid-cols-4">
        <Metric label="Dịch vụ" value={shipmentServiceLevelLabels[shipment.serviceLevel]} />
        <Metric label="Số kiện" value={`${shipment.parcelCount}`} />
        <Metric label="Cước" value={formatCurrency(shipment.shippingFee)} />
        <Metric label="Thu người nhận" value={formatCurrency(shipment.amountToCollect)} />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
        <span>{shipment.originHubName} → {shipment.destinationHubName}</span>
        <Link href={`/shipments/${shipment.trackingCode}`} className="inline-flex items-center gap-1 font-bold text-primary">
          Xem chi tiết <ArrowRightIcon className="size-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </article>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-sm font-black">{value}</p>
    </div>
  );
}

export function ShipmentList({ initialStatus = "" }: { initialStatus?: ShipmentStatus | "" }) {
  const [status, setStatus] = useState<ShipmentStatus | "">(initialStatus);
  const [searchText, setSearchText] = useState("");
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<ShipmentSummary[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<ShipmentRequestError | null>(null);

  const load = useCallback(async (cursor?: string) => {
    if (cursor) setIsLoadingMore(true);
    else setIsLoading(true);
    setError(null);

    try {
      const page = await listShipments({ status: status || undefined, cursor, query: query || undefined });
      setItems((current) => cursor ? [...current, ...page.items] : page.items);
      setNextCursor(page.nextCursor);
    } catch (reason) {
      setError(reason instanceof ShipmentRequestError
        ? reason
        : new ShipmentRequestError("Không thể tải danh sách vận đơn.", "REQUEST_FAILED", 500));
      if (!cursor) setItems([]);
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  }, [status, query]);

  useEffect(() => {
    let cancelled = false;

    void listShipments({ status: status || undefined, query: query || undefined })
      .then((page) => {
        if (!cancelled) {
          setItems(page.items);
          setNextCursor(page.nextCursor);
          setError(null);
        }
      })
      .catch((reason) => {
        if (!cancelled) {
          setItems([]);
          setError(reason instanceof ShipmentRequestError
            ? reason
            : new ShipmentRequestError("Không thể tải danh sách vận đơn.", "REQUEST_FAILED", 500));
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => { cancelled = true; };
  }, [status, query]);

  function resetResults() {
    setIsLoading(true);
    setError(null);
    setItems([]);
    setNextCursor(null);
  }

  function changeStatus(nextStatus: ShipmentStatus | "") {
    if (nextStatus === status) return;
    resetResults();
    setStatus(nextStatus);
  }

  function changeQuery(nextQuery: string) {
    const trimmed = nextQuery.trim();
    if (trimmed === query) return;
    resetResults();
    setQuery(trimmed);
  }

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex max-w-full gap-2 overflow-x-auto pb-1">
          {filters.map((filter) => (
            <Button
              key={filter.value}
              type="button"
              variant={status === filter.value ? "default" : "outline"}
              onClick={() => changeStatus(filter.value)}
            >
              {filter.label}
            </Button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/shipments/import" className={buttonVariants({ variant: "outline", size: "lg", className: "h-10" })}>
            <FileSpreadsheetIcon /> Tạo từ Excel
          </Link>
          <Link href="/shipments/new" className={buttonVariants({ size: "lg", className: "h-10" })}>
            <PlusIcon /> Tạo vận đơn
          </Link>
        </div>
      </div>

      <form
        role="search"
        className="mt-4 flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          changeQuery(searchText);
        }}
      >
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Tìm vận đơn"
            value={searchText}
            maxLength={100}
            className="h-10 pl-9"
            placeholder="Mã vận đơn, mã đơn của shop, tên hoặc SĐT người nhận"
            onChange={(event) => {
              setSearchText(event.target.value);
              // Clearing the box shows every shipment again without another Enter.
              if (!event.target.value.trim()) changeQuery("");
            }}
          />
        </div>
        <Button type="submit" variant="outline" className="h-10">Tìm</Button>
        {query ? (
          <Button
            type="button"
            variant="ghost"
            className="h-10"
            onClick={() => {
              setSearchText("");
              changeQuery("");
            }}
          >
            <XIcon /> Bỏ lọc
          </Button>
        ) : null}
      </form>

      {isLoading ? (
        <div className="mt-8 flex items-center justify-center rounded-3xl border bg-card py-20 text-muted-foreground">
          <LoaderCircleIcon className="mr-2 size-5 animate-spin" /> Đang tải vận đơn…
        </div>
      ) : error ? (
        <div className="mt-8 rounded-3xl border border-destructive/20 bg-destructive/5 p-6 text-center">
          <AlertCircleIcon className="mx-auto size-7 text-destructive" />
          <p className="mt-3 text-sm text-destructive">{error.message}</p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {error.code === "MERCHANT_REQUIRED" ? (
              <Link href="/merchant/onboarding" className={buttonVariants({ size: "lg" })}>
                Xem đăng ký mở shop
              </Link>
            ) : error.code === "UNAUTHENTICATED" ? (
              <Link href="/login" className={buttonVariants({ size: "lg" })}>Đăng nhập</Link>
            ) : (
              <Button type="button" size="lg" onClick={() => void load()}>
                <RefreshCwIcon /> Thử lại
              </Button>
            )}
          </div>
        </div>
      ) : items.length ? (
        <>
          <div className="mt-8 grid gap-4 lg:grid-cols-2">
            {items.map((shipment) => <ShipmentCard key={shipment.trackingCode} shipment={shipment} />)}
          </div>
          {nextCursor ? (
            <div className="mt-8 text-center">
              <Button type="button" variant="outline" size="lg" disabled={isLoadingMore} onClick={() => void load(nextCursor)}>
                {isLoadingMore ? <LoaderCircleIcon className="animate-spin" /> : <PackageOpenIcon />}
                Xem thêm
              </Button>
            </div>
          ) : null}
        </>
      ) : (
        <div className="mt-8 rounded-3xl border bg-card py-16 text-center">
          <BoxIcon className="mx-auto size-10 text-muted-foreground" />
          <h2 className="mt-4 font-heading text-xl font-black">Chưa có vận đơn phù hợp</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {query
              ? `Không tìm thấy vận đơn nào khớp “${query}”. Hãy thử mã vận đơn đầy đủ hoặc số điện thoại người nhận.`
              : status
                ? "Không có vận đơn nào ở trạng thái này."
                : "Tạo vận đơn đầu tiên để bắt đầu giao hàng cùng Pavex."}
          </p>
        </div>
      )}
    </div>
  );
}
