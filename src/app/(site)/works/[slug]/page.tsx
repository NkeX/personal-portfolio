import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProjectContent } from "@/components/projects/project-content";
import styles from "@/components/projects/projects.module.css";
import { getPublishedProjectBySlug } from "@/lib/projects/repository";

type ProjectPageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getPublishedProjectBySlug(slug);
  if (!project) notFound();

  const title = `${project.title} — NkeX`;
  const description = project.short_description;

  return {
    title,
    description,
    openGraph: { title, description, type: "website" },
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = await getPublishedProjectBySlug(slug);
  if (!project) notFound();

  return (
    <main className={`content-container ${styles.detail}`}>
      <Link href="/works" className={styles.textLink}>Назад к работам</Link>
      <ProjectContent project={project} />
    </main>
  );
}
