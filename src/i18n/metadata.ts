import "server-only";
import type { Metadata } from "next";
import { defaultLocale, localePath, localeSettings, locales, type Locale } from "./config";

export function siteOrigin() {
  const url = URL.parse(process.env.NEXT_PUBLIC_SITE_URL ?? "");
  return url && (url.protocol === "https:" || url.protocol === "http:") && !url.username && !url.password ? url.origin : null;
}

export function publicMetadata(lang: Locale, path: string, title: string, description?: string | null, type: "website" | "article" = "website", imagePath = "/opengraph-image.png"): Metadata {
  const origin = siteOrigin();
  const url = (locale: Locale) => origin ? new URL(localePath(locale, path), origin).href : localePath(locale, path);

  const image = origin ? new URL(imagePath, origin).href : imagePath;
  return {
    ...(origin ? { metadataBase: new URL(origin) } : {}),
    title, description,
    alternates: {
      canonical: url(lang),
      languages: { ...Object.fromEntries(locales.map((locale) => [locale, url(locale)])), "x-default": url(defaultLocale) },
    },
    openGraph: {
      title, description: description ?? undefined, type, url: url(lang),
      locale: localeSettings[lang].openGraph,
      alternateLocale: locales.filter((locale) => locale !== lang).map((locale) => localeSettings[locale].openGraph),
      images: [{ url: image, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description: description ?? undefined, images: [{ url: image, alt: title }] },
  };
}
