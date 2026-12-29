import "server-only";
import { cache } from "react";
import { createPublicSupabaseClient } from "@/lib/supabase/public-client";
import type { Database } from "@/lib/supabase/database.types";
import type { Project } from "@/types/project";
import type { Locale } from "@/i18n/config";
import { localizedText, readTranslation } from "@/lib/translations/model";
import { projectAssetUrl, readGallery } from "./assets";

type ProjectRow = Database["public"]["Tables"]["projects"]["Row"];
const pageSize = 100;

export function toProject(row: ProjectRow, assetUrl: (path: string) => string | null = projectAssetUrl, lang: Locale = "ru"): Project {
  const url = row.project_url ? URL.parse(row.project_url) : null;

  const { translations, ...fields } = row;
  const translation = readTranslation(lang === "en" ? translations : undefined);
  const localize = (key: string, value: string | null) => localizedText(translation, key, value);

  return {
    ...fields,
    title: localizedText(translation, "title", row.title),
    short_description: localizedText(translation, "short_description", row.short_description),
    description: localize("description", row.description),
    categoryLabel: localize("category", row.category),
    seo_title: localize("seo_title", row.seo_title ?? null),
    seo_description: localize("seo_description", row.seo_description ?? null),
    project_url: url && (url.protocol === "https:" || url.protocol === "http:") ? url.href : null,
    cover_image: row.cover_image ? assetUrl(row.cover_image) : null,
    gallery: readGallery(row.gallery).flatMap(({ path, alt, section }) => {
      const src = assetUrl(path);
      return src ? [{ path: src, alt: localizedText(translation, `gallery:${path}`, alt), section }] : [];
    }),
  };
}

export const getPublishedProjects = cache(async (lang: Locale = "ru"): Promise<Project[]> => {
  const client = createPublicSupabaseClient({ prerender: true });
  const projects: Project[] = [];

  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await client
      .from("projects")
      .select()
      .eq("status", "published")
      .order("is_featured", { ascending: false })
      .order("sort_order", { ascending: false })
      .order("id")
      .range(offset, offset + pageSize - 1);

    if (error) throw new Error("Unable to read published projects");
    projects.push(...data.map((row) => toProject(row, projectAssetUrl, lang)));

    if (data.length < pageSize) return projects;
  }
});

export const getPublishedProjectBySlug = cache(async (slug: string, lang: Locale = "ru"): Promise<Project | undefined> => {
  if (slug.length > 120 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return undefined;

  const { data, error } = await createPublicSupabaseClient({ prerender: true })
    .from("projects")
    .select()
    .eq("status", "published")
    .eq("slug", slug)
    .maybeSingle();

  if (error) throw new Error("Unable to read published project");
  return data ? toProject(data, projectAssetUrl, lang) : undefined;
});
