import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionary";
import { LocaleLink } from "@/i18n/locale-link";
import { projectKind } from "@/lib/projects/kinds";
import { projectName } from "@/lib/projects/name";
import { bindShortWords } from "@/lib/typography";
import type { Project } from "@/types/project";
import { ProjectMedia } from "./project-media";
import { ProjectNavigationStatus } from "./project-navigation-status";
import styles from "./catalog.module.css";

export function ProjectCard({ project, eager, lang, labels }: {
  project: Project; eager: boolean; lang: Locale; labels: Dictionary;
}) {
  return (
    <LocaleLink lang={lang} path={`/works/${project.slug}`} className={styles.card} prefetch={false}>
      <div className={styles.frame}>
        <ProjectMedia
          path={project.cover_image}
          alt=""
          sizes="(max-width: 470px) 92vw, (max-width: 705px) 45vw, (max-width: 1512px) 30vw, 440px"
          eager={eager}
          fit="cover"
          missing={labels.noCover}
          unavailable={labels.imageError}
        />
      </div>
      <div className={styles.caption}>
        <h2>{projectName(project.title)}</h2>
        {project.category && <span>{projectKind(project, lang)}</span>}
      </div>
      <p>{bindShortWords(project.short_description)}</p>
      <ProjectNavigationStatus label={labels.loading} />
    </LocaleLink>
  );
}
