import Link from "next/link";
import type { ComponentProps } from "react";
import { localePath, type Locale } from "./config";

type Props = Omit<ComponentProps<typeof Link>, "href"> & {
  lang: Locale;
  path?: string;
  query?: Record<string, string>;
};

export function LocaleLink({ lang, path, query, ...props }: Props) {
  const pathname = localePath(lang, path);
  return <Link {...props} href={query ? { pathname, query } : pathname} />;
}
