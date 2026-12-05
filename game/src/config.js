// Starlight Prospector — every tuning number, colour and place in one file.
// The world is a fixed 4200 x 3200 star map; the renderer follows the ship,
// so no rule below depends on the screen size.

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

/** Size of the star map the ship explores. */
export const WORLD = { width: 4200, height: 3200 };

export const SHIP = {
  radius: 14,
  thrust: 170,
  turn: 3.6,
  maxSpeed: 340,
  drag: 0.18,
  brake: 240,
};

export const RESOURCES = {
  fuelMax: 100,
  fuelThrustDrain: 4,
  fuelBrakeDrain: 2,
  hullMax: 100,
  asteroidDamage: 16,
  asteroidBounce: 0.6,
  stormHullDrain: 5,
  surveySeconds: 2.0,
  mineRate: 3,
  mineFuelFromIce: 30,
  refuelRate: 25,
  /** Ore aboard when the win screen opens. */
  winOre: 40,
  /** Seconds of drifting on empty tanks before the rescue beacon gives up. */
  strandedSeconds: 8,
};

export const PALETTE = {
  space: '#04060f',
  panel: '#0a1226',
  panelEdge: '#2e4a6b',
  text: '#e8f1ff',
  muted: '#8fa3bd',
  accent: '#ffd166',
  cyan: '#59d6ff',
  green: '#7be495',
  red: '#ff6b6b',
  fuel: '#ffb347',
  hull: '#7be495',
  ore: '#ffd166',
  font: 'system-ui, -apple-system, "Segoe UI", sans-serif',
  mono: 'ui-monospace, "SF Mono", Menlo, Consolas, monospace',
};

/** Home base: Beacon Station sells ore and refuels the ship. */
export const STATION = {
  name: 'Beacon Station',
  x: 620,
  y: 1600,
  radius: 58,
  dockRange: 110,
};

/**
 * The six planets worth reaching. `kind` decides what a survey finds:
 * ore worlds pay ore, the ice world pays fuel, relic worlds pay ore plus a
 * story entry in the log. `ore` is the deposit a survey cracks open.
 */
export const PLANET_DEFS = [
  {
    id: 'ember', name: 'Ember', kind: 'ore', x: 1180, y: 720, radius: 62,
    color: '#e8542f', dark: '#7a2410', accent: '#ffb347', ore: 18,
    blurb: 'A lava world. Rivers of molten rock — and veins of raw ore.',
  },
  {
    id: 'verdania', name: 'Verdania', kind: 'relic', x: 2150, y: 520, radius: 74,
    color: '#3fae5a', dark: '#14532a', accent: '#a7f3c0', ore: 14,
    blurb: 'Jungle canopy over ruins. Something here was built, long ago.',
  },
  {
    id: 'rustfall', name: 'Rustfall', kind: 'ore', x: 3350, y: 880, radius: 58,
    color: '#c97b3d', dark: '#6b3a16', accent: '#f0c98c', ore: 16,
    blurb: 'A rust-red desert. Dunes hide rich ore beds under the sand.',
  },
  {
    id: 'glacies', name: 'Glacies', kind: 'ice', x: 3720, y: 2150, radius: 66,
    color: '#9fd8ff', dark: '#2b5f8a', accent: '#e6f7ff', ore: 10,
    blurb: 'Frozen oceans of water ice — crack it open and refuel.',
  },
  {
    id: 'aquaris', name: 'Aquaris', kind: 'ore', x: 2450, y: 2450, radius: 80,
    color: '#2f7fd0', dark: '#123a66', accent: '#7fd0ff', ore: 12,
    blurb: 'One endless ocean. Ore nodules litter the shallow reefs.',
  },
  {
    id: 'hollow', name: 'Hollow', kind: 'relic', x: 950, y: 2720, radius: 52,
    color: '#8d7fb8', dark: '#3c2f63', accent: '#d8cfff', ore: 20,
    blurb: 'A hollowed-out rock. The vault inside still hums.',
  },
];

/** The drifting rock belt between the inner planets and the outer ones. */
export const ASTEROID_BELT = {
  x: 1650, y: 1500, width: 900, height: 900, count: 26,
};

/** The pulsar storm: hull drains while the ship sits inside the ring. */
export const STORM = { x: 2900, y: 1650, radius: 260 };

/** Where the best run is kept between visits (this browser only). */
export const BEST_KEY = 'starlight-prospector.best';
