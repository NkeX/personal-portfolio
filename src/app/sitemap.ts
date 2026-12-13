import type { MetadataRoute } from "next";
import { defaultLocale, localePath, locales, type Locale } from "@/i18n/config";
import { siteOrigin } from "@/i18n/metadata";
import { getPublishedProjects } from "@/lib/projects/repository";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = siteOrigin();
  if (!origin) return [];
  const paths = ["/", "/works", "/about"];
  try {
    paths.push(...(await getPublishedProjects()).map(({ slug }) => `/works/${slug}`));
  } catch {
    // The static public routes remain discoverable during an upstream outage.
  }

  return paths.flatMap((path) => {
    const url = (lang: Locale) => new URL(localePath(lang, path), origin).href;
    const languages = { ...Object.fromEntries(locales.map((lang) => [lang, url(lang)])), "x-default": url(defaultLocale) };
    return locales.map((lang) => ({ url: url(lang), alternates: { languages } }));
  });
}
