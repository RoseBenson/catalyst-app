import { num, opt, out, sweepPlot, S, R, C, L, P, T, clamp } from "./kit.js";
import { q, add, mul, div } from "../rational.js";
const val = (r) => r.n / r.d;

// ---- circuit: exact fractions, so Ohm's law results are exact ---------------------------------------------------------------------------------
/** Two resistors (whole ohms) on a battery (whole volts). Series: R = R1 + R2, one current. Parallel: R = R1 R2 / (R1 + R2), the battery voltage across each. Returns exact fractions. */
export function circuitOf(V, R1, R2, parallel) {
  const v = q(V), r1 = q(R1), r2 = q(R2); const rt = parallel ? div(mul(r1, r2), add(r1, r2)) : add(r1, r2); const it = div(v, rt);
  const i1 = parallel ? div(v, r1) : it, i2 = parallel ? div(v, r2) : it; return { rt, it, i1, i2, v1: mul(i1, r1), v2: mul(i2, r2), p: mul(v, it) };
}
export const circuit = {
  id: "circuit", name: "Circuit bench", strand: "energy", band: 2, tool: "multimeter", blurb: "Wire two resistors to a battery in series or in parallel and read the current.",
  question: "How do the battery, the resistors and the way they are wired decide the current?",
  vars: [num("V", "Battery voltage", "V", 3, 12, 3, 6), num("R1", "Resistor 1", "{ohm}", 1, 30, 1, 6), num("R2", "Resistor 2", "{ohm}", 1, 30, 1, 3), opt("par", "Wiring", [{ v: 0, l: "In series (one loop)" }, { v: 1, l: "In parallel (two branches)" }])],
  outputs: [out("rt", "Total resistance", "{ohm}", 2), out("it", "Current from the battery", "A", 2), out("v1", "Voltage across resistor 1", "V", 2), out("i1", "Current through resistor 1", "A", 2), out("p", "Power used", "W", 2)],
  calc(v) { const c = circuitOf(v.V, v.R1, v.R2, v.par === 1); return { out: { rt: val(c.rt), it: val(c.it), v1: val(c.v1), i1: val(c.i1), p: val(c.p) }, exact: c }; },
  plot(v, o) { return sweepPlot(this, v, o, "V", "it", "Current"); },
  anim: null,
  draw(v, o) {
    const s = S(320, 210), par = v.par === 1, glow = clamp(o.it / 3, 0.08, 1); s.append(R(20, 70, 24, 70, "dg-fix", 4), T(32, 160, `${v.V} V`, "dg-t"));
    if (!par) { s.append(P("M32 70V30H110M150 30H220M260 30H296V180H32V140", "dg-wire"), R(110, 20, 40, 20, "dg-res", 3), R(220, 20, 40, 20, "dg-res", 3), T(130, 56, `${v.R1} \u03A9`), T(240, 56, `${v.R2} \u03A9`)); }
    else { s.append(P("M32 70V30H80M80 30V80H110M150 80H250M80 30H250V180M80 120V150H110M150 150H250M32 180H250M32 140V180", "dg-wire"), R(110, 70, 40, 20, "dg-res", 3), R(110, 140, 40, 20, "dg-res", 3), T(130, 62, `${v.R1} \u03A9`), T(130, 134, `${v.R2} \u03A9`)); }
    s.append(C(280, 100, 16, "dg-bulb"), sv("circle", { cx: 280, cy: 100, r: 28, class: "dg-glow", opacity: glow.toFixed(2) }), T(280, 150, `${o.it.toFixed(2)} A`)); s.setAttribute("aria-label", `A ${v.V} volt battery with a ${v.R1} ohm and a ${v.R2} ohm resistor wired in ${par ? "parallel" : "series"}. The battery supplies ${o.it.toFixed(2)} amps.`); return s;
  },
  predict: { var: "V", q: "If you double the battery voltage (same resistors), the current will", opts: ["double", "halve", "stay the same"], correct: 0, why: "Ohm's law: current = voltage divided by resistance, so doubling the voltage doubles the current." },
  conclusions: [{ t: "More voltage gives more current through the same resistance.", ok: true, var: "V" }, { t: "A bigger resistor lets more current flow.", ok: false, var: "R1", why: "A bigger resistor lets less current flow: I = V / R." }, { t: "Two resistors in parallel have less total resistance than either on its own.", ok: true, var: "par" }],
  flaw: "A real meter has its own tiny resistance and real wires get warm, which changes the resistance. A simulation hides this: a real test would need repeated readings.",
  goals: { I2: { text: "Wire the circuit so that the battery supplies exactly 2 A.", test: (v, o) => Math.abs(o.it - 2) < 1e-9 }, parless: { text: "Find a parallel setting where the total resistance is less than 2 ohms.", test: (v, o) => v.par === 1 && o.rt < 2 } },
  misc: [{ id: "current-used", claim: "Current gets used up as it goes round a circuit.", truth: "In a series loop the same current flows everywhere; energy is transferred, not the current." }],
};

