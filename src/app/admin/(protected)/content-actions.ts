"use server";

import { adminPath } from "@/lib/admin/paths";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { translateAfterSave } from "@/lib/translations/repository";
import { mutationClient } from "@/lib/admin/mutation";
import { refreshPublicSite } from "@/lib/admin/refresh";
import { checked, failed, forbidden, invalid, items, lines, optionalOrder, optionalText, optionalUrl, order, parseFields, requiredText, revision, stale, status, uuid, type AdminResult } from "@/lib/admin/fields";
import { skillCategories, workTypes } from "@/lib/admin/content-options";
import { aboutIconKeys } from "@/components/about/about-icon";
import { socialProfiles } from "@/config/site";
import type { Database } from "@/lib/supabase/database.types";

const saved = { notice: "Изменения сохранены." };
const revisionFields = { id: z.union([uuid, z.literal("")]), version: z.union([revision, z.literal("")]) };
const removal = z.object({ id: uuid, version: revision });

const profileSchema = z.object({
  display_name: requiredText(1, 100),
  professional_title: optionalText(160),
  subtitle: optionalText(240),
  description: optionalText(24_000),
  focus_areas: items(4000),
  status,
  version: z.union([revision, z.literal("")]),
});

export async function saveProfile(_state: AdminResult, form: FormData) {
  const client = await mutationClient();
  if (!client) return forbidden;
  const parsed = parseFields(profileSchema, form);
  if (!parsed.success) return invalid;
  const { version, focus_areas, ...fields } = parsed.data;
  const row = { ...fields, focus_areas: lines(focus_areas) };
  const query = version
    ? client.from("about_profile").update(row).eq("id", 1).eq("updated_at", version)
    : client.from("about_profile").insert({ ...row, id: 1 });
  const result = await query.select("id,updated_at").maybeSingle();
  if (result.error) return result.error.code === "23505" ? stale : failed;
  if (!result.data) return stale;
  await translateAfterSave(client, "about_profile", result.data.id, result.data.updated_at);
  refreshPublicSite();
  revalidatePath("/admin/about");
  return saved;
}

const skillSchema = z.object({
  ...revisionFields,
  name: requiredText(1, 100),
  category: z.enum(Object.keys(skillCategories) as [keyof typeof skillCategories, ...(keyof typeof skillCategories)[]]),
  icon_key: z.union([z.enum(aboutIconKeys), z.literal("")]),
  description: optionalText(4000),
  sort_order: order,
  is_visible: checked,
});

export async function saveSkill(_state: AdminResult, form: FormData) {
  const client = await mutationClient();
  if (!client) return forbidden;
  const parsed = parseFields(skillSchema, form);
  if (!parsed.success) return invalid;
  const { id, version, icon_key, ...fields } = parsed.data;
  const row = { ...fields, icon_key: icon_key || null };
  const query = id
    ? client.from("about_skills").update(row).eq("id", id).eq("updated_at", version)
    : client.from("about_skills").insert(row);
  const result = await query.select("id,updated_at").maybeSingle();
  if (result.error) return result.error.code === "23503" ? { error: "Сначала сохраните профиль в разделе «Обо мне»." } : failed;
  if (!result.data) return stale;
  await translateAfterSave(client, "about_skills", result.data.id, result.data.updated_at);
  refreshPublicSite();
  revalidatePath("/admin/skills");
  if (!id) redirect(adminPath(`/skills?edit=${result.data.id}&saved=1`));
  return saved;
}

export async function deleteSkill(_state: AdminResult, form: FormData) {
  const client = await mutationClient();
  if (!client) return forbidden;
  const parsed = parseFields(removal, form);
  if (!parsed.success) return invalid;
  const result = await client.from("about_skills").delete().eq("id", parsed.data.id)
    .eq("updated_at", parsed.data.version).select("id").maybeSingle();
  if (result.error) return failed;
  if (!result.data) return stale;
  refreshPublicSite();
  revalidatePath("/admin/skills");
  redirect(adminPath("/skills?deleted=1"));
}

