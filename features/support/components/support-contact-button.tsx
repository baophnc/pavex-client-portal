import { HeadphonesIcon } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Floating shortcut to the support request form on /support. */
export function SupportContactButton() {
  return (
    <div className="fixed right-4 bottom-4 z-50 sm:right-6 sm:bottom-6">
      <Link
        href="/support#gui-yeu-cau"
        aria-label="Liên hệ hỗ trợ"
        className={cn(
          buttonVariants({ size: "lg" }),
          "h-14 rounded-full px-5 shadow-xl shadow-primary/25",
        )}
      >
        <HeadphonesIcon className="size-5" />
        <span className="hidden sm:inline">Liên hệ hỗ trợ</span>
      </Link>
    </div>
  );
}
