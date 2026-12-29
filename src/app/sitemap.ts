import type { MetadataRoute } from "next";
import { defaultLocale, localePath, locales, type Locale } from "@/i18n/config";
import { siteOrigin } from "@/i18n/metadata";
import { getPublishedProjects } from "@/lib/projects/repository";
import type { Project } from "@/types/project";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = siteOrigin();
  if (!origin) return [];
  let projects: Project[] = [];
  try {
    projects = await getPublishedProjects();
  } catch {
    // The static public routes remain discoverable during an upstream outage.
  }

  const lastModified = projects.map((project) => project.updated_at).sort().at(-1);
  const pages: { path: string; lastModified?: string; images?: string[] }[] = [
    { path: "/" }, { path: "/works", lastModified }, { path: "/about" },
    ...projects.map(({ slug, updated_at, cover_image, gallery }) => ({
      path: `/works/${slug}`,
      lastModified: updated_at,
      images: [cover_image, ...gallery.map((image) => image.path)].flatMap((image) => image ? new URL(image, origin).href : []),
    })),
  ];

  return pages.flatMap(({ path, ...details }) => {
    const url = (lang: Locale) => new URL(localePath(lang, path), origin).href;
    const languages = { ...Object.fromEntries(locales.map((lang) => [lang, url(lang)])), "x-default": url(defaultLocale) };
    return locales.map((lang) => ({ url: url(lang), ...details, alternates: { languages } }));
  });
}
