# Starlight Prospector

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/FajarRizikAinulyakin/makefun-best-space-exploration-game-20261204-1200/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/FajarRizikAinulyakin/makefun-best-space-exploration-game-20261204-1200/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

An original 2D space exploration game for the
[make.fun best space exploration game bounty](https://make.fun/bounty/best-space-exploration-game-20261204-1200).
Fly a survey ship across the Reach, survey six strange planets, mine their
ore, dodge asteroids and a pulsar storm — and bring home enough ore to
complete the chart. Static files only: no build step, no network, no
libraries.

## Play

Serve `game/` with any static HTTP server and open `index.html` in desktop
Chrome — or run `node serve.ts` and open http://localhost:8080.

## Controls

- **W / ↑** thrust · **A D / ← →** steer · **S / ↓** brake
- **E** survey a nearby planet (tap) / mine its deposit (hold)
- **R** sell ore at Beacon Station (docking refuels for free)
- **Click** a planet to autopilot there, or click empty space for a waypoint
- **P / Esc** pause · **M** mute · **Enter** start / fly again

## Goal

Survey all 6 planets and hold **40 ore** aboard. Fuel is finite, hull is
finite, the asteroid belt and the pulsar storm are not kind — plan the
route, refuel at Beacon Station, and crack ice on Glacies when the tanks
run low.

## Files

- `game/` — the game: `index.html` plus `src/` modules (config, random,
  world, engine, input, render, shots, sound, main).
- `screenshots/` — 4 screenshots of the game (1280×800): mid-play, title,
  mining, win.
- `main.ts` — the entrypoint: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the vendored make.fun library.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `DOSSIER.md` — what the game is, controls, goal and systems.
- `BUILD-REPORT.md` — how it was built, playtested and verified.
- `serve.ts` — a tiny static server for local play.
- `LICENSE` — MIT.
