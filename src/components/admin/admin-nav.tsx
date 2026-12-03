"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { signOut } from "@/app/admin/actions";
import styles from "./dashboard.module.css";

const sections = [
  ["/admin", "▦", "Обзор"], ["/admin/works", "▤", "Работы"], ["/admin/about", "◎", "Обо мне"],
  ["/admin/skills", "‹/›", "Технологии"], ["/admin/experience", "▣", "Опыт работы"],
  ["/admin/media", "▧", "Медиафайлы"], ["/admin/settings", "⚙", "Настройки"],
] as const;

export function AdminNav() {
  const pathname = usePathname();
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const expanded = pathname === menuPath;

  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>Nke<span>X</span><small>Панель управления</small></div>
      <div className={styles.menu}>
        <button type="button" className={styles.menuToggle} aria-expanded={expanded} aria-controls="admin-menu"
          onClick={() => setMenuPath(expanded ? null : pathname)}>Меню</button>
        <nav id="admin-menu" aria-label="Административные разделы" data-open={expanded}>
          {sections.map(([href, icon, title]) => {
            const active = pathname === href || (href !== "/admin" && pathname.startsWith(`${href}/`));
            return <Link key={href} href={href} prefetch={false} onClick={() => setMenuPath(null)} aria-current={active ? "page" : undefined}>
              <span aria-hidden="true">{icon}</span>{title}
            </Link>;
          })}
        </nav>
      </div>
      <form className={styles.logout} action={signOut}>
        <button type="submit"><span aria-hidden="true">↪</span> Выйти</button>
      </form>
    </aside>
  );
}
