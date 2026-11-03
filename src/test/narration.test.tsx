import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Game } from "@/game/Game";
import { narration, solution, success } from "@/game/content";
import { initialProgress } from "@/game/useProgress";
import { playNarration, stopNarration } from "@/game/narration";

const speak = vi.fn();
const cancel = vi.fn();

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal("speechSynthesis", { speak, cancel });
  vi.stubGlobal("SpeechSynthesisUtterance", class {
    constructor(public text: string) {}
    rate = 1;
    onend: (() => void) | null = null;
    onerror: (() => void) | null = null;
  });
});

afterEach(() => {
  cleanup();
  stopNarration();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

function startInRoom() {
  localStorage.setItem("pumba-progress-v1", JSON.stringify({ ...initialProgress, started: true }));
  render(<Game />);
}

describe("Chapter 1 narration", () => {
  it("plays only on request, stops explicitly, and stops when leaving the intro", () => {
    render(<Game />);
    expect(speak).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Play narration" }));
    expect(speak.mock.calls[0]?.[0].text).toBe(narration.intro.text);
    fireEvent.click(screen.getByRole("button", { name: "Stop narration" }));
    expect(cancel).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Play narration" }));
    fireEvent.click(screen.getByRole("button", { name: /Accept Goomba/ }));
    expect(cancel).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole("button", { name: "Play narration" })).not.toBeInTheDocument();
  });

  it("narrates Nancy's dialogue and stops when it closes", () => {
    startInRoom();
    fireEvent.click(screen.getByRole("button", { name: "Nancy figure" }));
    fireEvent.click(screen.getByRole("button", { name: "Play narration" }));
    expect(speak.mock.calls[0]?.[0].text).toBe(narration.nancy.text);
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(cancel).toHaveBeenCalledTimes(1);
  });

  it("displays the envelope after solving and cleans up solved-screen narration", () => {
    startInRoom();
    fireEvent.click(screen.getByRole("button", { name: "Locked chest" }));
    const names = { flower: "🌺 Red flower", duck: "🦆 Yellow duck", mug: "☕ Red mug", cat: "🐈 White cat" };
    solution.forEach((id) => fireEvent.click(screen.getByRole("button", { name: names[id] })));
    fireEvent.click(screen.getByRole("button", { name: /Try the lock/ }));
    expect(screen.getByText(success.envelope)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Play narration" }));
    expect(speak.mock.calls[0]?.[0].text).toBe(narration.solved.text);
    act(() => speak.mock.calls[0]?.[0].onend());
    expect(screen.getByRole("button", { name: "Play narration" })).toBeEnabled();
    fireEvent.click(screen.getByRole("button", { name: "Play narration" }));
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(cancel).toHaveBeenCalledTimes(2);
  });

  it("prefers a recording and falls back to speech if playback fails", async () => {
    const audio = { play: vi.fn().mockRejectedValue(new Error("Missing recording")), pause: vi.fn(), onended: null, onerror: null };
    vi.stubGlobal("Audio", vi.fn(function () { return audio; }));
    const ended = vi.fn();
    expect(playNarration({ text: "Fallback text", audio: "/voice.mp3" }, ended)).toBe(true);
    expect(speak).not.toHaveBeenCalled();
    await act(async () => { await Promise.resolve(); });
    expect(speak.mock.calls[0]?.[0].text).toBe("Fallback text");
    expect(ended).not.toHaveBeenCalled();
  });

  it("replaces active speech without overlapping or completing the replacement from a stale callback", () => {
    const firstEnded = vi.fn();
    const secondEnded = vi.fn();
    playNarration({ text: "First" }, firstEnded);
    const staleEnd = speak.mock.calls[0]?.[0].onend;
    playNarration({ text: "Second" }, secondEnded);
    expect(cancel).toHaveBeenCalledTimes(1);
    expect(speak).toHaveBeenCalledTimes(2);
    staleEnd();
    expect(firstEnded).not.toHaveBeenCalled();
    expect(secondEnded).not.toHaveBeenCalled();
    speak.mock.calls[1]?.[0].onend();
    expect(secondEnded).toHaveBeenCalledTimes(1);
  });

  it("keeps the game playable without speech support", () => {
    vi.stubGlobal("speechSynthesis", undefined);
    render(<Game />);
    expect(screen.getByRole("button", { name: "Play narration" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: /Accept Goomba/ }));
    fireEvent.click(screen.getByRole("button", { name: "Nancy figure" }));
    expect(screen.getByRole("button", { name: "Play narration" })).toBeDisabled();
    expect(screen.getByText("First Mate Nancy (figure)")).toBeInTheDocument();
  });

  it("narrates independently of the sound preference", () => {
    localStorage.setItem("pumba-progress-v1", JSON.stringify({ ...initialProgress, started: true, sound: true }));
    // Sound effects are unavailable here; narration still uses speech.
    render(<Game />);
    fireEvent.click(screen.getByRole("button", { name: "Nancy figure" }));
    fireEvent.click(screen.getByRole("button", { name: "Play narration" }));
    expect(speak).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Toggle sound" }));
    expect(cancel).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Stop narration" }));
    expect(cancel).toHaveBeenCalledTimes(1);
  });

  it("stops a recording and ignores its late failure without starting speech", async () => {
    let rejectPlayback: (reason: Error) => void = () => {};
    const audio = {
      play: vi.fn(() => new Promise<void>((_, reject) => { rejectPlayback = reject; })),
      pause: vi.fn(), onended: null, onerror: null,
    };
    vi.stubGlobal("Audio", vi.fn(function () { return audio; }));
    const ended = vi.fn();
    playNarration({ text: "Cancelled", audio: "/voice.mp3" }, ended);
    stopNarration();
    rejectPlayback(new Error("Late failure"));
    await Promise.resolve();
    expect(speak).not.toHaveBeenCalled();
    expect(ended).not.toHaveBeenCalled();
  });

  it("completes a configured recording without invoking speech", () => {
    const audio: { play: ReturnType<typeof vi.fn>; pause: ReturnType<typeof vi.fn>; onended: (() => void) | null; onerror: (() => void) | null } = {
      play: vi.fn().mockResolvedValue(undefined), pause: vi.fn(), onended: null, onerror: null,
    };
    vi.stubGlobal("Audio", vi.fn(function () { return audio; }));
    const ended = vi.fn();
    playNarration({ text: "Recorded", audio: "/voice.mp3" }, ended);
    audio.onended?.();
    expect(ended).toHaveBeenCalledTimes(1);
    expect(speak).not.toHaveBeenCalled();
  });

  it("can play a recording without speech support and ignores late failures after stopping", async () => {
    vi.stubGlobal("speechSynthesis", undefined);
    const audio = { play: vi.fn().mockResolvedValue(undefined), pause: vi.fn(), onended: null, onerror: null };
    vi.stubGlobal("Audio", vi.fn(function () { return audio; }));
    const ended = vi.fn();
    expect(playNarration({ text: "Recorded text", audio: "/voice.mp3" }, ended)).toBe(true);
    stopNarration();
    expect(audio.pause).toHaveBeenCalled();
    expect(audio.onended).toBeNull();
    await Promise.resolve();
    expect(ended).not.toHaveBeenCalled();
    expect(speak).not.toHaveBeenCalled();
  });
});
