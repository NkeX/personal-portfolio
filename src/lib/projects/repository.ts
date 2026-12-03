import "server-only";
import { cache } from "react";
import { createPublicSupabaseClient } from "@/lib/supabase/public-client";
import type { Database } from "@/lib/supabase/database.types";
import type { Project } from "@/types/project";
import { projectAssetUrl, readGallery } from "./assets";

type ProjectRow = Database["public"]["Tables"]["projects"]["Row"];
const pageSize = 100;

export function toProject(row: ProjectRow, assetUrl: (path: string) => string | null = projectAssetUrl): Project {
  const url = row.project_url ? URL.parse(row.project_url) : null;

  return {
    ...row,
    project_url: url && (url.protocol === "https:" || url.protocol === "http:") ? url.href : null,
    cover_image: row.cover_image ? assetUrl(row.cover_image) : null,
    gallery: readGallery(row.gallery).flatMap(({ path, alt }) => {
      const src = assetUrl(path);
      return src ? [{ path: src, alt }] : [];
    }),
  };
}

export const getPublishedProjects = cache(async (): Promise<Project[]> => {
  const client = createPublicSupabaseClient();
  const projects: Project[] = [];

  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await client
      .from("projects")
      .select()
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .order("id")
      .range(offset, offset + pageSize - 1);

    if (error) throw new Error("Unable to read published projects");
    projects.push(...data.map((row) => toProject(row)));

    if (data.length < pageSize) return projects;
  }
});

export const getPublishedProjectBySlug = cache(async (slug: string): Promise<Project | undefined> => {
  if (slug.length > 120 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return undefined;

  const { data, error } = await createPublicSupabaseClient()
    .from("projects")
    .select()
    .eq("status", "published")
    .eq("slug", slug)
    .maybeSingle();

  if (error) throw new Error("Unable to read published project");
  return data ? toProject(data) : undefined;
});

export async function getProjectCategories(): Promise<string[]> {
  const projects = await getPublishedProjects();
  const categories = projects.flatMap(({ category }) => category ? [category] : []);
  return [...new Set(categories)].sort((first, second) => first.localeCompare(second, "ru"));
}
