import type { ReactNode } from "react";
import { adminPath } from "@/lib/admin/paths";
import { requireAdmin } from "@/lib/admin/auth";
import { AdminNav } from "@/components/admin/admin-nav";
import styles from "@/components/admin/dashboard.module.css";

export default async function ProtectedLayout({ children }: { children: ReactNode }) {
  await requireAdmin();
  return <div className={styles.shell}><AdminNav base={adminPath()} /><main className={styles.main}>{children}</main></div>;
}
