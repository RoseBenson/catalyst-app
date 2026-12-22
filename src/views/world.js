// The archipelago: a 3D island you can fly over or roam, or the simple map when 3D is not available. Click a place and you travel there and it opens (no second step).
// Everything in the frame also exists as lists below it, so the whole game works by keyboard and screen reader.
import { h, put, rich, icon } from "../ui.js";
import { PLACES, placeById, vehicleById, kmh, strandById } from "../world.js";
import { placeStatus, reach, travel, scanBlock, scanned, facilitiesOf, guideCount } from "../game.js";
import { SPECIMENS, specimenById } from "../content/specimens.js";
import { chooseMap, REASONS, budget } from "../gl/decide.js";
import { hourOf, gameHours, setHour } from "../store.js";
import { KIND_NAMES } from "../weather.js";
import { head, link, vehicleChooser, card } from "./common.js";
import { scanPanel } from "./guide.js";
import { specimenSpots } from "../gl/layout.js";

const hasGL = () => { try { const c = document.createElement("canvas"); return !!(c.getContext("webgl") || c.getContext("experimental-webgl")); } catch { return false; } };
const clock = (h) => `${String(Math.floor(h)).padStart(2, "0")}:${String(Math.floor((h % 1) * 60)).padStart(2, "0")}`;
const secs = (s) => (s >= 90 ? `${Math.floor(s / 60)} min ${s % 60} s` : `${s} s`);
export async function world(root, ctx) {
  const p = ctx.profile(), S = ctx.S, st = S.settings(); const nav = navigator, dm = nav.deviceMemory ?? 8, saveData = !!nav.connection?.saveData;
  const choice = chooseMap({ pref: st.map, webgl: hasGL(), saveData, deviceMemory: dm }); let mode3d = choice.mode === "3d"; let world3d = null; let failed = false;
  const bubble = h("div", { class: "m3d-bubble", role: "status", "aria-live": "polite", hidden: true }); let bt = 0;
  const say = (t, ms = 5000) => { bubble.textContent = t; bubble.hidden = false; clearTimeout(bt); bt = setTimeout(() => { bubble.hidden = true; }, ms); ctx.say(t); };
  const frame = h("div", { class: "map-frame" + (mode3d ? " is-3d" : " is-2d") }), host = h("div", { class: "map-host" });
  const places = () => PLACES.map((pl) => { const s = placeStatus(p, pl); return { ...pl, open: s.open, why: s.why }; });
  function openPlace(id) {
    const pl = placeById(id), s = placeStatus(p, pl); if (!s.open) { say(s.why, 7000); return; } const rc = reach(p, pl); if (!rc.ok) { say(rc.why, 8000); return; }
    const r = travel(p, id); if (!r.ok) { say(r.why, 7000); return; } p.trip = { id, metres: r.metres, seconds: r.seconds, vehicle: r.vehicle, at: Date.now() }; ctx.save(); const v = vehicleById(r.vehicle);
    say(`Travelling by ${v.name.toLowerCase()}: ${r.metres} m at ${v.ms} m/s takes ${secs(r.seconds)}.`, 3000);
    if (world3d) { world3d.place(p.pos.x, p.pos.z, 0); world3d.flyTo(pl.x, pl.z, 900, () => ctx.go("/place/" + id)); } else ctx.go("/place/" + id);
  }
  // ---- toolbar, hud, scan -------------------------------------------------------------------------------------------------------------------------
  const ui = {}; let roam = false;
  const hud = h("div", { class: "hud", "aria-hidden": "false" }, ui.time = h("span", { class: "hud-chip" }), ui.wx = h("span", { class: "hud-chip" }), ui.baro = h("span", { class: "hud-chip", hidden: true }));
  const labels = h("div", { class: "m3d-labels" }); const labelEls = new Map();
  const tool = (ic, label, fn, extra = {}) => h("button", { type: "button", class: "m3d-tool", "aria-label": label, title: label, onclick: fn, ...extra }, icon(ic), h("span", {}, label));
  const modal = h("div", { class: "frame-modal", hidden: true }); let modalOpener = null;
  const closeModal = () => { modal.hidden = true; modal.replaceChildren(); modalOpener?.focus?.(); };
  const showScan = (spec, opener) => { modalOpener = opener ?? document.activeElement; modal.replaceChildren(scanPanel(ctx, spec, { onClose: closeModal, onDone: () => { say(`${spec.name} added to your Field Guide.`); } }), h("button", { type: "button", class: "btn secondary modal-x", onclick: closeModal }, icon("x"), h("span", {}, "Close"))); modal.hidden = false; modal.querySelector(".choice, button")?.focus(); };
  const scanBtn = h("button", { type: "button", class: "scan-btn", hidden: true, onclick: (e) => { const t = world3d?.target(); if (!t) { say("Nothing to scan in front of you. Turn towards a glowing ring, or step closer."); return; } showScan(specimenById(t.s.id), e.currentTarget); } }, icon("scan"), h("span", {}, "Scan"));
  const reticle = h("div", { class: "reticle", hidden: true, "aria-hidden": "true" }, h("span", { class: "ret-name" })); const hint = h("p", { class: "m3d-hint", hidden: true }, "Move: W A S D or arrows. Turn the view: Q and E, or drag. Scan: the Scan button or F. Escape: back to overview.");
  const joy = h("div", { class: "m3d-joy", hidden: true, "aria-hidden": "true" }, h("div", { class: "joy-knob" })); const knob = joy.firstChild;
  const sky = h("div", { class: "frame-sky", "aria-hidden": "true" }, h("div", { class: "stars" }), ui.sun = h("div", { class: "sun" }), ui.moon = h("div", { class: "moon" }));
  let modeBtn, bigBtn; const full = () => frame.classList.contains("is-full");
  const setFull = (on) => { frame.classList.toggle("is-full", on); document.documentElement.classList.toggle("map-locked", on); bigBtn.lastChild.textContent = on ? "Close the big map" : "Enlarge the map"; bigBtn.setAttribute("aria-label", bigBtn.lastChild.textContent); setTimeout(() => world3d?.resize(), 50); if (on) bigBtn.focus(); ctx.say(on ? "Map enlarged. Press Escape to close." : "Map closed."); };
  const setRoam = (on) => { roam = on; p.roam = on; world3d?.setMode(on ? "roam" : "overview"); modeBtn.lastChild.textContent = on ? "Overview" : "Roam the island"; modeBtn.setAttribute("aria-label", on ? "Back to the overview" : "Roam the island"); modeBtn.title = on ? "Back to the overview" : "Roam the island"; modeBtn.firstChild.replaceWith(icon(on ? "map" : "compass")); scanBtn.hidden = !on || !world3d; hint.hidden = !on || !world3d; hintFrom = null; joy.hidden = !on || !world3d; if (on) { world3d?.place(p.pos?.x ?? placeById(p.at).x, p.pos?.z ?? placeById(p.at).z + 14, p.pos?.yaw ?? 0); world3d?.setVehicle(p.vehicle); say(`Roaming by ${vehicleById(p.vehicle).name.toLowerCase()}. Aim at a glowing ring and press Scan.`); } else say("Overview. Click any place to travel there."); drawNearby(); };
  modeBtn = tool("compass", "Roam the island", () => setRoam(!roam)); bigBtn = tool("expand", "Enlarge the map", () => setFull(!full()));
  const hours = h("div", { class: "hours", role: "group", "aria-label": "Time of day" }, [["Dawn", 6.5], ["Day", 12], ["Dusk", 18.4], ["Night", 22]].map(([n, hr]) => h("button", { type: "button", class: "btn secondary small", onclick: () => { setHour(p, hr); ctx.save(); say(`It is now ${n.toLowerCase()}.`); } }, n)));
  const toolbar = h("div", { class: "m3d-tools" }, mode3d ? [modeBtn, tool("repeat", "Reset view", () => { world3d?.overviewHome(); }), bigBtn] : [bigBtn]); // 2D: only enlarge
  // ---- the frame ----------------------------------------------------------------------------------------------------------------------------------
  frame.append(sky, host, labels, hud, toolbar, reticle, scanBtn, joy, bubble, hint, modal);
  const nearby = h("ul", { class: "list nearby" }); const nearbyCard = h("section", { class: "card", "aria-labelledby": "nb-h" }, h("h2", { id: "nb-h" }, "Within reach"), nearby);
  function drawNearby() {
    nearbyCard.hidden = !roam || !world3d; if (!roam || !world3d) return; const a = world3d.state.av, spots = specimenSpots(), hr = hourOf(p);
    const near = SPECIMENS.map((s) => ({ s, d: Math.hypot(spots[s.id].x - a.x, spots[s.id].z - a.z) })).filter((x) => x.d < 48).sort((x, y) => x.d - y.d).slice(0, 6);
    nearby.replaceChildren(...(near.length ? near.map(({ s, d }) => { const b = scanBlock(p, s, hr); return h("li", { class: "row between" }, h("span", {}, h("b", {}, s.name), ` (${Math.round(d)} m)`, scanned(p, s.id) ? " \u2713" : ""), b ? h("span", { class: "muted" }, icon("lock"), " ", b) : h("button", { type: "button", class: "btn secondary small", onclick: (e) => showScan(s, e.currentTarget) }, icon("scan"), h("span", {}, scanned(p, s.id) ? "View" : "Scan"))); }) : [h("li", { class: "muted" }, "Nothing scannable within 48 metres. Walk towards a place, or open one from the list below.")]));
  }
  // ---- start 3D or the simple map -------------------------------------------------------------------------------------------------------------------
  let lastHud = 0, lastNear = 0;
  async function createWorld(canvas) {
    const { createWorld3D } = await import("../gl/world3d.js");
    return createWorld3D(canvas, { calm: ctx.calm, lowPower: dm <= 2 || saveData, hourOf: () => hourOf(p), gameHours: () => gameHours(p), facilities: new Set(facilitiesOf(p).map((f) => f.id)), scanned: (id) => !!p.scans[id], onPlace: openPlace, onSay: (t) => say(t, 3500), onFrame });
  }
  let hintFrom = null;
  // Spread the place labels so none sit on top of another: greedy, top to bottom, nudging each one up (then down) until it is clear.
  function placeLabels(list) {
    const W = frame.clientWidth, H = frame.clientHeight, placed = [];
    for (const l of list) { const el = labelEls.get(l.id); if (el) el.hidden = !l.v; }
    const vis = list.filter((l) => l.v && labelEls.get(l.id)).sort((a, b) => a.y - b.y);
    for (const l of vis) {
      const el = labelEls.get(l.id), w = el.offsetWidth || 90, hh = el.offsetHeight || 36; const x = l.x * W; let y = l.y * H;
      const clash = (yy) => placed.some((r) => x - w / 2 < r.x2 && x + w / 2 > r.x1 && yy - hh < r.y2 && yy > r.y1);
      let step = 0; const gap = 4;
      while (clash(y) && step < 12) { step++; const up = l.y * H - Math.ceil(step / 2) * (hh + gap), down = l.y * H + Math.ceil(step / 2) * (hh + gap); y = step % 2 ? up : down; if (y < hh || y > H - 4) { y = step % 2 ? down : up; } }
      placed.push({ x1: x - w / 2, x2: x + w / 2, y1: y - hh, y2: y });
      el.style.left = x.toFixed(1) + "px"; el.style.top = y.toFixed(1) + "px";
    }
  }
  function onFrame(f) {
    const fs = frame.style; fs.setProperty("--sky-top", f.sky.top); fs.setProperty("--sky-hor", f.sky.hor); fs.setProperty("--stars", String(f.sky.stars.toFixed(2)));
    ui.sun.style.cssText = `left:${(f.sky.sun.x * 100).toFixed(1)}%;top:${(f.sky.sun.y * 100).toFixed(1)}%;opacity:${f.sky.sun.v ? 1 : 0}`; ui.moon.style.cssText = `left:${(f.sky.moon.x * 100).toFixed(1)}%;top:${(f.sky.moon.y * 100).toFixed(1)}%;opacity:${f.sky.moon.v ? 1 : 0}`;
    placeLabels(f.labels);
    if (!hint.hidden) { const a = world3d?.state?.av; if (a) { if (!hintFrom) hintFrom = { x: a.x, z: a.z }; else if (Math.hypot(a.x - hintFrom.x, a.z - hintFrom.z) > 1.5) hint.hidden = true; } }
    const t = f.target; if (t && t.v && roam) { reticle.hidden = false; reticle.style.left = (t.x * 100).toFixed(1) + "%"; reticle.style.top = (t.y * 100).toFixed(1) + "%"; reticle.firstChild.textContent = `${specimenById(t.id).name} \u00B7 ${Math.round(t.d)} m`; } else reticle.hidden = true;
    const now = performance.now(); if (now - lastHud > 600) { lastHud = now; ui.time.textContent = clock(f.hour); ui.wx.textContent = KIND_NAMES[f.weather.kind]; if (p.instruments.includes("barometer")) { ui.baro.hidden = false; ui.baro.textContent = `${Math.round(f.weather.pressure)} hPa ${f.weather.trend < -0.5 ? "falling" : f.weather.trend > 0.5 ? "rising" : "steady"}`; } if (p.instruments.includes("anemometer")) ui.baro.textContent += `, wind ${f.weather.wind.toFixed(0)} m/s`; }
    if (now - lastNear > 800 && roam) { lastNear = now; drawNearby(); }
  }
  async function start3dAsync() { const canvas = h("canvas", { class: "m3d-canvas", role: "img", "aria-label": "3D view of the archipelago. Use the list of places below for keyboard and screen reader access." }); host.replaceChildren(canvas); try { world3d = await createWorld(canvas); canvas.__w = world3d; world3d.setVehicle(p.vehicle); if (p.roam) setRoam(true); else if (p.at && p.at !== "station" && p.pos) world3d.flyTo(placeById(p.at).x, placeById(p.at).z, 0); } catch (e) { console.error(e); failed = true; mode3d = false; frame.classList.replace("is-3d", "is-2d"); toolbar.replaceChildren(bigBtn); start2d(REASONS.failed); } }
  let m2 = null; async function start2d(reason) { const { createMap2D } = await import("../gl/map2d.js"); m2 = createMap2D(host, { places: places(), onOpen: openPlace, here: p.at }); if (reason) say(reason, 9000); }
  // labels
  for (const pl of PLACES) { const s = placeStatus(p, pl); const b = h("button", { type: "button", class: "m3d-label" + (s.open ? "" : " locked"), "aria-label": `${pl.name}.${s.open ? " Travel here and open it." : " Locked. " + s.why}`, onclick: () => openPlace(pl.id) }, s.open ? null : icon("lock"), h("span", {}, pl.short)); b.hidden = true; labelEls.set(pl.id, b); labels.append(b); }
  if (!mode3d) labels.hidden = true;
  // joystick
  let jp = null; const jmove = (e) => { const r = joy.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; let dx = (e.clientX - cx) / 44, dy = (e.clientY - cy) / 44; const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; } world3d?.setJoy(dx, dy); knob.style.transform = `translate(${dx * 30}px, ${dy * 30}px)`; };
  joy.addEventListener("pointerdown", (e) => { jp = e.pointerId; joy.setPointerCapture(e.pointerId); jmove(e); }); joy.addEventListener("pointermove", (e) => { if (e.pointerId === jp) jmove(e); }); const jend = (e) => { if (e.pointerId === jp) { jp = null; world3d?.setJoy(0, 0); knob.style.transform = ""; } }; joy.addEventListener("pointerup", jend); joy.addEventListener("pointercancel", jend);
  // keyboard
  const kd = (e) => { if (e.key === "Escape") { if (!modal.hidden) { closeModal(); e.preventDefault(); } else if (full()) { setFull(false); e.preventDefault(); } else if (roam) { setRoam(false); e.preventDefault(); } return; } if (roam && (e.key === "f" || e.key === "F") && !e.target.closest("input, textarea")) { scanBtn.click(); e.preventDefault(); } if (full() && e.key === "Tab") { const f = [...frame.querySelectorAll("button:not([hidden]), a[href], input")].filter((x) => x.getClientRects().length && !x.closest("[hidden]")); if (!f.length) return; const i = f.indexOf(document.activeElement); const n = e.shiftKey ? (i <= 0 ? f.length - 1 : i - 1) : i >= f.length - 1 ? 0 : i + 1; f[n].focus(); e.preventDefault(); } };
  document.addEventListener("keydown", kd);
  const onTheme = () => {}; document.addEventListener("catalyst-theme", onTheme);
  // ---- page -----------------------------------------------------------------------------------------------------------------------------------------
  const g = guideCount(p);
  put(root, head("The archipelago", "Explore the archipelago", mode3d ? "Click any place to travel there and open it. Or choose Roam to walk, paddle, drive or glide around, and scan what you find." : "The simple map: every place is a link. Choose one to travel there and open it."),
    frame, mode3d ? h("div", { class: "hours-row" }, h("span", { class: "muted" }, "Time of day:"), hours) : null, nearbyCard,
    vehicleChooser(ctx, (id) => { world3d?.setVehicle(id); if (roam) say(`Now using the ${vehicleById(id).name.toLowerCase()}.`); }),
    h("section", { class: "card", "aria-labelledby": "pls" }, h("h2", { id: "pls" }, "All the places"), h("p", { class: "muted" }, `${g.done} of ${g.total} Field Guide plates so far. Choose a place to travel there and open it.`),
      h("ul", { class: "placelist" }, places().map((pl) => h("li", { class: pl.open ? "" : "locked" }, h("button", { type: "button", class: "place-btn", "aria-label": `${pl.name}. ${pl.open ? "Open" : "Locked. " + pl.why}`, onclick: () => openPlace(pl.id) }, h("span", { class: "pn" }, pl.open ? null : icon("lock"), pl.name), h("span", { class: "pd" }, strandById(pl.strand).short + " \u00B7 " + (pl.open ? pl.blurb : pl.why))))))), choice.reason !== "auto" && choice.reason ? h("p", { class: "muted" }, REASONS[choice.reason]) : null);
  if (mode3d) await start3dAsync(); else await start2d();
  return () => { world3d?.destroy(); m2?.destroy(); document.removeEventListener("keydown", kd); document.removeEventListener("catalyst-theme", onTheme); document.documentElement.classList.remove("map-locked"); clearTimeout(bt); };
}
