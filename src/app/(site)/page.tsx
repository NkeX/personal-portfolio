import type { Metadata } from "next";
import { Hero } from "@/components/home/hero";
import styles from "@/components/home/home.module.css";
import { getSiteSettings } from "@/lib/site/settings";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { name, description } = await getSiteSettings();
  return { title: `${name} — Портфолио`, description };
}

export default async function HomePage() {
  const { name, profiles } = await getSiteSettings();
  return (
    <div className={styles.page}>
      <Hero name={name} profiles={profiles} />
    </div>
  );
}
