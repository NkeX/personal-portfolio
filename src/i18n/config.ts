export const localeSettings = { ru: { openGraph: "ru_RU" }, en: { openGraph: "en_GB" } } as const;
export type Locale = keyof typeof localeSettings;
export const locales = Object.keys(localeSettings) as Locale[];
export const defaultLocale: Locale = "en";

export function isLocale(value: string | undefined): value is Locale {
  return locales.some((locale) => locale === value);
}

export function localePath(locale: Locale, path = "/") {
  return `/${locale}${path === "/" ? "" : path}`;
}

export function publicRoute(path: string) {
  return /^(?:\/|\/about|\/works(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)?)\/?$/.test(path) && !path.includes("//");
}
