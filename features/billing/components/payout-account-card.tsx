"use client";

import { AlertCircleIcon, LandmarkIcon, LoaderCircleIcon, PencilIcon } from "lucide-react";
import { type FormEvent, useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAccountSession } from "@/features/account/components/account-provider";
import {
  BillingRequestError,
  getMyPayoutAccount,
  saveMyPayoutAccount,
} from "@/features/billing/api/billing";
import {
  type PayoutAccount,
  type PayoutAccountInput,
  normalizeBankAccountNumber,
} from "@/lib/billing/contracts";
import { formatBillingDateTime } from "@/lib/billing/presentation";

const emptyInput: PayoutAccountInput = { bankName: "", accountNumber: "", accountName: "" };

function validate(input: PayoutAccountInput) {
  if (!input.bankName.trim()) return "Nhập tên ngân hàng.";
  if (!/^\d{6,20}$/.test(normalizeBankAccountNumber(input.accountNumber))) return "Số tài khoản gồm 6–20 chữ số.";
  if (!input.accountName.trim()) return "Nhập tên chủ tài khoản đúng như trên ngân hàng.";
  return null;
}

/** Where Pavex transfers the COD left after each settlement. */
export function PayoutAccountCard() {
  const { account: session } = useAccountSession();
  const canEdit = session?.user.permissionCodes.includes("partners.merchants.manage-own") ?? false;
  const [account, setAccount] = useState<PayoutAccount | null>(null);
  const [input, setInput] = useState<PayoutAccountInput>(emptyInput);
  const [editing, setEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void getMyPayoutAccount()
      .then((result) => {
        if (cancelled) return;
        setAccount(result);
        setEditing(result === null);
      })
      .catch((reason) => {
        if (!cancelled) setError(reason instanceof BillingRequestError ? reason.message : "Không thể tải tài khoản nhận tiền.");
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  function startEditing() {
    setInput(account ? { bankName: account.bankName, accountNumber: account.accountNumber, accountName: account.accountName } : emptyInput);
    setError(null);
    setEditing(true);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = validate(input);
    if (problem) {
      setError(problem);
      return;
    }
    setIsSaving(true);
    setError(null);
    try {
      const saved = await saveMyPayoutAccount({
        bankName: input.bankName.trim(),
        accountNumber: normalizeBankAccountNumber(input.accountNumber),
        accountName: input.accountName.trim(),
      });
      setAccount(saved);
      setEditing(false);
      toast.success("Đã lưu tài khoản nhận tiền.");
    } catch (reason) {
      setError(reason instanceof BillingRequestError ? reason.message : "Không thể lưu tài khoản nhận tiền.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="rounded-3xl border bg-card p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <LandmarkIcon className="size-5" />
          </span>
          <div>
            <h2 className="font-heading text-xl font-black">Tài khoản nhận tiền</h2>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              Sau mỗi kỳ đối soát, Pavex chuyển phần tiền thu hộ còn lại vào tài khoản này.
            </p>
          </div>
        </div>
        {account && !editing && canEdit ? (
          <Button type="button" variant="outline" onClick={startEditing}>
            <PencilIcon /> Sửa
          </Button>
        ) : null}
      </div>

      {isLoading ? (
        <div className="mt-5 flex items-center gap-2 text-sm text-muted-foreground">
          <LoaderCircleIcon className="size-4 animate-spin" /> Đang tải…
        </div>
      ) : editing && canEdit ? (
        <form noValidate onSubmit={save} className="mt-5 grid gap-4 sm:grid-cols-3">
          <div className="grid gap-2">
            <Label htmlFor="payout-bank">Ngân hàng</Label>
            <Input
              id="payout-bank"
              value={input.bankName}
              maxLength={100}
              placeholder="Vietcombank"
              disabled={isSaving}
              onChange={(event) => setInput((current) => ({ ...current, bankName: event.target.value }))}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="payout-number">Số tài khoản</Label>
            <Input
              id="payout-number"
              value={input.accountNumber}
              inputMode="numeric"
              maxLength={40}
              disabled={isSaving}
              onChange={(event) => setInput((current) => ({ ...current, accountNumber: event.target.value }))}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="payout-name">Tên chủ tài khoản</Label>
            <Input
              id="payout-name"
              value={input.accountName}
              maxLength={200}
              placeholder="NGUYEN VAN A"
              disabled={isSaving}
              className="uppercase"
              onChange={(event) => setInput((current) => ({ ...current, accountName: event.target.value }))}
            />
          </div>
          {error ? (
            <p role="alert" className="flex items-center gap-2 text-sm text-destructive sm:col-span-3">
              <AlertCircleIcon className="size-4 shrink-0" /> {error}
            </p>
          ) : null}
          <div className="flex gap-2 sm:col-span-3">
            <Button type="submit" disabled={isSaving}>
              {isSaving ? <LoaderCircleIcon className="animate-spin" /> : null}
              Lưu tài khoản
            </Button>
            {account ? (
              <Button type="button" variant="ghost" disabled={isSaving} onClick={() => setEditing(false)}>Hủy</Button>
            ) : null}
          </div>
        </form>
      ) : account ? (
        <dl className="mt-5 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-muted p-4"><dt className="text-xs text-muted-foreground">Ngân hàng</dt><dd className="mt-1 text-sm font-bold">{account.bankName}</dd></div>
          <div className="rounded-2xl bg-muted p-4"><dt className="text-xs text-muted-foreground">Số tài khoản</dt><dd className="mt-1 font-mono text-sm font-bold">{account.accountNumber}</dd></div>
          <div className="rounded-2xl bg-muted p-4"><dt className="text-xs text-muted-foreground">Chủ tài khoản</dt><dd className="mt-1 text-sm font-bold">{account.accountName}</dd></div>
          <p className="text-xs text-muted-foreground sm:col-span-3">Cập nhật {formatBillingDateTime(account.updatedAt)}</p>
        </dl>
      ) : (
        <div role="alert" className="mt-5 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm">
          {error ?? "Chưa có tài khoản nhận tiền. Pavex chưa thể chuyển tiền thu hộ cho bạn."}
          {!canEdit ? " Chỉ chủ tài khoản Merchant mới thêm được tài khoản nhận tiền." : null}
        </div>
      )}
    </section>
  );
}
