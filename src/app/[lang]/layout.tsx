import type { ReactNode } from "react";
import { locales } from "@/i18n/config";
import { pageLanguage } from "@/i18n/dictionary";
import { fontVariables } from "../fonts";
import "../globals.css";

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default async function LocaleLayout({ children, params }: {
  children: ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const lang = await pageLanguage(params);
  return <html lang={lang} className={fontVariables}><body>{children}</body></html>;
}
