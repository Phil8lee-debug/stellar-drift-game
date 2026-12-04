// Keyboard and mouse input handling for ship controls and scanning.

export const ACTION_THRUST = 1;
export const ACTION_LEFT = 2;
export const ACTION_RIGHT = 4;
export const ACTION_SCAN = 8;
export const ACTION_CONFIRM = 16;
export const ACTION_PAUSE = 32;

export function createInput(canvas) {
  const keys = new Set();
  let actions = 0;

  function onKeyDown(e) {
    if (e.code === 'ArrowUp' || e.code === 'KeyW') keys.add('thrust');
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.add('left');
    if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.add('right');
    if (e.code === 'Space') { keys.add('scan'); e.preventDefault(); }
    if (e.code === 'Enter') { actions |= ACTION_CONFIRM; }
    if (e.code === 'Escape' || e.code === 'KeyP') { actions |= ACTION_PAUSE; }
  }

  function onKeyUp(e) {
    if (e.code === 'ArrowUp' || e.code === 'KeyW') keys.delete('thrust');
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.delete('left');
    if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.delete('right');
    if (e.code === 'Space') keys.delete('scan');
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  return {
    getState() {
      return {
        thrust: keys.has('thrust'),
        left: keys.has('left'),
        right: keys.has('right'),
        scan: keys.has('scan'),
      };
    },
    takeActions() {
      const a = actions;
      actions = 0;
      return a;
    },
    destroy() {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    },
  };
}
