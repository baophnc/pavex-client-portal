"use client";

import { AlertCircleIcon, ArrowRightIcon, LandmarkIcon, LoaderCircleIcon, PackageCheckIcon, TruckIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { buttonVariants } from "@/components/ui/button";
import { BillingRequestError, getMyStatementDetail } from "@/features/billing/api/billing";
import { InvoiceStatusBadge } from "@/features/billing/components/invoice-list";
import { PayoutStatusBadge, statementOutcome } from "@/features/billing/components/statement-list";
import type { SettlementStatementDetail } from "@/lib/billing/contracts";
import { formatBillingDate, formatBillingDateTime, formatVnd } from "@/lib/billing/presentation";
import { cn } from "@/lib/utils";

const finalStatusLabels: Record<string, string> = {
  DELIVERED: "Đã giao",
  RETURNED: "Đã hoàn",
};

function Content({ detail }: { detail: SettlementStatementDetail }) {
  const { statement } = detail;
  const outcome = statementOutcome(statement);
  return (
    <div className="grid gap-6">
      <section className="overflow-hidden rounded-3xl border bg-card shadow-sm">
        <div className="flex flex-col gap-4 bg-surface-subtle p-5 sm:flex-row sm:items-start sm:justify-between sm:p-7">
          <div>
            <p className="text-xs font-black tracking-[0.14em] text-muted-foreground uppercase">Kỳ đối soát</p>
            <h1 className="mt-2 break-all font-mono text-xl font-black text-primary sm:text-3xl">{statement.statementNumber}</h1>
            <p className="mt-2 text-sm text-muted-foreground">Chốt số liệu đến {formatBillingDateTime(statement.cutoffAt)}</p>
          </div>
          <PayoutStatusBadge status={statement.payoutStatus} />
        </div>

        {/* The settlement arithmetic, spelled out so the merchant can check it. */}
        <dl className="grid gap-3 border-t p-5 text-sm sm:p-7">
          <Row label={`Tiền thu hộ đã về bưu cục (${detail.codLines.length} đơn)`} value={formatVnd(statement.codTotal)} />
          <Row label={`Cước vận chuyển bạn trả (${detail.feeLines.length} đơn)`} value={`− ${formatVnd(statement.feeTotal)}`} />
          <Row label="Cấn trừ cước bằng tiền thu hộ" value={formatVnd(statement.offsetAmount)} muted />
          <div className="mt-1 flex items-center justify-between gap-4 border-t pt-3">
            <dt className="font-black">{outcome.label}</dt>
            <dd className={cn("font-heading text-xl font-black tabular-nums", outcome.owes ? "text-destructive" : "text-primary")}>
              {formatVnd(outcome.amount)}
            </dd>
          </div>
        </dl>
      </section>

      {statement.payoutAmount > 0 ? (
        <section className="rounded-3xl border bg-card p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <LandmarkIcon className="size-5 text-primary" />
            <h2 className="font-heading text-xl font-black">Chuyển khoản cho bạn</h2>
          </div>
          {statement.payoutStatus === "PAID" ? (
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <Row label="Mã giao dịch" value={statement.payoutReference ?? "—"} />
              <Row label="Thời điểm" value={statement.paidAt ? formatBillingDateTime(statement.paidAt) : "—"} />
              <Row label="Tài khoản" value={`${statement.payoutBankName ?? ""} · ${statement.payoutAccountNumber ?? ""}`} />
              <Row label="Chủ tài khoản" value={statement.payoutAccountName ?? "—"} />
            </dl>
          ) : (
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Pavex sẽ chuyển {formatVnd(statement.payoutAmount)} vào tài khoản nhận tiền bạn đã đăng ký.{" "}
              <Link href="/account/settlements" className="font-bold text-primary underline-offset-4 hover:underline">Kiểm tra tài khoản nhận tiền</Link>
            </p>
          )}
        </section>
      ) : null}

      {statement.invoice ? (
        <section className="rounded-3xl border bg-card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-heading text-xl font-black">Hóa đơn cước của kỳ</h2>
              <p className="mt-1 font-mono text-sm text-muted-foreground">{statement.invoice.invoiceNumber}</p>
            </div>
            <InvoiceStatusBadge status={statement.invoice.status} />
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              Còn lại <strong className="text-foreground">{formatVnd(statement.invoice.balanceAmount)}</strong> · hạn {formatBillingDate(statement.invoice.dueAt)}
            </p>
            <Link href={`/account/billing/${statement.invoice.id}`} className={buttonVariants({ size: "sm", variant: statement.invoice.balanceAmount > 0 ? "default" : "outline" })}>
              {statement.invoice.balanceAmount > 0 ? "Thanh toán" : "Xem hóa đơn"} <ArrowRightIcon />
            </Link>
          </div>
        </section>
      ) : null}

      <Lines icon={PackageCheckIcon} title="Tiền thu hộ" empty="Không có tiền thu hộ trong kỳ.">
        {detail.codLines.map((line) => (
          <LineRow key={line.shipmentId} trackingCode={line.trackingCode} note={`Thu lúc ${formatBillingDateTime(line.collectedAt)}`} amount={line.codAmount} />
        ))}
      </Lines>
      <Lines icon={TruckIcon} title="Cước vận chuyển" empty="Không có cước vận chuyển trong kỳ.">
        {detail.feeLines.map((line) => (
          <LineRow
            key={line.shipmentId}
            trackingCode={line.trackingCode}
            note={`${finalStatusLabels[line.finalStatus] ?? line.finalStatus}${line.shippingFeePayer === "RECIPIENT" ? " · người nhận không trả cước" : ""}`}
            amount={line.amount}
          />
        ))}
      </Lines>
    </div>
  );
}

function Row({ label, value, muted = false }: { label: string; value: string; muted?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className={cn(muted ? "text-muted-foreground" : "text-foreground")}>{label}</dt>
      <dd className={cn("font-bold tabular-nums", muted && "text-muted-foreground")}>{value}</dd>
    </div>
  );
}

function Lines({ icon: Icon, title, empty, children }: { icon: typeof TruckIcon; title: string; empty: string; children: React.ReactNode[] }) {
  return (
    <section className="rounded-3xl border bg-card p-5 sm:p-6">
      <div className="flex items-center gap-3">
        <Icon className="size-5 text-primary" />
        <h2 className="font-heading text-xl font-black">{title} ({children.length})</h2>
      </div>
      {children.length ? <div className="mt-4 grid gap-2">{children}</div> : <p className="mt-3 text-sm text-muted-foreground">{empty}</p>}
    </section>
  );
}

function LineRow({ trackingCode, note, amount }: { trackingCode: string; note: string; amount: number }) {
  return (
    <Link href={`/shipments/${trackingCode}`} className="group flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-background p-3 transition hover:border-primary/25">
      <div>
        <p className="font-mono text-sm font-black text-primary group-hover:underline">{trackingCode}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">{note}</p>
      </div>
      <p className="font-black tabular-nums">{formatVnd(amount)}</p>
    </Link>
  );
}

export function StatementDetail({ statementId }: { statementId: string }) {
  const [detail, setDetail] = useState<SettlementStatementDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void getMyStatementDetail(statementId)
      .then((data) => { if (!cancelled) setDetail(data); })
      .catch((reason) => {
        if (!cancelled) setError(reason instanceof BillingRequestError ? reason.message : "Không thể tải kỳ đối soát.");
      });
    return () => { cancelled = true; };
  }, [statementId]);

  if (error) {
    return (
      <div className="rounded-3xl border border-destructive/20 bg-destructive/5 p-8 text-center">
        <AlertCircleIcon className="mx-auto size-8 text-destructive" />
        <p className="mt-3 text-sm text-destructive">{error}</p>
      </div>
    );
  }
  if (!detail) {
    return <div className="flex items-center justify-center rounded-3xl border bg-card py-24 text-muted-foreground"><LoaderCircleIcon className="mr-2 size-5 animate-spin" /> Đang tải kỳ đối soát…</div>;
  }
  return <Content detail={detail} />;
}
