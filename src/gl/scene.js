// The small hand-made WebGL renderer: one shader program, merged static buffers, a few movable models, blob shadows, particles and a moving sea.
// WebGL 1 only (works on the widest range of phones). No libraries. Everything it creates is kept in lists so dispose() frees all of it.
// The sky is a CSS gradient behind a transparent canvas, so the canvas only draws the island, the sea and the things on them. Modes: 0 solid (lit, glows at night), 1 soft blobs, 2 opaque water, 3 plain blended, 4 translucent water.
import { identity } from "./math.js";

const VS = `precision mediump float;
attribute vec3 aPos; attribute vec4 aNor; attribute vec4 aCol;
uniform mat4 uVP; uniform mat4 uModel; uniform float uTime; uniform float uMode; uniform float uAlpha; uniform float uLamps; uniform float uFogNear; uniform float uFogFar;
uniform vec3 uSunDir; uniform vec3 uSunCol; uniform vec3 uAmb; uniform vec3 uGnd; uniform vec3 uFogCol; uniform vec3 uCam;
varying vec4 vCol;
void main() {
  vec4 wp = uModel * vec4(aPos, 1.0); float fx = aNor.w;
  wp.x += sin(uTime * 1.8 + wp.z * 0.6 + wp.x * 0.4) * 0.22 * fx; wp.z += cos(uTime * 1.5 + wp.x * 0.5) * 0.12 * fx;
  vec3 n = normalize((uModel * vec4(aNor.xyz, 0.0)).xyz); float wave = 0.0;
  if (uMode > 1.5 && (uMode < 2.5 || uMode > 3.5)) { wave = sin(wp.x * 0.33 + uTime) * 0.14 + sin(wp.z * 0.47 - uTime * 1.3) * 0.11 + sin((wp.x + wp.z) * 0.2 + uTime * 0.6) * 0.08; wp.y += wave; }
  float fog = clamp((distance(wp.xyz, uCam) - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0); vec4 c = aCol;
  if (uMode < 0.5) { float d = max(dot(n, uSunDir), 0.0); vec3 hemi = mix(uGnd, uAmb, n.y * 0.5 + 0.5); vec3 lit = c.rgb * (hemi + uSunCol * d * 0.5); lit = mix(lit, min(c.rgb * 1.5 + 0.12, 1.0), c.a * uLamps); vCol = vec4(mix(lit, uFogCol, fog), 1.0); }
  else if (uMode < 1.5) { vCol = vec4(c.rgb, c.a * uAlpha * (1.0 - fog)); }
  else if (uMode < 2.5) { vec3 base = c.rgb * (uAmb * 0.8 + uSunCol * 0.5 * (0.7 + clamp(wave * 2.5, -0.3, 0.5))); vCol = vec4(mix(base, uFogCol, fog), 1.0); }
  else if (uMode < 3.5) { vCol = vec4(mix(c.rgb, uFogCol, fog * 0.5), c.a * uAlpha); }
  else { vec3 base = c.rgb * (uAmb * 0.85 + uSunCol * 0.45 * (0.75 + clamp(wave * 2.0, -0.3, 0.5))); vCol = vec4(mix(base, uFogCol, fog), c.a * uAlpha * (1.0 - fog * 0.6)); }
  gl_Position = uVP * wp;
}`;
const FS = "precision mediump float; varying vec4 vCol; void main() { gl_FragColor = vCol; }";

