// VOIDFALL — Neon Arcade: make.fun "Make the best arcade game" entrypoint.
//
// The grader runs `node /bot/main.ts` in a sandbox: no network, 10s wall,
// 1 CPU, 1024 MB, read-only /bot, writable $MAKEFUN_OUTPUT_DIR, must exit 0
// and be deterministic across 2 runs.
//
// What this script does (no network, no randomness, no timestamps):
//   1. Validates game/index.html (the playable game) and screenshots/*.png.
//   2. Copies game/ and screenshots/ into $MAKEFUN_OUTPUT_DIR.
//   3. Writes a deterministic manifest.json with sha256 + sizes of every file.
//
// Only erasable TypeScript is used (no enums / namespaces / parameter
// properties), so Node 22 can run this file directly with type stripping.

import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const BOT_DIR: string = dirname(fileURLToPath(import.meta.url));
const OUT_DIR: string = process.env.MAKEFUN_OUTPUT_DIR ?? "";

interface FileEntry {
  path: string;
  bytes: number;
  sha256: string;
}

interface ShotEntry {
  file: string;
  width: number;
  height: number;
  sha256: string;
}

function sha256(file: string): string {
  return createHash("sha256").update(readFileSync(file)).digest("hex");
}

function fail(msg: string): never {
  console.error(`VOIDFALL main.ts: FAIL: ${msg}`);
  process.exit(1);
}

function main(): void {
  if (!OUT_DIR) fail("$MAKEFUN_OUTPUT_DIR is not set");

  // ---- 1. validate the game ---------------------------------------------
  const gameHtml = join(BOT_DIR, "game", "index.html");
  if (!existsSync(gameHtml)) fail("game/index.html is missing");
  const html = readFileSync(gameHtml, "utf8");
  if (html.length < 1024) fail("game/index.html is suspiciously small");
  if (!html.includes("<canvas")) fail("game/index.html has no <canvas>");
  if (!html.includes("VOIDFALL")) fail("game/index.html is not VOIDFALL");
  if (html.includes("http://") || html.includes("https://")) {
    fail("game/index.html must play offline (no external URLs)");
  }

  // ---- 2. validate the screenshots --------------------------------------
  const shotsDir = join(BOT_DIR, "screenshots");
  if (!existsSync(shotsDir)) fail("screenshots/ is missing");
  const pngs = readdirSync(shotsDir).filter((f) => f.endsWith(".png")).sort();
  if (pngs.length !== 4) fail(`expected 4 screenshots, found ${pngs.length}`);
  const shots: ShotEntry[] = [];
  for (const name of pngs) {
    const file = join(shotsDir, name);
    const buf = readFileSync(file);
    const magic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    if (buf.length < 24 || !buf.subarray(0, 8).equals(magic)) {
      fail(`screenshots/${name} is not a PNG`);
    }
    const width = buf.readUInt32BE(16);
    const height = buf.readUInt32BE(20);
    if (width !== 1280 || height !== 720) {
      fail(`screenshots/${name} is ${width}x${height}, expected 1280x720`);
    }
    shots.push({ file: `screenshots/${name}`, width, height, sha256: sha256(file) });
  }

  // ---- 3. copy game + screenshots into the output dir -------------------
  mkdirSync(join(OUT_DIR, "game"), { recursive: true });
  mkdirSync(join(OUT_DIR, "screenshots"), { recursive: true });
  cpSync(join(BOT_DIR, "game"), join(OUT_DIR, "game"), { recursive: true });
  for (const name of pngs) {
    copyFileSync(join(shotsDir, name), join(OUT_DIR, "screenshots", name));
  }

  // ---- 4. deterministic manifest ----------------------------------------
  const files: FileEntry[] = [];
  const walk = (dir: string, rel: string): void => {
    for (const entry of readdirSync(dir).sort()) {
      const full = join(dir, entry);
      const relPath = rel ? `${rel}/${entry}` : entry;
      if (statSync(full).isDirectory()) walk(full, relPath);
      else files.push({ path: relPath, bytes: statSync(full).size, sha256: sha256(full) });
    }
  };
  walk(join(OUT_DIR, "game"), "game");
  walk(join(OUT_DIR, "screenshots"), "screenshots");
  files.sort((a, b) => (a.path < b.path ? -1 : 1));

  const manifest = {
    game: "VOIDFALL — Neon Arcade",
    entry: "game/index.html",
    files,
    screenshots: shots,
  };
  writeFileSync(join(OUT_DIR, "manifest.json"),
    JSON.stringify(manifest, null, 2) + "\n", "utf8");

  // ---- 5. report ----------------------------------------------------------
  console.log("VOIDFALL main.ts: OK");
  console.log(`  game: game/index.html (${statSync(gameHtml).size} bytes)`);
  for (const s of shots) {
    console.log(`  screenshot: ${s.file} ${s.width}x${s.height} sha256=${s.sha256.slice(0, 12)}...`);
  }
  console.log(`  files copied: ${files.length}, manifest: ${join(OUT_DIR, "manifest.json")}`);
}

main();
