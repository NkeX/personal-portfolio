import "server-only";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { isProjectAssetPath, maxProjectAssetBytes, projectAssetBucket, projectAssetTypes, readGallery } from "@/lib/projects/assets";
import type { createRequestAdminClient } from "@/lib/supabase/admin-client";
import type { Json } from "@/lib/supabase/database.types";

type Client = Awaited<ReturnType<typeof createRequestAdminClient>>;

export const uploadBatchLimit = 25 * 1024 * 1024;
export const orphanGraceMs = 10 * 60 * 1000;

type References = { cover_image: string | null; gallery: Json };
export function referencedKeys(project: References | null) {
  return project ? [project.cover_image, ...readGallery(project.gallery).map(({ path }) => path)]
    .filter((value): value is string => value !== null) : [];
}

export class UploadError extends Error {}

export function readUpload(value: FormDataEntryValue | null) {
  if (!(value instanceof File) || value.size === 0 || !projectAssetTypes.has(value.type)) {
    throw new UploadError("Выберите изображение JPEG, PNG, WebP или AVIF.");
  }
  if (value.size > maxProjectAssetBytes) {
    throw new UploadError("Размер одного изображения не должен превышать 5 МиБ.");
  }
  return value;
}

async function normalize(file: File) {
  try {
    const image = sharp(Buffer.from(await file.arrayBuffer()), {
      limitInputPixels: 24_000_000, failOn: "warning", autoOrient: true,
    });
    const details = await image.metadata();
    if (details.mediaType !== file.type || !projectAssetTypes.has(details.mediaType)
      || (details.pages ?? 1) !== 1) {
      throw new Error("Unsupported image");
    }
    const result = await image.resize(2560, 2560, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 85 }).toBuffer();
    if (result.length > maxProjectAssetBytes) throw new Error("Image output is too large");
    return result;
  } catch {
    throw new UploadError("Файл не является поддерживаемым статичным изображением до 24 мегапикселей.");
  }
}

export async function uploadAsset(client: Client, id: string, area: "cover" | "gallery", file: File, attempted: string[]) {
  const image = await normalize(file);
  const key = `projects/${id}/${area}/${randomUUID()}.webp`;
  attempted.push(key);
  const result = await client.storage.from(projectAssetBucket)
    .upload(key, image, { contentType: "image/webp", cacheControl: "0", upsert: false });
  if (result.error) throw new UploadError("Не удалось загрузить изображение в хранилище.");
  return key;
}

export async function cleanupUnused(client: Client, projectId: string, keys: string[]) {
  if (!keys.length) return true;
  try {
    const current = await client.from("projects").select("cover_image,gallery").eq("id", projectId).maybeSingle();
    if (current.error) return false;
    const inUse = new Set(referencedKeys(current.data));
    const unused = [...new Set(keys)].filter((key) => isProjectAssetPath(key)
      && key.split("/")[1] === projectId && !inUse.has(key));
    if (!unused.length) return true;
    let complete = true;
    const bucket = client.storage.from(projectAssetBucket);
    for (let offset = 0; offset < unused.length; offset += 100) {
      const chunk = unused.slice(offset, offset + 100);
      const removed = await bucket.remove(chunk);
      if (removed.error || removed.data.length !== chunk.length) complete = false;
    }
    return complete;
  } catch {
    return false;
  }
}
