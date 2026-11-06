import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Game } from "@/game/Game";
import { chapterTwo as C, crewMessages, intro, lockedFinale, phrase, prologue, restartActions as R, rewardFlow, rewardItem, tease } from "@/game/content";
import { chapterTwoUnlocked, restoreChapterTwo } from "@/game/chapterTwo";
import { createInitialProgress, useProgress, type Progress } from "@/game/useProgress";
import { renderHook } from "@testing-library/react";

const key = "pumba-progress-v1", musicKey = "pumba-music-v1";
const saved = (): Progress => JSON.parse(localStorage.getItem(key)!);
const click = (name: string | RegExp) => {
  const dialog = screen.queryByRole("dialog");
  fireEvent.click((dialog ? within(dialog) : screen).getAllByRole("button", { name })[0]!);
};
const hotspot = (name: string) => screen.getAllByRole("button", { name }).find((button) => button.classList.contains("hotspot"))!;
const ready = (): Progress => ({ ...createInitialProgress(), prologueComplete: true, started: true, solved: true, phraseAccepted: true, teaseAnswer: 0, chapterComplete: true, viewedScreen: "room", inventory: [rewardItem], sound: true });
const retained = () => restoreChapterTwo({ started: true, screen: "desk", visited: ["keyboard", "duck"], hintsUsed: 2, selectedLine: 1, birthdayStop: 1, solved: true, complete: true });
const mount = (p: Progress) => { localStorage.setItem(key, JSON.stringify(p)); render(<Game />); };
const audios: { play: ReturnType<typeof vi.fn>; pause: ReturnType<typeof vi.fn> }[] = [];
beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal("Audio", vi.fn(function () { const audio = { play: vi.fn().mockResolvedValue(undefined), pause: vi.fn() }; audios.push(audio); return audio; }));
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks(); audios.length = 0; });

