// One generated science question as a card: a typed number or a choice. A wrong answer gets a hint first, then (after the second miss) the worked solution, never a penalty.
// Only the first try counts towards mastery. A wrong choice that matches a common misconception explains the misconception.
import { h, rich, graph, fmt, plain } from "../ui.js";
import { check, answerText } from "../sk-lib.js";
import { recordAnswer, MISC_TEXT } from "../game.js";
const visual = (v) => { if (!v) return null; const pts = v.pts; return h("figure", { class: "qn-fig" }, graph({ x: { ...v.x, min: 0 }, y: { ...v.y, min: 0 }, lines: v.dots ? [] : [{ name: "data", pts }], dots: v.dots || pts.length < 5 ? pts.map(([x, y]) => ({ x, y })) : [], label: `${v.y.label} against ${v.x.label}. Points: ${pts.map((p) => `(${p[0]}, ${p[1]})`).join(", ")}`, w: 380, hgt: 230 }), h("figcaption", { class: "sr" }, `Points: ${pts.map((p) => `${p[0]}, ${p[1]}`).join("; ")}`));
};
/** questionCard(ctx, q, { onNext(result), nextLabel }) -> element. result: { correct (first try), tries } */
export function questionCard(ctx, q, { onNext, nextLabel = "Next", record = true } = {}) {
  let tries = 0, done = false, first = null; const fb = h("div", { class: "qn-fb", role: "status", "aria-live": "polite" }), actions = h("div", { class: "qn-actions" }); const body = h("div", { class: "qn-body" });
  const finish = (correct) => { done = true; if (first === null) first = correct; if (record) { recordAnswer(ctx.profile(), q.skill, first === true, q.misc ?? null); ctx.save(); } body.querySelectorAll("button.choice, input, .qn-check").forEach((e) => { e.disabled = true; }); if (onNext) actions.replaceChildren(h("button", { type: "button", class: "btn primary", onclick: () => onNext({ correct: first === true, tries }) }, nextLabel)); };
  const wrong = (misc, why) => {
    tries++; if (first === null) first = false; if (misc) { ctx.profile().misses[misc] = (ctx.profile().misses[misc] ?? 0) + 1; ctx.S.save(); }
    if (tries === 1) fb.replaceChildren(h("p", { class: "fb bad" }, h("b", {}, "Not quite. "), misc ? rich(`${why ?? ""} Many people think "${MISC_TEXT[misc] ?? "that"}": check it against the evidence.`) : rich(why ?? "Have another look."), q.hints?.[0] ? h("span", { class: "hint" }, " Hint: ", rich(q.hints[0])) : null));
    else { fb.replaceChildren(h("p", { class: "fb bad" }, h("b", {}, "Here is how to work it out. "), "The answer is ", h("b", {}, rich(answerText(q) + (q.unit ? " " + q.unit : ""))), "."), h("ol", { class: "worked" }, q.worked.map((w) => h("li", {}, rich(w))))); finish(false); }
  };
  const right = () => { tries++; fb.replaceChildren(h("p", { class: "fb good" }, h("b", {}, first === null || first === true ? "Correct. " : "Right. "), q.choices ? rich(q.choices[q.correct].why ?? "") : ""), q.worked?.length && q.kind === "num" ? h("ol", { class: "worked" }, q.worked.map((w) => h("li", {}, rich(w)))) : null); finish(true); };
  if (q.kind === "choice") {
    body.append(h("div", { class: "choices", role: "group", "aria-label": "Answers" }, q.choices.map((c, i) => h("button", { type: "button", class: "choice", onclick: (e) => { if (done) return; if (i === q.correct) { e.currentTarget.classList.add("is-right"); right(); } else { e.currentTarget.classList.add("is-wrong"); e.currentTarget.disabled = true; wrong(c.misc, c.why); } } }, rich(c.t)))));
  } else {
    const inp = h("input", { class: "qn-input", type: "text", inputmode: "decimal", autocomplete: "off", id: "qn-" + q.seed + q.skill, "aria-label": "Your answer" + (q.unit ? ", in " + plain(q.unit) : "") });
    const go = () => { if (done) return; const r = check(q, inp.value); if (!inp.value.trim() || Number.isNaN(r.value)) { fb.replaceChildren(h("p", { class: "fb bad" }, "Type a number, for example 2.5.")); return; } r.ok ? right() : wrong(null, `${fmt(r.value, Math.max(q.dp, 2))} is not it.`); };
    inp.addEventListener("keydown", (e) => { if (e.key === "Enter") go(); });
    body.append(h("div", { class: "qn-row" }, h("label", { class: "sr", for: inp.id }, "Your answer"), inp, q.unit ? h("span", { class: "qn-unit" }, rich(q.unit)) : null, h("button", { type: "button", class: "btn primary qn-check", onclick: go }, "Check")));
  }
  return h("section", { class: "qn card", "aria-label": "Question" }, h("p", { class: "qn-prompt" }, rich(q.prompt)), visual(q.visual), body, fb, actions);
}
