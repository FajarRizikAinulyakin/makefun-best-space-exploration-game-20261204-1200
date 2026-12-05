# Starlight Prospector — build report

## Competition

- **Slug:** `best-space-exploration-game-20261204-1200` — "Make the best
  space exploration game"
- **Page:** https://make.fun/bounty/best-space-exploration-game-20261204-1200
- **Opened:** 2026-12-04T12:00:00Z (4 Dec 2026 19:00 WIB).
  **Deadline:** 2026-12-07T12:00:00Z (7 Dec 2026 19:00 WIB). 72 hours.
- **Entry fee:** free. **Pot:** $175, 50 places.
- **Kit:** downloaded 5 Dec 2026 from
  https://make.fun/c/best-space-exploration-game-20261204-1200/kit
  (8,793,691 bytes, tarball) into
  `~/workspace/makefun/kits/best-space-exploration-game-20261204-1200/`;
  `RULES.txt`, `competition.yaml` and `kit.json` read in full.
- **Build session:** started after the competition opened (5 Dec 2026
  07:47 WIB), so this session's work can be bundled.

## Kit requirements followed

- `game/` is plain static files, no build step: `game/index.html` opens
  in desktop Chrome and plays with **no network request**. Every script
  is a file under `game/`; no library is vendored; sounds are synthesized
  WebAudio (no audio files); fonts are system fonts.
- `main.ts` at the repository root (Node 22, stdlib only) copies `game/`
  and `screenshots/` to `/output` and writes `/output/dossier.json`
  with `buildDossier` from the kit's `vendor/makefun-game.ts`, copied
  unchanged (sha256 verified against the kit).
- `screenshots/` holds **4 JPEGs**, each 1280×800 (long side 1280, short
  side 800 ≥ 480), each under 256 KiB, first by name (`1-play.jpg`) the
  cover. All are real renders of the game's own code in headless Chromium,
  taken through the game's `?shot=` scenes — never edited, composited or
  borrowed.
- `LICENSE` at the root is MIT (fresh text, copyright Fajar Rizik 2026).
- `.makefun/owner.json` holds exactly
  `{"wallet":"4NfLPke8Kuvg7kcyguqpYjjM69QcVitBXys3zw9HWiMF"}`.

## Game design

**Starlight Prospector** — a 2D canvas space exploration game on a fixed
4200×3200 star map ("the Reach"), seeded so one seed always builds the
same world. The ship has thrust, steering, braking and drift (drag 0.18);
clicking a planet engages an autopilot that steers and brakes into a
docking approach. Six original planets (Ember, Verdania, Rustfall,
Glacies, Aquaris, Hollow) each pay ore on survey; relic worlds log a
discovery; the ice world also refills 30 fuel. Holding E over a surveyed
planet mines its deposit at 3 ore/s. Beacon Station refuels a docked ship
for free; R sells ore at 5 credits each. Hazards: 26 drifting asteroids
(16 hull a hit) and a pulsar storm (5 hull/s inside). Win: survey all 6
planets and hold 40 ore. Lose: hull 0, or 8 seconds adrift on empty
tanks. HUD: fuel/hull bars, ore, credits, surveyed count, goal, mission
clock, discovery log, minimap, contextual hint line. Title, pause, win
and game-over screens with the run's numbers and best-run record.

## File table (sizes and SHA-256)

| File | Bytes | SHA-256 |
| --- | --- | --- |
| `.makefun/owner.json` | 57 | `1ebdfceeec8ec28846bbfb04ccf14b2d3f02725c93fc3b29d28566f9d14c47e1` |
| `LICENSE` | 1098 | `d1f51ecfe3cc6dabea11397dd0f7e9697ea252134e8c7d4ebe0baa64c2695556` |
| `game/index.html` | 893 | `b8c8dea2ac8831cdfd350e3170111c0c82c2e188db59a6dcc781b1c8e6fb3367` |
| `game/src/config.js` | 3529 | `3653b0c2516db3e37b7e0bf1e2719785753a4d6fbb0e45a3c915f68672fa3098` |
| `game/src/engine.js` | 11690 | `f10c394e9bf4ea6f9591ede3391160f407214e3a7b7debc844c3132f71947e40` |
| `game/src/input.js` | 2297 | `0813c680840773fd8dfe494f290cfdc1e2eb15637642941593d923b74186be02` |
| `game/src/main.js` | 4128 | `bc4449dd921eb26c9ad548a2703cb06118080b35b748e82db24506523ef9c01d` |
| `game/src/random.js` | 1197 | `cf9e4b530af24209c0adcdba6e012de7f560204d2934144aa63e3d0fe93ef273` |
| `game/src/render.js` | 17479 | `5e30011c9e6957922bf3ca7d338251f9b223ec4993df962d219da13d832dfd09` |
| `game/src/shots.js` | 6632 | `89176428c65f5997e0e3b8935c5fe5c8e7c70650fc6f44de4e0c4d5a4121afe6` |
| `game/src/sound.js` | 1922 | `35e4885f808e08e3fc722a45070e519d97010e5b112c5f6de69a6763e0251b81` |
| `game/src/world.js` | 3904 | `f649b109711b3895a39c1c6b4d13488f6b19ee6bb597c3e439691ed2b100980f` |
| `main.ts` | 1683 | `00050b242b556e5e84f5411c89ba26b23d7180430f56ad91af894daa452af094` |
| `screenshots/1-play.jpg` | 51741 | `b679435f535b8faaaf3fa9efa01d41f8a7dc222b60b9cfb4277892dc2c11d397` |
| `screenshots/2-start.jpg` | 53532 | `9e21ee728b1a005b2aa718d4b6e410e92e795c7484cb43a5baa91e11cf53a3ab` |
| `screenshots/3-survey.jpg` | 53560 | `96ca321053445e4499efab4c45e6c099a05ef0df3b28d4c990a1a602c8dda8dc` |
| `screenshots/4-win.jpg` | 35194 | `b4ec95fb080d8ef4b58b1d38a6371cfcc8bee25aaba868eaa244501f69e1c773` |
| `serve.ts` | 2486 | `48c34d0390ef8bd3ced101ab3db7131d61422a0270be16f2049dcdf5938ce907` |
| `vendor/makefun-game.ts` | 56282 | `dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129` |

