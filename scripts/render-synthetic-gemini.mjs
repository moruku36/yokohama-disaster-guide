// Draws public/data/synthetic-gemini/*.svg as PNG files of the same name, for the Gemini trial.
// Uses a browser that is already installed (see playwright.config.ts) and never goes online.
// Look at the results: without a Japanese font the text would be drawn as empty boxes.
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "@playwright/test";

const folder = path.resolve(import.meta.dirname, "../public/data/synthetic-gemini");
const viewport = { width: 960, height: 640 };

const executablePath = process.env.PW_EXECUTABLE_PATH;
const browser = await chromium.launch(
  executablePath ? { executablePath } : { channel: process.env.PW_CHANNEL ?? "chrome" },
);
try {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1, offline: true });
  const page = await context.newPage();
  for (const name of ["storm-surge-alert", "evacuation-order"]) {
    const svg = await readFile(path.join(folder, `${name}.svg`), "utf8");
    await page.setContent(`<style>body{margin:0}svg{display:block}</style>${svg}`);
    const png = await page.screenshot({ path: path.join(folder, `${name}.png`) });
    console.log(`${createHash("sha256").update(png).digest("hex")}  ${name}.png`);
  }
} finally {
  await browser.close();
}
