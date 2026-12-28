import { PageviewTracker } from "@/components/site/pageview-tracker";
import { getDictionary, pageLanguage } from "@/i18n/dictionary";
import { publicMetadata } from "@/i18n/metadata";
import { ProjectCard } from "@/components/projects/project-card";
import { ProjectCatalog } from "@/components/projects/project-catalog";
import styles from "@/components/projects/projects.module.css";
import { getPublishedProjects } from "@/lib/projects/repository";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await pageLanguage(params);
  const labels = await getDictionary(lang);
  return publicMetadata(lang, "/works", `${labels.works} — NkeX`, labels.worksDescription);
}

export default async function WorksPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await pageLanguage(params);
  const [projects, labels] = await Promise.all([getPublishedProjects(lang), getDictionary(lang)]);
  const categories = [...new Map(projects.flatMap(({ category, categoryLabel }) =>
    category ? [[category, categoryLabel ?? category] as const] : [],
  ))].sort((a, b) => a[1].localeCompare(b[1], lang));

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
      <ProjectCatalog
        lang={lang}
        labels={{
          all: labels.all, categories: labels.categories, projects: labels.projects,
          noCategory: labels.noCategory, noWorks: labels.noWorks, showAll: labels.showAll,
        }}
        categories={categories}
        items={projects.map((project, index) => ({
          id: project.id,
          category: project.category,
          card: <ProjectCard lang={lang} labels={labels} project={project} eager={index < 3} />,
        }))}
      />
    </main>
  );
}
