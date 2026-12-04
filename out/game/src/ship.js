// Ship state and physics: position, velocity, rotation, thrust, and fuel.
import { SHIP_ACCEL, SHIP_FRICTION, SHIP_TURN_SPEED, SHIP_RADIUS, FUEL_MAX, FUEL_BURN_RATE } from './config.js';

export function createShip(x, y) {
  return {
    x, y,
    vx: 0, vy: 0,
    angle: -Math.PI / 2,
    thrusting: false,
    fuel: FUEL_MAX,
    radius: SHIP_RADIUS,
    speed: 0,
  };
}

export function stepShip(ship, input, dt) {
  // Rotation
  if (input.left) ship.angle -= SHIP_TURN_SPEED * dt;
  if (input.right) ship.angle += SHIP_TURN_SPEED * dt;

  // Thrust
  ship.thrusting = input.thrust && ship.fuel > 0;
  if (ship.thrusting) {
    ship.vx += Math.cos(ship.angle) * SHIP_ACCEL * dt;
    ship.vy += Math.sin(ship.angle) * SHIP_ACCEL * dt;
    ship.fuel = Math.max(0, ship.fuel - FUEL_BURN_RATE * dt);
  }

  // Friction (space drag for playability)
  ship.vx *= SHIP_FRICTION;
  ship.vy *= SHIP_FRICTION;

  // Integrate position
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  ship.speed = Math.sqrt(ship.vx * ship.vx + ship.vy * ship.vy);
}
