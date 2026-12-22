// A small seeded random number generator (mulberry32), so every mission can be rebuilt exactly from its seed.
export function rng(seed) {
  let a = (Number(seed) >>> 0) || 1;
  const next = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const int = (lo, hi) => lo + Math.floor(next() * (hi - lo + 1));
  const pick = (arr) => arr[int(0, arr.length - 1)];
  const shuffle = (arr) => { const o = [...arr]; for (let i = o.length - 1; i > 0; i--) { const j = int(0, i); [o[i], o[j]] = [o[j], o[i]]; } return o; };
  const sample = (arr, n) => shuffle(arr).slice(0, n);
  return { next, int, pick, shuffle, sample };
}
export const randomSeed = () => 1 + Math.floor(Math.random() * 2147483000);
