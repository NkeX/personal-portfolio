import { useLayoutEffect, useRef } from "react";
import type { Locale } from "@/i18n/config";
import type { CatalogItem, CatalogLabels } from "./project-catalog";
import { FilterLink } from "./project-filters";
import styles from "./catalog.module.css";

const animated = 12;

/** Returns to the top and lets the cards rise one after another when another category opens. */
function useCategoryChange(category: string | null) {
  const list = useRef<HTMLUListElement>(null);
  const shown = useRef(category);

  useLayoutEffect(() => {
    if (shown.current === category) return;
    shown.current = category;
    window.scrollTo({ top: 0, behavior: "instant" });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    Array.from(list.current?.children ?? []).slice(0, animated).forEach((item, index) => item.animate(
      [{ opacity: 0.42, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }],
      { duration: 380, delay: index * 21, easing: "cubic-bezier(.15, .72, .15, 1)", fill: "backwards" },
    ));
  }, [category]);

  return list;
}

export function ProjectGrid({ items, category, lang, labels }: {
  items: CatalogItem[]; category: string | null; lang: Locale; labels: CatalogLabels;
}) {
  const list = useCategoryChange(category);

  if (items.length === 0) {
    return (
      <div className={styles.empty}>
        <h2>{category ? labels.noCategory : labels.noWorks}</h2>
        {category && <FilterLink lang={lang} category={null}>{labels.showAll}</FilterLink>}
      </div>
    );
  }

  return (
    <ul ref={list} className={styles.grid} data-single={items.length === 1 || undefined} aria-label={labels.projects}>
      {items.map(({ id, card }) => <li key={id}>{card}</li>)}
    </ul>
  );
}
