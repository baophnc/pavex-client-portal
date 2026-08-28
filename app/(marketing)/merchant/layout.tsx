import type { Metadata } from "next";

import { privatePageMetadata } from "@/lib/seo";

export const metadata: Metadata = privatePageMetadata;

export default function MerchantLayout({ children }: LayoutProps<"/merchant">) {
  return children;
}
