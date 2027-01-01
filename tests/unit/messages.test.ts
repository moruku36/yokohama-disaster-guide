import assert from "node:assert/strict";
import { test } from "node:test";
import { LOCALES, MESSAGES, format, wardLabel } from "../../src/i18n/messages.ts";
import type { MessageKey } from "../../src/i18n/messages.ts";

const keys = Object.keys(MESSAGES.ja) as MessageKey[];
const placeholders = (text: string) => [...text.matchAll(/\{\w+\}/g)].map(String).sort();

test("every language has every message with the same placeholders", () => {
  for (const locale of LOCALES) {
    assert.deepEqual(Object.keys(MESSAGES[locale]).sort(), [...keys].sort());
    for (const key of keys) {
      assert.notEqual(MESSAGES[locale][key].trim(), "", `${locale}.${key}`);
      assert.deepEqual(
        placeholders(MESSAGES[locale][key]),
        placeholders(MESSAGES.ja[key]),
        `${locale}.${key}`,
      );
    }
  }
});

test("no message claims safety, gives an evacuation order, or reports a live status", () => {
  const forbidden =
    /安全です|安全な場所|危険はありません|避難不要|避難してください|逃げてください|開設中|開設しています|\bsafe\b|no risk|evacuate (now|to)|currently open|is open now\./i;
  for (const locale of LOCALES) {
    for (const key of keys) {
      assert.doesNotMatch(MESSAGES[locale][key], forbidden, `${locale}.${key}`);
    }
  }
});

test("a point without a polygon is never described as dry", () => {
  const disclaimers = {
    ja: /浸水しないという意味ではありません/,
    "ja-easy": /ない という 意味(（いみ）)?では ありません/,
    en: /does not mean .* will stay dry/,
  };
  for (const locale of LOCALES) {
    assert.match(MESSAGES[locale].detail_coverage_unknown, disclaimers[locale]);
    assert.match(MESSAGES[locale].legendNoColor, disclaimers[locale]);
    assert.match(MESSAGES[locale].topologyWarning, disclaimers[locale]);
    assert.match(MESSAGES[locale].detail_quarantined, disclaimers[locale]);
  }
});

test("format fills known placeholders and ward names follow the language", () => {
  assert.equal(format("{margin}m / {other}", { margin: 30 }), "30m / {other}");
  assert.equal(wardLabel("ja", "14103", "西区"), "西区");
  assert.equal(wardLabel("en", "14103", "西区"), "Nishi Ward");
  assert.equal(wardLabel("en", "99999", "架空区"), "架空区");
});
