// Starlight Prospector — the rules: one place that owns the game state and
// steps it forward. The renderer only draws this state, and the screenshot
// stager drives it with synthetic controls, so the shots are real play.

import { BEST_KEY, RESOURCES, SHIP, STATION, WORLD } from './config.js';
import { atStation, createWorld, insideStorm, planetInReach, surveyedCount, updateWorld } from './world.js';

/** A fresh run: ship parked at Beacon Station, tanks full, log open. */
export function createGame(seed = 7) {
  const game = {
    seed,
    world: createWorld(seed),
    ship: null,
    screen: 'title',
    ore: 0,
    credits: 0,
    findings: 0,
    log: [],
    message: '',
    messageAge: 99,
    time: 0,
    autopilot: null,
    hint: '',
    surveyTarget: null,
    surveyProgress: 0,
    strandedTimer: 0,
    loseReason: '',
    best: 0,
    bestSurveys: 0,
    minedTotal: 0,
  };
  resetGame(game);
  try {
    const best = JSON.parse(localStorage.getItem(BEST_KEY) ?? 'null');
    if (best) {
      game.best = best.ore ?? 0;
      game.bestSurveys = best.surveys ?? 0;
    }
  } catch {
    // A browser that refuses storage just shows no best run.
  }
  return game;
}

/** Restart the run from scratch, keeping the best-run record. */
export function resetGame(game) {
  game.world = createWorld(game.seed);
  game.ship = {
    x: STATION.x + 120,
    y: STATION.y,
    vx: 0,
    vy: 0,
    angle: 0,
    fuel: RESOURCES.fuelMax,
    hull: RESOURCES.hullMax,
    thrusting: false,
    invulnerable: 0,
  };
  game.ore = 0;
  game.credits = 0;
  game.findings = 0;
  game.log = [];
  game.message = '';
  game.messageAge = 99;
  game.time = 0;
  game.autopilot = null;
  game.hint = '';
  game.surveyTarget = null;
  game.surveyProgress = 0;
  game.strandedTimer = 0;
  game.loseReason = '';
  game.minedTotal = 0;
  addLog(game, 'Launched from Beacon Station.');
  addLog(game, 'Goal: survey 6 planets, hold 40 ore.');
}

/** One line in the discovery log, stamped with the mission clock. */
export function addLog(game, text) {
  const stamp = formatClock(game.time);
  game.log.push(`${stamp}  ${text}`);
  if (game.log.length > 40) game.log.splice(0, game.log.length - 40);
}

/** A big centre message that fades after a few seconds. */
export function setMessage(game, text) {
  game.message = text;
  game.messageAge = 0;
}

/**
 * Step the playing game one fixed step. `controls` is the frame's input,
 * already translated from keys or from the screenshot autopilot:
 * { thrust, left, right, brake, interactHeld, interactTap, refuelTap }.
 * Returns nothing; the game state is the result.
 */
