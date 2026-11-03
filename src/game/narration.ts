// Free browser narration or an optional recording. Playback is always user initiated.
import type { Narration } from "./content";

let currentAudio: HTMLAudioElement | null = null;
let currentUtterance: SpeechSynthesisUtterance | null = null;
let playback = 0;

export function narrationSupported(n?: Narration) {
  return typeof window !== "undefined" && (
    (Boolean(n?.audio) && typeof Audio !== "undefined") ||
    (typeof window.speechSynthesis?.speak === "function" && typeof SpeechSynthesisUtterance !== "undefined")
  );
}

export function stopNarration() {
  playback++;
  if (currentAudio) {
    currentAudio.onended = null;
    currentAudio.onerror = null;
    currentAudio.pause();
    currentAudio = null;
  }
  if (currentUtterance) {
    currentUtterance.onend = null;
    currentUtterance.onerror = null;
    currentUtterance = null;
    window.speechSynthesis.cancel();
  }
}

/** Returns false when no narration path is available. */
export function playNarration(n: Narration, onEnd: () => void): boolean {
  stopNarration();
  if (!narrationSupported(n)) return false;
  const token = playback;
  const finish = () => {
    if (token !== playback) return;
    stopNarration();
    onEnd();
  };
  const speak = (): boolean => {
    if (token !== playback) return false;
    if (!narrationSupported()) return false;
    const utterance = new SpeechSynthesisUtterance(n.text);
    currentUtterance = utterance;
    utterance.rate = 0.95;
    utterance.onend = finish;
    utterance.onerror = finish;
    try {
      window.speechSynthesis.speak(utterance);
      return true;
    } catch {
      finish();
      return false;
    }
  };
  if (n.audio && typeof Audio !== "undefined") {
    const audio = new Audio(n.audio);
    currentAudio = audio;
    let failed = false;
    const fallback = () => {
      if (token !== playback || failed) return;
      failed = true;
      audio.onended = null;
      audio.onerror = null;
      audio.pause();
      currentAudio = null;
      if (!speak()) finish();
    };
    audio.onended = finish;
    audio.onerror = fallback;
    try {
      void audio.play().catch(fallback);
    } catch {
      fallback();
    }
    return true;
  }
  return speak();
}