// ---- density and floating -----------------------------------------------------------------------------------------------------------------------
export const MATERIALS = [{ n: "Cork", d: 25 }, { n: "Pine wood", d: 50 }, { n: "Ice", d: 92 }, { n: "Clay", d: 180 }, { n: "Aluminium", d: 270 }, { n: "Iron", d: 790 }, { n: "Gold", d: 1930 }]; // g/cm^3 times 100
export const LIQUIDS = [{ n: "Cooking oil", d: 90 }, { n: "Fresh water", d: 100 }, { n: "Salt water", d: 103 }, { n: "Syrup", d: 140 }];
/** Whole-number arithmetic in hundredths of g/cm^3, so mass = density x volume is exact. */
export function densityOf(mi, V, li) { const d = MATERIALS[mi].d, dl = LIQUIDS[li].d; const mass = q(d * V, 100), floats = d < dl, frac = floats ? q(d, dl) : q(1); return { density: q(d, 100), mass, floats, frac, rel: q(d, dl) }; }
export const density = {
  id: "density", name: "Density tank", strand: "matter", band: 2, tool: null, blurb: "Drop blocks into a tank. Which float, which sink, and why?",
  question: "What decides whether something floats or sinks?",
  vars: [opt("mat", "Material", MATERIALS.map((m, i) => ({ v: i, l: m.n }))), num("vol", "Volume of the block", "cm\u00B3", 10, 200, 10, 50), opt("liq", "Liquid in the tank", LIQUIDS.map((m, i) => ({ v: i, l: m.n })), 1)],
  outputs: [out("mass", "Mass of the block", "g", 1), out("density", "Density of the block", "g/cm\u00B3", 2), out("sub", "Part of the block under the surface", "%", 0)],
  calc(v) { const r = densityOf(v.mat, v.vol, v.liq); return { out: { mass: val(r.mass), density: val(r.density), sub: val(r.frac) * 100 }, floats: r.floats, exact: r }; },
  plot(v, o) { const d = MATERIALS[v.mat].d / 100; return { xid: "vol", yid: "mass", x: { label: "Volume", unit: "cm\u00B3", min: 0, max: 200 }, y: { label: "Mass", unit: "g", min: 0 }, lines: [{ name: MATERIALS[v.mat].n, pts: [[0, 0], [200, 200 * d]] }], cursor: { x: v.vol, y: o.mass } }; },
  anim: null,
  draw(v, o) {
    const s = S(320, 220), fl = o.sub < 100, side = 40 + v.vol / 5, top = 70, liqTop = 90, bottom = 190; s.append(R(70, top, 180, 130, "dg-glass", 6), R(72, liqTop, 176, bottom - liqTop, "dg-liquid", 2));
    const y = fl ? liqTop - side * (1 - o.sub / 100) : bottom - side; s.append(R(160 - side / 2, y, side, side, "dg-obj", 3), T(160, 212, `${["Cork", "Pine wood", "Ice", "Clay", "Aluminium", "Iron", "Gold"][v.mat]} in ${LIQUIDS[v.liq].n.toLowerCase()}: ${fl ? "floats" : "sinks"}`));
    s.setAttribute("aria-label", `A ${v.vol} cubic centimetre block of ${MATERIALS[v.mat].n.toLowerCase()} in ${LIQUIDS[v.liq].n.toLowerCase()}. It ${fl ? "floats with " + Math.round(o.sub) + " percent under the surface" : "sinks"}.`); return s;
  },
  predict: { var: "mat", q: "A block is denser than the liquid it is put in. It will", opts: ["sink", "float", "hover in the middle"], correct: 0, why: "If the block is denser than the liquid it sinks; if it is less dense it floats. Size and weight on their own do not decide it." },
  conclusions: [{ t: "A material that is less dense than the liquid floats.", ok: true, var: "mat" }, { t: "Bigger blocks of the same material are more likely to sink.", ok: false, var: "vol", why: "Volume changes the mass too, so the density stays the same. A big and a small block of the same material both float or both sink." }, { t: "Changing the liquid can change whether a block floats.", ok: true, var: "liq" }],
  flaw: "Real blocks can trap air or soak up water, which changes the density. Weigh and measure each block carefully, and repeat.",
  goals: { float: { text: "Find a material that floats in fresh water, with a volume of at least 100 cm\u00B3.", test: (v, o) => v.liq === 1 && o.sub < 100 && v.vol >= 100 }, sinkfloat: { text: "Find one block that floats in syrup but sinks in cooking oil. Record both.", test: (v, o) => v.liq === 3 && o.sub < 100 && MATERIALS[v.mat].d >= 90 } },
  misc: [{ id: "heavy-sinks", claim: "Heavy things sink and light things float.", truth: "Density decides, not mass: a huge ship floats, a small pebble sinks." }],
};

