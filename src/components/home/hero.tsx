import type { SocialProfile } from "@/config/site";
import styles from "./home.module.css";
import { ParticleLogo } from "./particle-logo";
import { SocialLinks } from "./social-links";

export function Hero({ name, profiles }: { name: string; profiles: readonly SocialProfile[] }) {
  return (
    <main className={styles.hero}>
      <div className={styles.composition}>
        <h1 className="sr-only">{name}</h1>
        <ParticleLogo wordmark={name} />
        <SocialLinks profiles={profiles} />
      </div>
    </main>
  );
}
