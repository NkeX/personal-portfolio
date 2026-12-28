"use client";

import { useState, type ReactNode } from "react";
import styles from "./projects.module.css";

// YouTube loads only after a click, so the page stays fast and sends it nothing before that.
export function ProjectTrailer({ id, title, play, children }: {
  id: string; title: string; play: string; children: ReactNode;
}) {
  const [playing, setPlaying] = useState(false);

  if (playing) {
    return (
      <div className={styles.media}>
        <iframe
          className={styles.player}
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title={title}
          allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      </div>
    );
  }

  return (
    <button type="button" className={styles.trailer} onClick={() => setPlaying(true)}>
      {children}
      <span className={styles.play}>
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" /></svg>
        {play}
      </span>
    </button>
  );
}
