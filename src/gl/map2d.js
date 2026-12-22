// The simple map: the same twelve places on a flat illustrated plan, drawn from the same island heights (shaded relief and contour lines). Every place is a real link.
// Used when WebGL is not available, on low-power devices, or when the player prefers it. Painting uses a small 2D canvas turned into an image.
import { h, sv } from "../ui.js";
import { PLACES } from "../world.js";
import { heightAt, groundColour, contourPath, heightGrid, SIZE } from "./terrain.js";
let cache = null;
function relief() {
  if (cache) return cache; const N = 150; let url = "";
  try {
    const c = document.createElement("canvas"); c.width = c.height = N; const g = c.getContext("2d"); const img = g.createImageData(N, N); const H = new Float32Array(N * N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) H[j * N + i] = heightAt((i / (N - 1)) * SIZE, (j / (N - 1)) * SIZE);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const k = j * N + i, hh = H[k], x = (i / (N - 1)) * SIZE, z = (j / (N - 1)) * SIZE; let col;
      if (hh < 0) { const d = Math.min(1, -hh / 12); col = [95 - 80 * d, 200 - 110 * d, 200 - 70 * d]; } else { const sx = (H[k + (i < N - 1 ? 1 : 0)] - H[k - (i > 0 ? 1 : 0)]) || 0, sz = (H[k + (j < N - 1 ? N : 0)] - H[k - (j > 0 ? N : 0)]) || 0, shade = 1 + Math.max(-0.35, Math.min(0.35, (-sx - sz) * 0.02)); col = groundColour(x, z, hh, 0.2).map((v) => Math.min(255, v * shade)); }
      img.data[k * 4] = col[0]; img.data[k * 4 + 1] = col[1]; img.data[k * 4 + 2] = col[2]; img.data[k * 4 + 3] = 255;
    }
    g.putImageData(img, 0, 0); url = c.toDataURL("image/png");
  } catch { url = ""; }
  const grid = heightGrid(72); cache = { url, paths: [0, 12, 28, 46, 64].map((l) => ({ l, d: contourPath(l, 72, grid) })) }; return cache;
}
/** root: element to fill. places: [{ id, name, short, open, why }]. onOpen(id) is called on activation (the page decides what happens). */
export function createMap2D(root, { places, onOpen, here }) {
  const r = relief(); const svg = sv("svg", { viewBox: `0 0 ${SIZE} ${SIZE}`, role: "group", "aria-label": "Simple map of the archipelago. Each place is a link.", class: "map-svg" });
  svg.append(sv("rect", { x: 0, y: 0, width: SIZE, height: SIZE, class: "m2-sea" })); if (r.url) svg.append(sv("image", { href: r.url, x: 0, y: 0, width: SIZE, height: SIZE, preserveAspectRatio: "none", class: "m2-relief" }));
  const cg = sv("g", { class: "m2-contours", "aria-hidden": "true" }); for (const c of r.paths) cg.append(sv("path", { d: c.d, class: c.l === 0 ? "m2-coast" : "m2-contour" })); svg.append(cg);
  for (const p of places) {
    const w = PLACES.find((q) => q.id === p.id); const g = sv("a", { href: `#/place/${p.id}`, class: "m2-pl" + (p.open ? "" : " locked"), "aria-label": `${p.name}.${p.open ? "" : " Locked. " + p.why}` });
    g.append(sv("circle", { cx: w.x, cy: w.z, r: 17, class: "m2-dot" }), sv("text", { x: w.x, y: w.z + 38, "text-anchor": "middle", class: "m2-name" }, p.short)); if (p.id === here) g.append(sv("circle", { cx: w.x, cy: w.z, r: 26, class: "m2-here" }));
    g.addEventListener("click", (e) => { e.preventDefault(); onOpen(p.id); }); svg.append(g);
  }
  root.replaceChildren(h("div", { class: "map-2d" }, svg)); return { destroy() { root.replaceChildren(); } };
}
