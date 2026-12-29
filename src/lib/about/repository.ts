import "server-only";
import { cache } from "react";
import { createPublicSupabaseClient } from "@/lib/supabase/public-client";
import type { AboutPageData } from "@/types/about";
import type { Locale } from "@/i18n/config";
import { localizedList, localizedText, readTranslation } from "@/lib/translations/model";

const pageSize = 100;

export const getAboutPageData = cache(async (lang: Locale = "ru"): Promise<AboutPageData> => {
  const client = createPublicSupabaseClient({ prerender: true });
  const [profile, skills, experience] = await Promise.all([
    client.from("about_profile")
      .select("display_name,professional_title,subtitle,description,focus_areas,translations")
      .eq("status", "published")
      .maybeSingle(),
    readAll((from, to) => client.from("about_skills")
      .select("id,name,category,description,translations")
      .eq("is_visible", true)
      .order("sort_order").order("name").order("id")
      .range(from, to)),
    readAll((from, to) => client.from("work_experience")
      .select("id,position,company,location,work_type,start_date,end_date,is_current,description,achievements,technologies,company_url,translations")
      .eq("status", "published")
      .order("sort_order", { ascending: true, nullsFirst: false })
      .order("start_date", { ascending: false }).order("id")
      .range(from, to)),
  ]);

  if (profile.error) throw new Error("Unable to read the published profile");

  function loadTranslation(value: typeof skills[number]["translations"]) {
    return readTranslation(lang === "en" ? value : undefined);
  }

  return {
    profile: profile.data ? (() => {
      const { translations, ...row } = profile.data;
      const translated = loadTranslation(translations);
      return {
        ...row,
        professional_title: localizedText(translated, "professional_title", row.professional_title),
        subtitle: localizedText(translated, "subtitle", row.subtitle),
        description: localizedText(translated, "description", row.description),
        focus_areas: localizedList(translated, "focus_areas", row.focus_areas),
      };
    })() : null,
    skills: skills.map(({ translations, ...row }) => ({
      ...row, description: localizedText(loadTranslation(translations), "description", row.description),
    })),
    experience: experience.map(({ translations, ...row }) => {
      const translated = loadTranslation(translations);
      return {
        ...row,
        position: localizedText(translated, "position", row.position),
        company: localizedText(translated, "company", row.company),
        location: localizedText(translated, "location", row.location),
        description: localizedText(translated, "description", row.description),
        achievements: localizedList(translated, "achievements", row.achievements),
      };
    }),
  };
});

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
