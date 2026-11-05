import { useEffect, useState } from "react";
import type { SymbolId } from "./content";
import type { AdventureView, RewardView } from "./navigation";
import { initialChapterTwo, restoreChapterTwo, type ChapterTwoProgress } from "./chapterTwo";

export type Progress = {
  activeChapter: 1 | 2;
  chapterTwo: ChapterTwoProgress;
  viewedScreen: AdventureView | null;
  lastRewardScreen: RewardView | null;
  prologueComplete: boolean;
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
  rewardStage: "memory" | "drawer" | "phrase";
};

const KEY = "pumba-progress-v1";
export const initialProgress: Progress = {
  activeChapter: 1,
  chapterTwo: initialChapterTwo,
  viewedScreen: null,
  lastRewardScreen: null,
  prologueComplete: false,
  started: false, visited: [], clues: [], inventory: [], hintsUsed: 0,
  slots: [null, null, null, null], solved: false, sound: false,
  phraseAccepted: false, teaseAnswer: null, chapterComplete: false,
  rewardStage: "memory",
};

export function useProgress() {
  const [p, setP] = useState<Progress>(initialProgress);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        setP({
          ...initialProgress, ...saved,
          chapterTwo: restoreChapterTwo(saved.chapterTwo),
          // Saves from before the prologue keep their existing introduction/game position.
          prologueComplete: typeof saved?.prologueComplete === "boolean" ? saved.prologueComplete : true,
        });
      }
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
