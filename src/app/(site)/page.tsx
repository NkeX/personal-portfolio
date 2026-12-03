import type { Metadata } from "next";
import { Hero } from "@/components/home/hero";
import styles from "@/components/home/home.module.css";
import { Header } from "@/components/layout/header";
import { siteName } from "@/config/site";

export const metadata: Metadata = {
  title: `${siteName} — Портфолио`,
};

export default function HomePage() {
  return (
    <div className={styles.page}>
      <Header activePath="/" />
      <Hero />
    </div>
  );
}
