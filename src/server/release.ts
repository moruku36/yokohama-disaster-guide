import "server-only";
import type { Release } from "../domain/release.ts";
import { loadRelease } from "./load-release.ts";

let verified: Promise<Release> | null = null;

/**
 * The verified release, or null when it cannot be trusted. Success is kept for the life of the
 * process; failure is not, so replacing the files is enough to recover. The reason is not logged
 * here: run `npm run test:data` to see it.
 */
export async function getRelease(): Promise<Release | null> {
  const attempt = (verified ??= loadRelease(/* turbopackIgnore: true */ process.cwd()));
  try {
    return await attempt;
  } catch {
    if (verified === attempt) verified = null;
    return null;
  }
}
