// Starlight Prospector — everything the eye sees: the star map, the ship,
// the planets, the HUD with its resource figures, the discovery log, the
// minimap and the title / win / game-over screens. No rules live here.

import { PALETTE, RESOURCES, WORLD } from './config.js';
import { insideStorm } from './world.js';

/** Screen names, shared with main.js so shots can name one. */
export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_WON = 'won';
export const SCREEN_LOST = 'lost';

/** Draw one frame of `game` into `ctx` at the canvas size `w` x `h`. */
export function drawGame(ctx, w, h, game) {
  const { world, ship } = game;
  ctx.fillStyle = PALETTE.space;
  ctx.fillRect(0, 0, w, h);

  const camX = clamp(ship.x - w / 2, 0, Math.max(0, WORLD.width - w));
  const camY = clamp(ship.y - h / 2, 0, Math.max(0, WORLD.height - h));
  ctx.save();
  ctx.translate(-camX, -camY);

  drawStarfield(ctx, world, camX, camY, w, h);
  const showLabels = game.screen === SCREEN_PLAY || game.screen === SCREEN_PAUSED;
  drawStorm(ctx, world, showLabels);
  drawStation(ctx, world, showLabels);
  for (const planet of world.planets) drawPlanet(ctx, planet, world.time, showLabels);
  for (const rock of world.asteroids) drawAsteroid(ctx, rock);
  if (game.autopilot) drawWaypoint(ctx, game.autopilot);
  if (game.screen === SCREEN_PLAY || game.screen === SCREEN_PAUSED) drawShip(ctx, ship, game);
  ctx.restore();

  drawWorldFrame(ctx, w, h);
  if (game.screen === SCREEN_PLAY || game.screen === SCREEN_PAUSED) {
    drawHud(ctx, w, game);
    drawLog(ctx, w, h, game);
    drawMinimap(ctx, w, h, game);
    drawHint(ctx, w, h, game);
  }
  if (game.screen === SCREEN_PLAY || game.screen === SCREEN_PAUSED) drawMessage(ctx, w, game);
  if (game.screen === SCREEN_TITLE) drawTitle(ctx, w, h, game);
  if (game.screen === SCREEN_PAUSED) drawPaused(ctx, w, h);
  if (game.screen === SCREEN_WON) drawEndScreen(ctx, w, h, game, true);
  if (game.screen === SCREEN_LOST) drawEndScreen(ctx, w, h, game, false);
}

function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v));
}

