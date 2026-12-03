export const projectAssetBucket = "portfolio-projects";
export const maxProjectAssetBytes = 5 * 1024 * 1024;
export const projectAssetTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);

const assetPathPattern = /^projects\/[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}\/(?:cover|gallery)\/[a-z0-9][a-z0-9_-]{0,95}\.(?:jpg|jpeg|png|webp|avif)$/;

export function isProjectAssetPath(path: string): boolean {
  return assetPathPattern.test(path);
}

export function projectAssetUrl(path: string): string | null {
  return isProjectAssetPath(path) ? `/project-media/${path}` : null;
}
