"use client";

import { useErrorLabels } from "@/i18n/error-labels";
import styles from "@/components/projects/projects.module.css";

export default function WorksError({ retry }: { retry: () => void }) {
  const labels = useErrorLabels();
  return (
    <main className={`content-container ${styles.listing}`}>
      <section className={styles.empty}>
        <h1>{labels.loadError}</h1>
        <button type="button" className={styles.retry} onClick={retry}>{labels.retry}</button>
      </section>
    </main>
  );
}
