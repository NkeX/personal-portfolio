import { requireAdmin } from "@/lib/admin/auth";
import { signOut } from "../actions";
import styles from "../admin.module.css";

export default async function AdminPage() {
  await requireAdmin();

  return (
    <main className={styles.screen}>
      <div className={styles.stack}>
        <h1 className={styles.panelTitle}>Панель управления</h1>
        <form action={signOut} className={styles.form}>
          <button type="submit" className={styles.submit}>Выйти</button>
        </form>
      </div>
    </main>
  );
}
