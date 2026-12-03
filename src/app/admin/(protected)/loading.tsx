import styles from "@/components/admin/dashboard.module.css";

export default function Loading() {
  return <p className={styles.panel} role="status">Загружаем раздел…</p>;
}
