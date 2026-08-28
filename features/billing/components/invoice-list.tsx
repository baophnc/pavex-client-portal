"use client";

import {
  AlertCircleIcon,
  ArrowRightIcon,
  CircleDollarSignIcon,
  LoaderCircleIcon,
  ReceiptTextIcon,
  RefreshCwIcon,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { Button, buttonVariants } from "@/components/ui/button";
import {
  BillingRequestError,
  listMyInvoices,
} from "@/features/billing/api/billing";
import {
  type InvoiceListItem,
  type InvoiceStatus,
} from "@/lib/billing/contracts";
import { cn } from "@/lib/utils";

const statusOptions: Array<{ value: InvoiceStatus | ""; label: string }> = [
  { value: "", label: "Tất cả" },
  { value: "Issued", label: "Chờ thanh toán" },
  { value: "PartiallyPaid", label: "Thanh toán một phần" },
  { value: "Paid", label: "Đã thanh toán" },
  { value: "Cancelled", label: "Đã hủy" },
];

const statusLabels: Record<InvoiceStatus, string> = {
  Issued: "Chờ thanh toán",
  PartiallyPaid: "Thanh toán một phần",
  Paid: "Đã thanh toán",
  Cancelled: "Đã hủy",
};

function formatCurrency(value: number, currency = "VND") {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("vi-VN", { dateStyle: "medium" }).format(new Date(value));
}

function StatusBadge({ status }: { status: InvoiceStatus }) {
  return (
    <span className={cn(
      "inline-flex rounded-full px-2.5 py-1 text-xs font-bold",
      status === "Paid" && "bg-emerald-500/10 text-emerald-700",
      status === "Cancelled" && "bg-destructive/10 text-destructive",
      status === "PartiallyPaid" && "bg-brand-accent/20 text-brand-accent-foreground",
      status === "Issued" && "bg-primary/10 text-primary",
    )}>
      {statusLabels[status]}
    </span>
  );
}

function InvoiceCard({ invoice }: { invoice: InvoiceListItem }) {
  return (
    <article className="group rounded-2xl border bg-card p-5 shadow-sm transition hover:border-primary/25 hover:shadow-lg hover:shadow-primary/[0.04]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link href={`/account/billing/${invoice.id}`} className="font-mono text-base font-black text-primary hover:underline">
            {invoice.invoiceNumber}
          </Link>
          <p className="mt-1 text-xs text-muted-foreground">Phát hành {formatDate(invoice.issuedAt)}</p>
        </div>
        <StatusBadge status={invoice.status} />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-4 border-y py-4 sm:grid-cols-3">
        <Metric label="Tổng tiền" value={formatCurrency(invoice.totalAmount)} />
        <Metric label="Đã thanh toán" value={formatCurrency(invoice.paidAmount)} />
        <Metric label="Còn lại" value={formatCurrency(invoice.balanceAmount)} emphasize={invoice.balanceAmount > 0} />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
        <span>Hạn thanh toán: <strong className="text-foreground">{formatDate(invoice.dueAt)}</strong></span>
        <Link href={`/account/billing/${invoice.id}`} className="inline-flex items-center gap-1 font-bold text-primary">
          Xem hóa đơn <ArrowRightIcon className="size-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </article>
  );
}

function Metric({ label, value, emphasize = false }: { label: string; value: string; emphasize?: boolean }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={cn("mt-1 text-sm font-black", emphasize && "text-primary")}>{value}</p>
    </div>
  );
}

export function InvoiceList() {
  const [status, setStatus] = useState<InvoiceStatus | "">("");
  const [items, setItems] = useState<InvoiceListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<BillingRequestError | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      setItems(await listMyInvoices(status || undefined));
    } catch (reason) {
      setItems([]);
      setError(reason instanceof BillingRequestError
        ? reason
        : new BillingRequestError("Không thể tải hóa đơn.", "REQUEST_FAILED", 500));
    } finally {
      setIsLoading(false);
    }
  }, [status]);

  useEffect(() => {
    let cancelled = false;

    void listMyInvoices(status || undefined)
      .then((invoices) => {
        if (!cancelled) {
          setItems(invoices);
          setError(null);
        }
      })
      .catch((reason) => {
        if (!cancelled) {
          setItems([]);
          setError(reason instanceof BillingRequestError
            ? reason
            : new BillingRequestError("Không thể tải hóa đơn.", "REQUEST_FAILED", 500));
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => { cancelled = true; };
  }, [status]);

  function changeStatus(nextStatus: InvoiceStatus | "") {
    setIsLoading(true);
    setError(null);
    setStatus(nextStatus);
  }

  return (
    <div>
      <div className="flex max-w-full gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Lọc hóa đơn">
        {statusOptions.map((option) => (
          <Button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={status === option.value}
            variant={status === option.value ? "default" : "outline"}
            onClick={() => changeStatus(option.value)}
          >
            {option.label}
          </Button>
        ))}
      </div>

      {isLoading ? (
        <div className="mt-8 flex items-center justify-center rounded-3xl border bg-card py-20 text-muted-foreground">
          <LoaderCircleIcon className="mr-2 size-5 animate-spin" /> Đang tải hóa đơn…
        </div>
      ) : error ? (
        <div className="mt-8 rounded-3xl border border-destructive/20 bg-destructive/5 p-6 text-center">
          <AlertCircleIcon className="mx-auto size-7 text-destructive" />
          <p className="mt-3 text-sm text-destructive">{error.message}</p>
          <Button type="button" size="lg" variant="outline" className="mt-5" onClick={() => void load()}>
            <RefreshCwIcon /> Thử lại
          </Button>
        </div>
      ) : items.length ? (
        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          {items.map((invoice) => <InvoiceCard key={invoice.id} invoice={invoice} />)}
        </div>
      ) : (
        <div className="mt-8 rounded-3xl border bg-card py-16 text-center">
          <ReceiptTextIcon className="mx-auto size-10 text-muted-foreground" />
          <h2 className="mt-4 font-heading text-xl font-black">Chưa có hóa đơn phù hợp</h2>
          <p className="mt-2 text-sm text-muted-foreground">Hóa đơn Merchant phát sinh sẽ xuất hiện tại đây để bạn theo dõi và thanh toán.</p>
          <Link href="/shipments" className={buttonVariants({ variant: "outline", size: "lg", className: "mt-5" })}>
            <CircleDollarSignIcon /> Xem vận đơn
          </Link>
        </div>
      )}
    </div>
  );
}
