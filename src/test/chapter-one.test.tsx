import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Game } from "@/game/Game";
import { intro, prologue, lockFeedback, hints, hotspots, objectControls, rewardItem, solution, success, symbols, type SymbolId } from "@/game/content";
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
const close = () => click("Close");
const place = (id: SymbolId) => click(symbols[id].label);
function start() {
  render(<Game />);
  click(prologue.continue); click(prologue.startAdventure);
  expect(screen.getByRole("heading", { name: intro.heading })).toBeInTheDocument();
  expect(screen.getByText(intro.body)).toBeInTheDocument();
  expect(screen.getByText(intro.dedication)).toBeInTheDocument();
  click(intro.cta);
}

beforeEach(() => localStorage.clear());
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe("Chapter 1 player flow", () => {
  it("shows steady sparkles and icon-only keepsakes with named tooltips",()=>{
    start();expect(document.querySelectorAll(".object-sparkle")).toHaveLength(4);expect(document.querySelector(".hotspot-pulse")).toBeNull();
    click("Locked chest");Object.values(symbols).forEach(symbol=>{const b=screen.getByRole("button",{name:symbol.label});expect(b).toHaveAttribute("title",symbol.label);expect(b.textContent).toBe("");expect(b.querySelector("svg")).toBeInTheDocument();});
    expect(screen.getByRole("button",{name:"Back to room"})).toHaveTextContent("←");
  });

  it("opens the collected log without duplicating inventory, keeps the fragment static and exposes restart options accessibly", () => {
    localStorage.setItem(key,JSON.stringify({...initialProgress,started:true,prologueComplete:true,solved:true,viewedScreen:"room",inventory:["Captain's log",rewardItem]}));render(<Game/>);
    const before=saved().inventory;click("Captain’s log");expect(screen.getByRole("heading",{name:hotspots.log.title})).toBeInTheDocument();close();
    expect(saved().inventory).toEqual(before);expect(screen.queryByRole("button",{name:rewardItem})).not.toBeInTheDocument();
    expect(screen.queryByRole("button",{name:"Restart Chapter 1"})).not.toBeInTheDocument();
    const options=screen.getByRole("button",{name:"⋯ Options"});options.focus();click("⋯ Options");expect(screen.getByRole("button",{name:"Restart Chapter 1"})).toHaveFocus();
    fireEvent.keyDown(document.activeElement!,{key:"Escape"});expect(options).toHaveFocus();expect(options).toHaveAttribute("aria-expanded","false");
  });

  it("keeps audio inside Sound and restores keyboard focus on Escape", () => {
    start();
    expect(document.querySelectorAll(".chapter-one-tools button")).toHaveLength(4);
    expect(screen.queryByLabelText("Music volume")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", {name:"Resume adventure"})).not.toBeInTheDocument();
    const sound=screen.getByRole("button",{name:"🔊 Sound"});sound.focus();click("🔊 Sound");
    expect(screen.getByLabelText("Music volume")).toBeInTheDocument();
    expect(screen.getByRole("button",{name:"Toggle sound"})).toBeInTheDocument();
    fireEvent.keyDown(screen.getByRole("dialog"),{key:"Escape"});
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();expect(sound).toHaveFocus();
  });
  it("resumes a real unfinished lock separately from audio recovery, hiding Resume after completion", () => {
    const progress={...initialProgress,started:true,prologueComplete:true,viewedScreen:"room" as const,slots:["flower" as const,null,null,null]};
    localStorage.setItem(key,JSON.stringify(progress));render(<Game/>);click("Resume adventure");
    expect(screen.getByRole("heading",{name:hotspots.box.title})).toBeInTheDocument();expect(saved().slots).toEqual(progress.slots);close();cleanup();
    localStorage.setItem(key,JSON.stringify({...progress,solved:true,phraseAccepted:true,teaseAnswer:0,chapterComplete:true}));render(<Game/>);
    expect(screen.queryByRole("button",{name:"Resume adventure"})).not.toBeInTheDocument();click("🔊 Sound");
    expect(screen.getByRole("button",{name:"Start / Resume music"})).toBeInTheDocument();
  });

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
    expect(screen.getByRole("button", { name: "Back to room" })).toHaveFocus();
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
    expect(screen.getByRole("button", { name: "Yellow duck" })).toBeDisabled();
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
    expect(screen.queryByText(/Goomba ki birthday tune 🎵/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Ek surprise abhi baaki hai/)).not.toBeInTheDocument();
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
    click("🔊 Sound");
    expect(screen.getByRole("button", { name: "Toggle sound" })).toHaveTextContent("Sound effects on");
    close(); first.unmount();
    const second = render(<Game />);
    expect(saved()).toEqual(progress);
    second.unmount();
    const solved = { ...progress, slots: solution, solved: true, inventory: ["Captain's log", rewardItem] };
    localStorage.setItem(key, JSON.stringify(solved));
    render(<Game />);
    expect(saved()).toEqual(solved);
    expect(screen.getByText("Opened ✓")).toBeInTheDocument();
    vi.spyOn(window, "confirm").mockReturnValue(false);
    click("Restart Chapter 1");
    expect(saved()).toEqual(solved);
    vi.mocked(window.confirm).mockReturnValue(true);
    click("Restart Chapter 1");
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
    start(); click("🔊 Sound"); click("Toggle sound"); close(); click("Nancy figure");
    expect(screen.getByText(hotspots.nancy.title)).toBeInTheDocument();
  });
});
