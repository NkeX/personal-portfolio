import type { Metadata } from "next";
import { AboutIcon } from "@/components/about/about-icon";
import { AboutProfile } from "@/components/about/about-profile";
import { ExperienceTimeline } from "@/components/about/experience-timeline";
import styles from "@/components/about/about.module.css";
import { getAboutPageData } from "@/lib/about/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Обо мне — NkeX",
  description: "Профессиональный профиль NkeX, технологии, рабочие инструменты и опыт работы.",
};

export default async function AboutPage() {
  const { profile, skills, experience } = await getAboutPageData();

  return (
    <main className={styles.content}>
      <h1 className={`${styles.iconHeading} ${styles.sectionTitle}`}><AboutIcon name="user" />Обо мне</h1>
      {profile ? <AboutProfile profile={profile} skills={skills} /> : (
        <p className={styles.empty}>Профиль пока не опубликован.</p>
      )}
      <ExperienceTimeline entries={experience} />
    </main>
  );
}
