import type { Metadata } from "next";
import { getEnv } from "@/lib/env";
import { Locale } from "@/lib/i18n";

export function absoluteUrl(pathname: string): string {
  const base = getEnv().APP_URL.replace(/\/$/, "");
  const clean = pathname.startsWith("/") ? pathname : `/${pathname}`;
  return `${base}${clean}`;
}

export function buildLanguageAlternates(paths: { ne?: string; en?: string }) {
  const languages: Record<string, string> = {};
  if (paths.ne) languages["ne-NP"] = absoluteUrl(paths.ne);
  if (paths.en) languages["en-US"] = absoluteUrl(paths.en);
  if (paths.ne) languages["x-default"] = absoluteUrl(paths.ne);
  return languages;
}

export function buildPageMetadata(params: {
  locale: Locale;
  title: string;
  description: string;
  pathname: string;
  alternates?: { ne?: string; en?: string };
  ogImageUrl?: string | null;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  canonicalUrl?: string | null;
}): Metadata {
  const canonical = params.canonicalUrl || absoluteUrl(params.pathname);
  const ogImage = params.ogImageUrl
    ? params.ogImageUrl.startsWith("http")
      ? params.ogImageUrl
      : absoluteUrl(params.ogImageUrl)
    : absoluteUrl("/brand/logo.png");

  return {
    title: params.title,
    description: params.description,
    alternates: {
      canonical,
      ...(params.alternates ? { languages: buildLanguageAlternates(params.alternates) } : {}),
    },
    openGraph: {
      title: params.title,
      description: params.description,
      url: canonical,
      locale: params.locale === "ne" ? "ne_NP" : "en_US",
      siteName: params.locale === "ne" ? "मेरो डिजिटल साथी" : "Mero Digital Sathi",
      type: params.type ?? "website",
      ...(params.publishedTime ? { publishedTime: params.publishedTime } : {}),
      ...(params.modifiedTime ? { modifiedTime: params.modifiedTime } : {}),
      images: [{ url: ogImage, alt: params.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: params.title,
      description: params.description,
      images: [ogImage],
    },
  };
}

export function buildOrganizationJsonLd(siteName: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteName,
    url: absoluteUrl("/"),
    logo: absoluteUrl("/brand/logo.png"),
  };
}

export function buildBreadcrumbJsonLd(items: Array<{ name: string; pathname: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: absoluteUrl(item.pathname),
    })),
  };
}

export function buildArticleJsonLd(params: {
  headline: string;
  description: string;
  pathname: string;
  locale: Locale;
  authorName: string;
  authorPathname: string;
  publishedAt?: Date | null;
  updatedAt: Date;
  imageUrl?: string | null;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: params.headline,
    description: params.description,
    inLanguage: params.locale === "ne" ? "ne-NP" : "en-US",
    mainEntityOfPage: absoluteUrl(params.pathname),
    ...(params.imageUrl
      ? {
          image: [
            params.imageUrl.startsWith("http") ? params.imageUrl : absoluteUrl(params.imageUrl),
          ],
        }
      : {}),
    datePublished: (params.publishedAt ?? params.updatedAt).toISOString(),
    dateModified: params.updatedAt.toISOString(),
    author: {
      "@type": "Person",
      name: params.authorName,
      url: absoluteUrl(params.authorPathname),
    },
    publisher: {
      "@type": "Organization",
      name: "Mero Digital Sathi",
      logo: {
        "@type": "ImageObject",
        url: absoluteUrl("/brand/logo.png"),
      },
    },
  };
}
