// Starlight Prospector — the loop: canvas setup, input translation, screen
// changes, the fixed-step simulation and the ?shot= scenes for screenshots.
// The rules live in engine.js; this file only runs them.

import { STEP, WORLD } from './config.js';
import { addLog, createGame, resetGame, stepGame } from './engine.js';
import { createInput } from './input.js';
import { drawGame, SCREEN_LOST, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WON } from './render.js';
import { stageShot } from './shots.js';
import { createSound } from './sound.js';
import { planetInReach } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = createInput(canvas);
const sound = createSound();
const game = createGame(7);

let width = 0;
let height = 0;

function resize() {
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width;
  canvas.height = height;
}

/** Translate the live keys into the controls object engine.js steps. */
function readControls() {
  return {
    thrust: input.any('KeyW', 'ArrowUp'),
    left: input.any('KeyA', 'ArrowLeft'),
    right: input.any('KeyD', 'ArrowRight'),
    brake: input.any('KeyS', 'ArrowDown'),
    interactHeld: input.any('KeyE'),
    interactTap: input.tap('KeyE'),
    refuelTap: input.tap('KeyR'),
  };
}

/** The camera transform drawGame uses, so a click maps back to world space. */
function camera() {
  return {
    x: Math.max(0, Math.min(Math.max(0, WORLD.width - width), game.ship.x - width / 2)),
    y: Math.max(0, Math.min(Math.max(0, WORLD.height - height), game.ship.y - height / 2)),
  };
}

/** A click flies the ship there: a planet, or a waypoint in open space. */
function handleClick() {
  if (!input.click()) return;
  const cam = camera();
  const wx = input.mouse.x + cam.x;
  const wy = input.mouse.y + cam.y;
  const planet = planetInReach(game.world, wx, wy)
    ?? game.world.planets.find((p) => Math.hypot(p.x - wx, p.y - wy) < p.radius + 60);
  if (planet !== undefined && planet !== null) {
    const d = Math.hypot(planet.x - game.ship.x, planet.y - game.ship.y) || 1;
    const edge = planet.radius + 55;
    game.autopilot = {
      x: planet.x - ((planet.x - game.ship.x) / d) * edge,
      y: planet.y - ((planet.y - game.ship.y) / d) * edge,
    };
  } else {
    game.autopilot = { x: wx, y: wy };
  }
}

function startRun() {
  resetGame(game);
  game.screen = SCREEN_PLAY;
}

let last = performance.now();
let accumulator = 0;

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;

  if (input.tap('KeyM')) {
    const muted = sound.toggleMute();
    addLog(game, `Sound ${muted ? 'muted' : 'on'}.`);
  }

  if (game.screen === SCREEN_TITLE) {
    if (input.tap('Enter') || input.tap('Space') || input.click()) {
      startRun();
    }
  } else if (game.screen === SCREEN_PLAY) {
    if (input.tap('KeyP') || input.tap('Escape')) {
      game.screen = SCREEN_PAUSED;
    } else {
      handleClick();
      accumulator += dt;
      while (accumulator >= STEP) {
        stepGame(game, readControls(), STEP, sound);
        accumulator -= STEP;
        if (game.screen !== SCREEN_PLAY) {
          accumulator = 0;
          break;
        }
      }
    }
  } else if (game.screen === SCREEN_PAUSED) {
    if (input.tap('KeyP') || input.tap('Escape') || input.tap('Enter')) game.screen = SCREEN_PLAY;
  } else if (game.screen === SCREEN_WON || game.screen === SCREEN_LOST) {
    if (input.tap('Enter') || input.tap('Space')) startRun();
  }

  drawGame(ctx, width, height, game);
  input.endFrame();
  requestAnimationFrame(frame);
}

// A screenshot scene (?shot=start|play|survey|end) stages the game once, at
// boot, from the same seed a player gets — the frame is real play.
const shot = new URLSearchParams(window.location.search).get('shot');
if (shot !== null) {
  game.screen = stageShot(shot, game);
}

window.addEventListener('resize', resize);
resize();
requestAnimationFrame(frame);

// A handle for playtesting: the live state, read-only from the console.
window.__starlight = { game, version: '1.0.0' };
