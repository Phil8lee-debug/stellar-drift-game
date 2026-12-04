// Screenshot staging: sets up specific game scenes for capture via ?shot=start|play|discovery.
import { FUEL_MAX } from './config.js';

export function stageShot(name, world) {
  const { ship, map, scanner } = world;

  if (name === 'start') {
    // Title screen: ship centered, a few planets visible, fuel full
    ship.x = 0; ship.y = 0; ship.angle = -Math.PI / 2;
    ship.fuel = FUEL_MAX;
    return { screen: 'title', best: 0 };
  }

  if (name === 'play') {
    // Gameplay: ship moving with thrust, planets nearby, some discovered
    ship.x = 200; ship.y = -100; ship.vx = 40; ship.vy = -20;
    ship.angle = -0.3; ship.thrusting = true;
    ship.fuel = 72;
    // Discover a couple planets for the log
    if (map.planets[0]) { map.planets[0].discovered = true; }
    if (map.planets[1]) { map.planets[1].discovered = true; }
    scanner.discoveries = [
      { name: map.planets[0]?.name || 'Kepler-442', type: map.planets[0]?.type.name || 'Rocky', resource: map.planets[0]?.resource || 'Iron', value: 45, color: map.planets[0]?.type.color || '#a0856c' },
      { name: map.planets[1]?.name || 'Proxima-881', type: map.planets[1]?.type.name || 'Ocean', resource: map.planets[1]?.resource || 'Water', value: 72, color: map.planets[1]?.type.color || '#4a9fd8' },
    ];
    return { screen: 'play', best: 0 };
  }

  if (name === 'discovery') {
    // Discovery moment: ship near a planet, scanning in progress
    const target = map.planets[2] || map.planets[0];
    if (target) {
      ship.x = target.x - 100; ship.y = target.y - 60;
      ship.vx = 0; ship.vy = 0;
      ship.angle = Math.atan2(target.y - ship.y, target.x - ship.x);
      ship.fuel = 55;
      scanner.active = true;
      scanner.target = target;
      scanner.progress = 0.7;
    }
    if (map.planets[0]) map.planets[0].discovered = true;
    if (map.planets[1]) map.planets[1].discovered = true;
    scanner.discoveries = [
      { name: map.planets[0]?.name || 'HD-2191', type: 'Gas Giant', resource: 'Helium-3', value: 88, color: '#d4a45c' },
      { name: map.planets[1]?.name || 'Wolf-359', type: 'Ice', resource: 'Hydrogen', value: 34, color: '#b8e4f0' },
    ];
    return { screen: 'play', best: 0 };
  }

  return { screen: 'title', best: 0 };
}
