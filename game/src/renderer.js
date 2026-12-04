// Canvas renderer: draws the starfield, nebulae, planets, ship, particles, and scan effects.
import { WORLD_SIZE, SCAN_RANGE } from './config.js';
import { worldToScreen, isVisible } from './camera.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  function draw(state, time) {
    const { camera, ship, map, scanner, particles } = state;
    const W = canvas.width;
    const H = canvas.height;

    // Background
    ctx.fillStyle = '#05060f';
    ctx.fillRect(0, 0, W, H);

    // Nebulae
    for (const neb of map.nebulae) {
      if (!isVisible(camera, W, H, neb.x, neb.y, neb.radius)) continue;
      const [sx, sy] = worldToScreen(camera, W, H, neb.x, neb.y);
      const r = neb.radius * camera.zoom;
      const grad = ctx.createRadialGradient(sx, sy, 0, sx, sy, r);
      grad.addColorStop(0, `hsla(${neb.hue}, 60%, 40%, ${neb.opacity * 1.5})`);
      grad.addColorStop(0.5, `hsla(${neb.hue + 30}, 50%, 30%, ${neb.opacity})`);
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.fillRect(sx - r, sy - r, r * 2, r * 2);
    }

    // Stars
    for (const star of map.stars) {
      if (!isVisible(camera, W, H, star.x, star.y, 5)) continue;
      const [sx, sy] = worldToScreen(camera, W, H, star.x, star.y);
      const twinkle = 0.6 + 0.4 * Math.sin(time * star.twinkleSpeed + star.twinklePhase);
      const alpha = star.brightness * twinkle;
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.beginPath();
      ctx.arc(sx, sy, star.size * camera.zoom, 0, Math.PI * 2);
      ctx.fill();
    }

    // Planets
    for (const planet of map.planets) {
      if (!isVisible(camera, W, H, planet.x, planet.y, planet.size * camera.zoom + 40)) continue;
      drawPlanet(ctx, camera, W, H, planet, time);
    }

    // Scan range indicator
    if (scanner.active && scanner.target) {
      const [tx, ty] = worldToScreen(camera, W, H, scanner.target.x, scanner.target.y);
      const r = (SCAN_RANGE) * camera.zoom;
      ctx.strokeStyle = `rgba(68, 255, 170, ${0.3 + 0.2 * Math.sin(time * 4)})`;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.arc(tx, ty, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Scan progress arc
      const pr = (scanner.target.size + 10) * camera.zoom;
      ctx.strokeStyle = '#44ffaa';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(tx, ty, pr, -Math.PI / 2, -Math.PI / 2 + scanner.progress * Math.PI * 2);
      ctx.stroke();
    }

    // Particles
    for (const p of particles.list) {
      if (!isVisible(camera, W, H, p.x, p.y, 10)) continue;
      const [sx, sy] = worldToScreen(camera, W, H, p.x, p.y);
      const alpha = p.life / p.maxLife;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(sx, sy, p.size * camera.zoom, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Ship
    drawShip(ctx, camera, W, H, ship, time);
  }

  function drawShip(ctx, camera, W, H, ship, time) {
    const [sx, sy] = worldToScreen(camera, W, H, ship.x, ship.y);
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(ship.angle);
    const s = camera.zoom;

    // Engine glow
    if (ship.thrusting) {
      const glow = ctx.createRadialGradient(-12 * s, 0, 0, -12 * s, 0, 20 * s);
      glow.addColorStop(0, 'rgba(255, 120, 40, 0.6)');
      glow.addColorStop(1, 'transparent');
      ctx.fillStyle = glow;
      ctx.fillRect(-32 * s, -20 * s, 40 * s, 40 * s);
    }

    // Ship hull with gradient
    const hullGrad = ctx.createLinearGradient(-8 * s, -7 * s, 14 * s, 7 * s);
    hullGrad.addColorStop(0, '#99bbdd');
    hullGrad.addColorStop(0.5, '#ddeeff');
    hullGrad.addColorStop(1, '#aaccee');
    ctx.fillStyle = hullGrad;
    ctx.strokeStyle = '#6699bb';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(14 * s, 0);
    ctx.lineTo(-8 * s, -7 * s);
    ctx.lineTo(-4 * s, 0);
    ctx.lineTo(-8 * s, 7 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Wing accents
    ctx.strokeStyle = '#44aadd44';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(6 * s, -2 * s);
    ctx.lineTo(-6 * s, -6 * s);
    ctx.moveTo(6 * s, 2 * s);
    ctx.lineTo(-6 * s, 6 * s);
    ctx.stroke();

    // Cockpit canopy
    const canopyGrad = ctx.createRadialGradient(4 * s, -1 * s, 0, 4 * s, 0, 4 * s);
    canopyGrad.addColorStop(0, '#88ddff');
    canopyGrad.addColorStop(1, '#2288bb');
    ctx.fillStyle = canopyGrad;
    ctx.beginPath();
    ctx.ellipse(4 * s, 0, 4 * s, 3 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawPlanet(ctx, camera, W, H, planet, time) {
    const [sx, sy] = worldToScreen(camera, W, H, planet.x, planet.y);
    const r = planet.size * camera.zoom;

    // Atmosphere glow
    if (planet.hasAtmosphere) {
      const glow = ctx.createRadialGradient(sx, sy, r * 0.8, sx, sy, r * 1.6);
      glow.addColorStop(0, planet.type.color + '40');
      glow.addColorStop(1, 'transparent');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(sx, sy, r * 1.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Planet body
    const grad = ctx.createRadialGradient(sx - r * 0.3, sy - r * 0.3, 0, sx, sy, r);
    grad.addColorStop(0, lightenColor(planet.type.color, 30));
    grad.addColorStop(0.7, planet.type.color);
    grad.addColorStop(1, darkenColor(planet.type.color, 40));
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();

    // Ring for gas giants
    if (planet.type.ring) {
      ctx.strokeStyle = planet.type.color + '88';
      ctx.lineWidth = 2 * camera.zoom;
      ctx.beginPath();
      ctx.ellipse(sx, sy, r * 1.8, r * 0.4, 0.3, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Moons
    for (let i = 0; i < planet.moons; i++) {
      const angle = planet.orbitAngle + time * planet.orbitSpeed + (i * Math.PI * 2 / Math.max(planet.moons, 1));
      const orbitR = r * 2.2 + i * 8 * camera.zoom;
      const mx = sx + Math.cos(angle) * orbitR;
      const my = sy + Math.sin(angle) * orbitR * 0.5;
      ctx.fillStyle = '#aaa';
      ctx.beginPath();
      ctx.arc(mx, my, 3 * camera.zoom, 0, Math.PI * 2);
      ctx.fill();
    }

    // Name label (only when discovered or close)
    const dist = Math.hypot(planet.x, planet.y);
    if (planet.discovered) {
      ctx.fillStyle = '#ffffff';
      ctx.font = `${Math.max(10, 12 * camera.zoom)}px monospace`;
      ctx.textAlign = 'center';
      ctx.fillText(planet.name, sx, sy + r + 16 * camera.zoom);
      ctx.fillStyle = planet.type.color;
      ctx.font = `${Math.max(9, 10 * camera.zoom)}px monospace`;
      ctx.fillText(`${planet.type.name} · ${planet.resource}`, sx, sy + r + 30 * camera.zoom);
    }
  }

  return { draw, ctx, resize };
}

function lightenColor(hex, amount) {
  const num = parseInt(hex.slice(1), 16);
  const r = Math.min(255, (num >> 16) + amount);
  const g = Math.min(255, ((num >> 8) & 0xff) + amount);
  const b = Math.min(255, (num & 0xff) + amount);
  return `rgb(${r},${g},${b})`;
}

function darkenColor(hex, amount) {
  const num = parseInt(hex.slice(1), 16);
  const r = Math.max(0, (num >> 16) - amount);
  const g = Math.max(0, ((num >> 8) & 0xff) - amount);
  const b = Math.max(0, (num & 0xff) - amount);
  return `rgb(${r},${g},${b})`;
}
