// Nine more experiments (Part B). The same rules as the first six: pure maths in calc(), documented simplifications, an independent recomputation in test/sims2.test.mjs.
import { num, opt, out, sweepPlot, S, R, C, L, P, T, clamp } from "./kit.js";

// ---- machines: levers and pulleys ---------------------------------------------------------------------------------------------------------------
/** Ideal machines. Lever: effort x effort arm = load x load arm. Pulley: the load is shared by the supporting ropes, so effort = load / ropes. Friction and the weight of the machine are ignored. */
export const machineOf = (rig, load, loadArm, effortArm, ropes) => { const effort = rig === 0 ? (load * loadArm) / effortArm : load / ropes; return { effort, ma: load / effort, pull: load / effort }; };
export const machines = {
  id: "machines", name: "Levers and pulleys", strand: "force", band: 2, tool: "forcemeter", blurb: "Lift a heavy load with a small push. What do you give up in return?",
  question: "How do the arm lengths of a lever, or the ropes of a pulley, change the effort needed?",
  vars: [opt("rig", "Machine", [{ v: 0, l: "Lever" }, { v: 1, l: "Pulley system" }]), num("load", "Load to lift", "N", 10, 200, 10, 100), num("loadArm", "Load arm (lever)", "cm", 10, 100, 10, 20), num("effortArm", "Effort arm (lever)", "cm", 20, 200, 10, 100), num("ropes", "Supporting ropes (pulley)", "", 1, 6, 1, 2)],
  outputs: [out("effort", "Effort needed", "N", 1), out("ma", "Mechanical advantage", "", 2), out("pull", "Effort moves this far for 1 cm of lift", "cm", 2)],
  calc(v) { const m = machineOf(v.rig, v.load, v.loadArm, v.effortArm, v.ropes); return { out: { effort: m.effort, ma: m.ma, pull: m.pull } }; },
  plot(v, o) { return v.rig === 0 ? sweepPlot(this, v, o, "effortArm", "effort", "Effort") : sweepPlot(this, v, o, "ropes", "effort", "Effort"); },
  anim: null,
  draw(v, o) {
    const s = S(320, 200); if (v.rig === 0) { const tot = v.loadArm + v.effortArm, px = 30 + (v.loadArm / tot) * 260; s.append(P("M30 120 L290 120", "dg-line"), P(`M${px - 12} 150 L${px} 120 L${px + 12} 150 Z`, "dg-fix"), R(30 - 14, 90, 28, 28, "dg-obj", 3), T(30, 80, `${v.load} N`), T(255, 110, `${o.effort.toFixed(1)} N`), T(px, 172, `${v.loadArm} cm | ${v.effortArm} cm`)); s.setAttribute("aria-label", `A lever with a ${v.load} newton load ${v.loadArm} centimetres from the pivot and an effort ${v.effortArm} centimetres away needs ${o.effort.toFixed(1)} newtons.`); }
    else { s.append(L(40, 20, 280, 20, "dg-fix"), C(120, 60, 18, "dg-fix"), C(200, 60, 18, "dg-fix")); for (let i = 0; i < v.ropes; i++) s.append(L(110 + i * 14, 60, 110 + i * 14, 135, "dg-line")); s.append(R(95, 135, 80, 30, "dg-obj", 3), T(135, 186, `${v.load} N held by ${v.ropes} rope${v.ropes === 1 ? "" : "s"}`), T(250, 100, `${o.effort.toFixed(1)} N`)); s.setAttribute("aria-label", `A pulley system with ${v.ropes} supporting ropes lifts ${v.load} newtons with ${o.effort.toFixed(1)} newtons of effort.`); }
    return s;
  },
  predict: { var: "effortArm", q: "If you move your push further from the pivot of a lever, the effort you need will", opts: ["get smaller", "get bigger", "stay the same"], correct: 0, why: "A longer effort arm gives more turning effect for the same push, so a smaller force can balance the load." },
  conclusions: [
    { t: "A longer effort arm means a smaller effort is needed.", ok: true, var: "effortArm" },
    { t: "More supporting ropes means a smaller effort is needed.", ok: true, var: "ropes" },
    { t: "A machine that cuts the effort also cuts the distance you have to pull.", ok: false, var: "ropes", why: "It is the other way round: you pull the rope further. The work you do stays about the same." },
    { t: "A heavier load needs the same effort.", ok: false, var: "load", why: "Effort rises in proportion to the load." },
  ],
  flaw: "The model ignores friction in the pulleys and the weight of the lever, so real machines need a little more effort.",
  goals: { lift: { text: "Lift a 120 N load with an effort below 30 N.", test: (v, o) => v.load === 120 && o.effort < 30 }, rope: { text: "Use a pulley system to lift 100 N with an effort of 25 N or less.", test: (v, o) => v.rig === 1 && v.load === 100 && o.effort <= 25 } },
  misc: [{ id: "free-work", claim: "A machine gives you extra work for nothing.", truth: "A machine changes the size or direction of a force. You trade a smaller force for a longer distance." }],
};

