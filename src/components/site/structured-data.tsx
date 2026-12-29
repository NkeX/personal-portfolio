export function StructuredData({ json }: { json: string | null }) {
  return json && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
