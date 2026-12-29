/** Keeps one- and two-letter words on the same line as the next word. */
export function bindShortWords(text: string) {
  return text.replace(/(?<=^|[\s(«])(\p{L}{1,2})[ \t]+/gu, "$1\u00a0");
}
