// Procedural star map: background stars, nebulae, and planet placement.
import { WORLD_SIZE, STAR_COUNT, PLANET_COUNT, NEBULA_COUNT, PLANET_TYPES } from './config.js';

export function generateStarMap(rand) {
  const stars = [];
  for (let i = 0; i < STAR_COUNT; i++) {
    stars.push({
      x: rand.range(-WORLD_SIZE, WORLD_SIZE),
      y: rand.range(-WORLD_SIZE, WORLD_SIZE),
      size: rand.range(0.5, 2.5),
      brightness: rand.range(0.3, 1.0),
      twinkleSpeed: rand.range(0.5, 3.0),
      twinklePhase: rand.range(0, Math.PI * 2),
    });
  }

  const nebulae = [];
  for (let i = 0; i < NEBULA_COUNT; i++) {
    nebulae.push({
      x: rand.range(-WORLD_SIZE * 0.8, WORLD_SIZE * 0.8),
      y: rand.range(-WORLD_SIZE * 0.8, WORLD_SIZE * 0.8),
      radius: rand.range(300, 800),
      hue: rand.range(0, 360),
      opacity: rand.range(0.03, 0.08),
    });
  }

  const planets = [];
  const minDist = 400;
  for (let i = 0; i < PLANET_COUNT; i++) {
    let x, y, attempts = 0;
    do {
      x = rand.range(-WORLD_SIZE * 0.85, WORLD_SIZE * 0.85);
      y = rand.range(-WORLD_SIZE * 0.85, WORLD_SIZE * 0.85);
      attempts++;
    } while (attempts < 50 && planets.some(p => Math.hypot(p.x - x, p.y - y) < minDist));

    const type = rand.pick(PLANET_TYPES);
    const size = rand.range(20, 55);
    const discovered = false;
    const resource = rand.pick(type.resources);
    const value = rand.int(10, 100);
    const name = generateName(rand);

    planets.push({
      x, y, size, type, discovered, resource, value, name,
      orbitAngle: rand.range(0, Math.PI * 2),
      orbitSpeed: rand.range(0.1, 0.4),
      moons: rand.int(0, 3),
      hasAtmosphere: rand() > 0.4,
    });
  }

  return { stars, nebulae, planets };
}

const PREFIXES = ['Kepler', 'Proxima', 'HD', 'Gliese', 'Wolf', 'Tau', 'Ross', 'Lacaille', 'Barnard', 'Sirius', 'Vega', 'Altair', 'Rigel', 'Deneb', 'Polaris', 'Antares', 'Betelgeuse', 'Arcturus'];
const SUFFIXES = ['Prime', 'Major', 'Minor', 'Alpha', 'Beta', 'Gamma', 'Delta', 'IX', 'IV', 'VII', 'II', 'III', 'V', 'VI', 'VIII'];

function generateName(rand) {
  const prefix = rand.pick(PREFIXES);
  const num = rand.int(100, 9999);
  const suffix = rand() > 0.5 ? ' ' + rand.pick(SUFFIXES) : '';
  return `${prefix}-${num}${suffix}`;
}
