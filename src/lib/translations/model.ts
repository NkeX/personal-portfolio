import "server-only";
import { createHash } from "node:crypto";
import { z } from "zod";
import { readGallery } from "@/lib/projects/assets";
import type { Json } from "@/lib/supabase/database.types";

export const translationTables = ["projects", "about_profile", "about_skills", "work_experience", "site_settings"] as const;
export type TranslationTable = typeof translationTables[number];

const containsCyrillic = /\p{Script=Cyrillic}/u;
const entrySchema = z.object({ source: z.string().regex(/^[a-f0-9]{64}$/), value: z.string().min(1), manual: z.boolean() });
const translationSchema = z.object({
  en: z.object({ entries: z.record(z.string(), entrySchema), error: z.boolean().optional() }).optional(),
});
export type TranslationEntry = z.infer<typeof entrySchema>;
export type Translation = NonNullable<z.infer<typeof translationSchema>["en"]>;
export type SourceField = { key: string; label: string; text: string; source: string };
const textFields = {
  projects: {
    title: "Название", short_description: "Краткое описание", description: "Полное описание",
    category: "Категория", seo_title: "Заголовок SEO", seo_description: "Описание SEO",
  },
  about_profile: { professional_title: "Специализация", subtitle: "Подзаголовок", description: "Описание профиля" },
  about_skills: { description: "Описание технологии" },
  work_experience: { position: "Должность", company: "Компания или проект", location: "Местоположение", description: "Описание опыта" },
  site_settings: { description: "Описание сайта" },
};

export function fingerprint(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

export function arrayFieldKey(field: string, value: string) {
  return `${field}:${fingerprint(value)}`;
}

export function sourceFields(table: TranslationTable, record: Record<string, unknown>): SourceField[] {
  const fields: SourceField[] = [];
  function add(key: string, label: string, value: unknown) {
    if (typeof value === "string" && value.trim()) fields.push({ key, label, text: value, source: fingerprint(value) });
  }

  for (const [key, label] of Object.entries(textFields[table])) add(key, label, record[key]);

  if (table === "projects") {
    readGallery((record.gallery ?? []) as Json).forEach(({ path, alt }, index) => add(`gallery:${path}`, `Подпись изображения ${index + 1}`, alt));
  }

  for (const [field, label] of [["focus_areas", "Направление"], ["achievements", "Достижение"]] as const) {
    const values = record[field];
    if (Array.isArray(values)) values.forEach((value, index) => {
      if (typeof value === "string") add(arrayFieldKey(field, value), `${label} ${index + 1}`, value);
    });
  }

  return [...new Map(fields.map((field) => [field.key, field])).values()];
}

export function readTranslation(value: Json | undefined): Translation {
  const result = translationSchema.safeParse(value);
  return result.success && result.data.en ? result.data.en : { entries: {} };
}

export function localizedText(translation: Translation, key: string, original: string): string;
export function localizedText(translation: Translation, key: string, original: string | null): string | null;
export function localizedText(translation: Translation, key: string, original: string | null) {
  const entry = translation.entries[key];
  return original && entry && (entry.manual || containsCyrillic.test(original)) ? entry.value : original;
}

export function localizedList(translation: Translation, key: string, source: string[]) {
  return source.map((value) => localizedText(translation, arrayFieldKey(key, value), value));
}

export function needsTranslation(field: SourceField, translation: Translation, repeat = false) {
  const current = translation.entries[field.key];
  return !current?.manual && containsCyrillic.test(field.text) && (repeat || current?.source !== field.source);
}
