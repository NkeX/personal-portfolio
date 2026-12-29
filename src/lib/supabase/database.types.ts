type PageView = {
  id: number; occurred_at: string; path: string; locale: string; referrer_host: string | null;
  country: string | null; device: string; browser: string; os: string; visitor_hash: string; starts_visit: boolean | null; event_id: string | null;
  visit_id: number | null;
};

type Inquiry = {
  id: string; created_at: string; notified_at: string | null; kind: "question" | "order"; name: string; contact: string; message: string;
  locale: string; status: "new" | "in_progress" | "done"; note: string | null;
};

type AnalyticsPeriod = { p_from: string; p_to: string };

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

type TranslatableRow = { translations: Json };

type AboutProfileRow = TranslatableRow & {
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

type AboutSkillRow = TranslatableRow & {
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

type WorkExperienceRow = TranslatableRow & {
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

type SiteSettingsRow = PublicSiteSettings & TranslatableRow & {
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
      inquiries: {
        Row: Inquiry;
        Insert: never;
        Update: Partial<Pick<Inquiry, "status" | "note">>;
        Relationships: [];
      };
      page_views: {
        Row: PageView;
        Insert: Omit<PageView, "id" | "occurred_at" | "starts_visit" | "event_id" | "visit_id"> & { id?: never; occurred_at?: string; starts_visit?: boolean | null; event_id?: string | null; visit_id?: number | null };
        Update: Partial<Omit<PageView, "id">>;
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
          translations: Json;
          seo_title: string | null;
          seo_description: string | null;
          cover_image: string | null;
          gallery: Json;
          category: string | null;
          technologies: string[];
          project_url: string | null;
          trailer_url: string | null;
          is_featured: boolean;
          sort_order: number;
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
          translations?: Json;
          seo_title?: string | null;
          seo_description?: string | null;
          cover_image?: string | null;
          gallery?: Json;
          category?: string | null;
          technologies?: string[];
          project_url?: string | null;
          trailer_url?: string | null;
          is_featured?: boolean;
          sort_order?: number;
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
    Functions: {
      get_public_site_settings: { Args: Record<never, never>; Returns: PublicSiteSettings[] };
      get_localized_site_settings: { Args: { p_locale: string }; Returns: PublicSiteSettings[] };
      record_page_view: {
        Args: {
          p_event_id: string; p_path: string; p_locale: string; p_referrer_host: string | null; p_country: string | null;
          p_device: string; p_browser: string; p_os: string; p_visitor_hash: string; p_previous_visitor_hash: string; p_network_hash: string | null;
        };
        Returns: undefined;
      };
      submit_inquiry: {
        Args: { p_id: string; p_kind: string; p_name: string; p_contact: string; p_message: string; p_locale: string };
        Returns: boolean;
      };
      pending_inquiries: { Args: Record<never, never>; Returns: Pick<Inquiry, "id" | "kind" | "name" | "contact" | "message" | "locale">[] };
      mark_inquiry_notified: { Args: { p_id: string }; Returns: undefined };
      analytics_overview: { Args: AnalyticsPeriod; Returns: { visitors: number; visits: number; views: number; single_page_visits: number; average_seconds: number | null }[] };
      analytics_timeline: { Args: AnalyticsPeriod & { p_hourly: boolean }; Returns: { slot: string; visitors: number; visits: number; views: number }[] };
      analytics_visits: {
        Args: AnalyticsPeriod & { p_limit?: number };
        Returns: (Pick<PageView, "id" | "locale" | "referrer_host" | "country" | "device" | "browser" | "os"> & { started_at: string; seconds: number; paths: string[] })[];
      };
      analytics_breakdown: { Args: AnalyticsPeriod & { p_dimension: string; p_limit?: number }; Returns: { label: string | null; total: number }[] };
      move_project: { Args: { p_id: string; p_up: boolean }; Returns: boolean };
      purge_old_page_views: { Args: Record<never, never>; Returns: number };
    };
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
