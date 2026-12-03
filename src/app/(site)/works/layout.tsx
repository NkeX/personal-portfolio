import type { ReactNode } from "react";
import styles from "@/components/projects/projects.module.css";

export const dynamic = "force-dynamic";

export default function WorksLayout({ children }: { children: ReactNode }) {
  return (
    <div className={styles.page}>
      {children}
      <footer className={`content-container ${styles.footer}`}>NkeX · Портфолио</footer>
    </div>
  );
}
