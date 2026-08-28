import type { Metadata } from "next";

const fallbackSiteUrl = "http://localhost:3000";

function resolveSiteUrl() {
  try {
    return new URL(process.env.NEXT_PUBLIC_SITE_URL ?? fallbackSiteUrl);
  } catch {
    return new URL(fallbackSiteUrl);
  }
}

export const siteConfig = {
  name: "Pavex Express",
  shortName: "Pavex",
  description:
    "Nền tảng giao vận giúp khách hàng báo giá, tạo vận đơn nhiều kiện và theo dõi hành trình minh bạch.",
  locale: "vi_VN",
  language: "vi-VN",
  url: resolveSiteUrl(),
} as const;

type PageMetadataInput = {
  title: string;
  description: string;
  path: `/${string}` | "/";
  keywords?: readonly string[];
  type?: "article" | "website";
};

const baseKeywords = [
  "Pavex Express",
  "giao hàng",
  "vận chuyển",
  "tra cứu vận đơn",
  "giao vận Việt Nam",
] as const;

export function createPageMetadata({
  title,
  description,
  path,
  keywords = [],
  type = "website",
}: PageMetadataInput): Metadata {
  return {
    title,
    description,
    keywords: [...baseKeywords, ...keywords],
    alternates: {
      canonical: path,
    },
    openGraph: {
      type,
      locale: siteConfig.locale,
      siteName: siteConfig.name,
      title,
      description,
      url: path,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export const privatePageMetadata: Metadata = {
  robots: {
    index: false,
    follow: false,
    noarchive: true,
    nosnippet: true,
  },
};

export function absoluteUrl(path: string) {
  return new URL(path, siteConfig.url).toString();
}

export function serializeJsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
