import { notFound } from "next/navigation";
import { ProjectContent } from "@/components/projects/project-content";
import styles from "@/components/projects/projects.module.css";
import { projectKind } from "@/lib/projects/kinds";
import { getPublishedProjectBySlug } from "@/lib/projects/repository";
import { PageviewTracker } from "@/components/site/pageview-tracker";
import { getDictionary, pageLanguage } from "@/i18n/dictionary";
import { LocaleLink } from "@/i18n/locale-link";
import { publicMetadata } from "@/i18n/metadata";

type ProjectPageProps = { params: Promise<{ slug: string; lang: string }> };

// Case studies are rendered on the first visit and then served from the cache.
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: ProjectPageProps) {
  const lang = await pageLanguage(params);
  const { slug } = await params;
  const project = await getPublishedProjectBySlug(slug, lang);
  if (!project) notFound();
  return publicMetadata(lang, `/works/${slug}`, project.seo_title ?? `${project.title} — NkeX`, project.seo_description ?? project.short_description, "article", project.cover_image ?? undefined);
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const lang = await pageLanguage(params);
  const { slug } = await params;
  const [project, labels] = await Promise.all([getPublishedProjectBySlug(slug, lang), getDictionary(lang)]);
  if (!project) notFound();
  return (
    <main className={`page-enter ${styles.detail}`}>
      <PageviewTracker path={`/${lang}/works/${slug}`} />
      <LocaleLink lang={lang} path="/works" className={styles.back}>{labels.back}</LocaleLink>
      <ProjectContent project={project} labels={labels} kind={projectKind(project, lang)} />
    </main>
  );
}
