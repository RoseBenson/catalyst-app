// A tiny procedural mesh builder for the low-poly 3D map. No GL and no DOM: it makes plain typed arrays that scene.js uploads.
// Every shape is flat-shaded (one normal per triangle) with a colour per vertex. A colour is [r, g, b] in 0 to 255, plus an optional fourth
// number: for solid things it is how much the surface glows at night (windows, lamps); for soft shadows it is the opacity.
import { identity, multiply, translation, scaling, rotationY, rotationX, rotationZ, transform, vec, normalize } from "./math.js";

export const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
export const shade = (c, f) => [Math.min(255, c[0] * f), Math.min(255, c[1] * f), Math.min(255, c[2] * f), c[3] ?? 0];
export class MeshBuilder {
  constructor() { this.pos = []; this.nor = []; this.col = []; this.m = identity(); this.stack = []; this.fx = 0; this.n = 0; }
  push() { this.stack.push([this.m, this.fx]); return this; }
  pop() { [this.m, this.fx] = this.stack.pop(); return this; }
  translate(x, y, z) { this.m = multiply(this.m, translation(x, y, z)); return this; }
  rotY(a) { this.m = multiply(this.m, rotationY(a)); return this; }
  rotX(a) { this.m = multiply(this.m, rotationX(a)); return this; }
  rotZ(a) { this.m = multiply(this.m, rotationZ(a)); return this; }
  scale(x, y = x, z = x) { this.m = multiply(this.m, scaling(x, y, z)); return this; }
  /** Things drawn after this swing in the wind by this amount (0 to 1), until pop(). */
  sway(v) { this.fx = v; return this; }
  _w(p) { const c = transform(this.m, p); return [c[0], c[1], c[2]]; }
  /** One triangle from three LOCAL points (counter-clockwise seen from outside). */
  tri(a, b, c, col) {
    const A = this._w(a), B = this._w(b), C = this._w(c); let n = vec.cross(vec.sub(B, A), vec.sub(C, A)); const l = vec.len(n); if (l < 1e-9) return this; n = [n[0] / l, n[1] / l, n[2] / l];
    const f = 0.95 + (((this.n * 2654435761) >>> 0) % 1000) / 10000; // a tiny, repeatable variation so flat faces feel hand-painted
    const rgb = [Math.min(255, col[0] * f), Math.min(255, col[1] * f), Math.min(255, col[2] * f), col[3] ?? 0]; this.n++;
    for (const P of [A, B, C]) { this.pos.push(P[0], P[1], P[2]); this.nor.push(Math.round(n[0] * 127), Math.round(n[1] * 127), Math.round(n[2] * 127), Math.round(this.fx * 127)); this.col.push(rgb[0], rgb[1], rgb[2], rgb[3]); }
    return this;
  }
  quad(a, b, c, d, col) { return this.tri(a, b, c, col).tri(a, c, d, col); }
  /** A flat shape you can see from both sides (a flag, a hanging cloth). */
  quad2(a, b, c, d, col) { return this.quad(a, b, c, d, col).quad(a, d, c, b, col); }
  /** A box standing on y = 0, centred in x and z. `top` is an optional different colour for the top face. */
  box(w, h, d, col, top = col) {
    const x = w / 2, z = d / 2, y = h;
    this.quad([-x, 0, z], [x, 0, z], [x, y, z], [-x, y, z], col); this.quad([x, 0, -z], [-x, 0, -z], [-x, y, -z], [x, y, -z], col);
    this.quad([x, 0, z], [x, 0, -z], [x, y, -z], [x, y, z], shade(col, 0.92)); this.quad([-x, 0, -z], [-x, 0, z], [-x, y, z], [-x, y, -z], shade(col, 0.92));
    this.quad([-x, y, z], [x, y, z], [x, y, -z], [-x, y, -z], top); return this;
  }
  /** A cylinder or cone standing on y = 0: bottom radius r0, top radius r1, height h. `col` may be an array of colours used in turn round the sides. */
  cyl(r0, r1, h, segs, col, cap = true) {
    const cols = Array.isArray(col[0]) ? col : [col]; const P = (r, y, i) => [Math.sin((i / segs) * Math.PI * 2) * r, y, Math.cos((i / segs) * Math.PI * 2) * r];
    for (let i = 0; i < segs; i++) {
      const c = cols[i % cols.length], a = P(r0, 0, i), b = P(r0, 0, i + 1), c2 = P(r1, h, i + 1), d = P(r1, h, i);
      if (r1 > 1e-6) this.quad(a, b, c2, d, c); else this.tri(a, b, d, c);
      if (cap && r1 > 1e-6) this.tri([0, h, 0], P(r1, h, i), P(r1, h, i + 1), shade(cols[0], 1.08));
    }
    return this;
  }
  cone(r, h, segs, col) { return this.cyl(r, 0, h, segs, col, false); }
  /** A low-poly ball centred on the origin. */
  sphere(r, segs, rings, col) {
    const P = (i, j) => { const th = (j / rings) * Math.PI, ph = (i / segs) * Math.PI * 2; return [Math.sin(th) * Math.sin(ph) * r, Math.cos(th) * r, Math.sin(th) * Math.cos(ph) * r]; };
    for (let j = 0; j < rings; j++) for (let i = 0; i < segs; i++) {
      const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1);
      if (j === 0) this.tri(a, d, c, col); else if (j === rings - 1) this.tri(a, d, b, col); else this.quad(a, d, c, b, col);
    }
    return this;
  }
  /** A gable roof: ridge along z, base on y = 0, width w, height h, depth d. */
  prism(w, h, d, col, end = col) {
    const x = w / 2, z = d / 2; this.quad([-x, 0, z], [0, h, z], [0, h, -z], [-x, 0, -z], col); this.quad([0, h, z], [x, 0, z], [x, 0, -z], [0, h, -z], shade(col, 0.88));
    this.tri([-x, 0, z], [x, 0, z], [0, h, z], end); this.tri([x, 0, -z], [-x, 0, -z], [0, h, -z], end); return this;
  }
  /** A flat disc facing up at height y. */
  disc(r, y, segs, col) {
    for (let i = 0; i < segs; i++) { const a = (i / segs) * Math.PI * 2, b = ((i + 1) / segs) * Math.PI * 2; this.tri([0, y, 0], [Math.sin(a) * r, y, Math.cos(a) * r], [Math.sin(b) * r, y, Math.cos(b) * r], col); }
    return this;
  }
  /** A soft blob shadow or glow: bright in the middle, clear at the rim. Colour is the shadow colour, alpha the opacity in the middle. */
  blob(rx, rz, y, rgb, alpha, segs = 10) {
    const mid = [rgb[0], rgb[1], rgb[2], alpha], rim = [rgb[0], rgb[1], rgb[2], 0];
    for (let i = 0; i < segs; i++) { const a = (i / segs) * Math.PI * 2, b = ((i + 1) / segs) * Math.PI * 2; this.triC([0, y, 0], [Math.sin(a) * rx, y, Math.cos(a) * rz], [Math.sin(b) * rx, y, Math.cos(b) * rz], [mid, rim, rim]); }
    return this;
  }
  /** A triangle with a colour per corner (exact, no variation). */
  triC(a, b, c, cols) {
    const A = this._w(a), B = this._w(b), C = this._w(c); let n = vec.cross(vec.sub(B, A), vec.sub(C, A)); const l = vec.len(n) || 1; n = [n[0] / l, n[1] / l, n[2] / l];
    [A, B, C].forEach((P, k) => { this.pos.push(P[0], P[1], P[2]); this.nor.push(Math.round(n[0] * 127), Math.round(n[1] * 127), Math.round(n[2] * 127), 0); this.col.push(cols[k][0], cols[k][1], cols[k][2], cols[k][3] ?? 0); }); return this;
  }
  /** A flat ribbon of `width` laid along a line of { x, z } points at height y (a road, a path, a strip of cloth on the ground). */
  ribbon(pts, width, y, col) {
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1, nx = (-dz / l) * (width / 2), nz = (dx / l) * (width / 2);
      this.quad([a.x + nx, y, a.z + nz], [b.x + nx, y, b.z + nz], [b.x - nx, y, b.z - nz], [a.x - nx, y, a.z - nz], col);
    }
    return this;
  }
  /** A flat rectangle on the ground between two corners. */
  rect(x0, z0, x1, z1, y, col) { return this.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], col); }
  get vertexCount() { return this.pos.length / 3; }
  /** Typed arrays ready to upload. */
  finish() { return { pos: Float32Array.from(this.pos), nor: Int8Array.from(this.nor), col: Uint8Array.from(this.col, (v) => Math.max(0, Math.min(255, Math.round(v)))), count: this.pos.length / 3 }; }
}
export { normalize };
