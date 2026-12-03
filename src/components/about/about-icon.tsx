const paths = {
  user: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
  code: "m8 6-5 6 5 6m8-12 5 6-5 6m-2-14-4 16",
  layers: "m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5m-18 4 9 5 9-5",
  database: "M20 6c0 2-3.6 3.5-8 3.5S4 8 4 6s3.6-3.5 8-3.5S20 4 20 6ZM4 6v12c0 2 3.6 3.5 8 3.5s8-1.5 8-3.5V6M4 12c0 2 3.6 3.5 8 3.5s8-1.5 8-3.5",
  terminal: "M4 4h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm3 5 3 3-3 3m6 0h4",
  monitor: "M3 4h18v13H3zm9 13v4m-5 0h10",
  briefcase: "M3 7h18v14H3zm5 0V4h8v3M3 13a24 24 0 0 0 18 0m-9 0v3",
  calendar: "M3 6h18v15H3zM7 3v6m10-6v6M3 11h18",
  globe: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM3 12h18m-9-9c2.4 2.4 3.5 5.4 3.5 9s-1.1 6.6-3.5 9c-2.4-2.4-3.5-5.4-3.5-9s1.1-6.6 3.5-9Z",
  achievements: "M4 8h16v13H4zM8 8V5h8v3M8 13h8m-8 4h5",
  technology: "M12 3 4 7.5v9l8 4.5 8-4.5v-9L12 3Zm0 9 8-4.5M12 12 4 7.5m8 4.5v9",
  typescript: "M2 5h20v14H2zM5 9h6m-3 0v6m11-6h-3a1.5 1.5 0 0 0 0 3h1a1.5 1.5 0 0 1 0 3h-3",
  javascript: "M2 5h20v14H2zM10 9v4a2 2 0 0 1-4 0m13-4h-3a1.5 1.5 0 0 0 0 3h1a1.5 1.5 0 0 1 0 3h-3",
  python: "M11 4H8a3 3 0 0 0-3 3v3h7a2 2 0 0 1 2 2v3h4a3 3 0 0 0 3-3V9h-5V7a3 3 0 0 0-3-3h-2Zm2 16h3a3 3 0 0 0 3-3v-2M5 10H3v4a3 3 0 0 0 3 3h2v1a2 2 0 0 0 2 2h3",
  git: "m12 3 9 9-9 9-9-9 9-9Zm-2 2 5 5m-5-5v10",
} as const;

export type AboutIconKey = keyof typeof paths;
export const aboutIconKeys = Object.keys(paths) as [AboutIconKey, ...AboutIconKey[]];

export function AboutIcon({ name, className }: { name: AboutIconKey; className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={paths[name]} />
    </svg>
  );
}

export function SkillIcon({ name }: { name: string | null }) {
  const icon = name && Object.hasOwn(paths, name) ? name as AboutIconKey : "technology";
  return <AboutIcon name={icon} />;
}
