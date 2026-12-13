import type { Metadata } from "next";
import type { ReactNode } from "react";
import { requireAdminGate } from "@/lib/admin/auth";
import "../globals.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Управление — NkeX",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: ReactNode }) {
  await requireAdminGate();
  return <html lang="ru"><body>{children}</body></html>;
}
