import Link from "next/link";
import { ProjectNavigationStatus } from "./project-navigation-status";
import styles from "./projects.module.css";

type ProjectFiltersProps = {
  categories: string[];
  activeCategory: string | null;
};

export function ProjectFilters({ categories, activeCategory }: ProjectFiltersProps) {
  return (
    <nav aria-label="Категории работ" className={styles.filters}>
      <ul>
        <li><Link href="/works" prefetch={false} aria-current={activeCategory === null ? "page" : undefined}>Все<ProjectNavigationStatus /></Link></li>
        {categories.map((category) => (
          <li key={category}>
            <Link
              href={{ pathname: "/works", query: { category } }}
              aria-current={category === activeCategory ? "page" : undefined}
              prefetch={false}
              scroll={false}
            >
              {category}
              <ProjectNavigationStatus />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
