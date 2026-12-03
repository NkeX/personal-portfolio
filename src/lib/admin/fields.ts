import { z } from "zod";

export const uuid = z.uuid();
export const revision = z.iso.datetime({ offset: true });
export const status = z.enum(["draft", "published"]);
export const requiredText = (min: number, max: number) => z.string().trim().min(min).max(max);
export const optionalText = (max: number) => z.string().trim().max(max).transform((value) => value || null);
export const items = (max: number) => z.string().trim().max(max);
export const optionalUrl = (httpsOnly = false) => optionalText(2048).refine((value) => {
  if (!value) return true;
  const url = URL.parse(value);
  return Boolean(url && !url.username && !url.password
    && (url.protocol === "https:" || (!httpsOnly && url.protocol === "http:")));
});

export const optionalOrder = z.union([z.literal("").transform(() => null), z.coerce.number().int().min(0).max(1_000_000)]);
export const order = z.coerce.number().int().min(0).max(1_000_000);
export const checked = z.literal("on").nullish().transform((value) => value === "on");

export type AdminResult = { error?: string; notice?: string };
export const invalid = { error: "Проверьте заполнение полей, даты и адреса ссылок." };
export const forbidden = { error: "Действие доступно только из панели управления." };
export const failed = { error: "Не удалось выполнить операцию. Повторите попытку." };
export const stale = { error: "Запись уже изменилась или удалена. Обновите страницу перед повтором." };

export function parseFields<T>(schema: z.ZodType<T>, form: FormData) {
  return schema.safeParse(Object.fromEntries(form));
}

export function lines(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.split(/\r?\n/).map((text) => text.trim()).filter(Boolean) : [];
}
