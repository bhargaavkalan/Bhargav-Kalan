#!/usr/bin/env node
"use strict";
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");

const SOURCES = [
  { name: "ai", src: path.join(ROOT, "1.AI VIDEO") },
  { name: "normal", src: path.join(ROOT, "2.NORMAL VIDEO") },
];

const OUTPUTS = [
  { name: "ai", out: path.join(ROOT, "public", "videos", "ai") },
  { name: "normal", out: path.join(ROOT, "public", "videos", "normal") },
];

const DATA = path.join(ROOT, "src", "data", "videos.ts");

function cleanName(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-") || "video";
}

function listFiles(dir, ext) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter(f => ext.test(f) && fs.statSync(path.join(dir, f)).isFile()).sort();
}

const vidExt = /\.(mp4|mov|mkv|avi|m4v|webm)$/i;
const mp4Ext = /\.mp4$/i;
const jpgExt = /\.jpg$/i;

console.log("========== SOURCE FOLDERS ==========\n");
for (const s of SOURCES) {
  const files = listFiles(s.src, vidExt);
  console.log(`${s.name.toUpperCase()} source (${s.src}):`);
  if (files.length === 0) {
    console.log("  (no video files found or folder missing)");
  } else {
    files.forEach(f => console.log(`  ${f}`));
  }
  console.log();
}

console.log("========== OUTPUT FOLDERS (public/videos) ==========\n");
for (const o of OUTPUTS) {
  const mp4s = listFiles(o.out, mp4Ext);
  const jpgs = listFiles(o.out, jpgExt);
  console.log(`${o.name.toUpperCase()} output (${o.out}):`);
  console.log(`  ${mp4s.length} mp4 files, ${jpgs.length} jpg posters`);
  if (mp4s.length > 0) {
    mp4s.forEach(f => console.log(`    ${f}`));
  }
  console.log();
}

console.log("========== DATA FILE ENTRIES (src/data/videos.ts) ==========\n");
let dataEntries = [];
if (fs.existsSync(DATA)) {
  const content = fs.readFileSync(DATA, "utf8");
  const re = /id:\s*"([^"]+)"/g;
  let m;
  while ((m = re.exec(content)) !== null) dataEntries.push(m[1]);
}
console.log(`Total data entries: ${dataEntries.length}`);
const aiData = dataEntries.filter(id => id.startsWith("ai-"));
const normalData = dataEntries.filter(id => id.startsWith("normal-"));
console.log(`  AI: ${aiData.length}`);
console.log(`  Normal: ${normalData.length}`);
console.log();

console.log("========== DIFFERENCE REPORT ==========\n");
for (const s of SOURCES) {
  const srcFiles = listFiles(s.src, vidExt);
  const srcBases = new Set(srcFiles.map(f => cleanName(path.basename(f, path.extname(f)))));

  const dataIds = s.name === "ai" ? aiData : normalData;
  const dataBases = new Set(dataIds.map(id => id.replace(/^(ai|normal)-/, "")));

  const newVideos = srcBases.size > 0 ? [...srcBases].filter(b => !dataBases.has(b)) : [];
  const removedVideos = [...dataBases].filter(b => !srcBases.has(b));
  const stillThere = [...dataBases].filter(b => srcBases.has(b));

  // Also check: are there source files whose cleanName doesn't match any data entry?
  // And duplicates in source (two files mapping to same clean name)
  const seen = new Set();
  const dups = [];
  for (const f of srcFiles) {
    const b = cleanName(path.basename(f, path.extname(f)));
    if (seen.has(b)) dups.push(`${f} (dup of ${b})`);
    seen.add(b);
  }

  console.log(`${s.name.toUpperCase()} group:`);
  console.log(`  Source files: ${srcFiles.length}`);
  console.log(`  Data entries: ${dataIds.length}`);
  if (newVideos.length) {
    console.log(`  NEW (in source, not in data): ${newVideos.length}`);
    newVideos.forEach(v => console.log(`    + ${v}`));
  } else {
    console.log(`  NEW: none`);
  }
  if (removedVideos.length) {
    console.log(`  REMOVED (in data, not in source): ${removedVideos.length}`);
    removedVideos.forEach(v => console.log(`    - ${v}`));
  } else {
    console.log(`  REMOVED: none`);
  }
  if (dups.length) {
    console.log(`  DUPLICATES in source: ${dups.length}`);
    dups.forEach(d => console.log(`    ! ${d}`));
  }
  console.log();
}
