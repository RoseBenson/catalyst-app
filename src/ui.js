// The small toolkit every screen uses: h() builds elements (text only, never HTML strings), icon() draws the icon set, rich() turns science markup
// (subscripts, superscripts, the ohm sign, arrows) into real elements, and graph() draws the oscilloscope-style charts. Nothing here touches the network.
const SVGNS = "http://www.w3.org/2000/svg";
/** h("div", { class: "x", onclick }, child, "text", [more]) -> element. Strings become text nodes, never markup. null/false/undefined attributes and children are skipped. */
export function h(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs ?? {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k.startsWith("on") && typeof v === "function") e.addEventListener(k.slice(2), v);
    else if (k === "class") e.className = v; else if (v === true) e.setAttribute(k, ""); else e.setAttribute(k, String(v));
  }
  add(e, kids); return e;
}
function add(e, kids) { for (const k of kids) { if (k === null || k === undefined || k === false) continue; if (Array.isArray(k)) add(e, k); else e.append(k instanceof Node ? k : document.createTextNode(String(k))); } }
export const sv = (tag, attrs = {}, ...kids) => { const e = document.createElementNS(SVGNS, tag); for (const [k, v] of Object.entries(attrs)) if (v !== null && v !== undefined && v !== false) e.setAttribute(k, String(v)); for (const c of kids) if (c !== null && c !== undefined && c !== false) e.append(c instanceof Node ? c : document.createTextNode(String(c))); return e; };
export const put = (root, ...kids) => { root.replaceChildren(); add(root, kids); return root; };

