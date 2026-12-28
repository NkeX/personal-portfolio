"use client";

import { useState } from "react";
import type { Dictionary } from "@/i18n/dictionary";
import type { ProjectGalleryImage } from "@/types/project";
import { ProjectMedia } from "./project-media";
import { ProjectViewer, type ViewerLabels } from "./project-viewer";
import styles from "./projects.module.css";

const thumbnailSizes = "(max-width: 639px) 94vw, (max-width: 1152px) 46vw, 535px";

type GalleryLabels = ViewerLabels & Pick<Dictionary, "noDetailCover" | "openImage">;

export function ProjectGallery({ images, labels }: { images: ProjectGalleryImage[]; labels: GalleryLabels }) {
  const [selected, setSelected] = useState<number | null>(null);
  if (images.length === 0) return null;

  return (
    <section className={styles.detailSection}>
      <h2>{labels.gallery}</h2>
      <ul className={styles.gallery}>
        {images.map(({ path, alt }, index) => (
          <li key={path}>
            <button type="button" className={styles.enlarge} aria-label={`${labels.openImage}: ${alt}`} onClick={() => setSelected(index)}>
              <ProjectMedia path={path} alt={alt} missing={labels.noDetailCover} unavailable={labels.imageError} sizes={thumbnailSizes} />
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7" /></svg>
            </button>
          </li>
        ))}
      </ul>
      {selected !== null && (
        <ProjectViewer images={images} index={selected} previewSizes={thumbnailSizes} labels={labels} onSelect={setSelected} onClose={() => setSelected(null)} />
      )}
    </section>
  );
}
