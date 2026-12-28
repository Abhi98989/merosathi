import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/modules/seo/service";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/ne", "/en"],
        disallow: ["/admin", "/admin/", "/api/admin", "/api/auth"],
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
