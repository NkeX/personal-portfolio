import { PageviewTracker } from "@/components/site/pageview-tracker";
import { getDictionary, pageLanguage } from "@/i18n/dictionary";
import { publicMetadata } from "@/i18n/metadata";
import { AboutProfile } from "@/components/about/about-profile";
import { ExperienceTimeline } from "@/components/about/experience-timeline";
import { Technologies } from "@/components/about/technologies";
import { getAboutPageData } from "@/lib/about/repository";

export const revalidate = 300;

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
    <main className="page-enter">
      <PageviewTracker path={`/${lang}/about`} />
      <AboutProfile profile={profile} labels={labels} />
      <ExperienceTimeline entries={experience} lang={lang} labels={labels} />
      <Technologies skills={skills} focusAreas={profile?.focus_areas ?? []} labels={labels} />
    </main>
  );
}
