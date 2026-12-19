import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER, PHASE_PRODUCTION_BUILD } from "next/constants";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

type ImageEntry = { bytes: number; sha256: string };

// The source media is shipped as normal files. This second, lossless copy is
// build-only insurance against incomplete folder uploads or Git LFS pointers.
// The bundle is not in public/ or imported into the client.
function recoverStoreImages() {
  const manifest: Record<string, ImageEntry> = JSON.parse(readFileSync("assets/image-manifest.json", "utf8"));
  let backup: Record<string, string> | undefined;
  let recovered = 0;
  for (const [path, original] of Object.entries(manifest)) {
    if (!/^(?:public\/(?:images|gallery|products|collections)\/[\w-]+\.(?:webp|svg)|src\/app\/icon\.svg)$/.test(path)) {
      throw new Error(`Invalid store asset path: ${path}`);
    }
    const file = existsSync(path) ? readFileSync(path) : null;
    if (file?.length) {
      const complete = path.endsWith(".webp")
        ? file.length >= 12 && file.toString("ascii", 0, 4) === "RIFF" &&
          file.toString("ascii", 8, 12) === "WEBP" && file.readUInt32LE(4) + 8 === file.length
        : file.includes("<svg") && file.includes("</svg>");
      // Respect complete, deliberately updated store photos.
      if (complete) continue;
    }
    backup ??= JSON.parse(readFileSync("assets/original-images.b64", "utf8")) as Record<string, string>;
    const bytes = Buffer.from(backup[path] ?? "", "base64");
    if (bytes.length !== original.bytes || createHash("sha256").update(bytes).digest("hex") !== original.sha256) {
      throw new Error(`Cannot recover ${path}: the backup does not match the original image.`);
    }
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, bytes);
    recovered++;
  }
  if (recovered) console.info(`RADHA STORE: restored ${recovered} original image files before compilation.`);
}

export default function nextConfig(phase: string): NextConfig {
  if (phase === PHASE_PRODUCTION_BUILD || phase === PHASE_DEVELOPMENT_SERVER) recoverStoreImages();
  return {};
}
