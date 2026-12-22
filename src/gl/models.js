// Low-poly models built from the mesh helpers: plants, specimens, landmarks for each place, the field scientist and the four vehicles. Each builder returns typed arrays for scene.js.
// Colours are [r, g, b, glow]; the fourth number is how much a surface glows at night.
import { MeshBuilder, hex, shade } from "./mesh.js";
const C = { trunk: hex("#6b4a32"), leaf: hex("#2f8f4e"), leaf2: hex("#3fa65a"), leafD: hex("#1e6b40"), pine: hex("#236b50"), pale: hex("#eaf6f0"), rock: hex("#8a9490"), rockD: hex("#4a4044"), sand: hex("#e3d4a6"), white: hex("#f4f8f6"), steel: hex("#9fb3bd"), dark: hex("#2a3a44"), coral: [255, 110, 92, 0.5], saffron: hex("#ffb627"), uv: [150, 110, 230, 0.7], teal: [40, 220, 200, 0.8], red: hex("#e24a3a"), blue: hex("#2f7fd0"), ice: hex("#bfe4f2"), cactus: hex("#4c9a58"), wood: hex("#a97c50"), glass: [120, 200, 220, 0.5], orange: hex("#d98a3a") };
const mk = (fn) => { const mb = new MeshBuilder(); fn(mb); return mb.finish(); };
const at = (mb, x, y, z, fn) => { mb.push().translate(x, y, z); fn(mb); mb.pop(); };

