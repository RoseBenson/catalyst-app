// The experiment bench: question, prediction, controlled runs with live graph, a data table, conclusions and "what could be wrong with this test?".
// The same component runs inside a quest (with a goal) and on the free Lab page. Finished experiments are written to the Research Journal.
import { h, put, rich, plain, graph, table, fmt, icon } from "../ui.js";
import { SIMS, simById } from "../sims/index.js";
import { defaults, fairVars, judgeConclusions, flawQuestion, changedVars } from "../sims/kit.js";
import { strandById, PLACE_LABS, PLACES, instrumentById } from "../world.js";
import { todayIso } from "../dates.js";
import { hasTool } from "../game.js";
import { head, card, link, pill } from "./common.js";

const showVal = (v, x) => (v.type === "opt" ? v.opts.find((o) => o.v === x)?.l ?? x : fmt(x, v.dp ?? 0, true));
const showOut = (o, x) => (typeof x === "string" ? x : fmt(x, o.dp, true));
/** experiment(ctx, sim, { goal, onFinish({ goalMet, entry }) }) -> element with a .cleanup() */
export function experiment(ctx, sim, { goal = null, onFinish, embedded = false } = {}) {
  const goalDef = goal ? sim.goals[goal] : null; const S = { phase: sim.predict ? "predict" : "run", vals: defaults(sim), rows: [], pred: null, playing: false, t: 0, picked: new Set(), flaw: null, tries: 0, goalMet: false }; let raf = 0;
  const root = h("section", { class: "lab", "aria-label": sim.name }); const live = h("p", { class: "sr", role: "status", "aria-live": "polite" });
  const calc = () => sim.calc(S.vals);
  const stopAnim = () => { S.playing = false; cancelAnimationFrame(raf); };
  const diagramHost = h("div", { class: "lab-diagram" }), readHost = h("dl", { class: "readout" }), graphHost = h("div", { class: "lab-graph" }), tableHost = h("div", { class: "lab-table" }), goalHost = h("p", { class: "goal", role: "status" });
  const refresh = () => {
    const r = calc(); const o = r.out; diagramHost.replaceChildren(sim.draw(S.vals, o, S.t));
    readHost.replaceChildren(...sim.outputs.flatMap((x) => [h("dt", {}, rich(x.label)), h("dd", {}, h("span", { class: "num" }, rich(showOut(x, o[x.id]))), x.unit ? h("span", { class: "unit" }, rich(" " + x.unit)) : null)]));
    const pl = sim.plot(S.vals, o); const dots = pl.xid ? S.rows.map((row) => ({ x: row.vals[pl.xid], y: row.out[pl.yid], cls: "rec" })).filter((d) => Number.isFinite(d.y)) : []; graphHost.replaceChildren(graph({ x: pl.x, y: pl.y, lines: pl.lines, cursor: pl.cursor, dots, label: `${pl.y.label} against ${pl.x.label}. The marker shows the current setting.` }));
    if (goalDef) { const met = S.rows.some((row) => goalDef.test(row.vals, row.out, sim.calc(row.vals))); S.goalMet = met; const now = goalDef.test(S.vals, o, r); goalHost.replaceChildren(icon(met ? "check" : "scan"), " ", h("span", {}, met ? "Goal met and recorded." : now ? "This setting meets the goal. Record the run to keep it." : "Goal: " + goalDef.text)); goalHost.className = "goal" + (met ? " met" : ""); }
    if (r.note) readHost.append(h("dt", { class: "sr" }, "Note"), h("dd", { class: "note" }, r.note));
  };
  const drawTable = () => {
    if (!S.rows.length) { tableHost.replaceChildren(h("p", { class: "muted" }, "Record at least three runs, changing one variable at a time, to build evidence.")); return; }
    const head2 = ["#", ...sim.vars.map((v) => v.label + (v.unit ? ` (${v.unit})` : "")), ...sim.outputs.slice(0, 2).map((x) => x.label + (x.unit ? ` (${x.unit})` : ""))];
    tableHost.replaceChildren(h("div", { class: "tbl-wrap", tabindex: "0", role: "region", "aria-label": "Recorded runs" }, table(head2, S.rows.map((row, i) => [String(i + 1), ...sim.vars.map((v) => showVal(v, row.vals[v.id])), ...sim.outputs.slice(0, 2).map((x) => showOut(x, row.out[x.id]))]), "tbl", "Your recorded runs")), h("button", { type: "button", class: "btn secondary small", onclick: () => { S.rows.pop(); drawTable(); refresh(); } }, icon("minus"), h("span", {}, "Remove last run")));
  };
  const controls = () => h("div", { class: "controls" }, sim.vars.map((v) => {
    if (v.type === "opt") return h("fieldset", { class: "ctl opt" }, h("legend", {}, rich(v.label)), h("div", { class: "seg", role: "radiogroup" }, v.opts.map((o) => h("button", { type: "button", role: "radio", "aria-checked": String(S.vals[v.id] === o.v), class: S.vals[v.id] === o.v ? "on" : "", onclick: () => { S.vals[v.id] = o.v; mount(); live.textContent = `${v.label}: ${o.l}`; } }, rich(o.l)))));
    const id = "v-" + sim.id + "-" + v.id, out = h("output", { for: id, class: "num" }, showVal(v, S.vals[v.id]) + (v.unit ? " " + v.unit : ""));
    const inp = h("input", { type: "range", id, min: v.min, max: v.max, step: v.step, value: S.vals[v.id], "aria-valuetext": showVal(v, S.vals[v.id]) + (v.unit ? " " + plain(v.unit) : "") });
    inp.addEventListener("input", () => { S.vals[v.id] = Number(inp.value); out.textContent = showVal(v, S.vals[v.id]) + (v.unit ? " " + plain(v.unit) : ""); inp.setAttribute("aria-valuetext", out.textContent); refresh(); });
    inp.addEventListener("change", () => { const o = calc().out; live.textContent = sim.outputs.slice(0, 2).map((x) => `${plain(x.label)} ${showOut(x, o[x.id])} ${plain(x.unit ?? "")}`).join(". "); });
    return h("div", { class: "ctl" }, h("label", { for: id }, rich(v.label)), h("div", { class: "ctl-row" }, inp, out));
  }));
  const play = () => {
    if (!sim.anim) return null; const calmMode = ctx.calm();
    if (calmMode) return h("p", { class: "muted" }, "Motion is switched off (calm mode). Use the sliders to see each setting.");
    const b = h("button", { type: "button", class: "btn secondary", "aria-pressed": "false" }, icon("play"), h("span", {}, "Play the motion"));
    b.addEventListener("click", () => {
      if (S.playing) { stopAnim(); b.setAttribute("aria-pressed", "false"); b.lastChild.textContent = "Play the motion"; return; } S.playing = true; b.setAttribute("aria-pressed", "true"); b.lastChild.textContent = "Pause"; let last = performance.now(); if (sim.anim.kind === "var" && S.vals[sim.anim.id] >= sim.vars.find((v) => v.id === sim.anim.id).max) S.vals[sim.anim.id] = 0;
      const loop = (now) => { if (!S.playing) return; const dt = Math.min(0.1, (now - last) / 1000); last = now; S.t += dt; if (sim.anim.kind === "var") { const v = sim.vars.find((x) => x.id === sim.anim.id); S.vals[v.id] = Math.min(v.max, S.vals[v.id] + dt * sim.anim.perSec); if (S.vals[v.id] >= v.max) { stopAnim(); b.setAttribute("aria-pressed", "false"); b.lastChild.textContent = "Play the motion"; } const el = root.querySelector("#v-" + sim.id + "-" + v.id); if (el) { el.value = S.vals[v.id]; el.nextSibling.textContent = showVal(v, S.vals[v.id]) + " " + (v.unit ?? ""); } } refresh(); raf = requestAnimationFrame(loop); }; raf = requestAnimationFrame(loop);
    }); return b;
  };
  const record = () => { if (S.rows.length >= 14) { live.textContent = "The table is full: remove a run first."; return; } const r = calc(); S.rows.push({ vals: { ...S.vals }, out: { ...r.out } }); live.textContent = `Run ${S.rows.length} recorded.`; drawTable(); refresh(); mountNav(); };
  const nav = h("div", { class: "lab-nav" }); const mountNav = () => {
    const fair = fairVars(sim, S.rows), ready = S.rows.length >= 3 && (!goalDef || S.goalMet);
    nav.replaceChildren(h("button", { type: "button", class: "btn secondary", onclick: record }, icon("plus"), h("span", {}, "Record this run")), h("button", { type: "button", class: "btn primary", disabled: !ready, "aria-describedby": "lab-need", onclick: () => { stopAnim(); S.phase = "conclude"; mount(); } }, h("span", {}, "I have enough data")), h("p", { id: "lab-need", class: "muted" }, ready ? (fair.length ? `You have fair comparisons for: ${fair.map((f) => sim.vars.find((v) => v.id === f).label.toLowerCase()).join(", ")}.` : "Tip: change just one variable between two runs to compare fairly.") : `Record at least three runs${goalDef && !S.goalMet ? " and meet the goal" : ""} to continue (${S.rows.length} so far).`));
  };
  function mount() {
    stopAnim(); S.t = 0;
    if (S.phase === "predict") { put(root, head2(), h("div", { class: "card predict" }, h("h2", { class: "h3" }, "1. Predict"), h("p", { class: "qn-prompt" }, rich(sim.predict.q)), h("div", { class: "choices", role: "group", "aria-label": "Prediction" }, sim.predict.opts.map((o, i) => h("button", { type: "button", class: "choice", onclick: () => { S.pred = { idx: i, ok: i === sim.predict.correct, text: o }; S.phase = "run"; mount(); live.textContent = S.pred.ok ? "Good prediction. Now test it." : "Interesting. Now test your prediction against the data."; } }, rich(o)))), h("p", { class: "muted" }, "Predicting first is part of the scientific method: you compare the data with what you expected.")), live); return; }
    if (S.phase === "run") { put(root, head2(), S.pred ? h("p", { class: "predicted" }, pill("Your prediction"), " ", rich(sim.predict.q + " " + S.pred.text + ".")) : null, goalDef ? goalHost : null, h("div", { class: "lab-grid" }, h("div", { class: "lab-left card" }, diagramHost, play(), readHost, graphHost), h("div", { class: "lab-right card" }, h("h2", { class: "h3" }, "2. Run the test"), controls(), nav, tableHost)), live); refresh(); drawTable(); mountNav(); return; }
    if (S.phase === "conclude") { concludeView(); return; }
    doneView();
  }
  const head2 = () => h("header", { class: "lab-head" }, h("p", { class: "kicker" }, strandById(sim.strand).name), h(embedded ? "h2" : "h1", { tabindex: "-1" }, sim.name), h("p", { class: "lede" }, rich(sim.question)));
  function concludeView() {
    const fair = fairVars(sim, S.rows); const fq = flawQuestion(sim, S.rows); const graded = S.tries ? judgeConclusions(sim, S.rows, S.picked) : null; const ok = graded?.every((g) => g.good), flawOk = S.flaw === fq.correct;
    const boxes = sim.conclusions.map((c, i) => { const id = `c-${sim.id}-${i}`; const g = graded?.[i]; return h("li", { class: "tick" + (g ? (g.good ? " good" : " bad") : "") }, h("input", { type: "checkbox", id, checked: S.picked.has(i), onchange: (e) => { e.target.checked ? S.picked.add(i) : S.picked.delete(i); } }), h("label", { for: id }, rich(c.t)), g?.msg ? h("p", { class: "tick-why" }, rich(g.msg)) : null); });
    put(root, head2(), h("div", { class: "card" }, h("h2", { class: "h3" }, "3. What does your data show?"), h("p", { class: "muted" }, fair.length ? `Fair comparisons in your table: ${fair.map((f) => sim.vars.find((v) => v.id === f).label.toLowerCase()).join(", ")}. Changed variables overall: ${changedVars(sim, S.rows).map((f) => sim.vars.find((v) => v.id === f).label.toLowerCase()).join(", ") || "none"}.` : "Your table has no fair comparison yet (two runs differing in only one variable). Your conclusions can only be tentative."), h("fieldset", { class: "ticks" }, h("legend", {}, "Tick every statement your data supports"), h("ul", { class: "ticklist" }, boxes)),
      graded ? h("p", { class: "fb " + (ok ? "good" : "bad"), role: "status" }, ok ? "Your conclusions match the evidence." : "Some choices need another look: read the notes above.") : null, h("button", { type: "button", class: "btn secondary", onclick: () => { S.tries++; concludeView(); } }, "Check my conclusions")),
      h("div", { class: "card" }, h("h3", {}, "4. What could be wrong with this test?"), h("div", { class: "choices", role: "group", "aria-label": "Weakness of the test" }, fq.opts.map((o) => h("button", { type: "button", class: "choice" + (S.flaw === o.id ? (o.id === fq.correct ? " is-right" : " is-wrong") : ""), onclick: () => { S.flaw = o.id; concludeView(); } }, rich(o.t)))), S.flaw ? h("p", { class: "fb " + (flawOk ? "good" : "bad"), role: "status" }, flawOk ? "Yes. " : "Not the biggest one. ", rich(fq.why[S.flaw] + (flawOk ? "" : ` The weakness here is: ${fq.opts.find((o) => o.id === fq.correct).t}`))) : null),
      h("div", { class: "row" }, h("button", { type: "button", class: "btn secondary", onclick: () => { S.phase = "run"; mount(); } }, icon("back"), h("span", {}, "Back to the runs")), h("button", { type: "button", class: "btn primary", disabled: !(S.tries && S.flaw), onclick: finish }, "Finish and save to my journal")), live);
  }
  function finish() {
    const graded = judgeConclusions(sim, S.rows, S.picked), fq = flawQuestion(sim, S.rows); const entry = { id: sim.id + "-" + Date.now().toString(36), sim: sim.id, name: sim.name, date: todayIso(), question: sim.question, goal: goalDef?.text ?? null, goalMet: S.goalMet, prediction: S.pred ? { text: `${sim.predict.q} ${S.pred.text}`, ok: S.pred.ok } : null, vars: sim.vars.map((v) => ({ id: v.id, label: v.label, unit: v.unit ?? "" })), outs: sim.outputs.slice(0, 3).map((x) => ({ id: x.id, label: x.label, unit: x.unit ?? "", dp: x.dp })), rows: S.rows.map((r) => ({ vals: r.vals, out: Object.fromEntries(Object.entries(r.out).map(([k, v]) => [k, v])) })), conclusions: graded.filter((g) => g.supported).map((g) => g.text), fair: fairVars(sim, S.rows), flaw: fq.opts.find((o) => o.id === fq.correct).t, flawOk: S.flaw === fq.correct, conclusionsOk: graded.every((g) => g.good) };
    ctx.profile().journal.push(entry); ctx.save(); S.phase = "done"; S.entry = entry; mount(); onFinish?.({ goalMet: S.goalMet, entry });
  }
  function doneView() {
    const e = S.entry; put(root, head2(), h("div", { class: "card" }, h("h3", {}, "Saved to your Research Journal"), h("p", {}, `You recorded ${e.rows.length} runs.${e.fair.length ? " Fair comparisons: " + e.fair.map((f) => sim.vars.find((v) => v.id === f).label.toLowerCase()).join(", ") + "." : ""}`), h("ul", {}, e.conclusions.map((c) => h("li", {}, rich(c)))), h("div", { class: "row" }, link("Open my lab report", "#/journal/" + (ctx.profile().journal.length - 1), "primary", "print"), h("button", { type: "button", class: "btn secondary", onclick: () => { S.rows = []; S.pred = null; S.picked = new Set(); S.flaw = null; S.tries = 0; S.goalMet = false; S.vals = defaults(sim); S.phase = sim.predict ? "predict" : "run"; mount(); } }, icon("repeat"), h("span", {}, "Run it again")))));
  }
  mount(); root.cleanup = stopAnim; return root;
}
const LABS = () => SIMS;
export function lab(root, ctx, [id]) {
  const p = ctx.profile();
  if (id) {
    const sim = simById(id); if (!sim) { put(root, head("Laboratory", "Experiment not found"), link("All experiments", "#/lab")); return; }
    if (sim.tool && !hasTool(p, sim.tool)) { put(root, head("Laboratory", sim.name), card("", h("p", { class: "fb bad" }, icon("lock"), ` This experiment needs the ${instrumentById(sim.tool).name.toLowerCase()}. You earn it from a research quest: see the Kit page.`), link("Open the Kit page", "#/kit", "secondary"))); return; }
    const ex = experiment(ctx, sim); put(root, ex, h("p", {}, link("All experiments", "#/lab", "secondary", "back"))); return () => ex.cleanup?.();
  }
  put(root, head("Laboratory", "Experiments you run yourself", "Every experiment follows the scientific method: a question, a prediction, controlled runs, a data table, a graph, conclusions, and a hard look at what could be wrong with the test."),
    h("ul", { class: "cards3" }, LABS().map((s) => { const locked = s.tool && !hasTool(p, s.tool); const where = PLACES.filter((pl) => (PLACE_LABS[pl.id] ?? []).includes(s.id)).map((pl) => pl.short); return h("li", { class: "card simcard" }, h("p", { class: "kicker" }, strandById(s.strand).short + " \u00B7 Band " + s.band), h("h2", {}, s.name), h("p", {}, rich(s.blurb)), where.length ? h("p", { class: "muted" }, "Set up at: " + where.join(", ")) : null, locked ? h("p", { class: "fb bad" }, icon("lock"), ` Needs the ${instrumentById(s.tool).name.toLowerCase()}`) : link("Open the bench", "#/lab/" + s.id, "primary", "flask")); })),
    h("p", { class: "muted" }, "Never copy chemistry, heating or electricity experiments at home without an adult. These benches are virtual."));
}