export function createScene(canvas, { antialias = true } = {}) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias, depth: true, premultipliedAlpha: true, preserveDrawingBuffer: false }) ?? canvas.getContext("experimental-webgl");
  if (!gl) throw new Error("WebGL is not available");
  const loseExt = gl.getExtension("WEBGL_lose_context"); let prog = null, U = {}, A = {}; const bufs = new Set(); const sources = []; let lost = false;
  const compile = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { const m = gl.getShaderInfoLog(s); gl.deleteShader(s); throw new Error("shader: " + m); } return s; };
  function init() {
    const vs = compile(gl.VERTEX_SHADER, VS), fs = compile(gl.FRAGMENT_SHADER, FS); prog = gl.createProgram(); gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error("link: " + gl.getProgramInfoLog(prog)); gl.deleteShader(vs); gl.deleteShader(fs); gl.useProgram(prog);
    for (const n of ["uVP", "uModel", "uTime", "uMode", "uAlpha", "uLamps", "uFogNear", "uFogFar", "uSunDir", "uSunCol", "uAmb", "uGnd", "uFogCol", "uCam"]) U[n] = gl.getUniformLocation(prog, n);
    for (const n of ["aPos", "aNor", "aCol"]) { A[n] = gl.getAttribLocation(prog, n); gl.enableVertexAttribArray(A[n]); }
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
  }
  const make = (data, dynamic = false) => {
    const mk = (arr, target = gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(target, b); gl.bufferData(target, arr, dynamic ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); bufs.add(b); return b; };
    return { pos: mk(data.pos), nor: mk(data.nor), col: mk(data.col), count: data.count, dynamic };
  };
  /** Keep the CPU copy (`data`) so the buffers can be rebuilt if the browser takes the GL context away. */
  function upload(data, dynamic = false) { const rec = { data, gl: make(data, dynamic), dynamic }; sources.push(rec); return rec; }
  function updateDynamic(rec, data) { rec.data = data; gl.bindBuffer(gl.ARRAY_BUFFER, rec.gl.pos); gl.bufferData(gl.ARRAY_BUFFER, data.pos, gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, rec.gl.nor); gl.bufferData(gl.ARRAY_BUFFER, data.nor, gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, rec.gl.col); gl.bufferData(gl.ARRAY_BUFFER, data.col, gl.DYNAMIC_DRAW); rec.gl.count = data.count; }
  function draw(rec, model, mode, alpha) {
    if (!rec.gl.count) return; gl.uniformMatrix4fv(U.uModel, false, model); gl.uniform1f(U.uMode, mode); gl.uniform1f(U.uAlpha, alpha);
    gl.bindBuffer(gl.ARRAY_BUFFER, rec.gl.pos); gl.vertexAttribPointer(A.aPos, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, rec.gl.nor); gl.vertexAttribPointer(A.aNor, 4, gl.BYTE, true, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, rec.gl.col); gl.vertexAttribPointer(A.aCol, 4, gl.UNSIGNED_BYTE, true, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, rec.gl.count);
  }
  const I = identity(); let drawCalls = 0;
  /** Draw one frame. `f`: { vp, cam, light, time, width, height, fogNear, fogFar, opaque: [{ rec, model, mode }], blended: [{ rec, model, mode, alpha }] } */
  function frame(f) {
    if (lost) return; gl.viewport(0, 0, f.width, f.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(prog);
    gl.uniformMatrix4fv(U.uVP, false, f.vp); gl.uniform1f(U.uTime, f.time); gl.uniform3fv(U.uCam, f.cam); const L = f.light;
    gl.uniform3fv(U.uSunDir, L.sunDir); gl.uniform3fv(U.uSunCol, L.sun); gl.uniform3fv(U.uAmb, L.amb); gl.uniform3fv(U.uGnd, L.gnd); gl.uniform3fv(U.uFogCol, L.fog); gl.uniform1f(U.uLamps, L.lamps); gl.uniform1f(U.uFogNear, f.fogNear); gl.uniform1f(U.uFogFar, f.fogFar);
    drawCalls = 0; gl.disable(gl.BLEND); gl.depthMask(true); for (const o of f.opaque) { draw(o.rec, o.model ?? I, o.mode ?? 0, 1); drawCalls++; }
    gl.enable(gl.BLEND); gl.depthMask(false); for (const o of f.blended) { draw(o.rec, o.model ?? I, o.mode ?? 1, o.alpha ?? 1); drawCalls++; } gl.depthMask(true);
  }
  function readPixels(x, y, w = 1, h = 1) { const px = new Uint8Array(w * h * 4); gl.readPixels(x, y, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px); return px; }
  function onLost() { lost = true; bufs.clear(); }
  function restore() { lost = false; prog = null; U = {}; A = {}; init(); for (const rec of sources) rec.gl = make(rec.data, rec.dynamic); }
  function dispose() { for (const b of bufs) gl.deleteBuffer(b); bufs.clear(); sources.length = 0; if (prog) gl.deleteProgram(prog); prog = null; try { loseExt?.loseContext(); } catch { /* nothing to lose */ } }
  init();
  return { gl, loseExt, upload, updateDynamic, frame, readPixels, restore, onLost, dispose, get drawCalls() { return drawCalls; }, get lost() { return lost; } };
}
