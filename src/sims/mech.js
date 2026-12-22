import { num, opt, out, sweepPlot, S, R, C, L, P, T, clamp } from "./kit.js";
const G = { 0: 9.81, 1: 3.71, 2: 1.62 }; const BODY = ["Earth", "Mars", "the Moon"];
/** Pendulum period for a swing of amplitude `deg`: T = 2 pi sqrt(L/g) times (1 + theta^2/16), the first correction for a large swing (theta in radians). Documented model limit: good to about 1% up to 40 degrees. */
export const periodOf = (len, g, deg) => { const th = (deg * Math.PI) / 180; return 2 * Math.PI * Math.sqrt(len / g) * (1 + (th * th) / 16); };
export const pendulum = {
  id: "pendulum", name: "Pendulum timer", strand: "force", band: 2, tool: null, blurb: "Swing a weight on a string. What decides how long one swing takes?",
  question: "What decides how long one swing of a pendulum takes?",
  vars: [num("length", "Length of string", "m", 0.1, 2.5, 0.05, 1, 2), num("mass", "Mass of the weight", "g", 50, 500, 50, 100), num("angle", "Starting angle", "\u00B0", 5, 40, 5, 10), opt("where", "Where on the archipelago", [{ v: 0, l: "Sea level (g 9.81)" }, { v: 1, l: "Low-gravity lab (g 3.71)" }, { v: 2, l: "Very low gravity (g 1.62)" }])],
  outputs: [out("period", "Time for one swing", "s", 2), out("freq", "Swings per second", "Hz", 3), out("per10", "Time for 10 swings", "s", 1)],
  calc(v) { const T0 = periodOf(v.length, G[v.where], v.angle); return { out: { period: T0, freq: 1 / T0, per10: 10 * T0 } }; },
  plot(v, o) { return sweepPlot(this, v, o, "length", "period", "Period"); },
  anim: { kind: "t" },
  draw(v, o, t = 0) {
    const s = S(320, 230), th = ((v.angle * Math.PI) / 180) * Math.cos((2 * Math.PI * t) / o.period), len = 40 + v.length * 70, px = 160, py = 22, bx = px + Math.sin(th) * len, by = py + Math.cos(th) * len;
    s.append(R(90, 12, 140, 10, "dg-fix"), L(px, py, bx, by, "dg-line"), C(px, py, 4, "dg-fix"), C(bx, by, 9 + v.mass / 40, "dg-obj"), T(160, 222, `Period ${o.period.toFixed(2)} s`)); s.setAttribute("aria-label", `A pendulum ${v.length} metres long with a ${v.mass} gram weight, started at ${v.angle} degrees. One swing takes ${o.period.toFixed(2)} seconds.`); return s;
  },
  predict: { var: "length", q: "If you make the string longer, the time for one swing will", opts: ["get longer", "get shorter", "stay the same"], correct: 0, why: "A longer string means a bigger arc to travel and the weight is pulled back more slowly, so each swing takes longer." },
  conclusions: [
    { t: "A longer string makes each swing take longer.", ok: true, var: "length" },
    { t: "A heavier weight makes each swing take longer.", ok: false, var: "mass", why: "Changing the mass does not change the period. Gravity pulls harder on a heavier weight, but it also has more inertia, and the two cancel." },
    { t: "Swinging from a bigger angle changes the time a lot.", ok: false, var: "angle", why: "For small angles the period barely changes with the starting angle. That is why pendulum clocks work." },
    { t: "Gravity does not matter for a pendulum.", ok: false, var: "where", why: "Weaker gravity gives a longer period: swings are slower on the Moon." },
  ],
  flaw: "Timing one swing by hand is unreliable because of reaction time. Time ten swings and divide by ten.",
  goals: { T2: { text: "Find a string length that makes one swing take 2.0 seconds (between 1.95 s and 2.05 s) at sea level.", test: (v, o) => v.where === 0 && o.period >= 1.95 && o.period <= 2.05 }, slow: { text: "Make one swing take longer than 3 seconds without changing the mass.", test: (v, o) => o.period > 3 } },
  misc: [{ id: "mass-period", claim: "Heavier pendulums swing slower or faster.", truth: "The mass of the weight does not change the swing time." }],
};

