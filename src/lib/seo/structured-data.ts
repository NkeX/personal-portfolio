import "server-only";
import { siteName } from "@/config/site";
import { localePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionary";
import { siteOrigin } from "@/i18n/metadata";
import { isGame } from "@/lib/projects/kinds";
import { projectName } from "@/lib/projects/name";
import { getSiteSettings } from "@/lib/site/settings";
import type { AboutPageData } from "@/types/about";
import type { Project } from "@/types/project";

type Page = { origin: string; lang: Locale; labels: Dictionary };

const pageUrl = ({ origin, lang }: Page, path: string) => new URL(localePath(lang, path), origin).href;
const personId = ({ origin }: Page) => `${origin}/#person`;

function serialize(graph: object[]) {
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
}

function breadcrumbs(page: Page, trail: [name: string, path: string][]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [[page.labels.nav, "/"] as const, ...trail].map(([name, path], index) => ({
      "@type": "ListItem", position: index + 1, name, item: pageUrl(page, path),
    })),
  };
}

export function worksData(lang: Locale, labels: Dictionary, projects: Project[]) {
  const origin = siteOrigin();
  if (!origin) return null;
  const page = { origin, lang, labels };
  return serialize([
    {
      "@type": "CollectionPage", url: pageUrl(page, "/works"), name: labels.worksTitle, description: labels.worksDescription, inLanguage: lang,
      mainEntity: {
        "@type": "ItemList",
        itemListElement: projects.map(({ title, slug }, index) => ({
          "@type": "ListItem", position: index + 1, name: projectName(title), url: pageUrl(page, `/works/${slug}`),
        })),
      },
    },
    breadcrumbs(page, [[labels.works, "/works"]]),
  ]);
}

export function projectData(lang: Locale, labels: Dictionary, project: Project) {
  const origin = siteOrigin();
  if (!origin) return null;
  const page = { origin, lang, labels };
  const path = `/works/${project.slug}`;
  const url = pageUrl(page, path);
  const images = [project.cover_image, ...project.gallery.map((image) => image.path)].filter((image) => image !== null);
  const person = { "@type": "Person", "@id": personId(page), name: siteName, url: pageUrl(page, "/about") };
  return serialize([
    {
      "@type": "WebPage", "@id": url, url, name: project.seo_title ?? project.title, inLanguage: lang,
      dateModified: project.updated_at, mainEntity: { "@id": `${url}#work` },
    },
    {
      "@type": isGame(project) ? "VideoGame" : "CreativeWork", "@id": `${url}#work`,
      name: projectName(project.title), description: project.seo_description ?? project.short_description, url,
      ...(images.length > 0 && { image: images.map((image) => new URL(image, origin).href) }),
      ...(project.technologies.length > 0 && { keywords: project.technologies.join(", ") }),
      ...(project.project_url && { sameAs: project.project_url }),
      // Websites are often made together with other people.
      [isGame(project) ? "author" : "contributor"]: person,
    },
    breadcrumbs(page, [[labels.works, "/works"], [projectName(project.title), path]]),
  ]);
}

export async function profileData(lang: Locale, labels: Dictionary, { profile, skills }: AboutPageData) {
  const origin = siteOrigin();
  if (!origin || !profile) return null;
  const page = { origin, lang, labels };
  const { name, profiles } = await getSiteSettings(lang);
  const links = profiles.flatMap(({ href }) => href ?? []);
  return serialize([
    {
      "@type": "ProfilePage", url: pageUrl(page, "/about"), inLanguage: lang,
      mainEntity: {
        "@type": "Person", "@id": personId(page), name, alternateName: profile.display_name, url: pageUrl(page, "/about"),
        ...(profile.professional_title && { jobTitle: profile.professional_title }),
        ...(profile.subtitle && { description: profile.subtitle }),
        ...(skills.length > 0 && { knowsAbout: skills.map((skill) => skill.name) }),
        ...(links.length > 0 && { sameAs: links }),
      },
    },
    breadcrumbs(page, [[labels.about, "/about"]]),
  ]);
}
