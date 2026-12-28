"use client";

import { useParams } from "next/navigation";
import { defaultLocale, isLocale } from "@/i18n/config";

export function NotFoundMessage({ messages }: { messages: Record<string, string> }) {
  const { lang } = useParams<{ lang?: string }>();
  return (
    <main className="content-container py-16">
      <h1 className="text-2xl font-semibold">{messages[isLocale(lang) ? lang : defaultLocale]}</h1>
    </main>
  );
}
