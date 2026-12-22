// The skill list and the question maker. A seed always gives the same question, so a question can be rebuilt for checking and review.
import { rng } from "./rng.js";
import { A } from "./sk-a.js";
import { B } from "./sk-b.js";
import { STRANDS, BANDS } from "./world.js";
export { STRANDS, BANDS };
export const SKILLS = [...A, ...B];
export const skillById = (id) => SKILLS.find((s) => s.id === id);
export function makeQuestion(id, seed) {
  const s = skillById(id); if (!s) throw new Error("unknown skill " + id); const r = rng(seed); const q = s.gen(r); return { ...q, skill: id, seed };
}
export const skillsOf = (strand) => SKILLS.filter((s) => s.strand === strand);
