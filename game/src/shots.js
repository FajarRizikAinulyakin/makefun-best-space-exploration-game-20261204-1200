// Starlight Prospector — the screenshot scenes behind ?shot=start|play|
// survey|end. Each scene plays the real rules forward from a fresh world,
// steered by a simple autopilot (fly to the nearest unsurveyed planet, survey
// it, mine a while, refuel at the station when the tanks run low), so every
// frame is what a short game really looks like — and the same seed always
// gives the same frame.

import { STEP } from './config.js';
import { resetGame, stepGame } from './engine.js';
import { atStation, planetInReach } from './world.js';

const START_SECONDS = 4;
const PLAY_SECONDS = 40;
const SURVEY_SECONDS = 60;
const END_LIMIT_SECONDS = 300;

/** Distance from a planet to the nearest place that refuels the ship. */
function nearestRefuelDistance(game, planet) {
  let best = Math.hypot(planet.x - game.world.station.x, planet.y - game.world.station.y);
  const glacies = game.world.planets.find((p) => p.id === 'glacies');
  if (glacies !== undefined && !glacies.surveyed && planet.id !== 'glacies') {
    // Flying on to Glacies next refuels there: its survey cracks fuel ice.
    best = Math.min(best, Math.hypot(planet.x - glacies.x, planet.y - glacies.y));
  }
  return best;
}

/** A fake input object the autopilot drives stepGame with. */
function pilotControls(game) {
  const controls = {
    thrust: false, left: false, right: false, brake: false,
    interactHeld: false, interactTap: false, refuelTap: false,
  };
  const ship = game.ship;
  if (game.surveyTarget !== null) return controls;

  const near = planetInReach(game.world, ship.x, ship.y);
  if (near !== null && !near.surveyed) {
    controls.interactTap = true;
    return controls;
  }
  if (near !== null && near.surveyed && near.deposit > 0 && game.ore < 40) {
    controls.interactHeld = true;
    return controls;
  }

  const station = { x: game.world.station.x + 90, y: game.world.station.y };
  const atStn = atStation(game.world, ship.x, ship.y);
  // Sell only a surplus: the win needs 40 ore aboard, so the hold is never
  // emptied while the chart is unfinished.
  if (atStn && game.ore >= 50) {
    controls.refuelTap = true;
    return controls;
  }
  // Head for the station when the tanks run low, and linger there until
  // they refill (the station refuels a docked ship on its own).
  if (ship.fuel < 45 || (atStn && ship.fuel < 95)) {
    game.autopilot = station;
    return controls;
  }

  // Pick the next destination: the station when the tanks run low (or when
  // the next leg is longer than the fuel allows), else the nearest
  // unsurveyed planet, else the richest unmined deposit.
  let target = null;
  let nearestPlanet = null;
  let nearestDist = Infinity;
  for (const planet of game.world.planets) {
    if (planet.surveyed) continue;
    const d = Math.hypot(planet.x - ship.x, planet.y - ship.y);
    if (d < nearestDist) {
      nearestDist = d;
      nearestPlanet = planet;
    }
  }
  // A leg costs roughly one fuel per 55 units of distance; the pilot only
  // starts a leg it can fly and still reach safety from — the station, or
  // Glacies next, whose survey cracks +30 fuel out of the ice. (One fuel
  // per 55 units is the measured cruise cost.)
  const legCost = nearestPlanet === null
    ? Infinity
    : 20 + (nearestDist + nearestRefuelDistance(game, nearestPlanet)) / 55
      - (nearestPlanet.id === 'glacies' ? 30 : 0);
  if (ship.fuel < 50 || (nearestPlanet !== null && ship.fuel < legCost)) {
    target = station;
  } else if (nearestPlanet !== null) {
    target = nearestPlanet;
  } else {
    let bestDist = Infinity;
    for (const planet of game.world.planets) {
      if (planet.deposit <= 0) continue;
      const d = Math.hypot(planet.x - ship.x, planet.y - ship.y);
      if (d < bestDist) {
        bestDist = d;
        target = planet;
      }
    }
  }
  if (target !== null) {
    const d = Math.hypot(target.x - ship.x, target.y - ship.y);
    const edge = target.radius ? target.radius + 55 : 0;
    const px = d > edge ? target.x - ((target.x - ship.x) / d) * edge : target.x;
    const py = d > edge ? target.y - ((target.y - ship.y) / d) * edge : target.y;
    game.autopilot = { x: px, y: py };
  }
  return controls;
}

/** Run the pilot for `seconds`, stopping early when `stopWhen` says so. */
function runPilot(game, seconds, stopWhen) {
  const steps = Math.round(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    if (game.screen !== 'play') break;
    stepGame(game, pilotControls(game), STEP, null);
    if (stopWhen !== undefined && stopWhen(game)) break;
  }
}

/**
 * Trace the pilot: run it for `seconds` and return a snapshot every
 * `everySeconds` of simulated time (screen, findings, ore, fuel, hull,
 * position and autopilot target). Used to debug the screenshot scenes.
 */
export function tracePilot(game, seconds, everySeconds = 10) {
  const out = [];
  const every = Math.round(everySeconds / STEP);
  const steps = Math.round(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    if (game.screen !== 'play') break;
    stepGame(game, pilotControls(game), STEP, null);
    if (i % every === 0) {
      out.push({
        t: Math.round(game.time),
        screen: game.screen,
        findings: game.findings,
        ore: Math.round(game.ore),
        fuel: Math.round(game.ship.fuel),
        hull: Math.round(game.ship.hull),
        x: Math.round(game.ship.x),
        y: Math.round(game.ship.y),
        speed: Math.round(Math.hypot(game.ship.vx, game.ship.vy)),
        autopilot: game.autopilot ? { x: Math.round(game.autopilot.x), y: Math.round(game.autopilot.y) } : null,
      });
    }
  }
  return out;
}

/**
 * Set `game` to the named scene (start, play, survey or end; any other name
 * is start) and return the screen to draw over it.
 */
export function stageShot(name, game) {
  resetGame(game);
  if (name !== 'play' && name !== 'survey' && name !== 'end') {
    for (let i = 0; i < START_SECONDS / STEP; i += 1) {
      stepGame(game, { thrust: false, left: false, right: false, brake: false, interactHeld: false, interactTap: false, refuelTap: false }, STEP, null);
    }
    game.screen = 'title';
    return game.screen;
  }
  game.screen = 'play';
  if (name === 'play') {
    runPilot(game, PLAY_SECONDS, (g) => g.findings >= 2 && g.ore >= 20);
  } else if (name === 'survey') {
    runPilot(game, SURVEY_SECONDS, (g) => {
      const near = planetInReach(g.world, g.ship.x, g.ship.y);
      return g.findings >= 2 && near !== null && near.surveyed && near.deposit < near.ore;
    });
  } else {
    runPilot(game, END_LIMIT_SECONDS, (g) => g.screen === 'won');
  }
  return game.screen;
}
