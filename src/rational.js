// Exact fractions with whole-number parts. Every answer in the game is one of these, so nothing is ever compared as a floating point number.
// A value is { n, d } with d > 0 and gcd(n, d) = 1. Numbers stay small (the templates keep them well under 2^40), and every operation checks that.
export const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
const SAFE = 2 ** 50;
export function q(n, d = 1) {
  if (!Number.isInteger(n) || !Number.isInteger(d) || d === 0) throw new Error(`bad fraction ${n}/${d}`);
  if (Math.abs(n) > SAFE || Math.abs(d) > SAFE) throw new Error("number too large");
  if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); return { n: n / g, d: d / g };
}
export const add = (a, b) => q(a.n * b.d + b.n * a.d, a.d * b.d);
export const sub = (a, b) => q(a.n * b.d - b.n * a.d, a.d * b.d);
export const mul = (a, b) => q(a.n * b.n, a.d * b.d);
export const div = (a, b) => q(a.n * b.d, a.d * b.n);
export const eq = (a, b) => a.n === b.n && a.d === b.d;
export const cmp = (a, b) => Math.sign(a.n * b.d - b.n * a.d);
export const isInt = (a) => a.d === 1;
export const neg = (a) => q(-a.n, a.d);
/** A decimal like 3.45 (given as a string so no floating point is involved) as an exact fraction. */
export function fromDecimal(s) {
  const m = /^(-?)(\d+)(?:\.(\d+))?$/.exec(String(s).trim()); if (!m) return null; const frac = m[3] ?? ""; const n = Number(m[2] + frac) * (m[1] ? -1 : 1);
  return q(n, 10 ** frac.length);
}
/** Does this fraction have a finite decimal form (only 2s and 5s in the denominator)? */
export function finiteDecimal(a) { let d = a.d; while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; return d === 1; }
/** The exact decimal text of a fraction, or null if it does not end (such as one third). */
export function toDecimal(a) {
  if (!finiteDecimal(a)) return null; let places = 0; while ((10 ** places) % a.d !== 0) places++;
  const scaled = (Math.abs(a.n) * (10 ** places)) / a.d; let s = String(scaled).padStart(places + 1, "0"); if (places) s = s.slice(0, -places) + "." + s.slice(-places);
  return (a.n < 0 ? "-" : "") + s;
}
/** Plain text of a value: whole numbers and finite decimals as numbers, anything else as a fraction a/b. */
export const show = (a) => (a.d === 1 ? String(a.n) : toDecimal(a) ?? `${a.n}/${a.d}`);
export const showFrac = (a) => (a.d === 1 ? String(a.n) : `${a.n}/${a.d}`);
export function showMixed(a) { if (a.d === 1) return String(a.n); const w = Math.trunc(a.n / a.d), r = Math.abs(a.n) - Math.abs(w) * a.d; return w === 0 ? `${a.n}/${a.d}` : `${w} ${r}/${a.d}`; }
/** A whole-number power. */
export function pow(a, k) { let r = q(1); for (let i = 0; i < k; i++) r = mul(r, a); return r; }
/** Exact square root of a perfect square fraction, else null. */
export function sqrt(a) { if (a.n < 0) return null; const rn = Math.round(Math.sqrt(a.n)), rd = Math.round(Math.sqrt(a.d)); return rn * rn === a.n && rd * rd === a.d ? q(rn, rd) : null; }
/** Round to a whole number of `unit`-sized steps, halves go up (so 2.5 to the nearest whole is 3). Returns an exact fraction. */
export function roundTo(a, unit) { const k = mul(a, q(unit.d, unit.n)); const fl = Math.floor(k.n / k.d); const rem = sub(k, q(fl)); const up = cmp(rem, q(1, 2)) >= 0; return mul(q(fl + (up ? 1 : 0)), unit); }
