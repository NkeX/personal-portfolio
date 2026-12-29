"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionary";
import { ProjectFilters } from "./project-filters";
import { ProjectGrid } from "./project-grid";
import styles from "./catalog.module.css";

export type CatalogLabels = Pick<Dictionary,
  "works" | "all" | "allCategories" | "categories" | "projects" | "noCategory" | "noWorks" | "showAll">;
export type CatalogItem = { id: string; category: string | null; card: ReactNode };

type CatalogProps = {
  lang: Locale;
  labels: CatalogLabels;
  categories: [string, string][];
  items: CatalogItem[];
  /** Opens the unfiltered list in place of the card with this id. */
  poster: { id: string; content: ReactNode } | null;
};

function Catalog({ lang, labels, categories, items, poster, category }: CatalogProps & { category: string | null }) {
  const opening = category === null ? poster : null;
  const visible = items.filter((item) => category === null ? item.id !== opening?.id : item.category === category);
  return (
    <>
      {opening?.content}
      <section className={styles.reel}>
        <div className={styles.tools}>
          <h1>{labels.works}</h1>
          {categories.length > 0 && <ProjectFilters lang={lang} labels={labels} categories={categories} activeCategory={category} />}
        </div>
        {(visible.length > 0 || !opening) && (
          <ProjectGrid lang={lang} labels={labels} items={visible} category={category} />
        )}
      </section>
    </>
  );
}

function FilteredCatalog(props: CatalogProps) {
  return <Catalog {...props} category={useSearchParams().get("category") || null} />;
}

// The prerendered page lists every project; the query only narrows it in the browser.
export function ProjectCatalog(props: CatalogProps) {
  return (
    <Suspense fallback={<Catalog {...props} category={null} />}>
      <FilteredCatalog {...props} />
    </Suspense>
  );
}
