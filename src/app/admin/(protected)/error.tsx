"use client";

import styles from "@/components/admin/dashboard.module.css";

export default function Error({ retry }: { retry: () => void }) {
  return <section className={styles.panel}>
    <h1>Не удалось загрузить раздел</h1>
    <button type="button" className={styles.button} onClick={retry}>Повторить попытку</button>
  </section>;
}
