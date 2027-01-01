import { existsSync } from "node:fs";
import path from "node:path";
import type { NextConfig } from "next";

const isDevelopment = process.env.NODE_ENV === "development";

// Created by scripts/sync-maplibre-worker.mjs when MapLibre ships its worker as a separate file.
const workerPath = "/vendor/maplibre/maplibre-gl-worker.mjs";
const hasWorkerFile = existsSync(path.join(process.cwd(), "public", workerPath));

// connect-src 'self' makes the "no external requests" rule enforceable by the browser.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDevelopment ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  `connect-src 'self'${isDevelopment ? " ws:" : ""}`,
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

// Read at run time through paths the build cannot trace, so a deployment would leave them out.
const releaseFiles = [
  "./data/manifest/release.json",
  "./data/lookup/flood-lookup.json",
  "./public/data/flood-render.geojson",
  "./public/data/admin-render.geojson",
];
/** Made by `npm run gemini:images`. Without them the Gemini trial stays off. */
const geminiImages = ["./public/data/synthetic-gemini/*.png"];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  outputFileTracingIncludes: {
    "/": [...releaseFiles, ...geminiImages],
    "/api/hazards": releaseFiles,
    "/api/explanations/mock": releaseFiles,
    "/api/notices/gemini": geminiImages,
  },
  env: {
    NEXT_PUBLIC_MAPLIBRE_WORKER_URL: hasWorkerFile ? workerPath : "",
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: contentSecurityPolicy },
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Permissions-Policy", value: "geolocation=(), camera=(), microphone=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
