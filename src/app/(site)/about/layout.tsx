import type { ReactNode } from "react";
import { ParticleBackground } from "@/components/about/particle-background";
import styles from "@/components/about/about.module.css";

export default function AboutLayout({ children }: { children: ReactNode }) {
  return (
    <div className={styles.page}>
      <ParticleBackground />
      <div className={styles.frame}>
        {children}
      </div>
    </div>
  );
}
