import type { MetadataRoute } from "next";
import { BRAND_CONFIG } from "@/config/brand";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${BRAND_CONFIG.nameEn} — ${BRAND_CONFIG.nameNe}`,
    short_name: BRAND_CONFIG.nameEn,
    description:
      "Nepal's bilingual digital information platform for education, travel, health, tourism, 77-district weather, and Nepali Patro.",
    start_url: "/ne",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: BRAND_CONFIG.themeColorLight,
    lang: "ne",
    icons: [
      {
        src: "/brand/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/brand/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
