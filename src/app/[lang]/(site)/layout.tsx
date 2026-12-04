import type { ReactNode } from "react";
import { Header } from "@/components/layout/header";
import { NetworkBackground } from "@/components/site/network-background";
import { PageviewTracker } from "@/components/site/pageview-tracker";
import { getDictionary, pageLanguage } from "@/i18n/dictionary";
import { ErrorLabelsProvider } from "@/i18n/error-labels";

export default async function SiteLayout({ children, params }: {
  children: ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const lang = await pageLanguage(params);
  const { nav, works, about, navigation, homeLink, analyticsNotice, loadError, retry } = await getDictionary(lang);
  return (
    <div data-public-site>
      <Header lang={lang} labels={{ nav, works, about, navigation, homeLink }} />
      <NetworkBackground />
      <PageviewTracker />
      <div data-public-content>
        <ErrorLabelsProvider labels={{ about, loadError, retry }}>{children}</ErrorLabelsProvider>
        <p data-analytics-notice>{analyticsNotice}</p>
      </div>
    </div>
  );
}