export function stepGame(game, controls, dt, sound) {
  const ship = game.ship;
  game.time += dt;
  game.messageAge += dt;
  if (ship.invulnerable > 0) ship.invulnerable -= dt;
  updateWorld(game.world, dt);

  const manual = controls.thrust || controls.left || controls.right || controls.brake;
  if (manual) game.autopilot = null;

  // --- steering: manual keys, or the autopilot when the player clicked ---
  if (controls.left) ship.angle -= SHIP.turn * dt;
  if (controls.right) ship.angle += SHIP.turn * dt;
  if (game.autopilot && !manual) {
    const dx = game.autopilot.x - ship.x;
    const dy = game.autopilot.y - ship.y;
    const dist = Math.hypot(dx, dy);
    const want = Math.atan2(dy, dx);
    let diff = want - ship.angle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    ship.angle += Math.max(-SHIP.turn * dt, Math.min(SHIP.turn * dt, diff));
    if (dist < 40) {
      game.autopilot = null;
    } else if (dist < 260) {
      // Final approach: ease off and let the ship settle instead of
      // screaming past its destination and orbiting it forever.
      ship.vx *= Math.exp(-1.2 * dt);
      ship.vy *= Math.exp(-1.2 * dt);
      if (Math.abs(diff) < 0.5 && ship.fuel > 0 && Math.hypot(ship.vx, ship.vy) < 120) {
        controls.thrust = true;
      }
    } else if (Math.abs(diff) < 0.5 && ship.fuel > 0) {
      controls.thrust = true;
    }
  }

  // --- thrust, drag and the fuel it burns ---
  ship.thrusting = false;
  if (controls.thrust && ship.fuel > 0 && game.surveyTarget === null) {
    ship.vx += Math.cos(ship.angle) * SHIP.thrust * dt;
    ship.vy += Math.sin(ship.angle) * SHIP.thrust * dt;
    ship.fuel = Math.max(0, ship.fuel - RESOURCES.fuelThrustDrain * dt);
    ship.thrusting = true;
    if (sound && Math.random() < 0.12) sound.thrust();
  }
  if (controls.brake) {
    const sp = Math.hypot(ship.vx, ship.vy);
    if (sp > 0) {
      const cut = Math.min(sp, SHIP.brake * dt);
      ship.vx -= (ship.vx / sp) * cut;
      ship.vy -= (ship.vy / sp) * cut;
      ship.fuel = Math.max(0, ship.fuel - RESOURCES.fuelBrakeDrain * dt);
    }
  }
  const drag = Math.exp(-SHIP.drag * dt);
  ship.vx *= drag;
  ship.vy *= drag;
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > SHIP.maxSpeed) {
    ship.vx = (ship.vx / speed) * SHIP.maxSpeed;
    ship.vy = (ship.vy / speed) * SHIP.maxSpeed;
  }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  ship.x = Math.max(20, Math.min(WORLD.width - 20, ship.x));
  ship.y = Math.max(20, Math.min(WORLD.height - 20, ship.y));
  if (ship.x <= 20 || ship.x >= WORLD.width - 20) ship.vx *= -0.4;
  if (ship.y <= 20 || ship.y >= WORLD.height - 20) ship.vy *= -0.4;

  // --- asteroids: a hit costs hull and throws the ship off course ---
  for (const rock of game.world.asteroids) {
    const d = Math.hypot(rock.x - ship.x, rock.y - ship.y);
    if (d < rock.radius + SHIP.radius && ship.invulnerable <= 0) {
      ship.hull = Math.max(0, ship.hull - RESOURCES.asteroidDamage);
      ship.invulnerable = 1.5;
      const nx = (ship.x - rock.x) / (d || 1);
      const ny = (ship.y - rock.y) / (d || 1);
      ship.vx = nx * 220;
      ship.vy = ny * 220;
      addLog(game, `Asteroid strike! Hull ${Math.round(ship.hull)}%.`);
      setMessage(game, '⚠ ASTEROID STRIKE — HULL DAMAGED');
      if (sound) sound.play('alarm');
    }
  }

  // --- the pulsar storm drains hull while the ship sits inside it ---
  if (insideStorm(game.world, ship.x, ship.y)) {
    ship.hull = Math.max(0, ship.hull - RESOURCES.stormHullDrain * dt);
  }

  // --- planets: survey, then mine the deposit while E is held ---
  const near = planetInReach(game.world, ship.x, ship.y);
  if (game.surveyTarget !== null) {
    const target = game.surveyTarget;
    game.surveyProgress += dt;
    ship.vx *= Math.exp(-4 * dt);
    ship.vy *= Math.exp(-4 * dt);
    if (game.surveyProgress >= RESOURCES.surveySeconds) {
      finishSurvey(game, target, sound);
      game.surveyTarget = null;
      game.surveyProgress = 0;
    }
  } else if (near !== null) {
    if (!near.surveyed && controls.interactTap) {
      game.surveyTarget = near;
      game.surveyProgress = 0;
      setMessage(game, `Surveying ${near.name}…`);
    } else if (near.surveyed && near.deposit > 0 && controls.interactHeld) {
      // Hold station while mining: the ship brakes to a stop over the deposit.
      ship.vx *= Math.exp(-4 * dt);
      ship.vy *= Math.exp(-4 * dt);
      const take = Math.min(near.deposit, RESOURCES.mineRate * dt);
      near.deposit -= take;
      game.ore += take;
      game.minedTotal += take;
      if (near.deposit <= 0) {
        addLog(game, `${near.name}'s deposit is mined out.`);
        setMessage(game, `${near.name} mined out`);
      }
    }
  }

  // --- Beacon Station: tanks refill while docked; R sells the ore ---
  if (atStation(game.world, ship.x, ship.y)) {
    ship.fuel = Math.min(RESOURCES.fuelMax, ship.fuel + RESOURCES.refuelRate * dt);
    if (controls.refuelTap) {
      const sold = Math.floor(game.ore);
      if (sold > 0) {
        game.credits += sold * 5;
        addLog(game, `Sold ${sold} ore (+${sold * 5} cr).`);
        setMessage(game, `◈ ORE SOLD · +${sold * 5} CR`);
        if (sound) sound.play('dock');
      }
      game.ore = 0;
    }
  }

  // --- the hint line: what the player can do right here, right now ---
  if (game.surveyTarget !== null) {
    game.hint = `Surveying ${game.surveyTarget.name}… ${Math.round((game.surveyProgress / RESOURCES.surveySeconds) * 100)}%`;
  } else if (near !== null && !near.surveyed) {
    game.hint = `Press E to survey ${near.name} — ${near.blurb}`;
  } else if (near !== null && near.surveyed && near.deposit > 0) {
    game.hint = `Hold E to mine ${near.name} — ${Math.floor(near.deposit)} ore left in the deposit`;
  } else if (near !== null) {
    game.hint = `${near.name} surveyed — deposit mined out. On to the next world.`;
  } else if (atStation(game.world, ship.x, ship.y)) {
    game.hint = 'Docked at Beacon Station — refuelling… press R to sell ore';
  } else if (ship.fuel < 15) {
    game.hint = '⚠ FUEL LOW — refuel at Beacon Station (R) or mine ice on Glacies';
  } else if (game.autopilot !== null) {
    game.hint = 'Autopilot engaged — click anywhere to take the helm';
  } else {
    game.hint = 'W thrust · A/D steer · S brake · E survey/mine · click a planet to fly there';
  }

  // --- stranded on empty tanks, or hull gone: the run ends ---
  if (ship.fuel <= 0 && !atStation(game.world, ship.x, ship.y)) {
    game.strandedTimer += dt;
    game.hint = `⚠ TANKS EMPTY — rescue beacon fails in ${Math.max(0, RESOURCES.strandedSeconds - game.strandedTimer).toFixed(0)}s`;
    if (game.strandedTimer >= RESOURCES.strandedSeconds) {
      endRun(game, false, 'Out of fuel, adrift in the dark. The rescue beacon went quiet.');
    }
  } else {
    game.strandedTimer = 0;
  }
  if (ship.hull <= 0) {
    endRun(game, false, 'Hull breached. The Prospector breaks apart among the stars.');
  }

  // --- the win: every world surveyed and the hold full of ore ---
  if (game.findings >= 6 && game.ore >= RESOURCES.winOre && game.screen === 'play') {
    endRun(game, true, '');
  }
}

