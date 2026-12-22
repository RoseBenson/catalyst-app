// Research quests: the list, and the runner that walks through a quest's steps (scan, question, experiment, judgement) one at a time.
import { h, put, rich, icon, plain } from "../ui.js";
import { QUESTS, questById, buildRun, questStatus, questState, advanceQuest, replayQuest, scanned, doneCount } from "../game.js";
import { PLACES, placeById, strandById, BANDS } from "../world.js";
import { specimenById } from "../content/specimens.js";
import { simById } from "../sims/index.js";
import { skillById } from "../skills.js";
import { head, card, link, pill, ring } from "./common.js";
import { questionCard } from "./quiz.js";
import { scanPanel } from "./guide.js";
import { experiment } from "./lab.js";

function stepName(s) { return s.t === "scan" ? `Scan: ${specimenById(s.spec)?.name ?? s.spec}` : s.t === "q" ? skillById(s.skill)?.name ?? "Question" : s.t === "lab" ? `Experiment: ${simById(s.sim)?.name ?? s.sim}` : "Judgement call"; }
export function quests(root, ctx) {
  const p = ctx.profile(), n = doneCount(p);
  put(root, head("Research", "Research quests", `${n} of ${QUESTS.length} finished. Each quest is three to six steps. Some have more than one defensible approach. Everything here is waiting for review.`),
    PLACES.map((pl) => { const qs = QUESTS.filter((q) => q.place === pl.id); if (!qs.length) return null; const open = n >= pl.need;
      return h("section", { class: "qsec", "aria-labelledby": "q-" + pl.id }, h("h2", { id: "q-" + pl.id }, pl.name, " ", open ? null : pill(`opens after ${pl.need} quests`, "lock")), h("ul", { class: "cards3" }, qs.map((q) => { const st = questState(p, q.id), qs2 = questStatus(p, q);
        return h("li", { class: "card qcard" + (st.done ? " done" : "") }, h("p", { class: "kicker" }, `${strandById(q.strand).short} \u00B7 ${BANDS[q.band - 1].name}`), h("h3", {}, q.title), h("p", {}, rich(q.brief)), q.reward ? h("p", { class: "reward" }, icon("star"), " Earns: ", q.reward.instrument ? "an instrument" : "a way to get around") : null,
          !qs2.open ? h("p", { class: "fb bad" }, icon("lock"), " ", qs2.why) : link(st.done ? "Review this quest" : st.step ? `Continue (step ${st.step + 1} of ${q.steps.length})` : `Start (${q.steps.length} steps)`, "#/quest/" + q.id, st.done ? "secondary" : "primary", st.done ? "check" : "arrow")); })));
    }));
}
export function quest(root, ctx, [id]) {
  const q = questById(id); if (!q) { put(root, head("Research", "Quest not found"), link("All quests", "#/quests")); return; }
  const p = ctx.profile(), place = placeById(q.place), qs = questStatus(p, q); if (!qs.open) { put(root, head(place.name, q.title), card("", h("p", { class: "fb bad" }, icon("lock"), " ", qs.why), link("Back to quests", "#/quests", "secondary", "back"))); return; }
  const run = buildRun(q, p); let cleanup = null; let gained = [];
  const st = () => questState(p, q.id); const stepper = () => h("ol", { class: "steps", "aria-label": "Steps" }, q.steps.map((s, i) => h("li", { class: i < st().step ? "done" : i === st().step ? "now" : "", "aria-current": i === st().step && !st().done ? "step" : null }, h("span", { class: "sn" }, i < st().step ? icon("check") : String(i + 1)), h("span", {}, stepName(s)))));
  const next = (i) => { const r = advanceQuest(p, q, i); ctx.save(); if (r.finished) gained = r.gained; show(); };
  function show() {
    cleanup?.(); cleanup = null; const s = st(), i = s.step;
    if (s.done && i >= q.steps.length) {
      const skills = [...new Set(q.steps.filter((x) => x.t === "q").map((x) => skillById(x.skill).name))];
      put(root, head(place.name + " \u00B7 Research quest", q.title), card("", h("h2", {}, "Quest complete"), h("p", {}, rich(q.brief)), gained.length ? h("div", { class: "gain", role: "status" }, h("h3", {}, "Gained"), h("ul", {}, gained.map((g) => h("li", {}, icon("star"), " ", g)))) : null, skills.length ? h("p", {}, h("b", {}, "You practised: "), skills.join("; "), ".") : null, h("div", { class: "row" }, link("Back to " + place.name, "#/place/" + place.id, "secondary", "back"), link("Roam the island", "#/world", "secondary", "compass"), link("More quests", "#/quests", "primary", "clip"), h("button", { type: "button", class: "btn secondary", onclick: () => { replayQuest(p, q); ctx.save(); location.reload(); } }, icon("repeat"), h("span", {}, "Replay with new questions")))), stepper()); ctx.say("Quest complete."); return;
    }
    const step = run[i]; const area = h("div", { class: "stepbody" });
    put(root, head(`${place.name} \u00B7 ${strandById(q.strand).short} \u00B7 Step ${i + 1} of ${q.steps.length}`, q.title, i === 0 ? q.brief : null), h("div", { class: "quest-grid" }, h("aside", { class: "card" }, h("h2", { class: "h3" }, "Steps"), stepper()), h("div", {}, step.say ? h("p", { class: "say" }, rich(step.say)) : null, area)));
    if (step.t === "scan") { const sp = specimenById(step.spec); if (scanned(p, sp.id)) area.append(card("", h("p", { class: "fb good" }, icon("check"), ` ${sp.name} is already in your Field Guide.`), h("button", { type: "button", class: "btn primary", onclick: () => next(i) }, "Continue"))); else { const holder = h("div", {}); area.append(holder, h("div", { id: "qnext" })); holder.append(scanPanel(ctx, sp, { onDone: () => { area.querySelector("#qnext").replaceChildren(h("button", { type: "button", class: "btn primary", onclick: () => next(i) }, "Continue")); } })); if (!holder.querySelector(".choices")) area.append(link("Open the specimen in the guide", "#/scan/" + sp.id, "secondary")); } }
    else if (step.t === "q") area.append(questionCard(ctx, step.qn, { onNext: () => next(i), nextLabel: i === q.steps.length - 1 ? "Finish the quest" : "Next step" }));
    else if (step.t === "lab") { const sim = simById(step.sim), holder = h("div", {}); const ex = experiment(ctx, sim, { goal: step.goal, embedded: true, onFinish: ({ goalMet }) => { holder.append(h("div", { class: "row" }, h("button", { type: "button", class: "btn primary", onclick: () => next(i) }, i === q.steps.length - 1 ? "Finish the quest" : "Next step"))); } }); holder.prepend(ex); area.append(holder); cleanup = () => ex.cleanup?.(); }
    else if (step.t === "pick") { const fb = h("div", { class: "qn-fb", role: "status", "aria-live": "polite" }), acts = h("div", { class: "qn-actions" }); const best = step.opts.find((o) => o.g === "best");
      area.append(h("section", { class: "card pick" }, h("p", { class: "qn-prompt" }, rich(step.prompt)), step.think ? h("p", { class: "muted" }, "Think about: ", rich(step.think)) : null, h("div", { class: "choices", role: "group", "aria-label": "Choices" }, step.opts.map((o) => h("button", { type: "button", class: "choice", onclick: (e) => { const b = e.currentTarget; if (o.g === "no") { b.disabled = true; b.classList.add("is-wrong"); fb.replaceChildren(h("p", { class: "fb bad" }, h("b", {}, "Not that one. "), rich(o.why), " Try another.")); } else { area.querySelectorAll(".choice").forEach((x) => { x.disabled = true; }); b.classList.add("is-right"); fb.replaceChildren(h("p", { class: "fb good" }, h("b", {}, o.g === "best" ? "A strong choice. " : "Also defensible. "), rich(o.why), o.g === "ok" && best ? h("span", {}, " An even stronger choice: ", rich(best.t)) : null)); acts.replaceChildren(h("button", { type: "button", class: "btn primary", onclick: () => next(i) }, i === q.steps.length - 1 ? "Finish the quest" : "Next step")); } } }, rich(o.t)))), fb, acts)); }
  }
  show(); return () => cleanup?.();
}
