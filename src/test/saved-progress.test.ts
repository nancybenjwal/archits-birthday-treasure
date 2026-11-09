import { initialRoute, routeSolution } from "@/game/routePuzzle";
import { describe, expect, it } from "vitest";
import { createInitialProgress, restartAdventure, restartChapterOne, restartChapterTwo, restoreProgress } from "@/game/useProgress";
import { createInitialChapterTwo, restoreChapterTwo } from "@/game/chapterTwo";
import { chapterTwo, rewardItem, solution } from "@/game/content";

const earned = () => ({ ...createInitialProgress(), started: true, prologueComplete: true, solved: true, phraseAccepted: true, teaseAnswer: 0, chapterComplete: true, slots: [...solution], inventory: [rewardItem] });

describe("Saved progress validation", () => {
  it.each([null, undefined, 42, "saved text", true, [], {}])("safely defaults non-record or empty data %j", (value) => {
    expect(restoreProgress(value)).toEqual(createInitialProgress());
    expect(restoreChapterTwo(value)).toEqual(createInitialChapterTwo());
  });

  it("preserves a valid two-chapter save and legacy Chapter 1 position", () => {
    const valid = { ...earned(), activeChapter: 2, viewedScreen: "phrase", lastRewardScreen: "memory", chapterTwo: { ...createInitialChapterTwo(), started: true, screen: "puzzle", board: [...routeSolution], visited: ["keyboard"], hintsUsed: 2 } };
    expect(restoreProgress(valid)).toEqual(valid);
    const legacy = restoreProgress({ started: true, visited: ["log"], clues: ["c-log"], inventory: ["Captain's log"], sound: true });
    expect(legacy).toMatchObject({ started: true, prologueComplete: true, visited: ["log"], clues: ["c-log"], inventory: ["Captain's log"], sound: true, activeChapter: 1, chapterTwo: createInitialChapterTwo() });
  });

  it("recovers invalid fields individually, deduplicates recognized IDs and clamps hints", () => {
    const p = restoreProgress({ started: true, activeChapter: "2", sound: "true", solved: "yes", phraseAccepted: 1, chapterComplete: [], prologueComplete: false,
      visited: ["log", "bad", "log", 7, "nancy"], clues: ["c-log", "c-log", "fake", null], inventory: [rewardItem, "Captain's log", "unknown", "Captain's log"], hintsUsed: 99,
      slots: ["flower", "flower", "bad", "cat"], viewedScreen: "complete", lastRewardScreen: "response", teaseAnswer: 99 });
    expect(p).toMatchObject({ activeChapter: 1, sound: false, solved: false, phraseAccepted: false, chapterComplete: false, prologueComplete: false,
      visited: ["log", "nancy"], clues: ["c-log"], inventory: ["Captain's log"], hintsUsed: 3, slots: ["flower", null, null, "cat"], viewedScreen: null, lastRewardScreen: null, teaseAnswer: null });
    for (const hintsUsed of [NaN, Infinity, 1.5, "2", null, -3]) expect(restoreProgress({ hintsUsed }).hintsUsed).toBe(0);
    for (const slots of [null, "duck", [], ["duck"], [null, null, null, null, null]]) expect(restoreProgress({ slots }).slots).toEqual([null, null, null, null]);
  });

  it("removes unearned completion/access while retaining Chapter 2 for later re-unlock", () => {
    const chapterTwoSave = { ...createInitialChapterTwo(), started: true, solved: true, complete: true, screen: "complete", visited: ["duck"], inventory: [chapterTwo.reward, chapterTwo.reward] };
    const locked = restoreProgress({ ...earned(), chapterComplete: false, activeChapter: 2, chapterTwo: chapterTwoSave });
    expect(locked.activeChapter).toBe(1);
    expect(locked.chapterTwo).toMatchObject({ screen: "complete", solved: true, complete: true, visited: ["duck"], inventory: [chapterTwo.reward] });
    expect(restoreProgress({ ...locked, chapterComplete: true, activeChapter: 2 }).activeChapter).toBe(2);
    expect(restoreProgress({ solved: false, phraseAccepted: true, teaseAnswer: 0, chapterComplete: true, viewedScreen: "complete" })).toMatchObject({ solved: false, chapterComplete: false, viewedScreen: null, inventory: [] });
  });

  it("validates Chapter 2 selections, booleans, clues, hints and earned fragments", () => {
    expect(restoreChapterTwo({ screen: "complete", started: "yes", solved: false, complete: true, selectedLine: 3, birthdayStop: -1, hintsUsed: 9, routeVersion: 1, visited: ["keyboard", "keyboard", "monitor", 1], inventory: [chapterTwo.reward] })).toEqual({ ...createInitialChapterTwo(), visited: ["keyboard"], hintsUsed: 3 });
    expect(restoreChapterTwo({ solved: true, complete: true, started: false, screen: "complete", selectedLine: "1", birthdayStop: "1", inventory: ["junk", chapterTwo.reward, chapterTwo.reward] })).toMatchObject({ screen: "complete", solved: true, complete: true, started: true, board: initialRoute(), inventory: [chapterTwo.reward] });
    for (const board of [null, [], ["bad"], ["NE", "NE", "NE", "NE", "NE"]]) expect(restoreChapterTwo({ routeVersion: 1, board }).board).toEqual(initialRoute());
    expect(restoreChapterTwo({ screen: "success", solved: false }).screen).toBe("intro");
    expect(restoreChapterTwo({ solved: true, inventory: [] }).inventory).toEqual([chapterTwo.reward]);
    expect(restoreProgress({ solved: true, inventory: [rewardItem, rewardItem] }).inventory).toEqual([rewardItem]);
  });

  it("creates independent reset objects and preserves only the intended chapter and sound preference", () => {
    const p = { ...earned(), sound: true, activeChapter: 2 as const, chapterTwo: restoreChapterTwo({ started: true, screen: "puzzle", visited: ["keyboard"], selectedLine: 1, birthdayStop: 0 }) };
    const one = restartChapterOne(p), two = restartChapterTwo(p), all = restartAdventure(p);
    expect(one).toEqual({ ...createInitialProgress(), sound: true, chapterTwo: p.chapterTwo });
    expect(one.chapterTwo).not.toBe(p.chapterTwo); expect(one.chapterTwo.visited).not.toBe(p.chapterTwo.visited);
    expect(two).toEqual({ ...p, chapterTwo: createInitialChapterTwo() });
    expect(all).toEqual({ ...createInitialProgress(), sound: true });
    one.visited.push("log"); one.chapterTwo.visited.push("duck");
    expect(p.chapterTwo.visited).toEqual(["keyboard"]);
    expect(createInitialProgress().visited).toEqual([]); expect(createInitialChapterTwo().visited).toEqual([]);
  });
});
