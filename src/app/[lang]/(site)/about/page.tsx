import { PageviewTracker } from "@/components/site/pageview-tracker";
import { getDictionary, pageLanguage } from "@/i18n/dictionary";
import { publicMetadata } from "@/i18n/metadata";
import { AboutIcon } from "@/components/about/about-icon";
import { AboutProfile } from "@/components/about/about-profile";
import { ExperienceTimeline } from "@/components/about/experience-timeline";
import styles from "@/components/about/about.module.css";
import { getAboutPageData } from "@/lib/about/repository";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props) {
  const lang = await pageLanguage(params);
  const labels = await getDictionary(lang);
  return publicMetadata(lang, "/about", `${labels.about} — NkeX`, labels.aboutDescription);
}

export default async function AboutPage({ params }: Props) {
  const lang = await pageLanguage(params);
  const [{ profile, skills, experience }, labels] = await Promise.all([getAboutPageData(lang), getDictionary(lang)]);

  return (
    <main className={styles.content}>
      <PageviewTracker path={`/${lang}/about`} />
      <h1 className={`${styles.iconHeading} ${styles.sectionTitle}`}>
        <span className={styles.axis}><AboutIcon name="user" /></span>
        {labels.about}
      </h1>
      {profile ? <AboutProfile profile={profile} skills={skills} labels={labels} /> : (
        <p className={styles.empty}>{labels.noProfile}</p>
      )}
      <ExperienceTimeline entries={experience} lang={lang} labels={labels} />
    </main>
  );
}
