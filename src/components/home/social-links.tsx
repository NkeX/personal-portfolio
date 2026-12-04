import type { SocialProfile, SocialPlatform } from "@/config/site";
import styles from "./home.module.css";

const iconPaths: Record<SocialPlatform, string> = {
  discord: "M19.7 5.2a19 19 0 0 0-4.5-1.4l-.6 1.2a16 16 0 0 0-5.2 0l-.6-1.2a19 19 0 0 0-4.5 1.4C1.5 9.3.6 13.4 1 17.4a18 18 0 0 0 5.6 2.8l1.2-1.9-1.7-.8.4-.3a13.6 13.6 0 0 0 11 0l.4.3-1.7.8 1.2 1.9a18 18 0 0 0 5.6-2.8c.4-4-.5-8.1-3.3-12.2ZM8.4 15.3c-1 0-1.7-.9-1.7-2s.7-2 1.7-2 1.7.9 1.7 2-.7 2-1.7 2Zm7.2 0c-1 0-1.7-.9-1.7-2s.7-2 1.7-2 1.7.9 1.7 2-.7 2-1.7 2Z",
  telegram: "M21.7 3.6 18.3 20c-.2 1.1-.9 1.3-1.8.8l-5.2-3.9-2.5 2.4c-.3.3-.5.5-1 .5l.4-5.3 9.7-8.8c.4-.4-.1-.6-.6-.3L5.2 13.1.1 11.5c-1-.3-1-1 .2-1.5l20-7.7c.9-.3 1.6.2 1.4 1.3Z",
  github: "M12 .8a11.2 11.2 0 0 0-3.54 21.83c.56.1.76-.24.76-.54v-2.1c-3.12.68-3.78-1.33-3.78-1.33-.51-1.3-1.25-1.65-1.25-1.65-1.02-.7.08-.69.08-.69 1.13.08 1.72 1.16 1.72 1.16 1 1.72 2.63 1.22 3.27.93.1-.73.39-1.22.71-1.5-2.49-.28-5.11-1.25-5.11-5.54 0-1.22.44-2.22 1.15-3-.12-.28-.5-1.42.11-2.96 0 0 .94-.3 3.08 1.15a10.7 10.7 0 0 1 5.6 0c2.14-1.45 3.08-1.15 3.08-1.15.61 1.54.23 2.68.11 2.96.72.78 1.15 1.78 1.15 3 0 4.3-2.62 5.25-5.12 5.53.4.35.76 1.03.76 2.08v3.11c0 .3.2.65.77.54A11.2 11.2 0 0 0 12 .8Z",
  instagram: "M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3Zm5 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm5.5-3.5a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4Z",
};

export function SocialLinks({ profiles, label }: { profiles: readonly SocialProfile[]; label: string }) {
  if (profiles.length === 0) return null;
  return (
    <nav aria-label={label}>
      <ul className={styles.socials}>
        {profiles.map(({ platform, label, href }) => {
          const content = (
            <>
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d={iconPaths[platform]} fillRule="evenodd" />
              </svg>
              {label}
            </>
          );

          return (
            <li key={platform}>
              {href ? (
                <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`${label} NkeX`}>
                  {content}
                </a>
              ) : <span role="link" aria-disabled="true">{content}</span>}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
