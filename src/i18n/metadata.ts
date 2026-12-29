import "server-only";
import type { Metadata } from "next";
import { siteName } from "@/config/site";
import { defaultLocale, localePath, localeSettings, locales, type Locale } from "./config";

export function siteOrigin() {
  const url = URL.parse(process.env.NEXT_PUBLIC_SITE_URL ?? "");
  return url && (url.protocol === "https:" || url.protocol === "http:") && !url.username && !url.password ? url.origin : null;
}

export function publicMetadata(lang: Locale, path: string, title: string, description?: string | null, type: "website" | "article" = "website", imagePath?: string): Metadata {
  const origin = siteOrigin();
  const url = (locale: Locale) => origin ? new URL(localePath(locale, path), origin).href : localePath(locale, path);

  const imageUrl = (value: string) => origin ? new URL(value, origin).href : value;
  const image = imagePath
    ? { url: imageUrl(imagePath), alt: title }
    : { url: imageUrl("/opengraph-image.png"), alt: title, width: 1200, height: 630 };
  return {
    ...(origin ? { metadataBase: new URL(origin) } : {}),
    title, description,
    robots: { index: true, follow: true, "max-image-preview": "large" },
    alternates: {
      canonical: url(lang),
      languages: { ...Object.fromEntries(locales.map((locale) => [locale, url(locale)])), "x-default": url(defaultLocale) },
    },
    openGraph: {
      title, description: description ?? undefined, type, url: url(lang), siteName,
      locale: localeSettings[lang].openGraph,
      alternateLocale: locales.filter((locale) => locale !== lang).map((locale) => localeSettings[locale].openGraph),
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description: description ?? undefined, images: [image] },
  };
}
