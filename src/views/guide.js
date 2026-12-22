// The Field Guide (a collection of specimen plates grouped by place) and the scan panel that asks an observation question BEFORE a specimen is catalogued.
import { h, put, rich, icon } from "../ui.js";
import { SPECIMENS, specimenById } from "../content/specimens.js";
import { PLACES, placeById, strandById, instrumentById } from "../world.js";
import { plate } from "../plates.js";
import { scanBlock, recordScan, scanned, guideCount } from "../game.js";
import { hourOf } from "../store.js";
import { head, card, link, ring, plateCard } from "./common.js";

/** The scan panel: plate, observation question, feedback. onDone({ ok }) after the specimen is catalogued. */
export function scanPanel(ctx, spec, { onDone, onClose } = {}) {
  const p = ctx.profile(); const block = scanBlock(p, spec, hourOf(p)); const wrap = h("section", { class: "scanpanel card", "aria-label": `Scan: ${spec.name}` });
  const draw = (state) => {
    if (block) { put(wrap, h("div", { class: "sp-art" }, plate(spec.kind)), h("div", { class: "sp-main" }, h("p", { class: "kicker" }, placeById(spec.place).name), h("h2", {}, spec.name), h("p", { class: "plate-label" }, spec.label), h("p", { class: "fb bad" }, icon("lock"), " ", block), onClose ? h("button", { type: "button", class: "btn secondary", onclick: onClose }, "Close") : null)); return; }
    if (state.done) { put(wrap, h("div", { class: "sp-art got" }, plate(spec.kind)), h("div", { class: "sp-main" }, h("p", { class: "kicker" }, "Catalogued in your Field Guide"), h("h2", {}, spec.name), h("p", { class: "plate-label" }, spec.label), h("p", { class: "fb good" }, rich(state.help ? "Catalogued with help. " : "Well observed. "), rich(spec.why)), h("p", { class: "fact" }, h("b", {}, "Field note: "), rich(spec.fact)), h("div", { class: "row" }, link("Open the Field Guide", "#/guide", "secondary", "book"), onClose ? h("button", { type: "button", class: "btn primary", onclick: () => onClose() }, "Keep exploring") : null))); return; }
    put(wrap, h("div", { class: "sp-art" }, plate(spec.kind)), h("div", { class: "sp-main" }, h("p", { class: "kicker" }, `${placeById(spec.place).name} \u00B7 ${strandById(spec.strand).short}`), h("h2", {}, spec.name), h("p", { class: "plate-label" }, spec.label), h("p", { class: "obs-q" }, h("b", {}, "What do you notice? "), rich(spec.q)),
      h("div", { class: "choices", role: "group", "aria-label": "Observations" }, spec.opts.map((o, i) => h("button", { type: "button", class: "choice", disabled: state.gone?.includes(i), onclick: () => { if (i === spec.correct) { recordScan(p, spec.id, true); ctx.save(); ctx.say(`${spec.name} catalogued.`); draw({ done: true }); onDone?.({ ok: true }); } else { const gone = [...(state.gone ?? []), i]; if (gone.length >= 2) { recordScan(p, spec.id, false); ctx.save(); draw({ done: true, help: true }); onDone?.({ ok: false }); } else { draw({ gone, msg: "Look again: that does not match what you can see. Try another." }); } } } }, rich(o)))), state.msg ? h("p", { class: "fb bad", role: "status" }, state.msg) : null));
  };
  draw({}); return wrap;
}
export function scan(root, ctx, [id]) {
  const spec = specimenById(id); if (!spec) { put(root, head("Scan", "Specimen not found"), link("Open the Field Guide", "#/guide")); return; }
  put(root, head("Scan", spec.name, "Look carefully, then answer. You cannot lose here: a second wrong answer simply shows you the right one."), scanPanel(ctx, spec, { onDone: () => {} }), h("p", {}, link("Back to " + placeById(spec.place).name, "#/place/" + spec.place, "secondary", "back")));
}
export function guide(root, ctx) {
  const p = ctx.profile(), all = guideCount(p); const sections = PLACES.map((pl) => { const l = SPECIMENS.filter((s) => s.place === pl.id), g = guideCount(p, pl.id);
    return h("section", { class: "gsec card", "aria-labelledby": "g-" + pl.id }, h("div", { class: "gsec-h" }, ring(g.done / g.total, pl.name, 56), h("div", {}, h("h2", { id: "g-" + pl.id }, pl.name), h("p", { class: "muted" }, `${g.done} of ${g.total} catalogued`))), h("ul", { class: "plates" }, l.map((s) => plateCard(s, scanned(p, s.id), `#/scan/${s.id}`)))); });
  put(root, head("Field Guide", "Your Field Guide", `${all.done} of ${all.total} plates catalogued. Each plate is added only when you scan the real thing and notice something true about it.`), h("div", { class: "guide-sum card" }, ring(all.done / all.total, "Whole guide", 92), h("div", {}, h("p", {}, "Scan specimens by roaming the island, or open a place and scan from its list. Some need an instrument you earn by finishing quests, and a few only appear at night."), link("Roam the island", "#/world", "primary", "compass"))), sections);
}
