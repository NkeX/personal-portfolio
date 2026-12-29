import type { Json } from "@/lib/supabase/database.types";
import type { ProjectGalleryImage } from "@/types/project";

export const projectAssetBucket = "portfolio-projects";
export const publicMediaPath = "/project-media/";
export const maxProjectAssetBytes = 5 * 1024 * 1024;
export const projectAssetTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);

const assetPathPattern = /^projects\/[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}\/(?:cover|gallery)\/[a-z0-9][a-z0-9_-]{0,95}\.(?:jpg|jpeg|png|webp|avif)$/;

export function isProjectAssetPath(path: string): boolean {
  return assetPathPattern.test(path);
}

export function projectAssetUrl(path: string): string | null {
  return isProjectAssetPath(path) ? `${publicMediaPath}${path}` : null;
}

export function adminAssetUrl(base: string, path: string | null): string | null {
  return path && isProjectAssetPath(path) ? `${base}/asset/${path}` : null;
}

export function readGallery(value: Json): ProjectGalleryImage[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry) => {
    if (!entry || typeof entry !== "object" || Array.isArray(entry) ||
      typeof entry.path !== "string" || typeof entry.alt !== "string" || !isProjectAssetPath(entry.path)) return [];
    const { path, alt, section } = entry;
    return [{ path, alt, ...(typeof section === "number" && section > 0 && { section }) }];
  });
}