// ---- motion: distance-time graphs ---------------------------------------------------------------------------------------------------------------
/** Two runners. A starts at 0 and runs at speed a. B starts `head` metres ahead and runs at speed b. Distances at time t: A = a t, B = head + b t. A catches B when a t = head + b t, so t = head / (a - b) when a > b. */
export const motionOf = (a, b, head, t) => ({ dA: a * t, dB: head + b * t, gap: head + b * t - a * t, catchAt: a > b ? head / (a - b) : NaN });
export const motion = {
  id: "motion", name: "Distance-time race", strand: "force", band: 2, tool: null, blurb: "Two runners, two straight lines on a graph. What does the slope mean?",
  question: "How can you tell from a distance-time graph who is faster, and when one catches the other?",
  vars: [num("a", "Runner A speed", "m/s", 1, 10, 1, 5), num("b", "Runner B speed", "m/s", 1, 10, 1, 3), num("head", "Head start for B", "m", 0, 60, 10, 30), num("t", "Time", "s", 0, 60, 5, 20)],
  outputs: [out("dA", "Runner A distance", "m", 0), out("dB", "Runner B distance", "m", 0), out("gap", "B ahead of A by", "m", 0), out("catchAt", "A catches B at", "s", 1)],
  calc(v) { const m = motionOf(v.a, v.b, v.head, v.t); return { out: m }; },
  plot(v, o) {
    const pts = (f) => [0, 10, 20, 30, 40, 50, 60].map((t) => [t, f(t)]); const mA = (t) => motionOf(v.a, v.b, v.head, t).dA, mB = (t) => motionOf(v.a, v.b, v.head, t).dB;
    return { xid: "t", yid: "dA", x: { label: "Time", unit: "s", min: 0, max: 60 }, y: { label: "Distance", unit: "m", min: 0 }, lines: [{ name: "Runner A", pts: pts(mA) }, { name: "Runner B", pts: pts(mB) }], cursor: { x: v.t, y: o.dA } };
  },
  anim: { kind: "t" },
  draw(v, o, t = 0) {
    const s = S(320, 130), tt = v.t > 0 ? (t % (v.t + 1)) : 0, m = motionOf(v.a, v.b, v.head, Math.min(tt, v.t)), max = Math.max(60, m.dA, m.dB, v.head + v.b * v.t, v.a * v.t), X = (d) => 20 + (d / max) * 280;
    s.append(L(20, 60, 300, 60, "dg-line"), L(20, 100, 300, 100, "dg-line"), T(14, 56, "B", "dg-t", "end"), T(14, 96, "A", "dg-t", "end"), C(X(m.dB), 48, 9, "dg-obj"), C(X(m.dA), 88, 9, "dg-res"), T(160, 124, `A ${v.a} m/s, B ${v.b} m/s`)); s.setAttribute("aria-label", `Runner A at ${v.a} metres per second and runner B at ${v.b} metres per second with a ${v.head} metre head start. At ${v.t} seconds A is at ${o.dA} metres and B at ${o.dB} metres.`); return s;
  },
  predict: { var: "a", q: "On a distance-time graph, the steeper line belongs to the runner who is", opts: ["faster", "slower", "further ahead at the start"], correct: 0, why: "Speed is distance divided by time, which is the slope of the line: a steeper line means more distance every second." },
  conclusions: [
    { t: "A steeper line on the graph means a faster runner.", ok: true, var: "a" },
    { t: "Runner A catches runner B only if A is faster than B.", ok: true, var: "b" },
    { t: "A head start changes how fast B runs.", ok: false, var: "head", why: "A head start changes where B begins, not the speed. The line is shifted up but is just as steep." },
    { t: "Where the two lines cross, both runners are at the same place at the same time.", ok: true, var: "head" },
  ],
  flaw: "Real runners speed up and slow down. The model uses constant speeds, which make perfectly straight lines.",
  goals: { catch: { text: "Make runner A catch runner B in under 20 seconds.", test: (v, o) => Number.isFinite(o.catchAt) && o.catchAt < 20 && o.catchAt > 0 }, level: { text: "Set the race so that both runners are level at exactly 30 seconds.", test: (v) => v.a > v.b && Math.abs(v.head / (v.a - v.b) - 30) < 1e-9 } },
  misc: [{ id: "steep-fast", claim: "A flat line means the runner is slow.", truth: "A flat distance-time line means the runner is standing still. Slow runners have gentle slopes." }],
};

