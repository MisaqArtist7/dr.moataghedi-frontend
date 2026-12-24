import type { MetadataRoute } from "next";

const SITE_URL = "https://dr-motaghedi.ir";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin",
          "/admin/",
          "/secretary",
          "/secretary/",
          "/dashboard",
          "/dashboard/",
          "/api/",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
