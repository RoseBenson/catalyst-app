// The 3D island: terrain, sea, plants, landmarks, specimens, the field scientist, day and night, weather, an overview camera and a roaming third-person camera.
// WebGL 1, no libraries. The page around it (labels, buttons, scan panel) lives in views/world.js; this file only draws and moves things and reports back through callbacks.
import { createScene } from "./scene.js";
import { MeshBuilder } from "./mesh.js";
import { lookAt, perspective, multiply, invert, project, screenRay, clamp } from "./math.js";
import { heightAt, groundColour, canStand, SIZE } from "./terrain.js";
import { lightAt, toCss, isNight } from "./light.js";
import { vegetation, specimenSpots } from "./layout.js";
import * as M from "./models.js";
import { PLACES, VEHICLES, vehicleById } from "../world.js";
import { SPECIMENS } from "../content/specimens.js";
import { weatherAt } from "../weather.js";

const EXT0 = -120, EXT1 = SIZE + 120, CELLS = 130;
const identity = () => { const m = new Float32Array(16); m[0] = m[5] = m[10] = m[15] = 1; return m; };
const placeAt = (x, y, z, yaw = 0, s = 1) => { const c = Math.cos(yaw) * s, n = Math.sin(yaw) * s, m = identity(); m[0] = c; m[2] = -n; m[8] = n; m[10] = c; m[5] = s; m[12] = x; m[13] = y; m[14] = z; return m; };

function buildTerrain() {
  const mb = new MeshBuilder(), n = CELLS, cs = (EXT1 - EXT0) / n, H = new Float32Array((n + 1) * (n + 1)); const hx = (i, j) => H[j * (n + 1) + i];
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) H[j * (n + 1) + i] = heightAt(EXT0 + i * cs, EXT0 + j * cs);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x0 = EXT0 + i * cs, z0 = EXT0 + j * cs, x1 = x0 + cs, z1 = z0 + cs, a = [x0, hx(i, j), z0], b = [x0, hx(i, j + 1), z1], c = [x1, hx(i + 1, j + 1), z1], d = [x1, hx(i + 1, j), z0];
    const sl = (p, q, r) => { const e1 = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], e2 = [r[0] - p[0], r[1] - p[1], r[2] - p[2]], nx = e1[1] * e2[2] - e1[2] * e2[1], nz = e1[0] * e2[1] - e1[1] * e2[0], ny = e1[2] * e2[0] - e1[0] * e2[2]; return Math.hypot(nx, nz) / Math.abs(ny || 1e-6); };
    for (const t of [[a, b, c], [a, c, d]]) { const cx = (t[0][0] + t[1][0] + t[2][0]) / 3, cz = (t[0][2] + t[1][2] + t[2][2]) / 3, ch = (t[0][1] + t[1][1] + t[2][1]) / 3; mb.tri(t[0], t[1], t[2], [...groundColour(cx, cz, ch, sl(...t)), 0]); }
  }
  { const a0 = -2600, a1 = 3400, y = -16, c = [18, 66, 92, 0]; mb.tri([a0, y, a0], [a0, y, a1], [a1, y, a1], c); mb.tri([a0, y, a0], [a1, y, a1], [a1, y, a0], c); } // far sea floor, so the sea never shows the sky through its edge
  return mb.finish();
}
function buildWater() {
  const mb = new MeshBuilder(), shallow = [95, 215, 205], deep = [14, 88, 122], cs = 24, a0 = -2600, a1 = 3400, steps = [];
  for (let v = a0; v < a1; v += v < EXT0 || v >= EXT1 ? (v < EXT0 - 400 || v >= EXT1 + 400 ? 600 : 200) : cs) steps.push(v); steps.push(a1);
  const col = (x, z) => { const d = Math.max(0, -heightAt(x, z)), t = clamp(d / 10, 0, 1), k = Math.pow(t, 0.7); return [shallow[0] + (deep[0] - shallow[0]) * k, shallow[1] + (deep[1] - shallow[1]) * k, shallow[2] + (deep[2] - shallow[2]) * k, 70 + 185 * k]; };
  for (let j = 0; j < steps.length - 1; j++) for (let i = 0; i < steps.length - 1; i++) {
    const x0 = steps[i], x1 = steps[i + 1], z0 = steps[j], z1 = steps[j + 1]; if (x1 < EXT0 - 30 && z1 < EXT0 - 30 && false) continue;
    mb.triC([x0, 0, z0], [x0, 0, z1], [x1, 0, z1], [col(x0, z0), col(x0, z1), col(x1, z1)]); mb.triC([x0, 0, z0], [x1, 0, z1], [x1, 0, z0], [col(x0, z0), col(x1, z1), col(x1, z0)]);
  }
  return mb.finish();
}

