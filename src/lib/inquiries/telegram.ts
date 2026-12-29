import "server-only";
import type { Database } from "@/lib/supabase/database.types";
import { securityDatabase } from "@/lib/supabase/runtime-database";

type Inquiry = Database["public"]["Functions"]["pending_inquiries"]["Returns"][number];
const titles = { question: "Новое обращение с сайта", order: "Новый заказ с сайта" };
const languages: Record<string, string> = { ru: "русский", en: "английский" };

/** Sent as plain text, so nothing a visitor writes is read as formatting. */
async function send({ kind, name, contact, message, locale }: Inquiry) {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chat = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!token || !chat) return "no bot token or chat id";
  const text = `${titles[kind]}\n\nИмя: ${name}\nСвязь: ${contact}\nЯзык сайта: ${languages[locale] ?? locale}\n\n${message}`;
  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chat, text, link_preview_options: { is_disabled: true } }),
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    return response.ok ? null : `status ${response.status}`;
  } catch {
    return "no answer";
  }
}

/** Sends everything that is still pending. What fails stays in the database for the next time. */
export async function notifyOwner() {
  const database = securityDatabase();
  const { rows } = await database.query<Inquiry>("select * from public.pending_inquiries()");
  for (const inquiry of rows) {
    const problem = await send(inquiry) && await send(inquiry);
    if (problem) {
      console.error("Telegram did not take a notification:", problem);
      return;
    }
    await database.query("select public.mark_inquiry_notified($1::uuid)", [inquiry.id]);
  }
}
