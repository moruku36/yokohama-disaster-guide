import { readFile } from "node:fs/promises";
import path from "node:path";
import type { GeminiFixtureId } from "../domain/gemini-notice.ts";
import { GEMINI_IMAGE_SIZE, geminiImageUrl } from "../notices/gemini-fixtures.ts";

export const MAX_IMAGE_BYTES = 1_000_000;

const PNG_START = Buffer.from("89504e470d0a1a0a0000000d49484452", "hex");
const PNG_END = Buffer.from("0000000049454e44ae426082", "hex");

/** A complete PNG of the agreed size. Catches a missing render, a wrong scale, and a cut-off file. */
export function isSyntheticPng(bytes: Uint8Array): boolean {
  const png = Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return (
    png.length > PNG_START.length + 8 + PNG_END.length &&
    png.length <= MAX_IMAGE_BYTES &&
    png.subarray(0, PNG_START.length).equals(PNG_START) &&
    png.readUInt32BE(16) === GEMINI_IMAGE_SIZE.width &&
    png.readUInt32BE(20) === GEMINI_IMAGE_SIZE.height &&
    png.subarray(-PNG_END.length).equals(PNG_END)
  );
}

/** `fixtureId` is one of two fixed names, so no path can come from a request. */
export async function loadSyntheticImage(
  root: string,
  fixtureId: GeminiFixtureId,
): Promise<Uint8Array> {
  const file = path.join(/* turbopackIgnore: true */ root, "public", geminiImageUrl(fixtureId));
  const bytes = await readFile(file);
  if (!isSyntheticPng(bytes)) throw new Error(`unusable image for ${fixtureId}`);
  return bytes;
}
