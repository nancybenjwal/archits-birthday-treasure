import { chapterTwo, tease } from "./content";
import type { Progress } from "./useProgress";

export type ChapterTwoScreen = "intro" | "desk" | "puzzle" | "success" | "complete";
export type ChapterTwoProgress = {
  screen: ChapterTwoScreen;
  started: boolean;
  visited: string[];
  hintsUsed: number;
  selectedLine: number | null;
  birthdayStop: number;
  solved: boolean;
  complete: boolean;
  inventory: string[];
};
export const initialChapterTwo: ChapterTwoProgress = {
  screen: "intro", started: false, visited: [], hintsUsed: 0, selectedLine: null,
  birthdayStop: 2, solved: false, complete: false, inventory: [],
};
export function chapterTwoUnlocked(p: Pick<Progress, "chapterComplete" | "phraseAccepted" | "teaseAnswer">) {
  return p.chapterComplete && p.phraseAccepted && tease.options.some((o) => o.id === p.teaseAnswer);
}
export function runDelivery(line: number | null, value: number) {
  const destination = chapterTwo.destinations[value] ?? "unknown";
  return { destination, ok: line === 1 && value === 1 };
}
export function solveDelivery(p: ChapterTwoProgress): ChapterTwoProgress {
  if (!runDelivery(p.selectedLine, p.birthdayStop).ok) return p;
  return { ...p, solved: true, screen: "success", inventory: p.inventory.includes(chapterTwo.reward) ? p.inventory : [...p.inventory, chapterTwo.reward] };
}
export function restoreChapterTwo(saved?: Partial<ChapterTwoProgress>): ChapterTwoProgress {
  const p = { ...initialChapterTwo, ...saved };
  const allowed = ["intro", ...(p.started ? ["desk", "puzzle"] : []), ...(p.solved ? ["success"] : []), ...(p.solved && p.complete ? ["complete"] : [])];
  return { ...p, screen: allowed.includes(p.screen) ? p.screen : "intro" };
}