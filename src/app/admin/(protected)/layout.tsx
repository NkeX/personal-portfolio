import type { ReactNode } from "react";
import { adminPath } from "@/lib/admin/paths";
import { requireAdmin } from "@/lib/admin/auth";
import { analyticsSecret } from "@/lib/analytics/ingestion";
import { ownerTicketHeader, signOwnerTicket } from "@/lib/analytics/owner-ticket";
import { AdminNav } from "@/components/admin/admin-nav";
import { OwnerNetwork } from "@/components/admin/owner-network";
import styles from "@/components/admin/dashboard.module.css";

export default async function ProtectedLayout({ children }: { children: ReactNode }) {
  await requireAdmin();
  const secret = analyticsSecret();
  return <div className={styles.shell}>
    {secret && <OwnerNetwork header={ownerTicketHeader} ticket={signOwnerTicket(secret)} />}
    <AdminNav base={adminPath()} /><main className={styles.main}>{children}</main>
  </div>;
}
