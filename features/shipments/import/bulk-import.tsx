"use client";

import {
  CheckCircle2Icon,
  DownloadIcon,
  FileSpreadsheetIcon,
  LoaderCircleIcon,
  RotateCcwIcon,
  UploadIcon,
  XCircleIcon,
} from "lucide-react";
import Link from "next/link";
import { readSheet } from "read-excel-file/browser";
import { type ReactNode, useRef, useState } from "react";
import { toast } from "sonner";

import { Button, buttonVariants } from "@/components/ui/button";
import { getProvinces, getWards } from "@/features/addresses/api/addresses";
import { getMerchantPickupAddresses } from "@/features/merchants/api/pickup-addresses";
import { createShipmentsBulk, ShipmentRequestError } from "@/features/shipments/api/shipments";
import { BULK_SLICE_SIZE, type BulkOrderRow, type BulkRowResult } from "@/lib/shipments/bulk";
import { formatCurrency } from "@/lib/shipments/presentation";
import { cn } from "@/lib/utils";

import { type CellValue, ORDER_SHEET, type ParsedRow, parseOrderSheet, provincesInSheet, withClientKeys } from "./parse-orders";

export const TEMPLATE_URL = "/templates/mau-tao-don-hang-loat.xlsx";

type Stage = "idle" | "reading" | "preview" | "sending" | "done";

