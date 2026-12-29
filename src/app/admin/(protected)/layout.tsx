import { headers } from "next/headers";
import { after } from "next/server";
import type { ReactNode } from "react";
import { adminPath } from "@/lib/admin/paths";
import { requireAdmin } from "@/lib/admin/auth";
import { rememberOwnerNetwork } from "@/lib/analytics/ingestion";
import { AdminNav } from "@/components/admin/admin-nav";
import styles from "@/components/admin/dashboard.module.css";

export default async function ProtectedLayout({ children }: { children: ReactNode }) {
  await requireAdmin();
  const request = await headers();
  after(() => rememberOwnerNetwork(request));
  return <div className={styles.shell}><AdminNav base={adminPath()} /><main className={styles.main}>{children}</main></div>;
}