describe("Chapter integration", () => {
  it("restarts Chapter 1 only, retaining but relocking Chapter 2 until the full ending is completed again", () => {
    localStorage.setItem(musicKey, JSON.stringify({ muted: true, volume: 0.25 }));
    mount({ ...ready(), chapterTwo: retained() });
    const before = saved(); vi.spyOn(window, "confirm").mockReturnValue(false);
    click(R.chapterOne); expect(saved()).toEqual(before);
    expect(window.confirm).toHaveBeenCalledWith(R.confirmOne);
    vi.mocked(window.confirm).mockReturnValue(true); click(R.chapterOne);
    expect(saved().chapterTwo).toEqual(before.chapterTwo);
    expect(saved().sound).toBe(true); expect(chapterTwoUnlocked(saved())).toBe(false);
    expect(screen.getByText(prologue.caption)).toBeInTheDocument();
    click(prologue.continue); click(intro.cta); click(/Voyage/);
    expect(screen.queryByRole("button", { name: C.enter })).not.toBeInTheDocument(); click("Close");
    click("Open chest"); ["Red flower", "Yellow duck", "Red mug", "White cat"].forEach((name) => click(new RegExp(name))); click(/Try the lock/);
    click(rewardFlow.nextFromMemory); click(rewardFlow.drawerConfirmed);
    fireEvent.change(screen.getByLabelText(phrase.label), { target: { value: phrase.answer } }); click(phrase.button); click(tease.options[0]!.label); click(tease.continue);
    expect(chapterTwoUnlocked(saved())).toBe(true); click(C.enter);
    expect(saved().chapterTwo).toEqual(before.chapterTwo);
    expect(saved().activeChapter).toBe(2);
    expect(JSON.parse(localStorage.getItem(musicKey)!)).toEqual({ muted: true, volume: 0.25 });
  });

  it("restarts Chapter 2 only with confirmation, opening its note and keeping Chapter 1/audio", () => {
    localStorage.setItem(musicKey, JSON.stringify({ muted: true, volume: 0.6 }));
    mount({ ...ready(), activeChapter: 2, chapterTwo: retained() });
    const before = saved(); vi.spyOn(window, "confirm").mockReturnValue(false);
    click(R.chapterTwo); expect(saved()).toEqual(before);
    vi.mocked(window.confirm).mockReturnValue(true); click(R.chapterTwo);
    expect(window.confirm).toHaveBeenLastCalledWith(R.confirmTwo);
    const { chapterTwo: _, ...one } = saved(); const { chapterTwo: __, ...oldOne } = before;
    expect(one).toEqual(oldOne);
    expect(saved().chapterTwo).toEqual(createInitialProgress().chapterTwo);
    expect(screen.getByRole("dialog", { name: C.title })).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(musicKey)!)).toEqual({ muted: true, volume: 0.6 });
  });

  it.each([1, 2] as const)("confirms entire-adventure reset from Chapter %i, preserving audio preferences", (activeChapter) => {
    localStorage.setItem(musicKey, JSON.stringify({ muted: false, volume: 0.4 }));
    mount({ ...ready(), activeChapter, chapterTwo: retained() });
    const before = saved(); vi.spyOn(window, "confirm").mockReturnValue(false);
    click(R.entire); expect(saved()).toEqual(before);
    vi.mocked(window.confirm).mockReturnValue(true); click(R.entire);
    expect(window.confirm).toHaveBeenLastCalledWith(R.confirmEntire);
    expect(saved()).toEqual({ ...createInitialProgress(), sound: true });
    expect(screen.getByText(prologue.caption)).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(musicKey)!)).toEqual({ muted: false, volume: 0.4 });
  });

  it("keeps Voyage exclusive, returns both ways to the Chapter 1 room, and maintains one music player", () => {
    mount(ready()); click("Resume adventure"); click(/Voyage/);
    expect(screen.getAllByRole("dialog")).toHaveLength(1); click(C.enter);
    expect(screen.getAllByRole("dialog")).toHaveLength(1);
    click(C.start); click("Keyboard note"); click("Close");
    const two = saved().chapterTwo;
    click("← Chapter 1"); expect(saved().viewedScreen).toBe("room");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    click(/Voyage/); click(C.enter); expect(saved().chapterTwo).toEqual(two);
    click("Monitor: delivery bug");
    // Simulate Voyage while a persisted stage card is open: it must replace that card.
    fireEvent.click(screen.getByRole("button", { name: /Voyage/ }));
    expect(screen.getAllByRole("dialog")).toHaveLength(1);
    expect(screen.getByRole("heading", { name: "The Voyage" })).toHaveFocus();
    expect(screen.getByRole("button", { name: C.resume })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: C.enter })).not.toBeInTheDocument();
    click("Chapter 1 mein wapas");
    expect(saved().viewedScreen).toBe("room"); expect(saved().chapterComplete).toBe(true);
    expect(saved().chapterTwo.selectedLine).toBe(two.selectedLine);
    expect(audios).toHaveLength(1); expect(audios[0]!.play).toHaveBeenCalledTimes(1); expect(audios[0]!.pause).not.toHaveBeenCalled();
  });

  it("keeps desk clues discoverable, shows neutral selection, and follows success → completion → map", () => {
    mount({ ...ready(), activeChapter: 2 }); click(C.start);
    expect(hotspot(C.clues[0]!.label)).toHaveClass("hotspot-pulse");
    click(C.clues[0]!.label); click("Close");
    expect(hotspot(C.clues[0]!.label)).not.toHaveClass("hotspot-pulse");
    expect(hotspot(C.monitor.label)).toHaveClass("hotspot-pulse");
    click(C.monitor.label); click("Select line 1");
    expect(screen.getByRole("button", { name: "Select line 1" })).toHaveTextContent(C.selected);
    expect(screen.getByRole("button", { name: "Select line 1" })).not.toHaveTextContent("✓");
    click("▶ Run program"); expect(saved().chapterTwo.solved).toBe(false);
    expect(screen.getByRole("status")).toHaveTextContent(C.wrongLine);
    click("Select line 2"); click("Set birthdayStop to 1"); click("▶ Run program");
    expect(saved().chapterTwo.inventory).toEqual([C.reward]);
    expect(screen.queryByRole("button", { name: C.mapButton })).not.toBeInTheDocument();
    click(C.finishButton);
    expect(saved().chapterTwo.complete).toBe(true);
    screen.getByRole("button", { name: C.mapButton }).focus();
    click(C.mapButton);
    expect(screen.getAllByRole("dialog")).toHaveLength(1);
    expect(screen.getByRole("heading", { name: "The Voyage" })).toBeInTheDocument();
    expect(screen.getByText(new RegExp(`✅ ${C.title}`))).toBeInTheDocument();
    click(C.resume);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toHaveFocus();
    expect(hotspot(C.monitor.label)).not.toHaveClass("hotspot-pulse");
    click(C.monitor.label); click(C.finishButton); click("← Goomba ka note"); click("← Desk pe wapas");
    expect(saved().chapterTwo.inventory).toEqual([C.reward]);
    expect(saved().chapterTwo.visited).toEqual([C.clues[0]!.id]);
  });

  it("reveals no finale sender names, previews or media in Voyage", () => {
    mount(ready()); click(/Voyage/);
    expect(screen.getByText(lockedFinale)).toBeInTheDocument();
    crewMessages.forEach((message) => expect(screen.queryByText(message.from)).not.toBeInTheDocument());
    expect(screen.queryByText(/Messages from Your Crew/)).not.toBeInTheDocument();
    expect(screen.getByRole("dialog").querySelector("video, iframe, img")).toBeNull();
  });

  it("recovers malformed JSON and unavailable storage while allowing in-memory play", () => {
    localStorage.setItem(key, "{broken");
    let view = renderHook(() => useProgress()); expect(view.result.current.p).toEqual(createInitialProgress()); view.unmount();
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw Error("Denied"); });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw Error("Quota"); });
    render(<Game />); click(prologue.continue); click(intro.cta);
    click("Talk to Goomba"); expect(screen.getByText("First Mate Nancy (figure)")).toBeInTheDocument();
  });
});
