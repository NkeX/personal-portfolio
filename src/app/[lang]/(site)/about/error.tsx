"use client";

import { useErrorLabels } from "@/i18n/error-labels";
import styles from "@/components/about/about.module.css";

export default function AboutError({ retry }: { retry: () => void }) {
  const labels = useErrorLabels();
  return (
    <main className={styles.error}>
      <h1>{labels.about}</h1>
      <p>{labels.loadError}</p>
      <button type="button" onClick={retry}>{labels.retry}</button>
    </main>
  );
}
