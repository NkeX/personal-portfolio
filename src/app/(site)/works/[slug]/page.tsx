import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProjectGallery } from "@/components/projects/project-gallery";
import { ProjectMedia } from "@/components/projects/project-media";
import styles from "@/components/projects/projects.module.css";
import { getPublishedProjectBySlug, getPublishedProjects } from "@/lib/projects/repository";

type ProjectPageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export async function generateStaticParams() {
  const projects = await getPublishedProjects();
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getPublishedProjectBySlug(slug);
  if (!project) notFound();

  const title = `${project.title} — NkeX`;
  const description = `Демонстрационный проект. ${project.short_description}`;

  return {
    title,
    description,
    openGraph: { title, description, type: "website" },
    robots: { index: false, follow: false },
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = await getPublishedProjectBySlug(slug);
  if (!project) notFound();

  return (
    <main className={`content-container ${styles.detail}`}>
      <Link href="/works" className={styles.textLink}>Назад к работам</Link>
      <article>
        <header className={styles.detailIntro}>
          <p className={styles.demo}>Демонстрационный проект</p>
          <h1>{project.title}</h1>
          {project.category && <p className={styles.category}>{project.category}</p>}
          <p className={styles.summary}>{project.short_description}</p>
        </header>
        <ProjectMedia
          path={project.cover_image}
          alt={`Обложка проекта «${project.title}»`}
          sizes="(max-width: 1152px) 94vw, 1088px"
          eager
        />
        {project.description && (
          <section className={styles.detailSection}>
            <h2>О проекте</h2>
            <p className={styles.description}>{project.description}</p>
          </section>
        )}
        <ProjectGallery images={project.gallery} />
        {project.technologies.length > 0 && (
          <section className={styles.detailSection}>
            <h2>Инструменты</h2>
            <ul className={styles.technologies}>
              {project.technologies.map((technology) => <li key={technology}>{technology}</li>)}
            </ul>
          </section>
        )}
        {project.project_url && (
          <p className={styles.detailSection}>
            <a className={styles.textLink} href={project.project_url}>Открыть проект</a>
          </p>
        )}
      </article>
    </main>
  );
}
