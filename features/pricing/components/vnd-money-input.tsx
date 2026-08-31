"use client";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const vndInputFormatter = new Intl.NumberFormat("vi-VN", {
  maximumFractionDigits: 0,
});

export function normalizeVndInput(value: string) {
  const digits = value.replace(/\D/g, "");
  if (!digits) return "";

  const normalized = digits.replace(/^0+(?=\d)/, "");
  return normalized.slice(0, 15);
}

export function parseVndAmount(value: string) {
  if (!value.trim()) return 0;
  const amount = Number(value);
  return Number.isSafeInteger(amount) && amount >= 0 ? amount : Number.NaN;
}

export function formatVndInput(value: string) {
  if (!value) return "";
  const amount = Number(value);
  return Number.isSafeInteger(amount) && amount >= 0
    ? vndInputFormatter.format(amount)
    : value;
}

export function VndMoneyInput({
  id,
  value,
  disabled,
  invalid,
  className,
  placeholder = "0",
  onValueChange,
}: {
  id: string;
  value: string;
  disabled?: boolean;
  invalid?: boolean;
  className?: string;
  placeholder?: string;
  onValueChange: (value: string) => void;
}) {
  return (
    <div className="relative">
      <Input
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        value={formatVndInput(value)}
        disabled={disabled}
        aria-invalid={invalid ? true : undefined}
        placeholder={placeholder}
        className={cn("pr-10 tabular-nums", className)}
        onChange={(event) => onValueChange(normalizeVndInput(event.target.value))}
        onBlur={() => {
          if (!value) onValueChange("0");
        }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm font-bold text-muted-foreground"
      >
        ₫
      </span>
    </div>
  );
}
