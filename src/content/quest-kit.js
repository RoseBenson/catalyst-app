// Small constructors for quest steps (kept apart so quest files can import them without circular imports).
export const S = (spec, say) => ({ t: "scan", spec, say });
export const Qs = (skill, say) => ({ t: "q", skill, say });
export const L = (sim, goal, say) => ({ t: "lab", sim, goal, say });
export const D = (prompt, opts, think) => ({ t: "pick", prompt, opts: opts.map(([t, g, why]) => ({ t, g, why })), think });
export const quest = (id, place, title, strand, band, brief, steps, reward = null) => ({ id, place, title, strand, band, brief, steps, reward });
