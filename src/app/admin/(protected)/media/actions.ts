"use server";

import { adminPath } from "@/lib/admin/paths";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { mutationClient } from "@/lib/admin/mutation";
import { failed, forbidden, invalid, optionalText, parseFields, stale, uuid, type AdminResult } from "@/lib/admin/fields";
import { isProjectAssetPath, projectAssetBucket, readGallery } from "@/lib/projects/assets";
import { cleanupUnused, orphanGraceMs, readUpload, referencedKeys, uploadAsset, UploadError } from "@/lib/admin/project-storage";

const uploadSchema = z.object({ id: uuid, area: z.enum(["cover", "gallery"]), alt: optionalText(240) });

export async function uploadMedia(_previous: AdminResult, form: FormData) {
  const client = await mutationClient();
  if (!client) return forbidden;
  const input = parseFields(uploadSchema, form);
  if (!input.success) return invalid;
  const { id, area, alt } = input.data;
  const current = await client.from("projects").select("updated_at,cover_image,gallery").eq("id", id).maybeSingle();
  if (current.error) return failed;
  if (!current.data) return stale;

  const attempted: string[] = [];
  try {
    const key = await uploadAsset(client, id, area, readUpload(form.get("image")), attempted);
    const update = area === "cover"
      ? { cover_image: key }
      : { gallery: [...readGallery(current.data.gallery), { path: key, alt: alt ?? "" }] };
    const result = await client.from("projects").update(update).eq("id", id)
      .eq("updated_at", current.data.updated_at).select("id").maybeSingle();
    if (result.error) throw new Error("Unable to link uploaded media");
    if (!result.data) throw new UploadError(stale.error);
  } catch (error) {
    const clean = await cleanupUnused(client, id, attempted);
    const message = error instanceof UploadError ? error.message : failed.error;
    return { error: clean ? message : `${message} Проверьте незакреплённые файлы в библиотеке.` };
  }

  const oldCover = area === "cover" ? current.data.cover_image : null;
  const clean = await cleanupUnused(client, id, oldCover ? [oldCover] : []);
  revalidatePath("/admin/media");
  return { notice: clean ? "Изображение добавлено к работе." : "Изображение добавлено. Проверьте незакреплённую прежнюю обложку." };
}

export async function deleteMedia(_previous: AdminResult, form: FormData) {
  const client = await mutationClient();
  if (!client) return forbidden;
  const parsed = z.string().refine(isProjectAssetPath).safeParse(form.get("key"));
  if (!parsed.success) return invalid;
  const key = parsed.data;
  const id = key.split("/")[1];
  const bucket = client.storage.from(projectAssetBucket);
  const [project, objects] = await Promise.all([
    client.from("projects").select("cover_image,gallery").eq("id", id).maybeSingle(),
    bucket.listV2({ prefix: key, exactMatch: true, limit: 1 }),
  ]);
  if (project.error || objects.error) return failed;
  if (referencedKeys(project.data).includes(key)) return { error: "Сначала уберите изображение из работы." };
  const object = objects.data.objects.find((item) => (item.key ?? item.name) === key);
  if (!object) return stale;
  const age = Date.now() - Date.parse(object.created_at);
  if (!Number.isFinite(age) || age < orphanGraceMs) {
    return { error: "Подождите 10 минут после загрузки. Файл может ещё сохраняться в редакторе." };
  }
  if (!await cleanupUnused(client, id, [key])) return failed;
  revalidatePath("/admin/media");
  redirect(adminPath("/media?deleted=1"));
}
