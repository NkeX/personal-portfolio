import { Signature } from "@/components/motion/signature";
import { Thread } from "@/components/motion/thread";
import type { Dictionary } from "@/i18n/dictionary";
import type { AboutProfile as Profile } from "@/types/about";
import { AboutText } from "./about-text";
import styles from "./about.module.css";

/** "NkeX (Den)" introduces Den: the nickname already fills the screen above. */
function firstName(displayName: string) {
  return displayName.match(/\(([^()]+)\)\s*$/)?.[1].trim() ?? displayName;
}

export function AboutProfile({ profile, labels }: { profile: Profile | null; labels: Dictionary }) {
  return (
    <>
      <div className={styles.monument}>
        <Signature />
        <Thread className={styles.thread} />
      </div>
      <section className={styles.byline}>
        <header>
          <h1>{profile ? `${labels.myNameIs} ${firstName(profile.display_name)}.` : labels.about}</h1>
          {profile?.professional_title?.trim() && <p>{profile.professional_title}</p>}
          {profile?.subtitle?.trim() && <p>{profile.subtitle}</p>}
        </header>
        {profile ? <AboutText text={profile.description} /> : <p>{labels.noProfile}</p>}
      </section>
    </>
  );
}
