import { useEffect, useState } from "react";
import type { SymbolId } from "./content";

export type Progress = {
  started: boolean;
  visited: string[];
  clues: string[];
  inventory: string[];
  hintsUsed: number;
  slots: (SymbolId | null)[];
  solved: boolean;
  sound: boolean;
  phraseAccepted: boolean;
  teaseAnswer: number | null;
  chapterComplete: boolean;
};

const KEY = "pumba-progress-v1";
export const initialProgress: Progress = {
  started: false, visited: [], clues: [], inventory: [], hintsUsed: 0,
  slots: [null, null, null, null], solved: false, sound: false,
  phraseAccepted: false, teaseAnswer: null, chapterComplete: false,
};

export function useProgress() {
  const [p, setP] = useState<Progress>(initialProgress);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setP({ ...initialProgress, ...JSON.parse(raw) });
    } catch { /* ignore */ }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) {
      try {
        localStorage.setItem(KEY, JSON.stringify(p));
      } catch { /* Continue playing in memory if browser storage is unavailable. */ }
    }
  }, [p, loaded]);
  const reset = () => setP({ ...initialProgress, sound: p.sound });
  return { p, setP, reset, loaded };
}
