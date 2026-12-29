import type { CSSProperties, ReactNode } from "react";
import ru, { type Dictionary } from "@/i18n/dictionaries/ru";
import type { Locale } from "@/i18n/config";
import { readDescription } from "@/lib/projects/description";
import { isGame, projectKind } from "@/lib/projects/kinds";
import { posterTitle, projectName } from "@/lib/projects/name";
import { youtubeId } from "@/lib/projects/trailer";
import { bindShortWords } from "@/lib/typography";
import type { Project } from "@/types/project";
import { PanArea } from "./pan-area";
import { Frame, ProjectFrames } from "./project-frames";
import { ProjectMedia } from "./project-media";
import { ProjectTrailer } from "./project-trailer";
import styles from "./case.module.css";

const coverSizes = {
  game: "(max-width: 620px) 170vw, 120vw",
  other: "(max-width: 620px) 90vw, (max-width: 1512px) 49vw, 740px",
};
const chapterSizes = "(max-width: 620px) 90vw, (max-width: 1512px) 50vw, 750px";

function Paragraphs({ text }: { text: string }) {
  return text.split(/\n{2,}/).map((paragraph, index) => <p key={index}>{bindShortWords(paragraph)}</p>);
}

/** Full rows of three to five; the images left for the last row share its width. */
function galleryRows(count: number) {
  const columns = count % 5 === 0 ? 5 : [3, 6, 9].includes(count) ? 3 : count % 4 === 1 ? 5 : 4;
  const narrow = count === 9 ? 3 : 2;
  const share = (index: number, size: number) => Math.round(90 / (index < count - (count % size) ? size : count % size));
  return {
    style: { "--columns": columns, "--narrow-columns": narrow } as CSSProperties,
    sizes: (index: number) => `(max-width: 620px) ${share(index, narrow)}vw, ${share(index, columns)}vw`,
  };
}

function linkLabel(url: string, project: Project, labels: Dictionary) {
  const { hostname } = new URL(url);
  if (hostname === "github.com") return labels.openGithub;
  if (isGame(project) && hostname.endsWith(".github.io")) return labels.playInBrowser;
  return project.category === "Сайты" ? labels.openSite : labels.openProject;
}

export function ProjectContent({ project, lang = "ru", labels = ru, back }: {
  project: Project; lang?: Locale; labels?: Dictionary; back?: ReactNode;
}) {
  const { cover_image: cover, gallery, technologies, project_url: url } = project;
  const game = isGame(project);
  const name = projectName(project.title);
  const { lines, scale, lineScale } = posterTitle(name);
  const { intro, sections } = readDescription(project.description);
  const facts = [projectKind(project, lang), technologies[0]].filter(Boolean);
  const trailer = youtubeId(project.trailer_url);

  const images = cover ? [{ path: cover, alt: labels.cover }, ...gallery] : gallery;
  const first = images.length - gallery.length;
  const chapters = sections.map((section, index) => ({ ...section, image: gallery.findIndex((image) => image.section === index + 1) }));
  const illustrated = chapters.filter(({ image }) => image >= 0);
  const development = chapters.filter(({ image }) => image < 0);
  const rows = galleryRows(gallery.length);

  const poster = <>
    {cover && <Frame index={0} className={styles.cover} sizes={game ? coverSizes.game : coverSizes.other} preload />}
    <div className={styles.copy}>
      {back}
      <div className={styles.feature}>
        <h1>{lines.map((line, index) => <span key={index}>{line}{index < lines.length - 1 && " "}</span>)}</h1>
        <svg className={styles.thread} viewBox="0 0 640 58" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 21Q91 26 240 19T640 10" />
          <path className={styles.fiber} d="M0 20L138 22 230 20 406 14 640 9" />
          {game && (
            <g className={styles.knot} transform="translate(347 16)">
              <path d="M-18 28Q-7 11 1 0L15 25M-11 0 1-3 10 1M-1 0 4 31M-6-8 1 12" />
              <circle r="2" />
            </g>
          )}
        </svg>
        <p className={styles.lead}>{bindShortWords(project.short_description)}</p>
        {url && (
          <a className={`${styles.link} ${styles.external}`} href={url} target="_blank" rel="noopener noreferrer">
            {linkLabel(url, project, labels)}
            <svg viewBox="0 0 18 18" aria-hidden="true"><path d="M2.5 15.5 15.5 2.5M3 2.5h12.5V15" /></svg>
          </a>
        )}
      </div>
    </div>
  </>;

  return (
    <article
      className={`${styles.case} ${game ? styles.game : styles.site}`}
      style={{ "--scale": scale, "--line-scale": lineScale } as CSSProperties}
      data-project={project.slug}
    >
      <ProjectFrames title={name} images={images} labels={{
        gallery: labels.gallery, imageError: labels.imageError, openImage: labels.openImage,
        previousImage: labels.previousImage, nextImage: labels.nextImage,
        zoomIn: labels.zoomIn, zoomOut: labels.zoomOut, closeImage: labels.closeImage,
      }}>
        {game ? <PanArea className={styles.poster}>{poster}</PanArea> : <header className={styles.poster}>{poster}</header>}

        <div className={styles.page}>
          <section className={`${styles.columns} ${styles.intro}`}>
            <h2>{game ? labels.aboutGame : labels.aboutProject}</h2>
            <div>
              <Paragraphs text={intro} />
              {facts.length > 0 && <ul className={styles.facts}>{facts.map((fact) => <li key={fact}>{fact}</li>)}</ul>}
            </div>
          </section>

          {illustrated.length > 0 && (
            <div className={styles.chapters}>
              {illustrated.map(({ title, text, image }) => (
                <section key={image} className={styles.chapter}>
                  <Frame index={first + image} className={styles.illustration} sizes={chapterSizes} />
                  <div>
                    <h2>{title}</h2>
                    <Paragraphs text={text} />
                  </div>
                </section>
              ))}
            </div>
          )}

          {trailer && (
            <section className={styles.columns}>
              <h2>{labels.trailer}</h2>
              <ProjectTrailer id={trailer} title={`${labels.trailer}: ${project.title}`} play={labels.playTrailer}>
                <ProjectMedia path={cover} alt="" missing="" unavailable="" sizes="(max-width: 620px) 90vw, 60vw" />
              </ProjectTrailer>
            </section>
          )}

          {gallery.length > 0 && (
            <section className={styles.library}>
              <div className={styles.libraryHead}>
                <h2>{labels.gallery}</h2>
                <span>{gallery.length} {labels.frames[new Intl.PluralRules(lang).select(gallery.length) as keyof Dictionary["frames"]]}</span>
              </div>
              <div className={styles.tiles} style={rows.style}>
                {gallery.map(({ path }, index) => (
                  <Frame key={path} index={first + index} className={styles.tile} sizes={rows.sizes(index)} />
                ))}
              </div>
            </section>
          )}

          {development.length > 0 && (
            <section className={styles.columns}>
              <h2>{labels.development}</h2>
              <div className={styles.stages}>
                {development.map(({ title, text }) => (
                  <div key={title}>
                    <h3>{title}</h3>
                    <Paragraphs text={text} />
                  </div>
                ))}
              </div>
            </section>
          )}

          {technologies.length > 0 && (
            <section className={styles.columns}>
              <h2>{labels.tools}</h2>
              <p>{technologies.join(", ")}</p>
            </section>
          )}
        </div>
      </ProjectFrames>
    </article>
  );
}
