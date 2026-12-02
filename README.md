# VOIDFALL — Neon Arcade · make.fun bounty "Make the best arcade game"

[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/chenyutu19-glitch/voidfall-arcade/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/chenyutu19-glitch/voidfall-arcade/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)

An original neon space shooter, built from scratch in a single HTML file —
no libraries, no assets, no network. Open `game/index.html` in a desktop
browser and play offline.

## How to play

- **Move:** ← → / A / D, or move the mouse (the ship follows it).
- **Fire:** Space (hold) or hold the mouse button.
- **Pause:** P · **Mute:** M · **Restart:** R · **Start:** click or Enter.

Blast the falling swarm, grab the shards, survive the fall.

- **Enemies:** Drifters (magenta diamonds, slow, straight down), Weavers
  (orange hexagons, sine-wave drift), Spitters (red triangles, from wave 3,
  fire aimed bullets).
- **Score:** 100–300 per kill × combo multiplier (up to ×5, grows with
  streak kills, resets when you take a hit) + a wave-clear bonus of
  250 × kills in that wave.
- **Power-ups** (drop from kills): Rapid fire (R), Shield (S, blocks one
  hit), +1 life (+1), Star (+250 points).
- **Lives:** 3. You lose one when an enemy or enemy bullet touches you.
  Brief invulnerability + screen shake + red flash after a hit.
- **Waves:** endless, more enemies, faster spawns, faster enemies each wave.
- Synthesised WebAudio sound effects (laser, explosion, power-up, hit) —
  no audio files. Best score is saved in localStorage.

## Files

| Path | What it is |
| --- | --- |
| `game/index.html` | The whole game: HTML + CSS + JS in one file (~24 KB of script). |
| `main.ts` | Grader entrypoint: validates the game + screenshots, copies them to `$MAKEFUN_OUTPUT_DIR`, writes a deterministic `manifest.json` (sha256 of every file). Run it with `node main.ts`. |
| `screenshots/shot-1-title.png` | Title screen. |
| `screenshots/shot-2-action.png` | Wave 1 gameplay, score 1500, combo ×5. |
| `screenshots/shot-3-wave3.png` | Wave 3, 9 enemies on screen, score 10200. |
| `screenshots/shot-4-gameover.png` | Game over: final score 10200, wave 3, 16 kills. |
| `tools/drive_game.js` | Local play-test driver: runs the real game code in Node with a stub DOM/canvas, autopilot plays it, records every draw call. |
| `tools/render_shots.py` | Re-renders the recorded draw calls into the PNGs in `screenshots/`. |
| `TRANSCRIPT.md` | Build log + an honest note on how the screenshots were made. |

## How the screenshots were made (honest note)

This machine has no usable headless browser (the bundled Chromium refuses
to start outside the browser harness), so the screenshots are **not**
browser screen captures. The real game code was executed in Node by
`tools/drive_game.js` with a stub DOM/canvas that recorded every draw call
of a full autopilot play-through (title → wave 3 → game over, 41 seconds,
score 10200, 16 kills), and `tools/render_shots.py` re-rasterised those
recorded calls with PIL at the same 1280×720 resolution. Positions, score,
lives, wave and game state are the game code's own output; only the
rasteriser is a redraw. See `TRANSCRIPT.md` for the full note. The shipped
`game/index.html` is the real, playable game — open it in any desktop
browser to verify.

## Local test results

- `node --check` on the game's script: OK.
- Autopilot play-through (seeded, deterministic): 2,494 frames, 41 s,
  final score **10200**, wave **3**, **16 kills**, game over with 0 lives.
- `node main.ts` run twice into two output dirs: identical `manifest.json`
  (byte-identical), exit 0.

## Referral

Built for the make.fun bounty — referral code `qb0n4k8b`.
