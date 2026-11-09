import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Game } from "@/game/Game";
import { chapterTwo as C, rewardItem } from "@/game/content";
import { createInitialProgress, type Progress } from "@/game/useProgress";
import { createInitialChapterTwo, restoreChapterTwo, solveDelivery } from "@/game/chapterTwo";
import { coordinate, initialRoute, rotatePath, routeSolution, traceRoute, type Path } from "@/game/routePuzzle";
import { arrangeRoute, advanceRoute, routeClick as click } from "./route-helpers";
const key = "pumba-progress-v1";
const saved = (): Progress => JSON.parse(localStorage.getItem(key)!);
const ready = () => ({ ...createInitialProgress(), started: true, prologueComplete: true, solved: true, phraseAccepted: true, teaseAnswer: 0, chapterComplete: true, inventory: [rewardItem], activeChapter: 2, chapterTwo: { ...createInitialChapterTwo(), started: true, screen: "puzzle" } });
beforeEach(() => localStorage.clear());
afterEach(() => { cleanup(); vi.useRealTimers(); });
describe("Verified route board", () => {
  it("exhaustively admits exactly one solution across all 2,560 visually distinct arrangements", () => {
    const corners: Path[] = ["NE", "ES", "SW", "NW"], straights: Path[] = ["NS", "EW"];
    const wins: Path[][] = []; const counts: Record<string, number> = {}; let tested = 0;
    for (let a = 0; a < 5; a++) for (let b = a + 1; b < 5; b++) {
      const choices = Array.from({ length: 5 }, (_, i) => i === a || i === b ? straights : corners);
      const visit = (prefix: Path[]) => {
        if (prefix.length < 5) { for (const path of choices[prefix.length]!) visit([...prefix, path]); return; }
        tested++; const result = traceRoute(prefix); counts[result.reason] = (counts[result.reason] ?? 0) + 1;
        if (result.ok) wins.push(prefix);
      }; visit([]);
    }
    expect(tested).toBe(2560); expect(wins).toEqual([routeSolution]);
    expect(counts).toEqual({ connection: 2047, blocked: 496, gate: 16, delivered: 1 });
  });
  it("matches the exact solved route and collects the envelope before opening the gate", () => {
    const result = traceRoute(routeSolution);
    expect(result.steps.map((s) => coordinate(s.cell))).toEqual(["A1", "B1", "C1", "D1", "D2", "C2", "B2", "B3", "A3", "A4", "B4", "C4", "C3", "D3", "D4"]);
    expect(result.steps[3]).toMatchObject({ envelope: true, gateOpen: false });
    expect(result.steps[8]).toMatchObject({ envelope: true, gateOpen: true });
    expect(result.ok).toBe(true);
  });
  it("starts with an envelope pickup then a gate failure at C4; invalid paths cannot earn rewards", () => {
    expect(traceRoute(initialRoute())).toMatchObject({ ok: false, reason: "gate", location: "C4" });
    const bad = initialRoute(); bad[0] = "NS";
    expect(traceRoute(bad)).toMatchObject({ ok: false, reason: "connection", location: "B1" });
    expect(solveDelivery(createInitialChapterTwo()).inventory).toEqual([]);
    const earned = solveDelivery({ ...createInitialChapterTwo(), board: [...routeSolution] });
    expect(solveDelivery(earned).inventory).toEqual([C.reward]);
    expect(rotatePath("NW", false)).toBe("SW"); expect(rotatePath("EW", true)).toBe("NS");
  });
  it("migrates unfinished legacy progress safely and preserves legacy solved/completed rewards", () => {
    expect(restoreChapterTwo({ started: true, screen: "puzzle", selectedLine: 1, birthdayStop: 1, hintsUsed: 3, visited: ["duck"] })).toMatchObject({ board: initialRoute(), hintsUsed: 0, screen: "puzzle", visited: ["duck"] });
    for (const screen of ["success", "complete"]) expect(restoreChapterTwo({ solved: true, complete: screen === "complete", screen, inventory: [C.reward, C.reward] })).toMatchObject({ solved: true, screen, inventory: [C.reward] });
    const valid = { ...createInitialChapterTwo(), board: [...routeSolution], hintsUsed: 2 };
    expect(restoreChapterTwo(valid)).toEqual(valid);
  });
});
describe("Route controls and interrupted attempts", () => {
  it("keeps detailed rules expandable and reflects pickup, switch activation and gate opening", () => {
    localStorage.setItem(key, JSON.stringify({ ...ready(), chapterTwo: { ...createInitialChapterTwo(), started: true, screen: "puzzle", board: [...routeSolution] } })); render(<Game />);
    expect(screen.getByText(C.mission)).toBeInTheDocument();
    C.steps.forEach((step) => expect(screen.getByText(step)).toBeInTheDocument());
    expect(screen.getByText("Kaise khelein?")).toHaveAttribute("tabindex", "0");
    const help = screen.getByText("Kaise khelein?").closest("details")!;
    expect(help).not.toHaveAttribute("open"); fireEvent.click(screen.getByText("Kaise khelein?")); expect(help).toHaveAttribute("open");
    expect(document.body.textContent).not.toContain("Temporary lightning courier");
    expect(screen.getByRole("img", { name: "Gate closed" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Envelope waiting" })).toBeInTheDocument();
    vi.useFakeTimers(); click(C.run);
    for (let i = 0; i < 3; i++) act(() => vi.advanceTimersByTime(500));
    expect(screen.getByRole("img", { name: "Envelope collected" })).toHaveClass("route-pop");
    for (let i = 0; i < 5; i++) act(() => vi.advanceTimersByTime(500));
    expect(screen.getByRole("img", { name: "Switch on" })).toHaveClass("route-pop");
    expect(screen.getByRole("img", { name: "Gate open" })).toBeInTheDocument();
    advanceRoute(); expect(screen.getByRole("img", { name: "Hearts celebrating the delivery" })).toBeInTheDocument();
    expect(saved().chapterTwo.inventory).toEqual([C.reward]);
  });
  it("cancels swaps, stops without awarding, retains edits after close and refresh, then retries successfully", () => {
    localStorage.setItem(key, JSON.stringify(ready())); render(<Game />);
    click(/^Tile 2,/); click("Swap"); expect(screen.getByText("Choose another tile to swap")).toBeInTheDocument(); click("Cancel swap");
    expect(saved().chapterTwo.board).toEqual(initialRoute());
    vi.useFakeTimers(); click(C.run); expect(screen.getByRole("button", { name: "Stop" })).toBeEnabled();
    expect(screen.getByRole("button", { name: /^Tile 2,/ })).toBeDisabled();
    click("Stop"); advanceRoute(); expect(saved().chapterTwo.solved).toBe(false);
    click(C.run); advanceRoute(); expect(screen.getByText(/C4:/).parentElement).toHaveTextContent(C.failures.gate);
    expect(saved().chapterTwo.board).toEqual(initialRoute());
    arrangeRoute(); click("Close"); click(C.monitor.label);
    expect(saved().chapterTwo.board).toEqual(routeSolution);
    cleanup(); render(<Game />); expect(saved().chapterTwo.board).toEqual(routeSolution);
    click(C.run); click("Close"); advanceRoute(); expect(saved().chapterTwo.solved).toBe(false);
    click(C.monitor.label); click(C.run); advanceRoute();
    expect(saved().chapterTwo.inventory).toEqual([C.reward]); expect(screen.getByText(/Mujhe tumhari yeh baat bohot pyaari/)).toBeInTheDocument();
  }, 15_000);
});
