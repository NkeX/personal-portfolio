export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

type AboutProfileRow = {
  id: number;
  display_name: string;
  professional_title: string | null;
  subtitle: string | null;
  description: string | null;
  focus_areas: string[];
  status: Database["public"]["Enums"]["project_status"];
  created_at: string;
  updated_at: string;
};

type AboutSkillRow = {
  id: string;
  profile_id: number;
  name: string;
  category: Database["public"]["Enums"]["about_skill_category"];
  icon_key: string | null;
  description: string | null;
  sort_order: number;
  is_visible: boolean;
  created_at: string;
  updated_at: string;
};

type WorkExperienceRow = {
  id: string;
  position: string;
  company: string | null;
  location: string | null;
  work_type: Database["public"]["Enums"]["about_work_type"] | null;
  start_date: string;
  end_date: string | null;
  is_current: boolean;
  description: string | null;
  achievements: string[];
  technologies: string[];
  company_url: string | null;
  sort_order: number | null;
  status: Database["public"]["Enums"]["project_status"];
  created_at: string;
  updated_at: string;
};

type Insertable<Row, Required extends keyof Row> = Pick<Row, Required> & Partial<Omit<Row, Required>>;

type PublicSiteSettings = {
  site_name: string;
  description: string | null;
  discord_url: string | null;
  telegram_url: string | null;
  github_url: string | null;
  instagram_url: string | null;
};

type SiteSettingsRow = PublicSiteSettings & {
  id: number;
  discord_visible: boolean;
  telegram_visible: boolean;
  github_visible: boolean;
  instagram_visible: boolean;
  created_at: string;
  updated_at: string;
};
export type Database = {
  public: {
    Tables: {
      about_profile: {
        Row: AboutProfileRow;
        Insert: Insertable<AboutProfileRow, "display_name">;
        Update: Partial<AboutProfileRow>;
        Relationships: [];
      };
      about_skills: {
        Row: AboutSkillRow;
        Insert: Insertable<AboutSkillRow, "name" | "category">;
        Update: Partial<AboutSkillRow>;
        Relationships: [{
          foreignKeyName: "about_skills_profile_id_fkey";
          columns: ["profile_id"];
          isOneToOne: false;
          referencedRelation: "about_profile";
          referencedColumns: ["id"];
        }];
      };
      work_experience: {
        Row: WorkExperienceRow;
        Insert: Insertable<WorkExperienceRow, "position" | "start_date">;
        Update: Partial<WorkExperienceRow>;
        Relationships: [];
      };
      site_settings: {
        Row: SiteSettingsRow;
        Insert: Insertable<SiteSettingsRow, "site_name">;
        Update: Partial<SiteSettingsRow>;
        Relationships: [];
      };
      projects: {
        Row: {
          id: string;
          title: string;
          slug: string;
          short_description: string;
          description: string | null;
          cover_image: string | null;
          gallery: Json;
          category: string | null;
          technologies: string[];
          project_url: string | null;
          is_featured: boolean;
          status: Database["public"]["Enums"]["project_status"];
          published_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          slug: string;
          short_description: string;
          description?: string | null;
          cover_image?: string | null;
          gallery?: Json;
          category?: string | null;
          technologies?: string[];
          project_url?: string | null;
          is_featured?: boolean;
          status?: Database["public"]["Enums"]["project_status"];
          published_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["projects"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: Record<never, never>;
    Functions: { get_public_site_settings: { Args: Record<never, never>; Returns: PublicSiteSettings[] } };
    Enums: {
      project_status: "draft" | "published";
      about_skill_category:
        | "primary_language" | "other_language" | "frontend" | "backend" | "framework" | "library"
        | "database" | "infrastructure" | "design" | "development_tool" | "operating_system"
        | "environment" | "other";
      about_work_type: "remote" | "office" | "hybrid" | "freelance" | "independent" | "other";
    };
    CompositeTypes: Record<never, never>;
  };
};
