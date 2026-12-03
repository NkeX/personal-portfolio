import { siteName } from "@/config/site";
import styles from "./home.module.css";
import { ParticleLogo } from "./particle-logo";
import { SocialLinks } from "./social-links";

export function Hero() {
  return (
    <main className={styles.hero}>
      <div className={styles.composition}>
        <h1 className="sr-only">{siteName}</h1>
        <ParticleLogo wordmark={siteName} />
        <SocialLinks />
      </div>
    </main>
  );
}
