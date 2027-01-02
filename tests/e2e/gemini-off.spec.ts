import { LOCALES, MESSAGES } from "../../src/i18n/messages.ts";
import { expect, modeLink, openGuide, setLanguage, test } from "./support.ts";

test("without server settings there is only the mock, in every language", async ({ page }) => {
  await openGuide(page);
  await page.getByRole("button", { name: MESSAGES.ja.viewRead, exact: true }).click();
  for (const locale of LOCALES) {
    await setLanguage(page, locale);
    await expect(page.getByTestId("read").getByText(MESSAGES[locale].mockBadge)).toBeVisible();
    await expect(page.getByTestId("gemini-trial")).toHaveCount(0);
    await expect(page.locator('input[type="password"]')).toHaveCount(0);
    await expect(modeLink(page, "gemini")).toHaveCount(0);
  }
  await modeLink(page, "drill").click();
  await expect(page.getByTestId("drill")).toBeVisible();
  await expect(modeLink(page, "gemini")).toHaveCount(0);
});

test("without server settings the Gemini route answers 404", async ({ request }) => {
  const data = { fixtureId: "storm-surge-alert", locale: "ja" };
  const response = await request.post("/api/notices/gemini", { data });
  expect(response.status()).toBe(404);
  expect((await response.json()).error.code).toBe("NOT_CONFIGURED");
  expect((await request.get("/api/notices/gemini")).status()).toBe(405);
});
