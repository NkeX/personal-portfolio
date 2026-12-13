import type { SocialProfile } from "@/config/site";
import type { Locale } from "@/i18n/config";
import { LocaleLink } from "@/i18n/locale-link";
import styles from "./home.module.css";
import { ParticleLogo } from "./particle-logo";
import { SocialLinks } from "./social-links";

export function Hero({ name, profiles, socialLabel, navigation }: {
  name: string;
  profiles: readonly SocialProfile[];
  socialLabel: string;
  navigation?: { lang: Locale; label: string; works: string; about: string };
}) {
  return (
    <main className={styles.hero}>
      <div className={styles.composition}>
        <h1 className="sr-only">{name}</h1>
        {navigation && (
          <nav className={styles.homeNav} aria-label={navigation.label}>
            <LocaleLink lang={navigation.lang} path="/works" prefetch={false}>{navigation.works}</LocaleLink>
            <span className={styles.navSeparator} aria-hidden="true">|</span>
            <LocaleLink lang={navigation.lang} path="/about" prefetch={false}>{navigation.about}</LocaleLink>
          </nav>
        )}
        <ParticleLogo wordmark={name} />
        <SocialLinks profiles={profiles} label={socialLabel} />
      </div>
    </main>
  );
}
