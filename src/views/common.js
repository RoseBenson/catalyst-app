// Shared page pieces: headings, cards, progress rings, the plate card and the "How do you want to get around?" chooser.
import { h, sv, icon, rich } from "../ui.js";
import { VEHICLES, kmh, vehicleById, instrumentById } from "../world.js";
import { plate, silhouette } from "../plates.js";
/** The top of a page: a small-caps kicker, then the h1 (focused on navigation). */
export const head = (kicker, title, lede) => h("header", { class: "pagehead" }, kicker ? h("p", { class: "kicker" }, kicker) : null, h("h1", { tabindex: "-1" }, title), lede ? h("p", { class: "lede" }, rich(lede)) : null);
export const card = (cls, ...kids) => h("section", { class: "card " + (cls ?? "") }, ...kids);
export const btn = (label, onclick, cls = "primary", ic) => h("button", { type: "button", class: "btn " + cls, onclick }, ic ? icon(ic) : null, h("span", {}, label));
export const link = (label, href, cls = "primary", ic) => h("a", { class: "btn " + cls, href }, ic ? icon(ic) : null, h("span", {}, label));
export const pill = (t, cls = "") => h("span", { class: "pill " + cls }, t);
/** A round progress dial: value 0..1 with a label inside (drawn like an instrument dial). */
export function ring(value, label, size = 76) {
  const r = 30, c = 2 * Math.PI * r, s = sv("svg", { viewBox: "0 0 80 80", class: "ring", width: size, height: size, role: "img", "aria-label": `${label}: ${Math.round(value * 100)} percent` });
  s.append(sv("circle", { cx: 40, cy: 40, r, class: "ring-bg" }), sv("circle", { cx: 40, cy: 40, r, class: "ring-fg", "stroke-dasharray": `${(c * Math.max(0.001, value)).toFixed(1)} ${c.toFixed(1)}`, transform: "rotate(-90 40 40)" }), sv("text", { x: 40, y: 46, "text-anchor": "middle", class: "ring-t" }, `${Math.round(value * 100)}%`)); return s;
}
/** One Field Guide plate: the drawing and names if scanned, a silhouette if not. */
export function plateCard(spec, scanned, href) {
  const body = [scanned ? plate(spec.kind) : silhouette(), h("span", { class: "plate-name" }, scanned ? spec.name : "Not yet catalogued"), h("span", { class: "plate-label" }, scanned ? spec.label : spec.place ? "Find me and scan me" : "")];
  return h("li", { class: "plate" + (scanned ? " got" : "") }, href ? h("a", { href, "aria-label": scanned ? `${spec.name}, catalogued` : `Unknown specimen, ${spec.place}. Open to scan.` }, body) : body);
}
/** The "How do you want to get around?" chooser, a real radio group with the real speed of each way. onChange(id). */
export function vehicleChooser(ctx, onChange) {
  const p = ctx.profile(); const box = h("div", { class: "travel-pick card", role: "radiogroup", "aria-labelledby": "tp-h" }); const draw = () => {
    box.replaceChildren(h("h2", { id: "tp-h" }, "How do you want to get around?"), h("p", { class: "muted" }, "Real speeds are shown. Roaming uses a faster pace so the island can be crossed in minutes."),
      h("div", { class: "tp-grid" }, VEHICLES.map((v) => { const own = p.vehicles.includes(v.id), on = p.vehicle === v.id; return h("button", { type: "button", role: "radio", class: "tp-opt" + (on ? " on" : ""), "aria-checked": String(on), disabled: !own, onclick: () => { if (!own) return; ctx.S.profile().vehicle = v.id; ctx.save(); onChange?.(v.id); draw(); ctx.say(`${v.name} selected.`); } }, icon(v.icon), h("b", {}, v.name), h("span", { class: "tp-speed" }, `${v.ms} m/s (${kmh(v.ms)} km/h)`), h("span", { class: "tp-note" }, own ? v.blurb : `Locked: finish the quest that earns it.`)); })));
  }; draw(); return box;
}
export const toolName = (id) => instrumentById(id)?.name ?? id;
export { vehicleById };
