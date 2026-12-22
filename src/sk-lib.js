// Building blocks for the skill generators. A question is a plain object:
//   { kind: "num", prompt, answer, dp, unit, tol, hints, worked, meta, visual? }   a typed number
//   { kind: "choice", prompt, choices: [{ t, why?, misc? }], correct, hints, worked, meta, visual? }   pick one
// `meta` holds the inputs the question was built from, so tests can recompute the answer independently. Distractors are never equal to the answer.
import { fmt, parseNum, plain } from "./ui.js";
export const ints = (r, lo, hi, step = 1) => lo + step * r.int(0, Math.floor((hi - lo) / step));
/** A multiple-choice question. ok: text or { t, why }; bad: array of text or { t, why, misc }. Wrong choices equal to the right one (or each other) are dropped; at least 2 wrong are kept. */
export function mc(r, { prompt, ok, bad, hints = [], worked = [], meta = {}, visual = null, keep = 3, fixed = false }) {
  const right = typeof ok === "string" ? { t: ok } : ok; const seen = new Set([right.t]); const wrong = [];
  for (const b of bad) { const o = typeof b === "string" ? { t: b } : b; if (!seen.has(o.t)) { seen.add(o.t); wrong.push(o); } }
  if (wrong.length < 2) throw new Error("too few distinct wrong choices for: " + prompt);
  const picked = fixed ? wrong.slice(0, keep) : r.sample(wrong, keep); const all = fixed ? (() => { const at = r.int(0, picked.length); return [...picked.slice(0, at), right, ...picked.slice(at)]; })() : r.shuffle([right, ...picked]);
  return { kind: "choice", prompt, choices: all, correct: all.indexOf(right), hints, worked, meta, visual };
}
/** A typed-number question. The answer is checked to within tol (default half of the last decimal place asked for). */
export const nq = ({ prompt, answer, dp = 0, unit = "", hints = [], worked = [], meta = {}, visual = null, tol }) => ({ kind: "num", prompt, answer, dp, unit, tol: tol ?? 0.5 * 10 ** -dp, hints, worked, meta, visual });
/** Check an input (string for a number question, index for a choice). { ok, value } */
export function check(q, input) {
  if (q.kind === "choice") return { ok: Number(input) === q.correct };
  const v = parseNum(input); return { ok: Number.isFinite(v) && Math.abs(v - q.answer) <= q.tol + 1e-9, value: v };
}
export const answerText = (q) => (q.kind === "num" ? fmt(q.answer, q.dp, true) : plain(q.choices[q.correct].t));
/** Pool-based facts: items { q, a, why, bad? } where wrong answers come from `bad` or from the other items' answers. */
export function fromPool(r, pool, { hint = "Think about what you have seen in the field.", keep = 3 } = {}) {
  const it = r.pick(pool); const others = [...new Set(pool.map((p) => p.a).filter((a) => a !== it.a))];
  const bad = (it.bad ?? []).map((b) => (typeof b === "string" ? { t: b } : b)).concat(r.shuffle(others).map((t) => ({ t })));
  return mc(r, { prompt: it.q, ok: { t: it.a, why: it.why }, bad, hints: [it.hint ?? hint], worked: [it.why], keep, meta: { item: it.q } });
}
