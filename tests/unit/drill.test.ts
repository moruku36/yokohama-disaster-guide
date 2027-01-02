import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { test } from "node:test";
import { geminiFixtureIdSchema } from "../../src/domain/gemini-notice.ts";
import { LOCALES, MESSAGES } from "../../src/i18n/messages.ts";
import { DRILL, DRILL_TOPICS } from "../../src/notices/drill.ts";
import {
  GEMINI_ANSWERS,
  GEMINI_IMAGE_SIZE,
  geminiImageUrl,
} from "../../src/notices/gemini-fixtures.ts";

/** Approximate width in ems: full-width characters are 1, digits and spaces are narrower. */
const ems = (text: string) =>
  [...text].reduce((sum, char) => sum + (char === " " ? 0.35 : /[!-~]/.test(char) ? 0.65 : 1), 0);

test("every box of the drill surrounds the printed words of its own drawing", async () => {
  const root = path.resolve(import.meta.dirname, "../../public");
  for (const fixtureId of geminiFixtureIdSchema.options) {
    const svg = await readFile(
      path.join(root, geminiImageUrl(fixtureId).replace(/png$/, "svg")),
      "utf8",
    );
    const lines = [
      ...svg.matchAll(/<text x="(\d+)" y="(\d+)" font-size="(\d+)"[^>]*>([^<]+)<\/text>/g),
    ].map(([, x, y, size, text]) => ({ x: Number(x), y: Number(y), size: Number(size), text: text! }));

    for (const topic of DRILL_TOPICS) {
      const label = `${fixtureId} ${topic}`;
      const { printed, box } = DRILL[fixtureId][topic];
      if (box === null) {
        assert.equal(printed, null, label);
        continue;
      }
      assert.ok(box.x >= 0 && box.x + box.width <= GEMINI_IMAGE_SIZE.width, label);
      assert.ok(box.y >= 0 && box.y + box.height <= GEMINI_IMAGE_SIZE.height, label);
      if (printed === null) continue;

      const line = lines.find(({ text }) => text.includes(printed));
      assert.ok(line, label);
      const start = line.x + ems(line.text.slice(0, line.text.indexOf(printed))) * line.size;
      assert.ok(box.x <= start, `${label} left`);
      assert.ok(box.x + box.width >= start + ems(printed) * line.size, `${label} right`);
      assert.ok(box.y <= line.y - line.size * 0.85, `${label} top`);
      assert.ok(box.y + box.height >= line.y + line.size * 0.12, `${label} bottom`);
    }
  }
});

test("the drill agrees with the prepared answers and guesses neither a time nor a cause", () => {
  for (const fixtureId of geminiFixtureIdSchema.options) {
    const answer = GEMINI_ANSWERS[fixtureId];
    const { issuer, level, kind, area, time } = DRILL[fixtureId];
    assert.equal(level.answer(MESSAGES.en), `Level ${answer.level}`);
    assert.equal(issuer.printed, answer.issuerName);
    assert.equal(area.printed, answer.areaText);
    assert.equal(time.printed, answer.time);
    assert.ok(answer.headline!.startsWith(level.printed!));
    assert.ok(answer.headline!.endsWith(kind.printed!));
  }
  const cropped = DRILL["storm-surge-alert"].time;
  assert.equal(cropped.printed, null);
  const cause = DRILL["evacuation-order"].hazard;
  assert.deepEqual([cause.printed, cause.box], [null, null]);
  for (const locale of LOCALES) {
    const t = MESSAGES[locale];
    for (const { answer } of [cropped, cause]) {
      assert.ok(answer(t).startsWith(`${t.drillUnknown}: `), locale);
      assert.doesNotMatch(answer(t), /\d/, locale);
    }
  }
  // The box for the cut-off time ends where the image ends.
  assert.equal(cropped.box!.x + cropped.box!.width, GEMINI_IMAGE_SIZE.width);
});

test("every answer of the drill is in the chosen language, without null or English", () => {
  for (const fixtureId of geminiFixtureIdSchema.options) {
    for (const topic of DRILL_TOPICS) {
      const { answer } = DRILL[fixtureId][topic];
      const english = answer(MESSAGES.en);
      for (const locale of LOCALES) {
        const text = answer(MESSAGES[locale]);
        const label = `${locale} ${fixtureId} ${topic}`;
        assert.notEqual(text.trim(), "", label);
        assert.doesNotMatch(text, /null|undefined/i, label);
        // A clock time is written the same way in every language.
        if (locale !== "en" && english !== "10:15") assert.notEqual(text, english, label);
      }
    }
  }
});
