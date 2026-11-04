import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Game } from "@/game/Game";
import { chapterComplete, narration, phrase, rewardItem, solution, success, tease } from "@/game/content";
import { initialProgress, type Progress } from "@/game/useProgress";

const key = "pumba-progress-v1";
const saved = (): Progress => JSON.parse(localStorage.getItem(key)!);
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
// An old save from before the ending existed (no new fields).
const oldSolved = { started: true, visited: ["box"], clues: [], inventory: ["Captain's log", rewardItem], hintsUsed: 0, slots: solution, solved: true, sound: false };
function openChest() { localStorage.setItem(key, JSON.stringify(oldSolved)); render(<Game />); click("Locked chest"); }
const enter = (v: string) => { fireEvent.change(screen.getByLabelText(phrase.label), { target: { value: v } }); fireEvent.submit(screen.getByLabelText(phrase.label).closest("form")!); };

beforeEach(() => localStorage.clear());
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe("Chapter 1 ending", () => {
  it("rejects wrong phrases and accepts case/whitespace variants on an old solved save", () => {
    openChest();
    expect(screen.getByText(success.heading)).toBeInTheDocument();
    expect(screen.getByText(success.body)).toBeInTheDocument();
    expect(screen.getByText(success.drawer)).toBeInTheDocument();
    expect(screen.getByText(phrase.heading)).toBeInTheDocument();
    expect(screen.getByText(phrase.prompt)).toBeInTheDocument();
    expect(success.memoryPhoto).toBeUndefined();
    enter("chocolate");
    expect(screen.getByText(phrase.wrong)).toBeInTheDocument();
    expect(saved().phraseAccepted).toBe(false);
    enter("  goomba   is the\tCAPTAIN ");
    expect(screen.getByText(phrase.right)).toBeInTheDocument();
    expect(saved().phraseAccepted).toBe(true);
    expect(saved().inventory.filter((i) => i === rewardItem)).toHaveLength(1);
  });

  it("never reveals the phrase in the page or narration", () => {
    openChest();
    expect(document.body.textContent!.toUpperCase()).not.toContain(phrase.answer);
    expect((screen.getByLabelText(phrase.label) as HTMLInputElement).placeholder).toBe("");
    Object.values(narration).forEach((n) => expect(n.text.toUpperCase()).not.toContain(phrase.answer));
  });

  tease.options.forEach((o, i) => {
    it(`preserves a pre-existing saved option ${i} with the new Hinglish response`, () => {
      localStorage.setItem(key, JSON.stringify({ ...oldSolved, phraseAccepted: true, teaseAnswer: i }));
      render(<Game />); click("Locked chest");
      expect(screen.getByText(o.label)).toBeInTheDocument();
      expect(screen.getByText(o.response)).toBeInTheDocument();
      expect(saved().teaseAnswer).toBe(i);
      click(tease.continue);
      expect(screen.getByText(chapterComplete.body)).toBeInTheDocument();
    });
    it(`option ${i + 1} shows its response, continues, persists and restarts`, () => {
      openChest(); enter(phrase.answer);
      click(o.label);
      expect(screen.getByText(o.response)).toBeInTheDocument();
      expect(saved().teaseAnswer).toBe(i);
      click(tease.continue);
      expect(screen.getByText(chapterComplete.body)).toBeInTheDocument();
      expect(screen.getByText(chapterComplete.next, { exact: false })).toBeInTheDocument();
      cleanup(); render(<Game />); click("Locked chest");
      expect(screen.getByText(chapterComplete.body)).toBeInTheDocument();
      expect(saved().chapterComplete).toBe(true);
      click("Close");
      vi.spyOn(window, "confirm").mockReturnValue(true);
      click("Restart chapter");
      expect(saved()).toEqual(initialProgress);
    });
  });

  it("resumes at the teasing question after refresh", () => {
    openChest(); enter(phrase.answer);
    cleanup(); render(<Game />); click("Locked chest");
    expect(screen.getByText(tease.question)).toBeInTheDocument();
  });
});
