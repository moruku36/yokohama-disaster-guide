import "server-only";
import { geminiFixtureIdSchema } from "../domain/gemini-notice.ts";
import { checkBudget, readBudgetSettings } from "./budget-guard.ts";
import { readGeminiConfig } from "./gemini-config.ts";
import type { GeminiDeps } from "./handle-notice-gemini.ts";
import { loadSyntheticImage } from "./synthetic-image.ts";

export function geminiDeps(): GeminiDeps {
  return {
    config: readGeminiConfig(process.env),
    loadImage: (fixtureId) =>
      loadSyntheticImage(/* turbopackIgnore: true */ process.cwd(), fixtureId),
    checkBudget: (apiKey) => checkBudget({ settings: readBudgetSettings(process.env), apiKey }),
    fetchImpl: (url, init) => fetch(url, init),
  };
}

/** Whether to show the panel. Only this yes or no reaches the browser. Nothing is sent out. */
export async function isGeminiTrialReady(): Promise<boolean> {
  const { config, loadImage } = geminiDeps();
  if (!config) return false;
  try {
    await Promise.all(geminiFixtureIdSchema.options.map(loadImage));
    return true;
  } catch {
    return false;
  }
}
