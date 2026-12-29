import "server-only";
import { securityDatabase } from "@/lib/supabase/runtime-database";
import { browserDetails, identifyNetwork, visitorLocation } from "./visitor";

export function analyticsSecret() {
  const secret = process.env.ANALYTICS_SECRET;
  return secret && secret.length >= 32 ? secret : null;
}

/** Tries twice. Both writes may be repeated safely: a view has its event id, a network is stored once. */
async function store(name: string, sql: string, values: (string | null)[]) {
  const query = () => securityDatabase().query(sql, values);
  try {
    await query().catch(query);
  } catch (error) {
    const { code, message } = error as { code?: string; message?: string };
    console.error(`${name} was not stored:`, code ?? message);
  }
}

export function recordPageView(values: (string | null)[]) {
  return store("A page view", "select public.record_page_view($1::uuid,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)", values);
}

/** Phones are left out: a mobile operator gives one address to many people. */
export async function rememberOwnerNetwork(secret: string, headers: Pick<Headers, "get">) {
  const { ip } = visitorLocation(headers, process.env.ANALYTICS_ALLOW_LOCAL === "1");
  if (!ip || browserDetails(headers.get("user-agent") ?? "")?.device !== "desktop") return;
  await store("The owner's network", "select public.remember_owner_network($1)", [identifyNetwork(secret, ip)]);
}
