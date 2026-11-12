import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Game } from "@/game/Game";
import { intro, prologue, rewardItem, phrase, tease } from "@/game/content";
import { initialProgress } from "@/game/useProgress";

const key = "pumba-progress-v1";
const click = (name: string) => {
  if(typeof name === "string" && name.startsWith("Restart") && !screen.queryByRole("button",{name})) {
    if(screen.queryByRole("dialog")) fireEvent.click(screen.getByRole("button",{name:"Close"}));
    fireEvent.click(screen.getByRole("button",{name:"⋯ Options"}));
  }
  fireEvent.click(screen.getByRole("button", { name }));
};
const save = () => JSON.parse(localStorage.getItem(key)!);
beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal("Audio", vi.fn(function () { return { play: vi.fn().mockResolvedValue(undefined), pause: vi.fn() }; }));
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe("First-chat prologue", () => {
  it("shows approved text and the original screenshot before the birthday intro, without audio", () => {
    render(<Game />);
    expect(screen.getByRole("heading", { name: prologue.heading })).toBeInTheDocument();
    expect(screen.getByText(prologue.caption)).toBeInTheDocument();
    expect(screen.getByText(prologue.openingLine)).toHaveClass("font-semibold");
    prologue.paragraphs.forEach((text) => expect(screen.getByText(text).tagName).toBe("P"));
    expect(screen.getByAltText(prologue.imageAlt)).toHaveAttribute("src", "/images/first-chat.jpeg");
    expect(screen.queryByRole("heading", { name: intro.heading })).not.toBeInTheDocument();
    expect(save().prologueComplete).toBe(false);
    expect(Audio).not.toHaveBeenCalled();
    click(prologue.continue); click(prologue.startAdventure);
    expect(save().prologueComplete).toBe(true);
    expect(save().started).toBe(false);
    expect(screen.getByRole("heading", { name: intro.heading })).toBeInTheDocument();
    expect(Audio).not.toHaveBeenCalled();
    click(intro.cta);
    expect(save().started).toBe(true);
    expect(Audio).toHaveBeenCalledTimes(1);
  });

  it("opens the chat from the main action and thumbnail, returns to memory, then continues", () => {
    render(<Game />);
    click(prologue.continue);
    expect(save().prologueComplete).toBe(false);
    expect(screen.getByRole("button", { name: "Back to memory" })).toHaveAttribute("title", "Back to memory");
    click("Back to memory");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    click(prologue.readChat);
    expect(screen.getByRole("region", { name: prologue.imageRegion })).toBeInTheDocument();
    click(prologue.startAdventure);
    expect(screen.getByRole("heading", { name: intro.heading })).toBeInTheDocument();
    expect(save().prologueComplete).toBe(true);
    expect(Audio).not.toHaveBeenCalled();
  });

  it("keeps later surprises and the reserved finale callback out of the prologue", () => {
    render(<Game />);
    expect(document.body.textContent).not.toMatch(/LEGO|chocolates?|TV drawer|secret phrase|puzzles?|rewards?|birthday letter|wake beside/i);
    expect(screen.queryByText("Humari ek message se hui thi.")).not.toBeInTheDocument();
    expect(prologue.paragraphs).toHaveLength(2);
    expect(screen.getAllByText(prologue.openingLine)).toHaveLength(1);
  });

  it("refreshes in the prologue or birthday intro consistently and restarts from the prologue", () => {
    render(<Game />); cleanup(); render(<Game />);
    expect(screen.getByText(prologue.caption)).toBeInTheDocument();
    click(prologue.continue); click(prologue.startAdventure); cleanup(); render(<Game />);
    expect(screen.getByRole("heading", { name: intro.heading })).toBeInTheDocument();
    expect(screen.queryByText(prologue.caption)).not.toBeInTheDocument();
    click(intro.cta); cleanup(); render(<Game />);
    expect(screen.queryByRole("button", { name: "Resume adventure" })).not.toBeInTheDocument();
    click("🔊 Sound"); expect(screen.getByRole("button", { name: "Start / Resume music" })).toBeInTheDocument(); click("Close");
    expect(screen.queryByText(prologue.caption)).not.toBeInTheDocument();
    expect(save().prologueComplete).toBe(true);
    vi.spyOn(window, "confirm").mockReturnValue(true);
    click("Restart Chapter 1");
    expect(save()).toEqual(initialProgress);
    expect(screen.getByText(prologue.caption)).toBeInTheDocument();
  });

  it.each([false, true])("preserves a legacy save with started=%s without interrupting it", (started) => {
    const { prologueComplete: _, ...oldProgress } = initialProgress;
    const legacy = { ...oldProgress, started, clues: ["c-log"], hintsUsed: 2, inventory: started ? ["Captain's log", rewardItem] : ["Captain's log"], rewardStage: started ? "phrase" : "memory", phraseAccepted: started, teaseAnswer: started ? 2 : null, chapterComplete: false, solved: started };
    localStorage.setItem(key, JSON.stringify(legacy));
    render(<Game />);
    expect(save()).toEqual({ ...legacy, prologueComplete: true });
    expect(screen.queryByText(prologue.caption)).not.toBeInTheDocument();
    if (started) {
      click("Open chest");
      expect(screen.getByText(tease.options[2]!.response)).toBeInTheDocument();
    } else expect(screen.getByRole("heading", { name: intro.heading })).toBeInTheDocument();
  });

  it("opens a keyboard-accessible full image, zooms, and returns focus on close", () => {
    render(<Game />);
    const read = screen.getByRole("button", { name: prologue.readChat });
    read.focus(); fireEvent.click(read);
    expect(screen.getByRole("dialog", { name: prologue.readChat })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: prologue.readChat })).toHaveFocus();
    const image = screen.getByRole("region", { name: prologue.imageRegion }).querySelector("img")!;
    expect(image).toHaveAttribute("src", prologue.image);
    expect(image).toHaveStyle({ width: "100%" });
    click(prologue.zoomIn); expect(image).toHaveStyle({ width: "150%" });
    click(prologue.zoomOut); expect(image).toHaveStyle({ width: "100%" });
    expect(screen.getByRole("button", { name: prologue.zoomOut })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: prologue.zoomOut }));
    expect(image).toHaveStyle({ width: "100%" });
    expect(screen.queryByRole("button", { name: prologue.fitImage })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: prologue.openOriginal })).not.toBeInTheDocument();
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(read).toHaveFocus();
    click(prologue.readChat); click("Close");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(save().prologueComplete).toBe(false);
    expect(Audio).not.toHaveBeenCalled();
  });
});