// ---- plants and rocks (placed many times, merged into one static mesh) ----------------------------------------------------------------------
export const PLANT = {
  tree: (mb) => { mb.cyl(0.35, 0.25, 3.2, 5, C.trunk); mb.push().translate(0, 3.2, 0).sway(1).translate(0, 1.6, 0).sphere(2.4, 6, 4, C.leaf).translate(0.9, -0.7, 0.3).sphere(1.7, 5, 3, C.leaf2).pop(); },
  tallTree: (mb) => { mb.cyl(0.55, 0.35, 9, 5, C.trunk); mb.push().translate(0, 8, 0).sway(1).sphere(3.8, 6, 4, C.leafD).translate(1.5, 1.4, 0.7).sphere(2.6, 5, 3, C.leaf).translate(-3, -1, -1.2).sphere(2.3, 5, 3, C.leaf2).pop(); },
  palm: (mb) => { mb.push().rotZ(0.12).cyl(0.3, 0.2, 7, 5, C.wood).translate(0, 7, 0).sway(1); for (let i = 0; i < 6; i++) mb.push().rotY((i / 6) * 6.28).rotZ(-0.9).quad2([0, 0, -0.5], [3.2, 0, -0.2], [3.2, 0, 0.2], [0, 0, 0.5], C.leaf2).pop(); mb.pop(); },
  bush: (mb) => { mb.push().sway(0.5).translate(0, 0.5, 0).sphere(1.1, 5, 3, C.leaf2).translate(0.9, -0.1, 0.4).sphere(0.8, 5, 3, C.leaf).pop(); },
  dryBush: (mb) => { mb.push().translate(0, 0.35, 0).sphere(0.8, 5, 3, hex("#a09450")).pop(); },
  flowers: (mb) => { for (const [x, z, c] of [[0, 0, C.coral], [0.8, 0.5, C.saffron], [-0.6, 0.7, [255, 255, 255, 0.3]], [0.3, -0.8, C.uv]]) at(mb, x, 0, z, (m) => { m.cyl(0.04, 0.04, 0.5, 3, C.leaf); m.translate(0, 0.55, 0).sphere(0.2, 4, 3, c); }); },
  fern: (mb) => { mb.push().sway(0.8); for (let i = 0; i < 5; i++) mb.push().rotY((i / 5) * 6.28).rotZ(-0.8).quad2([0, 0, -0.2], [2, 0, -0.35], [2, 0, 0.35], [0, 0, 0.2], C.leaf2).pop(); mb.pop(); },
  rock: (mb) => { mb.push().translate(0, 0.4, 0).scale(1.4, 0.9, 1.1).sphere(1.1, 5, 4, C.rock).pop(); mb.push().translate(1.2, 0.2, 0.5).sphere(0.55, 4, 3, shade(C.rock, 0.9)).pop(); },
  darkRock: (mb) => { mb.push().translate(0, 0.5, 0).scale(1.3, 1.2, 1).sphere(1.3, 5, 4, C.rockD).pop(); mb.push().translate(-1.3, 0.2, 0.7).sphere(0.7, 4, 3, hex("#6a4a46")).pop(); },
  deadTree: (mb) => { mb.cyl(0.3, 0.1, 5, 4, hex("#5a4a46")); mb.push().translate(0, 3, 0).rotZ(0.8).cyl(0.14, 0.05, 2.2, 3, hex("#5a4a46")).pop(); },
  cactus: (mb) => { mb.cyl(0.5, 0.45, 3.2, 6, C.cactus); mb.push().translate(0.5, 1.6, 0).rotZ(-1.5).cyl(0.28, 0.25, 1.1, 5, C.cactus).pop(); mb.push().translate(0.95, 1.55, 0).cyl(0.25, 0.22, 1.5, 5, C.cactus).pop(); },
  mangrove: (mb) => { for (let i = 0; i < 5; i++) mb.push().rotY((i / 5) * 6.28).rotZ(0.6).cyl(0.14, 0.08, 2.8, 4, C.trunk).pop(); mb.cyl(0.35, 0.25, 3, 5, C.trunk); mb.push().translate(0, 4, 0).sway(1).sphere(2.5, 6, 4, hex("#3a7a45")).pop(); },
  reeds: (mb) => { mb.push().sway(1); for (let i = 0; i < 7; i++) mb.push().translate(Math.sin(i * 2.1) * 0.7, 0, Math.cos(i * 1.7) * 0.7).rotZ(Math.sin(i) * 0.15).cone(0.09, 2.2 + (i % 3) * 0.4, 3, hex("#a8b860")).pop(); mb.pop(); },
  iceSpire: (mb) => { mb.cone(1.4, 5, 5, C.ice); mb.push().translate(1.6, 0, 0.5).cone(0.9, 3, 4, shade(C.ice, 1.05)).pop(); },
};
// ---- specimens: small models, about 1 to 3 metres across --------------------------------------------------------------------------------------
const body = (mb, col, r = 0.5) => mb.sphere(r, 6, 4, col);
export const SPEC = {
  coral: (mb) => { for (let i = 0; i < 6; i++) mb.push().rotY(i * 1.1).translate(0.4, 0, 0).rotZ(-0.4 - (i % 3) * 0.2).cone(0.2, 1.3 + (i % 3) * 0.3, 4, i % 2 ? C.coral : [255, 160, 120, 0.5]).pop(); },
  fish: (mb) => { mb.push().translate(0, 0.5, 0).scale(1.6, 0.7, 0.5).sphere(0.5, 6, 4, [255, 170, 60, 0.6]).pop(); mb.push().translate(-0.95, 0.5, 0).rotZ(-1.57).prism(0.7, 0.5, 0.1, C.red).pop(); },
  shell: (mb) => { mb.push().translate(0, 0.3, 0).scale(1.3, 0.55, 1).sphere(0.7, 6, 4, hex("#e8d6b8")).pop(); mb.push().translate(0, 0.28, 0).scale(1.1, 0.2, 0.8).sphere(0.7, 6, 3, C.teal).pop(); },
  star: (mb) => { for (let i = 0; i < 5; i++) mb.push().rotY((i / 5) * 6.28).translate(0.1, 0, 0).rotZ(-1.45).cone(0.22, 1, 4, [255, 120, 70, 0.4]).pop(); mb.push().translate(0, 0.08, 0).sphere(0.28, 5, 3, [255, 150, 90, 0.4]).pop(); },
  grass: (mb) => { mb.push().sway(1); for (let i = 0; i < 9; i++) mb.push().translate(Math.sin(i * 1.9) * 0.5, 0, Math.cos(i * 2.3) * 0.5).rotZ(Math.sin(i) * 0.25).cone(0.08, 1.1 + (i % 3) * 0.3, 3, C.leaf2).pop(); mb.pop(); },
  insect: (mb) => { mb.push().translate(0, 0.9, 0); body(mb, hex("#e8b640"), 0.18); mb.translate(0.2, 0, 0); body(mb, hex("#3a3a3a"), 0.13); mb.quad2([-0.3, 0.1, 0.05], [-0.3, 0.45, 0.4], [0.05, 0.4, 0.4], [0.05, 0.1, 0.05], [255, 255, 255, 0.4]); mb.pop(); },
  flower: (mb) => { mb.cyl(0.05, 0.05, 1, 3, C.leaf); mb.push().translate(0, 1.05, 0).sphere(0.28, 5, 3, [255, 110, 160, 0.7]).pop(); for (let i = 0; i < 6; i++) mb.push().translate(0, 1.05, 0).rotY(i).translate(0.3, 0, 0).sphere(0.16, 4, 3, [255, 200, 220, 0.5]).pop(); },
  rock: (mb) => { mb.push().translate(0, 0.5, 0).scale(1.2, 0.8, 1).sphere(0.9, 5, 4, C.rock).pop(); mb.push().translate(0.2, 1.05, 0.1).scale(0.7, 0.3, 0.6).sphere(0.7, 4, 3, [90, 220, 200, 0.7]).pop(); },
  cloud: (mb) => { for (const [x, y, z, r] of [[0, 0, 0, 5], [5, -0.6, 1, 3.8], [-5, -0.8, 0, 3.6], [1.5, 1.8, -1, 3.4]]) mb.push().translate(x, y, z).scale(1, 0.62, 1).sphere(r, 6, 4, [250, 252, 252, 0.2]).pop(); },
  tree: (mb) => PLANT.tallTree(mb),
  frog: (mb) => { mb.push().translate(0, 0.28, 0).scale(1.1, 0.7, 1).sphere(0.4, 6, 4, [90, 220, 110, 0.8]).pop(); for (const s of [-1, 1]) mb.push().translate(0.28, 0.55, s * 0.18).sphere(0.1, 4, 3, C.saffron).pop(); },
  fern: (mb) => PLANT.fern(mb),
  bird: (mb) => { mb.push().translate(0, 0.9, 0).scale(1.4, 0.8, 0.8).sphere(0.4, 6, 4, hex("#d8e0e4")).pop(); mb.push().translate(0.55, 1.15, 0).sphere(0.2, 5, 3, hex("#d8e0e4")).translate(0.2, -0.02, 0).cone(0.05, 0.3, 3, C.saffron).pop(); mb.quad2([-0.1, 0.95, 0.2], [-0.4, 1.3, 1.2], [0.3, 1.3, 1.2], [0.4, 0.95, 0.2], hex("#c8d0d6")); mb.quad2([-0.1, 0.95, -0.2], [-0.4, 1.3, -1.2], [0.3, 1.3, -1.2], [0.4, 0.95, -0.2], hex("#c8d0d6")); },
  crab: (mb) => { mb.push().translate(0, 0.25, 0).scale(1.2, 0.5, 1).sphere(0.4, 6, 4, [235, 110, 70, 0.4]).pop(); for (const s of [-1, 1]) mb.push().translate(0.35, 0.35, s * 0.45).sphere(0.15, 4, 3, [255, 140, 90, 0.5]).pop(); },
  kelp: (mb) => { mb.push().sway(1); for (let i = 0; i < 4; i++) mb.push().translate(i * 0.25 - 0.4, 0, 0).cone(0.12, 3.4 + (i % 2), 3, hex("#7a8a3a")).pop(); mb.pop(); },
  crystal: (mb) => { for (let i = 0; i < 5; i++) mb.push().rotY(i * 1.3).translate(0.3 * (i % 3), 0, 0).rotZ(0.12 * (i - 2)).cone(0.22, 1.1 + i * 0.2, 5, [170, 220, 240, 0.8]).pop(); },
  panel: (mb) => { mb.push().translate(0, 1.2, 0).rotZ(-0.5).box(3, 0.12, 2, C.blue, hex("#4a90e0")).pop(); mb.cyl(0.08, 0.08, 1.2, 3, C.steel); },
  turbine: (mb) => { mb.cyl(0.18, 0.1, 9, 5, C.white); mb.push().translate(0, 9, 0).sphere(0.35, 5, 3, C.white); for (let i = 0; i < 3; i++) mb.push().rotX((i / 3) * 6.28).quad2([0, 0, -0.1], [0, 4, -0.18], [0, 4, 0.18], [0, 0, 0.1], C.white).pop(); mb.pop(); },
  stream: (mb) => { mb.ribbon([{ x: -3, z: 0 }, { x: -1, z: 0.5 }, { x: 1, z: -0.4 }, { x: 3, z: 0 }], 1.2, 0.08, [80, 190, 230, 0.5]); },
  dial: (mb) => { mb.cyl(0.55, 0.55, 1.3, 8, C.steel); mb.push().translate(0, 1.3, 0).cyl(0.4, 0.4, 0.2, 8, [255, 200, 70, 0.8]).pop(); },
  drop: (mb) => { mb.push().translate(0, 0.45, 0).sphere(0.4, 6, 4, [90, 200, 250, 0.6]).pop(); },
  lichen: (mb) => { mb.push().translate(0, 0.3, 0).scale(1.4, 0.5, 1.1).sphere(0.7, 5, 3, hex("#6a8a60")).pop(); mb.push().translate(0.3, 0.55, 0.1).sphere(0.35, 4, 3, [220, 220, 90, 0.7]).pop(); },
  cactus: (mb) => PLANT.cactus(mb),
  lizard: (mb) => { mb.push().translate(0, 0.2, 0).scale(2, 0.5, 0.7).sphere(0.35, 5, 3, [210, 160, 80, 0.4]).pop(); mb.push().translate(-0.8, 0.15, 0).rotZ(1.5).cone(0.1, 0.8, 3, [200, 150, 80, 0.3]).pop(); },
  dune: (mb) => { mb.push().translate(0, 0, 0).scale(3, 0.9, 2).sphere(1, 6, 4, hex("#e0b068")).pop(); },
  beetle: (mb) => { mb.push().translate(0, 0.25, 0).scale(1, 0.7, 1.3).sphere(0.3, 5, 3, [60, 70, 90, 0.5]).pop(); },
  ore: (mb) => { mb.push().translate(0, 0.5, 0).scale(1.2, 0.8, 1).sphere(0.9, 5, 4, C.rock).pop(); mb.push().translate(0.3, 0.9, 0.2).sphere(0.3, 4, 3, [60, 200, 150, 0.8]).pop(); mb.push().translate(-0.4, 0.7, 0.4).sphere(0.25, 4, 3, [60, 200, 150, 0.8]).pop(); },
  core: (mb) => { mb.push().rotZ(1.2).translate(0, 0, 0).cyl(0.3, 0.3, 2.4, 6, [[200, 235, 250], [160, 210, 235]], true).pop(); },
  ice: (mb) => PLANT.iceSpire(mb),
  moon: (mb) => { mb.push().translate(0, 0, 0).sphere(5, 8, 6, [235, 238, 230, 0.9]).pop(); },
  planet: (mb) => { mb.sphere(3.2, 8, 6, [240, 190, 130, 0.9]); mb.push().scale(1, 0.05, 1).sphere(6, 10, 3, [230, 210, 170, 0.7]).pop(); },
  cluster: (mb) => { for (let i = 0; i < 9; i++) mb.push().translate(Math.sin(i * 2.4) * 4, Math.cos(i * 1.3) * 3, Math.sin(i * 1.7) * 3).sphere(0.5 + (i % 3) * 0.25, 4, 3, [255, 245, 200, 1]).pop(); },
  rust: (mb) => { mb.push().translate(0, 0.3, 0).scale(1.6, 0.5, 1).sphere(0.7, 6, 4, hex("#b0562a")).pop(); },
  reed: (mb) => PLANT.reeds(mb),
};
// ---- landmarks: one per place ---------------------------------------------------------------------------------------------------------------------------
const hut = (mb, x, z, col = C.white) => at(mb, x, 0, z, (m) => { m.cyl(3, 3, 2.6, 8, col); m.push().translate(0, 2.6, 0).cone(3.4, 1.8, 8, C.coral).pop(); m.push().translate(2.9, 0.5, 0).box(0.15, 1.5, 1.2, [255, 230, 150, 1]).pop(); });
export const LANDMARK = {
  station: (mb, f) => { hut(mb, 0, 0); hut(mb, 9, 3, hex("#d8f0ea")); hut(mb, -8, 5, hex("#f0e6d2")); mb.push().translate(-3, 0, -9).cyl(0.2, 0.15, 12, 4, C.steel).translate(0, 12, 0).sphere(0.5, 4, 3, [255, 90, 80, 1]).pop(); mb.push().translate(4, 0, -8).cyl(0.1, 0.1, 6, 3, C.white).translate(0.8, 5.3, 0).quad2([0, 0, 0], [2, 0.3, 0], [2, 1.6, 0], [0, 1.4, 0], C.coral).pop();
    if (f.has("greenhouse")) at(mb, -16, 0, -6, (m) => { m.box(7, 3, 5, [150, 220, 210, 0.4], [180, 235, 225, 0.4]); m.push().translate(0, 3, 0).prism(7, 1.6, 5, [150, 220, 210, 0.4]).pop(); }); if (f.has("mast")) at(mb, 14, 0, -3, (m) => { m.cyl(0.25, 0.15, 14, 4, C.white); for (let i = 0; i < 3; i++) m.push().translate(0, 12 + i * 0.6, 0).rotY(i * 2.1).translate(1.6, 0, 0).sphere(0.4, 4, 3, C.coral).pop(); }); if (f.has("workshop")) at(mb, 16, 0, 9, (m) => { m.box(8, 3.2, 5, C.wood); m.push().translate(0, 3.2, 0).prism(8.6, 1.4, 5.4, hex("#5a6a70")).pop(); }); if (f.has("dome")) at(mb, -17, 0, 10, (m) => { m.cyl(3, 3, 1.6, 10, C.white); m.push().translate(0, 1.6, 0).sphere(3, 10, 4, C.white).pop(); }); if (f.has("array")) at(mb, 8, 0, 16, (m) => { m.box(3, 1.2, 4, C.blue, hex("#4a90e0")); m.push().translate(0, 1.2, 0).rotZ(-0.4).box(2.4, 0.1, 3.4, C.blue).pop(); }); },
  lagoon: (mb) => { mb.box(2.4, 0.3, 32, C.wood); mb.push().translate(0, 0, 18).box(8, 0.3, 2.4, C.wood).pop(); for (let i = 0; i < 6; i++) mb.push().translate(i % 2 ? 1.1 : -1.1, -1.5, 3 + i * 5).cyl(0.18, 0.18, 2.4, 4, C.trunk).pop(); mb.push().translate(10, 0.3, 10).sphere(0.6, 5, 3, C.red).pop(); },
  forest: (mb) => { mb.cyl(1.8, 1.2, 26, 6, C.trunk); mb.push().translate(0, 24, 0).sphere(8, 7, 4, C.leafD).translate(4, 2, 2).sphere(5.5, 6, 4, C.leaf).pop(); mb.push().translate(0, 14, 0).box(9, 0.5, 9, C.wood).pop(); mb.push().translate(0, 14.5, 4.2).box(9, 1, 0.3, C.wood).pop(); for (let i = 0; i < 5; i++) mb.push().translate(2.2, 14 - i * 2.8, 2).rotZ(0.02).box(1.2, 0.2, 0.6, C.wood).pop(); },
  harbour: (mb) => { mb.push().translate(0, 0, 4).box(5, 1.2, 36, hex("#8a8e90"), hex("#a6aaa8")).pop(); mb.push().translate(-4, 1.2, -6).cyl(0.4, 0.4, 11, 5, C.orange).translate(0, 11, 0).rotZ(1.4).cyl(0.25, 0.25, 8, 4, C.orange).pop(); mb.push().translate(6, 0.3, 22).box(3, 1.2, 8, C.red, hex("#f4f0e8")).translate(0, 1.2, 0).box(1.6, 1.4, 2.4, C.white).pop(); },
  bench: (mb) => { for (const [x, z, r] of [[-6, 0, 3], [2, 2, 2.6], [8, -4, 2.2]]) at(mb, x, 0, z, (m) => { m.cyl(r, r, 5, 9, C.steel); m.push().translate(0, 5, 0).cone(r, 1.2, 9, hex("#7a8e98")).pop(); }); mb.push().translate(-2, 0, -10).cyl(1.2, 0.9, 20, 6, hex("#b0b6b8")).translate(0, 20, 0).sphere(1.1, 5, 3, [255, 150, 70, 0.9]).pop(); mb.push().translate(0, 0, 8).box(14, 1.1, 3, C.wood).pop(); for (let i = 0; i < 4; i++) mb.push().translate(-5 + i * 3.4, 1.1, 8).cyl(0.25, 0.25, 1, 4, [[120, 220, 200, 0.9]]).pop(); },
  wetland: (mb) => { mb.push().translate(0, 0.9, 0).box(26, 0.2, 2, C.wood).translate(13, 0, 0).box(2, 0.2, 18, C.wood).pop(); for (let i = 0; i < 8; i++) mb.push().translate(-12 + i * 3.4, 0, 0).cyl(0.14, 0.14, 1, 3, C.trunk).pop(); },
  power: (mb) => { for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) mb.push().translate(-9 + c * 4.6, 0.9, -6 + r * 4.5).rotZ(-0.5).box(3.8, 0.12, 3.2, C.blue, hex("#4a90e0")).pop(); mb.push().translate(14, 0, -4); SPEC.turbine(mb); mb.pop(); mb.push().translate(-14, 0, 8).box(6, 3, 4, C.steel).pop(); },
  weather: (mb) => { mb.cyl(0.35, 0.2, 16, 5, C.white); mb.push().translate(0, 16, 0).sphere(0.6, 5, 3, C.coral).pop(); mb.push().translate(0, 14.5, 0).rotY(0.5).box(3, 0.15, 0.15, C.white).pop(); for (const a of [0, 2.1, 4.2]) mb.push().translate(0, 14.5, 0).rotY(a).translate(1.4, 0, 0).sphere(0.4, 4, 3, C.white).pop(); mb.push().translate(6, 0, 3).box(4, 2.6, 3, C.white).translate(0, 2.6, 0).prism(4.6, 1.2, 3.4, C.coral).pop(); },
  ridge: (mb) => { mb.push().translate(0, 4, 0).sphere(2.4, 6, 4, [255, 120, 50, 1]).pop(); mb.push().translate(8, 0, 4).cyl(0.3, 0.3, 3, 4, [255, 220, 90, 0.8]).pop(); },
  desert: (mb) => { mb.push().translate(-8, 0, 0).scale(5, 2, 4).sphere(1.4, 6, 4, hex("#e4b46a")).pop(); mb.push().translate(0, 0, 9).box(1.6, 4, 7, hex("#b88a50")).translate(0, 4, 0).box(8, 1.4, 1.8, hex("#b88a50")).pop(); mb.push().translate(9, 0, 3).cyl(0.9, 0.8, 4, 6, C.cactus).pop(); },
  glacier: (mb) => { for (const [x, z, h] of [[-6, 0, 6], [0, 3, 9], [6, -2, 7], [10, 5, 5]]) mb.push().translate(x, 0, z).cone(2.6, h, 5, C.ice).pop(); mb.push().translate(0, 0, -8).box(16, 0.6, 5, [225, 242, 250, 0.2]).pop(); },
  observatory: (mb) => { mb.cyl(5, 5, 4, 12, C.white); mb.push().translate(0, 4, 0).sphere(5, 12, 5, C.white).pop(); mb.push().translate(0, 6, 2).rotX(-0.7).cyl(0.9, 0.7, 6, 6, C.steel).pop(); mb.push().translate(7, 0, 0).box(4, 2.6, 3, C.coral).pop(); },
};
export const buildPlant = (kind) => mk(PLANT[kind]);
export const buildSpecimen = (kind) => mk(SPEC[kind] ?? SPEC.rock);
export const buildLandmark = (id, facilities = new Set()) => mk((mb) => LANDMARK[id](mb, facilities));
export const merged = (items) => { const mb = new MeshBuilder(); for (const it of items) { mb.push().translate(it.x, it.y, it.z).rotY(it.rot).scale(it.s); PLANT[it.kind](mb); mb.pop(); } return mb.finish(); };
// ---- the field scientist and the vehicles ----------------------------------------------------------------------------------------------------------
export const avatar = () => mk((mb) => { mb.push().translate(-0.14, 0, 0).cyl(0.14, 0.12, 0.8, 5, C.dark).translate(0.28, 0, 0).cyl(0.14, 0.12, 0.8, 5, C.dark).pop(); mb.push().translate(0, 0.8, 0).cyl(0.34, 0.28, 0.75, 6, [255, 98, 78, 0.2]).pop(); mb.push().translate(0, 1.7, 0).sphere(0.27, 6, 4, hex("#e2b48c")).pop(); mb.push().translate(0, 1.88, 0).cyl(0.3, 0.3, 0.1, 6, C.saffron).translate(0, 0.1, 0).cyl(0.2, 0.12, 0.18, 6, C.saffron).pop(); mb.push().translate(-0.38, 0.85, 0).box(0.22, 0.6, 0.5, [40, 160, 150, 0.4]).pop(); });
export const VEHICLE = {
  walk: () => null,
  kayak: () => mk((mb) => { mb.push().scale(3.4, 0.5, 0.8).sphere(0.7, 7, 4, [255, 98, 78, 0.3]).pop(); mb.push().translate(0, 0.35, 0).scale(1.4, 0.25, 0.5).sphere(0.7, 6, 3, C.dark).pop(); }),
  rover: () => mk((mb) => { mb.push().translate(0, 0.45, 0).box(2.6, 0.7, 1.5, [40, 160, 150, 0.4], hex("#7fe3d4")).pop(); mb.push().translate(-0.4, 1.1, 0).box(1.2, 0.6, 1.2, C.glass).pop(); for (const [x, z] of [[-0.9, 0.85], [0.9, 0.85], [-0.9, -0.85], [0.9, -0.85]]) mb.push().translate(x, 0.3, z).rotX(1.57).cyl(0.35, 0.35, 0.25, 6, C.dark).pop(); }),
  glider: () => mk((mb) => { mb.push().scale(1.8, 0.3, 0.5).sphere(0.5, 6, 3, C.coral).pop(); mb.quad2([0, 0.15, 0], [0.8, 0.1, 4.8], [-0.6, 0.1, 4.8], [-0.4, 0.15, 0], [255, 190, 70, 0.3]); mb.quad2([0, 0.15, 0], [-0.6, 0.1, -4.8], [0.8, 0.1, -4.8], [-0.4, 0.15, 0], [255, 190, 70, 0.3]); }),
};
export const ring = (r, rgb, a) => mk((mb) => mb.blob(r, r, 0.06, rgb, a, 12));
