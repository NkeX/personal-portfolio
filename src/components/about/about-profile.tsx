import type { Dictionary } from "@/i18n/dictionary";
import type { AboutProfile as Profile, AboutSkill } from "@/types/about";
import { AboutIcon, SkillIcon, type AboutIconKey } from "./about-icon";
import { AboutText } from "./about-text";
import styles from "./about.module.css";

const groups: { title: keyof Dictionary; icon: AboutIconKey; categories: AboutSkill["category"][] }[] = [
  { title: "primaryLanguages", icon: "code", categories: ["primary_language"] },
  { title: "otherLanguages", icon: "code", categories: ["other_language"] },
  { title: "frameworks", icon: "layers", categories: ["frontend", "backend", "framework", "library"] },
  { title: "databases", icon: "database", categories: ["database", "infrastructure"] },
  { title: "developmentTools", icon: "terminal", categories: ["design", "development_tool", "other"] },
  { title: "environment", icon: "monitor", categories: ["operating_system", "environment"] },
];

export function AboutProfile({ profile, skills, labels }: { profile: Profile; skills: AboutSkill[]; labels: Dictionary }) {
  const skillGroups = groups
    .map((group) => ({ ...group, skills: skills.filter(({ category }) => group.categories.includes(category)) }))
    .filter((group) => group.skills.length > 0);
  const focusAreas = profile.focus_areas.filter((area) => area.trim());

  return (
    <section className={styles.profile} aria-labelledby="about-profile-title">
      <h2 className={styles.iconHeading} id="about-profile-title">
        <AboutIcon name="user" />
        {profile.display_name}
      </h2>
      {profile.professional_title?.trim() && <p className={styles.profession}>{profile.professional_title}</p>}
      {profile.subtitle?.trim() && <p className={styles.subtitle}>{profile.subtitle}</p>}
      <AboutText text={profile.description} />
      {focusAreas.length > 0 && (
        <ul className={styles.chips} aria-label={labels.focusAreas}>
          {focusAreas.map((area, index) => <li className={styles.chip} key={index}>{area}</li>)}
        </ul>
      )}
      {skillGroups.length > 0 && (
        <div className={styles.skillGroups}>
          {skillGroups.map((group) => (
            <section key={group.title}>
              <h3 className={styles.iconHeading}><AboutIcon name={group.icon} />{labels[group.title]}</h3>
              <ul className={styles.chips}>
                {group.skills.map((skill) => (
                  <li className={styles.skill} key={skill.id}>
                    <span className={styles.chip}><SkillIcon name={skill.icon_key} />{skill.name}</span>
                    {skill.description?.trim() && <span className={styles.skillDescription}>{skill.description}</span>}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </section>
  );
}
