/**
 * The short name for large type: "Moments — personal invitations" is "Moments",
 * "Hunter’s Mark: Black Pack" is "Black Pack". The full title stays in the page metadata.
 */
export function projectName(title: string) {
  const [name] = title.split(/\s+[—–]\s+/);
  const part = name.split(/\s+·\s+|:\s+/).at(-1) ?? name;
  return part.replace(/\s*\([^)]*\)$/, "").trim() || title;
}

/** Two lines for the case page and a size that keeps the longer one inside its column. */
export function posterTitle(name: string) {
  const lines = name.match(/^((?:\S{1,3}\s+)*\S+)\s+(.+)$/)?.slice(1) ?? [name];
  const longest = Math.max(...lines.map((line) =>
    line.length > 12 ? Math.max(11, ...line.split(/\s+/).map((word) => word.length)) : line.length));
  return {
    lines,
    scale: longest <= 8 ? 1 : longest <= 10 ? 0.86 : Math.min(0.79, 8.7 / longest),
    // On a phone the title of a website stays on one line.
    lineScale: Math.min(1, 16 / name.length),
  };
}
