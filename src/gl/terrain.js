// The island itself: a height at any point (metres), the biome there, its ground colour and contour lines for the simple map. Pure functions, no DOM and no GL,
// so every number can be tested in Node. The world is 800 by 800 metres. Sea level is height 0. Nothing here is random at run time: the same island every visit.
import { PLACES } from "../world.js";
export const SIZE = 800;
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v)), sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const hash = (ix, iz) => { let h = (Math.imul(ix, 374761393) + Math.imul(iz, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const vnoise = (x, z) => { const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz, u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz); return lerp(lerp(hash(ix, iz), hash(ix + 1, iz), u), lerp(hash(ix, iz + 1), hash(ix + 1, iz + 1), u), v); };
export const fbm = (x, z) => 0.55 * vnoise(x, z) + 0.3 * vnoise(x * 2.1 + 7, z * 2.1 + 3) + 0.15 * vnoise(x * 4.3 + 11, z * 4.3 + 5);
const gauss = (x, z, cx, cz, s) => Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / (2 * s * s));
const at = (id) => PLACES.find((p) => p.id === id);

/** The land shape before the pads and special features. */
function raw(x, z) {
  const d = Math.hypot((x - 400) / 372, (z - 400) / 338), n = fbm(x / 95, z / 95) - 0.5, t = sstep(1.04 + n * 0.4, 0.6 + n * 0.4, d);
  let h = lerp(-26 - 44 * Math.max(0, d - 1.1), 4.5 + 9 * fbm(x / 55 + 3, z / 55 + 9), t);
  const land = sstep(0.1, 0.5, t);
  h += land * (58 * gauss(x, z, 400, 250, 48) - 20 * gauss(x, z, 400, 250, 12) + 66 * gauss(x, z, 448, 104, 34) + 38 * gauss(x, z, 292, 122, 44) + 26 * gauss(x, z, 622, 282, 40) + 14 * gauss(x, z, 600, 430, 56) - 4 * gauss(x, z, 580, 150, 70) + 8 * gauss(x, z, 260, 330, 70));
  h -= 7 * gauss(x, z, 205, 705, 62); h -= 5 * gauss(x, z, 520, 740, 48); h += 2.2 * gauss(x, z, 205, 705, 12) * Math.max(0, Math.sin((Math.atan2(z - 705, x - 205) * 5)));
  const wet = gauss(x, z, 160, 470, 56); h = lerp(h, 1.1 + 0.4 * vnoise(x / 9, z / 9), wet * land);
  return h;
}
const PADS = PLACES.map((p) => ({ id: p.id, x: p.x, z: p.z, h: Math.max(1.8, raw(p.x, p.z)) }));
/** Ground height in metres at (x, z). Each place sits on a gentle flat pad so it can be built on. */
export function heightAt(x, z) {
  let h = raw(x, z);
  for (const p of PADS) { const d = Math.hypot(x - p.x, z - p.z); if (d < 36) h = lerp(h, p.h, sstep(36, 16, d)); }
  return h;
}
export const slopeAt = (x, z, e = 3) => Math.hypot((heightAt(x + e, z) - heightAt(x - e, z)) / (2 * e), (heightAt(x, z + e) - heightAt(x, z - e)) / (2 * e));
/** The nearest place by weighted distance: the biome of a point. */
export function biomeAt(x, z) { let best = null, bd = Infinity; for (const p of PLACES) { const d = Math.hypot(x - p.x, z - p.z) / p.r; if (d < bd) { bd = d; best = p; } } return best.id; }
const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
const GROUND = { station: "#7DB86B", harbour: "#C7B58C", lagoon: "#DCCB9A", wetland: "#6D8F52", forest: "#2F7E4A", bench: "#8A9690", power: "#9DB367", weather: "#8CAB63", ridge: "#4C4046", desert: "#D8A459", glacier: "#E4F1F6", observatory: "#A5ADA7" };
/** Ground colour [r, g, b] 0 to 255 for the vertex at (x, z) with height h and slope s: sand at the shore, rock on steep slopes, snow high up. */
export function groundColour(x, z, h, s) {
  const b = biomeAt(x, z); let c = hex(GROUND[b]); const v = fbm(x / 14, z / 14) - 0.5; c = c.map((k) => k * (1 + v * 0.22));
  if (h < 0.5) c = c.map((k, i) => lerp(k, hex("#E3D4A6")[i], sstep(0.5, -0.1, h)));
  if (h < -0.2) c = c.map((k, i) => lerp(k, hex("#B8C7A8")[i], sstep(-0.2, -4, h)));
  if (s > 0.55) c = c.map((k, i) => lerp(k, [128, 122, 116][i], sstep(0.55, 1.0, s)));
  if (h > 48 || b === "glacier" && h > 22) c = c.map((k, i) => lerp(k, [244, 249, 252][i], sstep(b === "glacier" ? 22 : 48, 62, h)));
  if (b === "ridge" && h > 40) c = c.map((k, i) => lerp(k, [160, 54, 38][i], 0.25 * sstep(40, 70, h)));
  return c;
}
/** Can this vehicle stand here? Boots and rover stay on land, the kayak on water, the glider goes anywhere. */
export function canStand(kind, x, z) {
  if (x < 4 || z < 4 || x > SIZE - 4 || z > SIZE - 4) return false; const h = heightAt(x, z); if (kind === "glider") return true;
  if (kind === "kayak") return h < -0.15 && h > -22; const s = slopeAt(x, z); const lim = kind === "rover" ? 0.6 : 0.85; return h > -0.45 && s <= lim;
}
/** A grid of heights for drawing: n by n samples over the whole world. */
export function heightGrid(n) { const g = new Float32Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) g[j * n + i] = heightAt((i / (n - 1)) * SIZE, (j / (n - 1)) * SIZE); return g; }
/** Marching squares: an SVG path (in world metres) for the contour of height `level`, from a grid of n by n. */
export function contourPath(level, n = 72, grid = heightGrid(n)) {
  const c = SIZE / (n - 1); let d = ""; const f = (i, j) => grid[j * n + i];
  const cut = (a, b, i0, j0, i1, j1) => { const t = (level - a) / (b - a); return [(i0 + (i1 - i0) * t) * c, (j0 + (j1 - j0) * t) * c]; };
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) {
    const a = f(i, j), b = f(i + 1, j), cc = f(i + 1, j + 1), dd = f(i, j + 1), pts = [];
    if ((a < level) !== (b < level)) pts.push(cut(a, b, i, j, i + 1, j)); if ((b < level) !== (cc < level)) pts.push(cut(b, cc, i + 1, j, i + 1, j + 1)); if ((dd < level) !== (cc < level)) pts.push(cut(dd, cc, i, j + 1, i + 1, j + 1)); if ((a < level) !== (dd < level)) pts.push(cut(a, dd, i, j, i, j + 1));
    if (pts.length >= 2) d += `M${pts[0][0].toFixed(0)} ${pts[0][1].toFixed(0)}L${pts[1][0].toFixed(0)} ${pts[1][1].toFixed(0)}`; if (pts.length === 4) d += `M${pts[2][0].toFixed(0)} ${pts[2][1].toFixed(0)}L${pts[3][0].toFixed(0)} ${pts[3][1].toFixed(0)}`;
  }
  return d;
}
