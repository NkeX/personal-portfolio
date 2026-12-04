import { headers } from "next/headers";
import { defaultLocale, isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";

export default async function NotFound() {
  const value = (await headers()).get("x-nkex-page-locale") ?? undefined;
  const labels = await getDictionary(isLocale(value) ? value : defaultLocale);
  return <main className="content-container py-16"><h1 className="text-2xl font-semibold">{labels.notFound}</h1></main>;
}
