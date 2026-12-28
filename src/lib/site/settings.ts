import "server-only";
import type { Locale } from "@/i18n/config";
import { cache } from "react";
import { siteName, socialProfiles } from "@/config/site";
import { createPublicSupabaseClient } from "@/lib/supabase/public-client";

export const getSiteSettings = cache(async (lang: Locale = "ru") => {
  const defaults = { name: siteName, description: null, profiles: [] };

  try {
    const client = createPublicSupabaseClient({ prerender: true });
    const localized = lang === "en" ? await client.rpc("get_localized_site_settings", { p_locale: lang }).maybeSingle() : null;
    const { data, error } = localized && !localized.error
      ? localized : await client.rpc("get_public_site_settings").maybeSingle();
    if (error || !data) return defaults;
    return {
      name: data.site_name,
      description: data.description,
      profiles: socialProfiles.map((profile) => {
        const value = data[`${profile.platform}_url`];
        const url = value ? URL.parse(value) : null;
        return url?.protocol === "https:" && !url.username && !url.password
          ? { ...profile, href: url.href } : profile;
      }),
    };
  } catch {
    return defaults;
  }
});
