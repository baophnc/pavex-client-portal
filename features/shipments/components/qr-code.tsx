"use client";

import { useMemo } from "react";

import { createQrMatrix } from "@/lib/qr/qr-matrix";

export function QrCode({ value, label }: { value: string; label: string }) {
  const matrix = useMemo(() => {
    try {
      return createQrMatrix(value);
    } catch {
      return null;
    }
  }, [value]);

  if (!matrix) {
    return (
      <div role="img" aria-label={label} className="flex size-40 items-center justify-center border bg-white p-3 text-center text-xs text-black">
        Mã quá dài để hiển thị dạng QR.
      </div>
    );
  }

  const quietZone = 4;
  const size = matrix.length + quietZone * 2;
  const path = matrix.flatMap((row, y) =>
    row.flatMap((dark, x) => dark ? [`M${x + quietZone} ${y + quietZone}h1v1h-1z`] : []),
  ).join("");

  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${size} ${size}`}
      className="size-40 bg-white"
      shapeRendering="crispEdges"
    >
      <rect width={size} height={size} fill="white" />
      <path d={path} fill="black" />
    </svg>
  );
}
