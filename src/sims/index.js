// The experiment registry. Each simulation: { id, name, strand, band, tool, blurb, question, vars, outputs, calc(vals) -> { out, ...extra }, plot(vals, out), draw(vals, out, t), anim,
// predict, conclusions, flaw, goals, misc }. Everything but draw() is pure and tested in Node.
import { pendulum, ramp } from "./mech.js";
import { circuit, density, heating, ph } from "./matter.js";
import { MORE } from "./more.js";
export const SIMS = [pendulum, ramp, circuit, density, heating, ph, ...MORE];
export const simById = (id) => SIMS.find((s) => s.id === id);
