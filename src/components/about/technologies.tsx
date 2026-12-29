import type { Dictionary } from "@/i18n/dictionary";
import type { AboutSkill } from "@/types/about";
import styles from "./about.module.css";

const groups = [
  ["primaryLanguages", ["primary_language"]],
  ["otherLanguages", ["other_language"]],
  ["frameworks", ["frontend", "backend", "framework", "library"]],
  ["databases", ["database", "infrastructure"]],
  ["developmentTools", ["design", "development_tool", "other"]],
  ["environment", ["operating_system", "environment"]],
] as const satisfies readonly (readonly [keyof Dictionary, readonly AboutSkill["category"][]])[];

export function Technologies({ skills, focusAreas, labels }: {
  skills: AboutSkill[]; focusAreas: string[]; labels: Dictionary;
}) {
  const rows = groups.map(([label, categories]) => ({
    label: labels[label],
    items: skills
      .filter(({ category }) => categories.some((item) => item === category))
      .map(({ name, description }) => description?.trim() ? `${name} (${description.trim()})` : name),
  }));
  rows.push({ label: labels.focusAreas, items: focusAreas.filter((area) => area.trim()) });
  const filled = rows.filter(({ items }) => items.length > 0);
  if (filled.length === 0) return null;

  return (
    <section className={styles.section} aria-labelledby="technologies-title">
      <h2 id="technologies-title">{labels.technologies}</h2>
      <dl>
        {filled.map(({ label, items }) => (
          <div className={styles.row} key={label}><dt>{label}</dt><dd>{items.join(", ")}</dd></div>
        ))}
      </dl>
    </section>
  );
}
