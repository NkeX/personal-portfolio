"use client";

import { useErrorLabels } from "@/i18n/error-labels";
import styles from "@/components/about/about.module.css";

export default function AboutError({ retry }: { retry: () => void }) {
  const labels = useErrorLabels();
  return (
    <main className={styles.content}>
      <h1 className={styles.sectionTitle}>{labels.about}</h1>
      <div className={styles.empty}>
        <p>{labels.loadError}</p>
        <button className={styles.retry} type="button" onClick={retry}>{labels.retry}</button>
      </div>
    </main>
  );
}
