import { PageviewTracker } from "@/components/site/pageview-tracker";
import { getDictionary, pageLanguage } from "@/i18n/dictionary";
import { publicMetadata } from "@/i18n/metadata";
import { AboutProfile } from "@/components/about/about-profile";
import { ExperienceTimeline } from "@/components/about/experience-timeline";
import { Technologies } from "@/components/about/technologies";
import { StructuredData } from "@/components/site/structured-data";
import { getAboutPageData } from "@/lib/about/repository";
import { profileData } from "@/lib/seo/structured-data";

// Saving in the console refreshes this page at once; the hour covers changes made elsewhere.
export const revalidate = 3600;

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props) {
  const lang = await pageLanguage(params);
  const [{ profile }, labels] = await Promise.all([getAboutPageData(lang), getDictionary(lang)]);
  const title = profile?.professional_title ? `${profile.display_name} — ${profile.professional_title}` : `${labels.about} — NkeX`;
  const description = profile?.subtitle ? `${profile.subtitle.replace(/\.$/, "")}. ${labels.aboutDescription}` : labels.aboutDescription;
  return publicMetadata(lang, "/about", title, description);
}

export default async function AboutPage({ params }: Props) {
  const lang = await pageLanguage(params);
  const [data, labels] = await Promise.all([getAboutPageData(lang), getDictionary(lang)]);
  const { profile, skills, experience } = data;

  return (
    <main className="page-enter">
      <PageviewTracker path={`/${lang}/about`} />
      <StructuredData json={await profileData(lang, labels, data)} />
      <AboutProfile profile={profile} labels={labels} />
      <ExperienceTimeline entries={experience} lang={lang} labels={labels} />
      <Technologies skills={skills} focusAreas={profile?.focus_areas ?? []} labels={labels} />
    </main>
  );
}
