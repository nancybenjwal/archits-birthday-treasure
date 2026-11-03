// Temporary free narration: browser speechSynthesis, or a recorded audio
// file when one is configured in content.ts. No APIs, no autoplay.
import type { Narration } from "./content";

let currentAudio: HTMLAudioElement | null = null;

export function narrationSupported() {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function stopNarration() {
  if (narrationSupported()) window.speechSynthesis.cancel();
  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }
}

/** Returns false when no narration path is available. */
export function playNarration(n: Narration, onEnd: () => void): boolean {
  stopNarration();
  if (n.audio) {
    currentAudio = new Audio(n.audio);
    currentAudio.onended = onEnd;
    currentAudio.onerror = onEnd;
    void currentAudio.play().catch(onEnd);
    return true;
  }
  if (!narrationSupported()) return false;
  const u = new SpeechSynthesisUtterance(n.text);
  u.rate = 0.95;
  u.onend = onEnd;
  u.onerror = onEnd;
  window.speechSynthesis.speak(u);
  return true;
}
