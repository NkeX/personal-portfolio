import type { ReactNode } from "react";
import { ParticleBackground } from "@/components/about/particle-background";
import styles from "@/components/about/about.module.css";
import { Header } from "@/components/layout/header";

export default function AboutLayout({ children }: { children: ReactNode }) {
  return (
    <div className={styles.page}>
      <ParticleBackground />
      <div className={styles.frame}>
        <Header activePath="/about" />
        {children}
      </div>
    </div>
  );
}
