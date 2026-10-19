import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";
const isProduction = process.env.NODE_ENV === "production";

// Avatars are served by the API gateway (its public /api/v1/avatars), which is another origin than
// this portal; in production it is https and covered by "https:", locally it is plain http.
function apiOrigin() {
  try {
    return new URL(process.env.API_BASE_URL ?? "").origin;
  } catch {
    return null;
  }
}

// No nonces: they would force every page into dynamic rendering. Next.js and next-themes put
// small inline scripts on the page, hence 'unsafe-inline'; 'unsafe-eval' is only for React's
// development tooling. Google Sign-In needs its script, button iframe and stylesheet.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://accounts.google.com/gsi/client`,
  "style-src 'self' 'unsafe-inline' https://accounts.google.com/gsi/style",
  ["img-src 'self' data: blob: https:", apiOrigin()].filter(Boolean).join(" "),
  "font-src 'self'",
  `connect-src 'self' https://accounts.google.com/gsi/${isDev ? " ws: wss:" : ""}`,
  "frame-src https://accounts.google.com/gsi/",
  // Reading an uploaded .xlsx (bulk orders) unzips it in a worker that the library starts from a blob: URL.
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isProduction ? ["upgrade-insecure-requests"] : []),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
  ...(isProduction
    ? [
        {
          key: "Strict-Transport-Security",
          value: "max-age=63072000; includeSubDomains",
        },
      ]
    : []),
];

const nextConfig: NextConfig = {
  // The Docker image runs the traced server in .next/standalone (see Dockerfile).
  output: "standalone",
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/orders/new",
        destination: "/shipments/new",
        permanent: true,
      },
      {
        source: "/orders/:shipmentId",
        destination: "/shipments/:shipmentId",
        permanent: true,
      },
      {
        source: "/orders",
        destination: "/shipments",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
