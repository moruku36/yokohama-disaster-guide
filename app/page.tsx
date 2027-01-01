import { GuideApp } from "../src/components/GuideApp.tsx";
import { toClientRelease } from "../src/domain/release.ts";
import { getRelease } from "../src/server/release.ts";

// Checked per request, so a build made with good data cannot hide files damaged later.
export const dynamic = "force-dynamic";

export default async function Page() {
  const release = await getRelease();
  return <GuideApp release={release && toClientRelease(release)} />;
}
