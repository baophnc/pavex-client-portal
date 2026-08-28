import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
