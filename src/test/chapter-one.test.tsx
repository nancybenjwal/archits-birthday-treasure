import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Game } from "@/game/Game";
import { intro, prologue, lockFeedback, hints, hotspots, objectControls, rewardItem, solution, success, symbols, type SymbolId } from "@/game/content";
import { initialProgress, type Progress } from "@/game/useProgress";

const key = "pumba-progress-v1";
const saved = (): Progress => JSON.parse(localStorage.getItem(key)!);
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const close = () => click("Close");
const place = (id: SymbolId) => click(`${symbols[id].emoji} ${symbols[id].label}`);
function start() {
  render(<Game />);
  click(prologue.continue);
  expect(screen.getByRole("heading", { name: intro.heading })).toBeInTheDocument();
  expect(screen.getByText(intro.body)).toBeInTheDocument();
  expect(screen.getByText(intro.dedication)).toBeInTheDocument();
  click(intro.cta);
}

beforeEach(() => localStorage.clear());
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe("Chapter 1 player flow", () => {
  it("provides labelled object buttons using the same exploration and chest actions", () => {
    start();
    objectControls.objects.forEach(({ id, label }) => {
      click(label);
      expect(screen.getByRole("heading", { name: hotspots[id].title })).toBeInTheDocument();
      close();
    });
    expect(saved().clues).toEqual(["c-archit", "c-nancy", "c-log"]);
    expect(saved().inventory).toEqual(["Captain's log"]);
    expect(saved().visited).toEqual(["archit", "nancy", "log", "box"]);
  });

  it("keeps keyboard focus inside dialogues and returns it after Escape", () => {
    start();
    const trigger = screen.getByRole("button", { name: "Open chest" });
    trigger.focus(); fireEvent.click(trigger);
    const dialog = screen.getByRole("dialog", { name: hotspots.box.title });
    expect(screen.getByRole("heading", { name: hotspots.box.title })).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: "Tab" });
    expect(screen.getByRole("button", { name: "Close" })).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: "Tab", shiftKey: true });
    expect(screen.getByRole("button", { name: /Try the lock/ })).toHaveFocus();
    fireEvent.keyDown(dialog, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("collects only discovered clues and never duplicates clues or the log", () => {
    start();
    click(/Notebook/);
    expect(screen.getByText("Nothing yet. Investigate the room.")).toBeInTheDocument();
    close();
    for (const id of ["nancy", "archit", "log"] as const) {
      for (let visit = 0; visit < 2; visit++) {
        click(hotspots[id].label);
        hotspots[id].dialogue.forEach((text) => expect(screen.getByText(text.replace(/\s+/g, " "))).toBeInTheDocument());
        close();
      }
      click(/Notebook/);
      expect(screen.getByText(hotspots[id].clue!.text, { exact: false })).toBeInTheDocument();
      close();
    }
    expect(saved().clues).toEqual(["c-nancy", "c-archit", "c-log"]);
    expect(saved().inventory).toEqual(["Captain's log"]);
  });

  it("rejects incomplete and wrong answers, prevents duplicate symbols, and allows corrections", () => {
    start(); click("Locked chest");
    click(/Try the lock/);
    expect(screen.getByRole("status")).toHaveTextContent(lockFeedback.incomplete);
    expect(saved().solved).toBe(false);
    place("duck");
    expect(screen.getByRole("button", { name: "🦆 Yellow duck" })).toBeDisabled();
    expect(saved().slots.filter((id) => id === "duck")).toHaveLength(1);
    place("flower"); place("mug"); place("cat");
    click(/Try the lock/);
    expect(screen.getByRole("status")).toHaveTextContent(lockFeedback.incorrect);
    expect(screen.getByRole("status")).toHaveTextContent("2 of 4 keepsakes are in the right slot.");
    expect(saved().solved).toBe(false);
    click(/Slot 1:/); click(/Slot 2:/);
    place("flower"); place("duck");
    expect(saved().slots).toEqual(solution);
    click(/Try the lock/);
    expect(screen.getByText(success.heading)).toBeInTheDocument();
    expect(screen.getByText(success.body)).toBeInTheDocument();
    expect(screen.queryByText(success.drawer)).not.toBeInTheDocument();
    expect(saved().solved).toBe(true);
    expect(saved().inventory).toEqual([rewardItem]);
    expect(screen.getByText("Opened ✓")).toHaveStyle({ left: "39.75%", top: "64.5%" });
    close(); click("Locked chest"); close();
    expect(saved().inventory).toEqual([rewardItem]);
    click(/Voyage/);
    expect(screen.getByText(/🔒 The next part of your voyage/)).toBeInTheDocument();
    expect(screen.getByText(/🔒 Finale: Messages from Your Crew/)).toBeInTheDocument();
    expect(document.querySelector("video, iframe")).toBeNull();
  });

  it("reveals exactly three hints progressively and retains them when reopened", () => {
    start(); click(/Hints/);
    hints.forEach((hint, i) => {
      expect(screen.queryByText(hint, { exact: false })).not.toBeInTheDocument();
      click(`Reveal hint ${i + 1}`);
      expect(screen.getByText(hint, { exact: false })).toBeInTheDocument();
      expect(saved().hintsUsed).toBe(i + 1);
    });
    expect(screen.queryByRole("button", { name: /Reveal hint/ })).not.toBeInTheDocument();
    close(); click(/Hints/);
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
  });

  it("restores all saved progress across remounts and resets progress while retaining sound preference", () => {
    const progress: Progress = {
      ...initialProgress, started: true, visited: ["nancy", "log", "box"],
      clues: ["c-nancy", "c-log"], inventory: ["Captain's log"], hintsUsed: 2,
      slots: ["flower", "duck", null, null], sound: true,
    };
    localStorage.setItem(key, JSON.stringify(progress));
    const first = render(<Game />);
    expect(saved()).toEqual(progress);
    expect(screen.getByRole("button", { name: "Toggle sound" })).toHaveTextContent("Sound effects on");
    first.unmount();
    const second = render(<Game />);
    expect(saved()).toEqual(progress);
    second.unmount();
    const solved = { ...progress, slots: solution, solved: true, inventory: ["Captain's log", rewardItem] };
    localStorage.setItem(key, JSON.stringify(solved));
    render(<Game />);
    expect(saved()).toEqual(solved);
    expect(screen.getByText("Opened ✓")).toBeInTheDocument();
    vi.spyOn(window, "confirm").mockReturnValue(false);
    click("Restart chapter");
    expect(saved()).toEqual(solved);
    vi.mocked(window.confirm).mockReturnValue(true);
    click("Restart chapter");
    expect(saved()).toEqual({ ...initialProgress, sound: true });
    expect(screen.getByRole("button", { name: prologue.continue })).toBeInTheDocument();
  });

  it("remains playable when saving is unavailable", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("Storage unavailable"); });
    start();
    click("Nancy figure");
    expect(screen.getByText(hotspots.nancy.title)).toBeInTheDocument();
  });

  it("continues exploring with sound enabled when Web Audio is unsupported", () => {
    start(); click("Toggle sound"); click("Nancy figure");
    expect(screen.getByText(hotspots.nancy.title)).toBeInTheDocument();
  });
});
