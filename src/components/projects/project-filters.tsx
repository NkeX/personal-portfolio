import type { ReactNode } from "react";
import { localePath, type Locale } from "@/i18n/config";
import { LocaleLink } from "@/i18n/locale-link";
import type { CatalogLabels } from "./project-catalog";
import styles from "./catalog.module.css";

// Every project is already on the page, so only the address has to change.
function openCategory(lang: Locale, category: string | null) {
  const query = category ? `?${new URLSearchParams({ category })}` : "";
  window.history.pushState(null, "", localePath(lang, "/works") + query);
}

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
        event.preventDefault();
        openCategory(lang, category);
      }}
    >
      {children}
    </LocaleLink>
  );
}

export function ProjectFilters({ categories, activeCategory, lang, labels }: {
  lang: Locale; labels: CatalogLabels; categories: [string, string][]; activeCategory: string | null;
}) {
  const activeLabel = categories.find(([category]) => category === activeCategory)?.[1] ?? labels.allCategories;

  return (
    <>
      <nav aria-label={labels.categories} className={styles.categories}>
        <ul>
          <li><FilterLink lang={lang} category={null} active={activeCategory === null}>{labels.all}</FilterLink></li>
          {categories.map(([category, label]) => (
            <li key={category}>
              <FilterLink lang={lang} category={category} active={category === activeCategory}>{label}</FilterLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className={styles.picker}>
        <span aria-hidden="true">{activeLabel}</span>
        <svg viewBox="0 0 16 10" aria-hidden="true"><path d="m2 2 6 6 6-6" /></svg>
        <select
          aria-label={labels.categories}
          value={activeCategory ?? ""}
          onChange={(event) => openCategory(lang, event.target.value || null)}
        >
          <option value="">{labels.allCategories}</option>
          {categories.map(([category, label]) => <option key={category} value={category}>{label}</option>)}
        </select>
      </div>
    </>
  );
}
