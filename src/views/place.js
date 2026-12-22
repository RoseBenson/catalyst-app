// A place: arrive (with the real distance, speed and time of the trip), then its specimens, research quests and experiments. Every place works without 3D.
import { h, put, rich, icon } from "../ui.js";
import { placeById, strandById, PLACE_LABS, vehicleById, kmh } from "../world.js";
import { travel, placeStatus, reach, scanBlock, scanned, QUESTS, questState, questStatus, guideCount } from "../game.js";
import { SPECIMENS } from "../content/specimens.js";
import { simById } from "../sims/index.js";
import { hourOf, setHour } from "../store.js";
import { head, card, link, plateCard, vehicleChooser, pill } from "./common.js";
const clock = (s) => (s >= 90 ? `${Math.floor(s / 60)} min ${s % 60} s` : `${s} s`);
export function place(root, ctx, [id]) {
  const pl = placeById(id); if (!pl) { ctx.go("/world"); return; } const p = ctx.profile(); const st = placeStatus(p, pl);
  if (!st.open) { put(root, head(strandById(pl.strand).name, pl.name), card("locked", h("p", { class: "fb bad" }, icon("lock"), " ", st.why), h("p", {}, "Finish more research quests anywhere on the island to open it."), h("div", { class: "row" }, link("Research quests", "#/quests", "primary", "clip"), link("Back to the map", "#/world", "secondary", "back")))); return; }
  if (p.at !== id) { const r = travel(p, id); if (!r.ok) { put(root, head(strandById(pl.strand).name, pl.name), card("locked", h("p", { class: "fb bad" }, icon("lock"), " ", r.why), vehicleChooser(ctx, () => place(root, ctx, [id])), link("Back to the map", "#/world", "secondary", "back"))); return; } p.trip = { id, metres: r.metres, seconds: r.seconds, vehicle: r.vehicle, at: Date.now() }; ctx.save(); }
  const report = p.trip?.id === id && Date.now() - (p.trip.at ?? 0) < 90000 ? p.trip : null; if (report && !report.said) { report.said = true; ctx.say("Arrived at " + pl.name + "."); }
  const draw = () => {
    const hour = hourOf(p), g = guideCount(p, id), specs = SPECIMENS.filter((s) => s.place === id), labs = (PLACE_LABS[id] ?? []).map(simById).filter(Boolean), qs = QUESTS.filter((q) => q.place === id);
    put(root, head(strandById(pl.strand).name, pl.name, pl.blurb),
      report ? h("div", { class: "arrive card", role: "status" }, icon(vehicleById(report.vehicle).icon), h("p", {}, h("b", {}, `You arrived by ${vehicleById(report.vehicle).name.toLowerCase()}. `), `${report.metres} m at ${vehicleById(report.vehicle).ms} m/s (${kmh(vehicleById(report.vehicle).ms)} km/h) takes ${clock(report.seconds)}. Speed = distance \u00F7 time.`)) : null,
      h("p", { class: "look" }, pl.look), h("div", { class: "row" }, h("button", { type: "button", class: "btn primary", onclick: () => { p.roam = true; ctx.save(); ctx.go("/world"); } }, icon("compass"), h("span", {}, "Look around in 3D")), link("Back to the map", "#/world", "secondary", "map"),
        hour < 19.5 && hour >= 5 ? h("button", { type: "button", class: "btn secondary", onclick: () => { setHour(p, 20); ctx.save(); draw(); ctx.say("It is now evening."); } }, icon("moon"), h("span", {}, "Skip to evening")) : h("button", { type: "button", class: "btn secondary", onclick: () => { setHour(p, 9); ctx.save(); draw(); ctx.say("It is now morning."); } }, icon("sun"), h("span", {}, "Skip to morning"))),
      h("section", { class: "card", "aria-labelledby": "ps" }, h("h2", { id: "ps" }, `Specimens to scan (${g.done} of ${g.total})`), h("ul", { class: "plates" }, specs.map((s) => { const blocked = scanBlock(p, s, hour); const li = plateCard(s, scanned(p, s.id), "#/scan/" + s.id); if (blocked && !scanned(p, s.id)) li.append(h("span", { class: "plate-lock" }, icon("lock"), " ", blocked)); return li; }))),
      h("section", { class: "card", "aria-labelledby": "pq" }, h("h2", { id: "pq" }, "Research quests here"), qs.length ? h("ul", { class: "list" }, qs.map((q) => { const s2 = questState(p, q.id), qs2 = questStatus(p, q); return h("li", { class: "row between" }, h("span", {}, h("b", {}, q.title), s2.done ? " " : "", s2.done ? pill("done", "good") : null), qs2.open ? link(s2.done ? "Review" : s2.step ? "Continue" : "Start", "#/quest/" + q.id, s2.done ? "secondary small" : "primary small") : h("span", { class: "muted" }, icon("lock"), " ", qs2.why)); })) : h("p", { class: "muted" }, "No quests at this place yet.")),
      labs.length ? h("section", { class: "card", "aria-labelledby": "pl" }, h("h2", { id: "pl" }, "Experiments set up here"), h("ul", { class: "list" }, labs.map((s) => h("li", { class: "row between" }, h("span", {}, h("b", {}, s.name), " \u2013 ", rich(s.blurb)), link("Open the bench", "#/lab/" + s.id, "secondary small", "flask"))))) : null);
  }; draw();
}
