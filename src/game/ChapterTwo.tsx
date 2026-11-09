import { useEffect, useState, type ComponentType, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { chapterTwo as C, restartActions } from "./content";
import { type ChapterTwoProgress } from "./chapterTwo";

import { RoutePuzzle } from "./RoutePuzzle";
import { OpenDeliveryLetter, SealedEnvelope } from "./LetterEnvelope";

type DialogProps = { children: ReactNode; onClose: () => void; stage: string };
// Nancy's letter, with the aside she slipped in lifted onto its own little note.
const asideAt = C.success.indexOf(C.aside);
const letterLead = asideAt < 0 ? C.success : C.success.slice(0, asideAt).replace(/\s+$/, "");
const letterTail = asideAt < 0 ? "" : C.success.slice(asideAt + C.aside.length).replace(/^\s+/, "");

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
  useEffect(() => { if (voyageOpen) { setPanel(null); } }, [voyageOpen]);
  const showVoyage = () => { setPanel(null); onVoyage(); };
  const go = (screen: ChapterTwoProgress["screen"]) => { setPanel(null); update((x) => ({ ...x, screen })); };
  const open = (id: string) => {
    if (id === "monitor") { go(p.solved ? "success" : "puzzle"); return; }
    update((x) => ({ ...x, visited: x.visited.includes(id) ? x.visited : [...x.visited, id] }));
    setPanel(id);
  };
  const clue = C.clues.find((c) => c.id === panel);
  const stagePanel = ["intro", "puzzle", "success", "complete"].includes(p.screen);
  const modal = stagePanel || panel !== null;
  const close = () => { if (stagePanel) { update((x) => ({ ...x, started: true, screen: "desk" })); } setPanel(null); };
  return (
    <div className="game-layout chapter-two-layout">
      <header className="game-header flex flex-wrap items-center justify-between gap-2">
        <h1 className="font-display text-2xl text-gold md:text-4xl">{C.title}</h1>
        <div className="game-tools flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => { setPanel(null); onBack(); }}>← Chapter 1</Button>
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
          {p.solved && <span className="absolute left-3 top-3 rounded-md bg-primary px-3 py-2 font-semibold text-primary-foreground">Delivery → birthday inbox ✓</span>}
        </div>
      </div>
      <nav className="object-controls" aria-label="Investigate desk objects">
        <Button variant="secondary" onClick={() => open("monitor")}>🖥️ Route puzzle</Button>
        {C.clues.map((c) => <Button key={c.id} variant="secondary" onClick={() => open(c.id)}>{c.label}</Button>)}
      </nav>
      <section className="game-inventory parchment rounded-lg p-3">
        <h2 className="font-display text-xl">Inventory · Chapter 2</h2>
        <div>{p.inventory.length ? p.inventory.map((item) => <span key={item} className="font-semibold">🧩 {item}</span>) : <span className="text-sm text-muted-foreground">Chit ke liye raasta banana hai, baby. 💛</span>}</div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="ghost" onClick={() => go("intro")}>💌 Opening note</Button>
          <Button variant="ghost" onClick={() => { if (onRestart()) { setPanel(null); } }}>{restartActions.chapterTwo}</Button>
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
          <div className="letter-dedication">
            <SealedEnvelope />
            <p className="font-hand letter-dedication__text">{C.dedication}</p>
          </div>
          <h2 className="font-display text-3xl text-balance">{C.title}</h2>
          <p className="mt-4 whitespace-pre-line leading-relaxed">{C.opening}</p>
          <div className="letter-footer mt-5">
            <Button className="w-full" onClick={() => update((x) => ({ ...x, started: true, screen: "desk" }))}>{C.start}</Button>
          </div>
        </> : p.screen === "puzzle" ? <>
          <RoutePuzzle p={p} update={update} onBack={() => go("desk")} />
        </> : p.screen === "success" ? <>
          <div className="route-celebration" role="img" aria-label="Hearts celebrating the delivery">💛 ♥ 💛</div>
          <div className="letter-heading">
            <h2 className="font-display text-3xl text-balance">{C.successHeading}</h2>
            {C.courier.image && <span className="letter-courier" role="img" aria-label={C.courier.alt}><img src={C.courier.image} alt="" /></span>}
          </div>
          <p role="status" className="mt-2 font-semibold text-success">{C.delivered}</p>
          <OpenDeliveryLetter>
            <p>{letterLead}</p>
            <p className="letter-aside">{C.aside}</p>
            {letterTail && <p>{letterTail}</p>}
            <p className="font-hand letter-signature">{C.signature}</p>
          </OpenDeliveryLetter>
          <p className="font-semibold">🧩 {C.reward} added to inventory.</p>
          <div className="letter-footer mt-4">
            <Button className="w-full" onClick={() => update((x) => ({ ...x, complete: true, screen: "complete" }))}>{C.finishButton}</Button>
            <Button variant="ghost" onClick={() => go("desk")}>← Desk pe wapas</Button>
          </div>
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