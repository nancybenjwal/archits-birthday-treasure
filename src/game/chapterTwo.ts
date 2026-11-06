import { chapterTwo, tease } from "./content";
import { boolean, hintCount, recognizedItems, record } from "./savedData";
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
export function createInitialChapterTwo(): ChapterTwoProgress {
  return { screen: "intro", started: false, visited: [], hintsUsed: 0, selectedLine: null,
    birthdayStop: 2, solved: false, complete: false, inventory: [] };
}
export const initialChapterTwo = createInitialChapterTwo();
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
export function restoreChapterTwo(saved?: unknown): ChapterTwoProgress {
  const data = record(saved);
  const solved = boolean(data['solved']);
  const complete = solved && boolean(data['complete']);
  const started = solved || boolean(data['started']);
  const allowed = ["intro", ...(started ? ["desk", "puzzle"] : []), ...(solved ? ["success"] : []), ...(complete ? ["complete"] : [])];
  return {
    screen: typeof data['screen'] === "string" && allowed.includes(data['screen']) ? data['screen'] as ChapterTwoScreen : "intro",
    started, solved, complete,
    visited: recognizedItems(data['visited'], chapterTwo.clues.map((clue) => clue.id)),
    hintsUsed: hintCount(data['hintsUsed'], chapterTwo.hints.length),
    selectedLine: data['selectedLine'] === 0 || data['selectedLine'] === 1 || data['selectedLine'] === 2 ? data['selectedLine'] : null,
    birthdayStop: data['birthdayStop'] === 0 || data['birthdayStop'] === 1 || data['birthdayStop'] === 2 ? data['birthdayStop'] : 2,
    inventory: solved ? [chapterTwo.reward] : [],
  };
}
