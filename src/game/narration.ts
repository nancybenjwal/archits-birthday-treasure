// Optional personal recordings only. Never synthesize speech or autoplay.
import type { Narration } from "./content";

let currentAudio: HTMLAudioElement | null = null;
let playback = 0;

export function narrationSupported(n?: Narration) {
  return typeof window !== "undefined" && Boolean(n?.audio) && typeof Audio !== "undefined";
}

export function stopNarration() {
  playback++;
  if (currentAudio) {
    currentAudio.onended = null;
    currentAudio.onerror = null;
    currentAudio.pause();
    currentAudio = null;
  }
}

/** Called only by a deliberate click on a configured personal message. */
export function playNarration(n: Narration, onEnd: () => void): boolean {
  stopNarration();
  if (!narrationSupported(n)) return false;
  const token = playback;
  const finish = () => {
    if (token !== playback) return;
    stopNarration();
    onEnd();
  };
  try {
    currentAudio = new Audio(n.audio);
    currentAudio.onended = finish;
    currentAudio.onerror = finish;
    void currentAudio.play().catch(finish);
    return true;
  } catch {
    finish();
    return false;
  }
}
