"use client";

import {
  AlertCircleIcon,
  BellIcon,
  CheckCheckIcon,
  CircleUserRoundIcon,
  CreditCardIcon,
  InfoIcon,
  LoaderCircleIcon,
  PackageOpenIcon,
  RefreshCwIcon,
  ShieldAlertIcon,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getUnreadNotificationCount,
  listNotifications,
  markEveryNotificationRead,
  updateNotificationReadState,
} from "@/features/notifications/api/notifications";
import type {
  NotificationCategory,
  NotificationSeverity,
  UserNotification,
} from "@/lib/notifications/contracts";
import { cn } from "@/lib/utils";

const categoryLabels: Record<NotificationCategory, string> = {
  Shipment: "Vận đơn",
  Operations: "Công việc",
  Account: "Tài khoản",
  Billing: "Thanh toán",
  System: "Hệ thống",
};

function NotificationIcon({
  category,
  severity,
}: {
  category: NotificationCategory;
  severity: NotificationSeverity;
}) {
  if (severity === "Critical") {
    return <ShieldAlertIcon className="size-4" />;
  }

  const Icon =
    category === "Shipment"
      ? PackageOpenIcon
      : category === "Account"
        ? CircleUserRoundIcon
        : category === "Billing"
          ? CreditCardIcon
          : InfoIcon;

  return <Icon className="size-4" />;
}

function severityClasses(severity: NotificationSeverity) {
  return cn(
    severity === "Info" && "bg-primary/10 text-primary",
    severity === "Success" &&
      "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    severity === "Warning" &&
      "bg-brand-accent/20 text-brand-accent-foreground",
    severity === "Critical" && "bg-destructive/10 text-destructive",
  );
}

function formatRelativeTime(value: string) {
  const elapsedSeconds = Math.max(
    0,
    Math.floor((Date.now() - new Date(value).getTime()) / 1000),
  );

  if (elapsedSeconds < 60) return "Vừa xong";
  if (elapsedSeconds < 3600) return `${Math.floor(elapsedSeconds / 60)} phút trước`;
  if (elapsedSeconds < 86_400) return `${Math.floor(elapsedSeconds / 3600)} giờ trước`;
  if (elapsedSeconds < 604_800) return `${Math.floor(elapsedSeconds / 86_400)} ngày trước`;

  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(value));
}

