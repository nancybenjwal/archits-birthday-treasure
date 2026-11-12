import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Game } from "@/game/Game";
import { chapterComplete, futureMemories, intro, navigation, phrase, prologue, rewardFlow, rewardItem, success, tease } from "@/game/content";
import { initialProgress, type Progress } from "@/game/useProgress";

const key = "pumba-progress-v1";
const saved = (): Progress => JSON.parse(localStorage.getItem(key)!);
const click = (name: string | RegExp) => {
  if(typeof name === "string" && name.startsWith("Restart") && !screen.queryByRole("button",{name})) {
    if(screen.queryByRole("dialog")) fireEvent.click(screen.getByRole("button",{name:"Close"}));
    fireEvent.click(screen.getByRole("button",{name:"⋯ Options"}));
  }
  const dialog = screen.queryByRole("dialog");
  fireEvent.click((dialog ? within(dialog) : screen).getByRole("button", { name }));
};
const back = () => click(/^Back to/);
const refresh = () => { cleanup(); render(<Game />); };
const earned = () => { const { viewedScreen: _, lastRewardScreen: __, ...progress } = saved(); return progress; };
const start = () => { render(<Game />); click(prologue.continue); click(prologue.startAdventure); click(intro.cta); };
const audios: { play: ReturnType<typeof vi.fn>; pause: ReturnType<typeof vi.fn> }[] = [];
beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal("Audio", vi.fn(function () { const audio = { play: vi.fn().mockResolvedValue(undefined), pause: vi.fn() }; audios.push(audio); return audio; }));
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks(); audios.length = 0; });

function solve() {
  click("Open chest");
  ["Red flower", "Yellow duck", "Red mug", "White cat"].forEach((name) => click(new RegExp(name)));
  click(/Try the lock/);
}
function complete() {
  start(); solve(); click(rewardFlow.nextFromMemory); click(rewardFlow.drawerConfirmed);
  fireEvent.change(screen.getByLabelText(phrase.label), { target: { value: phrase.answer } });
  click(phrase.button); click(tease.options[0]!.label); click(tease.continue);
}

