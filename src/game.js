// Game rules with no DOM: what is unlocked, how a quest run is built, how scans, answers and travel are recorded, and what the Field Station has grown. Pure functions on a profile.
import { PLACES, START, VEHICLES, INSTRUMENTS, FACILITIES, STRANDS, placeById, vehicleById, instrumentById, route, travelSeconds } from "./world.js";
import { QUESTS, questById } from "./content/quests.js";
import { SPECIMENS, specimenById } from "./content/specimens.js";
import { makeQuestion, SKILLS, skillById } from "./skills.js";
import { simById } from "./sims/index.js";
import { review } from "./leitner.js";
import { todayIso } from "./dates.js";
const hash = (s) => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };

export const doneIds = (p) => Object.entries(p.quests).filter(([, v]) => v.done).map(([k]) => k);
export const doneCount = (p) => doneIds(p).length;
export const hasTool = (p, id) => !id || p.instruments.includes(id);
export const facilitiesOf = (p) => FACILITIES.filter((f) => doneCount(p) >= f.at);
export function placeStatus(p, place) {
  const need = place.need - doneCount(p); if (need > 0) return { open: false, why: `${place.name} opens once you have finished ${place.need} research quests (${need} more).` };
  return { open: true, why: "" };
}
/** Can the chosen way of getting around reach this place? */
export function reach(p, place, vehicleId = p.vehicle) {
  const v = vehicleById(vehicleId);
  if (!p.vehicles.includes(vehicleId)) return { ok: false, why: `You do not have the ${v.name.toLowerCase()} yet. Earn it from a research quest.` };
  if (!place.by.includes(vehicleId)) { const alt = place.by.map((id) => vehicleById(id)).filter((x) => p.vehicles.includes(x.id)); return { ok: false, why: alt.length ? `${place.name} cannot be reached by ${v.name.toLowerCase()}. Try ${alt.map((x) => x.name.toLowerCase()).join(" or ")}.` : `${place.name} is too ${vehicleId === "kayak" ? "far from water" : "steep or far"} for the ${v.name.toLowerCase()}. You need ${place.by.map((id) => vehicleById(id).name.toLowerCase()).join(" or ")}, which you earn from research quests (the Kit page says how).` }; }
  return { ok: true, why: "" };
}
/** Move the player to a place and report the real distance, speed and time. Returns { ok, why } or { ok, metres, seconds, vehicle }. */
export function travel(p, placeId, vehicleId = p.vehicle) {
  const place = placeById(placeId); if (!place) return { ok: false, why: "Unknown place." };
  const st = placeStatus(p, place); if (!st.open) return { ok: false, why: st.why }; const rc = reach(p, place, vehicleId); if (!rc.ok) return rc;
  const from = p.pos ?? placeById(p.at) ?? START, to = { x: place.x, z: place.z }; const metres = Math.round(route(from, to, vehicleId)), seconds = Math.round(travelSeconds(from, to, vehicleId));
  p.at = placeId; p.pos = { x: place.x, z: place.z + 14, yaw: 0 }; if (!p.visited.includes(placeId)) p.visited.push(placeId);
  return { ok: true, metres, seconds, vehicle: vehicleId, place };
}
export function setVehicle(p, id) { if (!p.vehicles.includes(id)) return false; p.vehicle = id; return true; }

/** Why can this specimen not be scanned right now (null when it can)? */
export function scanBlock(p, spec, hour) {
  if (spec.tool && !hasTool(p, spec.tool)) return `Needs the ${instrumentById(spec.tool).name.toLowerCase()}. You earn it from a research quest.`;
  if (spec.when === "night" && !(hour >= 19.5 || hour < 5)) return "You can only see this at night. Wait for the evening, or skip ahead from the place page.";
  return null;
}
export const scanned = (p, id) => !!p.scans[id];
export function recordScan(p, id, ok, today = todayIso()) { const prev = p.scans[id]; p.scans[id] = { at: prev?.at ?? today, ok: (prev?.ok ?? false) || ok, tries: (prev?.tries ?? 0) + 1 }; }
export const guideCount = (p, place) => { const l = SPECIMENS.filter((s) => !place || s.place === place); return { done: l.filter((s) => p.scans[s.id]).length, total: l.length }; };

