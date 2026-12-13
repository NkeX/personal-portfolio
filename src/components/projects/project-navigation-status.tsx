"use client";

import { useLinkStatus } from "next/link";
import styles from "./projects.module.css";

export function ProjectNavigationStatus({ label }: { label: string }) {
  const { pending } = useLinkStatus();

  return (
    <span className={styles.navigationStatus} role="status">
      {pending ? label : ""}
    </span>
  );
}
