import type { ReactNode } from "react";
import { localePath, type Locale } from "@/i18n/config";
import { LocaleLink } from "@/i18n/locale-link";
import type { CatalogLabels } from "./project-catalog";
import styles from "./projects.module.css";

export function FilterLink({ lang, category, active, className, children }: {
  lang: Locale; category: string | null; active?: boolean; className?: string; children: ReactNode;
}) {
  return (
    <LocaleLink
      lang={lang}
      path="/works"
      query={category ? { category } : undefined}
      aria-current={active ? "page" : undefined}
      className={className}
      prefetch={false}
      onNavigate={(event) => {
        // Every project is already on the page, so only the address has to change.
        event.preventDefault();
        const query = category ? `?${new URLSearchParams({ category })}` : "";
        window.history.pushState(null, "", localePath(lang, "/works") + query);
      }}
    >
      {children}
    </LocaleLink>
  );
}

export function ProjectFilters({ categories, activeCategory, lang, labels }: {
  lang: Locale; labels: CatalogLabels; categories: [string, string][]; activeCategory: string | null;
}) {
  return (
    <nav aria-label={labels.categories} className={styles.filters}>
      <ul>
        <li><FilterLink lang={lang} category={null} active={activeCategory === null}>{labels.all}</FilterLink></li>
        {categories.map(([category, label]) => (
          <li key={category}>
            <FilterLink lang={lang} category={category} active={category === activeCategory}>{label}</FilterLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
