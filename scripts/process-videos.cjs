#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");
const { execSync, spawnSync } = require("child_process");

const ROOT = process.cwd();
const SOURCES = [
  { name: "ai", src: path.join(ROOT, "1.AI VIDEO"), out: path.join(ROOT, "public", "videos", "ai") },
  { name: "normal", src: path.join(ROOT, "2.NORMAL VIDEO"), out: path.join(ROOT, "public", "videos", "normal") },
];

const FFMPEG = "ffmpeg";
const MAX_SHORT_SIDE = 720;
const POSTER_HEIGHT = 480;

function cleanName(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-") || "video";
}

function probe(file) {
  // ffprobe missing; use ffmpeg decoding just 1 frame to read stream info quickly
  const res = spawnSync(FFMPEG, ["-hide_banner", "-i", file, "-vframes", "1", "-f", "null", "-"], {
    encoding: "utf8", stdio: ["pipe", "pipe", "pipe"]
  });
  const stderr = res.stderr || "";
  // Stream #0:0: Video: hevc ..., 1080x1920 [SAR 1:1 DAR 9:16], ...
  const m = stderr.match(/Stream #0:\d+.*?Video:.*?\b(\d{2,5})x(\d{2,5})\b/s);
  if (!m) return null;
  return { width: parseInt(m[1], 10), height: parseInt(m[2], 10) };
}

function even(n) {
  return n % 2 === 0 ? n : n - 1;
}

function scaleFilter(w, h) {
  // Cap the SHORT side at MAX_SHORT_SIDE (720p), keep ratio, even dims
  const short = Math.min(w, h);
  const factor = short > MAX_SHORT_SIDE ? MAX_SHORT_SIDE / short : 1;
  let nw = Math.round(w * factor);
  let nh = Math.round(h * factor);
  nw = even(nw); nh = even(nh);
  return { w: nw, h: nh, filter: `scale=${nw}:${nh}` };
}

function main() {
  const allVideos = [];

  for (const src of SOURCES) {
    if (!fs.existsSync(src.src)) {
      console.warn(`Skipping missing source folder: ${src.src}`);
      continue;
    }
    fs.mkdirSync(src.out, { recursive: true });

    const files = fs.readdirSync(src.src)
      .filter(f => /\.(mp4|mov|mkv|avi|m4v|webm)$/i.test(f))
      .sort();

    for (const file of files) {
      const inPath = path.join(src.src, file);
      const dims = probe(inPath);
      if (!dims) {
        console.warn(`Could not read ${inPath}, skipping`);
        continue;
      }
      const { w, h, filter } = scaleFilter(dims.width, dims.height);
      const base = cleanName(path.basename(file, path.extname(file)));
      const outVideo = path.join(src.out, `${base}.mp4`);
      const outPoster = path.join(src.out, `${base}.jpg`);

      // Compress video only if missing (fast re-runs): H.264 + AAC, faststart, short side capped
      if (!fs.existsSync(outVideo)) {
        const vcmd = `"${FFMPEG}" -hide_banner -loglevel error -y -i "${inPath}" -c:v libx264 -preset medium -crf 23 -vf "${filter}" -c:a aac -b:a 96k -movflags +faststart -pix_fmt yuv420p -shortest "${outVideo}"`;
        execSync(vcmd, { stdio: ["pipe", "pipe", "pipe"] });
      }

      // Poster: same ratio as source, short side capped at 480 for small size (only if missing)
      if (!fs.existsSync(outPoster)) {
        const pShort = Math.min(dims.width, dims.height);
        const pFactor = pShort > 480 ? 480 / pShort : 1;
        const pw = even(Math.round(dims.width * pFactor));
        const ph = even(Math.round(dims.height * pFactor));
        const pcmd = `"${FFMPEG}" -hide_banner -loglevel error -y -i "${inPath}" -vf "select='eq(n\\,0)',scale=${pw}:${ph},format=yuvj420p" -frames:v 1 -q:v 3 "${outPoster}"`;
        execSync(pcmd, { stdio: ["pipe", "pipe", "pipe"] });
      }

      // Probe the OUTPUT video so dims reflect its actual stored orientation (handles rotation metadata).
      const od = probe(outVideo);
      if (!od) {
        console.warn(`Could not read output ${outVideo}, skipping`);
        continue;
      }
      const ow = od.width;
      const oh = od.height;
      const ratio = (ow / oh).toFixed(4);
      allVideos.push({
        id: `${src.name}-${base}`,
        group: src.name,
        title: base.replace(/-/g, " "),
        src: `/videos/${src.name}/${base}.mp4`,
        poster: `/videos/${src.name}/${base}.jpg`,
        w: ow, h: oh, ratio,
        beforeBytes: fs.statSync(inPath).size,
        afterBytes: fs.statSync(outVideo).size,
        posterBytes: fs.statSync(outPoster).size,
      });

      console.log(`ok ${base} -> ${ow}x${oh} (${ratio})`);
    }
  }

  // Write the typed data module consumed by the component (no tsconfig changes needed).
  const runtime = allVideos.map(({ id, group, title, src, poster, w, h, ratio }) => ({
    id,
    group,
    title,
    src,
    poster,
    w,
    h,
    ratio,
  }));
  const dataPath = path.join(ROOT, "src", "data", "videos.ts");
  const lines = [
    "export type VideoItem = {",
    "  id: string;",
    '  group: "ai" | "normal";',
    "  title: string;",
    "  src: string;",
    "  poster: string;",
    "  w: number;",
    "  h: number;",
    "  ratio: number;",
    "};",
    "",
    "export const VIDEOS: VideoItem[] =",
    "[",
    ...runtime.map(
      (v) =>
        `  { id: ${JSON.stringify(v.id)}, group: ${JSON.stringify(v.group)}, title: ${JSON.stringify(v.title)}, src: ${JSON.stringify(v.src)}, poster: ${JSON.stringify(v.poster)}, w: ${v.w}, h: ${v.h}, ratio: ${v.ratio} },`
    ),
    "]",
    "",
  ];
  fs.writeFileSync(dataPath, lines.join("\n"));
  console.log(`\nWrote ${runtime.length} entries -> src/data/videos.ts`);

  // Write a build log with size info
  const before = allVideos.reduce((a, v) => a + v.beforeBytes, 0);
  const after = allVideos.reduce((a, v) => a + v.afterBytes, 0);
  const posters = allVideos.reduce((a, v) => a + v.posterBytes, 0);
  console.log(`\nProcessed ${allVideos.length} videos`);
  console.log(`Before: ${(before / 1e6).toFixed(2)} MB`);
  console.log(`After:  ${(after / 1e6).toFixed(2)} MB`);
  console.log(`Posters: ${(posters / 1e6).toFixed(2)} MB`);
  const over50 = allVideos.filter(v => v.afterBytes > 50 * 1e6);
  if (over50.length) {
    console.log("\nVideos over 50 MB after compression:");
    for (const v of over50) console.log(`  ${v.src}: ${(v.afterBytes / 1e6).toFixed(2)} MB`);
  }
}

main();
