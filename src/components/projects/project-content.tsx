import ru, { type Dictionary } from "@/i18n/dictionaries/ru";
import type { Project } from "@/types/project";
import { youtubeId } from "@/lib/projects/trailer";
import { bindShortWords } from "@/lib/typography";
import { ProjectGallery } from "./project-gallery";
import { ProjectMedia } from "./project-media";
import { ProjectTrailer } from "./project-trailer";
import styles from "./projects.module.css";

export function ProjectContent({ project, labels = ru, kind = project.categoryLabel }: {
  project: Project; labels?: Dictionary; kind?: string | null;
}) {
  const trailer = youtubeId(project.trailer_url);
  const cover = (
    <ProjectMedia
      path={project.cover_image}
      alt={`${labels.cover}: ${project.title}`}
      missing={labels.noDetailCover}
      unavailable={labels.imageError}
      sizes="(max-width: 1512px) 90vw, 1360px"
      eager
    />
  );

  return (
    <article>
      <header className={styles.detailIntro}>
        <h1>{project.title}</h1>
        {kind && <p className={styles.category}>{kind}</p>}
        <p className={styles.summary}>{bindShortWords(project.short_description)}</p>
      </header>
      {trailer ? (
        <ProjectTrailer id={trailer} title={`${labels.trailer}: ${project.title}`} play={labels.playTrailer}>{cover}</ProjectTrailer>
      ) : cover}
      {project.description && (
        <section className={styles.detailSection}>
          <h2>{labels.aboutProject}</h2>
          <p className={styles.description}>{project.description}</p>
        </section>
      )}
      <ProjectGallery
        images={project.gallery}
        labels={{
          gallery: labels.gallery, noDetailCover: labels.noDetailCover, imageError: labels.imageError,
          openImage: labels.openImage, previousImage: labels.previousImage, nextImage: labels.nextImage,
          zoomIn: labels.zoomIn, zoomOut: labels.zoomOut, closeImage: labels.closeImage,
        }}
      />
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
          <a className={styles.externalLink} href={project.project_url} rel="noopener noreferrer">
            {labels.openProject}
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 16 16 3M5 3h11v11" /></svg>
          </a>
        </p>
      )}
    </article>
  );
}
