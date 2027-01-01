// Copies MapLibre's worker module (and the sibling modules it imports) from node_modules to
// public/vendor/maplibre, so the worker is served from this origin. When the installed version
// embeds its worker in the main bundle, there is nothing to copy and MapLibre's default is used.
import { copyFile, mkdir, readFile, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const source = path.join(root, "node_modules", "maplibre-gl", "dist");
const target = path.join(root, "public", "vendor", "maplibre");
const entry = "maplibre-gl-worker.mjs";

if (!existsSync(source)) {
  console.error("maplibre-gl is not installed. Run npm install first.");
  process.exit(1);
}

await rm(target, { recursive: true, force: true });

if (!existsSync(path.join(source, entry))) {
  console.log("MapLibre worker: no separate module found, using the library default.");
} else {
  await mkdir(target, { recursive: true });
  const pending = [entry];
  const copied = new Set();
  while (pending.length > 0) {
    const name = pending.pop();
    if (copied.has(name)) continue;
    copied.add(name);
    await copyFile(path.join(source, name), path.join(target, name));
    const code = await readFile(path.join(source, name), "utf8");
    for (const match of code.matchAll(/["']\.\/([\w.-]+\.m?js)["']/g)) {
      if (existsSync(path.join(source, match[1]))) pending.push(match[1]);
    }
  }
  console.log(`MapLibre worker: copied ${[...copied].join(", ")}`);
}
