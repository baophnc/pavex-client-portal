"use client";

import { useMemo } from "react";

import { createQrMatrix } from "@/lib/qr/qr-matrix";

export function QrCode({ value, label }: { value: string; label: string }) {
  const matrix = useMemo(() => createQrMatrix(value), [value]);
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
