import type { Metadata, Viewport } from "next";
import { Noto_Sans_Devanagari, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { BRAND_CONFIG } from "@/config/brand";
import { PwaRegistrar } from "@/components/pwa/PwaRegistrar";

const notoDevanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-devanagari",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${BRAND_CONFIG.nameEn} | ${BRAND_CONFIG.nameNe}`,
    template: `%s | ${BRAND_CONFIG.nameEn}`,
  },
  description:
    "Nepal's trusted bilingual digital information platform for education, travel, health, tourism, 77-district weather, and Nepali Patro.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/brand/icon-192.png",
    apple: "/brand/icon-192.png",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: BRAND_CONFIG.themeColorLight },
    { media: "(prefers-color-scheme: dark)", color: BRAND_CONFIG.themeColorDark },
  ],
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('mds-theme');
    var theme = saved === 'dark' || saved === 'light'
      ? saved
      : (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', theme);
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="ne"
      suppressHydrationWarning
      className={`${notoDevanagari.variable} ${plusJakarta.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body suppressHydrationWarning className="min-h-screen antialiased">
        <PwaRegistrar />
        {children}
      </body>
    </html>
  );
}
