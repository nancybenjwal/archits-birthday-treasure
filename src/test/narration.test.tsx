import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Game } from "@/game/Game";
import { intro, prologue, backgroundMusic, narration, rewardFlow, phrase, rewardItem, solution, success, chapterComplete, tease } from "@/game/content";
import { initialProgress } from "@/game/useProgress";
import { playNarration, stopNarration } from "@/game/narration";
import { RecordedVoiceControls } from "@/game/RecordedVoiceControls";

const track = backgroundMusic.src;
const speak = vi.fn();
const cancel = vi.fn();
const audios: { play: ReturnType<typeof vi.fn>; pause: ReturnType<typeof vi.fn>; onended: (() => void) | null; onerror: (() => void) | null }[] = [];
beforeEach(() => {
  localStorage.clear();
  backgroundMusic.src = "";
  vi.stubGlobal("speechSynthesis", { speak, cancel });
  vi.stubGlobal("Audio", vi.fn(function () {
    const audio = { play: vi.fn().mockResolvedValue(undefined), pause: vi.fn(), onended: null, onerror: null };
    audios.push(audio);
    return audio;
  }));
});
afterEach(() => {
  cleanup(); backgroundMusic.src = track; stopNarration(); vi.unstubAllGlobals(); vi.clearAllMocks(); audios.length = 0;
});

const click = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
describe("Optional personal recordings", () => {
  it("keeps all Chapter 1 text and the ending flow without TTS controls or automatic speech", () => {
    render(<Game />);
    expect(screen.queryByRole("button", { name: /narration|message/i })).not.toBeInTheDocument();
    click(prologue.continue); click(prologue.startAdventure); click(intro.cta); click("Nancy figure");
    expect(screen.getByText("First Mate Nancy (figure)")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /narration|message/i })).not.toBeInTheDocument();
    click("Close"); cleanup();
    localStorage.setItem("pumba-progress-v1", JSON.stringify({ ...initialProgress, started: true, solved: true, slots: solution, inventory: [rewardItem] }));
    render(<Game />); click("Locked chest");
    expect(screen.getByText(success.body)).toBeInTheDocument();
    expect(screen.queryByText(success.drawer)).not.toBeInTheDocument();
    click(rewardFlow.nextFromMemory); click(rewardFlow.drawerConfirmed);
    fireEvent.change(screen.getByLabelText(phrase.label), { target: { value: phrase.answer } });
    click(phrase.button); click(tease.options[0]!.label); click(tease.continue);
    expect(screen.getByText(chapterComplete.body)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /narration|message/i })).not.toBeInTheDocument();
    expect(speak).not.toHaveBeenCalled(); expect(Audio).not.toHaveBeenCalled();
    expect(cancel).toHaveBeenCalled();
  });

  it("does nothing when no recording is configured, even when browser speech exists", () => {
    expect(playNarration(narration.intro, vi.fn())).toBe(false);
    expect(speak).not.toHaveBeenCalled(); expect(Audio).not.toHaveBeenCalled();
  });

  it("plays a configured recording only on click, stops explicitly, and stops on unmount", () => {
    const view = render(<RecordedVoiceControls narration={{ text: "Personal message", audio: "/voice.mp3" }} />);
    expect(Audio).not.toHaveBeenCalled();
    click("Play message");
    expect(audios[0]!.play).toHaveBeenCalledTimes(1);
    click("Stop message");
    expect(audios[0]!.pause).toHaveBeenCalled();
    click("Play message"); view.unmount();
    expect(audios[1]!.pause).toHaveBeenCalled(); expect(speak).not.toHaveBeenCalled();
  });

  it("stops a recording when its dialogue closes", () => {
    narration.nancy.audio = "/nancy.mp3";
    try {
      render(<Game />); click(prologue.continue); click(prologue.startAdventure); click(intro.cta); click("Nancy figure"); click("Play message"); click("Close");
      expect(audios[0]!.pause).toHaveBeenCalled();
    } finally { delete narration.nancy.audio; }
  });

  it("completes recording playback and allows replay", () => {
    render(<RecordedVoiceControls narration={{ text: "Personal", audio: "/voice.mp3" }} />);
    click("Play message"); act(() => audios[0]!.onended?.());
    expect(screen.getByRole("button", { name: "Play message" })).toBeEnabled();
  });

  it("replaces an active recording and ignores its stale completion", () => {
    const firstEnd = vi.fn(), secondEnd = vi.fn();
    playNarration({ text: "First", audio: "/first.mp3" }, firstEnd);
    const stale = audios[0]!.onended;
    playNarration({ text: "Second", audio: "/second.mp3" }, secondEnd);
    expect(audios[0]!.pause).toHaveBeenCalled(); stale?.();
    expect(firstEnd).not.toHaveBeenCalled(); expect(secondEnd).not.toHaveBeenCalled();
    audios[1]!.onended?.(); expect(secondEnd).toHaveBeenCalledTimes(1);
  });

  it("handles unavailable recordings without speech fallback or unhandled rejections", async () => {
    render(<RecordedVoiceControls narration={{ text: "Personal", audio: "/missing.mp3" }} />);
    click("Play message");
    act(() => audios[0]!.onerror?.());
    expect(screen.getByRole("button", { name: "Play message" })).toBeEnabled();
    vi.mocked(Audio).mockImplementationOnce(function () { throw new Error("Unsupported audio"); });
    expect(playNarration({ text: "Personal", audio: "/missing.mp3" }, vi.fn())).toBe(false);
    expect(speak).not.toHaveBeenCalled();
  });
});
