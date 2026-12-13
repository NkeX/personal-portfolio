import assert from "node:assert/strict";
import test from "node:test";
import { negotiateLocale } from "../src/i18n/negotiate.ts";

test("selects the browser language using quality weights and base codes", () => {
  for (const [header, expected] of [
    ["ru-RU,ru;q=0.9,en;q=0.8", "ru"], ["de-DE,de;q=0.9", "en"], [null, "en"],
    ["en;q=0.5,ru;q=0.9", "ru"], ["en-GB,ru;q=0.7", "en"], ["RU-ru;q=1.000", "ru"],
    ["ru;q=0,en;q=0.2", "en"], ["ru;q=NaN,en;q=0.2", "en"], ["ru;q=1.5,en;q=0.2", "en"],
    ["ru;q=0.7,en;q=0.7", "ru"], ["*", "en"], ["", "en"],
  ]) assert.equal(negotiateLocale(undefined, header), expected, String(header));
});

test("uses a supported preference cookie first and ignores invalid cookies", () => {
  assert.equal(negotiateLocale("ru", "en"), "ru");
  assert.equal(negotiateLocale("en", "ru"), "en");
  assert.equal(negotiateLocale("de", "ru"), "ru");
});
