export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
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
    Functions: Record<never, never>;
    Enums: { project_status: "draft" | "published" };
    CompositeTypes: Record<never, never>;
  };
};
