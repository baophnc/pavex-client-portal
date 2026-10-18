"use client";

import { AlertCircleIcon, LoaderCircleIcon } from "lucide-react";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import {
  GoogleLoginRequestError,
  loginWithGoogle,
} from "@/features/auth/api/google-login";
import { cn } from "@/lib/utils";

type GoogleCredentialResponse = {
  credential: string;
  select_by?: string;
};

type GoogleIdentityApi = {
  accounts: {
    id: {
      initialize(options: {
        client_id: string;
        callback: (response: GoogleCredentialResponse) => void;
      }): void;
      renderButton(
        parent: HTMLElement,
        options: {
          type: "standard";
          theme: "outline";
          size: "large";
          text: "continue_with";
          shape: "rectangular";
          logo_alignment: "left";
          locale: "vi";
          width: number;
        },
      ): void;
    };
  };
};

declare global {
  interface Window {
    google?: GoogleIdentityApi;
  }
}

let initializedClientId: string | null = null;
let activeCredentialHandler:
  | ((response: GoogleCredentialResponse) => void)
  | null = null;

export function GoogleSignInSection({
  clientId,
  returnTo,
}: {
  clientId: string | null;
  returnTo: string;
}) {
  const router = useRouter();
  const buttonHostRef = useRef<HTMLDivElement>(null);
  const [isScriptReady, setIsScriptReady] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCredential = useCallback(
    async (response: GoogleCredentialResponse) => {
      if (isSubmitting || !response.credential) {
        return;
      }

      setIsSubmitting(true);
      setError(null);

      try {
        const user = await loginWithGoogle(response.credential);
        const destination =
          user.profileStatus === "Incomplete"
            ? `/complete-profile?returnTo=${encodeURIComponent(returnTo)}`
            : returnTo;

        router.replace(destination);
        router.refresh();
      } catch (reason) {
        setError(
          reason instanceof GoogleLoginRequestError
            ? reason.message
            : "Không thể đăng nhập bằng Google. Vui lòng thử lại.",
        );
        setIsSubmitting(false);
      }
    },
    [isSubmitting, returnTo, router],
  );

  useEffect(() => {
    if (!clientId || !isScriptReady || !window.google || !buttonHostRef.current) {
      return;
    }

    activeCredentialHandler = handleCredential;

    if (initializedClientId !== clientId) {
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (response) => activeCredentialHandler?.(response),
      });
      initializedClientId = clientId;
    }

    const host = buttonHostRef.current;
    const renderButton = () => {
      if (!window.google) return;
      host.replaceChildren();
      window.google.accounts.id.renderButton(host, {
        type: "standard",
        theme: "outline",
        size: "large",
        text: "continue_with",
        shape: "rectangular",
        logo_alignment: "left",
        locale: "vi",
        width: Math.min(400, Math.max(240, Math.floor(host.clientWidth))),
      });
    };

    renderButton();
    const resizeObserver = new ResizeObserver(renderButton);
    resizeObserver.observe(host);

    return () => {
      resizeObserver.disconnect();
      if (activeCredentialHandler === handleCredential) {
        activeCredentialHandler = null;
      }
    };
  }, [clientId, handleCredential, isScriptReady]);

  // Without a client ID the Google option is left out; only developers get the setup hint.
  if (!clientId && process.env.NODE_ENV !== "development") {
    return null;
  }

  return (
    <div className="mt-7">
      {clientId ? (
        <>
          <Script
            src="https://accounts.google.com/gsi/client?hl=vi"
            strategy="afterInteractive"
            onReady={() => {
              setError(null);
              setIsScriptReady(true);
            }}
            onError={() => {
              setError(
                "Không thể tải nút đăng nhập Google. Vui lòng kiểm tra kết nối mạng.",
              );
            }}
          />
          <div
            className={cn(
              "relative flex min-h-12 w-full items-center justify-center",
              isSubmitting && "pointer-events-none opacity-60",
            )}
          >
            <div ref={buttonHostRef} className="w-full max-w-[400px]" />
            {isSubmitting ? (
              <span className="absolute inset-0 flex items-center justify-center rounded-md bg-background/85 text-sm font-bold">
                <LoaderCircleIcon className="mr-2 size-4 animate-spin" />
                Đang đăng nhập...
              </span>
            ) : null}
          </div>
        </>
      ) : (
        <div className="rounded-xl border border-dashed bg-muted/35 px-4 py-3 text-center text-xs leading-5 text-muted-foreground">
          Đăng nhập bằng Google chưa được bật. Thêm
          <code className="mx-1 font-mono text-foreground">GOOGLE_CLIENT_ID</code>
          vào <code className="font-mono text-foreground">.env.local</code> (xem docs/CHAY-LOCAL.md của backend).
        </div>
      )}

      {error ? (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2 rounded-xl border border-destructive/20 bg-destructive/8 px-3 py-2.5 text-xs leading-5 text-destructive"
        >
          <AlertCircleIcon className="mt-0.5 size-3.5 shrink-0" />
          {error}
        </div>
      ) : null}

      <div className="my-6 flex items-center gap-3" aria-hidden="true">
        <span className="h-px flex-1 bg-border" />
        <span className="text-xs font-semibold text-muted-foreground">
          hoặc tiếp tục bằng email
        </span>
        <span className="h-px flex-1 bg-border" />
      </div>
    </div>
  );
}
