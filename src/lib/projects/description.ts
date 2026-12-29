export type DescriptionSection = { title: string; text: string };
export type Description = { intro: string; sections: DescriptionSection[] };

export const maxSectionTitle = 80;

const isHeading = (line: string) => line.length <= maxSectionTitle && !/[.,;:…]$/.test(line);

/**
 * A description is stored as plain text. A short line directly above a paragraph starts a section,
 * everything before the first section is the introduction.
 */
export function readDescription(value: string | null): Description {
  const intro: string[] = [];
  const sections: DescriptionSection[] = [];

  for (const block of (value ?? "").replace(/\r\n?/g, "\n").trim().split(/\n(?:[ \t]*\n)+/)) {
    const [first, ...rest] = block.split("\n");
    const section = sections.at(-1);
    if (rest.length && isHeading(first.trim())) sections.push({ title: first.trim(), text: rest.join("\n") });
    else if (section) section.text += `\n\n${block}`;
    else if (block) intro.push(block);
  }
  return { intro: intro.join("\n\n"), sections };
}

export function writeDescription({ intro, sections }: Description) {
  const blocks = sections.map(({ title, text }) => `${title.trim().replace(/[.,;:…\s]+$/, "")}\n${text.trim()}`);
  return [intro.trim(), ...blocks].filter(Boolean).join("\n\n");
}
