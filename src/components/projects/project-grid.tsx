import Link from "next/link";
import type { Project } from "@/types/project";
import { ProjectCard } from "./project-card";
import styles from "./projects.module.css";

export function ProjectGrid({ projects, filtered }: { projects: Project[]; filtered: boolean }) {
  if (projects.length === 0) {
    return (
      <section className={styles.empty}>
        <h2>{filtered ? "В этой категории пока нет работ" : "Работ пока нет"}</h2>
        {filtered && <Link href="/works" className={styles.textLink}>Показать все работы</Link>}
      </section>
    );
  }

  return (
    <ul className={styles.grid} aria-label="Проекты">
      {projects.map((project, index) => (
        <li key={project.id}><ProjectCard project={project} eager={index === 0} /></li>
      ))}
    </ul>
  );
}
