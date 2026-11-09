import { chapterTwo, tease } from "./content";
import { boolean, hintCount, recognizedItems, record } from "./savedData";
import { initialRoute, traceRoute, validRoute, type RouteBoard } from "./routePuzzle";
import type { Progress } from "./useProgress";

export type ChapterTwoScreen = "intro" | "desk" | "puzzle" | "success" | "complete";
export type ChapterTwoProgress = {
  screen: ChapterTwoScreen;
  started: boolean;
  visited: string[];
  hintsUsed: number;
  routeVersion: 1;
  board: RouteBoard;
  solved: boolean;
  complete: boolean;
  inventory: string[];
};
export function createInitialChapterTwo(): ChapterTwoProgress {
  return { screen: "intro", started: false, visited: [], hintsUsed: 0, routeVersion: 1, board: initialRoute(), solved: false, complete: false, inventory: [] };
}
export const initialChapterTwo = createInitialChapterTwo();
export function chapterTwoUnlocked(p: Pick<Progress, "chapterComplete" | "phraseAccepted" | "teaseAnswer">) {
  return p.chapterComplete && p.phraseAccepted && tease.options.some((o) => o.id === p.teaseAnswer);
}
export function solveDelivery(p: ChapterTwoProgress): ChapterTwoProgress {
  if (!traceRoute(p.board).ok) return p;
  return { ...p, solved: true, screen: "success", inventory: [...new Set([...p.inventory, chapterTwo.reward])] };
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
    hintsUsed: data['routeVersion'] === 1 ? hintCount(data['hintsUsed'], chapterTwo.hints.length) : 0,
    routeVersion: 1,
    board: data['routeVersion'] === 1 && validRoute(data['board']) ? [...data['board']] : initialRoute(),
    inventory: solved ? [chapterTwo.reward] : [],
  };
}
