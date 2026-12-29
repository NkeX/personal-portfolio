import { PageviewTracker } from "@/components/site/pageview-tracker";
import { getDictionary, pageLanguage } from "@/i18n/dictionary";
import { publicMetadata } from "@/i18n/metadata";
import { ProjectCard } from "@/components/projects/project-card";
import { ProjectCatalog } from "@/components/projects/project-catalog";
import { ProjectPoster } from "@/components/projects/project-poster";
import { StructuredData } from "@/components/site/structured-data";
import styles from "@/components/projects/catalog.module.css";
import { getPublishedProjects } from "@/lib/projects/repository";
import { worksData } from "@/lib/seo/structured-data";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await pageLanguage(params);
  const labels = await getDictionary(lang);
  return publicMetadata(lang, "/works", labels.worksTitle, labels.worksDescription);
}

export default async function WorksPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await pageLanguage(params);
  const [projects, labels] = await Promise.all([getPublishedProjects(lang), getDictionary(lang)]);
  const categories = [...new Map(projects.flatMap(({ category, categoryLabel }) =>
    category ? [[category, categoryLabel ?? category] as const] : [],
  ))].sort((a, b) => a[1].localeCompare(b[1], lang));

  const pinned = projects.find((project) => project.is_featured);

  return (
    <main className={`page-enter ${styles.works}`}>
      <PageviewTracker path={`/${lang}/works`} />
      <StructuredData json={worksData(lang, labels, projects)} />
      <ProjectCatalog
        lang={lang}
        labels={{
          works: labels.works, all: labels.all, allCategories: labels.allCategories, categories: labels.categories,
          projects: labels.projects, noCategory: labels.noCategory, noWorks: labels.noWorks, showAll: labels.showAll,
        }}
        categories={categories}
        poster={pinned ? { id: pinned.id, content: <ProjectPoster lang={lang} labels={labels} project={pinned} /> } : null}
        items={projects.map((project, index) => ({
          id: project.id,
          category: project.category,
          card: <ProjectCard lang={lang} labels={labels} project={project} eager={!pinned && index < 3} />,
        }))}
      />
    </main>
  );
}
