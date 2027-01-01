import { readFileSync } from "node:fs";
import path from "node:path";
import { test as base, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { manifestSchema } from "../../src/domain/release.ts";

const manifestFile = path.resolve(import.meta.dirname, "../../data/manifest/release.json");
export const manifest = manifestSchema.parse(JSON.parse(readFileSync(manifestFile, "utf8")));

/** Every test fails if the page contacts another host or runs into a script error. */
export const test = base.extend<{ cleanPage: void }>({
  cleanPage: [
    async ({ page, baseURL }, use) => {
      const external: string[] = [];
      const errors: string[] = [];
      page.on("request", (request) => {
        const url = new URL(request.url());
        const isLocal = ["blob:", "data:"].includes(url.protocol) || url.origin === baseURL;
        if (!isLocal) external.push(request.url());
      });
      page.on("pageerror", (error) => errors.push(error.message));
      await use();
      expect(external).toEqual([]);
      expect(errors).toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

export async function openGuide(page: Page): Promise<void> {
  await page.goto("/");
  await expect(page.locator('[data-interactive="true"]')).toBeVisible();
}

export async function expectMapStatus(page: Page, status: string): Promise<void> {
  await expect(page.locator("[data-map-status]")).toHaveAttribute("data-map-status", status, {
    timeout: 30_000,
  });
}

export function floodCard(page: Page) {
  return page.locator('article[data-hazard="flood"]');
}