// ---- separating mixtures ---------------------------------------------------------------------------------------------------------------------------
/** Each component has simple properties; each method separates by one property. Recovered percentages are 0 or 100, because this is a model of which property each method uses. */
export const SEP_MIX = [
  { n: "Sand and water", parts: [{ n: "Sand", solid: true, soluble: false, magnetic: false, bp: null }, { n: "Water", solid: false, soluble: null, magnetic: false, bp: 100 }] },
  { n: "Salt dissolved in water", parts: [{ n: "Salt", solid: true, soluble: true, magnetic: false, bp: null }, { n: "Water", solid: false, soluble: null, magnetic: false, bp: 100 }] },
  { n: "Iron filings and sand", parts: [{ n: "Iron filings", solid: true, soluble: false, magnetic: true, bp: null }, { n: "Sand", solid: true, soluble: false, magnetic: false, bp: null }] },
  { n: "Ethanol and water (both liquids)", parts: [{ n: "Ethanol (virtual only)", solid: false, soluble: null, magnetic: false, bp: 78 }, { n: "Water", solid: false, soluble: null, magnetic: false, bp: 100 }] },
];
export const SEP_METHOD = ["Filtering", "Evaporating", "Using a magnet", "Distilling"];
/** What a method recovers (as a whole, unchanged part collected separately) from each part. */
export function separateOf(mi, ki) {
  const mix = SEP_MIX[mi], liquid = (p) => !p.solid;
  const rec = mix.parts.map((p, i) => {
    const o = mix.parts[1 - i]; let ok;
    if (ki === 0) ok = (p.solid && !p.soluble && liquid(o)) || (liquid(p) && o.solid && !o.soluble); // filter: an undissolved solid stays on the paper, the liquid runs through
    else if (ki === 1) ok = p.solid && liquid(o); // evaporate: the solid is left behind (the liquid escapes as vapour and is not collected)
    else if (ki === 2) ok = p.magnetic !== o.magnetic; // magnet: one part is magnetic and the other is not
    else ok = (liquid(p) && liquid(o) && p.bp !== o.bp) || (liquid(p) && o.solid) || (p.solid && liquid(o)); // distil: boil one off and condense it, by a difference in boiling point
    return ok ? 100 : 0;
  });
  return { rec, both: rec[0] === 100 && rec[1] === 100 };
}
export const separation = {
  id: "separation", name: "Separating mixtures", strand: "matter", band: 2, tool: null, blurb: "Pick the right method for each mixture. The method has to use a difference between the parts.",
  question: "Which method separates each mixture, and what property of the parts does it use?",
  vars: [opt("mix", "Mixture", SEP_MIX.map((m, i) => ({ v: i, l: m.n }))), opt("method", "Method", SEP_METHOD.map((m, i) => ({ v: i, l: m })))],
  outputs: [out("r0", "First part recovered", "%", 0), out("r1", "Second part recovered", "%", 0), out("both", "Both parts collected separately", "", 0)],
  calc(v) { const r = separateOf(v.mix, v.method); return { out: { r0: r.rec[0], r1: r.rec[1], both: r.both ? 1 : 0 } }; },
  plot(v, o) { return { xid: "method", yid: "r0", x: { label: "Method (0 filter, 1 evaporate, 2 magnet, 3 distil)", unit: "", min: 0, max: 3 }, y: { label: "Parts recovered", unit: "of 2", min: 0, max: 2 }, lines: [{ name: "Recovered", pts: [0, 1, 2, 3].map((k) => { const r = separateOf(v.mix, k); return [k, (r.rec[0] + r.rec[1]) / 100]; }) }], cursor: { x: v.method, y: (o.r0 + o.r1) / 100 } }; },
  anim: null,
  draw(v, o) {
    const mix = SEP_MIX[v.mix], s = S(320, 160); s.append(P("M110 30 L120 120 Q160 135 200 120 L210 30", "dg-glass"), R(112, 60, 96, 58, "dg-liquid", 2), T(160, 20, mix.n), T(160, 150, `${SEP_METHOD[v.method]}: ${o.both ? "both parts collected" : o.r0 + o.r1 > 0 ? "one part collected" : "no clean separation"}`)); s.setAttribute("aria-label", `${mix.n}, using ${SEP_METHOD[v.method].toLowerCase()}: ${o.both ? "both parts are collected separately" : o.r0 + o.r1 > 0 ? "only one part is collected cleanly" : "the parts are not separated"}.`); return s;
  },
  predict: { var: "method", q: "To get dissolved salt back out of salty water, the best method is", opts: ["evaporating the water", "filtering through paper", "using a magnet"], correct: 0, why: "Dissolved salt passes through filter paper and is not magnetic. Evaporating the water leaves the salt behind." },
  conclusions: [
    { t: "A method works when it uses a difference between the parts of the mixture.", ok: true, var: "method" },
    { t: "Filtering separates salt dissolved in water.", ok: false, var: "method", why: "Dissolved salt is spread through the water in tiny pieces that pass through the paper." },
    { t: "A magnet separates iron filings from sand.", ok: true, var: "method" },
    { t: "Distilling separates two liquids with different boiling points.", ok: true, var: "mix" },
  ],
  flaw: "Real separations are never perfectly clean: some of each part is lost or left behind. This model shows only whether the method fits the mixture.",
  goals: { salt: { text: "Collect both the salt and the water from salty water.", test: (v, o) => v.mix === 1 && o.both === 1 }, iron: { text: "Separate iron filings from sand.", test: (v, o) => v.mix === 2 && o.both === 1 } },
  misc: [{ id: "dissolve-gone", claim: "When salt dissolves it disappears.", truth: "The salt is still there, spread through the water in tiny pieces, and can be recovered by evaporating the water." }],
};

