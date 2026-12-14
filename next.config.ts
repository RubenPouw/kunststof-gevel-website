import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: {
    serverActions: {
      // 5 foto's × 10 MB, plus de multipart-overhead van de server action.
      bodySizeLimit: "60mb",
    },
    // src/proxy.ts kloont elke POST, ook de offerte-action. De standaard is 10 MB.
    // Daarboven kapt Next de body af en de parser eindigt met "Unexpected end of form".
    proxyClientMaxBodySize: "60mb",
  },
  skipTrailingSlashRedirect: true,
  allowedDevOrigins: ["127.0.0.1", "localhost"],
  async redirects() {
    return [
      {
        source: "/dakkapel-renovatie",
        destination: "/blog/dakkapel-renovatie",
        permanent: true,
      },
      {
        source: "/dakkapel-renovatie/",
        destination: "/blog/dakkapel-renovatie",
        permanent: true,
      },
      {
        source: "/merken/milin",
        destination: "/kozijnafwerking/afwerkprofielen",
        permanent: true,
      },
      {
        source: "/merken/milin/",
        destination: "/kozijnafwerking/afwerkprofielen",
        permanent: true,
      },
      {
        source: "/merken/milinboard",
        destination: "/kunststof-vensterbank",
        permanent: true,
      },
      {
        source: "/merken/milinboard/",
        destination: "/kunststof-vensterbank",
        permanent: true,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "cdn.shopify.com",
      },
    ],
  },
};

export default nextConfig;
