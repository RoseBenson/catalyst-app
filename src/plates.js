// Specimen plate illustrations: small flat drawings, one per kind, in the style of a naturalist's plate (hairline outline, two or three flat colours from the theme).
// a, b and c are CSS classes (pa, pb, pc) so every theme recolours them.
import { sv } from "./ui.js";
const P = (d, c, extra = {}) => sv("path", { d, class: c, ...extra });
const E = (cx, cy, rx, ry, c) => sv("ellipse", { cx, cy, rx, ry, class: c });
const Ci = (cx, cy, r, c) => sv("circle", { cx, cy, r, class: c });
const DRAW = {
  coral: () => [P("M60 104V70M60 82L36 56M60 76l24-26M36 56l-8-18M36 56l12-20M84 50l-4-22M84 50l14-14M60 70l-4-30M60 70l8-26", "pl-line pa"), ...[[28, 38], [48, 36], [80, 28], [98, 36], [56, 40], [68, 44]].map(([x, y]) => Ci(x, y, 5, "pb"))],
  fish: () => [P("M20 60c16-26 48-26 66 0-18 26-50 26-66 0zM86 60l20-16v32z", "pa"), P("M50 42c6 8 6 28 0 36", "pl-line pb"), Ci(34, 54, 3.5, "pc")],
  shell: () => [P("M20 86c0-40 80-40 80 0z", "pa"), P("M60 46v40M44 52l8 34M76 52l-8 34M32 64l16 22M88 64L72 86", "pl-line pb"), P("M20 86h80", "pl-line pb")],
  star: () => [P("M60 14l12 30 32 3-24 20 8 32-28-17-28 17 8-32-24-20 32-3z", "pa"), ...[[60, 56], [60, 30], [38, 48], [82, 48]].map(([x, y]) => Ci(x, y, 3, "pc"))],
  grass: () => [P("M30 104c2-30-4-50-14-66M50 104c0-34 0-56-4-80M70 104c-2-34 4-60 14-80M90 104c0-26 8-44 16-56", "pl-line pa", { "stroke-width": 5 }), P("M20 104h84", "pl-line pb")],
  insect: () => [E(60, 64, 10, 22, "pa"), Ci(60, 38, 8, "pb"), P("M50 58L24 42M50 66L22 70M50 74L28 96M70 58l26-16M70 66l28 4M70 74l22 22", "pl-line pb"), P("M54 46c-14-20-30-24-38-14 6 10 20 14 38 14zM66 46c14-20 30-24 38-14-6 10-20 14-38 14z", "pc", { opacity: 0.8 })],
  flower: () => [P("M60 108V64", "pl-line pb", { "stroke-width": 4 }), ...[0, 60, 120, 180, 240, 300].map((a) => sv("ellipse", { cx: 60, cy: 34, rx: 9, ry: 18, class: "pa", transform: `rotate(${a} 60 52)` })), Ci(60, 52, 8, "pc")],
  rock: () => [P("M14 94L28 52 54 34l30 8 22 26-6 26z", "pa"), P("M28 52l26 18 30-28M54 70l-6 24M54 70l30 14", "pl-line pb")],
  cloud: () => [P("M28 84a16 16 0 0 1 4-31 22 22 0 0 1 42-6 18 18 0 0 1 20 37z", "pa"), P("M36 94h50M46 104h30", "pl-line pb")],
  tree: () => [P("M54 108V64h12v44z", "pb"), Ci(60, 44, 30, "pa"), Ci(42, 58, 18, "pa"), Ci(80, 58, 18, "pa")],
  frog: () => [E(60, 70, 34, 24, "pa"), Ci(42, 44, 9, "pa"), Ci(78, 44, 9, "pa"), Ci(42, 44, 4, "pc"), Ci(78, 44, 4, "pc"), P("M36 78c-14 6-20 18-14 26M84 78c14 6 20 18 14 26", "pl-line pb"), P("M46 76c10 6 18 6 28 0", "pl-line pb")],
  fern: () => [P("M60 108C60 70 62 40 64 12", "pl-line pb", { "stroke-width": 3 }), ...Array.from({ length: 7 }, (_, i) => P(`M${61 + i * 0.4} ${100 - i * 12}l-${30 - i * 3} -8M${61 + i * 0.4} ${100 - i * 12}l${30 - i * 3} -8`, "pl-line pa", { "stroke-width": 4 }))],
  bird: () => [E(58, 64, 32, 20, "pa"), Ci(88, 50, 11, "pa"), P("M98 50l14 4-14 4z", "pc"), P("M36 56c-14-18-22-16-28-6 14 2 22 6 28 6z", "pb"), P("M50 86v16M66 86v16", "pl-line pb"), Ci(92, 48, 2.5, "pb")],
  crab: () => [E(60, 70, 28, 18, "pa"), P("M32 62L16 40M30 56L14 56M88 62l16-22M90 56l16 0M40 84L24 98M80 84l16 14", "pl-line pb"), Ci(14, 38, 7, "pc"), Ci(106, 38, 7, "pc"), Ci(50, 52, 3, "pb"), Ci(70, 52, 3, "pb")],
  kelp: () => [P("M60 108c-14-22 14-34 0-54s12-30 0-44", "pl-line pa", { "stroke-width": 6 }), P("M60 90c-22-6-30-20-28-30 18 0 28 10 28 30zM60 60c20-6 28-18 26-28-16 0-26 8-26 28z", "pb")],
  crystal: () => [P("M36 104L28 56l14-30 14 30-8 48zM64 104l-6-40 16-34 16 36-6 38z", "pa"), P("M42 26v78M74 30v74", "pl-line pb")],
  panel: () => [P("M22 40h76l10 44H12z", "pa"), P("M50 40l-6 44M74 40l-2 44M17 62h92", "pl-line pb"), P("M60 84v20M44 104h32", "pl-line pc")],
  turbine: () => [P("M58 108l4-60h-4z", "pb"), Ci(60, 44, 5, "pc"), P("M60 44L56 8l8 0zM60 44l34 18-4 6zM60 44L26 62l4 6z", "pa")],
  dial: () => [Ci(60, 62, 38, "pa"), P("M30 62a30 30 0 0 1 60 0", "pl-line pb"), P("M60 62l20-18", "pl-line pc", { "stroke-width": 4 }), Ci(60, 62, 4, "pb")],
  drop: () => [P("M60 14c24 30 36 46 36 62a36 36 0 0 1-72 0c0-16 12-32 36-62z", "pa"), P("M42 80a20 20 0 0 0 14 18", "pl-line pc")],
  stream: () => [P("M10 40c24-16 40 16 64 0s30-8 36 0M10 66c24-16 40 16 64 0s30-8 36 0M10 92c24-16 40 16 64 0s30-8 36 0", "pl-line pa", { "stroke-width": 7 })],
  lichen: () => [Ci(60, 64, 40, "pb"), ...[[44, 52], [74, 46], [58, 72], [82, 74], [40, 80]].map(([x, y]) => Ci(x, y, 9, "pa")), ...[[50, 44], [66, 66], [78, 60]].map(([x, y]) => Ci(x, y, 4, "pc"))],
  cactus: () => [P("M48 106V30a12 12 0 0 1 24 0v76z", "pa"), P("M48 70H34a8 8 0 0 1-8-8V50M72 80h14a8 8 0 0 0 8-8V56", "pl-line pa", { "stroke-width": 9 }), P("M52 30v70M60 24v82M68 30v70", "pl-line pb")],
  lizard: () => [P("M14 78c20-20 44-26 70-20l24-12 4 8-18 10c-8 14-30 26-56 22z", "pa"), P("M30 72l-10 20M52 76l-6 22M76 66l4 22", "pl-line pb"), Ci(104, 50, 2.5, "pc")],
  dune: () => [P("M6 92c24-40 42-40 62-6 14-16 28-18 46 6z", "pa"), P("M20 80c16-8 30-8 44 4M70 78c12-4 24-2 36 6", "pl-line pb")],
  beetle: () => [E(60, 66, 26, 32, "pa"), Ci(60, 30, 10, "pb"), P("M60 36v62M60 46c-20-8-24 20-24 30M60 46c20-8 24 20 24 30", "pl-line pb"), P("M34 52L16 44M34 66L14 68M34 80L18 96M86 52l18-8M86 66l20 2M86 80l16 16", "pl-line pb")],
  ice: () => [P("M30 100L18 56l30-30 30 18 24 40z", "pa"), P("M48 26l6 50-24 24M54 76l32 24M78 44L54 76", "pl-line pb")],
  core: () => [P("M44 12h32v96H44z", "pa"), ...[26, 40, 52, 66, 78, 92].map((y, i) => P(`M44 ${y}h32`, "pl-line " + (i % 2 ? "pb" : "pc")))],
  moon: () => [Ci(60, 60, 40, "pa"), Ci(46, 48, 8, "pb"), Ci(74, 60, 11, "pb"), Ci(56, 80, 6, "pb")],
  planet: () => [Ci(60, 60, 26, "pa"), P("M16 74c10-28 78-48 88-20", "pl-line pc", { "stroke-width": 4 }), P("M34 52c12-6 36-6 52 0M32 66c16 6 40 6 56-2", "pl-line pb")],
  cluster: () => [...[[34, 40], [64, 24], [86, 52], [52, 66], [28, 84], [82, 88], [60, 96], [100, 28]].map(([x, y], i) => P(`M${x} ${y - 7}l2 5 5 2-5 2-2 5-2-5-5-2 5-2z`, i % 3 ? "pa" : "pc"))],
  jelly: () => [P("M24 62a36 36 0 0 1 72 0z", "pa"), P("M34 66c-4 14 4 20 0 34M48 66c-4 14 4 24 0 38M62 66c-4 14 4 24 0 38M76 66c-4 14 4 20 0 34M88 66c-2 10 2 16 0 26", "pl-line pb")],
  rust: () => [P("M26 38a22 22 0 1 0 0 44h68a22 22 0 1 0 0-44z", "pa"), P("M38 60h44", "pl-line pb", { "stroke-width": 6 }), Ci(50, 50, 4, "pc"), Ci(76, 70, 5, "pc"), Ci(88, 52, 3, "pc")],
  reed: () => [P("M30 108c0-30 2-60-6-86M50 108c0-34 0-66 2-92M70 108c0-30-2-60 4-88M90 108c0-26 2-52 10-72", "pl-line pa", { "stroke-width": 4 }), ...[[24, 22], [52, 16], [74, 20], [100, 36]].map(([x, y]) => E(x, y, 4, 10, "pb"))],
  ore: () => [P("M14 96L24 50l34-16 36 12 14 34-14 22z", "pb"), ...[[40, 62], [66, 56], [84, 74], [52, 82]].map(([x, y]) => Ci(x, y, 7, "pa"))],
};
DRAW.heron = DRAW.bird; DRAW.clam = DRAW.shell; DRAW.pumice = DRAW.rock; DRAW.sulphur = DRAW.crystal;
export const hasPlate = (k) => k in DRAW;
/** A plate drawing, 120 by 120, as an svg (hidden from screen readers: put the name next to it). */
export function plate(kind, label = "") {
  const s = sv("svg", { viewBox: "0 0 120 120", class: "plate-art", role: label ? "img" : null, "aria-label": label || null, "aria-hidden": label ? null : "true", focusable: "false" }); for (const e of (DRAW[kind] ?? DRAW.rock)()) s.append(e); return s;
}
/** A silhouette for a specimen not yet scanned. */
export function silhouette() { const s = sv("svg", { viewBox: "0 0 120 120", class: "plate-art unknown", "aria-hidden": "true", focusable: "false" }); s.append(Ci(60, 60, 34, "pu"), sv("text", { x: 60, y: 74, "text-anchor": "middle", class: "pq" }, "?")); return s; }
