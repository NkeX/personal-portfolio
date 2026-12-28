import type { Locale } from "@/i18n/config";
import type { CatalogItem, CatalogLabels } from "./project-catalog";
import { FilterLink } from "./project-filters";
import styles from "./projects.module.css";

export function ProjectGrid({ items, filtered, lang, labels }: {
  items: CatalogItem[]; filtered: boolean; lang: Locale; labels: CatalogLabels;
}) {
  if (items.length === 0) {
    return (
      <section className={styles.empty}>
        <h2>{filtered ? labels.noCategory : labels.noWorks}</h2>
        {filtered && <FilterLink lang={lang} category={null} className={styles.textLink}>{labels.showAll}</FilterLink>}
      </section>
    );
  }

  return (
    <ul className={styles.grid} aria-label={labels.projects}>
      {items.map(({ id, card }) => <li key={id}>{card}</li>)}
    </ul>
  );
}
