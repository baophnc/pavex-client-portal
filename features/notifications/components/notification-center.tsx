"use client";

import {
  AlertCircleIcon,
  BellIcon,
  CheckCheckIcon,
  CircleUserRoundIcon,
  CreditCardIcon,
  ExternalLinkIcon,
  InfoIcon,
  LoaderCircleIcon,
  MailIcon,
  MailOpenIcon,
  PackageOpenIcon,
  RefreshCwIcon,
  ShieldAlertIcon,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { Button, buttonVariants } from "@/components/ui/button";
import {
  NotificationRequestError,
  listNotifications,
  markEveryNotificationRead,
  updateNotificationReadState,
} from "@/features/notifications/api/notifications";
import type {
  NotificationCategory,
  NotificationFilter,
  NotificationSeverity,
  UserNotification,
} from "@/lib/notifications/contracts";
import { cn } from "@/lib/utils";

const filters: Array<{ value: NotificationFilter; label: string }> = [
  { value: "all", label: "Tất cả" },
  { value: "unread", label: "Chưa đọc" },
  { value: "read", label: "Đã đọc" },
];

const categoryLabels: Record<NotificationCategory, string> = {
  Shipment: "Vận đơn",
  Operations: "Công việc",
  Account: "Tài khoản",
  Billing: "Thanh toán",
  System: "Hệ thống",
};

function CategoryIcon({ category }: { category: NotificationCategory }) {
  const Icon = category === "Shipment"
    ? PackageOpenIcon
    : category === "Account"
      ? CircleUserRoundIcon
      : category === "Billing"
        ? CreditCardIcon
        : InfoIcon;

  return <Icon className="size-5" />;
}

function severityClasses(severity: NotificationSeverity) {
  return cn(
    severity === "Info" && "bg-primary/10 text-primary",
    severity === "Success" && "bg-emerald-500/10 text-emerald-700",
    severity === "Warning" && "bg-brand-accent/20 text-brand-accent-foreground",
    severity === "Critical" && "bg-destructive/10 text-destructive",
  );
}

function formatTime(value: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function matchesFilter(item: UserNotification, filter: NotificationFilter) {
  return filter === "all" ||
    (filter === "read" && item.isRead) ||
    (filter === "unread" && !item.isRead);
}

export function NotificationCenter() {
  const router = useRouter();
  const [filter, setFilter] = useState<NotificationFilter>("all");
  const [items, setItems] = useState<UserNotification[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isMarkingAll, setIsMarkingAll] = useState(false);
  const [error, setError] = useState<NotificationRequestError | null>(null);

  const load = useCallback(async (cursor?: string) => {
    if (cursor) {
      setIsLoadingMore(true);
    } else {
      setIsLoading(true);
    }
    setError(null);

    try {
      const page = await listNotifications({ filter, cursor });
      setItems((current) => cursor ? [...current, ...page.items] : page.items);
      setNextCursor(page.nextCursor);
      setUnreadCount(page.unreadCount);
    } catch (reason) {
      setError(reason instanceof NotificationRequestError
        ? reason
        : new NotificationRequestError(
            "Không thể tải thông báo.",
            "REQUEST_FAILED",
            500,
          ));
      if (!cursor) setItems([]);
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  }, [filter]);

  useEffect(() => {
    let cancelled = false;

    void listNotifications({ filter })
      .then((page) => {
        if (cancelled) return;
        setItems(page.items);
        setNextCursor(page.nextCursor);
        setUnreadCount(page.unreadCount);
        setError(null);
      })
      .catch((reason) => {
        if (cancelled) return;
        setItems([]);
        setError(reason instanceof NotificationRequestError
          ? reason
          : new NotificationRequestError(
              "Không thể tải thông báo.",
              "REQUEST_FAILED",
              500,
            ));
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [filter]);

  async function changeReadState(item: UserNotification, isRead: boolean) {
    if (pendingIds.has(item.id) || item.isRead === isRead) return;
    setPendingIds((current) => new Set(current).add(item.id));

    try {
      const updated = await updateNotificationReadState(item.id, isRead);
      setItems((current) => current
        .map((candidate) => candidate.id === updated.id ? updated : candidate)
        .filter((candidate) => matchesFilter(candidate, filter)));
      setUnreadCount((current) => Math.max(0, current + (isRead ? -1 : 1)));
    } catch (reason) {
      setError(reason instanceof NotificationRequestError
        ? reason
        : new NotificationRequestError(
            "Không thể cập nhật thông báo.",
            "REQUEST_FAILED",
            500,
          ));
    } finally {
      setPendingIds((current) => {
        const next = new Set(current);
        next.delete(item.id);
        return next;
      });
    }
  }

  function changeFilter(nextFilter: NotificationFilter) {
    if (nextFilter === filter) return;
    setIsLoading(true);
    setItems([]);
    setNextCursor(null);
    setFilter(nextFilter);
  }

  async function openNotification(item: UserNotification) {
    if (!item.actionUrl) return;

    if (!item.isRead) {
      await changeReadState(item, true);
    }

    router.push(item.actionUrl);
  }

  async function markAllRead() {
    if (isMarkingAll || unreadCount === 0) return;
    setIsMarkingAll(true);
    setError(null);

    try {
      await markEveryNotificationRead();
      setUnreadCount(0);
      setItems((current) => filter === "unread"
        ? []
        : current.map((item) => ({
            ...item,
            isRead: true,
            readAt: item.readAt ?? new Date().toISOString(),
          })));
    } catch (reason) {
      setError(reason instanceof NotificationRequestError
        ? reason
        : new NotificationRequestError(
            "Không thể đánh dấu tất cả đã đọc.",
            "REQUEST_FAILED",
            500,
          ));
    } finally {
      setIsMarkingAll(false);
    }
  }

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex max-w-full gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Lọc thông báo">
          {filters.map((option) => (
            <Button
              key={option.value}
              type="button"
              role="tab"
              aria-selected={filter === option.value}
              variant={filter === option.value ? "default" : "outline"}
              onClick={() => changeFilter(option.value)}
            >
              {option.label}
            </Button>
          ))}
        </div>
        <Button
          type="button"
          variant="outline"
          disabled={isMarkingAll || unreadCount === 0}
          onClick={() => void markAllRead()}
        >
          {isMarkingAll
            ? <LoaderCircleIcon className="animate-spin" />
            : <CheckCheckIcon />}
          Đánh dấu tất cả đã đọc
        </Button>
      </div>

      {error ? (
        <div role="alert" className="mt-5 flex items-start gap-3 rounded-2xl border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive">
          <AlertCircleIcon className="mt-0.5 size-5 shrink-0" />
          <div className="flex-1">
            <p>{error.message}</p>
            {error.code === "UNAUTHENTICATED" ? (
              <Link href="/login" className={buttonVariants({ size: "sm", className: "mt-3" })}>Đăng nhập</Link>
            ) : (
              <Button type="button" size="sm" variant="outline" className="mt-3" onClick={() => void load()}>
                <RefreshCwIcon /> Thử lại
              </Button>
            )}
          </div>
        </div>
      ) : null}

      {isLoading ? (
        <div className="mt-6 flex items-center justify-center rounded-3xl border bg-card py-24 text-muted-foreground">
          <LoaderCircleIcon className="mr-2 size-5 animate-spin" /> Đang tải thông báo…
        </div>
      ) : error ? null : items.length ? (
        <>
          <div className="mt-6 grid gap-3">
            {items.map((item) => {
              const isPending = pendingIds.has(item.id);

              return (
                <article
                  key={item.id}
                  className={cn(
                    "relative rounded-2xl border bg-card p-5 shadow-sm transition sm:p-6",
                    !item.isRead && "border-primary/25 bg-primary/[0.025] shadow-primary/[0.04]",
                  )}
                >
                  {!item.isRead ? <span className="absolute top-5 right-5 size-2.5 rounded-full bg-primary" aria-label="Chưa đọc" /> : null}
                  <div className="flex items-start gap-4 pr-6">
                    <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-2xl", severityClasses(item.severity))}>
                      {item.severity === "Critical" ? <ShieldAlertIcon className="size-5" /> : <CategoryIcon category={item.category} />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <p className="text-xs font-black tracking-[0.1em] text-primary uppercase">{categoryLabels[item.category]}</p>
                        <time dateTime={item.createdAt} className="text-xs text-muted-foreground">{formatTime(item.createdAt)}</time>
                      </div>
                      <h2 className={cn("mt-2 font-heading text-lg", item.isRead ? "font-bold" : "font-black")}>{item.title}</h2>
                      <p className="mt-2 text-sm leading-7 text-muted-foreground">{item.body}</p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {item.actionUrl ? (
                          <Button type="button" size="sm" disabled={isPending} onClick={() => void openNotification(item)}>
                            Xem chi tiết <ExternalLinkIcon />
                          </Button>
                        ) : null}
                        <Button type="button" size="sm" variant="ghost" disabled={isPending} onClick={() => void changeReadState(item, !item.isRead)}>
                          {isPending
                            ? <LoaderCircleIcon className="animate-spin" />
                            : item.isRead ? <MailIcon /> : <MailOpenIcon />}
                          {item.isRead ? "Đánh dấu chưa đọc" : "Đánh dấu đã đọc"}
                        </Button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
          {nextCursor ? (
            <div className="mt-8 text-center">
              <Button type="button" variant="outline" size="lg" disabled={isLoadingMore} onClick={() => void load(nextCursor)}>
                {isLoadingMore ? <LoaderCircleIcon className="animate-spin" /> : <BellIcon />}
                Xem thêm
              </Button>
            </div>
          ) : null}
        </>
      ) : (
        <div className="mt-6 rounded-3xl border border-dashed bg-card px-6 py-16 text-center">
          <BellIcon className="mx-auto size-10 text-muted-foreground" />
          <h2 className="mt-4 font-heading text-xl font-black">Không có thông báo phù hợp</h2>
          <p className="mt-2 text-sm text-muted-foreground">Những cập nhật quan trọng về tài khoản và vận đơn sẽ xuất hiện tại đây.</p>
        </div>
      )}
    </div>
  );
}
