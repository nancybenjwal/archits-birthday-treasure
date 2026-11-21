import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { arrangeRoute, advanceRoute, completeRoundTrip } from "./route-helpers";
import { Game } from "@/game/Game";
import { chapterTwo as C, crewMessages, intro, phrase, prologue, restartActions as R, rewardFlow, rewardItem, tease } from "@/game/content";
import { chapterTwoUnlocked, restoreChapterTwo } from "@/game/chapterTwo";
import { createInitialProgress, useProgress, type Progress } from "@/game/useProgress";
import { renderHook } from "@testing-library/react";

const key = "pumba-progress-v1", musicKey = "pumba-music-v1";
const saved = (): Progress => JSON.parse(localStorage.getItem(key)!);
const click = (name: string | RegExp) => {
  if(typeof name === "string" && name.startsWith("Restart") && !screen.queryByRole("button",{name})) {
    if(screen.queryByRole("dialog")) fireEvent.click(screen.getByRole("button",{name:"Close"}));
    fireEvent.click(screen.getByRole("button",{name:"⋯ Options"}));
  }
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
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks(); vi.useRealTimers(); audios.length = 0; });

describe("Chapter integration", () => {
  it("reveals only the next locked chapter and keeps completed chapters revisitable", () => {
    mount({...createInitialProgress(), started:true, prologueComplete:true, viewedScreen:"room"});
    click(/Voyage/);
    expect(screen.getByText("Pehle Chapter 1 complete kar, baby 💙")).toBeInTheDocument();
    expect(screen.getByText(/🔒 Pikachu ki special delivery/)).toBeInTheDocument();
    expect(screen.queryByText(/Goomba ki birthday tune/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Ek surprise abhi baaki hai/)).not.toBeInTheDocument();
    cleanup(); mount(ready()); click(/Voyage/);
    expect(screen.getByRole("button",{name:C.enter})).toBeEnabled();
    expect(screen.getByText("Pehle Chapter 2 complete kar, baby 💙")).toBeInTheDocument();
    expect(screen.getByRole("button",{name:"Chapter 1 mein wapas"})).toBeEnabled();
    expect(screen.queryByText(/Ek surprise abhi baaki hai/)).not.toBeInTheDocument();
    cleanup(); mount({...ready(),chapterTwo:retained()}); click(/Voyage/);
    expect(screen.getByRole("button",{name:"Goomba ki birthday tune 🎵"})).toBeEnabled();
    expect(screen.getByRole("button",{name:C.enter})).toBeEnabled();
    expect(screen.queryByText(/Ek surprise abhi baaki hai/)).not.toBeInTheDocument();
  });

  it("keeps the desk free of duplicate resume/hints and puts Opening note under Options",()=>{
    mount({...ready(),activeChapter:2,chapterTwo:{...createInitialProgress().chapterTwo,started:true,screen:"desk"}});
    expect(screen.queryByRole("button",{name:"Resume adventure"})).not.toBeInTheDocument();
    expect(screen.queryByRole("button",{name:/Hints/})).not.toBeInTheDocument();
    expect(screen.queryByText("Chit ke liye raasta banana hai, baby. 💛")).not.toBeInTheDocument();
    click("⋯ Options");click("Opening note");expect(screen.getByRole("button",{name:C.start})).toBeInTheDocument();click("Close");click(C.monitor.label);
    expect(screen.queryByText(/Goomba ke hints/)).not.toBeInTheDocument();fireEvent.click(screen.getByText("How to play"));
    C.rules.forEach(rule=>expect(screen.getByText(rule)).toBeInTheDocument());expect(C.rules).toHaveLength(3);
  });
  it("uses the map's Chapter 3 availability on completion without entering Chapter 3",()=>{
    mount({...ready(),activeChapter:2,chapterTwo:{...retained(),screen:"complete"}});
    expect(screen.queryByText(/🔒 Chapter 3/)).not.toBeInTheDocument();
    expect(screen.getByRole("button",{name:"Back to Goomba’s note"})).toHaveAttribute("title","Back to Goomba’s note");click("Back to Goomba’s note");
    expect(screen.getByRole("heading",{name:C.successHeading})).toBeInTheDocument();expect(screen.queryByText(C.delivered)).not.toBeInTheDocument();
    expect(screen.queryByRole("button",{name:/Desk pe wapas/})).not.toBeInTheDocument();click(C.finishButton);click(C.mapButton);
    expect(screen.getByRole("button",{name:"Goomba ki birthday tune 🎵"})).toBeEnabled();expect(saved().chapterTwo.inventory).toEqual([C.reward]);
  });

  it("keeps completed desk controls compact and recovers audio through Sound without replaying progress", () => {
    mount({ ...ready(), activeChapter: 2, chapterTwo: retained() });
    expect(screen.queryByRole("button", { name: "Resume adventure" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "← Chapter 1" })).not.toBeInTheDocument();
    expect(screen.getByText("Chapter 2 · Chit ka jawaab")).toBeInTheDocument();
    const sound = screen.getByRole("button", { name: "🔊 Sound" });
    sound.focus(); click("🔊 Sound"); click("Start / Resume music");
    fireEvent.change(screen.getByLabelText("Music volume"), { target: { value: "0.35" } });
    click("Mute music"); click("Toggle sound");
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(sound).toHaveFocus();
    click("🔊 Sound");
    expect(screen.getByLabelText("Music volume")).toHaveValue("0.35");
    expect(screen.getByLabelText("Mute music")).toHaveAttribute("aria-pressed", "true");
    expect(audios).toHaveLength(1);
    expect(audios[0]!.play).toHaveBeenCalledTimes(1);
    expect(audios[0]!.pause).not.toHaveBeenCalled();
    expect(saved().chapterTwo.complete).toBe(true);
  });
  it("resumes an unfinished Chapter 2 step separately from audio recovery", () => {
    mount({ ...ready(), activeChapter: 2, chapterTwo: { ...createInitialProgress().chapterTwo, started: true, screen: "desk" } });
    click(C.monitor.label);
    expect(screen.getByRole("button", { name: C.run })).toBeInTheDocument();
    expect(audios).toHaveLength(0);
    click("Close"); cleanup(); render(<Game />);
    click(C.monitor.label);
    expect(screen.getByRole("button", { name: C.run })).toBeInTheDocument();
  });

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
    click(prologue.continue); click(prologue.startAdventure); click(intro.cta); click(/Voyage/);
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
    expect(R.confirmEntire).toContain("All four chapters will reset");
    expect(saved()).toEqual({ ...createInitialProgress(), sound: true });
    expect(screen.getByText(prologue.caption)).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(musicKey)!)).toEqual({ muted: false, volume: 0.4 });
  });

  it("keeps Voyage exclusive, returns both ways to the Chapter 1 room, and maintains one music player", () => {
    mount(ready()); click("🔊 Sound"); click("Start / Resume music"); click("Close"); click(/Voyage/);
    expect(screen.getAllByRole("dialog")).toHaveLength(1); click(C.enter);
    expect(screen.getAllByRole("dialog")).toHaveLength(1);
    click(C.start); click("Keyboard note"); click("Close");
    const two = saved().chapterTwo;
    click(/Voyage/); click("Chapter 1 mein wapas"); expect(saved().viewedScreen).toBe("room");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    click(/Voyage/); click(C.enter); expect(saved().chapterTwo).toEqual(two);
    click(C.monitor.label);
    // Simulate Voyage while a persisted stage card is open: it must replace that card.
    fireEvent.click(screen.getByRole("button", { name: /Voyage/ }));
    expect(screen.getAllByRole("dialog")).toHaveLength(1);
    expect(screen.getByRole("heading", { name: "The Voyage" })).toHaveFocus();
    expect(screen.getByRole("button", { name: C.resume })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: C.enter })).not.toBeInTheDocument();
    click("Chapter 1 mein wapas");
    expect(saved().viewedScreen).toBe("room"); expect(saved().chapterComplete).toBe(true);
    expect(saved().chapterTwo.delivery).toEqual(two.delivery);
    expect(audios).toHaveLength(1); expect(audios[0]!.play).toHaveBeenCalledTimes(1); expect(audios[0]!.pause).not.toHaveBeenCalled();
  });

  it("keeps desk clues discoverable, shows neutral selection, and follows success → completion → map", () => {
    mount({ ...ready(), activeChapter: 2 }); click(C.start);
    expect(hotspot(C.clues[0]!.label).querySelector(".object-sparkle")).toBeInTheDocument();
    click(C.clues[0]!.label); click("Close");
    expect(hotspot(C.clues[0]!.label)).not.toHaveClass("hotspot-pulse");
    expect(hotspot(C.monitor.label).querySelector(".object-sparkle")).toBeInTheDocument();
    click(C.monitor.label); vi.useFakeTimers();
    click(C.run); advanceRoute(); expect(saved().chapterTwo.solved).toBe(false);
    expect(screen.getByText(C.firstFailure)).toBeInTheDocument();
    arrangeRoute(); completeRoundTrip(); vi.useRealTimers();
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
    click(C.monitor.label); click(C.finishButton); click("Back to Goomba’s note"); click("Close");
    expect(saved().chapterTwo.inventory).toEqual([C.reward]);
    expect(saved().chapterTwo.visited).toEqual([C.clues[0]!.id]);
  }, 15_000);

  it("reveals no finale sender names, previews or media in Voyage", () => {
    mount({...ready(), chapterTwo:retained()}); click(/Voyage/);
    expect(screen.queryByText(/Ek surprise abhi baaki hai/)).not.toBeInTheDocument();
    crewMessages.forEach((message) => expect(screen.queryByText(message.from)).not.toBeInTheDocument());
    expect(screen.queryByText(/Messages from Your Crew/)).not.toBeInTheDocument();
    expect(screen.getByRole("dialog").querySelector("video, iframe, img")).toBeNull();
  });

  it("recovers malformed JSON and unavailable storage while allowing in-memory play", () => {
    localStorage.setItem(key, "{broken");
    const view = renderHook(() => useProgress()); expect(view.result.current.p).toEqual(createInitialProgress()); view.unmount();
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw Error("Denied"); });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw Error("Quota"); });
    render(<Game />); click(prologue.continue); click(prologue.startAdventure); click(intro.cta);
    click("Talk to Goomba"); expect(screen.getByText("First Mate Nancy (figure)")).toBeInTheDocument();
  });
});
