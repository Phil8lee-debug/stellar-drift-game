// Particle system for engine thrust and scan effects.

export function createParticles() {
  return { list: [] };
}

export function emitThrust(particles, ship) {
  if (!ship.thrusting) return;
  const backAngle = ship.angle + Math.PI;
  for (let i = 0; i < 3; i++) {
    const spread = (Math.random() - 0.5) * 0.6;
    const speed = 80 + Math.random() * 120;
    particles.list.push({
      x: ship.x + Math.cos(backAngle) * 10,
      y: ship.y + Math.sin(backAngle) * 10,
      vx: Math.cos(backAngle + spread) * speed + ship.vx * 0.3,
      vy: Math.sin(backAngle + spread) * speed + ship.vy * 0.3,
      life: 0.4 + Math.random() * 0.3,
      maxLife: 0.7,
      size: 2 + Math.random() * 3,
      color: Math.random() > 0.5 ? '#ff6633' : '#ffaa44',
    });
  }
}

export function emitScanPulse(particles, x, y, progress) {
  if (Math.random() > 0.3) return;
  const angle = Math.random() * Math.PI * 2;
  const dist = 20 + progress * 160;
  particles.list.push({
    x: x + Math.cos(angle) * dist,
    y: y + Math.sin(angle) * dist,
    vx: 0, vy: 0,
    life: 0.3,
    maxLife: 0.3,
    size: 2,
    color: '#44ffaa',
  });
}

export function updateParticles(particles, dt) {
  for (let i = particles.list.length - 1; i >= 0; i--) {
    const p = particles.list[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
    if (p.life <= 0) particles.list.splice(i, 1);
  }
}
