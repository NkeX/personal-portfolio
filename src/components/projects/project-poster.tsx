import Image from "next/image";
import { Rain } from "@/components/motion/rain";
import { Thread } from "@/components/motion/thread";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionary";
import { LocaleLink } from "@/i18n/locale-link";
import { publicMediaPath } from "@/lib/projects/assets";
import { isGame } from "@/lib/projects/kinds";
import { projectName } from "@/lib/projects/name";
import { bindShortWords } from "@/lib/typography";
import type { Project } from "@/types/project";
import { ProjectNavigationStatus } from "./project-navigation-status";
import styles from "./catalog.module.css";

/** The pinned work as the opening screen. Its first gallery image is the backdrop, the cover is the fallback. */
export function ProjectPoster({ project, lang, labels }: { project: Project; lang: Locale; labels: Dictionary }) {
  const backdrop = project.gallery[0]?.path ?? project.cover_image;

  return (
    <LocaleLink lang={lang} path={`/works/${project.slug}`} className={styles.poster} prefetch={false} data-poster>
      {backdrop && (
        <Image
          className={styles.still}
          src={backdrop}
          alt=""
          width={2560}
          height={1440}
          sizes="(max-width: 585px) 100vw, (max-width: 850px) 135vw, 103vw"
          preload
          unoptimized={!backdrop.startsWith(publicMediaPath)}
        />
      )}
      <Rain className={styles.weather} />
      <div className={styles.posterCopy}>
        <h2><span className="sr-only">{labels.pinned}: </span>{projectName(project.title)}</h2>
        <Thread className={styles.posterThread} />
        <p>{bindShortWords(project.short_description)}</p>
        <span className={styles.more}>
          {isGame(project) ? labels.aboutGame : labels.aboutProject}
          <svg viewBox="0 0 42 13" aria-hidden="true"><path d="M1 6.5h39M34.5 1l5.5 5.5-5.5 5.5" /></svg>
        </span>
      </div>
      <ProjectNavigationStatus label={labels.loading} />
    </LocaleLink>
  );
}
