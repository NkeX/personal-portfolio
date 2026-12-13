import type { ReactNode } from "react";
import styles from "@/components/about/about.module.css";

export default function AboutLayout({ children }: { children: ReactNode }) {
  return (
    <div className={styles.page}>
      {children}
    </div>
  );
}
