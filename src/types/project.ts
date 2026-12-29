export type ProjectStatus = "draft" | "published";

export type ProjectGalleryImage = {
  path: string;
  alt: string;
  /** Number of the description section this image illustrates, from 1. */
  section?: number;
};

export type Project = {
  id: string;
  title: string;
  slug: string;
  short_description: string;
  description: string | null;
  cover_image: string | null;
  gallery: ProjectGalleryImage[];
  category: string | null;
  categoryLabel: string | null;
  seo_title: string | null;
  seo_description: string | null;
  technologies: string[];
  project_url: string | null;
  trailer_url: string | null;
  is_featured: boolean;
  status: ProjectStatus;
  published_at: string | null;
  created_at: string;
  updated_at: string;
};
