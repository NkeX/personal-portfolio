import type { ReactNode } from "react";
import { getDictionary, pageLanguage } from "@/i18n/dictionary";
import styles from "@/components/projects/projects.module.css";

export const dynamic = "force-dynamic";

export default async function WorksLayout({ children, params }: {
  children: ReactNode; params: Promise<{ lang: string }>;
}) {
  const { portfolio } = await getDictionary(await pageLanguage(params));
  return (
    <div className={styles.page}>
      {children}
      <footer className={`content-container ${styles.footer}`}>NkeX · {portfolio}</footer>
    </div>
  );
}
