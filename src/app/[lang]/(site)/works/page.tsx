import { PageviewTracker } from "@/components/site/pageview-tracker";
import { getDictionary, pageLanguage } from "@/i18n/dictionary";
import { publicMetadata } from "@/i18n/metadata";
import { ProjectFilters } from "@/components/projects/project-filters";
import { ProjectGrid } from "@/components/projects/project-grid";
import styles from "@/components/projects/projects.module.css";
import { getPublishedProjects } from "@/lib/projects/repository";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await pageLanguage(params);
  const labels = await getDictionary(lang);
  return publicMetadata(lang, "/works", `${labels.works} — NkeX`, labels.worksDescription);
}

export default async function WorksPage({
  params, searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ category?: string | string[] }>;
}) {
  const lang = await pageLanguage(params);
  const [projects, query, labels] = await Promise.all([
    getPublishedProjects(lang),
    searchParams, getDictionary(lang),
  ]);
  const category = typeof query.category === "string" && query.category ? query.category : null;
  const categories = [...new Map(projects.flatMap(({ category, categoryLabel }) =>
    category ? [[category, categoryLabel ?? category] as const] : [],
  ))].sort((a, b) => a[1].localeCompare(b[1], lang));

  const filteredProjects = category ? projects.filter((project) => project.category === category) : projects;

  return (
    <main className={`content-container ${styles.listing}`}>
      <PageviewTracker path={`/${lang}/works`} />
      <header className={styles.intro}>
        <h1>
          <span aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
              <path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z" />
            </svg>
          </span>
          {labels.works}
        </h1>
        <p>{labels.summary}</p>
      </header>
      {categories.length > 0 && <ProjectFilters lang={lang} labels={labels} categories={categories} activeCategory={category} />}
      <ProjectGrid lang={lang} labels={labels} projects={filteredProjects} filtered={category !== null} />
    </main>
  );
}
