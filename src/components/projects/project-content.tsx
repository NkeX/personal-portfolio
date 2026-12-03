import type { Project } from "@/types/project";
import { ProjectGallery } from "./project-gallery";
import { ProjectMedia } from "./project-media";
import styles from "./projects.module.css";

export function ProjectContent({ project }: { project: Project }) {
  return (
    <article>
      <header className={styles.detailIntro}>
        <h1>{project.title}</h1>
        {project.category && <p className={styles.category}>{project.category}</p>}
        <p className={styles.summary}>{project.short_description}</p>
      </header>
      <ProjectMedia
        path={project.cover_image}
        alt={`Обложка проекта «${project.title}»`}
        sizes="(max-width: 1152px) 94vw, 1088px"
        eager
      />
      {project.description && (
        <section className={styles.detailSection}>
          <h2>О проекте</h2>
          <p className={styles.description}>{project.description}</p>
        </section>
      )}
      <ProjectGallery images={project.gallery} />
      {project.technologies.length > 0 && (
        <section className={styles.detailSection}>
          <h2>Инструменты</h2>
          <ul className={styles.technologies}>
            {project.technologies.map((technology) => <li key={technology}>{technology}</li>)}
          </ul>
        </section>
      )}
      {project.project_url && (
        <p className={styles.detailSection}>
          <a className={styles.textLink} href={project.project_url}>Открыть проект</a>
        </p>
      )}
    </article>
  );
}
