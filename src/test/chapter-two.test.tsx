import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as D from "@/game/reply/session.mjs";
import { initialBoard } from "@/game/reply/engine.mjs";
import { arrangeRoute, advanceRoute, completeRoundTrip, completedSession, currentDelivery } from "./route-helpers";
import { Game } from "@/game/Game";
import { chapterTwo as C, rewardItem } from "@/game/content";
import { chapterTwoUnlocked, initialChapterTwo, restoreChapterTwo, solveDelivery } from "@/game/chapterTwo";
import { initialProgress, type Progress } from "@/game/useProgress";

const key = "pumba-progress-v1";
const earned: Progress = { ...initialProgress, prologueComplete: true, started: true, solved: true, phraseAccepted: true, teaseAnswer: 0, chapterComplete: true, viewedScreen: "complete", inventory: [rewardItem] };
const click = (name: string) => {
  const button = screen.getAllByRole("button", { name })[0];
  if (!button) throw new Error(`Missing button: ${name}`);
  fireEvent.click(button);
};
const saved = (): Progress => JSON.parse(localStorage.getItem(key) ?? "{}");
beforeEach(() => {
  localStorage.clear();
  vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.useRealTimers(); });

describe("Chapter 2 delivery rules", () => {
  it("requires full Chapter 1 ending including phrase, answer and completion", () => {
    expect(chapterTwoUnlocked(earned)).toBe(true);
    expect(chapterTwoUnlocked({ ...earned, chapterComplete: false })).toBe(false);
    expect(chapterTwoUnlocked({ ...earned, phraseAccepted: false })).toBe(false);
    expect(chapterTwoUnlocked({ ...earned, teaseAnswer: null })).toBe(false);
    expect(chapterTwoUnlocked({ ...earned, teaseAnswer: 99 })).toBe(false);
    for (const teaseAnswer of [0, 1, 2]) expect(chapterTwoUnlocked({ ...earned, teaseAnswer })).toBe(true);
  });
  it("awards fragment II exactly once, never on incorrect attempts", () => {
    expect(solveDelivery(initialChapterTwo).inventory).toEqual([]);
    const solved = solveDelivery({ ...initialChapterTwo, delivery: completedSession(D.newSession(()=>0)) });
    expect(solved.inventory).toEqual(["Map fragment II"]);
    expect(solveDelivery(solved).inventory).toEqual(["Map fragment II"]);
    expect(solved.solved).toBe(true);
  });
  it("restores old saves with defaults and blocks unearned completion screens", () => {
    expect(restoreChapterTwo()).toEqual(initialChapterTwo);
    expect(restoreChapterTwo({ screen: "complete", started: true }).screen).toBe("intro");
    expect(restoreChapterTwo({ screen: "success", solved: false }).screen).toBe("intro");
    expect(restoreChapterTwo({ started: true, selectedLine: 1, birthdayStop: 0, screen: "puzzle" })).toMatchObject({ screen: "puzzle", delivery: null });
  });
});

describe("Chapter 2 playable flow", () => {
  it("rejects forced Chapter 2 entry on an incomplete Chapter 1 save", () => {
    localStorage.setItem(key, JSON.stringify({ ...earned, chapterComplete: false, activeChapter: 2, viewedScreen: "room" }));
    render(<Game />);
    expect(screen.getByRole("button", { name: "Locked chest" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: C.monitor.label })).not.toBeInTheDocument();
  });
  it("solves, refreshes, rereads and returns without overwriting Chapter 1 or duplicating music", () => {
    localStorage.setItem(key, JSON.stringify(earned));
    const audio = vi.spyOn(window, "Audio");
    render(<Game />);
    click(C.enter); click(C.start);
    click("Keyboard note"); click("Close");
    click(C.monitor.label); vi.useFakeTimers(); click(C.run); advanceRoute();
    expect(saved().chapterTwo.solved).toBe(false); vi.useRealTimers();
    cleanup(); render(<Game />);
    expect(currentDelivery().remaining).toBe(1);
    arrangeRoute(); vi.useFakeTimers(); completeRoundTrip(); vi.useRealTimers();
    expect(saved().chapterTwo.solved).toBe(true);
    expect(saved().chapterTwo.inventory).toEqual(["Map fragment II"]);
    click(C.finishButton);
    expect(saved().chapterTwo.complete).toBe(true);
    cleanup(); render(<Game />);
    expect(saved().chapterTwo.screen).toBe("complete");
    const countBeforeRevisit = audio.mock.calls.length;
    click("Back to Goomba’s note"); click("Close");
    click(C.monitor.label); click("Close");
    click("🗺️ Voyage"); click("Chapter 1 mein wapas"); click("Voyage"); click(C.enter);
    expect(audio.mock.calls.length).toBe(countBeforeRevisit);
    expect(saved().inventory).toEqual([rewardItem]);
    expect(saved().phraseAccepted).toBe(true);
    expect(saved().chapterComplete).toBe(true);
    expect(saved().chapterTwo.inventory).toEqual(["Map fragment II"]);
    expect(saved().chapterTwo.visited).toEqual(["keyboard"]);
  }, 15_000);
  it("seals Goomba's letter on the opening note and opens it with her full wording", () => {
    localStorage.setItem(key, JSON.stringify(earned));
    render(<Game />);
    click(C.enter);
    expect(screen.getByText(C.dedication)).toBeInTheDocument();
    expect(screen.queryByText(/meri taraf bhi dekh lo/)).not.toBeInTheDocument();
    click(C.start);
    click(C.monitor.label);
    arrangeRoute(); vi.useFakeTimers(); completeRoundTrip(); vi.useRealTimers();
    expect(screen.getByText(/Mujhe teri yeh baat bohot pyaari/)).toBeInTheDocument();
    expect(screen.getByText(C.aside)).toBeInTheDocument();
    expect(screen.getByText(/Waise Pumba ji, Pikachu ko toh aapne reply de diya/)).toBeInTheDocument();
    expect(screen.getByText(C.signature)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: C.finishButton })).toBeEnabled();
  });
});