// ---- minerals: scratch test ---------------------------------------------------------------------------------------------------------------------
export const MINERALS = [{ n: "Talc", h: 1, streak: "white" }, { n: "Gypsum", h: 2, streak: "white" }, { n: "Galena", h: 2.5, streak: "grey-black" }, { n: "Calcite", h: 3, streak: "white" }, { n: "Fluorite", h: 4, streak: "white" }, { n: "Hematite", h: 6, streak: "red-brown" }, { n: "Quartz", h: 7, streak: "white" }, { n: "Topaz", h: 8, streak: "white" }];
/** Mohs scratch test: a tool scratches a mineral when the tool is harder. Equal hardness: neither scratches the other. */
export const scratchOf = (mi, toolH) => { const m = MINERALS[mi]; return { scratches: toolH > m.h, gap: toolH - m.h, streak: m.streak }; };
export const minerals = {
  id: "minerals", name: "Mineral scratch test", strand: "earth", band: 3, tool: "spectrometer", blurb: "Scratch a mineral with tools of known hardness to find where it sits on the Mohs scale.",
  question: "How can a scratch test and a streak help you identify a mineral?",
  vars: [opt("mineral", "Mineral sample", MINERALS.map((m, i) => ({ v: i, l: m.n }))), num("tool", "Hardness of the scratching tool (Mohs)", "", 1, 9, 0.5, 3, 1)],
  outputs: [out("scratch", "Does the tool scratch it?", "", 0), out("gap", "Tool minus mineral hardness", "", 1)],
  calc(v) { const r = scratchOf(v.mineral, v.tool); return { out: { scratch: r.scratches ? 1 : 0, gap: r.gap, streak: r.streak } }; },
  plot(v, o) { return { xid: "tool", yid: "gap", x: { label: "Tool hardness", unit: "Mohs", min: 1, max: 9 }, y: { label: "Tool minus mineral", unit: "" }, lines: [{ name: "Difference", pts: [1, 9].map((h) => [h, h - MINERALS[v.mineral].h]) }], cursor: { x: v.tool, y: o.gap } }; },
  anim: null,
  draw(v, o) {
    const m = MINERALS[v.mineral], s = S(320, 150); s.append(P("M90 100 L110 50 L180 40 L230 80 L215 115 L130 120 Z", "dg-obj"), o.scratch ? P("M120 80 L200 70", "dg-ind") : null, T(160, 20, `${m.n}: hardness ${m.h}`), T(160, 140, `Tool ${v.tool} ${o.scratch ? "scratches it" : "does not scratch it"}. Streak: ${m.streak}.`)); s.setAttribute("aria-label", `${m.n}, hardness ${m.h}. A tool of hardness ${v.tool} ${o.scratch ? "scratches" : "does not scratch"} it. Its streak is ${m.streak}.`); return s;
  },
  predict: { var: "tool", q: "A harder tool can scratch", opts: ["softer minerals", "harder minerals", "every mineral"], correct: 0, why: "A harder material can scratch a softer one, but not the other way round." },
  conclusions: [
    { t: "A tool scratches a mineral only if the tool is harder.", ok: true, var: "tool" },
    { t: "Streak colour is always the same as the colour of the whole sample.", ok: false, var: "mineral", why: "Hematite looks dark grey but leaves a red-brown streak. The powder shows the true colour." },
    { t: "Hardness alone is enough to name any mineral.", ok: false, var: "mineral", why: "Several minerals share a hardness. Geologists combine hardness, streak, density and more." },
    { t: "Quartz is harder than calcite.", ok: true, var: "mineral" },
  ],
  flaw: "Hardness is shown on a simple scale of ten. Real minerals vary a little between samples and a scratch can be hard to see.",
  goals: { bracket: { text: "Find a tool that scratches Calcite but not Quartz.", test: (v, o) => (v.mineral === 3 || v.mineral === 6) && v.tool > 3 && v.tool < 7 }, unknown: { text: "Show that Fluorite is harder than Calcite using the same tool.", test: (v) => v.mineral === 3 && v.tool === 3.5 } },
  misc: [{ id: "hard-heavy", claim: "A harder mineral is always heavier.", truth: "Hardness is resistance to scratching. Density is mass for the same volume. They are different properties." }],
};

// ---- food web: predators and prey ---------------------------------------------------------------------------------------------------------------
/** One step per season, whole animals only. Prey grow by r percent (rounded down) up to a limit of 600. Predators catch floor(prey x predators x k / 1000) prey, never more than there are. Every 3 prey caught
 *  raises one new predator (births = floor(caught / 3)), and 30 percent of the predators (rounded up) die each season. This is the classic predator-prey pattern with whole animals. */
