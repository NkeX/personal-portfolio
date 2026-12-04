import { getDictionary, pageLanguage } from "@/i18n/dictionary";
import { publicMetadata } from "@/i18n/metadata";
import { Hero } from "@/components/home/hero";
import styles from "@/components/home/home.module.css";
import { getSiteSettings } from "@/lib/site/settings";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props) {
  const lang = await pageLanguage(params);
  const [{ name, description }, labels] = await Promise.all([getSiteSettings(lang), getDictionary(lang)]);
  return publicMetadata(lang, "/", `${name} — ${labels.portfolio}`, description ?? labels.worksDescription);
}

export default async function HomePage({ params }: Props) {
  const lang = await pageLanguage(params);
  const [{ name, profiles }, labels] = await Promise.all([getSiteSettings(lang), getDictionary(lang)]);
  const centerNavigation = process.env.HOME_NAV_LAYOUT !== "rail";
  return (
    <div className={styles.page} data-public-home data-home-nav={centerNavigation ? "center" : "rail"}>
      <Hero
        name={name}
        profiles={profiles}
        socialLabel={labels.social}
        navigation={centerNavigation ? { lang, label: labels.navigation, works: labels.works, about: labels.about } : undefined}
      />
    </div>
  );
}
