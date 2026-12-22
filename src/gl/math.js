// Small vector and matrix maths for the 3D map. No DOM, no GL, so every function can be tested in Node.
// Matrices are 4 by 4, stored column by column in a Float32Array(16), the layout WebGL expects: element (row r, column c) is m[c * 4 + r].
export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = (a, b, x) => { const t = clamp((x - a) / (b - a || 1), 0, 1); return t * t * (3 - 2 * t); };
export const vec = { add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], scale: (a, s) => [a[0] * s, a[1] * s, a[2] * s], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len: (a) => Math.hypot(a[0], a[1], a[2]) };
export const normalize = (a) => { const l = vec.len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

export const identity = () => { const m = new Float32Array(16); m[0] = m[5] = m[10] = m[15] = 1; return m; };
/** a times b (apply b first, then a). */
export function multiply(a, b) {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; }
  return o;
}
export const translation = (x, y, z) => { const m = identity(); m[12] = x; m[13] = y; m[14] = z; return m; };
export const scaling = (x, y, z) => { const m = identity(); m[0] = x; m[5] = y; m[10] = z; return m; };
/** Turn about the vertical (y) axis by `a` radians: +z turns towards +x. */
export const rotationY = (a) => { const m = identity(), c = Math.cos(a), s = Math.sin(a); m[0] = c; m[8] = s; m[2] = -s; m[10] = c; return m; };
export function perspective(fovy, aspect, near, far) {
  const f = 1 / Math.tan(fovy / 2), m = new Float32Array(16);
  m[0] = f / aspect; m[5] = f; m[10] = (far + near) / (near - far); m[11] = -1; m[14] = (2 * far * near) / (near - far); return m;
}
export function lookAt(eye, target, up = [0, 1, 0]) {
  const z = normalize(vec.sub(eye, target)), x = normalize(vec.cross(up, z)), y = vec.cross(z, x), m = new Float32Array(16);
  m[0] = x[0]; m[4] = x[1]; m[8] = x[2]; m[1] = y[0]; m[5] = y[1]; m[9] = y[2]; m[2] = z[0]; m[6] = z[1]; m[10] = z[2];
  m[12] = -vec.dot(x, eye); m[13] = -vec.dot(y, eye); m[14] = -vec.dot(z, eye); m[15] = 1; return m;
}
/** The inverse of a 4 by 4 matrix, or null if it has none. */
export function invert(m) {
  const a = Array.from(m), inv = new Array(16);
  inv[0] = a[5] * a[10] * a[15] - a[5] * a[11] * a[14] - a[9] * a[6] * a[15] + a[9] * a[7] * a[14] + a[13] * a[6] * a[11] - a[13] * a[7] * a[10];
  inv[4] = -a[4] * a[10] * a[15] + a[4] * a[11] * a[14] + a[8] * a[6] * a[15] - a[8] * a[7] * a[14] - a[12] * a[6] * a[11] + a[12] * a[7] * a[10];
  inv[8] = a[4] * a[9] * a[15] - a[4] * a[11] * a[13] - a[8] * a[5] * a[15] + a[8] * a[7] * a[13] + a[12] * a[5] * a[11] - a[12] * a[7] * a[9];
  inv[12] = -a[4] * a[9] * a[14] + a[4] * a[10] * a[13] + a[8] * a[5] * a[14] - a[8] * a[6] * a[13] - a[12] * a[5] * a[10] + a[12] * a[6] * a[9];
  inv[1] = -a[1] * a[10] * a[15] + a[1] * a[11] * a[14] + a[9] * a[2] * a[15] - a[9] * a[3] * a[14] - a[13] * a[2] * a[11] + a[13] * a[3] * a[10];
  inv[5] = a[0] * a[10] * a[15] - a[0] * a[11] * a[14] - a[8] * a[2] * a[15] + a[8] * a[3] * a[14] + a[12] * a[2] * a[11] - a[12] * a[3] * a[10];
  inv[9] = -a[0] * a[9] * a[15] + a[0] * a[11] * a[13] + a[8] * a[1] * a[15] - a[8] * a[3] * a[13] - a[12] * a[1] * a[11] + a[12] * a[3] * a[9];
  inv[13] = a[0] * a[9] * a[14] - a[0] * a[10] * a[13] - a[8] * a[1] * a[14] + a[8] * a[2] * a[13] + a[12] * a[1] * a[10] - a[12] * a[2] * a[9];
  inv[2] = a[1] * a[6] * a[15] - a[1] * a[7] * a[14] - a[5] * a[2] * a[15] + a[5] * a[3] * a[14] + a[13] * a[2] * a[7] - a[13] * a[3] * a[6];
  inv[6] = -a[0] * a[6] * a[15] + a[0] * a[7] * a[14] + a[4] * a[2] * a[15] - a[4] * a[3] * a[14] - a[12] * a[2] * a[7] + a[12] * a[3] * a[6];
  inv[10] = a[0] * a[5] * a[15] - a[0] * a[7] * a[13] - a[4] * a[1] * a[15] + a[4] * a[3] * a[13] + a[12] * a[1] * a[7] - a[12] * a[3] * a[5];
  inv[14] = -a[0] * a[5] * a[14] + a[0] * a[6] * a[13] + a[4] * a[1] * a[14] - a[4] * a[2] * a[13] - a[12] * a[1] * a[6] + a[12] * a[2] * a[5];
  inv[3] = -a[1] * a[6] * a[11] + a[1] * a[7] * a[10] + a[5] * a[2] * a[11] - a[5] * a[3] * a[10] - a[9] * a[2] * a[7] + a[9] * a[3] * a[6];
  inv[7] = a[0] * a[6] * a[11] - a[0] * a[7] * a[10] - a[4] * a[2] * a[11] + a[4] * a[3] * a[10] + a[8] * a[2] * a[7] - a[8] * a[3] * a[6];
  inv[11] = -a[0] * a[5] * a[11] + a[0] * a[7] * a[9] + a[4] * a[1] * a[11] - a[4] * a[3] * a[9] - a[8] * a[1] * a[7] + a[8] * a[3] * a[5];
  inv[15] = a[0] * a[5] * a[10] - a[0] * a[6] * a[9] - a[4] * a[1] * a[10] + a[4] * a[2] * a[9] + a[8] * a[1] * a[6] - a[8] * a[2] * a[5];
  const det = a[0] * inv[0] + a[1] * inv[4] + a[2] * inv[8] + a[3] * inv[12]; if (Math.abs(det) < 1e-12) return null;
  return Float32Array.from(inv, (v) => v / det);
}
/** A point (x, y, z) through a matrix: returns [x, y, z, w] before the perspective divide. */
export const transform = (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14], m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]];
/** Where a world point lands on a screen of w by h pixels: { x, y, depth, visible } (y counts down from the top). Behind the camera is not visible. */
export function project(vp, p, w, h) {
  const c = transform(vp, p); if (c[3] <= 1e-6) return { x: 0, y: 0, depth: Infinity, visible: false };
  const nx = c[0] / c[3], ny = c[1] / c[3], nz = c[2] / c[3];
  return { x: (nx * 0.5 + 0.5) * w, y: (1 - (ny * 0.5 + 0.5)) * h, depth: nz, visible: nz >= -1 && nz <= 1 && nx >= -1.2 && nx <= 1.2 && ny >= -1.2 && ny <= 1.2 };
}
/** A ray (origin and unit direction) through a screen pixel. `invVP` is the inverse of the view-projection matrix. */
export function screenRay(invVP, sx, sy, w, h) {
  const nx = (sx / w) * 2 - 1, ny = 1 - (sy / h) * 2;
  const un = (z) => { const c = transform(invVP, [nx, ny, z]); return [c[0] / c[3], c[1] / c[3], c[2] / c[3]]; };
  const a = un(-1), b = un(1); return { o: a, d: normalize(vec.sub(b, a)) };
}
/** Where a ray meets the flat ground at height y: [x, y, z], or null when it points away. */
export function rayGround(ray, y = 0) { if (Math.abs(ray.d[1]) < 1e-9) return null; const t = (y - ray.o[1]) / ray.d[1]; return t < 0 ? null : vec.add(ray.o, vec.scale(ray.d, t)); }
/** Distance along a ray to a sphere, or null on a miss. */
export function raySphere(ray, c, r) {
  const oc = vec.sub(ray.o, c), b = vec.dot(oc, ray.d), k = vec.dot(oc, oc) - r * r, disc = b * b - k; if (disc < 0) return null;
  const s = Math.sqrt(disc); const t = -b - s >= 0 ? -b - s : -b + s; return t >= 0 ? t : null;
}
/** Pick the nearest of several spheres ({ id, c, r }) under a ray: { id, t } or null. */
export function pickSpheres(ray, spheres) { let best = null; for (const s of spheres) { const t = raySphere(ray, s.c, s.r); if (t !== null && (!best || t < best.t)) best = { id: s.id, t }; } return best; }
/** Is a point inside the view volume (with a margin of `pad` in clip space)? Used to skip work on things that are off screen. */
export function inFrustum(vp, p, pad = 0.1) { const c = transform(vp, p); if (c[3] <= 0) return false; const lim = c[3] * (1 + pad); return Math.abs(c[0]) <= lim && Math.abs(c[1]) <= lim && c[2] <= lim; }
export const rotationX = (a) => { const m = identity(), c = Math.cos(a), s = Math.sin(a); m[5] = c; m[6] = s; m[9] = -s; m[10] = c; return m; };
export const rotationZ = (a) => { const m = identity(), c = Math.cos(a), s = Math.sin(a); m[0] = c; m[1] = s; m[4] = -s; m[5] = c; return m; };
