/**
 * The short name for large type: "Moments — personal invitations" is "Moments",
 * "Hunter’s Mark: Black Pack" is "Black Pack". The case page shows the full title.
 */
export function projectName(title: string) {
  const [name] = title.split(/\s+[—–]\s+/);
  const part = name.split(/\s+·\s+|:\s+/).at(-1) ?? name;
  return part.replace(/\s*\([^)]*\)$/, "").trim() || title;
}
