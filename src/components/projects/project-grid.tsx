import { LocaleLink } from "@/i18n/locale-link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionary";
import type { Project } from "@/types/project";
import { ProjectCard } from "./project-card";
import styles from "./projects.module.css";

export function ProjectGrid({ projects, filtered, lang, labels }: {
  projects: Project[]; filtered: boolean; lang: Locale; labels: Dictionary;
}) {
  if (projects.length === 0) {
    return (
      <section className={styles.empty}>
        <h2>{filtered ? labels.noCategory : labels.noWorks}</h2>
        {filtered && <LocaleLink lang={lang} path="/works" className={styles.textLink}>{labels.showAll}</LocaleLink>}
      </section>
    );
  }

  return (
    <ul className={styles.grid} aria-label={labels.projects}>
      {projects.map((project, index) => (
        <li key={project.id}><ProjectCard lang={lang} labels={labels} project={project} eager={index === 0} /></li>
      ))}
    </ul>
  );
}