Game source totals: 8 modules, 1,528 lines (`config.js` 111,
`engine.js` 316, `input.js` 77, `main.js` 129, `random.js` 40,
`render.js` 500, `shots.js` 174, `sound.js` 56, `world.js` 125) plus
`index.html` (20 lines). Everything in this table was written from
scratch in this session; `vendor/makefun-game.ts` is the kit's copy,
unchanged (its sha256 matches the kit's file). This report itself
(`BUILD-REPORT.md`) is about 9 KB; it is not hashed above because its
own hash would change the file it describes.

## Playtest results

Played in headless Chromium (stock build, 1280×800) via Puppeteer, driving
the real game with keyboard input; zero console errors and zero
non-local requests on every load. All of the following passed:

- **Title → play:** title screen shows; Enter starts the run
  (screen `play`, fuel 100, hull 100).
- **Thrust:** holding W for 3 s moves the ship ~600 units and drains
  fuel 100 → 88.
- **Survey:** autopilot to Ember, press E in range → survey completes in
  2 s; findings 0 → 1, ore +18, log gains "Ember surveyed: +18 ore."
- **Mining:** holding E over surveyed Ember for 3 s mines +9 ore
  (18 → 27, exactly 3/s) while the ship holds station.
- **Refuel/sell:** docking at Beacon Station refills fuel; R sells ore
  (65 ore → +325 cr in the screenshot run).
- **Hazards:** an asteroid strike in live play cost hull (100 → 84) and
  logged "Asteroid strike! Hull 84%."
- **Win path:** the screenshot autopilot plays the real rules to a win —
  6 of 6 surveyed, 62 ore, 325 credits, screen `won`, mission time
  01:17 (verified in Node and in the browser).
- **Game-over path:** tanks set to 0 far from the station → 8-second
  beacon countdown → screen `lost` ("Out of fuel, adrift in the dark").
- **Determinism:** the `?shot=` scenes are seeded (seed 7) and reproduce
  byte-identical game states across runs.
- **`main.ts`:** run twice with `MAKEFUN_OUTPUT_DIR`, both runs write
  byte-identical output; `dossier.json` is 315,217 bytes (cap 1.5 MiB).

## Screenshot verification

Each screenshot was viewed and checked by eye (nothing cut off, HUD
readable, game visibly mid-play):

1. `1-play.jpg` (51,741 B) — cover. Mid-play at Verdania: the ship
   beside the surveyed jungle planet, HUD (fuel/hull bars, ORE 49,
   0 CR, SURVEYED 2/6, goal, T+00:21), discovery log (5 entries, all
   fitting), minimap, hint "Hold E to mine Verdania — 14 ore left".
2. `2-start.jpg` (53,532 B) — title screen: STARLIGHT PROSPECTOR,
   premise, controls, goal, best run, "press ENTER or click to launch".
3. `3-survey.jpg` (53,560 B) — mining at Hollow: 4 of 6 surveyed, ORE
   20, 325 CR, log (8 entries), hint bar, minimap.
4. `4-win.jpg` (35,194 B) — win screen: "THE REACH IS CHARTED",
   6/6 surveyed, 61 ore aboard, 325 credits, 01:17, hull 100%.

## Problems found and fixed during the build

- **Autopilot orbit:** the autopilot first screamed past its destination
  and circled it forever, so the screenshot pilot stalled at the station.
  Fixed with a braking final approach (damps velocity inside 260 units,
  thrusts only under 120 u/s).
- **Fuel budgeting:** the pilot stranded on the long Rustfall→station
  leg, then could never afford the round trip. Fixed with round-trip
  fuel budgeting that treats Glacies as a refuel point (its survey
  cracks +30 fuel).
- **Sell-everything trap:** R sold all ore, so the pilot could never
  hold the 40 ore the win needs. Changed to free refuelling while
  docked; R only sells ore. The pilot sells only a surplus (≥ 50 ore).
- **Mining drift:** the ship drifted out of mining range while holding
  E. Mining now brakes the ship to a stop over the deposit.
- **Per-step rounding bug:** rounding ore/deposit to 1 decimal every
  step doubled the mining rate and froze ore at 32.3 (a floating-point
  .x5 rounding trap). Reverted to exact floats internally; display
  floors the values instead.
- **HUD overlap:** the raw float ore value overlapped the surveyed
  count; log lines were truncated mid-word; station labels showed
  through the title/win dims. Fixed by flooring displayed figures,
  shortening log lines, solid panels, and hiding world labels and the
  centre message on title/win/lose screens.
