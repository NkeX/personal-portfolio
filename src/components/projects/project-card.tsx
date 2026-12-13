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
  return (
    <article className={styles.card}>
      <LocaleLink lang={lang} path={`/works/${project.slug}`} className={styles.cardLink} prefetch={false}>
        <ProjectMedia
          path={project.cover_image}
          alt=""
          sizes="(max-width: 695px) 94vw, (max-width: 1023px) 46vw, (max-width: 1152px) 30vw, 350px"
          eager={eager}
          fit="cover"
          missing={labels.noCover}
          unavailable={labels.imageError}
        />
        <div className={styles.cardBody}>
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
