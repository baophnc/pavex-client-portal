"use client";

import { AlertCircleIcon, ArrowRightIcon, LoaderCircleIcon, RefreshCwIcon, ScaleIcon } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { BillingRequestError, listMyStatements } from "@/features/billing/api/billing";
import type { PayoutStatus, SettlementStatement } from "@/lib/billing/contracts";
import { formatBillingDate, formatVnd, payoutStatusLabels } from "@/lib/billing/presentation";
import { cn } from "@/lib/utils";

export function PayoutStatusBadge({ status }: { status: PayoutStatus }) {
  return (
    <span className={cn(
      "inline-flex rounded-full px-2.5 py-1 text-xs font-bold",
      status === "PAID" && "bg-emerald-500/10 text-emerald-700",
      status === "PENDING" && "bg-primary/10 text-primary",
      status === "NOT_REQUIRED" && "bg-muted text-muted-foreground",
    )}>
      {payoutStatusLabels[status]}
    </span>
  );
}

/** What the merchant ends up receiving or owing for a statement. */
export function statementOutcome(statement: SettlementStatement) {
  const owed = statement.invoice?.balanceAmount ?? 0;
  if (statement.payoutAmount > 0) return { label: "Pavex chuyển cho bạn", amount: statement.payoutAmount, owes: false };
  if (owed > 0) return { label: "Bạn cần thanh toán", amount: owed, owes: true };
  return { label: "Đã cấn trừ đủ", amount: 0, owes: false };
}

function StatementCard({ statement }: { statement: SettlementStatement }) {
  const outcome = statementOutcome(statement);
  return (
    <article className="group rounded-2xl border bg-card p-5 shadow-sm transition hover:border-primary/25">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link href={`/account/settlements/${statement.id}`} className="font-mono text-base font-black text-primary hover:underline">
            {statement.statementNumber}
          </Link>
          <p className="mt-1 text-xs text-muted-foreground">Chốt số liệu đến {formatBillingDate(statement.cutoffAt)}</p>
        </div>
        <PayoutStatusBadge status={statement.payoutStatus} />
      </div>
      <dl className="mt-5 grid grid-cols-2 gap-4 border-y py-4 sm:grid-cols-4">
        <Metric label="Tiền thu hộ" value={formatVnd(statement.codTotal)} />
        <Metric label="Cước vận chuyển" value={formatVnd(statement.feeTotal)} />
        <Metric label="Đã cấn trừ" value={formatVnd(statement.offsetAmount)} />
        <Metric label={outcome.label} value={formatVnd(outcome.amount)} emphasize={outcome.amount > 0} warn={outcome.owes} />
      </dl>
      <div className="mt-4 flex justify-end">
        <Link href={`/account/settlements/${statement.id}`} className="inline-flex items-center gap-1 text-xs font-bold text-primary">
          Xem chi tiết <ArrowRightIcon className="size-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </article>
  );
}

function Metric({ label, value, emphasize = false, warn = false }: { label: string; value: string; emphasize?: boolean; warn?: boolean }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className={cn("mt-1 text-sm font-black tabular-nums", emphasize && "text-primary", warn && "text-destructive")}>{value}</dd>
    </div>
  );
}

export function StatementList() {
  const [items, setItems] = useState<SettlementStatement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      setItems(await listMyStatements());
    } catch (reason) {
      setError(reason instanceof BillingRequestError ? reason.message : "Không thể tải kỳ đối soát.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    void listMyStatements()
      .then((statements) => { if (!cancelled) setItems(statements); })
      .catch((reason) => {
        if (!cancelled) setError(reason instanceof BillingRequestError ? reason.message : "Không thể tải kỳ đối soát.");
      })
      .finally(() => { if (!cancelled) setIsLoading(false); });
    return () => { cancelled = true; };
  }, []);

  if (isLoading) {
    return <div className="flex items-center justify-center rounded-3xl border bg-card py-16 text-muted-foreground"><LoaderCircleIcon className="mr-2 size-5 animate-spin" /> Đang tải kỳ đối soát…</div>;
  }
  if (error) {
    return (
      <div className="rounded-3xl border border-destructive/20 bg-destructive/5 p-6 text-center">
        <AlertCircleIcon className="mx-auto size-7 text-destructive" />
        <p className="mt-3 text-sm text-destructive">{error}</p>
        <Button type="button" variant="outline" className="mt-4" onClick={() => void load()}><RefreshCwIcon /> Thử lại</Button>
      </div>
    );
  }
  if (!items.length) {
    return (
      <div className="rounded-3xl border bg-card py-14 text-center">
        <ScaleIcon className="mx-auto size-10 text-muted-foreground" />
        <h2 className="mt-4 font-heading text-xl font-black">Chưa có kỳ đối soát</h2>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-muted-foreground">
          Mỗi kỳ, Pavex lấy tiền thu hộ đã về bưu cục trừ đi cước vận chuyển của các đơn đã hoàn tất.
        </p>
      </div>
    );
  }
  return <div className="grid gap-4 lg:grid-cols-2">{items.map((statement) => <StatementCard key={statement.id} statement={statement} />)}</div>;
}
