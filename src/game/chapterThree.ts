import { symbols, wins, type MusicSymbol } from "./sangeet/engine.mjs";
import { newLamps, tap, lit, type Lamps } from "./sangeet/lamps.mjs";
import { record, boolean, hintCount } from "./savedData";
import type { Progress } from "./useProgress";
import { chapterTwo, chapterThree as C } from "./content";
export type ChapterThreeProgress = {
  stage: "melody" | "door" | "lamps" | "success" | "complete";
  slots: (MusicSymbol | null)[];
  doorOpen: boolean;
  solvedMelody: MusicSymbol[] | null;
  hintsUsed: number;
  lamps: Lamps;
  diyasSolved: boolean;
  complete: boolean;
  inventory: string[];
};
export function createInitialChapterThree(): ChapterThreeProgress {
  return {
    stage: "melody",
    slots: [null, null, null, null, null],
    doorOpen: false,
    solvedMelody: null,
    hintsUsed: 0,
    lamps: newLamps(),
    diyasSolved: false,
    complete: false,
    inventory: [],
  };
}
export function chapterThreeUnlocked(p: Pick<Progress, "chapterTwo">) {
  return (
    p.chapterTwo.complete ||
    (p.chapterTwo.solved && p.chapterTwo.inventory.includes(chapterTwo.reward))
  );
}
export function finishLamps(p: ChapterThreeProgress): ChapterThreeProgress {
  if (!p.doorOpen || !lit(p.lamps)) return p;
  return { ...p, diyasSolved: true, stage: "success", inventory: [C.reward] };
}
export function restartDiyas(p: ChapterThreeProgress): ChapterThreeProgress {
  return p.doorOpen ? { ...p, stage: "lamps", lamps: newLamps() } : p;
}
export function restoreChapterThree(raw: unknown): ChapterThreeProgress {
  const d = record(raw),
    p = createInitialChapterThree();
  if (Array.isArray(d["slots"]) && d["slots"].length === 5) {
    const seen = new Set();
    p.slots = d["slots"].map((id) => {
      if (!symbols.some((s) => s.id === id) || seen.has(id)) return null;
      seen.add(id);
      return id as MusicSymbol;
    });
  }
  const earned = d["solvedMelody"];
  p.solvedMelody =
    Array.isArray(earned) && wins(earned)
      ? ([...earned] as MusicSymbol[])
      : wins(p.slots)
        ? ([...p.slots] as MusicSymbol[])
        : null;
  p.doorOpen = boolean(d["doorOpen"]) && p.solvedMelody !== null;
  p.hintsUsed = hintCount(d["hintsUsed"], 3);
  const history = record(d["lamps"])["history"];
  if (
    p.doorOpen &&
    Array.isArray(history) &&
    history.length <= 4 &&
    history.every((i) => Number.isInteger(i) && i >= 0 && i < 6)
  )
    p.lamps = history.reduce(tap, newLamps());
  // Earned rewards/completion survive a fresh replay attempt. Older saves earned
  // these through a winning history, their completion flag or the known reward.
  p.diyasSolved =
    p.doorOpen &&
    (lit(p.lamps) ||
      boolean(d["diyasSolved"]) ||
      boolean(d["complete"]) ||
      (Array.isArray(d["inventory"]) && d["inventory"].includes(C.reward)));
  p.complete = p.diyasSolved && boolean(d["complete"]);
  p.inventory = p.diyasSolved ? [C.reward] : [];
  const allowed = p.doorOpen
    ? [
        "melody",
        "door",
        "lamps",
        ...(p.diyasSolved ? ["success"] : []),
        ...(p.complete ? ["complete"] : []),
      ]
    : ["melody"];
  p.stage =
    typeof d["stage"] === "string" && allowed.includes(d["stage"])
      ? (d["stage"] as ChapterThreeProgress["stage"])
      : p.doorOpen
        ? "door"
        : "melody";
  return lit(p.lamps) && p.stage === "lamps" ? finishLamps(p) : p;
}
