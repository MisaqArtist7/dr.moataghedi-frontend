import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    authInterrupts: true,
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.dr-motaghedi.ir" }],
        destination: "https://dr-motaghedi.ir/:path*",
        statusCode: 301,
      },
      {
        source: "/consultation",
        destination: "/#contact",
        statusCode: 301,
      },
      {
        source: "/support",
        destination: "/#contact",
        statusCode: 301,
      },
      {
        source: "/process",
        destination: "/#process",
        statusCode: 301,
      },
      {
        source: "/steps",
        destination: "/#process",
        statusCode: 301,
      },
      {
        source: "/care-guide",
        destination: "/#faq",
        statusCode: 301,
      },
      {
        source: "/dashboard",
        destination: "/",
        statusCode: 301,
      },
      {
        source: "/dashboard/:path*",
        destination: "/",
        statusCode: 301,
      },
      {
        source: "/admin/tickets",
        destination: "/admin",
        statusCode: 301,
      },
      {
        source: "/admin/consultations",
        destination: "/admin",
        statusCode: 301,
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
