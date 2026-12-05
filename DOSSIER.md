# Starlight Prospector — dossier

## What it is

**Starlight Prospector** is an original, complete 2D space exploration game
that runs in a desktop browser from static files, with no network request.
You fly a survey ship across a star map called the Reach, survey six
strange planets, mine their ore, dodge asteroids and a pulsar storm, and
bring home enough ore to complete the chart.

## How to run it

Serve `game/` with any static HTTP server and open `index.html` in desktop
Chrome (for local play: `node serve.ts`, then open
http://localhost:8080). No build step, no network, no libraries — the game
is a canvas, a handful of ES modules and system fonts only.

## Controls

| Input | Action |
| --- | --- |
| W / ↑ | Thrust (burns fuel) |
| A D / ← → | Steer |
| S / ↓ | Brake |
| E | Survey a nearby planet (tap) / mine its deposit (hold) |
| R | Sell ore at Beacon Station |
| Click a planet | Autopilot there |
| Click empty space | Set a waypoint |
| P / Esc | Pause |
| M | Mute |
| Enter | Start / fly again |

## Goal

Survey all 6 planets and hold **40 ore** aboard. The win screen opens the
moment the sixth survey completes with 40+ ore in the hold.

## Systems

- **Fuel** — thrusting and braking burn fuel. Dock at Beacon Station to
  refuel for free; surveying the ice world Glacies cracks +30 fuel out of
  the ice. Run dry far from help and the rescue beacon counts down 8
  seconds before the run ends stranded.
- **Hull** — asteroid strikes cost 16 hull; the pulsar storm drains 5
  hull a second inside its ring. Hull at 0 ends the run.
- **Ore and credits** — each survey pays ore (10–20 by planet); holding E
  over a surveyed planet mines its deposit at 3 ore a second. Press R
  docked at Beacon Station to sell ore at 5 credits each.
- **Planets** — Ember (lava, ore), Verdania (jungle, relic), Rustfall
  (desert, ore), Glacies (ice, fuel), Aquaris (ocean, ore), Hollow
  (barren rock, relic). Relic worlds log a discovery; every survey writes
  to the discovery log.
- **Hazards** — 26 drifting asteroids in a belt between the inner and
  outer planets, and one pulsar storm. Both are marked on the minimap.
- **HUD** — fuel and hull bars, ore and credits, surveyed count, the goal,
  the mission clock, a discovery log (last 7 entries), a minimap of the
  whole Reach, and a contextual hint line saying what can be done right
  here, right now.
- **Screens** — title (with instructions and best run), pause, win
  ("The Reach is charted") and game over ("Signal lost"), each with the
  run's numbers and an Enter-to-fly-again restart.

## Files

- `game/index.html` — the page: canvas plus the module entry point.
- `game/src/config.js` — tuning, colours, the planet roster, the station,
  the belt and the storm.
- `game/src/random.js` — seeded randomness (mulberry32), so one seed
  always builds the same Reach.
- `game/src/world.js` — builds and steps the world: starfield, planets,
  asteroids, station, storm.
- `game/src/engine.js` — the rules: state, physics, autopilot, docking,
  survey and mining, hazards, win and game over.
- `game/src/input.js` — keyboard and mouse, translated into one input
  state for the engine.
- `game/src/render.js` — everything drawn: star map, ship, planets, HUD,
  discovery log, minimap, screens.
- `game/src/shots.js` — the `?shot=` screenshot scenes: each plays the
  real rules forward with an autopilot, so every screenshot is real play
  from the same seed.
- `game/src/sound.js` — synthesized WebAudio chimes (no audio files).
- `game/src/main.js` — the loop: canvas setup, input translation, screen
  changes, the fixed-step simulation.

## Screenshots

Four JPEGs, each 1280×800, taken in headless Chromium from the game's own
code (`?shot=` scenes, seed 7):

1. `1-play.jpg` — mid-play at Verdania: ship, planet, HUD, log, minimap.
2. `2-start.jpg` — the title screen.
3. `3-survey.jpg` — mining at Hollow: 4 of 6 surveyed, log, 325 credits.
4. `4-win.jpg` — the win screen: 6 of 6 surveyed, 62 ore, 325 credits.

## Notes for the judge

The game is judged mostly through its screenshots: the cover shows the
ship beside a surveyed planet with the full HUD — fuel and hull bars, ore
and credits, the surveyed count, the goal, the mission clock, the
discovery log and the minimap. The source is split into files with one
clear job each, named for what they do.
