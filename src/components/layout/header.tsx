"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import styles from "./header.module.css";

const navigation = [
  { href: "/", segment: null, label: "Главная" },
  { href: "/works", segment: "works", label: "Работы" },
  { href: "/about", segment: "about", label: "Обо мне" },
] as const;

export function Header() {
  const segment = useSelectedLayoutSegment();
  const activeIndex = navigation.findIndex((item) => item.segment === segment);

  return (
    <header className={styles.header}>
      <nav className={styles.navigation} aria-label="Основная навигация">
        <Link href="/" className={styles.brand} aria-label="NkeX — на главную">
          N<span>x</span>
        </Link>
        <div className={styles.links}>
          {navigation.map(({ href, label }, index) => (
            <Link
              key={href}
              href={href}
              prefetch={href === "/" ? undefined : false}
              aria-current={index === activeIndex ? "page" : undefined}
            >
              {label}
            </Link>
          ))}
          <span
            className={styles.indicator}
            style={{ "--active-index": activeIndex } as CSSProperties}
            hidden={activeIndex < 0}
            aria-hidden="true"
          />
        </div>
      </nav>
    </header>
  );
}
