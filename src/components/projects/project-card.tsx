import Link from "next/link";
import type { Project } from "@/types/project";
import { ProjectMedia } from "./project-media";
import { ProjectNavigationStatus } from "./project-navigation-status";
import styles from "./projects.module.css";

export function ProjectCard({ project, eager }: { project: Project; eager: boolean }) {
  return (
    <article className={styles.card}>
      <Link href={`/works/${project.slug}`} className={styles.cardLink} prefetch={false}>
        <ProjectMedia
          path={project.cover_image}
          alt=""
          sizes="(max-width: 639px) 94vw, (max-width: 1023px) 46vw, (max-width: 1152px) 30vw, 350px"
          eager={eager}
          fit="cover"
        />
        <div className={styles.cardBody}>
          {project.category && <p className={styles.category}>{project.category}</p>}
          <h2>{project.title}</h2>
          <p className={styles.summary}>{project.short_description}</p>
          <span className={styles.cardAction} aria-hidden="true">Подробнее</span>
          <ProjectNavigationStatus />
        </div>
      </Link>
    </article>
  );
}
