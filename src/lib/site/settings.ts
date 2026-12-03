import "server-only";
import { cache } from "react";
import { siteName, socialProfiles } from "@/config/site";
import { createPublicSupabaseClient } from "@/lib/supabase/public-client";

export const getSiteSettings = cache(async () => {
  const defaults = { name: siteName, description: null, profiles: socialProfiles };

  try {
    const { data, error } = await createPublicSupabaseClient().rpc("get_public_site_settings").maybeSingle();
    if (error || !data) return defaults;
    return {
      name: data.site_name,
      description: data.description,
      profiles: socialProfiles.flatMap((profile) => {
        const value = data[`${profile.platform}_url`];
        const url = value ? URL.parse(value) : null;
        return url?.protocol === "https:" && !url.username && !url.password
          ? [{ ...profile, href: url.href }] : [];
      }),
    };
  } catch {
    return defaults;
  }
});
