import { bindShortWords } from "@/lib/typography";
import styles from "./about.module.css";

export function AboutText({ text }: { text: string | null }) {
  const paragraphs = text?.trim().split(/\r?\n\s*\r?\n/);
  if (!paragraphs?.[0]) return null;

  return (
    <div className={styles.paragraphs}>
      {paragraphs.map((paragraph, index) => <p key={index}>{bindShortWords(paragraph)}</p>)}
    </div>
  );
}
