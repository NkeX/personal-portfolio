import ru, { type Dictionary } from "@/i18n/dictionaries/ru";
import type { Project } from "@/types/project";
import { ProjectGallery } from "./project-gallery";
import { ProjectMedia } from "./project-media";
import styles from "./projects.module.css";

export function ProjectContent({ project, labels = ru }: { project: Project; labels?: Dictionary }) {
  return (
    <article>
      <header className={styles.detailIntro}>
        <h1>{project.title}</h1>
        {project.category && <p className={styles.category}>{project.categoryLabel}</p>}
        <p className={styles.summary}>{project.short_description}</p>
      </header>
      <ProjectMedia
        path={project.cover_image}
        alt={`${labels.cover}: ${project.title}`}
        missing={labels.noDetailCover}
        unavailable={labels.imageError}
        sizes="(max-width: 1152px) 94vw, 1088px"
        eager
      />
      {project.description && (
        <section className={styles.detailSection}>
          <h2>{labels.aboutProject}</h2>
          <p className={styles.description}>{project.description}</p>
        </section>
      )}
      <ProjectGallery images={project.gallery} labels={labels} />
      {project.technologies.length > 0 && (
        <section className={styles.detailSection}>
          <h2>{labels.tools}</h2>
          <ul className={styles.technologies}>
            {project.technologies.map((technology) => <li key={technology}>{technology}</li>)}
          </ul>
        </section>
      )}
      {project.project_url && (
        <p className={styles.detailSection}>
          <a className={`${styles.textLink} ${styles.externalLink}`} href={project.project_url} rel="noopener noreferrer">{labels.openProject}</a>
        </p>
      )}
    </article>
  );
}
