import Link from "next/link";

import { cn } from "@/lib/utils";

type BrandMarkProps = {
  className?: string;
  inverse?: boolean;
};

export function BrandMark({ className, inverse = false }: BrandMarkProps) {
  return (
    <Link
      href="/"
      aria-label="Pavex - Trang chủ"
      className={cn(
        "group inline-flex shrink-0 items-center gap-2.5 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
        className,
      )}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 44 44"
        className="size-9 overflow-visible"
      >
        <path
          d="M7 8.5C7 6.57 8.57 5 10.5 5H25c7.73 0 14 6.27 14 14s-6.27 14-14 14h-7v6H7V8.5Z"
          className={inverse ? "fill-white" : "fill-primary"}
        />
        <path
          d="M18 14h7a5 5 0 0 1 0 10h-7V14Z"
          className="fill-brand-accent"
        />
        <path
          d="m25.5 27.5 6.75 4.5-6.75 4.5v-9Z"
          className="fill-brand-accent"
        />
      </svg>
      <span
        className={cn(
          "font-heading text-[1.35rem] font-black tracking-[-0.055em]",
          inverse ? "text-white" : "text-foreground",
        )}
      >
        PAVEX
      </span>
    </Link>
  );
}
