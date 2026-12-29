import { notFound } from "next/navigation";
import { BackToTop } from "@/components/projects/back-to-top";
import styles from "@/components/projects/case.module.css";
import { ProjectContent } from "@/components/projects/project-content";
import { getPublishedProjectBySlug, getPublishedProjects } from "@/lib/projects/repository";
import { projectData } from "@/lib/seo/structured-data";
import { PageviewTracker } from "@/components/site/pageview-tracker";
import { StructuredData } from "@/components/site/structured-data";
import { getDictionary, pageLanguage } from "@/i18n/dictionary";
import { IntentLink } from "@/i18n/intent-link";
import { publicMetadata } from "@/i18n/metadata";

type ProjectPageProps = { params: Promise<{ slug: string; lang: string }> };

// Published works are ready right after a deploy, later ones are rendered on the first visit.
export async function generateStaticParams() {
  try {
    return (await getPublishedProjects()).map(({ slug }) => ({ slug }));
  } catch {
    return [];
  }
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
  const back = (
    <IntentLink lang={lang} path="/works" className={`${styles.link} ${styles.back}`}>
      <svg viewBox="0 0 23 14" aria-hidden="true"><path d="M22 7H1.5M7.5 1l-6 6 6 6" /></svg>
      {labels.back}
    </IntentLink>
  );
  return (
    <main className="page-enter" data-case>
      <PageviewTracker path={`/${lang}/works/${slug}`} />
      <StructuredData json={projectData(lang, labels, project)} />
      <ProjectContent project={project} lang={lang} labels={labels} back={back} />
      <div className={styles.return}>
        {back}
        <BackToTop label={labels.backToTop} />
      </div>
    </main>
  );
}