// ---- heating curve (states of matter) ---------------------------------------------------------------------------------------------------------
// Approximate textbook values: specific heat of solid, liquid and gas in J per gram per degree (times 10, whole numbers), latent heats in J per gram, melting and boiling points in degrees C.
export const SUBST = [{ n: "Water", mp: 0, bp: 100, cs: 21, cl: 42, cg: 20, lf: 334, lv: 2260 }, { n: "Ethanol (virtual only)", mp: -114, bp: 78, cs: 19, cl: 24, cg: 14, lf: 108, lv: 855 }];
/** Temperature and state after `sec` seconds of heating `m` grams at `P` watts, starting 20 degrees below melting. All energies are whole joules (c is stored times 10), each straight segment is exact. */
export function heatingOf(si, m, P, sec) {
  const s = SUBST[si], T0 = s.mp - 20, E = P * sec; const seg = [{ name: "solid", c: s.cs, from: T0, to: s.mp }, { name: "melting", lat: s.lf }, { name: "liquid", c: s.cl, from: s.mp, to: s.bp }, { name: "boiling", lat: s.lv }, { name: "gas", c: s.cg, from: s.bp, to: Infinity }];
  let left = E, t = 0, temp = T0, state = "solid", marks = {}, lastStart = 0;
  for (const g of seg) {
    if (g.lat) { const need = m * g.lat; marks[g.name + "Start"] = t; if (left < need) { return { temp: g.name === "melting" ? s.mp : s.bp, state: g.name, E, marks, frac: left / need }; } left -= need; t += need; marks[g.name + "End"] = t; temp = g.name === "melting" ? s.mp : s.bp; }
    else { const per = (m * g.c) / 10; const need = g.to === Infinity ? Infinity : per * (g.to - g.from); if (left < need) { return { temp: g.from + left / per, state: g.name, E, marks }; } left -= need; t += need; temp = g.to; }
  }
  return { temp, state, E, marks };
}
/** Energy (J) to bring the sample to the start of each stage; time to each is energy / power. */
export const heatMarks = (si, m) => { const s = SUBST[si]; const a = (m * s.cs * 20) / 10, b = a + m * s.lf, c = b + (m * s.cl * (s.bp - s.mp)) / 10, d = c + m * s.lv; return { meltStart: a, meltEnd: b, boilStart: c, boilEnd: d }; };
export const heating = {
  id: "heating", name: "Heating curve", strand: "matter", band: 3, tool: "thermometer", blurb: "Heat a sample at a steady power and watch the temperature, melting and boiling.",
  question: "What happens to the temperature while a substance melts or boils?",
  vars: [opt("sub", "Substance", SUBST.map((s, i) => ({ v: i, l: s.n }))), num("mass", "Mass", "g", 10, 200, 10, 50), num("power", "Heater power", "W", 100, 1000, 100, 500), num("time", "Time heated", "s", 0, 3600, 10, 60)],
  outputs: [out("temp", "Temperature", "\u00B0C", 1), out("energy", "Energy supplied", "kJ", 1), out("tmelt", "Time when melting starts", "s", 0), out("tboil", "Time when boiling starts", "s", 0)],
  calc(v) { const r = heatingOf(v.sub, v.mass, v.power, v.time), k = heatMarks(v.sub, v.mass); return { out: { temp: r.temp, energy: r.E / 1000, tmelt: k.meltStart / v.power, tboil: k.boilStart / v.power }, state: r.state }; },
  plot(v, o) { const end = Math.min(3600, Math.max(v.time, (heatMarks(v.sub, v.mass).boilEnd * 1.15) / v.power)); const pts = []; for (let i = 0; i <= 60; i++) { const t = (end * i) / 60; pts.push([t, heatingOf(v.sub, v.mass, v.power, t).temp]); } return { xid: "time", yid: "temp", x: { label: "Time", unit: "s", min: 0, max: end }, y: { label: "Temperature", unit: "\u00B0C" }, lines: [{ name: "Temperature", pts }], cursor: { x: v.time, y: o.temp } }; },
  anim: { kind: "var", id: "time", perSec: 120 },
  draw(v, o) {
    const r = heatingOf(v.sub, v.mass, v.power, v.time), s = S(320, 220); s.append(R(100, 60, 120, 120, "dg-glass", 6)); const st = r.state; const lvl = st === "solid" ? 0.5 : st === "gas" ? 0.15 : 0.5;
    if (st === "solid" || st === "melting") s.append(R(120, 120, 80, 50, "dg-ice", 4)); if (st !== "solid" && st !== "gas") s.append(R(102, 170 - 100 * lvl, 116, 100 * lvl - 2, "dg-liquid", 2));
    if (st === "boiling" || st === "gas" || st === "liquid") for (let i = 0; i < 5; i++) s.append(C(120 + i * 20, 150 - ((i * 13 + 4 * (st === "gas" ? 2 : 1)) % 40), 4, "dg-bubble")); s.append(R(110, 184, 100, 10, "dg-heat", 3), T(160, 30, `${o.temp.toFixed(1)} \u00B0C`, "dg-big"), T(160, 214, `State: ${st}`));
    s.setAttribute("aria-label", `${SUBST[v.sub].n}, ${v.mass} grams, heated at ${v.power} watts for ${v.time} seconds. It is ${st} at ${o.temp.toFixed(1)} degrees Celsius.`); return s;
  },
  predict: { var: "power", q: "While ice is melting at 0 \u00B0C and you keep heating it, the temperature will", opts: ["stay at 0 \u00B0C until it has all melted", "keep rising steadily", "fall slightly"], correct: 0, why: "While a substance changes state, the heat energy goes into breaking the bonds that hold the particles together, not into raising the temperature." },
  conclusions: [{ t: "A higher heater power reaches each stage sooner.", ok: true, var: "power" }, { t: "A larger mass needs more energy to reach the same temperature.", ok: true, var: "mass" }, { t: "The temperature keeps rising while the sample melts.", ok: false, var: "time", why: "The temperature stays flat during melting and boiling: the energy changes the state, not the temperature." }],
  flaw: "A real heater loses heat to the air and the container, and the thermometer reacts slowly. Insulate the container and stir the liquid so it heats evenly.",
  goals: { plateau: { text: "Find a time when 50 g of water heated at 500 W is part-way through melting (the state shows melting and the temperature is 0 \u00B0C).", test: (v, o, r) => v.sub === 0 && v.mass === 50 && v.power === 500 && r.state === "melting" }, boil: { text: "Find a setting where the water is boiling at 100 \u00B0C.", test: (v, o, r) => v.sub === 0 && r.state === "boiling" } },
  misc: [{ id: "melt-temp", claim: "Temperature keeps rising while a solid melts.", truth: "Temperature stays constant during a change of state." }],
};

