"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { mutationClient } from "@/lib/admin/mutation";
import { refreshPublicSite } from "@/lib/admin/refresh";
import { failed, forbidden, invalid, parseFields, revision, stale, uuid, type AdminResult } from "@/lib/admin/fields";
import { getDeepLUsage } from "@/lib/translations/deepl";
import { readTranslation, sourceFields, translationTables, type TranslationTable } from "@/lib/translations/model";
import { translateRecord, translationRecord, translationRecords, writeTranslation } from "@/lib/translations/repository";

const recordSchema = z.object({ table: z.enum(translationTables), id: z.union([uuid, z.literal("1")]), version: revision });
const unavailable = { error: "DeepL Free недоступен. Русский текст и сохранённый перевод остались в базе." };
const integers = new Intl.NumberFormat("ru");

function parseIdentity(table: TranslationTable, id: string) {
  return table === "about_profile" || table === "site_settings" ? (id === "1" ? 1 : null) : (id === "1" ? null : id);
}

function refresh() {
  revalidatePath("/admin/translations");
  refreshPublicSite();
}

export async function checkTranslationQuota(): Promise<AdminResult> {
  if (!await mutationClient()) return forbidden;
  const usage = await getDeepLUsage();
  if (!usage) return unavailable;
  return { notice: `DeepL Free: осталось ${integers.format(usage.remaining)} из ${integers.format(usage.limit)} символов.` };
}

export async function saveManualTranslation(_state: AdminResult, form: FormData): Promise<AdminResult> {
  const client = await mutationClient();
  if (!client) return forbidden;
  const parsed = parseFields(recordSchema, form);
  if (!parsed.success) return invalid;
  const { table, version } = parsed.data;
  const id = parseIdentity(table, parsed.data.id);
  if (id === null) return invalid;
  const { data: row } = await translationRecord(client, table, id);
  if (!row || row.updated_at !== version) return stale;

  const stored = readTranslation(row.translations);
  const fields = sourceFields(table, row);
  const manualValue = z.string().trim().max(48_000);
  let changed = false;
  const entries = { ...stored.entries };
  for (const { key, source } of fields) {
    const value = manualValue.safeParse(form.get(key));
    if (!value.success) return invalid;
    if (value.data === (entries[key]?.value ?? "")) continue;
    if (value.data) entries[key] = { value: value.data, source, manual: true };
    else delete entries[key];
    changed = true;
  }

  if (!changed) return { notice: "Изменений нет." };
  if (!await writeTranslation(client, table, id, version, { ...stored, entries })) return stale;
  refresh();
  return { notice: "Ручной перевод сохранён." };
}

export async function retryTranslation(_state: AdminResult, form: FormData): Promise<AdminResult> {
  const client = await mutationClient();
  if (!client) return forbidden;
  const parsed = parseFields(recordSchema, form);
  if (!parsed.success) return invalid;
  const { table, version } = parsed.data;
  const id = parseIdentity(table, parsed.data.id);
  if (id === null) return invalid;
  const result = await translateRecord(client, table, id, { version, repeat: true });
  refresh();
  if (result === "conflict") return stale;
  if (result === "unavailable") return unavailable;
  return { notice: result === "translated" ? "Автоматический перевод обновлён." : "Нет полей для автоматического перевода." };
}

export async function translateExisting(_state: AdminResult, form: FormData): Promise<AdminResult> {
  const client = await mutationClient();
  if (!client) return forbidden;
  const selected = z.enum([...translationTables, "all"]).safeParse(form.get("table"));
  if (!selected.success) return invalid;

  let total = 0;
  let conflicts = 0;
  const tables = selected.data === "all" ? translationTables : [selected.data];
  for (const table of tables) {
    for (let offset = 0; ; offset += 25) {
      const { data, error } = await translationRecords(client, table, offset, 25);
      if (error || !data) return failed;
      for (const row of data) {
        const outcome = await translateRecord(client, table, row.id, { version: row.updated_at });
        if (outcome === "unavailable") {
          refresh();
          return { error: `Обновлено: ${total}. ${unavailable.error}` };
        }
        if (outcome === "translated") total += 1;
        if (outcome === "conflict") conflicts += 1;
        if (total >= 25) {
          refresh();
          return { notice: "Обновлено 25 записей. Запустите пакет ещё раз для оставшихся записей." };
        }
      }
      if (data.length < 25) break;
    }
  }

  refresh();
  return { notice: `Обновлено записей: ${total}.${conflicts ? ` Пропущено из-за параллельных изменений: ${conflicts}.` : ""}` };
}
