// Weather for the island, a pure function of game time so that the sky, the barometer reading and the forecast quests all agree. Pressure drifts smoothly between
// highs and lows; kind of weather follows pressure and how fast it is changing. Documented simplification: real weather is far less regular.
const hash = (i) => { let h = Math.imul(i | 0, 374761393) ^ 0x5bd1e995; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const smooth = (t) => t * t * (3 - 2 * t);
const noise = (x) => { const i = Math.floor(x), f = x - i; return hash(i) + (hash(i + 1) - hash(i)) * smooth(f); };
/** Sea-level pressure in hPa at `hours` of game time. */
export const pressureAt = (hours) => 1008 + 24 * (noise(hours / 20) - 0.5) + 5 * (noise(hours / 5 + 40) - 0.5);
/** Weather: { pressure, trend (hPa change over the last 3 hours), kind: "clear" | "cloud" | "rain" | "storm", cloud 0..1, rain 0..1, wind m/s }. */
export function weatherAt(hours) {
  const p = pressureAt(hours), trend = p - pressureAt(hours - 3); let kind = "clear";
  if (p < 998 || trend < -3.2) kind = trend < -2 || p < 994 ? "storm" : "rain"; else if (p < 1006 || trend < -1.2) kind = "cloud";
  const cloud = { clear: 0.12, cloud: 0.55, rain: 0.85, storm: 1 }[kind], rain = { clear: 0, cloud: 0, rain: 0.6, storm: 1 }[kind], wind = 2 + Math.abs(trend) * 1.6 + (kind === "storm" ? 8 : kind === "rain" ? 3 : 0) + 3 * noise(hours / 3 + 9);
  return { pressure: p, trend, kind, cloud, rain, wind };
}
export const KIND_NAMES = { clear: "Clear", cloud: "Cloudy", rain: "Rain", storm: "Storm" };
