// Day, dusk and night for the island from the hour of the day, plus the grey-out of cloud and storm. Pure: colours are [r, g, b] from 0 to 1, no DOM.
import { lerp, clamp, normalize } from "./math.js";
const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255);
// key hours: sky top, sky at the horizon, sun colour, sky light, ground light, glow (night lamps and bioluminescence, 0 to 1), stars (0 to 1)
const KEYS = [
  { h: 0, top: "#050f1c", hor: "#0f3a4a", sun: "#6fa8c8", amb: "#35607a", gnd: "#10303a", lamps: 1, stars: 1 },
  { h: 5, top: "#0a2236", hor: "#2d5f72", sun: "#8fb8d0", amb: "#456f88", gnd: "#183a44", lamps: 1, stars: 0.9 },
  { h: 6.5, top: "#5fa6c9", hor: "#ffc08a", sun: "#ffd2a0", amb: "#a8c6d2", gnd: "#7e8a78", lamps: 0.4, stars: 0.1 },
  { h: 8.5, top: "#46a3d4", hor: "#cfeee6", sun: "#fff4dc", amb: "#b6d4de", gnd: "#95a88a", lamps: 0, stars: 0 },
  { h: 13, top: "#3c9bd6", hor: "#d4f0ea", sun: "#fff2d8", amb: "#bcd8e0", gnd: "#9db38f", lamps: 0, stars: 0 },
  { h: 16.5, top: "#4a98cc", hor: "#ffe6bc", sun: "#ffe8c0", amb: "#c4d4d6", gnd: "#a09a82", lamps: 0, stars: 0 },
  { h: 18, top: "#5d6fba", hor: "#ff9a6a", sun: "#ffa468", amb: "#b0a4c8", gnd: "#80607a", lamps: 0.35, stars: 0.1 },
  { h: 19.5, top: "#25317a", hor: "#d84f88", sun: "#c88aa8", amb: "#6c66a8", gnd: "#43305a", lamps: 0.9, stars: 0.6 },
  { h: 21, top: "#081a3a", hor: "#1d3f6a", sun: "#6fa8c8", amb: "#35607a", gnd: "#10303a", lamps: 1, stars: 1 },
  { h: 24, top: "#050f1c", hor: "#0f3a4a", sun: "#6fa8c8", amb: "#35607a", gnd: "#10303a", lamps: 1, stars: 1 },
].map((k) => ({ h: k.h, top: hex(k.top), hor: hex(k.hor), sun: hex(k.sun), amb: hex(k.amb), gnd: hex(k.gnd), lamps: k.lamps, stars: k.stars }));
const mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
/** The light for an hour (0 to 24) with cloud cover 0..1: { top, hor, sun, amb, gnd, lamps, stars, sunDir, sunUp, moonDir, fog, daylight } */
export function lightAt(hour, cloud = 0) {
  const h = ((hour % 24) + 24) % 24; let i = 1; while (i < KEYS.length - 1 && KEYS[i].h < h) i++;
  const a = KEYS[i - 1], b = KEYS[i], t = clamp((h - a.h) / (b.h - a.h), 0, 1);
  const out = { hour: h, top: mix3(a.top, b.top, t), hor: mix3(a.hor, b.hor, t), sun: mix3(a.sun, b.sun, t), amb: mix3(a.amb, b.amb, t), gnd: mix3(a.gnd, b.gnd, t), lamps: lerp(a.lamps, b.lamps, t), stars: lerp(a.stars, b.stars, t) };
  const day = h >= 6 && h <= 18, ang = day ? ((h - 6) / 12) * Math.PI : (((h - 18 + 24) % 24) / 12) * Math.PI; const el = Math.max(0.12, Math.sin(ang) * 0.95), az = Math.cos(ang);
  out.sunUp = day; out.sunDir = normalize([day ? az : -az * 0.6, el, 0.45]); out.moonDir = normalize([-az, Math.max(0.12, Math.sin(ang) * 0.9), -0.3]);
  const grey = [0.46, 0.52, 0.55], k = clamp(cloud, 0, 1) * 0.65, dim = 1 - clamp(cloud, 0, 1) * 0.35; // cloud greys the sky and dims the sun
  out.top = mix3(out.top, grey.map((g) => g * (0.25 + 0.75 * (1 - out.stars))), k); out.hor = mix3(out.hor, grey.map((g) => g * (0.35 + 0.65 * (1 - out.stars))), k); out.sun = out.sun.map((v) => v * dim); out.fog = out.hor; out.daylight = 1 - out.stars; return out;
}
export const toCss = (c) => `rgb(${c.map((v) => Math.round(clamp(v, 0, 1) * 255)).join(",")})`;
export const isNight = (hour) => hour >= 19.5 || hour < 5;
