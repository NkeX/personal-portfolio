import { PageviewTracker } from "@/components/site/pageview-tracker";
import { getDictionary, pageLanguage } from "@/i18n/dictionary";
import { localePath } from "@/i18n/config";
import { publicMetadata, siteOrigin } from "@/i18n/metadata";
import { Hero } from "@/components/home/hero";
import styles from "@/components/home/home.module.css";
import { NetworkBackground } from "@/components/site/network-background";
import { getSiteSettings } from "@/lib/site/settings";

export const revalidate = 300;

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props) {
  const lang = await pageLanguage(params);
  const [{ name, description }, labels] = await Promise.all([getSiteSettings(lang), getDictionary(lang)]);
  return publicMetadata(lang, "/", `${name} — ${labels.portfolio}`, description ?? labels.worksDescription);
}

export default async function HomePage({ params }: Props) {
  const lang = await pageLanguage(params);
  const [{ name, profiles }, labels] = await Promise.all([getSiteSettings(lang), getDictionary(lang)]);
  const origin = siteOrigin();
  const schema = origin ? JSON.stringify({
    "@context": "https://schema.org", "@type": "WebSite", name,
    url: new URL(localePath(lang, "/"), origin).href, inLanguage: lang,
  }).replace(/</g, "\\u003c") : null;
  const centerNavigation = process.env.HOME_NAV_LAYOUT !== "rail";
  return (
    <div className={styles.page} data-public-home data-home-nav={centerNavigation ? "center" : "rail"}>
      <NetworkBackground />
      <PageviewTracker path={`/${lang}`} />
      {schema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schema }} />}
      <Hero
        name={name}
        profiles={profiles}
        socialLabel={labels.social}
        navigation={centerNavigation ? { lang, label: labels.navigation, works: labels.works, about: labels.about } : undefined}
      />
    </div>
  );
}
