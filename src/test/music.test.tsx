import { act, cleanup, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Game } from "@/game/Game";
import { intro, prologue, backgroundMusic, rewardFlow, phrase, tease } from "@/game/content";
import { useBackgroundMusic } from "@/game/useBackgroundMusic";
import { initialProgress } from "@/game/useProgress";

const audios: { src?: string; preload?: string; play: ReturnType<typeof vi.fn>; pause: ReturnType<typeof vi.fn>; loop: boolean; muted: boolean; volume: number; onerror: (() => void) | null }[] = [];
const track = backgroundMusic.src;
const key = "pumba-music-v1";
const click = (name: string | RegExp) => {
  if(typeof name === "string" && name.startsWith("Restart") && !screen.queryByRole("button",{name})) {
    if(screen.queryByRole("dialog")) fireEvent.click(screen.getByRole("button",{name:"Close"}));
    fireEvent.click(screen.getByRole("button",{name:"⋯ Options"}));
  }
  fireEvent.click(screen.getByRole("button", { name }));
};
beforeEach(() => {
  localStorage.clear();
  backgroundMusic.src = track;
  vi.stubGlobal("Audio", vi.fn(function () {
    const audio = { play: vi.fn().mockResolvedValue(undefined), pause: vi.fn(), loop: false, muted: false, volume: 1, onerror: null };
    audios.push(audio); return audio;
  }));
});
afterEach(() => { cleanup(); backgroundMusic.src = track; vi.unstubAllGlobals(); vi.restoreAllMocks(); audios.length = 0; });

