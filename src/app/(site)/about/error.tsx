"use client";

import styles from "@/components/about/about.module.css";

export default function AboutError({ retry }: { retry: () => void }) {
  return (
    <main className={styles.content}>
      <h1 className={styles.sectionTitle}>Обо мне</h1>
      <div className={styles.empty}>
        <p>Не удалось загрузить страницу.</p>
        <button className={styles.retry} type="button" onClick={retry}>Повторить попытку</button>
      </div>
    </main>
  );
}
