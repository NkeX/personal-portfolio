import type { Metadata } from "next";
import { ProjectFilters } from "@/components/projects/project-filters";
import { ProjectGrid } from "@/components/projects/project-grid";
import styles from "@/components/projects/projects.module.css";
import { getProjectCategories, getPublishedProjects } from "@/lib/projects/repository";

export const metadata: Metadata = {
  title: "Работы — NkeX",
  description: "Демонстрационная подборка проектов по веб-дизайну, графике, UI/UX и брендингу.",
  robots: { index: false, follow: false },
};

export default async function WorksPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string | string[] }>;
}) {
  const [projects, categories, query] = await Promise.all([
    getPublishedProjects(),
    getProjectCategories(),
    searchParams,
  ]);
  const category = typeof query.category === "string" && query.category ? query.category : null;
  const filteredProjects = category ? projects.filter((project) => project.category === category) : projects;

  return (
    <main className={`content-container ${styles.listing}`}>
      <header className={styles.intro}>
        <h1>Работы</h1>
        <p>Демонстрационная подборка проектов по дизайну.</p>
      </header>
      {categories.length > 0 && <ProjectFilters categories={categories} activeCategory={category} />}
      <ProjectGrid projects={filteredProjects} filtered={category !== null} />
    </main>
  );
}
