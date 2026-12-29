"use server";

import { adminPath } from "@/lib/admin/paths";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { translateAfterSave } from "@/lib/translations/repository";
import { mutationClient } from "@/lib/admin/mutation";
import { refreshPublicSite } from "@/lib/admin/refresh";
import { checked, failed, forbidden, invalid, items, lines, optionalText, optionalUrl, parseFields, requiredText, revision, stale, status, uuid, type AdminResult } from "@/lib/admin/fields";
import { isProjectAssetPath, readGallery } from "@/lib/projects/assets";
import { readDescription, writeDescription } from "@/lib/projects/description";
import { trailerUrl, youtubeId } from "@/lib/projects/trailer";
import { cleanupUnused, readUpload, referencedKeys, uploadAsset, uploadBatchLimit, UploadError } from "@/lib/admin/project-storage";

const identity = z.object({ id: uuid, version: revision });
const projectSchema = z.object({
  id: z.union([uuid, z.literal("")]), version: z.union([revision, z.literal("")]),
  title: requiredText(2, 100),
  slug: z.string().max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  short_description: requiredText(10, 240),
  description: optionalText(24_000),
  category: optionalText(80),
  seo_title: optionalText(100).optional(),
  seo_description: optionalText(240).optional(),
  project_url: optionalUrl(),
  trailer_url: optionalText(2048)
    .refine((value) => !value || youtubeId(value))
    .transform((value) => { const id = youtubeId(value); return id ? trailerUrl(id) : null; }),
  technologies: items(4000),
  is_featured: checked,
  freshCover: z.union([uuid, z.literal("")]),
  keepCover: z.enum(["yes", "no"]),
  intent: z.enum(["save", "draft", "published"]),
});
const caption = { alt: z.string().trim().max(240), section: z.int().min(1).optional() };
const gallerySchema = z.array(z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("existing"), key: z.string().refine(isProjectAssetPath), ...caption }),
  z.object({ kind: z.literal("new"), key: uuid, ...caption }),
]));

const plainText = (description: string | null) => writeDescription(readDescription(description));

export async function saveProject(_previous: AdminResult, form: FormData) {
  const client = await mutationClient();
  if (!client) return forbidden;
  const input = parseFields(projectSchema, form);
  if (!input.success) return {
    error: input.error.issues.some(({ path }) => path[0] === "trailer_url")
      ? "Трейлер: вставьте ссылку на видео YouTube, например https://youtu.be/…"
      : "Проверьте поля и slug. Название — от 2 символов, краткое описание — от 10.",
  };

  const { id, version, freshCover, keepCover, intent, technologies, ...fields } = input.data;
  let gallery;
  try {
    gallery = gallerySchema.safeParse(JSON.parse(String(form.get("gallery"))));
  } catch {
    return invalid;
  }
  if (!gallery.success) return invalid;
  const unique = new Set(gallery.data.map(({ key }) => key));
  if (unique.size !== gallery.data.length || (freshCover && unique.has(freshCover))) return invalid;

  const old = id ? await client.from("projects").select().eq("id", id).maybeSingle() : null;
  if (old?.error) return failed;
  if (id && (!old?.data || old.data.updated_at !== version)) return stale;
  const current = old?.data ?? null;
  const retained = new Set(readGallery(current?.gallery ?? []).map(({ path }) => path));
  if (gallery.data.some((item) => item.kind === "existing" && !retained.has(item.key))) return invalid;

  // Line breaks alone must not make the stored translation outdated.
  if (current && plainText(current.description) === plainText(fields.description)) fields.description = current.description;

  const projectId = id || randomUUID();
  const nextStatus = intent === "save" ? current?.status ?? "draft" : intent;
  let cover = keepCover === "yes" ? current?.cover_image ?? null : null;
  if (nextStatus === "published" && !freshCover && !cover
    && (intent === "published" || current?.cover_image || current?.status !== "published")) {
    return { error: "Добавьте обложку перед публикацией." };
  }

  const attempted: string[] = [];
  let storedVersion: string;
  try {
    const uploadKeys = [...(freshCover ? [freshCover] : []), ...gallery.data.filter((image) => image.kind === "new").map(({ key }) => key)];
    const uploads = new Map(uploadKeys.map((key) => [key, readUpload(form.get(`file-${key}`))]));
    const bytes = [...uploads.values()].reduce((total, file) => total + file.size, 0);
    if (bytes > uploadBatchLimit) return { error: "За одно сохранение можно загрузить до 25 МиБ. Добавляйте большие галереи частями." };

    const slug = await client.from("projects").select("id").eq("slug", fields.slug).limit(1).maybeSingle();
    if (slug.error) return failed;
    if (slug.data && slug.data.id !== id) return { error: "Этот slug уже используется." };

    if (freshCover) cover = await uploadAsset(client, projectId, "cover", uploads.get(freshCover)!, attempted);
    const images = [];
    for (const image of gallery.data) {
      const path = image.kind === "existing"
        ? image.key
        : await uploadAsset(client, projectId, "gallery", uploads.get(image.key)!, attempted);
      images.push({ path, alt: image.alt, ...(image.section && { section: image.section }) });
    }

    const record = {
      ...fields, cover_image: cover, gallery: images, technologies: lines(technologies), status: nextStatus,
    };
    const write = id
      ? client.from("projects").update(record).eq("id", id).eq("updated_at", version)
      : client.from("projects").insert({ ...record, id: projectId });
    const result = await write.select("id,updated_at").maybeSingle();
    if (result.error) {
      if (result.error.code === "23505") throw new UploadError("Этот slug уже используется.");
      throw new Error("Project write failed");
    }
    if (!result.data) throw new UploadError(stale.error);
    storedVersion = result.data.updated_at;
  } catch (error) {
    const clean = await cleanupUnused(client, projectId, attempted);
    const message = error instanceof UploadError ? error.message : failed.error;
    return { error: clean ? message : `${message} Проверьте незакреплённые файлы в разделе «Медиафайлы».` };
  }

  const clean = await cleanupUnused(client, projectId, referencedKeys(current));
  await translateAfterSave(client, "projects", projectId, storedVersion);
  refreshPublicSite();
  revalidatePath("/admin/works");
  revalidatePath(`/admin/works/${projectId}/edit`);
  redirect(adminPath(`/works/${projectId}/edit?saved=${clean ? "1" : "media"}`));
}