export const WEB_CAP = 600;
export function webSteps(prey0, pred0, r, k, n) {
  const out = [[prey0, pred0]]; let P0 = prey0, Q = pred0;
  for (let i = 0; i < n; i++) { const grown = Math.min(WEB_CAP, P0 + Math.floor((P0 * r) / 100)); const caught = Math.min(grown, Math.floor((P0 * Q * k) / 1000)); const births = Math.floor(caught / 3), deaths = Math.ceil((Q * 30) / 100); P0 = grown - caught; Q = Math.max(0, Q + births - deaths); out.push([P0, Q]); }
  return out;
}
export const foodweb = {
  id: "foodweb", name: "Predators and prey", strand: "life", band: 3, tool: null, blurb: "Watch a prey population and its predators rise and fall, season by season.",
  question: "How do the numbers of prey and predators affect each other over time?",
  vars: [num("prey0", "Starting prey", "", 20, 200, 10, 100), num("pred0", "Starting predators", "", 2, 30, 2, 10), num("r", "Prey growth each season", "%", 10, 60, 10, 40), num("k", "Hunting success", "per 1000 pairs", 1, 6, 1, 4), num("n", "Seasons", "", 0, 40, 1, 20)],
  outputs: [out("prey", "Prey now", "", 0), out("pred", "Predators now", "", 0), out("peak", "Most prey in any season", "", 0)],
  calc(v) { const w = webSteps(v.prey0, v.pred0, v.r, v.k, v.n), last = w[w.length - 1]; return { out: { prey: last[0], pred: last[1], peak: Math.max(...w.map((p) => p[0])) }, series: w }; },
  plot(v, o) { const w = webSteps(v.prey0, v.pred0, v.r, v.k, 40); return { xid: "n", yid: "prey", x: { label: "Seasons", unit: "", min: 0, max: 40 }, y: { label: "Animals", unit: "", min: 0 }, lines: [{ name: "Prey", pts: w.map((p, i) => [i, p[0]]) }, { name: "Predators", pts: w.map((p, i) => [i, p[1]]) }], cursor: { x: v.n, y: o.prey } }; },
  anim: null,
  draw(v, o) {
    const s = S(320, 140), dots = (n, y, cls) => { const c = Math.min(30, Math.ceil(n / (cls === "dg-res" ? 20 : 5))); for (let i = 0; i < c; i++) s.append(C(24 + (i % 15) * 18, y + Math.floor(i / 15) * 18, 6, cls)); }; dots(o.prey, 25, "dg-res"); dots(o.pred, 90, "dg-obj"); s.append(T(160, 132, `Prey ${o.prey} (a dot is 20), predators ${o.pred} (a dot is 5)`)); s.setAttribute("aria-label", `After ${v.n} seasons there are ${o.prey} prey and ${o.pred} predators.`); return s;
  },
  predict: { var: "k", q: "If the predators get better at catching prey, the prey population will", opts: ["fall further", "rise higher", "stay the same"], correct: 0, why: "More prey are removed each season, so fewer are left to breed." },
  conclusions: [
    { t: "Predators that catch more prey can make the prey population fall.", ok: true, var: "k" },
    { t: "When the prey run low, the predator numbers fall some time later.", ok: true, var: "n" },
    { t: "Predators and prey numbers always stay exactly the same.", ok: false, var: "n", why: "Both numbers change from season to season, often in linked waves." },
    { t: "A faster prey growth rate means more prey in the first few seasons.", ok: true, var: "r" },
  ],
  flaw: "Real food webs have many species, weather and random chance. This model has one predator and one prey and no randomness.",
  goals: { steady: { text: "Keep at least 20 prey and 2 predators alive after 20 seasons.", test: (v, o) => v.n >= 20 && o.prey >= 20 && o.pred >= 2 }, crash: { text: "Show a prey population that falls below 20 within 20 seasons.", test: (v, o) => v.n <= 20 && o.prey < 20 } },
  misc: [{ id: "web-balance", claim: "Removing a predator always helps the prey.", truth: "Without predators the prey can grow past what their food supports, and then crash." }],
};

// ---- photosynthesis: limiting factors ---------------------------------------------------------------------------------------------------------------
/** Law of the minimum: each factor is scored 0 to 100 and the slowest one sets the rate. Light counts as given, carbon dioxide saturates at 600 ppm (score = ppm / 6, at most 100), temperature scores
 *  100 at 25 degrees and loses 5 points for every degree away from it. Rate is in bubbles per minute from an underwater plant, rate = 0.6 x the lowest score. */
