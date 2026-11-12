import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Game } from "@/game/Game";
import { chapterComplete, chapterTwo, narration, phrase, rewardFlow, rewardItem, solution, success, tease } from "@/game/content";
import { initialProgress, type Progress } from "@/game/useProgress";

const key = "pumba-progress-v1";
const saved = (): Progress => JSON.parse(localStorage.getItem(key)!);
const click = (name: string | RegExp) => {
  if(typeof name === "string" && name.startsWith("Restart") && !screen.queryByRole("button",{name})) {
    if(screen.queryByRole("dialog")) fireEvent.click(screen.getByRole("button",{name:"Close"}));
    fireEvent.click(screen.getByRole("button",{name:"⋯ Options"}));
  }
  fireEvent.click(screen.getByRole("button", { name }));
};
// A real legacy shape: no reward-stage or later-ending fields.
const oldSolved = { started: true, visited: ["box"], clues: [], inventory: ["Captain's log", rewardItem], hintsUsed: 0, slots: solution, solved: true, sound: false };
function openChest() { localStorage.setItem(key, JSON.stringify(oldSolved)); render(<Game />); click("Locked chest"); }
const enter = (value: string) => {
  fireEvent.change(screen.getByLabelText(phrase.label), { target: { value } });
  fireEvent.submit(screen.getByLabelText(phrase.label).closest("form")!);
};
const toDesk = () => { click(rewardFlow.nextFromMemory); click(rewardFlow.drawerConfirmed); };
const noEarlierPanels = () => {
  expect(screen.queryByText(success.body)).not.toBeInTheDocument();
  expect(screen.queryByText(success.drawer)).not.toBeInTheDocument();
};
const reopen = () => { click("Close"); click("Locked chest"); };
const refresh = () => { cleanup(); render(<Game />); if (!screen.queryByRole("dialog")) click("Locked chest"); };
const panel = () => document.querySelector<HTMLElement>("[data-panel-scroll]")!;

