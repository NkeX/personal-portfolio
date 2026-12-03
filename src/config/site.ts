export const siteName = "NkeX";

export type SocialPlatform = "discord" | "telegram" | "github" | "instagram";

export type SocialProfile = Readonly<{
  platform: SocialPlatform;
  label: string;
  href: string | null;
}>;

export const socialProfiles: readonly SocialProfile[] = [
  { platform: "discord", label: "Discord", href: null },
  { platform: "telegram", label: "Telegram", href: null },
  { platform: "github", label: "GitHub", href: null },
  { platform: "instagram", label: "Instagram", href: null },
];