/** A quest becomes a run: scan, question, lab and pick steps. Question steps are built from the seed so the same player sees the same question until they choose to replay. */
export function buildRun(quest, p) {
  const salt = p.seeds?.[quest.id] ?? 0;
  return quest.steps.map((s, i) => (s.t === "q" ? { ...s, qn: makeQuestion(s.skill, hash(quest.id) + i * 7 + salt * 101) } : s));
}
export function questStatus(p, q) {
  const place = placeById(q.place), st = placeStatus(p, place); if (!st.open) return { open: false, why: st.why };
  for (const s of q.steps) if (s.t === "lab") { const sim = simById(s.sim); if (sim?.tool && !hasTool(p, sim.tool)) return { open: false, why: `Needs the ${instrumentById(sim.tool).name.toLowerCase()}. Earn it from a research quest.` }; }
  for (const s of q.steps) if (s.t === "scan") { const sp = specimenById(s.spec); if (sp?.tool && !hasTool(p, sp.tool)) return { open: false, why: `Needs the ${instrumentById(sp.tool).name.toLowerCase()}. Earn it from a research quest.` }; }
  return { open: true, why: "" };
}
export const questState = (p, id) => p.quests[id] ?? { step: 0, done: false };
export function advanceQuest(p, quest, stepIndex, today = todayIso()) {
  const st = p.quests[quest.id] ?? (p.quests[quest.id] = { step: 0, done: false }); if (stepIndex + 1 > st.step) st.step = stepIndex + 1;
  if (st.step >= quest.steps.length && !st.done) { st.done = true; st.at = today; return completeQuest(p, quest); } return { finished: false };
}
function completeQuest(p, quest) {
  const out = { finished: true, gained: [] };
  if (quest.reward?.instrument && !p.instruments.includes(quest.reward.instrument)) { p.instruments.push(quest.reward.instrument); out.gained.push(instrumentById(quest.reward.instrument).name); }
  if (quest.reward?.vehicle && !p.vehicles.includes(quest.reward.vehicle)) { p.vehicles.push(quest.reward.vehicle); out.gained.push(vehicleById(quest.reward.vehicle).name); }
  const n = doneCount(p), was = FACILITIES.filter((f) => n - 1 >= f.at).length, now = FACILITIES.filter((f) => n >= f.at); if (now.length > was) out.gained.push(...now.slice(was).map((f) => f.name + " at the Field Station"));
  for (const pl of PLACES) if (pl.need === n) out.gained.push(pl.name + " is now open"); return out;
}
export function replayQuest(p, quest) { p.seeds[quest.id] = (p.seeds[quest.id] ?? 0) + 1; const st = p.quests[quest.id]; if (st) st.step = 0; }

// ---- mastery ---------------------------------------------------------------------------------------------------------------------------------
export const boxOf = (p, id) => p.mastery[id]?.box ?? 0;
export function recordAnswer(p, skillId, correct, misc = null, today = todayIso()) {
  const m = p.mastery[skillId] ?? { box: 0, due: today, seen: 0, right: 0 }; const next = review(Math.max(1, m.box || 1), correct, today);
  p.mastery[skillId] = { box: m.box === 0 && !correct ? 1 : next.box, due: next.due, seen: m.seen + 1, right: m.right + (correct ? 1 : 0), last: today };
  if (!correct && misc) p.misses[misc] = (p.misses[misc] ?? 0) + 1;
}
export const dueSkills = (p, today = todayIso(), max = 5) => Object.entries(p.mastery).filter(([, m]) => m.due <= today).sort((a, b) => a[1].due.localeCompare(b[1].due) || a[1].box - b[1].box).slice(0, max).map(([id]) => id);
export function strandProgress(p) {
  return STRANDS.map((s) => { const sk = SKILLS.filter((k) => k.strand === s.id), met = sk.filter((k) => boxOf(p, k.id) >= 3).length, scans = SPECIMENS.filter((x) => x.strand === s.id), sdone = scans.filter((x) => p.scans[x.id]).length, qs = QUESTS.filter((q) => q.strand === s.id), qdone = qs.filter((q) => p.quests[q.id]?.done).length; return { strand: s, skills: sk.length, met, scans: scans.length, sdone, quests: qs.length, qdone }; });
}
/** Skills worth practising next: not yet at box 3, lowest box first, then easiest band. */
export const suggestNext = (p, n = 4) => SKILLS.filter((k) => boxOf(p, k.id) < 3).sort((a, b) => boxOf(p, a.id) - boxOf(p, b.id) || a.band - b.band).slice(0, n);
export const MISC_TEXT = { "mass-fall": "heavier things fall faster", "mass-period": "a heavier pendulum swings differently", "heavy-sinks": "heavy things sink and light things float", "force-motion": "a force is needed to keep something moving", "season-distance": "seasons are caused by distance from the Sun", "wind-dir": "a wind is named for where it is going", "melt-temp": "temperature keeps rising while a solid melts", "current-used": "current gets used up round a circuit", "acid-corrode": "all acids are dangerous" };
export { QUESTS, questById, PLACES, SKILLS, SPECIMENS, VEHICLES, INSTRUMENTS };
