"use client";

import Image from "next/image";
import { useState } from "react";
import { publicMediaPath } from "@/lib/projects/assets";
import styles from "./projects.module.css";

type ProjectMediaProps = {
  path: string | null;
  alt: string;
  sizes: string;
  eager?: boolean;
  missing: string;
  unavailable: string;
  fit?: "cover" | "contain";
};

export function ProjectMedia({ path, alt, sizes, eager, missing, unavailable, fit = "contain" }: ProjectMediaProps) {
  const [failedPath, setFailedPath] = useState<string | null>(null);

  return (
    <div className={styles.media}>
      {path && path !== failedPath ? (
        <Image
          src={path}
          alt={alt}
          fill
          sizes={sizes}
          loading={eager ? "eager" : "lazy"}
          style={{ objectFit: fit }}
          unoptimized={!path.startsWith(publicMediaPath)}
          onError={() => setFailedPath(path)}
        />
      ) : (
        <span className={styles.placeholder} aria-hidden={alt === "" || undefined}>
          {path ? unavailable : missing}
        </span>
      )}
    </div>
  );
}
