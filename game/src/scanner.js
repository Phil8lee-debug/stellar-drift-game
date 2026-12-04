// Scanning mechanic: detect planets in range, scan them over time, record discoveries.
import { SCAN_RANGE, SCAN_DURATION, FUEL_SCAN_COST } from './config.js';

export function createScanner() {
  return {
    active: false,
    target: null,
    progress: 0,
    discoveries: [],
  };
}

export function updateScanner(scanner, ship, planets, dt) {
  if (!scanner.active) return;

  const target = scanner.target;
  if (!target || target.discovered) {
    scanner.active = false;
    scanner.target = null;
    scanner.progress = 0;
    return;
  }

  const dist = Math.hypot(ship.x - target.x, ship.y - target.y);
  if (dist > SCAN_RANGE + target.size) {
    scanner.active = false;
    scanner.target = null;
    scanner.progress = 0;
    return;
  }

  scanner.progress += dt / SCAN_DURATION;
  if (scanner.progress >= 1) {
    target.discovered = true;
    scanner.active = false;
    scanner.target = null;
    scanner.progress = 0;
    const entry = {
      name: target.name,
      type: target.type.name,
      resource: target.resource,
      value: target.value,
      color: target.type.color,
    };
    scanner.discoveries.push(entry);
    return entry;
  }
  return null;
}

export function findNearestUndiscovered(ship, planets) {
  let nearest = null;
  let nearestDist = Infinity;
  for (const p of planets) {
    if (p.discovered) continue;
    const dist = Math.hypot(ship.x - p.x, ship.y - p.y);
    if (dist < nearestDist) {
      nearestDist = dist;
      nearest = p;
    }
  }
  return nearest;
}

export function canScan(ship, planet) {
  if (!planet || planet.discovered) return false;
  const dist = Math.hypot(ship.x - planet.x, ship.y - planet.y);
  return dist < SCAN_RANGE + planet.size && ship.fuel >= FUEL_SCAN_COST;
}
