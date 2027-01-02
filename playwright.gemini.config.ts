import { defineConfig } from "@playwright/test";
import base from "./playwright.config.ts";

const port = Number(process.env.E2E_GEMINI_PORT ?? 3211);

/** Made up for these tests. The server starts with them even if real settings exist in the shell. */
export const TEST_ENV = {
  YDG_GEMINI_ENABLED: "true",
  AI_GATEWAY_API_KEY: "e2e-dummy-key-not-real",
  YDG_GEMINI_ACCESS_CODE: "e2e-dummy-access-code",
  /** No evidence for the real route, which therefore refuses even the right access code. */
  YDG_GEMINI_BUDGET_FILE: "",
};

/**
 * The Gemini panel, which exists only on a server set up for it. Needs `npm run build` and
 * `npm run gemini:images` first. The tests answer for the app's own API, so nothing goes online.
 */
export default defineConfig({
  ...base,
  testDir: "tests/e2e-gemini",
  use: { ...base.use, baseURL: `http://127.0.0.1:${port}` },
  projects: [{ name: "gemini", use: { viewport: { width: 1280, height: 900 } } }],
  webServer: {
    command: `npm run start -- --port ${port}`,
    url: `http://127.0.0.1:${port}`,
    env: TEST_ENV,
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
