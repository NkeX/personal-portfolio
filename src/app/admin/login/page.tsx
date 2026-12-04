import { adminPath } from "@/lib/admin/paths";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin/auth";
import styles from "../admin.module.css";
import { LoginForm } from "./login-form";

export default async function LoginPage({ searchParams }: {
  searchParams: Promise<{ logout?: string }>;
}) {
  if (await getAdminSession()) redirect(adminPath(""));
  const { logout } = await searchParams;

  return (
    <main className={styles.screen}>
      <div className={styles.stack}>
        <h1 className={styles.wordmark}>NkeX</h1>
        {logout === "unconfirmed" && (
          <p className={styles.error} role="alert">
            Вы вышли на этом устройстве. Supabase не подтвердил отзыв сессии.
          </p>
        )}
        <LoginForm />
      </div>
    </main>
  );
}
