// Where things stand on the island: trees, rocks and plants by biome, and a fixed spot for every specimen in the Field Guide. Deterministic (seeded), pure, no GL, so it can be tested.
import { heightAt, slopeAt, biomeAt, SIZE } from "./terrain.js";
import { PLACES, placeById } from "../world.js";
import { SPECIMENS } from "../content/specimens.js";
import { rng } from "../rng.js";
const hash = (s) => { let h = 2166136261; for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
// plants per biome: [kind, share of cells]; the rest of a cell stays empty
const PLANTS = {
  station: [["bush", 0.06], ["flowers", 0.1], ["tree", 0.025]], lagoon: [["palm", 0.07], ["bush", 0.03], ["rock", 0.03]], forest: [["tree", 0.34], ["tallTree", 0.2], ["fern", 0.14], ["bush", 0.1]], harbour: [["rock", 0.05], ["palm", 0.02]],
  bench: [["rock", 0.04], ["bush", 0.02]], wetland: [["mangrove", 0.24], ["reeds", 0.24]], power: [["bush", 0.05], ["rock", 0.04], ["flowers", 0.04]], weather: [["bush", 0.1], ["rock", 0.05], ["tree", 0.02]],
  ridge: [["darkRock", 0.2], ["deadTree", 0.04]], desert: [["cactus", 0.07], ["rock", 0.08], ["dryBush", 0.06]], glacier: [["iceSpire", 0.12], ["rock", 0.07]], observatory: [["rock", 0.12], ["dryBush", 0.03]],
};
/** Plants and rocks: [{ kind, x, y, z, s, rot }]. One candidate per 9 m cell, jittered; kept off the pads, water and steep ground. */
export function vegetation() {
  const out = []; const step = 9;
  for (let gz = 0; gz < SIZE; gz += step) for (let gx = 0; gx < SIZE; gx += step) {
    const r = rng(hash(gx + "," + gz)), x = gx + r.next() * step, z = gz + r.next() * step; const h = heightAt(x, z); if (h < 0.7) continue; if (slopeAt(x, z) > 0.75) continue;
    if (PLACES.some((p) => Math.hypot(p.x - x, p.z - z) < 26)) continue; const b = biomeAt(x, z); let list = PLANTS[b] ?? [];
    if (h > 58) list = list.filter((l) => /rock|Rock|ice/.test(l[0])); const roll = r.next(); let acc = 0;
    for (const [kind, share] of list) { acc += share; if (roll < acc) { out.push({ kind, x, y: h, z, s: 0.8 + r.next() * 0.7, rot: r.next() * 6.28 }); break; } }
  }
  return out;
}
const AQUATIC = new Set(["coral", "fish", "shell", "star", "kelp"]), SKY = new Set(["cloud", "planet", "moon", "cluster"]);
const NEAR_WATER = { lagoon: [205, 705], harbour: [530, 735] };
let spots = null;
/** A fixed position for every specimen: { id, x, y, z, kind }. Animals and plants near their place; underwater ones in the shallows; clouds, planets and the Moon in the sky. */
export function specimenSpots() {
  if (spots) return spots; spots = {};
  for (const s of SPECIMENS) {
    const pl = placeById(s.place), r = rng(hash(s.id)); let at = null; const water = (AQUATIC.has(s.kind) || s.id === "seagrass") && s.place !== "bench" && s.place !== "forest" && s.place !== "wetland" && s.place !== "glacier"; const cx = water && NEAR_WATER[s.place] ? NEAR_WATER[s.place][0] : pl.x, cz = water && NEAR_WATER[s.place] ? NEAR_WATER[s.place][1] : pl.z;
    for (let k = 0; k < 400 && !at; k++) {
      const ang = r.next() * 6.283, d = (water ? 5 : 12) + r.next() * (water ? 55 + k * 0.1 : 40 + k * 0.15), x = cx + Math.cos(ang) * d, z = cz + Math.sin(ang) * d, h = heightAt(x, z);
      if (SKY.has(s.kind)) { at = { x, y: 55 + r.next() * 40 + h, z }; break; }
      if (water ? h < -0.8 && h > -4 : h > 0.8 && slopeAt(x, z) < 0.45 && !PLACES.some((p) => Math.hypot(p.x - x, p.z - z) < 14) ) at = { x, y: h, z };
    }
    if (!at) { const h = heightAt(pl.x + 8, pl.z + 8); at = { x: pl.x + 8, y: h, z: pl.z + 8 }; }
    spots[s.id] = { id: s.id, kind: s.kind, ...at };
  }
  return spots;
}
