import type { Dictionary } from "@/i18n/dictionary";
import type { ProjectGalleryImage } from "@/types/project";
import { ProjectMedia } from "./project-media";
import styles from "./projects.module.css";

export function ProjectGallery({ images, labels }: { images: ProjectGalleryImage[]; labels: Dictionary }) {
  if (images.length === 0) return null;

  return (
    <section className={styles.detailSection}>
      <h2>{labels.gallery}</h2>
      <ul className={styles.gallery}>
        {images.map(({ path, alt }) => (
          <li key={path}>
            <ProjectMedia path={path} alt={alt} missing={labels.noDetailCover} unavailable={labels.imageError} sizes="(max-width: 639px) 94vw, (max-width: 1152px) 46vw, 535px" />
          </li>
        ))}
      </ul>
    </section>
  );
}
