"use client";

import { useErrorLabels } from "@/i18n/error-labels";
import styles from "@/components/projects/projects.module.css";

export default function WorksError({ retry }: { retry: () => void }) {
  const labels = useErrorLabels();
  return (
    <main className={styles.error}>
      <h1>{labels.loadError}</h1>
      <button type="button" onClick={retry}>{labels.retry}</button>
    </main>
  );
}
