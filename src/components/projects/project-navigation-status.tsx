"use client";

import { useLinkStatus } from "next/link";
import styles from "./projects.module.css";

export function ProjectNavigationStatus() {
  const { pending } = useLinkStatus();

  return (
    <span className={styles.navigationStatus} role="status">
      {pending ? "Загрузка…" : ""}
    </span>
  );
}
