// Screen-reader announcements and the optional read-aloud voice. Speech uses only the voice already on the device, in English, and only when the browser has one.
let region = null;
export function mountLive(el) { region = el; }
export function announce(msg) { if (!region) return; region.textContent = ""; setTimeout(() => { if (region) region.textContent = msg; }, 30); }
export const canSpeak = () => typeof speechSynthesis !== "undefined" && typeof SpeechSynthesisUtterance !== "undefined" && speechSynthesis.getVoices?.().some((v) => /^en/i.test(v.lang)) !== false;
export function speak(text) {
  if (!canSpeak()) return false; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = "en-GB"; const v = speechSynthesis.getVoices().find((x) => /^en/i.test(x.lang)); if (v) u.voice = v; u.rate = 0.95; speechSynthesis.speak(u); return true; } catch { return false; }
}
export const stopSpeech = () => { try { speechSynthesis?.cancel(); } catch { /* none */ } };
