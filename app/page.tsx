import { GuideApp } from "../src/components/GuideApp.tsx";
import { toClientRelease } from "../src/domain/release.ts";
import { localeSchema } from "../src/domain/schema.ts";
import { isGeminiTrialReady } from "../src/server/gemini-trial.ts";
import { getRelease } from "../src/server/release.ts";

// Checked per request, so a build made with good data cannot hide files damaged later.
export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ lang?: string | string[] }> };

export default async function Page({ searchParams }: Props) {
  const [{ lang }, release, hasGeminiTrial] = await Promise.all([
    searchParams,
    getRelease(),
    isGeminiTrialReady(),
  ]);
  return (
    <GuideApp
      release={release && toClientRelease(release)}
      hasGeminiTrial={hasGeminiTrial}
      // Only an explicit link such as /?lang=en changes the first language.
      initialLocale={localeSchema.catch("ja").parse(lang)}
    />
  );
}
