"use client";

import {
  AlertCircleIcon,
  CircleUserRoundIcon,
  Clock3Icon,
  LaptopIcon,
  LoaderCircleIcon,
  LogOutIcon,
  MonitorSmartphoneIcon,
  RefreshCwIcon,
  ShieldCheckIcon,
  SmartphoneIcon,
  Trash2Icon,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  type AccountSessionItem,
  getAccountSessions,
  logoutAllAccountSessions,
  revokeAccountSession,
  SecurityRequestError,
} from "@/features/account/api/security";
import { useAccountSession } from "@/features/account/components/account-provider";
import { cn } from "@/lib/utils";

type LoadState = "loading" | "ready" | "error";

export function SessionManagementPanel() {
  const { clear } = useAccountSession();
  const [sessions, setSessions] = useState<AccountSessionItem[]>([]);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [error, setError] = useState<string | null>(null);
  const [sessionToRevoke, setSessionToRevoke] =
    useState<AccountSessionItem | null>(null);
  const [isRevoking, setIsRevoking] = useState(false);
  const [isLogoutAllOpen, setIsLogoutAllOpen] = useState(false);
  const [isLoggingOutAll, setIsLoggingOutAll] = useState(false);
  const [signedOut, setSignedOut] = useState(false);

  const loadSessions = useCallback(async (signal?: AbortSignal) => {
    setError(null);

    try {
      const nextSessions = await getAccountSessions(signal);
      setSessions(nextSessions);
      setLoadState("ready");
    } catch (requestError) {
      if (
        requestError instanceof DOMException &&
        requestError.name === "AbortError"
      ) {
        return;
      }

      setError(
        requestError instanceof SecurityRequestError
          ? requestError.message
          : "Không thể tải các phiên đăng nhập.",
      );
      setLoadState("error");
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadSessions(controller.signal);
    return () => controller.abort();
  }, [loadSessions]);

  async function handleRevokeSession() {
    if (!sessionToRevoke) {
      return;
    }

    setIsRevoking(true);
    setError(null);

    try {
      await revokeAccountSession(sessionToRevoke.sessionId);
      setSessions((current) =>
        current.filter(
          (session) => session.sessionId !== sessionToRevoke.sessionId,
        ),
      );
      setSessionToRevoke(null);
    } catch (requestError) {
      if (
        requestError instanceof SecurityRequestError &&
        requestError.code === "SESSION_NOT_FOUND"
      ) {
        setSessions((current) =>
          current.filter(
            (session) => session.sessionId !== sessionToRevoke.sessionId,
          ),
        );
        setSessionToRevoke(null);
        return;
      }

      setError(
        requestError instanceof SecurityRequestError
          ? requestError.message
          : "Không thể thu hồi phiên đăng nhập này.",
      );
      setSessionToRevoke(null);
    } finally {
      setIsRevoking(false);
    }
  }

  async function handleLogoutAll() {
    setIsLoggingOutAll(true);
    setError(null);

    try {
      await logoutAllAccountSessions();
      clear();
      setSessions([]);
      setIsLogoutAllOpen(false);
      setSignedOut(true);
    } catch (requestError) {
      setError(
        requestError instanceof SecurityRequestError
          ? requestError.message
          : "Không thể đăng xuất các thiết bị. Vui lòng thử lại.",
      );
      setIsLogoutAllOpen(false);
    } finally {
      setIsLoggingOutAll(false);
    }
  }

  if (signedOut) {
    return (
      <div
        role="status"
        className="rounded-3xl border border-emerald-600/20 bg-emerald-600/[0.05] p-5 sm:p-7"
      >
        <span className="flex size-12 items-center justify-center rounded-2xl bg-emerald-600/10 text-emerald-700">
          <ShieldCheckIcon className="size-6" />
        </span>
        <h2 className="mt-5 font-heading text-xl font-black tracking-tight text-foreground">
          Đã đăng xuất tất cả thiết bị
        </h2>
        <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
          Tất cả phiên đăng nhập đang hoạt động đã được thu hồi. Bạn cần đăng
          nhập lại để tiếp tục sử dụng Pavex.
        </p>
        <Button
          render={<Link href="/login?returnTo=%2Faccount%2Fsecurity" />}
          nativeButton={false}
          className="mt-5 h-11 rounded-xl font-bold"
        >
          Đăng nhập lại
          <LogOutIcon data-icon="inline-end" />
        </Button>
      </div>
    );
  }

  return (
    <>
      <section className="overflow-hidden rounded-[1.75rem] border border-border/70 bg-card shadow-[0_1.25rem_4rem_-2.5rem_color-mix(in_oklch,var(--foreground)_24%,transparent)]">
        <div className="flex flex-col gap-4 border-b bg-muted/30 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7 sm:py-6">
          <div className="flex items-start gap-3.5">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <MonitorSmartphoneIcon className="size-5" />
            </span>
            <div>
              <h2 className="font-heading text-lg font-black tracking-tight sm:text-xl">
                Thiết bị đã đăng nhập
              </h2>
              <p className="mt-1 max-w-xl text-sm leading-6 text-muted-foreground">
                Kiểm tra và thu hồi các phiên đăng nhập còn hoạt động trên tài
                khoản.
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            className="min-h-11 rounded-xl px-3.5 font-bold sm:self-center"
            disabled={loadState === "loading"}
            onClick={() => {
              setLoadState("loading");
              void loadSessions();
            }}
          >
            <RefreshCwIcon
              className={cn(loadState === "loading" && "animate-spin")}
              data-icon="inline-start"
            />
            Làm mới
          </Button>
        </div>

        <div className="px-5 py-6 sm:px-7 sm:py-7">
          {error ? (
            <div
              role="alert"
              className="mb-5 flex items-start gap-3 rounded-xl border border-destructive/20 bg-destructive/8 px-4 py-3 text-sm leading-6 text-destructive"
            >
              <AlertCircleIcon className="mt-0.5 size-4 shrink-0" />
              <p>{error}</p>
            </div>
          ) : null}

          {loadState === "loading" ? (
            <SessionListSkeleton />
          ) : loadState === "error" && sessions.length === 0 ? (
            <div className="rounded-2xl border border-dashed bg-muted/20 px-5 py-8 text-center">
              <CircleUserRoundIcon className="mx-auto size-8 text-muted-foreground" />
              <p className="mt-3 text-sm font-bold">
                Chưa thể tải danh sách phiên
              </p>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                Hãy thử làm mới sau khi kết nối ổn định trở lại.
              </p>
            </div>
          ) : sessions.length === 0 ? (
            <div className="rounded-2xl border border-dashed bg-muted/20 px-5 py-8 text-center">
              <ShieldCheckIcon className="mx-auto size-8 text-emerald-700" />
              <p className="mt-3 text-sm font-bold">
                Không có phiên hoạt động khác
              </p>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                Danh sách session hiện không có refresh token nào còn hoạt động.
              </p>
            </div>
          ) : (
            <div className="grid gap-3">
              {sessions.map((session) => (
                <SessionCard
                  key={session.sessionId}
                  session={session}
                  disabled={isRevoking || isLoggingOutAll}
                  onRevoke={() => setSessionToRevoke(session)}
                />
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-3 border-t bg-muted/20 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <div>
            <p className="text-sm font-bold text-foreground">
              Nghi ngờ tài khoản bị truy cập?
            </p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              Thu hồi toàn bộ session và đăng nhập lại trên thiết bị bạn tin
              cậy.
            </p>
          </div>
          <Button
            type="button"
            variant="destructive"
            className="min-h-11 rounded-xl px-4 font-bold"
            disabled={isLoggingOutAll}
            onClick={() => setIsLogoutAllOpen(true)}
          >
            <LogOutIcon data-icon="inline-start" />
            Đăng xuất tất cả
          </Button>
        </div>
      </section>

      <Dialog
        open={sessionToRevoke !== null}
        onOpenChange={(open) => {
          if (!open && !isRevoking) {
            setSessionToRevoke(null);
          }
        }}
      >
        <DialogContent className="rounded-2xl sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg font-black">
              Thu hồi phiên đăng nhập?
            </DialogTitle>
            <DialogDescription className="leading-6">
              Thiết bị này sẽ không thể tiếp tục làm mới phiên sau khi session
              bị thu hồi. Nếu đây là thiết bị bạn đang dùng, bạn có thể cần đăng
              nhập lại.
            </DialogDescription>
          </DialogHeader>
          {sessionToRevoke ? (
            <div className="rounded-xl border bg-muted/30 p-3.5 text-sm">
              <p className="font-bold">
                {describeDevice(sessionToRevoke.userAgent)}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                IP {sessionToRevoke.ipAddress || "không xác định"}
              </p>
            </div>
          ) : null}
          <DialogFooter>
            <DialogClose
              render={<Button variant="outline" className="min-h-11 rounded-xl" />}
              disabled={isRevoking}
            >
              Hủy
            </DialogClose>
            <Button
              type="button"
              variant="destructive"
              className="min-h-11 rounded-xl font-bold"
              disabled={isRevoking}
              onClick={() => void handleRevokeSession()}
            >
              {isRevoking ? (
                <>
                  <LoaderCircleIcon
                    className="animate-spin"
                    data-icon="inline-start"
                  />
                  Đang thu hồi...
                </>
              ) : (
                <>
                  <Trash2Icon data-icon="inline-start" />
                  Thu hồi phiên
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={isLogoutAllOpen}
        onOpenChange={(open) => {
          if (!isLoggingOutAll) {
            setIsLogoutAllOpen(open);
          }
        }}
      >
        <DialogContent className="rounded-2xl sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg font-black">
              Đăng xuất tất cả thiết bị?
            </DialogTitle>
            <DialogDescription className="leading-6">
              Tất cả refresh session của tài khoản, bao gồm thiết bị này, sẽ bị
              thu hồi. Bạn phải đăng nhập lại để tiếp tục.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose
              render={<Button variant="outline" className="min-h-11 rounded-xl" />}
              disabled={isLoggingOutAll}
            >
              Hủy
            </DialogClose>
            <Button
              type="button"
              variant="destructive"
              className="min-h-11 rounded-xl font-bold"
              disabled={isLoggingOutAll}
              onClick={() => void handleLogoutAll()}
            >
              {isLoggingOutAll ? (
                <>
                  <LoaderCircleIcon
                    className="animate-spin"
                    data-icon="inline-start"
                  />
                  Đang đăng xuất...
                </>
              ) : (
                <>
                  <LogOutIcon data-icon="inline-start" />
                  Đăng xuất tất cả
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function SessionCard({
  session,
  disabled,
  onRevoke,
}: {
  session: AccountSessionItem;
  disabled: boolean;
  onRevoke: () => void;
}) {
  const device = getDevicePresentation(session.userAgent);
  const DeviceIcon = device.icon;

  return (
    <article className="group rounded-2xl border border-border/70 bg-background/80 p-4 transition-[border-color,background-color,box-shadow,transform] hover:-translate-y-0.5 hover:border-primary/20 hover:bg-card hover:shadow-sm sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3.5">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground">
            <DeviceIcon className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-black text-foreground">
              {device.label}
            </p>
            <p className="mt-1 truncate text-xs text-muted-foreground">
              {session.userAgent || "Không có thông tin trình duyệt"}
            </p>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <LaptopIcon className="size-3.5" />
                IP {session.ipAddress || "không xác định"}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock3Icon className="size-3.5" />
                Hết hạn {formatExpiry(session.expiresAt)}
              </span>
            </div>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          className="min-h-11 rounded-xl px-3.5 text-xs font-bold sm:shrink-0"
          disabled={disabled}
          onClick={onRevoke}
        >
          <Trash2Icon data-icon="inline-start" />
          Thu hồi
        </Button>
      </div>
    </article>
  );
}

function SessionListSkeleton() {
  return (
    <div className="grid gap-3" aria-label="Đang tải danh sách phiên">
      {[0, 1].map((item) => (
        <div key={item} className="animate-pulse rounded-2xl border p-4 sm:p-5">
          <div className="flex gap-3.5">
            <div className="size-10 rounded-xl bg-muted" />
            <div className="flex-1">
              <div className="h-4 w-36 rounded bg-muted" />
              <div className="mt-2 h-3 w-full max-w-sm rounded bg-muted" />
              <div className="mt-4 h-3 w-52 rounded bg-muted" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function getDevicePresentation(userAgent: string | null) {
  const value = userAgent?.toLowerCase() ?? "";
  const mobile = /iphone|ipad|android|mobile/.test(value);
  const browser = value.includes("edg/")
    ? "Microsoft Edge"
    : value.includes("firefox/")
      ? "Firefox"
      : value.includes("chrome/") || value.includes("crios/")
        ? "Chrome"
        : value.includes("safari/")
          ? "Safari"
          : "Trình duyệt";
  const platform = value.includes("windows")
    ? "Windows"
    : value.includes("mac os") || value.includes("macintosh")
      ? "macOS"
      : value.includes("iphone") || value.includes("ipad")
        ? "iOS/iPadOS"
        : value.includes("android")
          ? "Android"
          : value.includes("linux")
            ? "Linux"
            : null;

  return {
    label: platform ? `${browser} trên ${platform}` : browser,
    icon: mobile ? SmartphoneIcon : LaptopIcon,
  };
}

function describeDevice(userAgent: string | null) {
  return getDevicePresentation(userAgent).label;
}

function formatExpiry(value: string) {
  const date = new Date(value);

  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(date);
}
