// The enlarged map frame, with no DOM: which kind of "enlarged" it is in and how that changes. "api" is the browser's real Fullscreen API,
// "css" is a fixed-position frame covering the page (used where the Fullscreen API is missing, such as iPhones, or when it is refused), "off" is the
// normal page. The controller turns these states into classes, focus and scroll locking.
/** Can this element use the real Fullscreen API on this document? */
export const supportsApi = (el, doc) => !!el && typeof el.requestFullscreen === "function" && doc?.fullscreenEnabled !== false;
/**
 * state: "off" | "api" | "css".
 * events: { type: "enter", api } to enlarge (api says whether the Fullscreen API will be tried), "denied" when the browser refuses it,
 * { type: "change", active } when the browser's fullscreen state changes by itself (Escape, a swipe), "exit" and "escape" to close.
 */
export function fullReduce(state, ev) {
  switch (ev?.type) {
    case "enter": return state !== "off" ? state : ev.api ? "api" : "css";
    case "denied": return state === "api" ? "css" : state;
    case "change": return state === "api" && !ev.active ? "off" : state;
    case "exit": case "escape": return "off";
    default: return state;
  }
}
export const isFull = (state) => state !== "off";
/** The page must not scroll behind an enlarged map. */
export const locksScroll = (state) => state !== "off";
/** The words on the enlarge button for each state. */
export const enlargeLabel = (state) => (isFull(state) ? "Close the big map" : "Enlarge the map");
/** Where Tab goes next inside a trapped frame: wraps from the last control to the first and back. `i` is the focused index, `n` how many there are. */
export const trapNext = (i, n, back = false) => (n <= 0 ? -1 : back ? (i <= 0 ? n - 1 : i - 1) : i >= n - 1 ? 0 : i + 1);
