import { InventoryOptions, InventoryIcon, Sparkle } from "./AdventureControls";
import { useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { chapterTwo as C, restartActions } from "./content";
import { updateDelivery, type ChapterTwoProgress } from "./chapterTwo";

import * as delivery from "./reply/session.mjs";
import { RoutePuzzle } from "./RoutePuzzle";
import { OpenDeliveryLetter, SealedEnvelope } from "./LetterEnvelope";

type DialogProps = {
  children: ReactNode;
  onClose: () => void;
  stage: string;
  onBack?: () => void;
  backLabel?: string;
};
// Nancy's letter, with the aside she slipped in lifted onto its own little note.
const asideAt = C.success.indexOf(C.aside);
const letterLead = asideAt < 0 ? C.success : C.success.slice(0, asideAt).replace(/\s+$/, "");
const letterTail = asideAt < 0 ? "" : C.success.slice(asideAt + C.aside.length).replace(/^\s+/, "");

export function ChapterTwo({
  p,
  update,
  onVoyage,
  voyageOpen,
  nextAvailable,
  onRestart,
  onRestartAdventure,
  controls,
  Dialog,
}: {
  p: ChapterTwoProgress;
  update: (f: (p: ChapterTwoProgress) => ChapterTwoProgress) => void;
  onVoyage: () => void;
  voyageOpen: boolean;
  nextAvailable: boolean;
  onRestart: () => boolean;
  onRestartAdventure: () => void;
  controls: ReactNode;
  Dialog: ComponentType<DialogProps>;
}) {
  useEffect(() => {
    if (p.started && !p.solved && !p.delivery) update((x) => updateDelivery(x, (s) => s));
  }, [p.started, p.solved, p.delivery, update]);
  const [panel, setPanel] = useState<string | null>(null);
  useEffect(() => {
    if (voyageOpen) {
      setPanel(null);
    }
  }, [voyageOpen]);
  const showVoyage = () => {
    setPanel(null);
    onVoyage();
  };
  const go = (screen: ChapterTwoProgress["screen"]) => {
    setPanel(null);
    update((x) => ({ ...x, screen }));
  };
  const open = (id: string) => {
    if (id === "monitor") {
      go(p.solved ? "success" : "puzzle");
      return;
    }
    update((x) => ({ ...x, visited: x.visited.includes(id) ? x.visited : [...x.visited, id] }));
    setPanel(id);
  };
  const clue = C.clues.find((c) => c.id === panel);
  const stagePanel = ["intro", "puzzle", "success", "complete"].includes(p.screen);
  const modal = stagePanel || panel !== null;
  const close = () => {
    if (stagePanel) {
      update((x) => ({ ...x, started: true, screen: "desk" }));
    }
    setPanel(null);
  };
  const sceneRef = useRef<HTMLDivElement>(null);
  const inventoryRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const align = () => {
      if (sceneRef.current) {
        const width = `${sceneRef.current.getBoundingClientRect().width}px`;
        if (headerRef.current) headerRef.current.style.width = width;
        if (inventoryRef.current) inventoryRef.current.style.width = width;
      }
    };
    align();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(align);
    if (sceneRef.current) observer?.observe(sceneRef.current);
    window.addEventListener("resize", align);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", align);
    };
  }, []);
  return (
    <div className="game-layout chapter-two-layout">
      <header ref={headerRef} className="chapter-two-header">
        <div className="chapter-two-heading">
          <p className="text-sm text-foreground/80">Chapter 2 · Chit ka jawaab</p>
          <h1 className="font-display text-2xl text-gold md:text-3xl">{C.title}</h1>
        </div>
        <div className="chapter-two-tools">
          <Button variant="secondary" onClick={() => setPanel("notebook")}>
            📓 Notebook ({p.visited.length})
          </Button>
          <Button variant="secondary" onClick={showVoyage}>
            🗺️ Voyage
          </Button>
          <Button
            variant="secondary"
            aria-haspopup="dialog"
            aria-expanded={panel === "sound"}
            onClick={() => setPanel("sound")}
          >
            🔊 Sound
          </Button>
        </div>
      </header>
      <div className="scene-space">
        <div
          ref={sceneRef}
          className="room-scene relative overflow-hidden rounded-lg border-4 border-gold/70 shadow-2xl"
        >
          <img
            src={C.image}
            alt="Pumba’s illustrated coding desk with two monitors, keyboard, microphone and grey gaming chair"
            width={1536}
            height={960}
            className="absolute inset-0 h-full w-full object-cover"
          />
          {[{ id: "monitor", ...C.monitor }, ...C.clues].map((object) => (
            <Button
              variant="ghost"
              key={object.id}
              aria-label={object.label}
              onClick={() => open(object.id)}
              className="hotspot object-hotspot desk-hotspot absolute h-auto p-0 hover:bg-transparent"
              style={{
                left: `${object.pos[0]}%`,
                top: `${object.pos[1]}%`,
                width: `${object.pos[2]}%`,
                height: `${object.pos[3]}%`,
              }}
            >
              <Sparkle />
            </Button>
          ))}
          {p.solved && (
            <span className="absolute left-3 top-3 rounded-md bg-primary px-3 py-2 font-semibold text-primary-foreground">
              {C.successHeading}
            </span>
          )}
        </div>
      </div>
      <nav className="object-controls" aria-label="Investigate desk objects">
        <Button variant="secondary" onClick={() => open("monitor")}>
          🖥️ Route puzzle
        </Button>
        {C.clues.map((c) => (
          <Button key={c.id} variant="secondary" onClick={() => open(c.id)}>
            {c.label}
          </Button>
        ))}
      </nav>
      <section ref={inventoryRef} className="game-inventory chapter-one-inventory parchment">
        <h2 className="font-display text-xl">Inventory</h2>
        <div className="chapter-one-items">
          {p.inventory.map((item) => (
            <span key={item} className="inventory-item">
              <InventoryIcon kind="map" />
              <span>{item}</span>
            </span>
          ))}
        </div>
        <InventoryOptions
          chapter={2}
          onOpeningNote={() => go("intro")}
          onRestartChapter={() => {
            if (onRestart()) setPanel(null);
          }}
          onRestartAdventure={onRestartAdventure}
        />
      </section>
      {!voyageOpen && modal && (
        <Dialog
          stage={panel ?? p.screen}
          onClose={close}
          {...(!panel && p.screen === "complete"
            ? { onBack: () => go("success"), backLabel: "Back to Goomba’s note" }
            : {})}
        >
          {panel === "sound" ? (
            <section className="chapter-two-sound">
              <h2 className="font-display text-3xl">Sound</h2>
              <div className="mt-4">{controls}</div>
            </section>
          ) : panel === "notebook" ? (
            <>
              <h2 className="font-display text-3xl">Desk clue notebook</h2>
              {C.clues
                .filter((c) => p.visited.includes(c.id))
                .map((c) => (
                  <p key={c.id} className="mt-3">
                    <b>{c.label}:</b> {c.text}
                  </p>
                ))}
              {!p.visited.length && (
                <p className="mt-3">Goomba ke desk notes abhi baaki hain. 💙</p>
              )}
            </>
          ) : clue ? (
            <>
              <h2 className="font-display text-3xl">{clue.label}</h2>
              <p className="mt-3">{clue.text}</p>
            </>
          ) : p.screen === "intro" ? (
            <>
              <div className="letter-dedication">
                <SealedEnvelope />
                <p className="font-hand letter-dedication__text">{C.dedication}</p>
              </div>
              <div className="letter-heading">
                <h2 className="font-display text-3xl text-balance">{C.title}</h2>
                <span className="letter-courier" role="img" aria-label={C.courier.alt}>
                  <img src={C.courier.image} alt="" />
                </span>
              </div>
              <p className="mt-4 whitespace-pre-line leading-relaxed">{C.opening}</p>
              <div className="letter-footer mt-5">
                <Button
                  className="w-full"
                  onClick={() => update((x) => ({ ...x, started: true, screen: "desk" }))}
                >
                  {C.start}
                </Button>
              </div>
            </>
          ) : p.screen === "puzzle" ? (
            <>
              <RoutePuzzle p={p} update={update} onBack={() => go("desk")} />
            </>
          ) : p.screen === "success" ? (
            <>
              <div
                className="route-celebration"
                role="img"
                aria-label="Hearts celebrating the delivery"
              >
                💛 ♥ 💛
              </div>
              <div className="letter-heading">
                <h2 className="font-display text-3xl text-balance">{C.successHeading}</h2>
                {C.courier.image && (
                  <span className="letter-courier" role="img" aria-label={C.courier.alt}>
                    <img src={C.courier.image} alt="" />
                  </span>
                )}
              </div>
              <OpenDeliveryLetter>
                <p>{letterLead}</p>
                <p className="letter-aside">{C.aside}</p>
                {letterTail && <p>{letterTail}</p>}
                <p className="font-hand letter-signature">{C.signature}</p>
              </OpenDeliveryLetter>
              <p className="font-semibold">🧩 {C.reward} added to inventory.</p>
              <div className="letter-footer mt-4">
                <Button
                  className="w-full"
                  onClick={() => update((x) => ({ ...x, complete: true, screen: "complete" }))}
                >
                  {C.finishButton}
                </Button>
              </div>
            </>
          ) : p.screen === "complete" ? (
            <>
              <h2 className="font-display text-3xl">{C.complete}</h2>
              <p className="mt-3 font-semibold">🧩 {C.reward}</p>
              {!nextAvailable && <p className="mt-4">🔒 Chapter 3 · {C.next}</p>}
              <Button
                className="mt-4 w-full"
                onClick={() => {
                  go("desk");
                  showVoyage();
                }}
              >
                {C.mapButton}
              </Button>
            </>
          ) : null}
        </Dialog>
      )}
    </div>
  );
}
