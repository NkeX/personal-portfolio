export const siteName = "NkeX";

export type SocialPlatform = "discord" | "telegram" | "github" | "instagram";

type SocialProfile = Readonly<{
  platform: SocialPlatform;
  label: string;
  href: `https://${string}` | null;
}>;

export const socialProfiles: readonly SocialProfile[] = [
  { platform: "discord", label: "Discord", href: null },
  { platform: "telegram", label: "Telegram", href: null },
  { platform: "github", label: "GitHub", href: null },
  { platform: "instagram", label: "Instagram", href: null },
];