// ---- acids, bases and indicator ---------------------------------------------------------------------------------------------------------------
/** pH after mixing Va mL of a strong acid (pH pa) with Vb mL of a strong base (pH pb). Moles of H+ and OH- are added up and the surplus sets the pH; water's own tiny contribution is ignored below 1e-9 mol/L (documented model limit). */
export function phOf(pa, pb, Va, Vb) {
  const hp = Math.pow(10, -pa) * (Va / 1000), oh = Math.pow(10, -(14 - pb)) * (Vb / 1000), V = (Va + Vb) / 1000; if (V <= 0) return 7; const net = (hp - oh) / V;
  if (Math.abs(net) < 1e-7) return 7; return net > 0 ? clamp(-Math.log10(net), 0, 14) : clamp(14 + Math.log10(-net), 0, 14);
}
const IND = [[0, "#d7191c"], [2, "#e8452a"], [3, "#f08a24"], [4, "#f5b82e"], [5, "#e8d43a"], [6, "#b8d54a"], [7, "#3fae5d"], [8, "#2aa3a0"], [9, "#2e7fc2"], [10, "#3f56b4"], [11, "#5a3fa8"], [12, "#6f2f96"], [14, "#4d1f6e"]];
/** Colour of universal indicator at a pH: straight-line mix between the key colours. */
export function indicator(ph) {
  let i = 1; while (i < IND.length - 1 && IND[i][0] < ph) i++; const [a, ca] = IND[i - 1], [b, cb] = IND[i], t = clamp((ph - a) / (b - a), 0, 1); const p = (c) => [1, 3, 5].map((k) => parseInt(c.slice(k, k + 2), 16));
  return "#" + p(ca).map((x, k) => Math.round(x + (p(cb)[k] - x) * t).toString(16).padStart(2, "0")).join("");
}
export const phName = (ph) => (ph < 3 ? "strong acid" : ph < 6.5 ? "weak acid" : ph <= 7.5 ? "neutral" : ph <= 11 ? "weak alkali" : "strong alkali");
export const ph = {
  id: "ph", name: "Indicator and neutralising bench", strand: "matter", band: 2, tool: null, blurb: "Mix an acid and an alkali (virtual only) and watch the universal indicator change colour.",
  question: "How does adding an alkali change an acid, and how can an indicator show it?",
  vars: [num("pa", "Acid strength (pH of the acid)", "pH", 1, 6, 1, 2), num("pb", "Alkali strength (pH of the alkali)", "pH", 8, 13, 1, 12), num("Va", "Acid volume", "mL", 0, 100, 10, 50), num("Vb", "Alkali added", "mL", 0, 100, 5, 0)],
  outputs: [out("ph", "pH of the mixture", "", 1), out("name", "Kind of solution", "", 0)],
  calc(v) { const p = phOf(v.pa, v.pb, v.Va, v.Vb); return { out: { ph: p, name: phName(p) }, colour: indicator(p) }; },
  plot(v, o) { const pts = []; for (let b = 0; b <= 100; b += 2) pts.push([b, phOf(v.pa, v.pb, v.Va, b)]); return { xid: "Vb", yid: "ph", x: { label: "Alkali added", unit: "mL", min: 0, max: 100 }, y: { label: "pH", unit: "", min: 0, max: 14 }, lines: [{ name: "pH", pts }], cursor: { x: v.Vb, y: o.ph } }; },
  anim: null,
  draw(v, o) {
    const s = S(320, 200), col = indicator(o.ph); s.append(P("M110 30h100l-10 20v90a28 28 0 0 1-28 28h-24a28 28 0 0 1-28-28V50z", "dg-glass"), sv("path", { d: "M114 80h92v60a24 24 0 0 1-24 24h-44a24 24 0 0 1-24-24z", fill: col, class: "dg-ind" }), T(160, 20, `pH ${o.ph.toFixed(1)}`, "dg-big"), T(160, 192, phName(o.ph)));
    s.setAttribute("aria-label", `A beaker with universal indicator. The mixture has pH ${o.ph.toFixed(1)}, a ${phName(o.ph)}.`); return s;
  },
  predict: { var: "Vb", q: "As you add more and more alkali to an acid, the pH will", opts: ["rise, slowly at first then very quickly around neutral", "fall steadily", "not change"], correct: 0, why: "Alkali neutralises the acid; near the point where they exactly balance the pH changes very quickly." },
  conclusions: [{ t: "Adding alkali to an acid raises the pH towards 7 and beyond.", ok: true, var: "Vb" }, { t: "A stronger acid needs less alkali to neutralise it.", ok: false, var: "pa", why: "A stronger acid needs more alkali: there are more hydrogen ions to cancel." }, { t: "Neutral is pH 7 and the indicator is green.", ok: true, var: "Vb" }],
  flaw: "Real indicators are read by eye, so two people can disagree about the colour. A pH meter is more precise, and real acids and alkalis need goggles and an adult. Keep this one virtual.",
  goals: { neutral: { text: "Add alkali to the acid until the mixture is neutral (pH between 6.8 and 7.2).", test: (v, o) => o.ph >= 6.8 && o.ph <= 7.2 && v.Va > 0 }, over: { text: "Find a setting where the indicator turns blue or purple (pH 9 or more).", test: (v, o) => o.ph >= 9 } },
  misc: [{ id: "acid-corrode", claim: "All acids are dangerous.", truth: "Many acids are safe and common (lemon juice, vinegar); strength and concentration matter." }],
};
