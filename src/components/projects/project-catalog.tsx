"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionary";
import { ProjectFilters } from "./project-filters";
import { ProjectGrid } from "./project-grid";

export type CatalogLabels = Pick<Dictionary, "all" | "categories" | "projects" | "noCategory" | "noWorks" | "showAll">;
export type CatalogItem = { id: string; category: string | null; card: ReactNode };

type CatalogProps = {
  lang: Locale;
  labels: CatalogLabels;
  categories: [string, string][];
  items: CatalogItem[];
};

function Catalog({ lang, labels, categories, items, category }: CatalogProps & { category: string | null }) {
  const visible = category ? items.filter((item) => item.category === category) : items;
  return (
    <>
      {categories.length > 0 && <ProjectFilters lang={lang} labels={labels} categories={categories} activeCategory={category} />}
      <ProjectGrid lang={lang} labels={labels} items={visible} filtered={category !== null} />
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
