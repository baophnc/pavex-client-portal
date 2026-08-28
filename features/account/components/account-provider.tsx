"use client";

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  AccountRequestError,
  getAccount,
} from "@/features/account/api/account";
import type { AccountContext as Account } from "@/lib/account/contracts";

type AccountSessionStatus = "loading" | "authenticated" | "anonymous" | "error";

type AccountSession = {
  account: Account | null;
  status: AccountSessionStatus;
  error: string | null;
  refresh: () => Promise<void>;
  clear: () => void;
};

const AccountSessionContext = createContext<AccountSession | null>(null);

export function AccountProvider({ children }: { children: ReactNode }) {
  const [account, setAccount] = useState<Account | null>(null);
  const [status, setStatus] = useState<AccountSessionStatus>("loading");
  const [error, setError] = useState<string | null>(null);
  const requestVersion = useRef(0);
  const activeRequest = useRef<AbortController | null>(null);

  const refresh = useCallback(async () => {
    const version = requestVersion.current + 1;
    requestVersion.current = version;
    activeRequest.current?.abort();

    const controller = new AbortController();
    activeRequest.current = controller;

    try {
      const nextAccount = await getAccount(controller.signal);

      if (requestVersion.current !== version) {
        return;
      }

      setAccount(nextAccount);
      setError(null);
      setStatus("authenticated");
    } catch (requestError) {
      if (
        controller.signal.aborted ||
        requestVersion.current !== version
      ) {
        return;
      }

      if (
        requestError instanceof AccountRequestError &&
        (requestError.code === "UNAUTHENTICATED" ||
          requestError.code === "WEB_ACCESS_DENIED")
      ) {
        setAccount(null);
        setError(
          requestError.code === "WEB_ACCESS_DENIED"
            ? requestError.message
            : null,
        );
        setStatus("anonymous");
        return;
      }

      setError(
        requestError instanceof Error
          ? requestError.message
          : "Không thể tải thông tin tài khoản.",
      );
      setStatus((current) =>
        current === "authenticated" ? "authenticated" : "error",
      );
    } finally {
      if (activeRequest.current === controller) {
        activeRequest.current = null;
      }
    }
  }, []);

  const clear = useCallback(() => {
    requestVersion.current += 1;
    activeRequest.current?.abort();
    activeRequest.current = null;
    setAccount(null);
    setError(null);
    setStatus("anonymous");
  }, []);

  useEffect(() => {
    const initialLoad = window.setTimeout(() => void refresh(), 0);

    function handleSessionUpdated() {
      void refresh();
    }

    function handleSessionExpired() {
      clear();
    }

    function handleWindowFocus() {
      void refresh();
    }

    function handleVisibilityChange() {
      if (document.visibilityState === "visible") {
        void refresh();
      }
    }

    window.addEventListener("pavex:session-updated", handleSessionUpdated);
    window.addEventListener("pavex:session-expired", handleSessionExpired);
    window.addEventListener("focus", handleWindowFocus);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      window.clearTimeout(initialLoad);
      requestVersion.current += 1;
      activeRequest.current?.abort();
      window.removeEventListener("pavex:session-updated", handleSessionUpdated);
      window.removeEventListener("pavex:session-expired", handleSessionExpired);
      window.removeEventListener("focus", handleWindowFocus);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [clear, refresh]);

  const value = useMemo(
    () => ({ account, status, error, refresh, clear }),
    [account, status, error, refresh, clear],
  );

  return (
    <AccountSessionContext.Provider value={value}>
      {children}
    </AccountSessionContext.Provider>
  );
}

export function useAccountSession() {
  const context = useContext(AccountSessionContext);

  if (!context) {
    throw new Error("useAccountSession must be used inside AccountProvider.");
  }

  return context;
}
