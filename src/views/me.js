// My research: progress by strand, plus the printable certificate and a plain-language parent summary. Nothing here claims an accredited qualification.
import { h, put, rich, icon } from "../ui.js";
import { strandProgress, doneCount, guideCount, suggestNext, MISC_TEXT, QUESTS, SPECIMENS, SKILLS } from "../game.js";
import { INSTRUMENTS, VEHICLES } from "../world.js";
import { head, card, link, ring } from "./common.js";
const stats = (p) => ({ q: doneCount(p), g: guideCount(p), j: p.journal.length, s: strandProgress(p) });
export function me(root, ctx) {
  const p = ctx.profile(), t = stats(p);
  put(root, head("My research", `${p.nick}'s research`, "A record of what you have found, tested and practised, kept only on this device."),
    h("div", { class: "stats" }, [[`${t.q}/${QUESTS.length}`, "quests finished"], [`${t.g.done}/${t.g.total}`, "plates catalogued"], [String(t.j), "experiments written up"], [`${p.instruments.length}/${INSTRUMENTS.length}`, "instruments"]].map(([n, l]) => h("div", { class: "stat card" }, h("b", { class: "big" }, n), h("span", {}, l)))),
    card("", h("h2", {}, "By strand"), h("ul", { class: "strands" }, t.s.map((s) => h("li", { class: "strand-row" }, ring(s.skills ? s.met / s.skills : 0, s.strand.name + " skills", 56), h("div", {}, h("b", {}, s.strand.name), h("p", { class: "muted" }, `${s.met} of ${s.skills} skills secure \u00B7 ${s.sdone}/${s.scans} plates \u00B7 ${s.qdone}/${s.quests} quests`)))))),
    h("div", { class: "row" }, link("Research journal", "#/journal", "secondary", "journal"), link("Field Station", "#/station", "secondary", "home"), link("Kit", "#/kit", "secondary", "gauge"), link("Skills", "#/skills", "secondary", "grid"), link("Practice", "#/revise", "secondary", "repeat"), link("Certificate", "#/cert", "secondary", "star"), link("Parent summary", "#/parent", "secondary", "people"), link("Settings", "#/settings", "secondary", "cog")));
}
export function cert(root, ctx) {
  const p = ctx.profile(), t = stats(p), strong = t.s.filter((s) => s.met > 0).map((s) => s.strand.name);
  put(root, head("Certificate", "Certificate of fieldwork"), h("article", { class: "certificate card" }, h("p", { class: "kicker" }, "Catalyst field journal"), h("h2", {}, p.nick), h("p", {}, `has catalogued ${t.g.done} of ${t.g.total} specimens, finished ${t.q} of ${QUESTS.length} research quests and written up ${t.j} experiments.`), strong.length ? h("p", {}, "Skills practised in: " + strong.join(", ") + ".") : h("p", {}, "Practise skills to see them listed here."), h("p", { class: "muted" }, "This is a record of play in a game. It is not an accredited qualification, and none of its content has been reviewed yet.")), h("div", { class: "row noprint" }, h("button", { type: "button", class: "btn primary", onclick: () => window.print() }, icon("print"), h("span", {}, "Print the certificate")), link("Back", "#/me", "secondary", "back")));
}
export function parent(root, ctx) {
  const p = ctx.profile(), t = stats(p), next = suggestNext(p, 4), miss = Object.entries(p.misses).sort((a, b) => b[1] - a[1]).slice(0, 4);
  put(root, head("Parent summary", `A summary for ${p.nick}'s family`, "What Catalyst is, what your child has done, and how to help."), card("", h("h2", {}, "What this is"), h("p", {}, "Catalyst is a calm, non-violent science discovery game for roughly ages 9 to 15. It runs entirely on this device with no account, no network and no adverts. Content is waiting for review and is not matched to any national curriculum.")),
    card("", h("h2", {}, "What has been done"), h("ul", {}, h("li", {}, `${t.q} research quests finished of ${QUESTS.length}.`), h("li", {}, `${t.g.done} specimens catalogued of ${t.g.total}.`), h("li", {}, `${t.j} experiments written up with a prediction, a data table and conclusions.`), t.s.filter((s) => s.met).length ? h("li", {}, "Skills secure in: " + t.s.filter((s) => s.met).map((s) => s.strand.name).join(", ") + ".") : h("li", {}, "No skills are secure yet, which is normal early on."))),
    card("", h("h2", {}, "Ideas that came up"), miss.length ? h("ul", {}, miss.map(([k, n]) => h("li", {}, `Chose answers consistent with the idea that "${MISC_TEXT[k] ?? k}" (${n} time${n > 1 ? "s" : ""}). The game explained why this is not right; it helps to talk about it.`))) : h("p", {}, "Nothing noted yet.")),
    card("", h("h2", {}, "Good next steps"), h("ul", {}, next.map((k) => h("li", {}, k.name)))),
    card("", h("h2", {}, "Safety"), h("p", {}, "All hazardous chemistry, heating and electricity in the game is virtual. If you try an idea at home, choose a safe one, keep an adult present, and never copy the virtual experiments with real acids, mains electricity or open flames.")), h("div", { class: "row noprint" }, h("button", { type: "button", class: "btn primary", onclick: () => window.print() }, icon("print"), h("span", {}, "Print this summary")), link("Back", "#/me", "secondary", "back")));
}
