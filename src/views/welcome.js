// The first page: what Catalyst is, an honest note about review status, and nickname-only profiles. Contour lines of the island make the backdrop.
import { h, put, sv, icon, rich } from "../ui.js";
import { contourPath, heightGrid, SIZE } from "../gl/terrain.js";
import { PLACES } from "../world.js";
import { btn } from "./common.js";
function art() {
  const grid = heightGrid(64), s = sv("svg", { viewBox: `0 0 ${SIZE} ${SIZE}`, class: "hero-art", "aria-hidden": "true", focusable: "false" });
  [0, 8, 18, 30, 44, 58].forEach((l, i) => s.append(sv("path", { d: contourPath(l, 64, grid), class: `hc hc${i}` }))); for (const p of PLACES) s.append(sv("circle", { cx: p.x, cy: p.z, r: 9, class: "hd" })); return s;
}
export function welcome(root, ctx) {
  const S = ctx.S, list = S.profiles();
  const nick = h("input", { id: "nick", type: "text", maxlength: "16", autocomplete: "off", "aria-describedby": "nick-help", placeholder: "Your field name", class: "nick" });
  const go = () => { const p = S.addProfile(nick.value); ctx.say(`Welcome, ${p.nick}.`); ctx.chrome(); ctx.go("/world"); };
  put(root, h("div", { class: "welcome" },
    h("section", { class: "hero" }, art(), h("div", { class: "hero-copy" },
      h("p", { class: "kicker" }, "An open-world science discovery game"),
      h("h1", { tabindex: "-1" }, "Catalyst: ", h("span", { class: "grad" }, "learn science by finding it")),
      h("p", { class: "lede" }, "Arrive on a living research archipelago. Scan what you find, run experiments you control, and solve investigations that connect across twelve places. Calm, curious and non-violent."),
      h("div", { class: "hero-form card" },
        h("label", { for: "nick" }, "Choose a field name (no real names, please)"), nick, h("p", { id: "nick-help", class: "muted" }, "Only a nickname is kept, on this device. Nothing is sent anywhere."),
        btn("Begin fieldwork", go, "primary big", "compass")))),
    list.length ? h("section", { class: "card" }, h("h2", {}, "Researchers on this device"), h("ul", { class: "list" }, list.map((p) => h("li", {}, h("button", { type: "button", class: "btn secondary", onclick: () => { S.switchTo(p.id); ctx.chrome(); ctx.go("/world"); } }, icon("user"), h("span", {}, `Continue as ${p.nick}`)))))) : null,
    h("section", { class: "triple" },
      h("article", { class: "card feat" }, icon("scan", 28), h("h2", {}, "Explore and scan"), h("p", {}, "Roam a 3D island with a day and night cycle and weather. Aim your scanner at living things, rocks and clouds. Answer what you notice, and fill your Field Guide.")),
      h("article", { class: "card feat" }, icon("flask", 28), h("h2", {}, "Run real experiments"), h("p", {}, "Pendulums, ramps, circuits, density, heating curves and more. Predict, control variables, collect data, graph it, and judge how fair your test was.")),
      h("article", { class: "card feat" }, icon("telescope", 28), h("h2", {}, "Solve investigations"), h("p", {}, "Why is the reef bleaching? Can the station run on the island's own power? Earn instruments, a kayak, a rover and a glider as you go."))),
    h("aside", { class: "card note" }, h("h2", {}, "Honest status"), h("p", {}, rich("Everything in Catalyst is waiting for review by a teacher or scientist: the questions, specimens, quests and models. Nothing here has been approved yet, and it does not claim to match any national curriculum. The experiments are simplified models; see "), h("a", { href: "#/science" }, "where this science comes from"), "."))));
}
