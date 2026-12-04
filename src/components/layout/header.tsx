"use client";

import { useEffect, useRef } from "react";
import { LocaleLink } from "@/i18n/locale-link";
import { localePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/ru";
import { usePathname } from "next/navigation";
import styles from "./header.module.css";

const navigation = [["/", "nav"], ["/works", "works"], ["/about", "about"]] as const;

export function Header({ lang, labels }: {
  lang: Locale;
  labels: Pick<Dictionary, "nav" | "works" | "about" | "navigation" | "homeLink">;
}) {
  const pathname = usePathname();
  const works = localePath(lang, "/works");
  const active = pathname.startsWith(`${works}/`) ? works : pathname;
  const header = useRef<HTMLElement>(null);
  const nav = useRef<HTMLElement>(null);

  useEffect(() => {
    const rail = header.current;
    const links = nav.current;
    if (!rail || !links) return;

    let frame = 0;
    let pointerX: number | null = null;
    let hovered: HTMLAnchorElement | null = null;

    function update() {
      frame = 0;
      if (!rail || !links) return;
      if (pointerX !== null) rail.style.setProperty("--mx", `${pointerX - rail.getBoundingClientRect().left}px`);
      const focused = links.querySelector<HTMLAnchorElement>("a:focus-visible");
      const target = hovered ?? focused;
      if (target) {
        links.style.setProperty("--highlight-x", `${target.offsetLeft}px`);
        links.style.setProperty("--highlight-width", `${target.offsetWidth}px`);
      }
      links.toggleAttribute("data-highlight", Boolean(target));
      rail.toggleAttribute("data-spotlight", pointerX !== null);
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    function leave() {
      pointerX = null;
      hovered = null;
      schedule();
    }

    function move(event: PointerEvent) {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
      pointerX = event.clientX;
      const link = event.target instanceof Element ? event.target.closest("a") : null;
      hovered = link && links?.contains(link) ? link : null;
      schedule();
    }

    function touch(event: PointerEvent) {
      if (event.pointerType === "touch") leave();
    }

    const listeners = {
      pointermove: move,
      pointerleave: leave,
      pointercancel: leave,
      pointerdown: touch,
      focusin: schedule,
      focusout: schedule,
    };
    for (const [type, listener] of Object.entries(listeners)) {
      rail.addEventListener(type, listener as EventListener, { passive: true });
    }
    const resize = new ResizeObserver(schedule);
    resize.observe(links);
    links.querySelectorAll("a").forEach((link) => resize.observe(link));

    return () => {
      for (const [type, listener] of Object.entries(listeners)) {
        rail.removeEventListener(type, listener as EventListener);
      }
      resize.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <header className={styles.header} ref={header} data-public-header>
      <LocaleLink lang={lang} className={styles.brand} aria-label={labels.homeLink}>NkeX</LocaleLink>
      <nav className={styles.navigation} ref={nav} aria-label={labels.navigation}>
        <span className={styles.highlight} aria-hidden="true" />
        {navigation.map(([path, label]) => (
          <LocaleLink
            key={path}
            path={path}
            lang={lang}
            prefetch={path === "/" ? undefined : false}
            aria-current={active === localePath(lang, path) ? "page" : undefined}
          >
            {labels[label]}
          </LocaleLink>
        ))}
      </nav>
    </header>
  );
}