/** Three parallax star layers, twinkling gently with world time. */
function drawStarfield(ctx, world, camX, camY, w, h) {
  for (const star of world.stars) {
    const px = star.x - camX * (0.2 + star.layer * 0.25);
    const py = star.y - camY * (0.2 + star.layer * 0.25);
    if (px < -4 || px > w + 4 || py < -4 || py > h + 4) continue;
    const tw = 0.55 + 0.45 * Math.sin(world.time * 1.4 + star.twinkle);
    ctx.globalAlpha = tw * (0.5 + star.layer * 0.25);
    ctx.fillStyle = star.layer === 2 ? '#cfe6ff' : '#ffffff';
    ctx.beginPath();
    ctx.arc(px, py, star.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/** The pulsar storm: a pulsing red ring with a warning label. */
function drawStorm(ctx, world, showLabels) {
  const { x, y, radius, pulse } = world.storm;
  const alpha = 0.10 + 0.05 * Math.sin(pulse * 2);
  ctx.fillStyle = `rgba(255, 80, 80, ${alpha})`;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 107, 107, 0.7)';
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  if (!showLabels) return;
  ctx.fillStyle = '#ff9b9b';
  ctx.font = `bold 14px ${PALETTE.mono}`;
  ctx.textAlign = 'center';
  ctx.fillText('⚠ PULSAR STORM — HULL DRAIN', x, y - radius - 10);
}

/** Beacon Station: a hub with a slowly turning dock ring. */
function drawStation(ctx, world, showLabels) {
  const s = world.station;
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.fillStyle = '#1b2a44';
  ctx.strokeStyle = '#59d6ff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, s.radius * 0.55, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.rotate(world.station.ringAngle);
  ctx.beginPath();
  ctx.arc(0, 0, s.radius * 0.9, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2;
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(Math.cos(a) * s.radius * 0.9, Math.sin(a) * s.radius * 0.9, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  if (!showLabels) return;
  ctx.fillStyle = '#e8f1ff';
  ctx.font = `bold 14px ${PALETTE.mono}`;
  ctx.textAlign = 'center';
  ctx.fillText('BEACON STATION', s.x, s.y - s.radius - 14);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `12px ${PALETTE.mono}`;
  ctx.fillText('dock here to refuel · sell ore', s.x, s.y - s.radius + 2);
}

/** One planet: gradient globe, surface bands and craters, optional ring. */
function drawPlanet(ctx, planet, time, showLabels) {
  const { x, y, radius: r } = planet;
  if (planet.ring) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.4);
    ctx.strokeStyle = planet.accent;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.7, r * 0.42, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    ctx.globalAlpha = 1;
  }
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  g.addColorStop(0, planet.color);
  g.addColorStop(1, planet.dark);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (const band of planet.bands) {
    ctx.fillRect(x - r, y + band.y * r, r * 2, band.h * r);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  for (const c of planet.craters) {
    ctx.beginPath();
    ctx.arc(x + c.x * r, y + c.y * r, c.r * r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y - r * 0.35, r * 0.55, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = planet.surveyed ? PALETTE.green : planet.accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, r + 2, 0, Math.PI * 2);
  ctx.stroke();
  if (!showLabels) return;
  ctx.font = `bold 15px ${PALETTE.mono}`;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(planet.name.toUpperCase(), x, y - r - 12);
  ctx.font = `12px ${PALETTE.mono}`;
  ctx.fillStyle = planet.surveyed ? PALETTE.green : PALETTE.accent;
  const tag = planet.surveyed
    ? `✓ SURVEYED · ${planet.kind === 'ice' ? 'ice → fuel' : `${Math.floor(planet.deposit)} ore left`}`
    : `${planet.kind === 'ice' ? 'ice world' : `${planet.ore} ore`} · press E to survey`;
  ctx.fillText(tag, x, y + r + 18);
}

/** One tumbling asteroid, drawn from its seeded polygon. */
function drawAsteroid(ctx, rock) {
  ctx.save();
  ctx.translate(rock.x, rock.y);
  ctx.rotate(rock.rot);
  ctx.fillStyle = '#6b7280';
  ctx.strokeStyle = '#9aa3b2';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  rock.verts.forEach((v, i) => {
    const px = Math.cos(v.a) * v.r * rock.radius;
    const py = Math.sin(v.a) * v.r * rock.radius;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/** The autopilot's destination: a pulsing marker and a dotted line. */
function drawWaypoint(ctx, target) {
  ctx.save();
  ctx.strokeStyle = PALETTE.cyan;
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.arc(target.x, target.y, 18 + 4 * Math.sin(Date.now() / 300), 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(target.x - 26, target.y);
  ctx.lineTo(target.x + 26, target.y);
  ctx.moveTo(target.x, target.y - 26);
  ctx.lineTo(target.x, target.y + 26);
  ctx.stroke();
  ctx.restore();
}

/** The ship: a dart silhouette with a cockpit, flame while thrusting. */
function drawShip(ctx, ship, game) {
  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle);
  if (ship.thrusting) {
    const flick = 14 + Math.random() * 10;
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.moveTo(-12, 6);
    ctx.lineTo(-12 - flick, 0);
    ctx.lineTo(-12, -6);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#dfe9ff';
  ctx.strokeStyle = '#59d6ff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(18, 0);
  ctx.lineTo(-12, 10);
  ctx.lineTo(-6, 0);
  ctx.lineTo(-12, -10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#59d6ff';
  ctx.beginPath();
  ctx.arc(4, 0, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (ship.invulnerable > 0) {
    ctx.strokeStyle = `rgba(123, 228, 149, ${0.5 + 0.5 * Math.sin(ship.invulnerable * 12)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ship.x, ship.y, 24, 0, Math.PI * 2);
    ctx.stroke();
  }
}

/** A thin frame around the explored map's edge, so the border reads. */
function drawWorldFrame(ctx, w, h) {
  ctx.strokeStyle = 'rgba(89, 214, 255, 0.15)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, w - 2, h - 2);
}

/** The top HUD bar: fuel, hull, ore, credits, findings and the mission clock. */
function drawHud(ctx, w, game) {
  const { ship, ore, credits, findings, world, time } = game;
  ctx.fillStyle = PALETTE.panel;
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1;
  ctx.fillRect(0, 0, w, 54);
  ctx.beginPath();
  ctx.moveTo(0, 54.5);
  ctx.lineTo(w, 54.5);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  bar(ctx, 16, 12, 170, 12, ship.fuel / RESOURCES.fuelMax, PALETTE.fuel, 'FUEL');
  bar(ctx, 16, 32, 170, 12, ship.hull / RESOURCES.hullMax, PALETTE.hull, 'HULL');
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 15px ${PALETTE.mono}`;
  ctx.fillText(`⛏ ORE ${Math.floor(ore)}`, 260, 18);
  ctx.fillText(`◈ ${credits} CR`, 260, 38);
  ctx.fillStyle = PALETTE.cyan;
  ctx.fillText(`✦ SURVEYED ${findings} / 6`, 390, 18);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `13px ${PALETTE.mono}`;
  ctx.fillText(`GOAL: survey all 6 planets · hold ${RESOURCES.winOre} ore`, 390, 38);
  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 15px ${PALETTE.mono}`;
  ctx.fillText(`T+ ${formatTime(time)}`, w - 16, 18);
  ctx.fillStyle = insideStorm(world, ship.x, ship.y) ? PALETTE.red : PALETTE.muted;
  ctx.font = `13px ${PALETTE.mono}`;
  ctx.fillText(insideStorm(world, ship.x, ship.y) ? '⚠ IN PULSAR STORM' : 'THE REACH · SECTOR 7G', w - 16, 38);
  ctx.textBaseline = 'alphabetic';
}

function bar(ctx, x, y, width, height, frac, color, label) {
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(x + 52, y, width, height);
  ctx.fillStyle = color;
  ctx.fillRect(x + 52, y, Math.max(0, Math.min(1, frac)) * width, height);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 11px ${PALETTE.mono}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x, y + height / 2);
  ctx.textBaseline = 'alphabetic';
}

/** The discovery log: the last findings, newest on top, right side. */
function drawLog(ctx, w, h, game) {
  const width = 352;
  const x = w - width - 14;
  const y = 66;
  const rows = game.log.slice(-7);
  const height = 30 + rows.length * 20;
  ctx.fillStyle = PALETTE.panel;
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.fillRect(x, y, width, height);
  ctx.strokeRect(x + 0.5, y + 0.5, width, height);
  ctx.fillStyle = PALETTE.accent;
  ctx.font = `bold 13px ${PALETTE.mono}`;
  ctx.textAlign = 'left';
  ctx.fillText('▤ DISCOVERY LOG', x + 12, y + 20);
  ctx.font = `12px ${PALETTE.mono}`;
  rows.forEach((entry, i) => {
    ctx.fillStyle = i === rows.length - 1 ? PALETTE.text : PALETTE.muted;
    ctx.fillText(truncate(ctx, entry, width - 24), x + 12, y + 44 + i * 20);
  });
}

function truncate(ctx, text, maxWidth) {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let out = text;
  while (out.length > 4 && ctx.measureText(`${out}…`).width > maxWidth) out = out.slice(0, -1);
  return `${out}…`;
}

/** The minimap: the whole Reach shrunk into the bottom-right corner. */
function drawMinimap(ctx, w, h, game) {
  const mw = 190;
  const mh = Math.round((mw * WORLD.height) / WORLD.width);
  const x = w - mw - 14;
  const y = h - mh - 14;
  const sx = mw / WORLD.width;
  const sy = mh / WORLD.height;
  ctx.fillStyle = PALETTE.panel;
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.fillRect(x, y, mw, mh);
  ctx.strokeRect(x + 0.5, y + 0.5, mw, mh);
  ctx.fillStyle = 'rgba(255,107,107,0.25)';
  ctx.beginPath();
  ctx.arc(x + game.world.storm.x * sx, y + game.world.storm.y * sy, game.world.storm.radius * sx, 0, Math.PI * 2);
  ctx.fill();
  for (const planet of game.world.planets) {
    ctx.fillStyle = planet.surveyed ? PALETTE.green : planet.color;
    ctx.beginPath();
    ctx.arc(x + planet.x * sx, y + planet.y * sy, Math.max(3, planet.radius * sx), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.cyan;
  ctx.beginPath();
  ctx.arc(x + game.world.station.x * sx, y + game.world.station.y * sy, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x + game.ship.x * sx, y + game.ship.y * sy, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `11px ${PALETTE.mono}`;
  ctx.textAlign = 'left';
  ctx.fillText('MAP', x + 4, y - 5);
}

/** The contextual hint line at the bottom: what the player can do right now. */
function drawHint(ctx, w, h, game) {
  const hint = game.hint;
  if (!hint) return;
  ctx.font = `bold 14px ${PALETTE.mono}`;
  const tw = ctx.measureText(hint).width;
  const x = (w - tw) / 2 - 14;
  ctx.fillStyle = 'rgba(8, 16, 32, 0.85)';
  ctx.fillRect(x, h - 40, tw + 28, 28);
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.strokeRect(x + 0.5, h - 39.5, tw + 28, 28);
  ctx.fillStyle = PALETTE.accent;
  ctx.textAlign = 'center';
  ctx.fillText(hint, w / 2, h - 21);
  ctx.textAlign = 'left';
}

/** A transient centre message ("Survey complete! +12 ore"). */
function drawMessage(ctx, w, game) {
  if (!game.message || game.messageAge > 3.2) return;
  const alpha = game.messageAge < 2.4 ? 1 : 1 - (game.messageAge - 2.4) / 0.8;
  ctx.globalAlpha = alpha;
  ctx.font = `bold 22px ${PALETTE.mono}`;
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.accent;
  ctx.fillText(game.message, w / 2, 96);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

/** The title screen: name, premise, controls, goal. */
function drawTitle(ctx, w, h, game) {
  dim(ctx, w, h);
  const cx = w / 2;
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.accent;
  ctx.font = `bold 54px ${PALETTE.mono}`;
  ctx.fillText('STARLIGHT', cx, h / 2 - 118);
  ctx.fillStyle = PALETTE.cyan;
  ctx.fillText('PROSPECTOR', cx, h / 2 - 62);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `17px ${PALETTE.mono}`;
  ctx.fillText('Chart the Reach. Survey six strange worlds. Bring home the ore.', cx, h / 2 - 22);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `15px ${PALETTE.mono}`;
  const lines = [
    'W / ↑  thrust      A D / ← →  steer      S / ↓  brake',
    'E  survey & mine a planet      R  sell ore at Beacon Station',
    'Click a planet to autopilot there · click space to set a waypoint',
    'Dock at Beacon Station to refuel — mind the asteroids and the storm.',
    '',
    `GOAL: survey all 6 planets and hold ${RESOURCES.winOre} ore aboard.`,
    `BEST RUN: ${game.best} ore · ${game.bestSurveys} / 6 surveyed`,
  ];
  lines.forEach((line, i) => ctx.fillText(line, cx, h / 2 + 14 + i * 24));
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 19px ${PALETTE.mono}`;
  ctx.fillText('— press ENTER or click to launch —', cx, h / 2 + 14 + lines.length * 24 + 12);
  ctx.textAlign = 'left';
}

function drawPaused(ctx, w, h) {
  dim(ctx, w, h);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 34px ${PALETTE.mono}`;
  ctx.fillText('PAUSED', w / 2, h / 2 - 8);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `16px ${PALETTE.mono}`;
  ctx.fillText('press P to resume · M to mute', w / 2, h / 2 + 26);
  ctx.textAlign = 'left';
}

/** The win and game-over screens, with the run's numbers. */
function drawEndScreen(ctx, w, h, game, won) {
  dim(ctx, w, h, 0.84);
  const cx = w / 2;
  ctx.textAlign = 'center';
  ctx.fillStyle = won ? PALETTE.green : PALETTE.red;
  ctx.font = `bold 44px ${PALETTE.mono}`;
  ctx.fillText(won ? '★ THE REACH IS CHARTED ★' : '✖ SIGNAL LOST', cx, h / 2 - 96);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `18px ${PALETTE.mono}`;
  ctx.fillText(
    won
      ? 'Every world surveyed, the hold full of ore. Beacon Station welcomes you home.'
      : game.loseReason,
    cx, h / 2 - 56,
  );
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `16px ${PALETTE.mono}`;
  const rows = [
    `Planets surveyed: ${game.findings} / 6`,
    `Ore aboard: ${Math.floor(game.ore)}   ·   Credits earned: ${game.credits}`,
    `Mission time: ${formatTime(game.time)}   ·   Hull left: ${Math.max(0, Math.round(game.ship.hull))}%`,
  ];
  rows.forEach((row, i) => ctx.fillText(row, cx, h / 2 - 14 + i * 26));
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 19px ${PALETTE.mono}`;
  ctx.fillText('— press ENTER to fly again —', cx, h / 2 + 84);
  ctx.textAlign = 'left';
}

function dim(ctx, w, h, alpha = 0.72) {
  ctx.fillStyle = `rgba(3, 5, 12, ${alpha})`;
  ctx.fillRect(0, 0, w, h);
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
