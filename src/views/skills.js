// Skills (what each question set trains, with a 1 to 5 mastery box), single-skill practice, and a mixed revision session of the skills that are due.
import { h, put, rich, icon } from "../ui.js";
import { SKILLS, STRANDS, BANDS, skillById, makeQuestion } from "../skills.js";
import { boxOf, dueSkills, suggestNext } from "../game.js";
import { boxName } from "../leitner.js";
import { randomSeed } from "../rng.js";
import { head, card, link, ring } from "./common.js";
import { questionCard } from "./quiz.js";
const pips = (n) => h("span", { class: "pips", role: "img", "aria-label": `${boxName(n)}, box ${n} of 5` }, [1, 2, 3, 4, 5].map((i) => h("i", { class: i <= n ? "on" : "" })));
export function skills(root, ctx) {
  const p = ctx.profile(); put(root, head("Skills", "What you can do so far", "Skills are plain strands with three difficulty bands. They do not claim to match any national curriculum. A right first try moves a skill up a box; a miss moves it down one and nothing is ever taken away."),
    STRANDS.map((s) => h("section", { class: "card sskill", "aria-labelledby": "st-" + s.id }, h("h2", { id: "st-" + s.id }, s.name), h("p", { class: "muted" }, s.blurb), h("ul", { class: "list" }, SKILLS.filter((k) => k.strand === s.id).map((k) => h("li", { class: "row between" }, h("span", {}, h("a", { href: "#/skill/" + k.id }, h("b", {}, k.name)), " ", h("span", { class: "muted" }, `${BANDS[k.band - 1].name}`)), pips(boxOf(p, k.id))))))));
}
function session(root, ctx, ids, title, n = 5) {
  const p = ctx.profile(); let i = 0, right = 0; const qs = Array.from({ length: n }, (_, k) => makeQuestion(ids[k % ids.length], randomSeed() + k));
  const show = () => { if (i >= qs.length) { put(root, head("Practice", title), card("", h("h2", {}, `${right} of ${qs.length} right first time`), h("p", {}, "A miss is information, not a mark against you: every skill you missed will come back sooner."), h("div", { class: "row" }, link("All skills", "#/skills", "secondary", "grid"), h("button", { type: "button", class: "btn primary", onclick: () => session(root, ctx, ids, title, n) }, icon("repeat"), h("span", {}, "Go again"))))); ctx.say(`Finished. ${right} of ${qs.length} right first time.`); return; }
    put(root, head("Practice", title, `Question ${i + 1} of ${qs.length}: ${skillById(qs[i].skill).name}`), questionCard(ctx, qs[i], { nextLabel: i === qs.length - 1 ? "See how I did" : "Next", onNext: (r) => { if (r.correct) right++; i++; show(); } })); const h1 = root.querySelector("h1"); h1?.focus({ preventScroll: true }); }; show();
}
export function skill(root, ctx, [id]) {
  const k = skillById(id); if (!k) { put(root, head("Skills", "Skill not found"), link("All skills", "#/skills")); return; } const p = ctx.profile();
  put(root, head(`${STRANDS.find((s) => s.id === k.strand).name} \u00B7 ${BANDS[k.band - 1].name}`, k.name, k.blurb), card("", h("p", {}, "Mastery: ", pips(boxOf(p, k.id)), " ", boxName(boxOf(p, k.id))), h("button", { type: "button", class: "btn primary", onclick: () => session(root, ctx, [k.id], k.name, 5) }, icon("play"), h("span", {}, "Practise this skill (5 questions)")), link("All skills", "#/skills", "secondary", "back")));
}
export function revise(root, ctx) {
  const p = ctx.profile(); const due = dueSkills(p), pick = due.length ? due : suggestNext(p, 4).map((k) => k.id); if (!pick.length) { put(root, head("Practice", "Nothing to practise"), card("", h("p", {}, "You are secure in every skill for now."), link("Back to the archipelago", "#/world"))); return; }
  put(root, head("Practice", "Practice", due.length ? `${due.length} skill${due.length === 1 ? " is" : "s are"} due for a refresher.` : "Nothing is due, so here are skills that would help most next."), card("", h("ul", { class: "list" }, pick.map((id) => h("li", {}, skillById(id).name))), h("button", { type: "button", class: "btn primary", onclick: () => session(root, ctx, pick, "Practice session", 5) }, icon("play"), h("span", {}, "Start (5 questions)"))));
}