export function NotificationBell({ enabled }: { enabled: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [count, setCount] = useState<number | null>(null);
  const [items, setItems] = useState<UserNotification[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isMarkingAll, setIsMarkingAll] = useState(false);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadCount = useCallback(() => {
    if (!enabled) return;

    void getUnreadNotificationCount()
      .then(setCount)
      .catch(() => setCount(null));
  }, [enabled]);

  const loadNotifications = useCallback(async () => {
    if (!enabled) return;

    setIsLoading(true);
    setError(null);

    try {
      const page = await listNotifications({ filter: "all" });
      setItems(page.items.slice(0, 5));
      setCount(page.unreadCount);
    } catch {
      setError("Không thể tải thông báo lúc này.");
    } finally {
      setIsLoading(false);
    }
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;
    loadCount();

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === "visible") loadCount();
    }, 60_000);
    const handleVisibility = () => {
      if (document.visibilityState === "visible") loadCount();
    };
    const handleUpdated = () => {
      loadCount();
      if (open) void loadNotifications();
    };

    window.addEventListener("pavex:notifications-updated", handleUpdated);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("pavex:notifications-updated", handleUpdated);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [enabled, loadCount, loadNotifications, open]);

  if (!enabled) return null;

  const label = count && count > 0
    ? `${count} thông báo chưa đọc`
    : "Thông báo";

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    if (nextOpen) {
      void loadNotifications();
    }
  }

  async function openNotification(item: UserNotification) {
    if (pendingId) return;
    setPendingId(item.id);

    try {
      if (!item.isRead) {
        const updated = await updateNotificationReadState(item.id, true);
        setItems((current) =>
          current.map((candidate) =>
            candidate.id === updated.id ? updated : candidate,
          ),
        );
        setCount((current) => Math.max(0, (current ?? 1) - 1));
      }

      setOpen(false);
      if (item.actionUrl) {
        router.push(item.actionUrl);
      }
    } catch {
      toast.error("Không thể cập nhật thông báo.");
    } finally {
      setPendingId(null);
    }
  }

  async function markAllRead() {
    if (isMarkingAll || !count) return;
    setIsMarkingAll(true);

    try {
      await markEveryNotificationRead();
      setCount(0);
      setItems((current) =>
        current.map((item) => ({
          ...item,
          isRead: true,
          readAt: item.readAt ?? new Date().toISOString(),
        })),
      );
      toast.success("Đã đánh dấu tất cả thông báo đã đọc.");
    } catch {
      toast.error("Không thể đánh dấu tất cả đã đọc.");
    } finally {
      setIsMarkingAll(false);
    }
  }

  return (
    <DropdownMenu open={open} onOpenChange={handleOpenChange}>
      <DropdownMenuTrigger
        render={
          <Button
            variant="outline"
            size="icon-lg"
            className="relative"
            aria-label={label}
            title={label}
          />
        }
      >
        <BellIcon />
        {count && count > 0 ? (
          <span className="absolute -top-1.5 -right-1.5 flex min-w-5 items-center justify-center rounded-full bg-destructive px-1 text-[0.65rem] leading-5 font-black text-white ring-2 ring-background">
            {count > 99 ? "99+" : count}
          </span>
        ) : null}
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={10}
        className="w-[min(24rem,calc(100vw-2rem))] overflow-hidden rounded-2xl p-0 shadow-2xl shadow-primary/10"
      >
        <div className="flex items-center justify-between gap-4 border-b px-4 py-3.5">
          <div>
            <p className="font-heading text-base font-black">Thông báo</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {count ? `${count} nội dung chưa đọc` : "Bạn đã đọc hết"}
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={isMarkingAll || !count}
            onClick={() => void markAllRead()}
          >
            {isMarkingAll ? (
              <LoaderCircleIcon className="animate-spin" />
            ) : (
              <CheckCheckIcon />
            )}
            Đọc tất cả
          </Button>
        </div>

        <div className="max-h-[25rem] overflow-y-auto p-1.5">
          {isLoading ? (
            <div className="grid gap-2 p-2" aria-label="Đang tải thông báo">
              {[1, 2, 3].map((item) => (
                <div key={item} className="flex gap-3 rounded-xl p-2">
                  <Skeleton className="size-10 shrink-0 rounded-xl" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-3 w-2/3" />
                    <Skeleton className="h-3 w-full" />
                    <Skeleton className="h-3 w-1/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="m-2 rounded-xl border border-destructive/20 bg-destructive/5 p-4 text-center text-sm text-destructive">
              <AlertCircleIcon className="mx-auto size-5" />
              <p className="mt-2">{error}</p>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="mt-3"
                onClick={() => void loadNotifications()}
              >
                <RefreshCwIcon /> Thử lại
              </Button>
            </div>
          ) : items.length ? (
            items.map((item) => (
              <DropdownMenuItem
                key={item.id}
                disabled={pendingId === item.id}
                onClick={() => void openNotification(item)}
                className={cn(
                  "relative items-start gap-3 rounded-xl px-3 py-3",
                  !item.isRead && "bg-primary/[0.045]",
                )}
              >
                <span
                  className={cn(
                    "mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl",
                    severityClasses(item.severity),
                  )}
                >
                  {pendingId === item.id ? (
                    <LoaderCircleIcon className="size-4 animate-spin" />
                  ) : (
                    <NotificationIcon
                      category={item.category}
                      severity={item.severity}
                    />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-3">
                    <span className="text-[0.65rem] font-black tracking-[0.08em] text-primary uppercase">
                      {categoryLabels[item.category]}
                    </span>
                    <time
                      dateTime={item.createdAt}
                      className="shrink-0 text-[0.65rem] text-muted-foreground"
                    >
                      {formatRelativeTime(item.createdAt)}
                    </time>
                  </span>
                  <span
                    className={cn(
                      "mt-1 block truncate text-sm",
                      item.isRead ? "font-semibold" : "font-black",
                    )}
                  >
                    {item.title}
                  </span>
                  <span className="mt-1 line-clamp-2 block text-xs leading-5 text-muted-foreground">
                    {item.body}
                  </span>
                </span>
                {!item.isRead ? (
                  <span
                    className="absolute top-3 right-2 size-2 rounded-full bg-primary"
                    aria-label="Chưa đọc"
                  />
                ) : null}
              </DropdownMenuItem>
            ))
          ) : (
            <div className="px-5 py-12 text-center">
              <BellIcon className="mx-auto size-8 text-muted-foreground" />
              <p className="mt-3 font-heading font-black">Chưa có thông báo</p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                Cập nhật về tài khoản và vận đơn sẽ xuất hiện tại đây.
              </p>
            </div>
          )}
        </div>

        <DropdownMenuSeparator className="m-0" />
        <div className="p-1.5">
          <DropdownMenuItem
            render={<Link href="/notifications" />}
            className="justify-center rounded-xl py-2.5 font-bold text-primary"
          >
            Xem tất cả thông báo
          </DropdownMenuItem>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
