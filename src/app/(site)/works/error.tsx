"use client";

import styles from "@/components/projects/projects.module.css";

export default function WorksError({ reset }: { reset: () => void }) {
  return (
    <main className={`content-container ${styles.listing}`}>
      <h1>Не удалось загрузить страницу</h1>
      <button type="button" className={styles.retry} onClick={reset}>Повторить попытку</button>
    </main>
  );
}
