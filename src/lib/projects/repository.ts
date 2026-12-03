import { projectFixtures } from "@/data/projects.fixture";
import type { Project } from "@/types/project";

export async function getPublishedProjects(): Promise<Project[]> {
  return projectFixtures.filter((project) => project.status === "published");
}

export async function getPublishedProjectBySlug(slug: string): Promise<Project | undefined> {
  const projects = await getPublishedProjects();
  return projects.find((project) => project.slug === slug);
}

export async function getProjectCategories(): Promise<string[]> {
  const projects = await getPublishedProjects();
  const categories = projects.flatMap(({ category }) => category ? [category] : []);
  return [...new Set(categories)].sort((first, second) => first.localeCompare(second, "ru"));
}
