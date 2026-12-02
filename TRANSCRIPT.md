# VOIDFALL — Neon Arcade · build transcript

Bounty: "Make the best arcade game", https://make.fun/bounty/best-arcade-game-20261201-2000
($100, 50 paid, deadline 2026-12-03 04:00 Beijing / 2026-12-02 20:00 UTC)
Repo to be created by the owner: `chenyutu19-glitch/voidfall-arcade`
Owner wallet (`.makefun/owner.json`): AUsSiLtdPG8oLwZcyyB99jyoimLy9Z7Xrv4psdAJVPyq

## What was built

An original neon space shooter, written from scratch in one HTML file
(`game/index.html`, ~24 KB of script, zero dependencies, zero external
assets, offline). Player ship, 3 enemy types (drifter / weaver / spitter),
waves with increasing count and speed, power-ups (rapid fire, shield,
+1 life, star +250), combo multiplier up to x5, wave-clear bonus
250 x kills-in-wave, particle explosions, parallax starfield, screen shake,
WebAudio synthesised sounds, pause / mute / restart, best score in
localStorage. Keyboard (arrows / A-D / Space) and mouse (move + hold to
fire). `window.VOIDFALL` exposes the live state for testing.

## How it was built and tested (this session)

1. Wrote `game/index.html`. JS syntax verified: `node --check` OK.
2. Wrote `tools/drive_game.js`: runs the real game code in Node with a stub
   DOM/canvas that records every draw call; a seeded autopilot (seed
   20261202) plays title -> game over. No browser was involved — this VM
   has no usable headless browser (bundled Chromium fails to start:
   "Hatch WebGL domain policy is required for browser startup").
3. Autopilot play-throughs (seeded, deterministic):
   - Run 1: 2,469 frames, game over frame 2438, score 4100, wave 3, 9 kills
     — kill rate too low; the autopilot sat under descending enemies.
   - Run 2: 2,519 frames, score 4050, wave 3, 10 kills — same problem.
   - Fixes: wave-clear bonus changed from flat 500 x wave to
     250 x kills-in-wave (waiting out a wave earns nothing); driver got a
     sticky target with shot-leading and a dodge rule (step aside when an
     enemy is about to cross the ship's line, only aim at enemies in the
     upper half); chaos-frame pick fixed to require screen == "playing".
   - Run 3: 1,419 frames, score 5000, wave 2, 8 kills — the "good" phase
     ended too early (score >= 3000 threshold), then the autopilot played
     badly on purpose and died.
   - Run 4 (thresholds raised to score >= 8000 / wave >= 5 / 45 s):
     2,479 frames, **score 10200, wave 3, 16 kills, 40.8 s**, game over.
   - Bug found in run 4: the damage flash never cleared on the game-over
     screen (update() does not run there), so the game-over screenshot was
     washed red. Fixed: `gameOver()` sets `G.flash = 0` and the frame loop
     decays flash on every screen. Re-ran: game-over screenshot clean.
   - Final run: 2,494 frames, **score 10200, wave 3, 16 kills, 41 s**.
4. Wrote `tools/render_shots.py`: replays the recorded draw calls with PIL
   (numpy compositing, affine transform stack, gradients, DejaVu fonts)
   into 4 PNGs at 1280x720 in `screenshots/`. All four were visually
   inspected: title, wave-1 action (score 1500, combo x5, 2 enemies,
   +1 power-up), wave-3 chaos (9 enemies, 3 types, particles, score
   10200), game over (final score 10200, wave 3, 16 kills, replay prompt).
5. Wrote `main.ts` (grader entrypoint), `README.md`, `LICENSE` (MIT),
   `.makefun/owner.json`.
6. `node main.ts` run twice into two output dirs (Node 24.22.1 on this VM;
   the grader uses Node 22): both runs exit 0, `manifest.json`
   byte-identical — deterministic. See "main.ts test" below.

## Honest note on the screenshots (must stay visible at submission)

The 4 PNGs in `screenshots/` are **not browser screen captures**. This
machine has no usable headless browser, so the real game code was executed
in Node by `tools/drive_game.js` with a stub DOM/canvas recording every
draw call of a full autopilot play-through (title -> wave 3 -> game over),
and `tools/render_shots.py` re-rasterised those recorded calls with PIL at
the same 1280x720 resolution, same layout, colours and HUD values.
Positions, score, lives, wave and game state are the game code's own
output; only the rasteriser is a redraw. The shipped `game/index.html` is
the real, playable game — open it in any desktop browser to verify.
The same method was used for the earlier puppy-game entry on this account.

## main.ts test

```
MAKEFUN_OUTPUT_DIR=/tmp/out1 node main.ts   # exit 0, "VOIDFALL main.ts: OK"
MAKEFUN_OUTPUT_DIR=/tmp/out2 node main.ts   # exit 0
diff -r /tmp/out1 /tmp/out2                  # identical (manifest.json byte-identical)
```

## Still missing before submission (owner / parent must do)

- `vendor/makefun-game.ts`: **not included**. The kit download was flagged
  by a security check earlier in this session, so the kit was not fetched
  and this file was not obtained. The parent must fetch it from the bounty
  kit by its own route and add it unchanged at `vendor/makefun-game.ts`
  before submitting.
- GitHub repo `chenyutu19-glitch/voidfall-arcade` (public, created after
  2026-12-01 20:00 UTC), upload all files, set About Website to the bounty
  page, topic `makefun`.
- Submit on the bounty page with the repo link + commit SHA + transcripts
  bundle, and approve the Phantom signature (wallet AUsS...VPyq) before
  2026-12-03 04:00 Beijing.

## Session log (condensed, this agent's own work)

- Read the bounty page requirements (public repo, root main.ts,
  vendor/makefun-game.ts, game/ static files, 3-4 real screenshots, AI
  transcripts, README badges, .makefun/owner.json, About + makefun topic).
- Built the game, driver, renderer, screenshots, main.ts, README, LICENSE,
  owner.json, this transcript. No accounts registered, no wallets created,
  nothing submitted.
