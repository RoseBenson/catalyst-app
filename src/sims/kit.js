// Shared helpers for the experiments. A simulation is a plain object (see sims/index.js for the shape); its maths is pure (no DOM) so tests can check it,
// and only draw() touches the page. Outputs are exact where whole numbers or fractions allow, and otherwise continuous formulas that the tests check to a stated tolerance.
import { sv } from "../ui.js";
export const num = (id, label, unit, min, max, step, def, dp = 0) => ({ id, label, unit, type: "num", min, max, step, def, dp });
export const opt = (id, label, opts, def = 0) => ({ id, label, type: "opt", opts, def });
export const out = (id, label, unit, dp = 2) => ({ id, label, unit, dp });
export const defaults = (sim) => Object.fromEntries(sim.vars.map((v) => [v.id, v.def]));
export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
/** Values for a variable across its range (n steps), for drawing a live curve. */
export const range = (v, n = 28) => Array.from({ length: n }, (_, i) => v.min + ((v.max - v.min) * i) / (n - 1));
/** A curve of output yId as variable xId sweeps its range, others held at `vals`. */
export function sweep(sim, vals, xId, yId, n = 28) {
  const v = sim.vars.find((x) => x.id === xId); return range(v, n).map((x) => [x, sim.calc({ ...vals, [xId]: x }).out[yId]]).filter((p) => Number.isFinite(p[1]));
}
export const sweepPlot = (sim, vals, o, xId, yId, name, extra = {}) => {
  const xv = sim.vars.find((v) => v.id === xId), yo = sim.outputs.find((x) => x.id === yId);
  return { xid: xId, yid: yId, x: { label: xv.label, unit: xv.unit, min: xv.min, max: xv.max }, y: { label: yo.label, unit: yo.unit, min: 0 }, lines: [{ name: name ?? yo.label, pts: sweep(sim, vals, xId, yId) }], cursor: { x: vals[xId], y: o[yId] }, ...extra };
};
/** Which of the variables differ between recorded rows: used to judge a fair test. */
export function changedVars(sim, rows) { return sim.vars.filter((v) => new Set(rows.map((r) => r.vals[v.id])).size > 1).map((v) => v.id); }
export const S = (w, h) => sv("svg", { viewBox: `0 0 ${w} ${h}`, class: "diagram", role: "img", focusable: "false" });
export const R = (x, y, w, h, cls = "", rx = 3) => sv("rect", { x, y, width: w, height: h, rx, class: cls });
export const C = (cx, cy, r, cls = "") => sv("circle", { cx, cy, r, class: cls });
export const L = (x1, y1, x2, y2, cls = "") => sv("line", { x1, y1, x2, y2, class: cls });
export const P = (d, cls = "") => sv("path", { d, class: cls });
export const T = (x, y, t, cls = "dg-t", anchor = "middle") => sv("text", { x, y, class: cls, "text-anchor": anchor }, t);
const diffs = (sim, a, b) => sim.vars.filter((v) => a.vals[v.id] !== b.vals[v.id]).map((v) => v.id);
/** The variables with a FAIR comparison in the table: two recorded runs that differ in that variable and nothing else. */
export function fairVars(sim, rows) { const out = new Set(); for (let i = 0; i < rows.length; i++) for (let j = i + 1; j < rows.length; j++) { const d = diffs(sim, rows[i], rows[j]); if (d.length === 1) out.add(d[0]); } return [...out]; }
/** Did any run change more than one variable at once compared with the run before it? */
export const multiChange = (sim, rows) => rows.some((r, i) => i > 0 && diffs(sim, rows[i - 1], r).length > 1);
/** Grade ticked conclusions. A true statement about a variable only counts as supported when the table holds a fair comparison for it. picked: Set of indexes. */
export function judgeConclusions(sim, rows, picked) {
  const fair = fairVars(sim, rows);
  return sim.conclusions.map((c, i) => { const supported = c.ok && (!c.var || fair.includes(c.var)), ticked = picked.has(i), good = ticked === supported;
    const msg = ticked && !supported ? (c.ok ? `True in general, but your table does not show it yet. Compare two runs that change only ${sim.vars.find((v) => v.id === c.var)?.label.toLowerCase() ?? "that variable"}.` : c.why) : !ticked && supported ? "Your data does support this one." : ""; return { i, text: c.t, supported, ticked, good, msg }; });
}
/** "What is the biggest weakness of this test?": the right answer depends on how the table was built. */
export function flawQuestion(sim, rows) {
  const multi = multiChange(sim, rows); const opts = [{ id: "sim", t: sim.flaw }, { id: "multi", t: "In some runs more than one variable changed at once, so you cannot tell which one caused the change." }, { id: "perfect", t: "There is nothing wrong: a simulation is always exact." }, { id: "unit", t: "The units on the sliders were wrong." }];
  const correct = multi ? "multi" : "sim"; const why = { sim: "Every real measurement has limits like this, and a good test plans for them.", multi: "Changing one thing at a time is the heart of a fair test.", perfect: "A simulation is a simplified model: real experiments are messier.", unit: "The units are labelled and consistent." };
  return { opts, correct, why, multi };
}
