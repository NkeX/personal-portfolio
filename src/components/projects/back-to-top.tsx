"use client";

import styles from "./case.module.css";

export function BackToTop({ label }: { label: string }) {
  function scroll() {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: still ? "instant" : "smooth" });
  }

  return (
    <button type="button" className={`${styles.link} ${styles.up}`} onClick={scroll}>
      {label}
      <svg viewBox="0 0 16 20" aria-hidden="true"><path d="M8 19V1.5M2 7.5l6-6 6 6" /></svg>
    </button>
  );
}