const experienceSchema = z.object({
  ...revisionFields,
  position: requiredText(1, 160),
  company: optionalText(160),
  location: optionalText(160),
  work_type: z.union([z.enum(Object.keys(workTypes) as [keyof typeof workTypes, ...(keyof typeof workTypes)[]]), z.literal("")]),
  start_date: z.iso.date(),
  end_date: z.union([z.iso.date(), z.literal("")]),
  is_current: checked,
  description: optionalText(24_000),
  technologies: items(4000),
  company_url: optionalUrl(),
  sort_order: optionalOrder,
  status,
});

export async function saveExperience(_state: AdminResult, form: FormData) {
  const client = await mutationClient();
  if (!client) return forbidden;
  const parsed = parseFields(experienceSchema, form);
  const achievements = z.array(requiredText(1, 4000)).safeParse(
    form.getAll("achievement").filter((value) => typeof value !== "string" || value.trim())
  );
  if (!parsed.success || !achievements.success) return invalid;
  const { id, version, work_type, end_date, technologies, ...fields } = parsed.data;
  const end = fields.is_current ? null : end_date || null;
  if ((end && end < fields.start_date) || (!fields.is_current && !end && fields.status === "published")) {
    return { error: "Укажите дату окончания после даты начала или отметьте текущее место работы." };
  }
  const row = { ...fields, work_type: work_type || null, end_date: end, technologies: lines(technologies), achievements: achievements.data };
  const query = id
    ? client.from("work_experience").update(row).eq("id", id).eq("updated_at", version)
    : client.from("work_experience").insert(row);
  const result = await query.select("id,updated_at").maybeSingle();
  if (result.error) return failed;
  if (!result.data) return stale;
  await translateAfterSave(client, "work_experience", result.data.id, result.data.updated_at);
  refreshPublicSite();
  revalidatePath("/admin/experience");
  if (!id) redirect(adminPath(`/experience?edit=${result.data.id}&saved=1`));
  return saved;
}

export async function deleteExperience(_state: AdminResult, form: FormData) {
  const client = await mutationClient();
  if (!client) return forbidden;
  const parsed = parseFields(removal, form);
  if (!parsed.success) return invalid;
  const result = await client.from("work_experience").delete().eq("id", parsed.data.id)
    .eq("updated_at", parsed.data.version).select("id").maybeSingle();
  if (result.error) return failed;
  if (!result.data) return stale;
  refreshPublicSite();
  revalidatePath("/admin/experience");
  redirect(adminPath("/experience?deleted=1"));
}

export async function saveSettings(_state: AdminResult, form: FormData) {
  const client = await mutationClient();
  if (!client) return forbidden;
  const main = parseFields(z.object({
    site_name: requiredText(1, 32), description: optionalText(240),
    version: z.union([revision, z.literal("")]),
  }), form);
  if (!main.success) return invalid;

  const { version, ...fields } = main.data;
  const row: Database["public"]["Tables"]["site_settings"]["Insert"] = fields;
  for (const { platform, label } of socialProfiles) {
    const url = optionalUrl(true).safeParse(form.get(`${platform}_url`));
    const visible = checked.safeParse(form.get(`${platform}_visible`));
    if (!url.success || !visible.success || (visible.data && !url.data)) {
      return { error: `Укажите корректный HTTPS-адрес для ${label} или снимите флажок видимости.` };
    }
    row[`${platform}_url`] = url.data;
    row[`${platform}_visible`] = visible.data;
  }

  const query = version
    ? client.from("site_settings").update(row).eq("id", 1).eq("updated_at", version)
    : client.from("site_settings").insert({ ...row, id: 1 });
  const result = await query.select("id,updated_at").maybeSingle();
  if (result.error) return result.error.code === "23505" ? stale : failed;
  if (!result.data) return stale;
  await translateAfterSave(client, "site_settings", result.data.id, result.data.updated_at);
  refreshPublicSite();
  revalidatePath("/admin/settings");
  return saved;
}
