import type { Locale } from "@/i18n/config";
import type { Project } from "@/types/project";

// Filters name a group of works, a card names one work.
const kinds: Record<string, Record<Locale, string>> = {
  "Сайты": { ru: "Сайт", en: "Website" },
  "Веб-приложения": { ru: "Веб-приложение", en: "Web application" },
  "Игры": { ru: "Игра", en: "Game" },
  "Расширения": { ru: "Расширение", en: "Extension" },
};

export function projectKind({ category, categoryLabel }: Project, lang: Locale) {
  return category && Object.hasOwn(kinds, category) ? kinds[category][lang] : categoryLabel;
}

export function isGame({ category }: Project) {
  return category === "Игры";
}
