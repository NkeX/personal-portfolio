import "server-only";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "./config";
import type { Dictionary } from "./dictionaries/ru";

export type { Dictionary };
const dictionaries = {
  ru: () => import("./dictionaries/ru").then((value) => value.default),
  en: () => import("./dictionaries/en").then((value) => value.default),
} satisfies Record<Locale, () => Promise<Dictionary>>;

export async function pageLanguage(params: Promise<{ lang: string }>) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return lang;
}

export function getDictionary(lang: Locale) {
  return dictionaries[lang]();
}