describe("Background music", () => {
  it("uses one player for a bounded victory cue and restores its background position", async () => {
    vi.useFakeTimers();
    try {
      const {result}=renderHook(()=>useBackgroundMusic(track));
      act(()=>result.current.start());
      const player=audios[0]! as typeof audios[number] & {currentTime:number};player.currentTime=12;
      act(()=>result.current.pause());act(()=>result.current.playCue(5));
      expect(audios).toHaveLength(1);expect(player.loop).toBe(false);expect(player.currentTime).toBe(0);
      await act(async()=>{await vi.advanceTimersByTimeAsync(5000);});
      expect(result.current.playing).toBe(false);expect(player.currentTime).toBe(12);
      act(()=>result.current.start());expect(player.loop).toBe(true);expect(audios).toHaveLength(1);
      act(()=>result.current.toggleMute());act(()=>result.current.pause());
      const count=player.play.mock.calls.length;act(()=>result.current.playCue(5));expect(player.play).toHaveBeenCalledTimes(count);
    } finally {vi.useRealTimers();}
  });

  it("starts one looping track only on mission click, then pauses and resumes the same player", () => {
    render(<Game />);
    expect(Audio).not.toHaveBeenCalled();
    click(prologue.continue); click(prologue.startAdventure); click(intro.cta);
    expect(audios).toHaveLength(1);
    expect(audios[0]!.loop).toBe(true);
    expect(audios[0]!.volume).toBe(0.15);
    expect(audios[0]!.preload).toBe("metadata");
    expect(audios[0]!.src).toBe("/audio/emotional_piano.ogg");
    expect(audios[0]!.play).toHaveBeenCalledTimes(1);
    click("🔊 Sound"); click("Pause music"); expect(audios[0]!.pause).toHaveBeenCalled();
    click("Start / Resume music");
    expect(audios).toHaveLength(1); expect(audios[0]!.play).toHaveBeenCalledTimes(2);
  });

  it("saves mute and volume separately from sound effects and restores without autoplay", () => {
    const view = render(<Game />); click(prologue.continue); click(prologue.startAdventure); click(intro.cta); click("🔊 Sound"); click("Mute music");
    fireEvent.change(screen.getByRole("slider", { name: "Music volume" }), { target: { value: "0.65" } });
    expect(audios[0]!.muted).toBe(true); expect(audios[0]!.volume).toBe(0.65);
    expect(JSON.parse(localStorage.getItem(key)!)).toEqual({ muted: true, volume: 0.65 });
    click("Toggle sound"); expect(audios[0]!.muted).toBe(true);
    expect(JSON.parse(localStorage.getItem("pumba-progress-v1")!).sound).toBe(true);
    view.unmount(); expect(audios[0]!.pause).toHaveBeenCalled();
    render(<Game />);
    expect(audios).toHaveLength(1);
    click("🔊 Sound");
    expect(screen.getByRole("button", { name: "Mute music" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("slider")).toHaveValue("0.65");
    click("Start / Resume music");
    expect(audios[1]!.volume).toBe(0.65); expect(audios[1]!.muted).toBe(true);
  });

  it("does not overlap repeated start requests, even while playback is pending", () => {
    const { result } = renderHook(() => useBackgroundMusic("/track.mp3"));
    act(() => { result.current.start(); result.current.start(); });
    expect(audios).toHaveLength(1); expect(audios[0]!.play).toHaveBeenCalledTimes(1);
  });

  it("handles rejected playback and missing-file errors without blocking the game", async () => {
    const { result } = renderHook(() => useBackgroundMusic("/missing.mp3"));
    act(() => result.current.start());
    act(() => audios[0]!.onerror?.());
    expect(result.current.playing).toBe(false); expect(result.current.unavailable).toBe(true);
    audios[0]!.play.mockRejectedValue(new Error("Missing file"));
    await act(async () => result.current.start());
    expect(result.current.playing).toBe(false);
    expect(result.current.unavailable).toBe(true);
  });

  it("never requests an unconfigured track and still allows Chapter 1 exploration", () => {
    backgroundMusic.src = "";
    render(<Game />); click(prologue.continue); click(prologue.startAdventure); click(intro.cta);
    click("🔊 Sound");
    expect(screen.getByRole("button", { name: "Start / Resume music" })).toBeDisabled();
    expect(Audio).not.toHaveBeenCalled();
    click("Close"); click("Nancy figure"); expect(screen.getByText("First Mate Nancy (figure)")).toBeInTheDocument();
  });

  it("retains existing chapter progress and music preferences across restart", () => {
    const progress = { ...initialProgress, started: true, solved: true, inventory: ["Map fragment I"], phraseAccepted: true, teaseAnswer: 1, chapterComplete: true };
    localStorage.setItem("pumba-progress-v1", JSON.stringify(progress));
    localStorage.setItem(key, JSON.stringify({ muted: true, volume: 0.2 }));
    render(<Game />);
    expect(JSON.parse(localStorage.getItem("pumba-progress-v1")!)).toEqual(progress);
    click("🔊 Sound"); click("Start / Resume music"); click("Close");
    vi.spyOn(window, "confirm").mockReturnValue(true); click("Restart Chapter 1");
    expect(audios[0]!.pause).toHaveBeenCalled();
    expect(JSON.parse(localStorage.getItem(key)!)).toEqual({ muted: true, volume: 0.2 });
  });

  it("keeps one track through room interactions and all ending transitions", () => {
    render(<Game />); click(prologue.continue); click(prologue.startAdventure); click(intro.cta);
    click("Nancy figure"); click("Close"); click(/Notebook/); click("Close");
    click(/Hints/); click("Reveal hint 1"); click("Close"); click("Locked chest");
    ["Red flower", "Yellow duck", "Red mug", "White cat"].forEach((name) => click(new RegExp(name)));
    click(/Try the lock/);
    click(rewardFlow.nextFromMemory); click(rewardFlow.drawerConfirmed);
    fireEvent.change(screen.getByLabelText(phrase.label), { target: { value: phrase.answer } });
    click(phrase.button); click(tease.options[0]!.label); click(tease.continue);
    expect(screen.getByText("Chapter 1 complete")).toBeInTheDocument();
    expect(audios).toHaveLength(1); expect(audios[0]!.play).toHaveBeenCalledTimes(1);
    expect(audios[0]!.pause).not.toHaveBeenCalled();
  });

  it("pauses when hidden and resumes the same enabled player on return", () => {
    let hidden = false;
    vi.spyOn(document, "hidden", "get").mockImplementation(() => hidden);
    const { result } = renderHook(() => useBackgroundMusic("/track.mp3"));
    act(() => result.current.start());
    act(() => { hidden = true; document.dispatchEvent(new Event("visibilitychange")); });
    expect(result.current.playing).toBe(false);
    expect(audios[0]!.pause).toHaveBeenCalledTimes(1);
    act(() => { hidden = false; document.dispatchEvent(new Event("visibilitychange")); });
    expect(audios).toHaveLength(1); expect(audios[0]!.play).toHaveBeenCalledTimes(2);
    expect(result.current.playing).toBe(true);
  });

  it.each(["paused", "muted", "zero volume", "never started"])("does not resume %s music on tab return", (mode) => {
    let hidden = false;
    vi.spyOn(document, "hidden", "get").mockImplementation(() => hidden);
    const { result } = renderHook(() => useBackgroundMusic("/track.mp3"));
    if (mode !== "never started") act(() => result.current.start());
    if (mode === "paused") act(() => result.current.pause());
    if (mode === "muted") act(() => result.current.toggleMute());
    if (mode === "zero volume") act(() => result.current.setVolume(0));
    act(() => { hidden = true; document.dispatchEvent(new Event("visibilitychange")); });
    act(() => { hidden = false; document.dispatchEvent(new Event("visibilitychange")); });
    if (mode === "never started") expect(audios).toHaveLength(0);
    else expect(audios[0]!.play).toHaveBeenCalledTimes(1);
    expect(result.current.playing).toBe(false);
  });

  it("uses only the piano track and has no visible credits panel", () => {
    render(<Game />); click(prologue.continue); click(prologue.startAdventure); click(intro.cta);
    expect(audios.map((audio) => audio.src)).toEqual(["/audio/emotional_piano.ogg"]);
    expect(screen.queryByText("Credits")).not.toBeInTheDocument();
  });

  it("offers a user-initiated retry after rejected playback", async () => {
    render(<Game />); click(prologue.continue); click(prologue.startAdventure); click(intro.cta);
    await act(async () => audios[0]!.onerror?.());
    click("🔊 Sound");
    expect(screen.getByText(/Music unavailable/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Retry music" })).toBeEnabled();
    click("Retry music");
    expect(audios).toHaveLength(1);
    expect(audios[0]!.play).toHaveBeenCalledTimes(2);
    click("Close"); click("Nancy figure"); expect(screen.getByText("First Mate Nancy (figure)")).toBeInTheDocument();
  });

  it("clamps saved volume and tolerates unavailable storage", () => {
    localStorage.setItem(key, JSON.stringify({ volume: 4, muted: true }));
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw Error("Unavailable storage"); });
    const { result } = renderHook(() => useBackgroundMusic("/track.mp3"));
    expect(result.current.volume).toBe(1);
    act(() => result.current.start());
    expect(audios[0]!.volume).toBe(1);
  });
});