/** Upload the bulk-order spreadsheet, check every row, then create the valid orders a slice at a time. */
export function BulkImport() {
  const input = useRef<HTMLInputElement>(null);
  const [stage, setStage] = useState<Stage>("idle");
  const [fileName, setFileName] = useState("");
  const [rows, setRows] = useState<ParsedRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<Map<number, BulkRowResult>>(new Map());
  const [batchId, setBatchId] = useState("");
  const [sent, setSent] = useState(0);

  const valid = rows.filter((row) => row.order);
  const invalid = rows.length - valid.length;
  const created = [...results.values()].filter((result) => result.status === "CREATED");
  const failed = [...results.values()].filter((result) => result.status === "FAILED");

  async function read(file: File) {
    setStage("reading");
    setError(null);
    setResults(new Map());
    setFileName(file.name);
    try {
      const data = (await readSheet(file, ORDER_SHEET)) as CellValue[][];
      const [provinces, pickups] = await Promise.all([getProvinces(), getMerchantPickupAddresses()]);
      const codes = provincesInSheet(data, provinces);
      const wards = new Map(await Promise.all(codes.map(async (code) => [code, await getWards(code)] as const)));
      const parsed = parseOrderSheet(data, { provinces, wards, pickups });
      if (parsed.error) {
        setError(parsed.error);
        setStage("idle");
        return;
      }
      setRows(parsed.rows);
      setBatchId(crypto.randomUUID());
      setStage("preview");
    } catch (reason) {
      setError(readFailure(reason));
      setStage("idle");
    } finally {
      if (input.current) input.current.value = "";
    }
  }

  async function send(orders: BulkOrderRow[]) {
    setStage("sending");
    setSent(0);
    const keyed = await withClientKeys(orders);
    const next = new Map(results);
    for (let start = 0; start < keyed.length; start += BULK_SLICE_SIZE) {
      const slice = keyed.slice(start, start + BULK_SLICE_SIZE);
      try {
        for (const result of await createShipmentsBulk({ batchId, rows: slice })) next.set(result.rowNumber, result);
      } catch (reason) {
        const message = reason instanceof ShipmentRequestError
          ? reason.message
          : "Không gửi được nhóm đơn này. Bấm \"Thử lại các dòng lỗi\" để gửi lại.";
        for (const order of slice) next.set(order.rowNumber, { rowNumber: order.rowNumber, status: "FAILED", message });
        if (reason instanceof ShipmentRequestError && (reason.status === 401 || reason.status === 403)) break;
      }
      setResults(new Map(next));
      setSent(Math.min(start + slice.length, keyed.length));
    }
    setStage("done");
    const madeNow = [...next.values()].filter((result) => result.status === "CREATED").length;
    toast.success(`Đã tạo ${madeNow.toLocaleString("vi-VN")} vận đơn.`);
  }

  function retryFailed() {
    const failedRows = new Set(failed.map((result) => result.rowNumber));
    void send(valid.filter((row) => failedRows.has(row.rowNumber)).map((row) => row.order as BulkOrderRow));
  }

  function reset() {
    setStage("idle");
    setRows([]);
    setResults(new Map());
    setError(null);
    setFileName("");
  }

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border bg-card p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-2xl">
            <h2 className="font-heading text-xl font-black">1. Tải file mẫu và điền đơn</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Mỗi dòng là một đơn (một kiện). Tỉnh, phường/xã, loại hàng, dịch vụ và người trả cước chọn trong danh sách
              thả xuống. Tối đa 1.000 đơn mỗi lần; xem sheet &quot;Huong dan&quot; trong file.
            </p>
          </div>
          <a href={TEMPLATE_URL} download className={buttonVariants({ variant: "outline", className: "h-10 shrink-0" })}>
            <DownloadIcon /> Tải file mẫu
          </a>
        </div>
      </section>

      <section className="rounded-3xl border bg-card p-5 shadow-sm sm:p-6">
        <h2 className="font-heading text-xl font-black">2. Tải file lên và kiểm tra</h2>
        <input
          ref={input}
          type="file"
          accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          className="sr-only"
          id="bulk-orders-file"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void read(file);
          }}
        />
        <label
          htmlFor="bulk-orders-file"
          className={cn(
            "mt-4 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed p-8 text-center transition-colors hover:border-primary/40 hover:bg-primary/[0.03]",
            (stage === "reading" || stage === "sending") && "pointer-events-none opacity-60",
          )}
        >
          {stage === "reading" ? <LoaderCircleIcon className="size-6 animate-spin text-primary" /> : <UploadIcon className="size-6 text-primary" />}
          <span className="text-sm font-bold">{stage === "reading" ? "Đang đọc file…" : "Chọn file Excel (.xlsx) đã điền"}</span>
          {fileName ? <span className="text-xs text-muted-foreground"><FileSpreadsheetIcon className="mr-1 inline size-3.5" />{fileName}</span> : null}
        </label>
        {error ? (
          <div role="alert" className="mt-4 rounded-2xl border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive">
            {error}
          </div>
        ) : null}
      </section>

      {rows.length ? (
        <section className="rounded-3xl border bg-card p-5 shadow-sm sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-heading text-xl font-black">3. Tạo vận đơn</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {rows.length.toLocaleString("vi-VN")} dòng: {valid.length.toLocaleString("vi-VN")} hợp lệ
                {invalid ? `, ${invalid.toLocaleString("vi-VN")} cần sửa trong file` : ""}
                {results.size ? ` · đã tạo ${created.length.toLocaleString("vi-VN")}, lỗi ${failed.length.toLocaleString("vi-VN")}` : ""}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {stage === "preview" && valid.length ? (
                <Button size="lg" className="h-10" onClick={() => void send(valid.map((row) => row.order as BulkOrderRow))}>
                  Tạo {valid.length.toLocaleString("vi-VN")} vận đơn hợp lệ
                </Button>
              ) : null}
              {stage === "done" && failed.length ? (
                <Button variant="outline" size="lg" className="h-10" onClick={retryFailed}>
                  <RotateCcwIcon /> Thử lại các dòng lỗi
                </Button>
              ) : null}
              {stage === "done" ? (
                <>
                  <Link href="/shipments" className={buttonVariants({ size: "lg", className: "h-10" })}>Xem danh sách vận đơn</Link>
                  <Button variant="ghost" size="lg" className="h-10" onClick={reset}>Tải file khác</Button>
                </>
              ) : null}
            </div>
          </div>

          {stage === "sending" ? (
            <div className="mt-4" aria-live="polite">
              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div className="h-full bg-primary transition-all" style={{ width: `${(sent / Math.max(valid.length, 1)) * 100}%` }} />
              </div>
              <p className="mt-2 text-xs text-muted-foreground">Đang tạo vận đơn… {sent.toLocaleString("vi-VN")}/{valid.length.toLocaleString("vi-VN")}</p>
            </div>
          ) : null}

          <div className="mt-5 overflow-x-auto rounded-2xl border">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-surface-subtle text-xs font-bold text-muted-foreground">
                <tr>
                  <th className="px-3 py-2">Dòng</th>
                  <th className="px-3 py-2">Người nhận</th>
                  <th className="px-3 py-2">Nơi nhận</th>
                  <th className="px-3 py-2 text-right">COD</th>
                  <th className="px-3 py-2">Kết quả</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {rows.map((row) => (
                  <ResultRow key={row.rowNumber} row={row} result={results.get(row.rowNumber)} />
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </div>
  );
}

function ResultRow({ row, result }: { row: ParsedRow; result?: BulkRowResult }) {
  let outcome: ReactNode;
  if (row.errors.length) {
    outcome = <span className="text-destructive">{row.errors.join(" ")}</span>;
  } else if (result?.status === "CREATED") {
    outcome = (
      <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
        <CheckCircle2Icon className="size-4" />
        <Link href={`/shipments/${encodeURIComponent(result.trackingCode ?? "")}`} className="font-mono font-bold underline">
          {result.trackingCode}
        </Link>
        {result.shippingFee !== undefined ? <span className="text-muted-foreground">· cước {formatCurrency(result.shippingFee)}</span> : null}
        {result.replayed ? <span className="text-muted-foreground">· đã tạo trước đó</span> : null}
      </span>
    );
  } else if (result?.status === "FAILED") {
    outcome = <span className="inline-flex items-start gap-1.5 text-destructive"><XCircleIcon className="mt-0.5 size-4 shrink-0" />{result.message}</span>;
  } else {
    outcome = <span className="text-muted-foreground">Hợp lệ</span>;
  }
  return (
    <tr className={cn(row.errors.length && "bg-destructive/[0.03]")}>
      <td className="px-3 py-2 font-mono text-xs">{row.rowNumber}</td>
      <td className="px-3 py-2 font-semibold">{row.recipientName || "—"}</td>
      <td className="px-3 py-2 text-muted-foreground">{row.place || "—"}</td>
      <td className="px-3 py-2 text-right">{row.codAmount ? formatCurrency(row.codAmount) : "—"}</td>
      <td className="px-3 py-2">{outcome}</td>
    </tr>
  );
}

function readFailure(reason: unknown) {
  const name = reason instanceof Error ? reason.name : "";
  if (name === "SheetNotFoundError") return `Không thấy sheet "${ORDER_SHEET}". Hãy dùng file mẫu của Pavex.`;
  if (name === "InvalidSpreadsheetError" || name === "InvalidInputError") return "File không đọc được. Hãy lưu lại dưới dạng Excel (.xlsx) rồi thử lại.";
  if (reason instanceof Error && reason.message && /[À-ỹ]/.test(reason.message)) return reason.message;
  return "Không đọc được file hoặc tải danh mục. Vui lòng thử lại.";
}