describe("Revisiting earlier screens", () => {
  it("revisits intro/prologue and returns to the room without resetting progress or music", () => {
    start(); click("Captain’s Log"); click("Close"); click(/Hints/); click("Reveal hint 1"); click("Close");
    const before = earned();
    back(); expect(screen.getByRole("heading", { name: intro.heading })).toHaveFocus();
    back(); expect(screen.getByRole("heading", { name: prologue.heading })).toHaveFocus();
    const view = saved().viewedScreen;
    click(prologue.readChat); click("Close"); expect(saved().viewedScreen).toBe(view);
    expect(screen.getByText(prologue.caption)).toBeInTheDocument();
    click(prologue.continue); click(prologue.startAdventure); click(intro.cta);
    expect(earned()).toEqual(before);
    expect(audios).toHaveLength(1); expect(audios[0]!.play).toHaveBeenCalledTimes(1); expect(audios[0]!.pause).not.toHaveBeenCalled();
    expect(screen.queryByText(futureMemories.yourCare.title)).not.toBeInTheDocument();
  });

  it("revisits every completed reward screen, accepts a new teasing choice and keeps completion/reward earned", () => {
    complete();
    const before = earned();
    back(); expect(screen.getByText(tease.options[0]!.response)).toBeInTheDocument();
    back(); expect(screen.getByRole("button", { name: tease.options[0]!.label })).toHaveAttribute("aria-pressed", "true");
    click(tease.options[2]!.label);
    expect(screen.getByText(tease.options[2]!.response)).toBeInTheDocument();
    expect(saved().chapterComplete).toBe(true);
    back(); back();
    expect(screen.getByRole("heading", { name: phrase.heading })).toHaveFocus();
    expect(screen.getByText(phrase.right)).toBeInTheDocument();
    expect(screen.queryByLabelText(phrase.label)).not.toBeInTheDocument();
    expect(document.body.textContent).not.toContain(phrase.answer);
    back(); expect(screen.getByText(success.drawer)).toBeInTheDocument();
    back(); expect(screen.getByText(success.body)).toBeInTheDocument();
    expect(earned()).toEqual({ ...before, teaseAnswer: 2 });
    click("Back to room");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(saved().inventory.filter((item) => item === rewardItem)).toHaveLength(1);
    click("Open chest"); expect(screen.getByText(success.body)).toBeInTheDocument();
    click(rewardFlow.nextFromMemory); click(navigation.continue); click(navigation.continue);
    click(tease.options[2]!.label); click(tease.continue);
    back(); expect(screen.getByText(tease.options[2]!.response)).toBeInTheDocument();
    expect(audios).toHaveLength(1); expect(audios[0]!.play).toHaveBeenCalledTimes(1); expect(audios[0]!.pause).not.toHaveBeenCalled();
  });

  it("restores the screen being reread after refresh without requiring accepted tasks again", () => {
    complete(); back(); back(); back();
    expect(saved().viewedScreen).toBe("phrase");
    refresh();
    expect(screen.getByRole("heading", { name: phrase.heading })).toHaveFocus();
    expect(screen.queryByLabelText(phrase.label)).not.toBeInTheDocument();
    click(navigation.continue);
    expect(screen.getByRole("button", { name: tease.options[0]!.label })).toHaveAttribute("aria-pressed", "true");
    refresh(); expect(saved().viewedScreen).toBe("tease");
    expect(screen.getByRole("button", { name: tease.options[0]!.label })).toHaveAttribute("aria-pressed", "true");
    click("Close"); refresh(); click("Open chest");
    expect(saved().viewedScreen).toBe("tease");
    back(); back(); back();
    expect(saved().viewedScreen).toBe("memory"); refresh();
    expect(screen.getByText(success.body)).toBeInTheDocument();
    expect(saved().chapterComplete).toBe(true);
    click(rewardFlow.nextFromMemory); click(navigation.continue); click(navigation.continue);
    click(tease.options[1]!.label); click(tease.continue);
    expect(screen.getByText(chapterComplete.body)).toBeInTheDocument();
  });

  it("retains the furthest drawer/phrase progress while rereading and never bypasses the phrase", () => {
    start(); solve(); click(rewardFlow.nextFromMemory); click(rewardFlow.drawerConfirmed);
    back(); back();
    expect(saved().rewardStage).toBe("phrase");
    refresh(); expect(screen.getByText(success.body)).toBeInTheDocument();
    click(rewardFlow.nextFromMemory); expect(saved().rewardStage).toBe("phrase");
    click(navigation.continue);
    expect(screen.getByLabelText(phrase.label)).toBeInTheDocument();
    expect(saved().phraseAccepted).toBe(false);
    expect(screen.queryByText(tease.question)).not.toBeInTheDocument();
  });

  it("blocks persisted views of unearned future reward stages", () => {
    localStorage.setItem(key, JSON.stringify({ ...initialProgress, started: true, viewedScreen: "complete" }));
    render(<Game />);
    expect(screen.queryByText(chapterComplete.body)).not.toBeInTheDocument();
    click("Open chest"); expect(screen.getByRole("button", { name: /Try the lock/ })).toBeInTheDocument();
  });

  it("restores earlier page revisits and restarts only through the explicit restart action", () => {
    start(); solve(); click("Back to room"); back(); back();
    refresh(); expect(screen.getByText(prologue.caption)).toBeInTheDocument(); expect(saved().solved).toBe(true);
    click(prologue.continue); click(prologue.startAdventure); refresh(); expect(screen.getByRole("heading", { name: intro.heading })).toHaveFocus();
    click(intro.cta); vi.spyOn(window, "confirm").mockReturnValue(true); click("Restart Chapter 1");
    expect(saved()).toEqual(initialProgress);
    expect(screen.getByText(prologue.caption)).toBeInTheDocument();
  });

  it("prepares the supplied future memory without adding Chapter 4 or displaying it", () => {
    expect(futureMemories.yourCare).toMatchObject({ status: "planned", chapter: 4, date: "25 May 2026", image: "/images/your-care.jpeg" });
    start(); solve();
    expect(screen.queryByText(futureMemories.yourCare.title)).not.toBeInTheDocument();
    expect(document.querySelector('img[src="/images/your-care.jpeg"]')).toBeNull();
    expect(screen.queryByText("Chapter 4")).not.toBeInTheDocument();
  });
});
