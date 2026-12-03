import "server-only";
import { createPublicSupabaseClient } from "@/lib/supabase/public-client";
import type { AboutPageData } from "@/types/about";

const pageSize = 100;

export async function getAboutPageData(): Promise<AboutPageData> {
  const client = createPublicSupabaseClient();
  const [profile, skills, experience] = await Promise.all([
    client.from("about_profile")
      .select("display_name,professional_title,subtitle,description,focus_areas")
      .eq("status", "published")
      .maybeSingle(),
    readAll((from, to) => client.from("about_skills")
      .select("id,name,category,icon_key,description")
      .eq("is_visible", true)
      .order("sort_order").order("name").order("id")
      .range(from, to)),
    readAll((from, to) => client.from("work_experience")
      .select("id,position,company,location,work_type,start_date,end_date,is_current,description,achievements,technologies,company_url")
      .eq("status", "published")
      .order("sort_order", { ascending: true, nullsFirst: false })
      .order("start_date", { ascending: false }).order("id")
      .range(from, to)),
  ]);

  if (profile.error) throw new Error("Unable to read the published profile");

  return { profile: profile.data, skills, experience };
}

async function readAll<Row>(query: (from: number, to: number) => PromiseLike<{
  data: Row[] | null;
  error: unknown;
}>): Promise<Row[]> {
  const rows: Row[] = [];

  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await query(offset, offset + pageSize - 1);
    if (error || !data) throw new Error("Unable to read public profile content");
    rows.push(...data);
    if (data.length < pageSize) return rows;
  }
}
