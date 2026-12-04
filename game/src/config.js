// Game constants: physics, world generation, UI layout, and tuning values.

export const STEP = 1 / 60;
export const SHIP_ACCEL = 280;
export const SHIP_FRICTION = 0.985;
export const SHIP_TURN_SPEED = 3.2;
export const SHIP_RADIUS = 12;
export const FUEL_MAX = 100;
export const FUEL_BURN_RATE = 8;
export const FUEL_SCAN_COST = 5;
export const SCAN_RANGE = 180;
export const SCAN_DURATION = 2.0;
export const WORLD_SIZE = 6000;
export const STAR_COUNT = 400;
export const PLANET_COUNT = 28;
export const NEBULA_COUNT = 8;
export const CAMERA_LERP = 0.06;
export const MINIMAP_SIZE = 140;
export const MINIMAP_MARGIN = 16;
export const LOG_MAX_ENTRIES = 8;
export const TITLE_KEY = 'stellar-drift-best';

// Planet types with colors and resource values
export const PLANET_TYPES = [
  { name: 'Rocky', color: '#a0856c', ring: false, resources: ['Iron', 'Silicon', 'Minerals'] },
  { name: 'Ocean', color: '#4a9fd8', ring: false, resources: ['Water', 'Biomass', 'Ammonia'] },
  { name: 'Volcanic', color: '#d4593a', ring: false, resources: ['Sulfur', 'Plasma', 'Obsidian'] },
  { name: 'Ice', color: '#b8e4f0', ring: false, resources: ['Hydrogen', 'Methane', 'Cryite'] },
  { name: 'Gas Giant', color: '#d4a45c', ring: true, resources: ['Helium-3', 'Hydrogen', 'Exotic Matter'] },
  { name: 'Crystal', color: '#c47ae0', ring: false, resources: ['Crystalline', 'Rare Earth', 'Quantum Shards'] },
  { name: 'Toxic', color: '#6dbf4a', ring: false, resources: ['Biohazard', 'Acid', 'Spores'] },
  { name: 'Desert', color: '#d4b86a', ring: false, resources: ['Sand Glass', 'Minerals', 'Fossils'] },
];
