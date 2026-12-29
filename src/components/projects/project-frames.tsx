"use client";

import Image from "next/image";
import { createContext, use, useState, type ReactNode } from "react";
import type { Dictionary } from "@/i18n/dictionary";
import { publicMediaPath } from "@/lib/projects/assets";
import type { ProjectGalleryImage } from "@/types/project";
import { ProjectViewer, type ViewerLabels } from "./project-viewer";
import styles from "./case.module.css";

type FrameLabels = ViewerLabels & Pick<Dictionary, "openImage">;
type Selection = { index: number; sizes: string };

const FramesContext = createContext<{
  images: ProjectGalleryImage[]; labels: FrameLabels; open: (selection: Selection) => void;
} | null>(null);

/** Every image of the case page opens in one shared viewer. */
export function ProjectFrames({ title, images, labels, children }: {
  title: string; images: ProjectGalleryImage[]; labels: FrameLabels; children: ReactNode;
}) {
  const [selected, setSelected] = useState<Selection | null>(null);

  return (
    <FramesContext value={{ images, labels, open: setSelected }}>
      {children}
      {selected && (
        <ProjectViewer
          title={title}
          images={images}
          index={selected.index}
          previewSizes={selected.sizes}
          labels={labels}
          onSelect={(index) => setSelected({ ...selected, index })}
          onClose={() => setSelected(null)}
        />
      )}
    </FramesContext>
  );
}

export function Frame({ index, sizes, className, preload = false }: {
  index: number; sizes: string; className: string; preload?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const frames = use(FramesContext);
  if (!frames) return null;
  const { images, labels, open } = frames;
  const { path, alt } = images[index];

  return (
    <button
      type="button"
      className={`${styles.frame} ${className}`}
      aria-label={`${labels.openImage}: ${alt}`}
      aria-haspopup="dialog"
      onClick={() => open({ index, sizes })}
    >
      {failed ? <span className={styles.missing}>{labels.imageError}</span> : (
        <Image
          src={path}
          alt={alt}
          width={1920}
          height={1080}
          sizes={sizes}
          preload={preload}
          draggable={false}
          unoptimized={!path.startsWith(publicMediaPath)}
          onError={() => setFailed(true)}
        />
      )}
      <svg className={styles.mark} viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10V4h6M14 4h6v6M20 14v6h-6M10 20H4v-6" /></svg>
    </button>
  );
}