export const lightScore = (light) => light, co2Score = (ppm) => Math.min(100, ppm / 6), tempScore = (t) => Math.max(0, 100 - 5 * Math.abs(t - 25));
export function photoOf(light, co2, temp) { const s = [lightScore(light), co2Score(co2), tempScore(temp)], low = Math.min(...s), names = ["light", "carbon dioxide", "temperature"], lim = names.filter((_, i) => s[i] === low); return { rate: 0.6 * low, scores: s, limiting: lim.join(" and ") }; }
export const photosynthesis = {
  id: "photosynthesis", name: "Photosynthesis rate", strand: "life", band: 3, tool: null, blurb: "A pondweed makes bubbles of oxygen. What holds the rate back?",
  question: "Which factor limits how fast a plant makes food, and what happens if you improve a different one?",
  vars: [num("light", "Light", "%", 0, 100, 10, 50), num("co2", "Carbon dioxide", "ppm", 100, 1000, 100, 400), num("temp", "Temperature", "\u00B0C", 5, 45, 5, 25)],
  outputs: [out("rate", "Oxygen bubbles", "per min", 1), out("limiting", "Limiting factor", "", 0)],
  calc(v) { const r = photoOf(v.light, v.co2, v.temp); return { out: { rate: r.rate, limiting: r.limiting }, scores: r.scores }; },
  plot(v, o) { return sweepPlot(this, v, o, "light", "rate", "Rate"); },
  anim: null,
  draw(v, o) {
    const s = S(320, 160); s.append(P("M110 30 L120 130 Q160 145 200 130 L210 30", "dg-glass"), R(112, 70, 96, 58, "dg-liquid", 2), P("M160 128 C150 100 170 95 160 70 M160 120 C170 105 150 95 165 80", "dg-line")); const n = Math.round(o.rate / 6); for (let i = 0; i < n; i++) s.append(C(150 + ((i * 17) % 30), 65 - ((i * 13) % 35), 3, "dg-bubble")); s.append(T(160, 20, `Limited by ${o.limiting}`)); s.setAttribute("aria-label", `The plant makes ${o.rate.toFixed(1)} bubbles a minute. It is limited by ${o.limiting}.`); return s;
  },
  predict: { var: "light", q: "If light is the limiting factor, doubling the carbon dioxide will make the rate", opts: ["stay about the same", "double", "fall"], correct: 0, why: "Improving something that is not the limit changes nothing: the factor in shortest supply sets the rate." },
  conclusions: [
    { t: "The factor in shortest supply sets the rate.", ok: true, var: "light" },
    { t: "More light always means a faster rate.", ok: false, var: "light", why: "Once light is no longer the limit, another factor such as carbon dioxide or temperature takes over." },
    { t: "A very hot temperature can slow photosynthesis down.", ok: true, var: "temp" },
    { t: "Carbon dioxide is not needed for photosynthesis.", ok: false, var: "co2", why: "Plants build sugar from carbon dioxide and water." },
  ],
  flaw: "Real plants respond to all factors together and smoothly. The 'slowest factor wins' rule is a useful simplification.",
  goals: { limit: { text: "Make carbon dioxide the limiting factor.", test: (v, o) => o.limiting === "carbon dioxide" }, best: { text: "Reach a rate of at least 36 bubbles a minute.", test: (v, o) => o.rate >= 36 } },
  misc: [{ id: "plant-food-soil", claim: "Plants get their food from the soil.", truth: "Plants make sugar from carbon dioxide and water using light. Soil gives water and minerals, not food." }],
};

// ---- tilt and seasons ------------------------------------------------------------------------------------------------------------------------------
/** Sun's declination d = tilt x sin(2 pi (day - 80) / 365). Day length = (24 / pi) acos(-tan(latitude) tan d), 24 or 0 when the Sun never sets or never rises. Noon Sun height = 90 - |latitude - d|. */
export function seasonOf(lat, day, tilt) {
  const d = tilt * Math.sin((2 * Math.PI * (day - 80)) / 365), rad = Math.PI / 180, x = -Math.tan(lat * rad) * Math.tan(d * rad); const len = x >= 1 ? 0 : x <= -1 ? 24 : (24 / Math.PI) * Math.acos(x);
  return { decl: d, hours: len, noon: 90 - Math.abs(lat - d) };
}
export const orbit = {
  id: "orbit", name: "Tilt and seasons", strand: "space", band: 3, tool: "telescope", blurb: "Change the tilt of the Earth and the time of year, and watch day length and Sun height change.",
  question: "Why do day length and the Sun's height change through the year?",
  vars: [num("lat", "Latitude north", "\u00B0", 0, 80, 10, 50), num("day", "Day of the year", "", 0, 360, 15, 180), opt("tilt", "Tilt of the planet", [{ v: 0, l: "No tilt (0\u00B0)" }, { v: 23.5, l: "Earth's tilt (23.5\u00B0)" }, { v: 45, l: "Big tilt (45\u00B0)" }], 1)],
  outputs: [out("hours", "Hours of daylight", "h", 1), out("noon", "Noon Sun height", "\u00B0", 1), out("decl", "Sun's overhead latitude", "\u00B0", 1)],
  calc(v) { const r = seasonOf(v.lat, v.day, v.tilt); return { out: { hours: r.hours, noon: r.noon, decl: r.decl } }; },
  plot(v, o) { const pts = Array.from({ length: 25 }, (_, i) => [i * 15, seasonOf(v.lat, i * 15, v.tilt).hours]); return { xid: "day", yid: "hours", x: { label: "Day of the year", unit: "", min: 0, max: 360 }, y: { label: "Daylight", unit: "h", min: 0, max: 24 }, lines: [{ name: "Daylight", pts }], cursor: { x: v.day, y: o.hours } }; },
  anim: null,
  draw(v, o) {
    const s = S(320, 150), a = (-o.decl * Math.PI) / 180; s.append(C(160, 75, 40, "dg-liquid"), L(160 - 55 * Math.sin(a + 0.4), 75 - 55 * Math.cos(a + 0.4), 160 + 55 * Math.sin(a + 0.4), 75 + 55 * Math.cos(a + 0.4), "dg-line"), L(10, 75, 110, 75, "dg-heat"), T(160, 140, `${o.hours.toFixed(1)} h daylight, noon Sun ${o.noon.toFixed(0)}\u00B0 high`)); s.setAttribute("aria-label", `At latitude ${v.lat} on day ${v.day} with tilt ${v.tilt} degrees there are ${o.hours.toFixed(1)} hours of daylight and the noon Sun is ${o.noon.toFixed(0)} degrees high.`); return s;
  },
  predict: { var: "tilt", q: "With no tilt at all, the length of the day through the year would", opts: ["stay at 12 hours everywhere", "still change with the seasons", "be longest in winter"], correct: 0, why: "Seasons come from the tilt. With no tilt the Sun is always over the equator and days are 12 hours long." },
  conclusions: [
    { t: "The tilt of the planet causes the seasons.", ok: true, var: "tilt" },
    { t: "Summer happens because the Earth is closer to the Sun.", ok: false, var: "day", why: "The Earth is actually slightly closer to the Sun in January. Tilt, not distance, makes the seasons." },
    { t: "Near the equator the day length hardly changes during the year.", ok: true, var: "lat" },
    { t: "A bigger tilt makes seasons more extreme.", ok: true, var: "tilt" },
  ],
  flaw: "The model uses a simple formula for the Sun's position and ignores sunrise at the edge of the Sun's disc and the bending of light by the air.",
  goals: { long: { text: "Find a day with more than 16 hours of daylight at 50\u00B0 north.", test: (v, o) => v.lat === 50 && o.hours > 16 }, equal: { text: "Show that days are 12 hours long at the equator all year.", test: (v, o) => v.lat === 0 && Math.abs(o.hours - 12) < 1e-9 } },
  misc: [{ id: "season-distance", claim: "Seasons are caused by the Earth's distance from the Sun.", truth: "Seasons are caused by the tilt of the Earth's axis." }],
};

