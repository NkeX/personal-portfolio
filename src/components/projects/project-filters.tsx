import { LocaleLink } from "@/i18n/locale-link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionary";
import { ProjectNavigationStatus } from "./project-navigation-status";
import styles from "./projects.module.css";

type ProjectFiltersProps = {
  lang: Locale;
  labels: Dictionary;
  categories: [string, string][];
  activeCategory: string | null;
};

export function ProjectFilters({ categories, activeCategory, lang, labels }: ProjectFiltersProps) {
  return (
    <nav aria-label={labels.categories} className={styles.filters}>
      <ul>
        <li><LocaleLink lang={lang} path="/works" prefetch={false} aria-current={activeCategory === null ? "page" : undefined}>{labels.all}<ProjectNavigationStatus label={labels.loading} /></LocaleLink></li>
        {categories.map(([category, label]) => (
          <li key={category}>
            <LocaleLink lang={lang} path="/works" query={{ category }}
              aria-current={category === activeCategory ? "page" : undefined}
              prefetch={false}
              scroll={false}
            >
              {label}
              <ProjectNavigationStatus label={labels.loading} />
            </LocaleLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
