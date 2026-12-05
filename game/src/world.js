// Starlight Prospector — the Reach itself: starfield layers, planets with
// survey state, the drifting asteroid belt, the station and the pulsar storm.
// Nothing here reads input or draws; it only builds and steps the world.

import { ASTEROID_BELT, PLANET_DEFS, STATION, STORM, WORLD } from './config.js';
import { hashString, mulberry32, range, rangeInt } from './random.js';

/** Build a fresh world from a seed. The same seed builds the same Reach. */
export function createWorld(seed) {
  const rng = mulberry32(seed);
  const stars = [];
  for (let layer = 0; layer < 3; layer += 1) {
    const count = [260, 160, 90][layer];
    for (let i = 0; i < count; i += 1) {
      stars.push({
        x: rng() * WORLD.width,
        y: rng() * WORLD.height,
        layer,
        size: [1, 1.6, 2.4][layer] * (0.6 + rng() * 0.8),
        twinkle: rng() * Math.PI * 2,
      });
    }
  }

  const planets = PLANET_DEFS.map((def) => {
    const prng = mulberry32(hashString(def.id));
    const craters = [];
    for (let i = 0; i < 9; i += 1) {
      const angle = prng() * Math.PI * 2;
      const dist = prng() * 0.62;
      craters.push({
        x: Math.cos(angle) * dist,
        y: Math.sin(angle) * dist,
        r: 0.06 + prng() * 0.12,
      });
    }
    const bands = [];
    for (let i = 0; i < 4; i += 1) bands.push({ y: -0.6 + i * 0.4 + prng() * 0.15, h: 0.08 + prng() * 0.12 });
    return {
      ...def,
      surveyed: false,
      deposit: def.ore,
      craters,
      bands,
      ring: def.id === 'aquaris' || def.id === 'rustfall',
      spin: prng() * Math.PI * 2,
    };
  });

  const asteroids = [];
  for (let i = 0; i < ASTEROID_BELT.count; i += 1) {
    const arng = mulberry32(seed * 31 + i * 7919);
    const verts = [];
    const n = rangeInt(arng, 7, 10);
    for (let v = 0; v < n; v += 1) {
      const a = (v / n) * Math.PI * 2;
      verts.push({ a, r: 0.7 + arng() * 0.6 });
    }
    asteroids.push({
      x: ASTEROID_BELT.x + arng() * ASTEROID_BELT.width,
      y: ASTEROID_BELT.y + arng() * ASTEROID_BELT.height,
      vx: range(arng, -14, 14),
      vy: range(arng, -14, 14),
      radius: range(arng, 12, 26),
      rot: arng() * Math.PI * 2,
      spin: range(arng, -0.5, 0.5),
      verts,
    });
  }

  return {
    seed,
    stars,
    planets,
    asteroids,
    station: { ...STATION, ringAngle: 0 },
    storm: { ...STORM, pulse: 0 },
    time: 0,
  };
}

/** Step the drifting parts of the world: asteroids, the station ring, the storm. */
export function updateWorld(world, dt) {
  world.time += dt;
  world.station.ringAngle += dt * 0.4;
  world.storm.pulse = (world.storm.pulse + dt) % (Math.PI * 2);
  for (const rock of world.asteroids) {
    rock.x += rock.vx * dt;
    rock.y += rock.vy * dt;
    rock.rot += rock.spin * dt;
    if (rock.x < 0) rock.x += WORLD.width;
    if (rock.x > WORLD.width) rock.x -= WORLD.width;
    if (rock.y < 0) rock.y += WORLD.height;
    if (rock.y > WORLD.height) rock.y -= WORLD.height;
  }
}

/** The nearest planet within docking reach of a point, or null. */
export function planetInReach(world, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const planet of world.planets) {
    const d = Math.hypot(planet.x - x, planet.y - y) - planet.radius;
    if (d < bestDist) {
      bestDist = d;
      best = planet;
    }
  }
  return bestDist < 70 ? best : null;
}

/** True while a point sits inside the pulsar storm. */
export function insideStorm(world, x, y) {
  return Math.hypot(world.storm.x - x, world.storm.y - y) < world.storm.radius;
}

/** True while a point sits within the station's dock ring. */
export function atStation(world, x, y) {
  return Math.hypot(world.station.x - x, world.station.y - y) < world.station.dockRange;
}

/** How many planets have been surveyed so far. */
export function surveyedCount(world) {
  return world.planets.filter((p) => p.surveyed).length;
}