/** A survey completes: the planet is charted, the hold fills, the log grows. */
function finishSurvey(game, planet, sound) {
  planet.surveyed = true;
  game.findings = surveyedCount(game.world);
  if (planet.kind === 'ice') {
    const gain = Math.min(RESOURCES.mineFuelFromIce, RESOURCES.fuelMax - game.ship.fuel);
    game.ship.fuel += gain;
    game.ore += planet.ore;
    addLog(game, `${planet.name} surveyed: +${Math.round(gain)} fuel, +${planet.ore} ore.`);
    setMessage(game, `${planet.name} SURVEYED · +${Math.round(gain)} FUEL · +${planet.ore} ORE`);
  } else if (planet.kind === 'relic') {
    game.ore += planet.ore;
    addLog(game, `${planet.name} surveyed: relic! +${planet.ore} ore.`);
    setMessage(game, `${planet.name} SURVEYED · RELIC FOUND · +${planet.ore} ORE`);
  } else {
    game.ore += planet.ore;
    addLog(game, `${planet.name} surveyed: +${planet.ore} ore.`);
    setMessage(game, `${planet.name} SURVEYED · +${planet.ore} ORE`);
  }
  if (sound) sound.play('survey');
}

/** Close the run, won or lost, and remember the best run. */
function endRun(game, won, reason) {
  game.screen = won ? 'won' : 'lost';
  game.loseReason = reason;
  const bestOre = Math.max(game.best, Math.floor(game.ore));
  const bestSurveys = Math.max(game.bestSurveys, game.findings);
  if (bestOre !== game.best || bestSurveys !== game.bestSurveys) {
    game.best = bestOre;
    game.bestSurveys = bestSurveys;
    try {
      localStorage.setItem(BEST_KEY, JSON.stringify({ ore: bestOre, surveys: bestSurveys }));
    } catch {
      // Storage refused: the run still counts on screen.
    }
  }
}

function formatClock(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `T+${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
