// Main game loop: boot, state machine (title/play/paused/gameover), fixed-step physics, render.
//
// ?seed=N fixes the world. ?shot=start|play|discovery (with &seed=N) stages a scene for screenshots.
import { STEP, FUEL_MAX, WORLD_SIZE } from './config.js';
import { createRandom } from './random.js';
import { createShip, stepShip } from './ship.js';
import { generateStarMap } from './starMap.js';
import { createScanner, updateScanner, findNearestUndiscovered, canScan } from './scanner.js';
import { createCamera, updateCamera } from './camera.js';
import { createInput, ACTION_CONFIRM, ACTION_PAUSE } from './input.js';
import { createRenderer } from './renderer.js';
import { createParticles, emitThrust, emitScanPulse, updateParticles } from './particles.js';
import { drawUI, setMinimapZoom } from './ui.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');

function createWorld() {
  const rand = createRandom(seed);
  const map = generateStarMap(rand);
  const ship = createShip(0, 0);
  const scanner = createScanner();
  const camera = createCamera(0, 0);
  const particles = createParticles();
  return { ship, map, scanner, camera, particles, time: 0, score: 0 };
}

const world = createWorld();

function runShot(name) {
  const scene = stageShot(name, world);
  const renderer = createRenderer(canvas);
  let painted = 0;
  function paint() {
    setMinimapZoom(world.camera.zoom);
    renderer.draw(world, world.time);
    drawUI(renderer.ctx, world);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const renderer = createRenderer(canvas);
  const input = createInput(canvas);
  let screen = 'title';
  let accumulator = 0;
  let last = performance.now();
  let gameOverReason = '';

  function announce(msg) { status.textContent = msg; }

  function startGame() {
    const fresh = createWorld();
    Object.assign(world, fresh);
    accumulator = 0;
    screen = 'play';
    announce('Exploring. Use WASD/arrows to fly, SPACE to scan.');
  }

  function endGame(reason) {
    screen = 'gameover';
    gameOverReason = reason;
    announce(`Mission over: ${reason}`);
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_CONFIRM && (screen === 'title' || screen === 'gameover')) startGame();
    else if (actions & ACTION_PAUSE && screen === 'play') { screen = 'paused'; announce('Paused.'); }
    else if (actions & (ACTION_PAUSE | ACTION_CONFIRM) && screen === 'paused') { screen = 'play'; announce('Resumed.'); }
  }

  function step(dt) {
    if (screen !== 'play') return;
    world.time += dt;
    const state = input.getState();
    stepShip(world.ship, state, dt);
    updateCamera(world.camera, world.ship, dt);
    setMinimapZoom(world.camera.zoom);
    emitThrust(world.particles, world.ship);
    updateParticles(world.particles, dt);

    // Scanning
    if (state.scan && !world.scanner.active) {
      const target = findNearestUndiscovered(world.ship, world.map.planets);
      if (canScan(world.ship, target)) {
        world.scanner.active = true;
        world.scanner.target = target;
        world.scanner.progress = 0;
        world.ship.fuel -= 5;
      }
    }

    if (world.scanner.active) {
      emitScanPulse(world.particles, world.scanner.target.x, world.scanner.target.y, world.scanner.progress);
      const discovery = updateScanner(world.scanner, world.ship, world.map.planets, dt);
      if (discovery) {
        world.score += discovery.value;
        announce(`Discovered ${discovery.name}: ${discovery.type} with ${discovery.resource}!`);
      }
    }

    // Check game over: out of fuel and stopped
    if (world.ship.fuel <= 0 && world.ship.speed < 1) {
      endGame('Fuel depleted, adrift in space');
    }

    // Check win: all planets discovered
    if (world.map.planets.every(p => p.discovered)) {
      endGame('All systems charted!');
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();

    if (screen === 'play') {
      while (accumulator >= STEP) { step(STEP); accumulator -= STEP; }
    } else if (screen === 'title') {
      world.time += Math.min((now - last) / 1000 + accumulator, MAX_FRAME);
      accumulator = 0;
      updateCamera(world.camera, world.ship, 0.016);
    } else {
      accumulator = 0;
    }

    renderer.draw(world, world.time);
    drawUI(renderer.ctx, world);

    // Overlays
    const ctx = renderer.ctx;
    const W = canvas.width;
    const H = canvas.height;

    if (screen === 'title') {
      ctx.fillStyle = 'rgba(5, 6, 15, 0.6)';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#ddeeff';
      ctx.font = 'bold 48px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('STELLAR DRIFT', W / 2, H / 2 - 60);
      ctx.fillStyle = '#8899bb';
      ctx.font = '16px monospace';
      ctx.fillText('Explore the void. Discover new worlds.', W / 2, H / 2 - 20);
      ctx.fillStyle = '#44ffaa';
      ctx.font = '14px monospace';
      ctx.fillText('WASD/Arrows: Fly · SPACE: Scan · P: Pause', W / 2, H / 2 + 30);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 16px monospace';
      ctx.fillText('[ ENTER to Launch ]', W / 2, H / 2 + 70);
    }

    if (screen === 'paused') {
      ctx.fillStyle = 'rgba(5, 6, 15, 0.5)';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#ddeeff';
      ctx.font = 'bold 32px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('PAUSED', W / 2, H / 2);
    }

    if (screen === 'gameover') {
      ctx.fillStyle = 'rgba(5, 6, 15, 0.7)';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#ddeeff';
      ctx.font = 'bold 36px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('MISSION COMPLETE', W / 2, H / 2 - 40);
      ctx.fillStyle = '#8899bb';
      ctx.font = '16px monospace';
      ctx.fillText(gameOverReason, W / 2, H / 2);
      ctx.fillStyle = '#44ffaa';
      ctx.font = '18px monospace';
      const discovered = world.map.planets.filter(p => p.discovered).length;
      ctx.fillText(`Planets Charted: ${discovered}/${world.map.planets.length}  Score: ${world.score}`, W / 2, H / 2 + 40);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 14px monospace';
      ctx.fillText('[ ENTER to Explore Again ]', W / 2, H / 2 + 80);
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === 'play') { screen = 'paused'; announce('Paused.'); }
  });

  announce('Stellar Drift. Press Enter to launch.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
