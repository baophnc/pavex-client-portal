import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { AccountProvider } from "@/features/account/components/account-provider";
import { SupportContactButton } from "@/features/support/components/support-contact-button";

export default function MarketingLayout({ children }: LayoutProps<"/">) {
  return (
    <AccountProvider>
      <a
        href="#main-content"
        className="fixed top-3 left-3 z-[100] -translate-y-20 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-lg transition-transform focus:translate-y-0"
      >
        Chuyển đến nội dung chính
      </a>
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <SiteFooter />
      <SupportContactButton />
    </AccountProvider>
  );
}
