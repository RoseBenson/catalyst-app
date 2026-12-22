// Registers the service worker so the whole game works with no connection after the first visit. It only runs on a secure page or localhost.
export function mountOffline() {
  if (!("serviceWorker" in navigator)) return; const ok = location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1"; if (!ok) return;
  window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}