// ---- icons: 24 x 24, drawn with strokes so they follow the text colour ---------------------------------------------------------------------
const I = {
  sun: "M12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9zM12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8",
  moon: "M20 14.5A8 8 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z", check: "M4 12.5l5 5L20 6.5", x: "M5 5l14 14M19 5L5 19", plus: "M12 5v14M5 12h14", minus: "M5 12h14",
  home: "M3.5 11L12 4l8.5 7M6 9.5V20h12V9.5M10 20v-5.5h4V20", map: "M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14", user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20.5c.8-3.7 3.8-5.5 7.5-5.5s6.7 1.8 7.5 5.5",
  compass: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM15.5 8.5l-2 5-5 2 2-5z", scan: "M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16M12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z",
  flask: "M9.5 3.5h5M10.5 3.5v5.2L5 18.5a1.8 1.8 0 0 0 1.6 2.5h10.800A1.800 1.800 0 0 0 19 18.500L13.500 8.700V3.500M7.500 15h9", leaf: "M5 19C5 10 10 5 20 4c0 10-4 15-12 15M5 19l7-7",
  book: "M4 5.5c3-1 5.5-.6 8 1 2.5-1.6 5-2 8-1V19c-3-1-5.5-.6-8 1-2.5-1.6-5-2-8-1zM12 6.5V20", chart: "M4 20V4M4 20h16M7 15l4-5 3 3 5-7", cog: "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1",
  print: "M7 9V3.5h10V9M7 17H4.5V9h15v8H17M7 14h10v6.5H7z", download: "M12 4v11M7.5 10.5L12 15l4.5-4.5M5 20h14", upload: "M12 16V5M7.5 9.5L12 5l4.5 4.5M5 20h14", back: "M10 5l-7 7 7 7M3 12h18", arrow: "M5 12h14M13 6l6 6-6 6",
  lock: "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3", star: "M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9 6.8 19.7l1-5.9L3.5 9.7l5.9-.8z", grid: "M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM13.5 13.5H20V20h-6.5z",
  repeat: "M4 11V9a3 3 0 0 1 3-3h11M15 3l3 3-3 3M20 13v2a3 3 0 0 1-3 3H6M9 21l-3-3 3-3", shield: "M12 3l8 3v6c0 4.500-3.200 7.800-8 9.500C7.200 19.800 4 16.500 4 12V6z", help: "M9 9a3 3 0 1 1 4.500 2.600c-1 .6-1.500 1.100-1.500 2.400M12 17.500h.01M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z",
  pin: "M12 21s7-6.200 7-11.500A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21zM12 7.500a2.200 2.200 0 1 0 0 4.400 2.200 2.200 0 0 0 0-4.400z", people: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 19c.5-3 3-4.500 6-4.500s5.500 1.500 6 4.500M17 11a2.500 2.500 0 1 0 0-5M17.500 14.600c2 .3 3.200 1.600 3.500 4.400",
  clip: "M9 4h6v3H9zM6.500 5.500H5v15h14v-15h-1.500M8.500 12h7M8.500 16h5", trash: "M5 7h14M9 7V4.500h6V7M7 7l1 13h8l1-13", edit: "M4 20l1-4.500L16.500 4a2 2 0 0 1 3 3L8 18.500z", eye: "M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12zM12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z",
  expand: "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5", wheel: "M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8", play: "M7 4.500l12 7.500-12 7.500z", pause: "M7 5h3.500v14H7zM13.500 5H17v14h-3.500z",
  boot: "M6 4h6v7l6 3v4.500H5.500V15zM6 15h6", kayak: "M2.500 14.500c4 3 15 3 19 0-4-2.500-15-2.500-19 0zM9 12.500l6-3M13 7.500l4 4", glider: "M2 13l10-3 10 3-10 1.500zM12 10V6M12 14.500V19", rover: "M4 15.500h16v-4l-3-3H8l-3 3zM7.500 18.500a2 2 0 1 0 0-.01M16.500 18.500a2 2 0 1 0 0-.01",
  thermo: "M10 14.500V5a2 2 0 0 1 4 0v9.500a4 4 0 1 1-4 0zM12 9v7", lens: "M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13zM15.500 15.500L20.500 20.500", gauge: "M4 17a8 8 0 1 1 16 0M12 17l4-6M6 17h1.500M16.500 17H18", bolt: "M13 2.500L5 13.500h6l-1 8 8-11h-6z",
  cloud: "M7 18h10a4 4 0 0 0 .5-8A6 6 0 0 0 6 11a3.500 3.500 0 0 0 1 7z", drop: "M12 3.500c3.500 4.500 6 7.500 6 11a6 6 0 0 1-12 0c0-3.500 2.500-6.500 6-11z", atom: "M12 12.500a.5.5 0 1 0 0-.01M12 4c4 0 7 3.600 7 8s-3 8-7 8-7-3.600-7-8 3-8 7-8zM3.500 8c3-2 8 .5 11 5s3.500 8 .5 8", wind: "M3 9h11a2.500 2.500 0 1 0-2.500-2.500M3 14h15a2.500 2.500 0 1 1-2.500 2.500M3 19h7",
  telescope: "M4 12l12-5 2 4.500-12 5zM11 15l-3 5.500M12 14.500l3 6M18 8.500l3-1.500", journal: "M6 3.500h12v17H6zM9 8h6M9 12h6M9 16h3", tower: "M8 21l3-16h2l3 16M9.200 15h5.600M10 10h4", test: "M9 3.500h6M10 3.500v13a2 2 0 0 0 4 0v-13M10 9h4",
  camera: "M4 8h3.500l1.500-2.500h6L16.500 8H20v11H4zM12 10.500a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
};
/** icon("sun") -> an svg element, hidden from screen readers (put a label on the button). */
export function icon(name, size) {
  const s = sv("svg", { viewBox: "0 0 24 24", class: "ico", "aria-hidden": "true", focusable: "false", width: size, height: size }); s.append(sv("path", { d: I[name] ?? I.help, fill: "none", stroke: "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })); return s;
}
export const hasIcon = (n) => n in I;

// ---- science markup ---------------------------------------------------------------------------------------------------------------------------
// H~2~O subscript, m/s^2^ superscript, {ohm} {->} {approx} {le} {ge} drawn glyphs (the bundled fonts do not contain them).
const TOKEN = /~([^~\s]{1,6})~|\^([^^\s]{1,6})\^|\{(ohm|->|approx|le|ge)\}/g;
const GLYPH = {
  ohm: { d: "M4 19h4.500c-3-1.500-4.500-3.800-4.500-6.500a7 7 0 0 1 14 0c0 2.700-1.500 5-4.500 6.500H20", w: 24, say: "ohms" }, "->": { d: "M3 12h15M12 6l6 6-6 6", w: 22, say: "to" },
  approx: { d: "M4 9c2-2 4-2 6 0s4 2 6 0M4 15c2-2 4-2 6 0s4 2 6 0", w: 20, say: "is about" }, le: { d: "M16 5L5 10.500l11 5.500M5 20h11", w: 20, say: "is less than or equal to" }, ge: { d: "M5 5l11 5.500L5 16M5 20h11", w: 20, say: "is greater than or equal to" },
};
const glyph = (k) => { const g = GLYPH[k]; const s = sv("svg", { viewBox: `0 0 ${g.w} 24`, class: "gl gl-" + k, "aria-hidden": "true", focusable: "false" }); s.append(sv("path", { d: g.d, fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })); return s; };
/** Text with science markup -> a DocumentFragment of text, sub/superscripts and glyphs. */
export function rich(text) {
  const out = document.createDocumentFragment(); const s = String(text ?? ""); let last = 0; TOKEN.lastIndex = 0; let m;
  while ((m = TOKEN.exec(s))) {
    if (m.index > last) out.append(s.slice(last, m.index));
    if (m[1] !== undefined) out.append(h("sub", {}, m[1])); else if (m[2] !== undefined) out.append(h("sup", {}, m[2]));
    else out.append(h("span", { class: "gw" }, glyph(m[3]), h("span", { class: "sr" }, ` ${GLYPH[m[3]].say} `)));
    last = m.index + m[0].length;
  }
  if (last < s.length) out.append(s.slice(last)); return out;
}
/** The same text as plain words (for the review sheet, spoken text and page titles). */
export const plain = (t) => String(t ?? "").replace(/~([^~\s]{1,6})~/g, "$1").replace(/\^([^^\s]{1,6})\^/g, "^$1").replace(/\{(ohm|->|approx|le|ge)\}/g, (_, k) => ` ${GLYPH[k].say} `).replace(/\s+/g, " ").trim();
/** A line of text with markup as an element: p(class, text). */
export const rp = (cls, t, tag = "p") => h(tag, { class: cls }, rich(t));

// ---- numbers ------------------------------------------------------------------------------------------------------------------------------------
/** A number as text with a real minus sign and at most `dp` decimals (trailing zeros kept when keep is true). */
export function fmt(n, dp = 2, keep = false) {
  if (!Number.isFinite(n)) return "n/a"; let s = n.toFixed(dp); if (!keep && s.includes(".")) s = s.replace(/0+$/, "").replace(/\.$/, ""); if (s === "-0") s = "0"; return s.replace("-", "\u2212");
}
/** Read a typed answer: allows a comma decimal, a real minus sign and trailing units. Returns a number or NaN. */
export function parseNum(s) { const t = String(s ?? "").trim().replace(/\u2212/g, "-").replace(/,/g, ".").match(/^-?\d*\.?\d+/); return t ? Number(t[0]) : NaN; }

// ---- graphs: oscilloscope / field-notebook charts -----------------------------------------------------------------------------------------------
const niceStep = (span, n) => { const raw = span / n, p = 10 ** Math.floor(Math.log10(raw || 1)), f = raw / p; return (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * p; };
/**
 * graph({ x: { label, unit, min, max }, y: {...}, lines: [{ name, pts: [[x, y]], cls }], dots: [{ x, y, cls }], cursor: { x, y }, label })
 * Returns an svg. Axis ranges default to the data. The same drawing is used in every theme because it only uses CSS variables.
 */
export function graph({ x = {}, y = {}, lines = [], dots = [], cursor = null, label = "Graph", w = 420, hgt = 260 }) {
  const all = [...lines.flatMap((l) => l.pts), ...dots.map((d) => [d.x, d.y]), ...(cursor ? [[cursor.x, cursor.y]] : [])];
  let x0 = x.min ?? Math.min(...all.map((p) => p[0]), 0), x1 = x.max ?? Math.max(...all.map((p) => p[0]), 1), y0 = y.min ?? Math.min(...all.map((p) => p[1]), 0), y1 = y.max ?? Math.max(...all.map((p) => p[1]), 1);
  if (!(x1 > x0)) x1 = x0 + 1; if (!(y1 > y0)) y1 = y0 + 1; const sy = niceStep(y1 - y0, 4), sx = niceStep(x1 - x0, 5); if (y.max === undefined) y1 = Math.ceil(y1 / sy) * sy; if (y.min === undefined && y0 < 0) y0 = Math.floor(y0 / sy) * sy;
  const L = 50, R = 12, T = 12, B = 40, pw = w - L - R, ph = hgt - T - B; const X = (v) => L + ((v - x0) / (x1 - x0)) * pw, Y = (v) => T + ph - ((v - y0) / (y1 - y0)) * ph;
  const svg = sv("svg", { viewBox: `0 0 ${w} ${hgt}`, class: "graph", role: "img", "aria-label": label, focusable: "false" }); const g = (cls, ...k) => sv("g", { class: cls }, ...k);
  const grid = g("g-grid"), ticks = g("g-ticks");
  for (let v = Math.ceil(y0 / sy) * sy; v <= y1 + 1e-9; v += sy) { grid.append(sv("line", { x1: L, x2: L + pw, y1: Y(v), y2: Y(v) })); ticks.append(sv("text", { x: L - 6, y: Y(v) + 4, "text-anchor": "end" }, fmt(v, 2))); }
  for (let v = Math.ceil(x0 / sx) * sx; v <= x1 + 1e-9; v += sx) { grid.append(sv("line", { x1: X(v), x2: X(v), y1: T, y2: T + ph })); ticks.append(sv("text", { x: X(v), y: T + ph + 16, "text-anchor": "middle" }, fmt(v, 2))); }
  svg.append(sv("rect", { class: "g-bg", x: L, y: T, width: pw, height: ph, rx: 6 }), grid, sv("path", { class: "g-axis", d: `M${L} ${T}V${T + ph}H${L + pw}` }), ticks,
    sv("text", { class: "g-label", x: L + pw / 2, y: hgt - 6, "text-anchor": "middle" }, `${x.label ?? ""}${x.unit ? " (" + x.unit + ")" : ""}`),
    sv("text", { class: "g-label", transform: `translate(12 ${T + ph / 2}) rotate(-90)`, "text-anchor": "middle" }, `${y.label ?? ""}${y.unit ? " (" + y.unit + ")" : ""}`));
  lines.forEach((l, i) => { if (l.pts.length > 1) svg.append(sv("polyline", { class: `g-line s${i % 3} ${l.cls ?? ""}`, points: l.pts.map((p) => `${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join(" ") })); });
  for (const d of dots) svg.append(sv("circle", { class: "g-dot " + (d.cls ?? ""), cx: X(d.x), cy: Y(d.y), r: 5 }));
  if (cursor) svg.append(sv("line", { class: "g-cur", x1: X(cursor.x), x2: X(cursor.x), y1: T, y2: T + ph }), sv("circle", { class: "g-now", cx: X(cursor.x), cy: Y(cursor.y), r: 6.500 }));
  return svg;
}
/** A real table: head is an array of labels, rows an array of arrays. */
export const table = (head, rows, cls = "tbl", caption) => h("table", { class: cls }, caption ? h("caption", { class: "sr" }, caption) : null, h("thead", {}, h("tr", {}, head.map((c) => h("th", { scope: "col" }, rich(c))))), h("tbody", {}, rows.map((r) => h("tr", {}, r.map((c) => h("td", {}, c instanceof Node ? c : rich(c)))))));
/** Download text as a file (no network: a blob link). */
export function saveFile(name, text, type = "application/json") { const a = h("a", { href: URL.createObjectURL(new Blob([text], { type })), download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
