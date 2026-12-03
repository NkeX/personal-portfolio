const cyrillic = Object.fromEntries([...("абвгдеёжзийклмнопрстуфхцчшщъыьэюя")].map((letter, index) => [
  letter, "a b v g d e yo zh z i y k l m n o p r s t u f kh ts ch sh shch  y  e yu ya".split(" ")[index],
]));

export function makeSlug(value: string) {
  return value.toLowerCase().replace(/[а-яё]/g, (letter) => cyrillic[letter])
    .normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 120).replace(/-$/, "");
}
