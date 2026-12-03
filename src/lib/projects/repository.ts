import "server-only";
import { cache } from "react";
import { createPublicSupabaseClient } from "@/lib/supabase/public-client";
import type { Database, Json } from "@/lib/supabase/database.types";
import type { Project, ProjectGalleryImage } from "@/types/project";
import { projectAssetUrl } from "./assets";

type ProjectRow = Database["public"]["Tables"]["projects"]["Row"];
const pageSize = 100;

function galleryImage(entry: Json): ProjectGalleryImage[] {
  if (!entry || typeof entry !== "object" || Array.isArray(entry)) return [];
  if (typeof entry.path !== "string" || typeof entry.alt !== "string") return [];
  const path = projectAssetUrl(entry.path);
  return path ? [{ path, alt: entry.alt }] : [];
}

function toProject(row: ProjectRow): Project {
  const url = row.project_url ? URL.parse(row.project_url) : null;

  return {
    ...row,
    project_url: url && (url.protocol === "https:" || url.protocol === "http:") ? url.href : null,
    cover_image: row.cover_image ? projectAssetUrl(row.cover_image) : null,
    gallery: Array.isArray(row.gallery) ? row.gallery.flatMap(galleryImage) : [],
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
    projects.push(...data.map(toProject));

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
