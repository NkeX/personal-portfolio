import type { ReactNode } from "react";
import { Header } from "@/components/layout/header";
import { getDictionary, pageLanguage } from "@/i18n/dictionary";
import { ErrorLabelsProvider } from "@/i18n/error-labels";

export default async function SiteLayout({ children, params }: {
  children: ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const lang = await pageLanguage(params);
  const { nav, works, about, navigation, homeLink, ndaNotice, analyticsNotice, loadError, retry } = await getDictionary(lang);
  return (
    <div data-public-site>
      <Header lang={lang} labels={{ nav, works, about, navigation, homeLink }} />
      <div data-public-content>
        <ErrorLabelsProvider labels={{ about, loadError, retry }}>{children}</ErrorLabelsProvider>
      </div>
      <footer data-public-footer>
        <p data-nda-notice>{ndaNotice}</p>
        <p>{analyticsNotice}</p>
      </footer>
    </div>
  );
}
