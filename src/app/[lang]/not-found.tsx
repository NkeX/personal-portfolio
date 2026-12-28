import { NotFoundMessage } from "@/components/site/not-found-message";
import { locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";

export default async function NotFound() {
  const entries = await Promise.all(locales.map(async (lang) => [lang, (await getDictionary(lang)).notFound] as const));
  return <NotFoundMessage messages={Object.fromEntries(entries)} />;
}
