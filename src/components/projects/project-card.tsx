import { LocaleLink } from "@/i18n/locale-link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionary";
import type { Project } from "@/types/project";
import { ProjectMedia } from "./project-media";
import { ProjectNavigationStatus } from "./project-navigation-status";
import styles from "./projects.module.css";

export function ProjectCard({ project, eager, lang, labels }: {
  project: Project; eager: boolean; lang: Locale; labels: Dictionary;
}) {
  const pinned = project.is_featured;

  return (
    <article className={styles.card}>
      <LocaleLink
        lang={lang}
        path={`/works/${project.slug}`}
        className={pinned ? `${styles.cardLink} ${styles.pinned}` : styles.cardLink}
        prefetch={false}
      >
        <ProjectMedia
          path={project.cover_image}
          alt=""
          sizes={pinned
            ? "(max-width: 695px) 94vw, (max-width: 1152px) 58vw, 680px"
            : "(max-width: 695px) 94vw, (max-width: 1023px) 46vw, (max-width: 1152px) 30vw, 350px"}
          eager={eager}
          fit="cover"
          missing={labels.noCover}
          unavailable={labels.imageError}
        />
        <div className={styles.cardBody}>
          {pinned && (
            <p className={styles.pin}>
              <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                <path d="M10.2 1.3 14.7 5.8l-1.1 1.1-.7-.2-2.5 2.5.1 2.4-1.2 1.2-3-3L2.6 13.4l-1-1 3.6-3.7-3-3 1.2-1.2 2.4.1 2.5-2.5-.2-.7z" />
              </svg>
              {labels.pinned}
            </p>
          )}
          {project.category && <p className={styles.category}>{project.categoryLabel}</p>}
          <h2>{project.title}</h2>
          <p className={styles.summary}>{project.short_description}</p>
          <span className={styles.cardAction} aria-hidden="true">
            {labels.details}
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M2 8h11m-4-4 4 4-4 4" />
            </svg>
          </span>
          <ProjectNavigationStatus label={labels.loading} />
        </div>
      </LocaleLink>
    </article>
  );
}