beforeEach(() => localStorage.clear());
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe("Chapter 1 reward sequence", () => {
  it("separates memory, drawer confirmation and return greeting, with focus and scroll reset", () => {
    openChest();
    expect(screen.getByRole("heading", { name: success.heading })).toHaveFocus();
    expect(screen.getByText(rewardFlow.memoryTitle)).toBeInTheDocument();
    expect(screen.getByText(success.body)).toBeInTheDocument();
    expect(screen.getByAltText("Captain Pumba and First Mate Nancy")).toBeInTheDocument();
    expect(screen.queryByText(success.drawer)).not.toBeInTheDocument();
    expect(screen.queryByText(phrase.heading)).not.toBeInTheDocument();
    expect(saved().rewardStage).toBe("memory");
    panel().scrollTop = 400;
    click(rewardFlow.nextFromMemory);
    expect(panel().scrollTop).toBe(0);
    expect(screen.getByRole("heading", { name: success.drawer })).toHaveFocus();
    expect(screen.queryByText(success.body)).not.toBeInTheDocument();
    expect(screen.queryByText(phrase.heading)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(phrase.label)).not.toBeInTheDocument();
    expect(saved().rewardStage).toBe("drawer");
    panel().scrollTop = 200;
    click(rewardFlow.drawerConfirmed);
    expect(panel().scrollTop).toBe(0);
    expect(screen.getByRole("heading", { name: phrase.heading })).toHaveFocus();
    expect(screen.getByText(phrase.prompt)).toBeInTheDocument();
    noEarlierPanels();
    expect(saved().rewardStage).toBe("phrase");
    expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
    expect(saved().inventory.filter((i) => i === rewardItem)).toHaveLength(1);
  });

  it("rejects wrong phrases and accepts normalized form submissions only at the desk", () => {
    openChest(); toDesk();
    enter("chocolate");
    expect(screen.getByText(phrase.wrong)).toBeInTheDocument();
    expect(saved().phraseAccepted).toBe(false);
    expect(screen.queryByText(tease.question)).not.toBeInTheDocument();
    enter("  goomba   is the\tCAPTAIN ");
    expect(screen.getByText(phrase.right)).toBeInTheDocument();
    expect(saved().phraseAccepted).toBe(true);
    expect(screen.getByRole("heading", { name: tease.question })).toHaveFocus();
    noEarlierPanels();
  });

  it("keeps the secret answer out of rendered text, placeholders and recording configuration", () => {
    openChest();
    expect(document.body.textContent!.toUpperCase()).not.toContain(phrase.answer);
    click(rewardFlow.nextFromMemory);
    expect(document.body.textContent!.toUpperCase()).not.toContain(phrase.answer);
    click(rewardFlow.drawerConfirmed);
    expect(document.body.textContent!.toUpperCase()).not.toContain(phrase.answer);
    expect((screen.getByLabelText(phrase.label) as HTMLInputElement).placeholder).toBe("");
    Object.values(narration).forEach((n) => expect(n.text.toUpperCase()).not.toContain(phrase.answer));
  });

  it("persists every new reward stage after close/reopen and refresh without duplicating inventory", () => {
    openChest();
    for (const [stage, heading] of [["memory", success.heading], ["drawer", success.drawer], ["phrase", phrase.heading]] as const) {
      expect(saved().rewardStage).toBe(stage);
      reopen(); expect(screen.getByRole("heading", { name: heading })).toHaveFocus();
      refresh(); expect(screen.getByRole("heading", { name: heading })).toHaveFocus();
      expect(panel().scrollTop).toBe(0);
      expect(saved().inventory).toEqual(oldSolved.inventory);
      if (stage === "memory") click(rewardFlow.nextFromMemory);
      if (stage === "drawer") click(rewardFlow.drawerConfirmed);
    }
  });

  tease.options.forEach((option) => {
    it(`resumes legacy answer ${option.id} even without phraseAccepted and permits continuation`, () => {
      localStorage.setItem(key, JSON.stringify({ ...oldSolved, teaseAnswer: option.id }));
      render(<Game />); click("Locked chest");
      expect(screen.getByText(option.response)).toBeInTheDocument();
      noEarlierPanels();
      expect(screen.queryByLabelText(phrase.label)).not.toBeInTheDocument();
      click(tease.continue);
      expect(screen.getByText(chapterComplete.body)).toBeInTheDocument();
    });

    it(`option ${option.id} completes, persists and restarts all chapter stages`, () => {
      openChest(); toDesk(); enter(phrase.answer);
      refresh(); expect(screen.getByText(tease.question)).toBeInTheDocument();
      click(option.label);
      expect(screen.getByText(option.response)).toBeInTheDocument();
      expect(saved().teaseAnswer).toBe(option.id);
      noEarlierPanels();
      reopen(); expect(screen.getByText(option.response)).toBeInTheDocument();
      refresh(); expect(screen.getByText(option.response)).toBeInTheDocument();
      click(tease.continue);
      expect(screen.getByRole("heading", { name: chapterComplete.heading })).toHaveFocus();
      expect(screen.getByText(chapterComplete.body)).toBeInTheDocument();
      expect(screen.getByRole("button", { name: chapterTwo.enter })).toBeEnabled();
      noEarlierPanels();
      refresh(); expect(screen.getByText(chapterComplete.body)).toBeInTheDocument();
      expect(saved().chapterComplete).toBe(true);
      click("Close");
      vi.spyOn(window, "confirm").mockReturnValue(true);
      click("Restart Chapter 1");
      expect(saved()).toEqual(initialProgress);
    });
  });

  it.each([
    [{ phraseAccepted: true }, tease.question],
    [{ chapterComplete: true, phraseAccepted: true, teaseAnswer: 0 }, chapterComplete.heading],
  ])("prioritizes saved later progress %j over an unset reward stage", (later, heading) => {
    localStorage.setItem(key, JSON.stringify({ ...oldSolved, ...later }));
    render(<Game />); click("Locked chest");
    expect(screen.getByRole("heading", { name: heading })).toHaveFocus();
    noEarlierPanels();
    expect(screen.queryByLabelText(phrase.label)).not.toBeInTheDocument();
  });
});
