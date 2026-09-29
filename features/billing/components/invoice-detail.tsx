"use client";

import {
  AlertCircleIcon,
  ArrowUpRightIcon,
  CheckCircle2Icon,
  CircleDollarSignIcon,
  Clock3Icon,
  CreditCardIcon,
  LoaderCircleIcon,
  PackageOpenIcon,
  RefreshCwIcon,
  ReceiptTextIcon,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import { Button, buttonVariants } from "@/components/ui/button";
import { useAccountSession } from "@/features/account/components/account-provider";
import {
  BillingRequestError,
  createPayOsPayment,
  getMyInvoiceDetail,
} from "@/features/billing/api/billing";
import { QrCode } from "@/features/shipments/components/qr-code";
import type {
  CustomerInvoice,
  InvoicePayment,
} from "@/lib/billing/contracts";
import {
  formatBillingDateTime as formatDateTime,
  formatVnd as formatCurrency,
  invoiceStatusLabels,
  paymentMethodLabel,
  paymentStatusLabels,
} from "@/lib/billing/presentation";
import { cn } from "@/lib/utils";

function PaymentRow({ payment }: { payment: InvoicePayment }) {
  const openQr = payment.method === "QR" && payment.status === "PENDING" && payment.qrPayload;
  return (
    <article className="rounded-2xl border bg-background p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-sm font-black">{payment.reference}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {paymentMethodLabel(payment)}
            {` · ${formatDateTime(payment.createdAt)}`}
          </p>
        </div>
        <span className={cn(
          "rounded-full px-2.5 py-1 text-xs font-bold",
          payment.status === "COMPLETED" && "bg-emerald-500/10 text-emerald-700",
          payment.status === "PENDING" && "bg-primary/10 text-primary",
          payment.status === "EXPIRED" && "bg-brand-accent/20 text-brand-accent-foreground",
          payment.status === "CANCELLED" && "bg-destructive/10 text-destructive",
        )}>
          {paymentStatusLabels[payment.status]}
        </span>
      </div>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs text-muted-foreground">Số tiền</p>
          <p className="mt-1 font-black">{formatCurrency(payment.amount)}</p>
        </div>
        {payment.status === "PENDING" && payment.checkoutUrl ? (
          <a href={payment.checkoutUrl} className={buttonVariants({ size: "sm" })}>
            Mở trang thanh toán <ArrowUpRightIcon />
          </a>
        ) : null}
      </div>
      {openQr ? (
        <div className="mt-4 flex flex-col items-center gap-2 border-t pt-4 text-center">
          <QrCode value={openQr} label={`Mã QR thanh toán ${payment.reference}`} />
          <p className="text-xs text-muted-foreground">
            Quét bằng ứng dụng ngân hàng
            {payment.qrExpiresAt ? ` · hết hạn ${formatDateTime(payment.qrExpiresAt)}` : ""}
          </p>
        </div>
      ) : null}
    </article>
  );
}

function DetailContent({ invoice, onReload }: { invoice: CustomerInvoice; onReload: () => Promise<void> }) {
  const { account } = useAccountSession();
  const [isPaying, setIsPaying] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const canPay = account?.user.permissionCodes.includes("billing.invoices.pay-own") ?? false;
  const payable = canPay && invoice.balanceAmount > 0 &&
    invoice.status !== "PAID" && invoice.status !== "CANCELLED";

  async function pay() {
    if (!payable || isPaying) return;
    setIsPaying(true);
    setPaymentError(null);
    try {
      const payment = await createPayOsPayment(invoice.id);
      if (payment.checkoutUrl) {
        window.location.assign(payment.checkoutUrl);
        return;
      }
      // No hosted checkout page: the QR code is shown in the payment history below.
      toast.success("Đã tạo mã QR thanh toán");
      await onReload();
    } catch (reason) {
      setPaymentError(reason instanceof BillingRequestError
        ? reason.message
        : "Không thể tạo mã QR thanh toán. Vui lòng thử lại.");
    } finally {
      setIsPaying(false);
    }
  }

  return (
    <div className="grid gap-6">
      <section className="overflow-hidden rounded-3xl border bg-card shadow-sm">
        <div className="flex flex-col gap-5 bg-surface-subtle p-5 sm:flex-row sm:items-start sm:justify-between sm:p-7">
          <div>
            <p className="text-xs font-black tracking-[0.14em] text-muted-foreground uppercase">Hóa đơn Merchant</p>
            <h1 className="mt-2 break-all font-mono text-xl font-black text-primary sm:text-3xl">{invoice.invoiceNumber}</h1>
            <p className="mt-2 text-sm text-muted-foreground">Phát hành {formatDateTime(invoice.issuedAt)} · Hạn {formatDateTime(invoice.dueAt)}</p>
          </div>
          <div className="sm:text-right">
            <p className="text-xs font-black tracking-[0.14em] text-muted-foreground uppercase">Trạng thái</p>
            <p className="mt-2 font-heading text-xl font-black text-primary">{invoiceStatusLabels[invoice.status]}</p>
            <Button type="button" variant="ghost" size="sm" className="mt-1" onClick={() => void onReload()}>
              <RefreshCwIcon /> Cập nhật
            </Button>
          </div>
        </div>
        <div className="grid gap-4 border-t p-5 sm:grid-cols-3 sm:p-7">
          <Metric icon={ReceiptTextIcon} label="Tổng hóa đơn" value={formatCurrency(invoice.totalAmount, invoice.currency)} />
          <Metric icon={CheckCircle2Icon} label="Đã thanh toán" value={formatCurrency(invoice.paidAmount, invoice.currency)} />
          <Metric icon={CircleDollarSignIcon} label="Còn lại" value={formatCurrency(invoice.balanceAmount, invoice.currency)} emphasize={invoice.balanceAmount > 0} />
        </div>
      </section>

      {payable ? (
        <section className="rounded-3xl border border-primary/15 bg-primary/[0.035] p-5 sm:p-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <CreditCardIcon className="size-5" />
              </span>
              <div>
                <h2 className="font-heading text-xl font-black">Thanh toán bằng mã QR</h2>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  Thanh toán số dư {formatCurrency(invoice.balanceAmount, invoice.currency)}. Hóa đơn chỉ chuyển sang đã thanh toán khi Pavex nhận được tiền từ ngân hàng.
                </p>
              </div>
            </div>
            <Button type="button" size="lg" disabled={isPaying} onClick={() => void pay()}>
              {isPaying ? <LoaderCircleIcon className="animate-spin" /> : <CreditCardIcon />}
              Tạo mã QR thanh toán
            </Button>
          </div>
          {paymentError ? <p role="alert" className="mt-4 text-sm text-destructive">{paymentError}</p> : null}
        </section>
      ) : null}

      <section className="rounded-3xl border bg-card p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <PackageOpenIcon className="size-5 text-primary" />
          <h2 className="font-heading text-xl font-black">Vận đơn trong hóa đơn ({invoice.lines.length})</h2>
        </div>
        <div className="mt-5 grid gap-3">
          {invoice.lines.map((line) => (
            <Link key={line.id} href={`/shipments/${line.trackingCode}`} className="group flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-background p-4 transition hover:border-primary/25">
              <div>
                <p className="font-mono text-sm font-black text-primary group-hover:underline">{line.trackingCode}</p>
                <p className="mt-1 text-xs text-muted-foreground">Dòng #{line.sequence}</p>
              </div>
              <p className="font-black">{formatCurrency(line.amount, invoice.currency)}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="rounded-3xl border bg-card p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <Clock3Icon className="size-5 text-primary" />
          <h2 className="font-heading text-xl font-black">Lịch sử thanh toán</h2>
        </div>
        {invoice.payments.length ? (
          <div className="mt-5 grid gap-3 lg:grid-cols-2">
            {[...invoice.payments].reverse().map((payment) => <PaymentRow key={payment.id} payment={payment} />)}
          </div>
        ) : (
          <p className="mt-4 text-sm text-muted-foreground">Chưa có giao dịch thanh toán nào cho hóa đơn này.</p>
        )}
      </section>

      {invoice.status === "CANCELLED" && invoice.cancellationReason ? (
        <section className="rounded-3xl border border-destructive/20 bg-destructive/5 p-5 sm:p-6">
          <h2 className="font-heading text-lg font-black">Hóa đơn đã hủy</h2>
          <p className="mt-2 text-sm leading-7 text-muted-foreground">{invoice.cancellationReason}</p>
        </section>
      ) : null}

      {invoice.note ? (
        <section className="rounded-3xl border bg-card p-5 sm:p-6">
          <h2 className="font-heading text-lg font-black">Ghi chú hóa đơn</h2>
          <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-muted-foreground">{invoice.note}</p>
        </section>
      ) : null}
    </div>
  );
}

function Metric({ icon: Icon, label, value, emphasize = false }: { icon: typeof ReceiptTextIcon; label: string; value: string; emphasize?: boolean }) {
  return (
    <div className="rounded-2xl border bg-background p-4">
      <Icon className="size-5 text-primary" />
      <p className="mt-3 text-xs text-muted-foreground">{label}</p>
      <p className={cn("mt-1 text-sm font-black", emphasize && "text-primary")}>{value}</p>
    </div>
  );
}

export function InvoiceDetail({ invoiceId }: { invoiceId: string }) {
  const [invoice, setInvoice] = useState<CustomerInvoice | null>(null);
  const [error, setError] = useState<BillingRequestError | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const load = useCallback(async (refresh = false) => {
    if (refresh) setIsRefreshing(true);
    try {
      setInvoice(await getMyInvoiceDetail(invoiceId));
      setError(null);
    } catch (reason) {
      setError(reason instanceof BillingRequestError
        ? reason
        : new BillingRequestError("Không thể tải hóa đơn.", "REQUEST_FAILED", 500));
    } finally {
      if (refresh) setIsRefreshing(false);
    }
  }, [invoiceId]);

  useEffect(() => {
    let cancelled = false;

    void getMyInvoiceDetail(invoiceId)
      .then((data) => {
        if (!cancelled) {
          setInvoice(data);
          setError(null);
        }
      })
      .catch((reason) => {
        if (!cancelled) {
          setError(reason instanceof BillingRequestError
            ? reason
            : new BillingRequestError("Không thể tải hóa đơn.", "REQUEST_FAILED", 500));
        }
      });

    function refreshOnFocus() {
      void load(true);
    }

    window.addEventListener("focus", refreshOnFocus);
    return () => {
      cancelled = true;
      window.removeEventListener("focus", refreshOnFocus);
    };
  }, [invoiceId, load]);

  if (error && !invoice) {
    return (
      <div className="rounded-3xl border border-destructive/20 bg-destructive/5 p-8 text-center">
        <AlertCircleIcon className="mx-auto size-8 text-destructive" />
        <p className="mt-3 text-sm text-destructive">{error.message}</p>
        <Link href={error.code === "UNAUTHENTICATED" ? "/login" : "/account/billing"} className={buttonVariants({ size: "lg", className: "mt-5" })}>
          Tiếp tục
        </Link>
      </div>
    );
  }

  if (!invoice) {
    return <div className="flex items-center justify-center rounded-3xl border bg-card py-24 text-muted-foreground"><LoaderCircleIcon className="mr-2 size-5 animate-spin" /> Đang tải hóa đơn…</div>;
  }

  return (
    <div className={cn(isRefreshing && "opacity-80 transition-opacity")}>
      {error ? <p role="alert" className="mb-4 text-sm text-destructive">{error.message}</p> : null}
      <DetailContent invoice={invoice} onReload={() => load(true)} />
    </div>
  );
}
