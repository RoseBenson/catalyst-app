// Everything the app remembers lives on this device, in localStorage under one key. Nothing is sent anywhere. Profiles are nickname-only, so no real names are kept.
// Nothing a player has earned is ever removed by the game. Mastery is a Leitner box 1..5 per skill.
import { todayIso as today } from "./dates.js";
export const KEY = "catalyst.v1";
const SETTINGS = () => ({ theme: "light", themeSet: false, calm: false, bigText: false, map: "auto", sound: false });
const THEMES = ["light", "dark", "contrast"];
export const cleanNick = (s) => String(s ?? "").replace(/[^\p{L}\p{N} _'-]/gu, "").trim().slice(0, 16) || "Explorer";
/** Game clock: `h0` game hours at real time `t0` (ms); one game day passes in 8 real minutes. */
export const DAY_SECONDS = 480;
export const newProfile = (nick) => ({ id: "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), nick: cleanNick(nick), created: today(), scans: {}, quests: {}, mastery: {}, instruments: ["thermometer", "lens"], vehicles: ["walk"], vehicle: "walk", at: "station", pos: null, clock: { h0: 9, t0: Date.now() }, journal: [], misses: {}, seeds: {}, visited: ["station"], days: [], facilitySeen: [] });
const fresh = () => ({ v: 1, settings: SETTINGS(), active: null, profiles: {}, review: {}, welcomed: false });
let state = fresh(); let listeners = []; let available = true;
export function load() { try { const raw = localStorage.getItem(KEY); if (raw) state = migrate(JSON.parse(raw)); } catch { available = false; state = fresh(); } return state; }
function migrate(s) {
  const f = fresh(); if (!s || typeof s !== "object") return f;
  const st = { ...f, ...s, settings: { ...f.settings, ...(s.settings ?? {}) }, profiles: {}, review: s.review && typeof s.review === "object" ? s.review : {} };
  if (!THEMES.includes(st.settings.theme)) st.settings.theme = "light";
  for (const [id, p] of Object.entries(s.profiles ?? {})) { const b = newProfile(p.nick); st.profiles[id] = { ...b, ...p, id, nick: cleanNick(p.nick), instruments: [...new Set([...b.instruments, ...(p.instruments ?? [])])], vehicles: [...new Set([...b.vehicles, ...(p.vehicles ?? [])])], clock: p.clock?.h0 !== undefined ? p.clock : b.clock }; }
  if (!st.profiles[st.active]) st.active = Object.keys(st.profiles)[0] ?? null; return st;
}
let saveFailed = false;
export function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); saveFailed = false; } catch { saveFailed = true; } listeners.forEach((f) => f(state)); }
export const canSave = () => available && !saveFailed;
export const subscribe = (f) => { listeners.push(f); return () => { listeners = listeners.filter((x) => x !== f); }; };
export const get = () => state;
export const settings = () => state.settings;
export const profile = () => state.profiles[state.active] ?? null;
export const profiles = () => Object.values(state.profiles);
export function setSettings(patch) { state.settings = { ...state.settings, ...patch }; save(); }
export function addProfile(nick) { const p = newProfile(nick); state.profiles[p.id] = p; state.active = p.id; state.welcomed = true; save(); return p; }
export function switchTo(id) { if (state.profiles[id]) { state.active = id; save(); } }
export function removeProfile(id) { delete state.profiles[id]; if (state.active === id) state.active = Object.keys(state.profiles)[0] ?? null; save(); }
export function resetAll() { state = fresh(); try { localStorage.removeItem(KEY); } catch { /* ignore */ } save(); }
export function setReview(id, status, note) { if (!status && !note) delete state.review[id]; else state.review[id] = { status: status ?? "", note: note ?? "", at: today() }; save(); }
export function exportAll() { return JSON.stringify({ app: "Catalyst", version: 1, exported: today(), profiles: state.profiles }, null, 2); }
export function importAll(text) {
  let d; try { d = JSON.parse(text); } catch { return { ok: false, why: "That file is not readable." }; }
  if (!d || d.app !== "Catalyst" || typeof d.profiles !== "object") return { ok: false, why: "That is not a Catalyst file." };
  state = migrate({ ...state, profiles: { ...state.profiles, ...d.profiles } }); save(); return { ok: true, count: Object.keys(d.profiles).length };
}
export const __setForTest = (s) => { state = s; };
/** Total game hours since the profile began, from the game clock. */
export const gameHours = (p, now = Date.now()) => p.clock.h0 + ((now - p.clock.t0) / 1000) * (24 / DAY_SECONDS);
export const hourOf = (p, now) => ((gameHours(p, now) % 24) + 24) % 24;
export function setHour(p, hour, now = Date.now()) { const days = Math.floor(gameHours(p, now) / 24); p.clock = { h0: days * 24 + hour, t0: now }; }