/** opts: { calm, lowPower, hourOf(): hours, gameHours(): hours, onFrame, onTarget(id|null, sx, sy), onPlace(id), onSay(text), facilities: Set, scanned(id): bool }. */
export function createWorld3D(canvas, opts) {
  const sc = createScene(canvas, { antialias: !opts.lowPower }); const gl = sc.gl; const start = performance.now();
  const terrain = sc.upload(buildTerrain()), water = sc.upload(buildWater()), plants = sc.upload(M.merged(vegetation()));
  const marks = PLACES.map((p) => ({ id: p.id, rec: sc.upload(M.buildLandmark(p.id, opts.facilities ?? new Set())), x: p.x, z: p.z, y: Math.max(heightAt(p.x, p.z), 0.2) }));
  const kinds = {}; const spots = specimenSpots();
  const specs = SPECIMENS.map((s) => { const sp = spots[s.id]; kinds[s.kind] ??= sc.upload(M.buildSpecimen(s.kind)); return { id: s.id, kind: s.kind, rec: kinds[s.kind], x: sp.x, y: sp.y, z: sp.z, seed: (s.id.length * 7.3) % 6.28, aqua: sp.y < -0.3, sky: sp.y > 40, when: s.when }; });
  const avatarRec = sc.upload(M.avatar()), vehicleRec = { kayak: sc.upload(M.VEHICLE.kayak()), rover: sc.upload(M.VEHICLE.rover()), glider: sc.upload(M.VEHICLE.glider()) };
  const shadowRec = sc.upload(M.ring(1.3, [10, 30, 30], 90)); const glowOn = sc.upload(M.ring(2.6, [60, 240, 215], 190)), glowOff = sc.upload(M.ring(2.0, [120, 150, 150], 80));
  const rainMb = () => new MeshBuilder(); let rainRec = sc.upload({ pos: new Float32Array(18), nor: new Int8Array(24), col: new Uint8Array(24), count: 0 }, true);
  const S = { mode: "overview", yaw: 0.45, pitch: 0.78, dist: 780, tx: 400, tz: 420, cyaw: 0, av: { x: 400, z: 575, yaw: 0, y: 0, step: 0 }, vehicle: "walk", keys: new Set(), joy: { x: 0, y: 0 }, goal: null, target: null, hourOverride: null, w: 1, h: 1, drag: null, lastMsg: 0, fly: null };
  let raf = 0, last = performance.now(), dead = false, lastDraw = 0, vp = identity(), camPos = [0, 0, 0], light = lightAt(12);
  const calm = () => opts.calm?.() ?? false;
  const resize = () => { const r = canvas.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, opts.lowPower ? 1 : 1.5); const w = Math.max(2, Math.round(r.width * dpr)), h = Math.max(2, Math.round(r.height * dpr)); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } S.w = canvas.width; S.h = canvas.height; if (!S.homed) { S.homed = true; home(); } };
  const home = () => { const asp = S.w / S.h; Object.assign(S, { yaw: 0.45, pitch: 0.82, dist: Math.min(1400, 800 * Math.max(1, 1.5 / asp)), tx: 400, tz: 455 }); };
  const camera = () => {
    const aspect = S.w / S.h; let eye, tgt, fov;
    if (S.mode === "overview") { const cp = Math.cos(S.pitch); eye = [S.tx + Math.sin(S.yaw) * cp * S.dist, Math.sin(S.pitch) * S.dist, S.tz + Math.cos(S.yaw) * cp * S.dist]; tgt = [S.tx, 0, S.tz]; fov = (42 * Math.PI) / 180; }
    else { const gy = S.av.y + 1.7, d = S.vehicle === "glider" ? 17 : 10, p = 0.38, cp = Math.cos(p); eye = [S.av.x + Math.sin(S.cyaw) * cp * d, gy + Math.sin(p) * d, S.av.z + Math.cos(S.cyaw) * cp * d]; eye[1] = Math.max(eye[1], heightAt(eye[0], eye[2]) + 1.6, 0.8); tgt = [S.av.x, gy, S.av.z]; fov = (62 * Math.PI) / 180; }
    camPos = eye; return multiply(perspective(fov, aspect, S.mode === "overview" ? 8 : 0.6, 5200), lookAt(eye, tgt));
  };
  const groundY = (x, z) => { const h = heightAt(x, z); return S.vehicle === "glider" ? Math.max(h, 0) + 14 : S.vehicle === "kayak" ? 0 : Math.max(h, 0); };
  const say = (t, every = 2500) => { const n = performance.now(); if (n - S.lastMsg > every) { S.lastMsg = n; opts.onSay?.(t); } };
  function step(dt, t) {
    const v = vehicleById(S.vehicle);
    if (S.fly) { S.fly.t += dt / S.fly.d; const e = S.fly.t >= 1 ? 1 : S.fly.t * S.fly.t * (3 - 2 * S.fly.t); S.tx = S.fly.from.tx + (S.fly.to.tx - S.fly.from.tx) * e; S.tz = S.fly.from.tz + (S.fly.to.tz - S.fly.from.tz) * e; S.dist = S.fly.from.dist + (S.fly.to.dist - S.fly.from.dist) * e; if (S.fly.t >= 1) { const f = S.fly; S.fly = null; f.done?.(); } }
    if (S.mode === "overview") { const k = S.keys; if (k.has("arrowleft")) S.yaw -= dt * 1.2; if (k.has("arrowright")) S.yaw += dt * 1.2; if (k.has("arrowup")) S.pitch = clamp(S.pitch + dt * 0.8, 0.25, 1.4); if (k.has("arrowdown")) S.pitch = clamp(S.pitch - dt * 0.8, 0.25, 1.4); if (k.has("+") || k.has("=")) S.dist = clamp(S.dist * (1 - dt * 1.2), 120, 1500); if (k.has("-")) S.dist = clamp(S.dist * (1 + dt * 1.2), 120, 1500); return; }
    // roaming
    const k = S.keys; let ix = (k.has("d") || k.has("arrowright") ? 1 : 0) - (k.has("a") || k.has("arrowleft") ? 1 : 0) + S.joy.x, iy = (k.has("w") || k.has("arrowup") ? 1 : 0) - (k.has("s") || k.has("arrowdown") ? 1 : 0) - S.joy.y;
    if (k.has("q")) S.cyaw += dt * 1.6; if (k.has("e")) S.cyaw -= dt * 1.6; const len = Math.hypot(ix, iy); if (len > 1) { ix /= len; iy /= len; }
    if (len > 0.05) {
      const fx = -Math.sin(S.cyaw), fz = -Math.cos(S.cyaw), rx = Math.cos(S.cyaw), rz = -Math.sin(S.cyaw); const mx = fx * iy + rx * ix, mz = fz * iy + rz * ix, sp = v.ms * v.pace * Math.min(1, len) * dt; let nx = S.av.x + mx * sp, nz = S.av.z + mz * sp;
      const ok = (x, z) => canStand(v.kind, x, z);
      if (ok(nx, nz)) { S.av.x = nx; S.av.z = nz; } else if (ok(nx, S.av.z)) S.av.x = nx; else if (ok(S.av.x, nz)) S.av.z = nz; else say(v.kind === "kayak" ? "The kayak needs water. Pick the boots to walk." : v.kind === "glider" ? "You have reached the edge of the world." : heightAt(nx, nz) < -0.4 ? "The water is too deep for boots. Pick the kayak or glider." : "Too steep for this. Try another way round, or the glider.");
      const want = Math.atan2(mx, mz); let d = ((want - S.av.yaw + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; S.av.yaw += d * Math.min(1, dt * 10); S.av.step += sp;
    }
    S.av.y = groundY(S.av.x, S.av.z);
    // nearest scannable thing in front
    let best = null, bs = 1e9; const fwd = [Math.sin(S.av.yaw), Math.cos(S.av.yaw)];
    for (const s of specs) { const p = specPos(s, t), dx = p.x - S.av.x, dz = p.z - S.av.z, d = Math.hypot(dx, dz, (p.y - S.av.y) * 0.4); if (d > 38) continue; if (s.when === "night" && !isNight(opts.hourOf())) { continue; } const cos = (dx * fwd[0] + dz * fwd[1]) / (Math.hypot(dx, dz) || 1); if (cos < 0.45 && d > 6) continue; const score = d * (2 - cos); if (score < bs) { bs = score; best = { s, p, d }; } }
    S.target = best;
  }
  const specPos = (s, t) => { if (s.kind === "fish") return { x: s.x + Math.cos(t * 0.5 + s.seed) * 6, y: s.y, z: s.z + Math.sin(t * 0.5 + s.seed) * 6, yaw: -(t * 0.5 + s.seed) + Math.PI }; if (s.kind === "bird" || s.kind === "insect") return { x: s.x + Math.cos(t * 0.35 + s.seed) * 9, y: s.y + (s.kind === "bird" ? 7 + Math.sin(t) : 1.5 + Math.sin(t * 2)), z: s.z + Math.sin(t * 0.35 + s.seed) * 9, yaw: -(t * 0.35 + s.seed) + Math.PI }; if (s.kind === "crab" || s.kind === "lizard" || s.kind === "beetle" || s.kind === "frog") return { x: s.x + Math.sin(t * 0.6 + s.seed) * 2.5, y: Math.max(heightAt(s.x + Math.sin(t * 0.6 + s.seed) * 2.5, s.z), s.y), z: s.z, yaw: 0 }; if (s.sky) return { x: s.x, y: s.y + Math.sin(t * 0.2 + s.seed) * 1.2, z: s.z, yaw: 0 }; return { x: s.x, y: s.y, z: s.z, yaw: s.seed }; };
  const screenOf = (p, h = 0) => project(vp, [p.x, p.y + h, p.z], S.w, S.h);
  function draw(now) {
    const t = (now - start) / 1000, gh = opts.gameHours(), hour = S.hourOverride ?? ((gh % 24) + 24) % 24, W = weatherAt(gh); light = lightAt(hour, W.cloud);
    resize(); vp = camera(); const near = S.mode === "overview"; const fog = (1 - W.rain * 0.55) ;
    const opaque = [{ rec: terrain }, { rec: plants }, ...marks.map((m) => ({ rec: m.rec, model: placeAt(m.x, m.y, m.z) }))];
    for (const s of specs) { if (s.when === "night" && !isNight(hour) && !opts.alwaysShowNight) continue; const p = specPos(s, t), sc2 = s.kind === "moon" || s.kind === "planet" || s.kind === "cluster" ? 1 : s.kind === "cloud" ? 1 : near ? 2.4 : 1.15; opaque.push({ rec: s.rec, model: placeAt(p.x, p.y, p.z, p.yaw, sc2) }); }
    const blended = [{ rec: water, mode: 4, alpha: 1, model: identity() }];
    for (const s of specs) { if (s.when === "night" && !isNight(hour)) continue; if (s.sky) continue; const p = specPos(s, t), a = 0.55 + 0.45 * Math.sin(t * 2 + s.seed), on = opts.scanned?.(s.id); const gy = Math.max(s.y, heightAt(p.x, p.z), -0.5) + 0.05; blended.push({ rec: on ? glowOff : glowOn, mode: 1, alpha: on ? 0.35 : calm() ? 0.8 : a, model: placeAt(p.x, gy + 0.04, p.z, 0, near ? 2.2 : 1) }); }
    if (S.mode === "roam") {
      const v = vehicleById(S.vehicle), bob = calm() ? 0 : Math.sin(S.av.step * 1.1) * 0.06; const m = placeAt(S.av.x, S.av.y + bob + (S.vehicle === "kayak" ? 0.2 : 0), S.av.z, S.av.yaw);
      if (S.vehicle === "walk") opaque.push({ rec: avatarRec, model: m }); else { opaque.push({ rec: vehicleRec[S.vehicle], model: placeAt(S.av.x, S.av.y + (S.vehicle === "glider" ? 0.5 : 0.1), S.av.z, S.av.yaw - (S.vehicle === "glider" ? Math.PI / 2 : 0) + Math.PI / 2 * (S.vehicle === "glider" ? 0 : 0)) }, { rec: avatarRec, model: placeAt(S.av.x, S.av.y + (S.vehicle === "glider" ? 0.7 : S.vehicle === "kayak" ? 0.35 : 0.85), S.av.z, S.av.yaw, 0.8) }); }
      blended.push({ rec: shadowRec, mode: 1, alpha: 1, model: placeAt(S.av.x, Math.max(heightAt(S.av.x, S.av.z), 0) + 0.06, S.av.z, 0, S.vehicle === "glider" ? 1.6 : 1) }); void v;
    }
    if (W.rain > 0.05 && !calm()) { const mb = rainMb(), n = Math.round(110 * W.rain), r = near ? 300 : 40; for (let i = 0; i < n; i++) { const fx = ((i * 37.7) % 1), fz = ((i * 91.3) % 1), x = camPos[0] + (fx - 0.5) * r * 2, z = camPos[2] + (fz - 0.5) * r * 2, y = ((camPos[1] + 60) - ((t * 60 + i * 13) % 90)) ; mb.quad2([x, y, z], [x + 0.1, y, z], [x + 0.1, y - 3, z], [x, y - 3, z], [200, 225, 240, 120]); } sc.updateDynamic(rainRec, mb.finish()); blended.push({ rec: rainRec, mode: 3, alpha: 0.55 * W.rain }); }
    sc.frame({ vp, cam: camPos, light: { ...light, lamps: Math.max(light.lamps, light.lamps) }, time: calm() ? 0 : t, width: S.w, height: S.h, fogNear: near ? 700 : 90 * fog, fogFar: near ? 3000 : 900 * fog, opaque, blended });
    // report to the page
    const sunV = project(vp, [camPos[0] + light.sunDir[0] * 3000, camPos[1] + light.sunDir[1] * 3000, camPos[2] + light.sunDir[2] * 3000], S.w, S.h), moonV = project(vp, [camPos[0] + light.moonDir[0] * 3000, camPos[1] + light.moonDir[1] * 3000, camPos[2] + light.moonDir[2] * 3000], S.w, S.h);
    opts.onFrame?.({ hour, weather: W, light, sky: { top: toCss(light.top), hor: toCss(light.hor), stars: light.stars, sun: { x: sunV.x / S.w, y: sunV.y / S.h, v: light.sunUp && sunV.visible }, moon: { x: moonV.x / S.w, y: moonV.y / S.h, v: !light.sunUp && moonV.visible } }, labels: marks.map((m) => { const p = project(vp, [m.x, m.y + 24, m.z], S.w, S.h), d = Math.hypot(camPos[0] - m.x, camPos[2] - m.z); return { id: m.id, x: p.x / S.w, y: p.y / S.h, v: p.visible && p.depth < 1 && (S.mode === "overview" || d < 170), d }; }), target: S.target ? { id: S.target.s.id, d: S.target.d, ...(() => { const p = screenOf(S.target.p, 1); return { x: p.x / S.w, y: p.y / S.h, v: p.visible }; })() } : null, av: { x: S.av.x, z: S.av.z } });
  }
  function loop(now) {
    if (dead) return; raf = requestAnimationFrame(loop); const budget = opts.lowPower ? 1000 / 30 : 1000 / 60; if (now - lastDraw < budget - 2) return; const dt = Math.min(0.08, (now - last) / 1000); last = now; lastDraw = now;
    step(dt, (now - start) / 1000); draw(now);
  }
  // pointer and keyboard
  const pts = new Map(); let pinch = 0;
  const down = (e) => { canvas.setPointerCapture?.(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, moved: 0 }); if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); } };
  const move = (e) => { const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; p.moved += Math.abs(dx) + Math.abs(dy);
    if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch && S.mode === "overview") S.dist = clamp(S.dist * (pinch / d), 120, 1500); pinch = d; return; }
    if (S.mode === "overview") { S.yaw -= dx * 0.006; S.pitch = clamp(S.pitch + dy * 0.004, 0.25, 1.4); } else S.cyaw -= dx * 0.006; };
  const up = (e) => { const p = pts.get(e.pointerId); pts.delete(e.pointerId); if (p && p.moved < 8 && S.mode === "overview" && pts.size === 0) pick(e); pinch = 0; };
  const pick = (e) => { const r = canvas.getBoundingClientRect(), inv = invert(vp); if (!inv) return; const ray = screenRay(inv, ((e.clientX - r.left) / r.width) * S.w, ((e.clientY - r.top) / r.height) * S.h, S.w, S.h); let hit = null; for (let d = 20; d < 4500; d += 12) { const x = ray.o[0] + ray.d[0] * d, y = ray.o[1] + ray.d[1] * d, z = ray.o[2] + ray.d[2] * d; if (y < Math.max(heightAt(x, z), 0)) { hit = { x, z }; break; } } if (!hit) return; let b = null, bd = 60; for (const p of PLACES) { const d = Math.hypot(p.x - hit.x, p.z - hit.z); if (d < bd) { bd = d; b = p; } } if (b) opts.onPlace?.(b.id); };
  const wheel = (e) => { if (S.mode !== "overview") return; e.preventDefault(); S.dist = clamp(S.dist * (e.deltaY > 0 ? 1.12 : 0.89), 120, 1500); };
  canvas.addEventListener("pointerdown", down); canvas.addEventListener("pointermove", move); canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up); canvas.addEventListener("wheel", wheel, { passive: false });
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); sc.onLost(); }); canvas.addEventListener("webglcontextrestored", () => sc.restore());
  const kd = (e) => { if (e.target.closest?.("input, textarea, select")) return; const k = e.key.toLowerCase(); if (["w", "a", "s", "d", "q", "e", "arrowup", "arrowdown", "arrowleft", "arrowright", "+", "=", "-"].includes(k) && !(e.target.closest?.("button, a, [role=radio]") && k.startsWith("arrow") && e.target.closest?.("[role=radiogroup]"))) { S.keys.add(k); if (k.startsWith("arrow") || k === " ") e.preventDefault(); } };
  const ku = (e) => S.keys.delete(e.key.toLowerCase()); const blur = () => S.keys.clear();
  document.addEventListener("keydown", kd); document.addEventListener("keyup", ku); window.addEventListener("blur", blur);
  raf = requestAnimationFrame(loop);
  const api = {
    get mode() { return S.mode; }, get state() { return S; }, get lost() { return sc.lost; }, get drawCalls() { return sc.drawCalls; },
    setMode(m) { S.mode = m; if (m === "roam") { S.av.y = groundY(S.av.x, S.av.z); S.cyaw = S.av.yaw; } S.keys.clear(); },
    setVehicle(id) { S.vehicle = id; S.av.y = groundY(S.av.x, S.av.z); if (id === "kayak" && !canStand("kayak", S.av.x, S.av.z)) { for (let r = 6; r < 500; r += 6) for (let a = 0; a < 6.28; a += 0.5) { const x = S.av.x + Math.cos(a) * r, z = S.av.z + Math.sin(a) * r; if (canStand("kayak", x, z)) { S.av.x = x; S.av.z = z; return; } } } if (id !== "kayak" && id !== "glider" && !canStand(vehicleById(id).kind, S.av.x, S.av.z)) { for (let r = 6; r < 500; r += 6) for (let a = 0; a < 6.28; a += 0.5) { const x = S.av.x + Math.cos(a) * r, z = S.av.z + Math.sin(a) * r; if (canStand(vehicleById(id).kind, x, z)) { S.av.x = x; S.av.z = z; return; } } } },
    place(x, z, yaw = 0) { S.av.x = x; S.av.z = z; S.av.yaw = yaw; S.av.y = groundY(x, z); S.cyaw = yaw; },
    flyTo(x, z, ms, done) { if (calm() || ms <= 0) { S.tx = x; S.tz = z; done?.(); return; } S.fly = { t: 0, d: ms / 1000, from: { tx: S.tx, tz: S.tz, dist: S.dist }, to: { tx: x, tz: z, dist: Math.min(S.dist, 380) }, done }; },
    overviewHome() { home(); },
    setJoy(x, y) { S.joy.x = x; S.joy.y = y; }, key(k, on) { on ? S.keys.add(k) : S.keys.delete(k); }, rotate(d) { if (S.mode === "overview") S.yaw += d; else S.cyaw += d; }, zoom(f) { S.dist = clamp(S.dist * f, 120, 1500); },
    setHourOverride(h) { S.hourOverride = h; }, target() { return S.target; }, resize,
    snapshot() { return canvas.toDataURL("image/png"); },
    destroy() { dead = true; cancelAnimationFrame(raf); canvas.removeEventListener("pointerdown", down); canvas.removeEventListener("pointermove", move); canvas.removeEventListener("pointerup", up); canvas.removeEventListener("pointercancel", up); canvas.removeEventListener("wheel", wheel); document.removeEventListener("keydown", kd); document.removeEventListener("keyup", ku); window.removeEventListener("blur", blur); sc.dispose(); },
  };
  void VEHICLES; return api;
}
