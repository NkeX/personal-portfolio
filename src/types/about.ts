import type { Database } from "@/lib/supabase/database.types";

type Tables = Database["public"]["Tables"];

export type AboutProfile = Pick<Tables["about_profile"]["Row"],
  "display_name" | "professional_title" | "subtitle" | "description" | "focus_areas">;

export type AboutSkill = Pick<Tables["about_skills"]["Row"],
  "id" | "name" | "category" | "icon_key" | "description">;

export type WorkExperience = Pick<Tables["work_experience"]["Row"],
  "id" | "position" | "company" | "location" | "work_type" | "start_date" | "end_date" |
  "is_current" | "description" | "achievements" | "technologies" | "company_url">;

export type AboutPageData = {
  profile: AboutProfile | null;
  skills: AboutSkill[];
  experience: WorkExperience[];
};
