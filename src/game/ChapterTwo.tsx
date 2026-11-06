import { useEffect, useState, type ComponentType, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { chapterTwo as C, restartActions } from "./content";
import { runDelivery, solveDelivery, type ChapterTwoProgress } from "./chapterTwo";

type DialogProps = { children: ReactNode; onClose: () => void; stage: string };
export function ChapterTwo({ p, update, onBack, onVoyage, voyageOpen, onRestart, onRestartAdventure, controls, Dialog }: {
  p: ChapterTwoProgress;
  update: (f: (p: ChapterTwoProgress) => ChapterTwoProgress) => void;
  onBack: () => void;
  onVoyage: () => void;
  voyageOpen: boolean;
  onRestart: () => boolean;
  onRestartAdventure: () => void;
  controls: ReactNode;
  Dialog: ComponentType<DialogProps>;
}) {
  const [panel, setPanel] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  useEffect(() => { if (voyageOpen) { setPanel(null); setFeedback(null); } }, [voyageOpen]);
  const showVoyage = () => { setPanel(null); setFeedback(null); onVoyage(); };
  const go = (screen: ChapterTwoProgress["screen"]) => { setPanel(null); setFeedback(null); update((x) => ({ ...x, screen })); };
  const open = (id: string) => {
    if (id === "monitor") { go(p.solved ? "success" : "puzzle"); return; }
    update((x) => ({ ...x, visited: x.visited.includes(id) ? x.visited : [...x.visited, id] }));
    setPanel(id);
  };
  const clue = C.clues.find((c) => c.id === panel);
  const stagePanel = ["intro", "puzzle", "success", "complete"].includes(p.screen);
  const modal = stagePanel || panel !== null;
  const close = () => { if (stagePanel) { update((x) => ({ ...x, started: true, screen: "desk" })); } setPanel(null); setFeedback(null); };
  const run = () => {
    if (p.selectedLine === null) { setFeedback(C.selectLine); return; }
    const result = runDelivery(p.selectedLine, p.birthdayStop);
    if (result.ok) { update(solveDelivery); setFeedback(null); }
    else setFeedback(`Delivery → ${result.destination}. ${p.selectedLine !== 1 ? C.wrongLine : C.wrong}`);
  };
  return (
    <div className="game-layout chapter-two-layout">
      <header className="game-header flex flex-wrap items-center justify-between gap-2">
        <h1 className="font-display text-2xl text-gold md:text-4xl">{C.title}</h1>
        <div className="game-tools flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => { setPanel(null); setFeedback(null); onBack(); }}>← Chapter 1</Button>
          <Button variant="secondary" onClick={() => setPanel("notebook")}>📓 Notebook ({p.visited.length})</Button>
          <Button variant="secondary" onClick={() => setPanel("hints")}>💡 Hints ({p.hintsUsed}/3)</Button>
          <Button variant="secondary" onClick={showVoyage}>🗺️ Voyage</Button>
        </div>
      </header>
      {controls}
      <p className="text-sm text-foreground/80">Chapter 2 · {C.puzzleTitle}</p>
      <div className="scene-space">
        <div className="room-scene relative overflow-hidden rounded-lg border-4 border-gold/70 shadow-2xl">
          <img src={C.image} alt="Pumba’s illustrated coding desk with two monitors, keyboard, microphone and grey gaming chair" width={1536} height={960} className="absolute inset-0 h-full w-full object-cover" />
          {[{ id: "monitor", ...C.monitor }, ...C.clues].map((object) => (
            <Button variant="ghost" key={object.id} aria-label={object.label} onClick={() => open(object.id)}
              className={`hotspot desk-hotspot absolute h-auto p-0 hover:bg-transparent ${(object.id === "monitor" ? !p.solved : !p.visited.includes(object.id)) ? "hotspot-pulse" : ""}`}
              style={{ left: `${object.pos[0]}%`, top: `${object.pos[1]}%`, width: `${object.pos[2]}%`, height: `${object.pos[3]}%` }} />
          ))}
          {p.solved && <span className="absolute left-3 top-3 rounded-md bg-primary px-3 py-2 font-semibold text-primary-foreground">Delivery → kitchen ✓</span>}
        </div>
      </div>
      <nav className="object-controls" aria-label="Investigate desk objects">
        <Button variant="secondary" onClick={() => open("monitor")}>🖥️ Delivery bug</Button>
        {C.clues.map((c) => <Button key={c.id} variant="secondary" onClick={() => open(c.id)}>{c.label}</Button>)}
      </nav>
      <section className="game-inventory parchment rounded-lg p-3">
        <h2 className="font-display text-xl">Inventory · Chapter 2</h2>
        <div>{p.inventory.length ? p.inventory.map((item) => <span key={item} className="font-semibold">🧩 {item}</span>) : <span className="text-sm text-muted-foreground">Abhi bug ki talaash hai, baby. 💙</span>}</div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="ghost" onClick={() => go("intro")}>💌 Opening note</Button>
          <Button variant="ghost" onClick={() => { if (onRestart()) { setPanel(null); setFeedback(null); } }}>{restartActions.chapterTwo}</Button>
          <button className="text-xs text-muted-foreground underline" onClick={onRestartAdventure}>{restartActions.entire}</button>
        </div>
      </section>
      {!voyageOpen && modal && <Dialog stage={panel ?? p.screen} onClose={close}>
        {panel === "hints" ? <>
          <h2 className="font-display text-3xl">Goomba ke hints 💡</h2>
          <ol className="my-3 space-y-3">{C.hints.slice(0, p.hintsUsed).map((hint, i) => <li key={hint}><b>{i + 1}.</b> {hint}</li>)}</ol>
          {p.hintsUsed < 3 && <Button onClick={() => update((x) => ({ ...x, hintsUsed: Math.min(3, x.hintsUsed + 1) }))}>Reveal hint {p.hintsUsed + 1}</Button>}
        </> : panel === "notebook" ? <>
          <h2 className="font-display text-3xl">Desk clue notebook</h2>
          {C.clues.filter((c) => p.visited.includes(c.id)).map((c) => <p key={c.id} className="mt-3"><b>{c.label}:</b> {c.text}</p>)}
          {!p.visited.length && <p className="mt-3">Goomba ke desk notes abhi baaki hain. 💙</p>}
        </> : clue ? <>
          <h2 className="font-display text-3xl">{clue.label}</h2><p className="mt-3">{clue.text}</p>
        </> : p.screen === "intro" ? <>
          <h2 className="font-display text-3xl">{C.title}</h2>
          <p className="mt-4 whitespace-pre-line leading-relaxed">{C.opening}</p>
          <Button className="mt-5 w-full" onClick={() => update((x) => ({ ...x, started: true, screen: "desk" }))}>{C.start}</Button>
        </> : p.screen === "puzzle" ? <>
          <h2 className="font-display text-3xl">{C.puzzleTitle}</h2><p className="mt-3">{C.mission}</p>
          <div className="delivery-code my-4 space-y-2" role="group" aria-label="Select the buggy line">
            {C.lines.map((line, i) => <Button key={i} variant="secondary" aria-label={`Select line ${i + 1}`} aria-pressed={p.selectedLine === i}
              className="delivery-line w-full justify-start text-left" onClick={() => { setFeedback(null); update((x) => ({ ...x, selectedLine: i })); }}>
              <span className="text-gold">{i + 1}</span><code>{i === 1 ? `const birthdayStop = ${p.birthdayStop};` : line}</code>{p.selectedLine === i && <span className="text-xs font-normal">{C.selected}</span>}
            </Button>)}
          </div>
          <fieldset disabled={p.selectedLine !== 1}>
            <legend className="mb-2 font-semibold">birthdayStop</legend>
            <div className="flex gap-2">{[0, 1, 2].map((value) => <Button key={value} variant={p.birthdayStop === value ? "default" : "secondary"} aria-pressed={p.birthdayStop === value} aria-label={`Set birthdayStop to ${value}`} onClick={() => { setFeedback(null); update((x) => ({ ...x, birthdayStop: value })); }}>{value}</Button>)}</div>
          </fieldset>
          {feedback && <p role="status" className="mt-3 font-semibold text-destructive">{feedback}</p>}
          <Button className="mt-4 w-full" onClick={run}>▶ Run program</Button>
          <Button variant="ghost" className="mt-2" onClick={() => go("desk")}>← Desk pe wapas</Button>
        </> : p.screen === "success" ? <>
          <h2 className="font-display text-3xl">{C.successHeading}</h2>
          <p role="status" className="mt-3 font-semibold text-success">Delivery → kitchen ✓</p>
          <p className="mt-3 whitespace-pre-line leading-relaxed">{C.success}</p>
          <p className="mt-4 font-semibold">🧩 {C.reward} added to inventory.</p>
          <Button className="mt-4 w-full" onClick={() => update((x) => ({ ...x, complete: true, screen: "complete" }))}>{C.finishButton}</Button>
          <Button variant="ghost" className="mt-2" onClick={() => go("desk")}>← Desk pe wapas</Button>
        </> : p.screen === "complete" ? <>
          <h2 className="font-display text-3xl">{C.complete}</h2>
          <p className="mt-3 font-semibold">🧩 {C.reward}</p>
          <p className="mt-4">🔒 Chapter 3 · {C.next}</p>
          <Button className="mt-4 w-full" onClick={() => { go("desk"); showVoyage(); }}>{C.mapButton}</Button>
          <Button variant="secondary" className="mt-4" onClick={() => go("success")}>← Goomba ka note</Button>
          <Button variant="ghost" className="mt-3" onClick={() => go("desk")}>← Desk pe wapas</Button>
        </> : null}
      </Dialog>}
    </div>
  );
}