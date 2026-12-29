"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { visitorLocation } from "@/lib/analytics/visitor";
import { securityDatabase } from "@/lib/supabase/runtime-database";
import { notifyOwner } from "./telegram";

export type InquiryState = { status: "idle" | "sent" | "invalid" | "busy" | "failed"; fields?: string[] };

const inquirySchema = z.object({
  id: z.uuid(),
  kind: z.enum(["question", "order"]),
  name: z.string().trim().min(1).max(80),
  contact: z.string().trim().min(3).max(200),
  message: z.string().trim().min(1).max(3000),
  locale: z.enum(["ru", "en"]),
});
const windowLength = 10 * 60_000;
const senders = new Map<string, number[]>();

function allowSender(ip: string, now: number) {
  for (const [key, times] of senders) if (now - times[times.length - 1] >= windowLength) senders.delete(key);
  const recent = (senders.get(ip) ?? []).filter((time) => now - time < windowLength);
  if (recent.length >= 5) return false;
  senders.set(ip, [...recent, now]);
  return true;
}

/** For the form on the home page. `website` is a field people do not see; only bots fill it in. */
export async function submitInquiry(_previous: InquiryState, form: FormData): Promise<InquiryState> {
  if (form.get("website")) return { status: "sent" };
  const parsed = inquirySchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { status: "invalid", fields: parsed.error.issues.map((issue) => String(issue.path[0])) };

  const { ip } = visitorLocation(await headers(), false);
  if (!allowSender(ip ?? "unknown", Date.now())) return { status: "busy" };

  const { id, kind, name, contact, message, locale } = parsed.data;
  try {
    const { rows } = await securityDatabase().query<{ accepted: boolean }>(
      "select public.submit_inquiry($1::uuid,$2,$3,$4,$5,$6) as accepted", [id, kind, name, contact, message, locale],
    );
    if (!rows[0].accepted) return { status: "busy" };
  } catch (error) {
    const { code } = error as { code?: string };
    console.error("An inquiry was not stored:", code ?? "no answer");
    return { status: "failed" };
  }
  // Awaited: the host may freeze the process as soon as the answer is sent.
  await notifyOwner().catch(() => console.error("Pending inquiries could not be read"));
  return { status: "sent" };
}
