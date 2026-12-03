import Link from "next/link";
import styles from "./header.module.css";

const navigation = [
  { href: "/", label: "Главная", icon: "M3 10.5 12 3l9 7.5M5 9v11h5v-6h4v6h5V9" },
  { href: "/works", label: "Работы", icon: "M3 7h6l2 2h10v10H3zM3 7V5h6l2 2h8v2" },
  { href: "/about", label: "Обо мне", icon: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z" },
] as const;

export function Header({ activePath }: { activePath: (typeof navigation)[number]["href"] }) {
  return (
    <header className={styles.header}>
      <Link href="/" className={styles.brand} aria-label="NkeX — на главную">
        N<span>x</span>
      </Link>
      <nav className={styles.navigation} aria-label="Основная навигация">
        {navigation.map(({ href, label, icon }) => (
          <Link key={href} href={href} prefetch={href === "/" ? undefined : false} aria-current={activePath === href ? "page" : undefined}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d={icon} />
            </svg>
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
