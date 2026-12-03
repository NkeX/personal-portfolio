import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { z } from "zod";
import { createRequestAdminClient, hasAdminCookie } from "@/lib/supabase/admin-client";

const ownerIdSchema = z.uuid();

export function getAdminUserId() {
  const result = ownerIdSchema.safeParse(process.env.ADMIN_USER_ID?.trim().toLowerCase());
  return result.success ? result.data : null;
}

export const getAdminSession = cache(async (writable = false) => {
  const ownerId = getAdminUserId();
  if (!ownerId || !hasAdminCookie((await cookies()).getAll())) return null;

  try {
    const client = await createRequestAdminClient(writable);
    const { data: { user }, error } = await client.auth.getUser();
    return !error && user?.id === ownerId ? client : null;
  } catch {
    return null;
  }
});

export async function requireAdmin(writable = false) {
  const client = await getAdminSession(writable);
  if (!client) redirect("/admin/login");
  return client;
}

export async function isSameOriginAction() {
  const request = await headers();
  const host = (request.get("x-forwarded-host") ?? request.get("host"))?.split(",")[0].trim();
  const value = request.get("origin");
  const origin = value ? URL.parse(value) : null;

  return Boolean(host && origin && origin.origin === value
    && (origin.protocol === "https:" || origin.protocol === "http:")
    && origin.host === host.toLowerCase());
}
