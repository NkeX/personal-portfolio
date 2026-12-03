import Image from "next/image";
import styles from "./projects.module.css";

type ProjectMediaProps = {
  path: string | null;
  alt: string;
  sizes: string;
  eager?: boolean;
  fit?: "cover" | "contain";
};

export function ProjectMedia({ path, alt, sizes, eager, fit = "contain" }: ProjectMediaProps) {
  return (
    <div className={styles.media}>
      {path ? (
        <Image src={path} alt={alt} fill sizes={sizes} loading={eager ? "eager" : "lazy"} style={{ objectFit: fit }} />
      ) : (
        <span className={styles.placeholder} aria-hidden={alt === "" || undefined}>Без обложки</span>
      )}
    </div>
  );
}
