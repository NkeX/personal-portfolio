import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import { translateTexts } from "./deepl";
import { needsTranslation, readTranslation, sourceFields, type Translation, type TranslationTable } from "./model";

type Client = SupabaseClient<Database>;
type Identity = string | number;

export async function translationRecords(client: Client, table: TranslationTable, offset: number, limit: number) {
  return client.from(table).select("*").order("id").range(offset, offset + limit - 1);
}

export async function translationRecord(client: Client, table: TranslationTable, id: Identity) {
  return client.from(table).select("*").eq("id", id).maybeSingle();
}

export async function writeTranslation(client: Client, table: TranslationTable, id: Identity, version: string, value: Translation) {
  const update = await client.from(table).update({ translations: { en: value } })
    .eq("id", id).eq("updated_at", version).select("id").maybeSingle();
  return !update.error && Boolean(update.data);
}

export type TranslationResult = "translated" | "unchanged" | "unavailable" | "conflict";

export async function translateRecord(client: Client, table: TranslationTable, id: Identity, options?: { version?: string; repeat?: boolean }): Promise<TranslationResult> {
  const { data: row } = await translationRecord(client, table, id);
  if (!row || (options?.version && row.updated_at !== options.version)) return "conflict";

  const stored = readTranslation(row.translations);
  const fields = sourceFields(table, row);
  const candidates = fields.filter((field) => needsTranslation(field, stored, options?.repeat));
  if (!candidates.length) return "unchanged";
  const values = [...new Set(candidates.map(({ text }) => text))];
  let translated: string[];

  try {
    translated = await translateTexts(values);
  } catch {
    if (!stored.error) await writeTranslation(client, table, id, row.updated_at, { ...stored, error: true });
    return "unavailable";
  }

  const bySource = new Map(values.map((value, index) => [value, translated[index]]));
  const liveKeys = new Set(fields.map(({ key }) => key));
  const entries = Object.fromEntries(Object.entries(stored.entries).filter(([key, entry]) => liveKeys.has(key) || entry.manual));

  for (const { key, source, text } of candidates) {
    entries[key] = { source, value: bySource.get(text)!, manual: false };
  }

  const saved = await writeTranslation(client, table, id, row.updated_at, { entries });
  return saved ? "translated" : "conflict";
}

export async function translateAfterSave(client: Client, table: TranslationTable, id: Identity, version: string) {
  try {
    await translateRecord(client, table, id, { version });
  } catch {
    // Translation never rolls back the source or its uploaded assets.
  }
}