// ---- weather: dew point, cloud base and a forecast -----------------------------------------------------------------------------------------------
/** Dew point by the Magnus formula (a = 17.27, b = 237.7): g = ln(RH / 100) + a T / (b + T), Td = b g / (a - g). Cloud base is about 125 m for each degree between temperature and dew point. */
export function skyOf(temp, rh, pressure, trend) {
  const a = 17.27, b = 237.7, g = Math.log(rh / 100) + (a * temp) / (b + temp), td = (b * g) / (a - g), spread = temp - td;
  let fc = "Changeable"; if (trend <= -4 && pressure < 1000) fc = "Storm likely"; else if (trend <= -2) fc = "Rain likely"; else if (trend >= 2) fc = "Clearing"; else if (pressure >= 1020) fc = "Fair";
  return { dew: td, base: 125 * spread, forecast: fc, fog: spread < 2.5 };
}
export const weather = {
  id: "weather", name: "Barometer and sky", strand: "earth", band: 3, tool: "barometer", blurb: "Read the air: how high are the clouds, and what is the pressure about to do?",
  question: "How do humidity and a falling or rising barometer help forecast the weather?",
  vars: [num("temp", "Air temperature", "\u00B0C", 0, 35, 5, 20), num("rh", "Relative humidity", "%", 20, 100, 10, 60), num("pressure", "Pressure", "hPa", 980, 1040, 5, 1010), num("trend", "Pressure change in 3 hours", "hPa", -8, 8, 2, 0)],
  outputs: [out("dew", "Dew point", "\u00B0C", 1), out("base", "Cloud base", "m", 0), out("forecast", "Forecast", "", 0)],
  calc(v) { const r = skyOf(v.temp, v.rh, v.pressure, v.trend); return { out: { dew: r.dew, base: r.base, forecast: r.forecast, fog: r.fog ? 1 : 0 } }; },
  plot(v, o) { return sweepPlot(this, v, o, "rh", "base", "Cloud base"); },
  anim: null,
  draw(v, o) {
    const s = S(320, 160), y = 140 - clamp(o.base / 2000, 0, 1) * 110; s.append(R(0, 140, 320, 12, "dg-ramp", 0), P(`M60 ${y} q20 -26 50 -10 q22 -22 54 -2 q30 -12 50 14 q-30 10 -154 -2 Z`, "dg-fix"), T(160, 20, `Cloud base about ${Math.round(o.base)} m`), T(160, 158, `${o.forecast}${o.fog ? " (fog risk)" : ""}`)); s.setAttribute("aria-label", `Dew point ${o.dew.toFixed(1)} degrees. Cloud base about ${Math.round(o.base)} metres. Forecast: ${o.forecast}.`); return s;
  },
  predict: { var: "rh", q: "When the air is more humid, the cloud base will be", opts: ["lower", "higher", "the same"], correct: 0, why: "Humid air only has to rise a little before it cools to its dew point and the water vapour turns into cloud." },
  conclusions: [
    { t: "A quickly falling barometer means worse weather is coming.", ok: true, var: "trend" },
    { t: "Higher humidity gives a lower cloud base.", ok: true, var: "rh" },
    { t: "Air pressure has nothing to do with the weather.", ok: false, var: "pressure", why: "Falling pressure usually brings cloud, rain and wind. Rising pressure usually brings clear weather." },
    { t: "The dew point can never be higher than the air temperature.", ok: true, var: "temp" },
  ],
  flaw: "A real forecast uses many measurements and computer models. This rule of thumb uses only three readings, so it is often wrong.",
  goals: { fog: { text: "Make the air so humid that fog is likely (temperature and dew point within 2.5\u00B0C).", test: (v, o) => o.base < 312.5 }, storm: { text: "Set up conditions where a storm is likely.", test: (v, o) => o.forecast === "Storm likely" } },
  misc: [{ id: "low-pressure-good", claim: "Low pressure means sunny weather.", truth: "Falling or low pressure usually brings cloud and rain. High pressure usually brings fair weather." }],
};

