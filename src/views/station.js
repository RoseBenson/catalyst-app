// The Field Station (grows as you finish research, and reads the weather) and the Kit page (instruments and ways of getting around, with how to earn each).
import { h, put, sv, icon, rich } from "../ui.js";
import { FACILITIES, INSTRUMENTS, VEHICLES, instrumentById, vehicleById, kmh } from "../world.js";
import { facilitiesOf, doneCount, QUESTS } from "../game.js";
import { gameHours, hourOf, setHour } from "../store.js";
import { weatherAt, KIND_NAMES } from "../weather.js";
import { head, card, link, vehicleChooser, pill } from "./common.js";
const SLOT = { lab: [60, 90], greenhouse: [150, 60], mast: [240, 90], workshop: [60, 170], dome: [150, 190], array: [240, 170] };
function plan(built) {
  const s = sv("svg", { viewBox: "0 0 300 250", class: "station-plan", role: "img", "aria-label": `Plan of the Field Station with ${built.length} of ${FACILITIES.length} buildings built.` });
  s.append(sv("rect", { x: 4, y: 4, width: 292, height: 242, rx: 18, class: "sp-ground" }), sv("path", { d: "M60 90H240M150 60V190M60 170H240", class: "sp-path" }));
  for (const f of FACILITIES) { const [x, y] = SLOT[f.id], on = built.some((b) => b.id === f.id); s.append(sv("rect", { x: x - 30, y: y - 24, width: 60, height: 48, rx: 10, class: "sp-b" + (on ? " on" : "") }), sv("text", { x, y: y + 4, "text-anchor": "middle", class: "sp-t" }, ({ lab: "Lab", greenhouse: "Greenhouse", mast: "Mast", workshop: "Workshop", dome: "Dome", array: "Power" })[f.id] ?? f.name)); }
  return s;
}
export function station(root, ctx) {
  const p = ctx.profile(), n = doneCount(p), built = facilitiesOf(p), gh = gameHours(p), W = weatherAt(gh), hasBaro = p.instruments.includes("barometer"), mast = built.some((b) => b.id === "mast");
  const rows = [0, 3, 6, 9, 12].map((k) => { const w = weatherAt(gh + k); return h("tr", {}, h("td", {}, k === 0 ? "Now" : `+${k} h`), h("td", {}, KIND_NAMES[w.kind]), h("td", {}, hasBaro ? `${Math.round(w.pressure)} hPa` : "needs barometer")); });
  put(root, head("Field Station", "Your Field Station", `It grows with your research: ${n} quests finished, ${built.length} of ${FACILITIES.length} buildings built.`), h("div", { class: "split" }, card("", plan(built)),
    card("", h("h2", {}, "Buildings"), h("ul", { class: "list" }, FACILITIES.map((f) => { const on = n >= f.at; return h("li", { class: on ? "" : "muted" }, on ? icon("check") : icon("lock"), " ", h("b", {}, f.name), ` \u2013 ${f.blurb}`, on ? "" : ` (opens after ${f.at} quests)`); })))),
    card("", h("h2", {}, "Weather and sky"), h("p", {}, `Game time ${String(Math.floor(hourOf(p))).padStart(2, "0")}:${String(Math.floor((hourOf(p) % 1) * 60)).padStart(2, "0")}. ${KIND_NAMES[W.kind]} now${hasBaro ? `, pressure ${Math.round(W.pressure)} hPa and ${W.trend < -0.5 ? "falling" : W.trend > 0.5 ? "rising" : "steady"}` : ""}. One game day passes in about eight real minutes.`),
      mast ? h("table", { class: "tbl" }, h("caption", {}, "Weather mast forecast (a simplified model)"), h("thead", {}, h("tr", {}, h("th", { scope: "col" }, "When"), h("th", { scope: "col" }, "Weather"), h("th", { scope: "col" }, "Pressure"))), h("tbody", {}, rows)) : h("p", { class: "muted" }, `The weather mast forecast appears after ${FACILITIES.find((f) => f.id === "mast").at} finished quests.`),
      h("div", { class: "row" }, [["Dawn", 6.5], ["Day", 12], ["Dusk", 18.4], ["Night", 22]].map(([nm, hr]) => h("button", { type: "button", class: "btn secondary small", onclick: () => { setHour(p, hr); ctx.save(); ctx.say(`It is now ${nm.toLowerCase()}.`); station(root, ctx); } }, nm)))), link("Open the Kit page", "#/kit", "secondary", "gauge"));
}
export function kit(root, ctx) {
  const p = ctx.profile(); const earn = (id) => QUESTS.find((q) => q.reward?.instrument === id || q.reward?.vehicle === id);
  put(root, head("Kit", "Instruments and ways to get around", "Instruments unlock new scans and experiments. Vehicles let you reach new places. Each is earned by finishing a research quest."), vehicleChooser(ctx),
    card("", h("h2", {}, "How each way of travel works"), h("ul", { class: "list" }, VEHICLES.map((v) => { const q = earn(v.id); return h("li", {}, icon(v.icon), " ", h("b", {}, v.name), ` \u2013 ${v.ms} m/s (${kmh(v.ms)} km/h). ${v.blurb}`, v.own ? " You have this from the start." : p.vehicles.includes(v.id) ? " Earned." : q ? ` Earn it in the quest "${q.title}".` : ""); }))),
    card("", h("h2", {}, "Instruments"), h("ul", { class: "list" }, INSTRUMENTS.map((i) => { const q = earn(i.id), own = p.instruments.includes(i.id); return h("li", {}, icon(i.icon), " ", h("b", {}, i.name), ` \u2013 ${i.blurb} `, own ? pill("yours", "good") : q ? h("span", { class: "muted" }, `Earn it in "${q.title}".`) : null); }))));
}
