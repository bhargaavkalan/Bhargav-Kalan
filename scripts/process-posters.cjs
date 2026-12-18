#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const ROOT = process.cwd();
const SRC_DIR = process.argv[2] || "C:\\Users\\Admin\\Downloads\\POSTER";
const OUT_DIR = path.join(ROOT, "public", "posters");
const THUMB_DIR = path.join(OUT_DIR, "thumbs");
const DATA_FILE = path.join(ROOT, "src", "data", "posters.ts");

const FFMPEG = "ffmpeg";
const MAX_LONG_SIDE = 1200;
const THUMB_WIDTH = 400;

function cleanName(name) {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .replace(/-{2,}/g, "-") || "poster"
  );
}

function titleFromName(name) {
  return name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim();
}

function probe(file) {
  const res = spawnSync(FFMPEG, ["-hide_banner", "-i", file, "-vframes", "1", "-f", "null", "-"], {
    encoding: "utf8",
    stdio: ["pipe", "pipe", "pipe"],
  });
  const stderr = res.stderr || "";
  const m = stderr.match(/Stream #0:\d+.*?Video:.*?\b(\d{2,5})x(\d{2,5})\b/s);
  if (!m) return null;
  return { width: parseInt(m[1], 10), height: parseInt(m[2], 10) };
}

function runFfmpeg(args) {
  const res = spawnSync(FFMPEG, ["-y", "-hide_banner", "-loglevel", "error", ...args], {
    encoding: "utf8",
    stdio: ["pipe", "pipe", "pipe"],
  });
  if (res.status !== 0) {
    throw new Error(`ffmpeg failed: ${res.stderr || res.status}`);
  }
}

function main() {
  if (!fs.existsSync(SRC_DIR)) {
    throw new Error(`Source folder not found: ${SRC_DIR}`);
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.mkdirSync(THUMB_DIR, { recursive: true });

  const files = fs
    .readdirSync(SRC_DIR)
    .filter((f) => /\.(png|jpe?g|webp)$/i.test(f))
    .sort((a, b) => a.localeCompare(b));

  const items = [];
  for (const file of files) {
    const srcPath = path.join(SRC_DIR, file);
    const base = path.basename(file, path.extname(file));
    const slug = cleanName(base);
    const outPath = path.join(OUT_DIR, `${slug}.webp`);
    const thumbPath = path.join(THUMB_DIR, `${slug}.webp`);

    // Full-size optimized webp (max 1200px on the long side, quality 80)
    runFfmpeg([
      "-i",
      srcPath,
      "-vf",
      `scale='if(gt(iw,ih),min(${MAX_LONG_SIDE},iw),-2)':'if(gt(iw,ih),-2,min(${MAX_LONG_SIDE},ih))'`,
      "-c:v",
      "libwebp",
      "-q:v",
      "80",
      outPath,
    ]);

    // Thumbnail (~400px wide)
    runFfmpeg([
      "-i",
      srcPath,
      "-vf",
      `scale=${THUMB_WIDTH}:-2`,
      "-c:v",
      "libwebp",
      "-q:v",
      "78",
      thumbPath,
    ]);

    const dims = probe(outPath) || { width: 960, height: 1200 };
    const ratio = Number((dims.width / dims.height).toFixed(4));

    items.push({
      id: `poster-${slug}`,
      title: titleFromName(file),
      src: `/posters/${slug}.webp`,
      thumb: `/posters/thumbs/${slug}.webp`,
      w: dims.width,
      h: dims.height,
      ratio,
    });
  }

  const ts =
    `export type PosterItem = {\n` +
    `  id: string;\n` +
    `  title: string;\n` +
    `  src: string;\n` +
    `  thumb: string;\n` +
    `  w: number;\n` +
    `  h: number;\n` +
    `  ratio: number;\n` +
    `};\n\n` +
    `export const POSTERS: PosterItem[] = ${JSON.stringify(items, null, 2)};\n`;

  fs.writeFileSync(DATA_FILE, ts, "utf8");
  console.log(`Processed ${items.length} posters into ${OUT_DIR}`);
}

main();
