"use server";

import { adminPath } from "@/lib/admin/paths";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getAdminUserId, isSameOriginAction, requireAdmin, requireAdminGate } from "@/lib/admin/auth";
import { createRequestAdminClient } from "@/lib/supabase/admin-client";
import { createPublicSupabaseClient } from "@/lib/supabase/public-client";

const passwordSchema = z.string().min(1).max(1024);
const emailSchema = z.email();
const limit = 5;
const windowMs = 60_000;
const invalid = "Не удалось войти. Проверьте пароль.";
const unavailable = "Вход временно недоступен. Повторите попытку позже.";
const throttled = "Слишком много попыток. Попробуйте через минуту.";
let attempts = 0;
let resetsAt = 0;

function allowLoginAttempt() {
  const now = Date.now();
  if (now >= resetsAt) {
    attempts = 0;
    resetsAt = now + windowMs;
  }

  if (attempts >= limit) return false;
  attempts += 1;
  return true;
}

export async function signIn(_previous: string | null, formData: FormData) {
  await requireAdminGate();
  if (!await isSameOriginAction()) return invalid;

  const password = passwordSchema.safeParse(formData.get("password"));
  if (!password.success) return invalid;

  const ownerId = getAdminUserId();
  const email = emailSchema.safeParse(process.env.ADMIN_EMAIL?.trim());
  if (!ownerId || !email.success) return unavailable;
  if (!allowLoginAttempt()) return throttled;

  try {
    const client = createPublicSupabaseClient();
    const { data, error } = await client.auth.signInWithPassword({ email: email.data, password: password.data });

    if (error?.status === 429) return throttled;
    if (error) return error.code === "invalid_credentials" ? invalid : unavailable;
    if (!data.session || data.user?.id !== ownerId) {
      if (data.session) await client.auth.signOut({ scope: "local" });
      return invalid;
    }

    const adminClient = await createRequestAdminClient(true);
    const { error: sessionError } = await adminClient.auth.setSession({
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token,
    });
    if (sessionError) return unavailable;
  } catch {
    return unavailable;
  }

  redirect(adminPath(""));
}

export async function signOut() {
  if (!await isSameOriginAction()) return;
  const client = await requireAdmin(true);
  const { error } = await client.auth.signOut({ scope: "local" });
  if (error) redirect(adminPath("/login?logout=unconfirmed"));
  redirect(adminPath("/login"));
}
