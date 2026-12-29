import assert from "node:assert/strict";
import test from "node:test";
import { readDescription, writeDescription } from "../src/lib/projects/description.ts";

const text = "Вступление из двух предложений. Второе.\n\nЕщё абзац.\n\nМир\nОписание мира.\n\nВторой абзац о мире.\n\nЧто внутри?\nПервая строка\nВторая строка";

test("splits the introduction and the sections", () => {
  assert.deepEqual(readDescription(text), {
    intro: "Вступление из двух предложений. Второе.\n\nЕщё абзац.",
    sections: [
      { title: "Мир", text: "Описание мира.\n\nВторой абзац о мире." },
      { title: "Что внутри?", text: "Первая строка\nВторая строка" },
    ],
  });
});

test("keeps the stored text after reading and writing", () => {
  assert.equal(writeDescription(readDescription(text)), text);
  assert.equal(writeDescription(readDescription(text.replaceAll("\n", "\r\n"))), text);
  assert.equal(writeDescription(readDescription("Один абзац без разделов.")), "Один абзац без разделов.");
});

test("does not take sentences and lists for headings", () => {
  for (const value of ["Первое предложение.\nВторое.", "В игре есть:\nмеч\nлук", `${"д".repeat(81)}\nтекст`]) {
    assert.deepEqual(readDescription(value), { intro: value, sections: [] });
  }
  assert.deepEqual(readDescription(null), { intro: "", sections: [] });
});

test("a heading survives saving with extra punctuation", () => {
  const saved = writeDescription({ intro: "", sections: [{ title: " Бой: ", text: "Серп и меч." }] });
  assert.deepEqual(readDescription(saved).sections, [{ title: "Бой", text: "Серп и меч." }]);
});