const RG = 9.81;
/** Block on a ramp of fixed length 2.0 m: a = g (sin theta - mu cos theta), never below zero (it stays put). Time t = sqrt(2 L / a), speed v = sqrt(2 a L). */
export const rampOf = (deg, mu, mass, len = 2) => { const th = (deg * Math.PI) / 180, a = Math.max(0, RG * (Math.sin(th) - mu * Math.cos(th))); return { a, t: a > 0 ? Math.sqrt((2 * len) / a) : NaN, v: Math.sqrt(2 * a * len), push: mass * a, slides: a > 0 }; };
export const ramp = {
  id: "ramp", name: "Ramp and friction", strand: "force", band: 2, tool: "forcemeter", blurb: "Let a block slide down a ramp. Steepness, friction and mass: which ones matter?",
  question: "What decides how quickly a block slides down a ramp?",
  vars: [num("angle", "Ramp angle", "\u00B0", 5, 45, 1, 25), num("mu", "Friction (surface roughness)", "", 0, 0.6, 0.05, 0.2, 2), num("mass", "Mass of the block", "kg", 1, 10, 1, 2)],
  outputs: [out("a", "Acceleration", "m/s^2^", 2), out("t", "Time to slide 2 m", "s", 2), out("v", "Speed at the bottom", "m/s", 2), out("push", "Force speeding it up", "N", 1)],
  calc(v) { const r = rampOf(v.angle, v.mu, v.mass); return { out: { a: r.a, t: r.t, v: r.v, push: r.push }, note: r.slides ? "" : "Friction is strong enough here that the block does not slide." }; },
  plot(v, o) { const pts = []; for (let a = 5; a <= 45; a++) { const r = rampOf(a, v.mu, v.mass); if (r.slides) pts.push([a, r.t]); } return { xid: "angle", yid: "t", x: { label: "Ramp angle", unit: "\u00B0", min: 5, max: 45 }, y: { label: "Time to slide 2 m", unit: "s", min: 0 }, lines: [{ name: "Time", pts }], cursor: Number.isFinite(o.t) ? { x: v.angle, y: o.t } : null }; },
  anim: { kind: "t" },
  draw(v, o, t = 0) {
    const s = S(320, 200), th = (v.angle * Math.PI) / 180, len = 250, x0 = 30, y0 = 170, x1 = x0 + Math.cos(th) * len, y1 = y0 - Math.sin(th) * len; const frac = o.slides ? clamp(0.5 * o.a * (t % (o.t + 1)) ** 2 / 2, 0, 1) : 0;
    const px = x1 - Math.cos(th) * len * frac, py = y1 + Math.sin(th) * len * frac; s.append(P(`M${x0} ${y0}H${x1}V${y1}Z`, "dg-ramp"), L(x1, y1, x0, y0, "dg-line")); const b = sv("g", { transform: `translate(${px} ${py}) rotate(${-v.angle})` }); b.append(R(-14, -22, 26, 22, "dg-obj", 2)); s.append(b, T(160, 192, `${v.angle}\u00B0, friction ${v.mu.toFixed(2)}`));
    s.setAttribute("aria-label", `A ${v.mass} kilogram block on a ${v.angle} degree ramp with friction ${v.mu}. ${o.slides ? "It takes " + o.t.toFixed(2) + " seconds to slide 2 metres." : "It does not slide."}`); return s;
  },
  predict: { var: "angle", q: "If you make the ramp steeper (same friction), the block will reach the bottom", opts: ["sooner", "later", "at the same time"], correct: 0, why: "A steeper ramp gives a bigger part of gravity pulling along the slope, so the block speeds up faster." },
  conclusions: [
    { t: "A steeper ramp makes the block reach the bottom sooner.", ok: true, var: "angle" },
    { t: "A heavier block slides faster down the same ramp.", ok: false, var: "mass", why: "Mass cancels out: a heavier block has more pull down the slope but also more friction and more inertia, so the acceleration is the same." },
    { t: "More friction makes the block take longer or not slide at all.", ok: true, var: "mu" },
  ],
  flaw: "A hand-held stopwatch is slow to start and stop, and a short ramp makes the times small, so the reaction-time error is large. Repeat each run and use the mean.",
  goals: { slide2: { text: "Find a ramp angle and friction that make the block take between 1.5 s and 2.0 s to slide 2 m.", test: (v, o) => o.t >= 1.5 && o.t <= 2.0 }, stay: { text: "Find a setting where the block stays put on a ramp steeper than 20\u00B0.", test: (v, o) => v.angle > 20 && !(o.a > 0) } },
  misc: [{ id: "mass-fall", claim: "Heavier objects always fall or slide faster.", truth: "Without air resistance every mass has the same acceleration." }],
};
