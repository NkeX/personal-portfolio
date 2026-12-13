import "server-only";
import { z } from "zod";

const freeOrigin = "https://api-free.deepl.com";
const usageSchema = z.object({ character_count: z.number().int().nonnegative(), character_limit: z.number().int().nonnegative() });
const translationsSchema = z.object({ translations: z.array(z.object({ text: z.string().min(1) })) });

function credentials() {
  const key = process.env.DEEPL_API_KEY?.trim();
  const url = process.env.DEEPL_API_URL?.trim() || freeOrigin;
  const target = process.env.DEEPL_TARGET_LANG?.trim() || "EN-GB";
  if (!key?.endsWith(":fx") || url !== freeOrigin || target !== "EN-GB") return null;
  return { key, target };
}

async function request(path: string, body?: string) {
  const config = credentials();
  if (!config) throw new Error("DeepL Free is unavailable");
  const response = await fetch(new URL(path, freeOrigin), {
    method: body ? "POST" : "GET",
    headers: {
      Authorization: `DeepL-Auth-Key ${config.key}`,
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body, cache: "no-store", redirect: "error", signal: AbortSignal.timeout(7000),
  });
  if (!response.ok) throw new Error("DeepL Free request failed");
  return response.json();
}

export async function getDeepLUsage() {
  try {
    const { character_count: used, character_limit: limit } = usageSchema.parse(await request("/v2/usage"));
    return { used, limit, remaining: Math.max(0, limit - used) };
  } catch {
    return null;
  }
}

export async function translateTexts(texts: string[]) {
  const config = credentials();
  if (!config) throw new Error("DeepL Free is unavailable");
  const payload = (text: string[]) => JSON.stringify({ text, source_lang: "RU", target_lang: config.target, preserve_formatting: true });
  const result: string[] = [];
  let batch: string[] = [];

  async function send() {
    const data = translationsSchema.parse(await request("/v2/translate", payload(batch)));
    if (data.translations.length !== batch.length) throw new Error("DeepL returned an incomplete translation");
    result.push(...data.translations.map(({ text }) => text));
  }

  for (const text of texts) {
    if (batch.length && (batch.length === 50 || Buffer.byteLength(payload([...batch, text])) > 120_000)) {
      await send();
      batch = [];
    }
    batch.push(text);
  }
  if (batch.length) await send();
  return result;
}
