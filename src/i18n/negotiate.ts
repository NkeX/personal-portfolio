import { defaultLocale, isLocale, type Locale } from "./config.ts";

export function negotiateLocale(cookie: string | undefined, header: string | null): Locale {
  if (isLocale(cookie)) return cookie;

  const preferences = (header ?? "").split(",").flatMap((item) => {
    const match = /^([a-z]{2,8}(?:-[a-z0-9]{1,8})*|\*)(?:\s*;\s*q\s*=\s*(0(?:\.\d{0,3})?|1(?:\.0{0,3})?))?$/i.exec(item.trim());
    if (!match) return [];
    const language = match[1].toLowerCase().split("-")[0];
    const weight = match[2] === undefined ? 1 : Number(match[2]);
    return isLocale(language) && weight > 0 ? [{ language, weight }] : [];
  });

  return preferences.sort((left, right) => right.weight - left.weight)[0]?.language ?? defaultLocale;
}
