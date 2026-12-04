// HUD overlay: fuel bar, speed, coordinates, minimap, discovery log, and scan prompt.
import { FUEL_MAX, MINIMAP_SIZE, MINIMAP_MARGIN, LOG_MAX_ENTRIES, WORLD_SIZE, SCAN_RANGE } from './config.js';
import { findNearestUndiscovered } from './scanner.js';

export function drawUI(ctx, state) {
  const { ship, scanner, map, camera } = state;
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;

  // Fuel bar (top-left)
  drawFuelBar(ctx, ship.fuel, 20, 20);

  // Speed and position (top-left, below fuel)
  ctx.fillStyle = '#8899aa';
  ctx.font = '12px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`VEL ${ship.speed.toFixed(1)} m/s`, 20, 58);
  ctx.fillText(`POS ${Math.round(ship.x)}, ${Math.round(ship.y)}`, 20, 74);

  // Discovery count
  const discovered = map.planets.filter(p => p.discovered).length;
  const total = map.planets.length;
  ctx.fillStyle = '#aabbcc';
  ctx.font = '13px monospace';
  ctx.fillText(`DISCOVERED ${discovered}/${total}`, 20, 96);

  // Scan prompt (bottom center)
  const nearest = findNearestInRange(ship, map.planets);
  if (nearest && !scanner.active) {
    const dist = Math.hypot(ship.x - nearest.x, ship.y - nearest.y);
    ctx.fillStyle = '#44ffaa';
    ctx.font = '14px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`[SPACE] Scan ${nearest.name} (${Math.round(dist)}m)`, W / 2, H - 40);
  }

  // Discovery log (bottom-left)
  drawDiscoveryLog(ctx, scanner.discoveries, 20, H - 20);

  // Minimap (top-right)
  drawMinimap(ctx, ship, map, W - MINIMAP_MARGIN - MINIMAP_SIZE, MINIMAP_MARGIN);

  // Nearest planet direction indicator
  const dirTarget = findNearestInRange(ship, map.planets) || findNearestUndiscovered(ship, map.planets);
  if (dirTarget) {
    const angle = Math.atan2(dirTarget.y - ship.y, dirTarget.x - ship.x);
    const ix = W / 2 + Math.cos(angle) * 80;
    const iy = H / 2 + Math.sin(angle) * 80;
    ctx.fillStyle = 'rgba(68, 255, 170, 0.6)';
    ctx.beginPath();
    ctx.arc(ix, iy, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(68, 255, 170, 0.4)';
    ctx.font = '10px monospace';
    ctx.textAlign = 'center';
    const dirDist = Math.round(Math.hypot(dirTarget.x - ship.x, dirTarget.y - ship.y));
    ctx.fillText(`${dirDist}m`, ix, iy - 10);
  }

  // Fuel warning
  if (ship.fuel < 20) {
    ctx.fillStyle = `rgba(255, 80, 60, ${0.5 + 0.5 * Math.sin(Date.now() / 300)})`;
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('⚠ LOW FUEL', W / 2, 30);
  }

  // Game title (top center, subtle)
  ctx.fillStyle = 'rgba(150, 180, 220, 0.4)';
  ctx.font = '11px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('STELLAR DRIFT', W / 2, 20);
}

function drawFuelBar(ctx, fuel, x, y) {
  const barW = 160;
  const barH = 16;
  const pct = fuel / FUEL_MAX;

  ctx.fillStyle = '#1a2030';
  ctx.fillRect(x, y, barW, barH);

  const color = pct > 0.5 ? '#44cc88' : pct > 0.2 ? '#ccaa44' : '#dd4444';
  ctx.fillStyle = color;
  ctx.fillRect(x + 1, y + 1, (barW - 2) * pct, barH - 2);

  ctx.strokeStyle = '#334455';
  ctx.strokeRect(x, y, barW, barH);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`FUEL ${Math.round(fuel)}%`, x + 6, y + 12);
}

function drawDiscoveryLog(ctx, discoveries, x, y) {
  if (discoveries.length === 0) return;
  const entries = discoveries.slice(-LOG_MAX_ENTRIES);

  ctx.fillStyle = 'rgba(10, 15, 25, 0.7)';
  const logH = entries.length * 18 + 24;
  ctx.fillRect(x - 4, y - logH, 280, logH);

  ctx.fillStyle = '#66aa88';
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('◆ DISCOVERY LOG', x, y - logH + 14);

  for (let i = 0; i < entries.length; i++) {
    const e = entries[i];
    const ey = y - (entries.length - i) * 18 - 6;
    ctx.fillStyle = e.color;
    ctx.fillText(`${e.name}`, x, ey);
    ctx.fillStyle = '#8899aa';
    ctx.fillText(`${e.type} · ${e.resource} · +${e.value}`, x + 130, ey);
  }
}

function drawMinimap(ctx, ship, map, x, y) {
  const size = MINIMAP_SIZE;
  const scale = size / (WORLD_SIZE * 2);

  ctx.fillStyle = 'rgba(5, 10, 20, 0.8)';
  ctx.fillRect(x, y, size, size);
  ctx.strokeStyle = '#334455';
  ctx.strokeRect(x, y, size, size);

  // Planets on minimap
  for (const p of map.planets) {
    const px = x + (p.x + WORLD_SIZE) * scale;
    const py = y + (p.y + WORLD_SIZE) * scale;
    ctx.fillStyle = p.discovered ? p.type.color : '#445566';
    ctx.beginPath();
    ctx.arc(px, py, p.discovered ? 3 : 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Ship on minimap
  const sx = x + (ship.x + WORLD_SIZE) * scale;
  const sy = y + (ship.y + WORLD_SIZE) * scale;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(sx, sy, 3, 0, Math.PI * 2);
  ctx.fill();

  // View rectangle
  const vw = (ctx.canvas.width / (camera_zoom || 1)) * scale;
  const vh = (ctx.canvas.height / (camera_zoom || 1)) * scale;
  ctx.strokeStyle = 'rgba(255,255,255,0.3)';
  ctx.strokeRect(sx - vw / 2, sy - vh / 2, vw, vh);
}

let camera_zoom = 1;
export function setMinimapZoom(z) { camera_zoom = z; }

function findNearestInRange(ship, planets) {
  let nearest = null;
  let nearestDist = Infinity;
  for (const p of planets) {
    if (p.discovered) continue;
    const dist = Math.hypot(ship.x - p.x, ship.y - p.y);
    if (dist < SCAN_RANGE + p.size && dist < nearestDist) {
      nearestDist = dist;
      nearest = p;
    }
  }
  return nearest;
}
