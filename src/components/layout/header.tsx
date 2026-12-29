"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { wordmark } from "@/components/site/wordmark";
import { localePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/ru";
import { LocaleLink } from "@/i18n/locale-link";
import styles from "./header.module.css";

const navigation = [["/", "nav"], ["/works", "works"], ["/about", "about"]] as const;

function Underline() {
  return (
    <svg className={styles.underline} viewBox="0 0 90 44" preserveAspectRatio="none" aria-hidden="true">
      <path d="M1 36Q21 39 48 36.2T89 35.4" pathLength={1} strokeWidth="2.35" />
      <path d="M13 38Q55 34 85 36.5" pathLength={1} strokeWidth="0.7" />
    </svg>
  );
}

export function Header({ lang, labels }: {
  lang: Locale;
  labels: Pick<Dictionary, "nav" | "works" | "about" | "navigation" | "homeLink">;
}) {
  const pathname = usePathname();
  const works = localePath(lang, "/works");
  const active = pathname.startsWith(`${works}/`) ? works : pathname;
  const header = useRef<HTMLElement>(null);

  // The bar is transparent over the poster and turns solid once the page moves under it.
  useEffect(() => {
    const update = () => header.current?.toggleAttribute("data-scrolled", window.scrollY > 18);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <header className={styles.header} ref={header} data-public-header>
      <LocaleLink lang={lang} className={styles.brand} aria-label={labels.homeLink}>
        <svg viewBox={wordmark.viewBox} fill="currentColor" aria-hidden="true">
          <path fillRule="evenodd" d={wordmark.path} />
        </svg>
      </LocaleLink>
      <nav className={styles.navigation} aria-label={labels.navigation}>
        {navigation.map(([path, label]) => {
          const current = active === localePath(lang, path);
          return (
            <LocaleLink
              key={path}
              path={path}
              lang={lang}
              prefetch={path === "/" ? undefined : false}
              aria-current={current ? "page" : undefined}
            >
              {labels[label]}
              {current && <Underline />}
            </LocaleLink>
          );
        })}
      </nav>
    </header>
  );
}
