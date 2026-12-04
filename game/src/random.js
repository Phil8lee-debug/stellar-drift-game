// Seeded pseudo-random number generator (xoshiro128**).

export function createRandom(seed) {
  let s = seed >>> 0;
  if (s === 0) s = 1;
  const state = new Uint32Array(4);
  state[0] = s;
  state[1] = s * 1664525 + 1013904223;
  state[2] = state[1] * 1664525 + 1013904223;
  state[3] = state[2] * 1664525 + 1013904223;

  function next() {
    const result = (state[1] * 5) << 7 | (state[1] * 5) >>> 25;
    const value = result * 9;
    const t = state[1] << 9;
    state[2] ^= state[0];
    state[3] ^= state[1];
    state[1] ^= state[2];
    state[0] ^= state[3];
    state[2] ^= t;
    state[3] = (state[3] << 11) | (state[3] >>> 21);
    return (value >>> 0) / 4294967296;
  }

  next.range = (min, max) => min + next() * (max - min);
  next.int = (min, max) => Math.floor(next.range(min, max + 1));
  next.pick = (arr) => arr[Math.floor(next() * arr.length)];

  return next;
}
