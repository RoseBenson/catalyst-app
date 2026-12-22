// Catalyst: starts the app, draws the fixed header and dock, applies the theme and settings, routes by the URL hash and moves focus to the page heading after each
// change. Everything runs on this device. Views live in views/ and each returns an optional cleanup function.
import { h, put, icon, sv } from "./ui.js";
import * as S from "./store.js";
import { mountLive, announce } from "./live.js";
import { mountOffline } from "./offline.js";
import { guideCount } from "./game.js";

const V = (f) => () => import(f);
const VIEWS = {
  welcome: V("./views/welcome.js"), world: V("./views/world.js"), place: V("./views/place.js"), scan: V("./views/guide.js"), guide: V("./views/guide.js"), quest: V("./views/quest.js"), quests: V("./views/quest.js"),
  lab: V("./views/lab.js"), journal: V("./views/journal.js"), labreport: V("./views/journal.js"), station: V("./views/station.js"), kit: V("./views/station.js"), skills: V("./views/skills.js"), skill: V("./views/skills.js"), revise: V("./views/skills.js"),
  me: V("./views/me.js"), cert: V("./views/me.js"), parent: V("./views/me.js"), class: V("./views/teach.js"), review: V("./views/teach.js"), settings: V("./views/teach.js"), science: V("./views/teach.js"), help: V("./views/teach.js"), privacy: V("./views/teach.js"), about: V("./views/teach.js"),
};
const DOCK = [["world", "World", "compass", "#/world"], ["quests", "Quests", "clip", "#/quests"], ["guide", "Guide", "book", "#/guide"], ["lab", "Lab", "flask", "#/lab"], ["me", "More", "grid", "#/me"]];
const GROUPS = { world: ["world", "place", "scan"], quests: ["quests", "quest"], guide: ["guide"], lab: ["lab", "journal", "labreport"], me: ["me", "cert", "parent", "station", "kit", "skills", "skill", "revise", "class", "review", "settings", "science", "help", "privacy", "about"] };
const main = () => document.getElementById("main");
let cleanup = null; let current = "";

export const ctx = {
  go(path) { if (location.hash === "#" + path) route(); else location.hash = path; },
  say: announce, S, profile: () => S.profile(), save: () => { S.save(); drawChrome(); },
  calm: () => !!S.settings().calm || matchMedia("(prefers-reduced-motion: reduce)").matches,
  chrome: () => drawChrome(), applySettings: () => { applySettings(); drawChrome(); document.dispatchEvent(new CustomEvent("catalyst-theme")); },
};
export function applySettings() {
  const st = S.settings(), root = document.documentElement; root.dataset.theme = st.theme; if (st.calm) root.dataset.calm = "1"; else delete root.dataset.calm;
  root.style.fontSize = st.bigText ? "112.5%" : ""; document.querySelector('meta[name="theme-color"]')?.setAttribute("content", st.theme === "dark" ? "#06161c" : st.theme === "contrast" ? "#000000" : "#0B5D63");
}
function setTheme(t) { S.setSettings({ theme: t, themeSet: true }); applySettings(); drawChrome(); document.dispatchEvent(new CustomEvent("catalyst-theme")); announce(t === "dark" ? "Dark mode on." : "Light mode on."); }
function mark() {
  const s = sv("svg", { viewBox: "0 0 40 40", class: "mark", "aria-hidden": "true", focusable: "false" });
  s.append(sv("path", { d: "M20 3l15 8.700v17.600L20 38 5 29.300V11.700z", class: "mk-hex" }), sv("path", { d: "M12 27c0-9 5-14 16-15 0 9-4 14-12 15", class: "mk-leaf" }), sv("path", { d: "M14 26l9-9", class: "mk-vein" }), sv("circle", { cx: 28, cy: 27, r: 2.600, class: "mk-dot" })); return s;
}
function drawChrome() {
  const st = S.settings(), p = S.profile(), bar = document.getElementById("bar"), dock = document.getElementById("dock"); const g = p ? guideCount(p) : null;
  const sw = h("div", { class: "switch", role: "group", "aria-label": "Colour theme: light or dark" },
    h("button", { type: "button", "aria-pressed": String(st.theme === "light"), "aria-label": "Light mode", onclick: () => setTheme("light") }, icon("sun"), h("span", {}, "Light")),
    h("button", { type: "button", "aria-pressed": String(st.theme === "dark"), "aria-label": "Dark mode", onclick: () => setTheme("dark") }, icon("moon"), h("span", {}, "Dark")));
  put(bar, h("a", { class: "brand", href: p ? "#/world" : "#/", "aria-label": "Catalyst, home" }, mark(), h("span", { class: "brand-name" }, "Catalyst", h("small", {}, "Field journal"))), h("span", { class: "bar-sp" }),
    p ? h("a", { class: "chip", href: "#/guide", "aria-label": `${p.nick}. ${g.done} of ${g.total} Field Guide plates` }, icon("scan"), h("span", {}, `${g.done}/${g.total}`)) : null, sw);
  put(dock, DOCK.map(([id, label, ic, href]) => h("a", { href, "aria-current": GROUPS[id].includes(current) ? "page" : null }, icon(ic), h("span", {}, label))));
  dock.hidden = !p;
}
const TITLES = { welcome: "Welcome", world: "The archipelago", place: "Place", scan: "Scan", guide: "Field Guide", quest: "Research quest", quests: "Research quests", lab: "Laboratory", journal: "Research journal", labreport: "Lab report", station: "Field Station", kit: "Kit", skills: "Skills", skill: "Skill", revise: "Practice", me: "My research", cert: "Certificate", parent: "Parent summary", class: "Class view", review: "Review", settings: "Settings", science: "Where this science comes from", help: "Help", privacy: "Privacy", about: "About" };
async function route() {
  const raw = location.hash.replace(/^#\/?/, "").split("?")[0]; const [name0, ...args] = raw.split("/").filter(Boolean).map(decodeURIComponent); let name = name0 ?? "";
  const p = S.profile(); if (!name) name = p ? "world" : "welcome"; if (!VIEWS[name]) name = p ? "world" : "welcome"; if (!p && !["welcome", "about", "help", "privacy", "settings", "review", "class", "science"].includes(name)) name = "welcome";
  cleanup?.(); cleanup = null; current = name; drawChrome(); const root = main(); root.replaceChildren(h("p", { class: "boot" }, "Loading\u2026"));
  try { const mod = await VIEWS[name](); const res = mod[name]; if (typeof res !== "function") throw new Error("missing view " + name); const out = await res(root, ctx, args); if (typeof out === "function") cleanup = out; }
  catch (e) { console.error(e); put(root, h("h1", { tabindex: "-1" }, "Something went wrong"), h("p", {}, "That page could not load. Your progress is safe on this device."), h("a", { class: "btn primary", href: "#/world" }, "Back to the archipelago")); }
  const h1 = root.querySelector("h1"); document.title = `${(h1?.textContent ?? TITLES[name] ?? "").trim() || "Catalyst"} \u00B7 Catalyst`; if (h1) { h1.setAttribute("tabindex", "-1"); h1.focus({ preventScroll: true }); } else root.focus({ preventScroll: true });
  if (!document.documentElement.classList.contains("map-locked")) window.scrollTo(0, 0); drawChrome();
}
function boot() { S.load(); applySettings(); mountLive(document.getElementById("live")); drawChrome(); mountOffline?.(); window.addEventListener("hashchange", route); route(); }
boot();
