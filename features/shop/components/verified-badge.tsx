import { BadgeCheckIcon } from "lucide-react";

import { cn } from "@/lib/utils";

export function VerifiedShopBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300",
        className,
      )}
    >
      <BadgeCheckIcon className="size-3.5" aria-hidden />
      Shop đã xác minh
    </span>
  );
}
