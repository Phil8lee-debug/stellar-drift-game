// Camera: follows the ship with smooth interpolation, handles zoom.
import { CAMERA_LERP } from './config.js';

export function createCamera(x, y) {
  return { x, y, zoom: 1, targetZoom: 1 };
}

export function updateCamera(camera, ship, dt) {
  camera.x += (ship.x - camera.x) * CAMERA_LERP;
  camera.y += (ship.y - camera.y) * CAMERA_LERP;
  camera.zoom += (camera.targetZoom - camera.zoom) * 0.05;
}

export function worldToScreen(camera, canvasW, canvasH, wx, wy) {
  const sx = (wx - camera.x) * camera.zoom + canvasW / 2;
  const sy = (wy - camera.y) * camera.zoom + canvasH / 2;
  return [sx, sy];
}

export function isVisible(camera, canvasW, canvasH, wx, wy, margin) {
  const [sx, sy] = worldToScreen(camera, canvasW, canvasH, wx, wy);
  return sx > -margin && sx < canvasW + margin && sy > -margin && sy < canvasH + margin;
}