// ---- the Power Array: solar and wind ------------------------------------------------------------------------------------------------------------------------
/** Panels give 300 W in full sun, scaled by the sunshine percentage: 3 W per percent per panel (whole watts). A turbine starts at 3 m/s, its output grows with the CUBE of the wind speed, P = 2400 (v/12)^3 up to
 *  12 m/s, then stays at its rated 2400 W until a 25 m/s cut-out where it stops for safety. The station needs 6000 W. */
export const solarW = (panels, sun) => panels * 3 * sun;
export const windW = (turbines, v) => (v < 3 || v > 25 ? 0 : v >= 12 ? turbines * 2400 : (turbines * 2400 * v * v * v) / 1728);
export function mixOf(panels, sun, turbines, wind, battery) { const s = solarW(panels, sun), w = windW(turbines, wind), total = s + w, short = 6000 - total; return { solar: s, wind: w, total, balance: total - 6000, hours: short > 0 ? (battery * 1000) / short : NaN }; }
export const powermix = {
  id: "powermix", name: "Power Array mix", strand: "energy", band: 4, tool: "anemometer", blurb: "Can the station run on what the island gives? Mix solar panels and wind turbines.",
  question: "How do sunshine and wind speed change the power, and how many panels and turbines does the station need?",
  vars: [num("panels", "Solar panels", "", 0, 20, 1, 6), num("sun", "Sunshine", "%", 0, 100, 10, 60), num("turbines", "Wind turbines", "", 0, 8, 1, 2), num("wind", "Wind speed", "m/s", 0, 26, 1, 8), num("battery", "Battery store", "kWh", 0, 40, 5, 10)],
  outputs: [out("solar", "Solar power", "W", 0), out("wind", "Wind power", "W", 0), out("total", "Total power", "W", 0), out("balance", "Surplus (or shortfall) against 6000 W", "W", 0), out("hours", "Battery covers a shortfall for", "h", 1)],
  calc(v) { const m = mixOf(v.panels, v.sun, v.turbines, v.wind, v.battery); return { out: m }; },
  plot(v, o) { return sweepPlot(this, v, o, "wind", "wind", "Wind power"); },
  anim: null,
  draw(v, o) {
    const s = S(320, 160), n = Math.min(v.panels, 12); for (let i = 0; i < n; i++) s.append(R(14 + (i % 6) * 22, 100 + Math.floor(i / 6) * 26, 18, 20, "dg-res", 2)); for (let i = 0; i < Math.min(v.turbines, 4); i++) s.append(L(200 + i * 30, 120, 200 + i * 30, 70, "dg-line"), L(200 + i * 30, 70, 192 + i * 30, 52, "dg-line"), L(200 + i * 30, 70, 208 + i * 30, 52, "dg-line")); s.append(T(160, 20, `${Math.round(o.total)} W of 6000 W needed`), T(160, 152, o.balance >= 0 ? "Enough power" : "Shortfall: the battery steps in")); s.setAttribute("aria-label", `${v.panels} panels and ${v.turbines} turbines give ${Math.round(o.total)} watts against 6000 needed.`); return s;
  },
  predict: { var: "wind", q: "If the wind speed doubles from 4 to 8 m/s, the power from a turbine will be about", opts: ["eight times as much", "twice as much", "four times as much"], correct: 0, why: "Wind power grows with the cube of the speed: doubling the speed gives 2 x 2 x 2 = 8 times the power, until the turbine reaches its rated limit." },
  conclusions: [
    { t: "Wind turbine power rises much faster than the wind speed does.", ok: true, var: "wind" },
    { t: "A turbine keeps producing more and more power however strong the wind.", ok: false, var: "wind", why: "Above 12 m/s it is limited to its rated power, and above 25 m/s it shuts down for safety." },
    { t: "Solar power depends on how sunny it is.", ok: true, var: "sun" },
    { t: "A battery makes extra power.", ok: false, var: "battery", why: "A battery only stores power for later. It does not create it." },
  ],
  flaw: "Real sunshine and wind change minute by minute, and panels and turbines lose some power. The model holds each steady.",
  goals: { enough: { text: "Meet the station's 6000 W using at least one panel and one turbine.", test: (v, o) => o.balance >= 0 && v.panels >= 1 && v.turbines >= 1 }, calm: { text: "Meet the 6000 W on a gloomy day with only 30% sunshine and an 8 m/s wind.", test: (v, o) => v.sun === 30 && v.wind === 8 && o.balance >= 0 } },
  misc: [{ id: "wind-linear", claim: "Doubling the wind speed doubles the power.", truth: "Wind power depends on the cube of the speed, so doubling the speed gives eight times the power." }],
};

export const MORE = [machines, motion, separation, minerals, foodweb, photosynthesis, orbit, weather, powermix];
