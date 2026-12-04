"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { signOut } from "@/app/admin/actions";
import styles from "./dashboard.module.css";
import { useInteractiveForm } from "./use-interactive-form";

const sections = [
  ["", "▦", "Обзор"], ["/works", "▤", "Работы"], ["/about", "◎", "Обо мне"],
  ["/skills", "‹/›", "Технологии"], ["/experience", "▣", "Опыт работы"],
  ["/media", "▧", "Медиафайлы"], ["/settings", "⚙", "Настройки"],
  ["/visitors", "▥", "Посетители"],
  ["/translations", "⇄", "Переводы"],
] as const;

export function AdminNav({ base }: { base: string }) {
  const pathname = usePathname();
  const ready = useInteractiveForm();
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const expanded = pathname === menuPath;

  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>Nke<span>X</span><small>Панель управления</small></div>
      <div className={styles.menu}>
        <button type="button" className={styles.menuToggle} aria-expanded={expanded} aria-controls="admin-menu"
          onClick={() => setMenuPath(expanded ? null : pathname)}>Меню</button>
        <nav id="admin-menu" aria-label="Административные разделы" data-open={expanded}>
          {sections.map(([path, icon, title]) => {
            const href = base + path;
            const active = pathname === href || (path !== "" && pathname.startsWith(`${href}/`));
            return <Link key={href} href={href} prefetch={false} onClick={() => setMenuPath(null)} aria-current={active ? "page" : undefined}>
              <span aria-hidden="true">{icon}</span>{title}
            </Link>;
          })}
        </nav>
      </div>
      <form className={styles.logout} action={signOut}>
        <button type="submit" disabled={!ready}><span aria-hidden="true">↪</span> Выйти</button>
      </form>
    </aside>
  );
}