export async function setProjectStatus(_previous: AdminResult, form: FormData) {
  const client = await mutationClient();
  if (!client) return forbidden;
  const parsed = parseFields(identity.extend({ status, view: z.literal("editor").optional() }), form);
  if (!parsed.success) return invalid;
  const { id, version, status: next, view } = parsed.data;
  const project = await client.from("projects").select("cover_image").eq("id", id).eq("updated_at", version).maybeSingle();
  if (project.error) return failed;
  if (!project.data) return stale;
  if (next === "published" && !project.data.cover_image) return { error: "Добавьте обложку перед публикацией." };
  const result = await client.from("projects").update({ status: next }).eq("id", id).eq("updated_at", version).select("id,updated_at").maybeSingle();
  if (result.error) return failed;
  if (!result.data) return stale;
  revalidatePath("/admin/works");
  if (next === "published") await translateAfterSave(client, "projects", id, result.data.updated_at);
  refreshPublicSite();
  revalidatePath(`/admin/works/${id}/edit`);
  if (view === "editor") redirect(adminPath(`/works/${id}/edit?saved=${next}`));
  return { notice: next === "published" ? "Работа опубликована." : "Работа снята с публикации." };
}

export async function moveProject(_previous: AdminResult, form: FormData) {
  const client = await mutationClient();
  if (!client) return forbidden;
  const parsed = parseFields(z.object({ id: uuid, direction: z.enum(["up", "down"]) }), form);
  if (!parsed.success) return invalid;
  const moved = await client.rpc("move_project", { p_id: parsed.data.id, p_up: parsed.data.direction === "up" });
  if (moved.error) return failed;
  if (moved.data) refreshPublicSite();
  revalidatePath("/admin/works");
  return {};
}

export async function deleteProject(_previous: AdminResult, form: FormData) {
  const client = await mutationClient();
  if (!client) return forbidden;
  const parsed = parseFields(identity, form);
  if (!parsed.success) return invalid;
  const { id, version } = parsed.data;
  const result = await client.from("projects").delete().eq("id", id).eq("updated_at", version)
    .select("cover_image,gallery").maybeSingle();
  if (result.error) return failed;
  if (!result.data) return stale;

  const clean = await cleanupUnused(client, id, referencedKeys(result.data));
  refreshPublicSite();
  revalidatePath("/admin/works");
  redirect(adminPath(`/works?deleted=${clean ? "1" : "media"}`));
}
