import {chapterFourUnlocked,createInitialChapterFour,restoreChapterFour,type ChapterFourProgress} from './chapterFour';
import {chapterThreeUnlocked,createInitialChapterThree,restoreChapterThree,type ChapterThreeProgress} from './chapterThree';
import { useEffect, useState } from "react";
import { hints, hotspots, rewardItem, solution, symbols, tease, type SymbolId } from "./content";
import { isAdventureView, isEarnedRewardView, viewedScreen, type AdventureView, type RewardView } from "./navigation";
import { chapterTwoUnlocked, createInitialChapterTwo, restoreChapterTwo, serializeChapterTwo, type ChapterTwoProgress } from "./chapterTwo";

import { boolean, hintCount, recognizedItems, record } from "./savedData";

export type Progress = {
  activeChapter: 1 | 2 | 3 | 4;
  chapterFour: ChapterFourProgress;
  chapterThree: ChapterThreeProgress;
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
export function createInitialProgress(): Progress {
  return {
    activeChapter: 1, chapterFour: createInitialChapterFour(), chapterThree: createInitialChapterThree(), chapterTwo: createInitialChapterTwo(), viewedScreen: null,
    lastRewardScreen: null, prologueComplete: false, started: false,
    visited: [], clues: [], inventory: [], hintsUsed: 0,
    slots: [null, null, null, null], solved: false, sound: false,
    phraseAccepted: false, teaseAnswer: null, chapterComplete: false, rewardStage: "memory",
  };
}
export const initialProgress = createInitialProgress();

export function restoreProgress(saved: unknown): Progress {
  const data = record(saved);
  const p = createInitialProgress();
  if (!Object.keys(data).length) return p;
  p.started = boolean(data['started']);
  p.solved = boolean(data['solved']);
  p.started = p.started || p.solved;
  p.sound = boolean(data['sound']);
  p.prologueComplete = boolean(data['prologueComplete'], true); // Legacy saves keep their intro/game position.
  p.visited = recognizedItems(data['visited'], Object.keys(hotspots));
  p.clues = recognizedItems(data['clues'], Object.values(hotspots).flatMap((h) => h.clue ? [h.clue.id] : []));
  p.inventory = recognizedItems(data['inventory'], [...Object.values(hotspots).flatMap((h) => h.item ? [h.item] : []), rewardItem]);
  if (!p.solved) p.inventory = p.inventory.filter((item) => item !== rewardItem);
  else if (!p.inventory.includes(rewardItem)) p.inventory.push(rewardItem);
  p.hintsUsed = hintCount(data['hintsUsed'], hints.length);
  const slots = data['slots'];
  if (Array.isArray(slots) && slots.length === solution.length) {
    const used = new Set<string>();
    p.slots = slots.map((slot) => {
      if (typeof slot !== "string" || !Object.hasOwn(symbols, slot) || used.has(slot)) return null;
      used.add(slot); return slot as SymbolId;
    });
  }
  p.phraseAccepted = p.solved && boolean(data['phraseAccepted']);
  p.teaseAnswer = p.solved && tease.options.some((option) => option.id === data['teaseAnswer']) ? data['teaseAnswer'] as number : null;
  p.chapterComplete = p.phraseAccepted && p.teaseAnswer !== null && boolean(data['chapterComplete']);
  p.rewardStage = p.solved && (data['rewardStage'] === "drawer" || data['rewardStage'] === "phrase") ? data['rewardStage'] : "memory";
  p.lastRewardScreen = isEarnedRewardView(p, data['lastRewardScreen']) ? data['lastRewardScreen'] : null;
  p.viewedScreen = isAdventureView(data['viewedScreen']) ? data['viewedScreen'] : null;
  if (p.viewedScreen !== null && viewedScreen(p) !== p.viewedScreen) p.viewedScreen = null;
  p.chapterTwo = restoreChapterTwo(data['chapterTwo']);
  p.chapterThree = restoreChapterThree(data['chapterThree']);
  p.chapterFour = restoreChapterFour(data['chapterFour']);
  p.activeChapter = data['activeChapter'] === 4 && chapterFourUnlocked(p) ? 4 : data['activeChapter'] === 3 && chapterThreeUnlocked(p) ? 3 : data['activeChapter'] === 2 && chapterTwoUnlocked(p) ? 2 : 1;
  return p;
}

export function restartChapterOne(p: Progress): Progress {
  return { ...createInitialProgress(), sound: p.sound, chapterTwo: restoreChapterTwo(p.chapterTwo), chapterThree: restoreChapterThree(p.chapterThree), chapterFour: restoreChapterFour(p.chapterFour) };
}
export function restartChapterTwo(p: Progress): Progress {
  return { ...p, activeChapter: chapterTwoUnlocked(p) ? 2 : 1, chapterTwo: createInitialChapterTwo() };
}
export function restartAdventure(p: Progress): Progress {
  return { ...createInitialProgress(), sound: p.sound };
}

export function useProgress(storageKey = KEY) {
  const [p, setP] = useState<Progress>(createInitialProgress);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        setP(restoreProgress(JSON.parse(raw)));
      }
    } catch { /* ignore */ }
    setLoaded(true);
  }, [storageKey]);
  useEffect(() => {
    if (loaded) {
      try {
        localStorage.setItem(storageKey, JSON.stringify({ ...p, chapterTwo: serializeChapterTwo(p.chapterTwo) }));
      } catch { /* Continue playing in memory if browser storage is unavailable. */ }
    }
  }, [p, loaded, storageKey]);
  return {
    p, setP, loaded,
    resetChapterOne: () => setP(restartChapterOne),
    resetChapterTwo: () => setP(restartChapterTwo),
    resetAdventure: () => setP(restartAdventure),
  };
}
