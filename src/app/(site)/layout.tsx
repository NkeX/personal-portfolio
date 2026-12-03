import type { ReactNode } from "react";
import { Header } from "@/components/layout/header";
import styles from "@/components/layout/header.module.css";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className={styles.site}>
      <Header />
      {children}
    </div>
  );
}
