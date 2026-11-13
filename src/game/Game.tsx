import { ChapterFour } from './ChapterFour';
import { chapterFourUnlocked } from './chapterFour';
import {BackArrow,Sparkle,KeepsakeIcon,InventoryIcon,InventoryOptions} from "./AdventureControls";
import { ChapterThree } from './ChapterThree';
import {chapterThreeUnlocked} from './chapterThree';
import { useEffect, useRef, useState } from "react";
import * as C from "./content";
import { checkArrangement } from "./puzzle";
import { useProgress, type Progress } from "./useProgress";
import { blip } from "./sound";
import { RecordedVoiceControls } from "./RecordedVoiceControls";
import { useBackgroundMusic } from "./useBackgroundMusic";
import { MusicControls } from "./MusicControls";
import { stopNarration } from "./narration";
import { rewardViewToReopen, hasPhraseProgress, isRewardView, viewedScreen, type AdventureView } from "./navigation";
import { ChapterTwo } from "./ChapterTwo";
import { chapterTwoUnlocked } from "./chapterTwo";
import { Button } from "@/components/ui/button";

type Panel = null | C.HotspotId | "notebook" | "hints" | "chapters" | "finale" | "sound";

export function Game() {
  const { p, setP, resetChapterOne, resetChapterTwo, resetAdventure, loaded } = useProgress();
  const music = useBackgroundMusic(C.backgroundMusic.src);
  const [adventureActive, setAdventureActive] = useState(false);
  const [panel, setPanel] = useState<Panel>(null);
  const play = (k: Parameters<typeof blip>[0]) => blip(k, p.sound);
  const update = (f: (x: Progress) => Progress) => setP(f);
  const view = viewedScreen(p);
  const inChapterTwo = p.activeChapter === 2 && chapterTwoUnlocked(p);
  const inChapterThree = p.activeChapter === 3 && chapterThreeUnlocked(p);
  const inChapterFour = p.activeChapter === 4 && chapterFourUnlocked(p);
  const mainPage = inChapterFour ? 'chapter-four' : inChapterThree ? 'chapter-three' : inChapterTwo ? "chapter-two" : view === "prologue" || view === "intro" ? view : "room";
  const roomScene = useRef<HTMLDivElement>(null);
  const roomHeader = useRef<HTMLElement>(null);
  const roomInventory = useRef<HTMLElement>(null);
  const roomInstructions = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const align = () => {
      if (!roomScene.current) return;
      const width = `${roomScene.current.getBoundingClientRect().width}px`;
      if (roomHeader.current) roomHeader.current.style.width = width;
      if (roomInstructions.current) roomInstructions.current.style.width = width;
      if (roomInventory.current) roomInventory.current.style.width = width;
    };
    align();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(align);
    if (roomScene.current) observer?.observe(roomScene.current);
    window.addEventListener("resize", align);
    return () => { observer?.disconnect(); window.removeEventListener("resize", align); };
  }, [mainPage, loaded]);
  const activePanel = panel === "chapters" ? "chapters" : isRewardView(view) || view === "lock" ? "box" : panel;
  const closePanel = () => {
    setPanel(null);
    if (activePanel === "box") update((x) => ({ ...x, viewedScreen: "room", lastRewardScreen: isRewardView(view) ? view : x.lastRewardScreen }));
  };
  useEffect(() => {
    if (!loaded || document.querySelector('[role="dialog"]')) return;
    window.scrollTo(0, 0);
    const heading = document.querySelector<HTMLElement>("h1");
    if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
  }, [mainPage, loaded]);

  useEffect(() => {
    stopNarration();
    // Cancel speech left over from an older version; never synthesize new speech.
    try { window.speechSynthesis?.cancel?.(); } catch { /* Voice support is optional. */ }
  }, []);

  useEffect(() => {
    if (!p.started) { music.pause(); setAdventureActive(false); }
  }, [p.started, music.pause]);

  if (!loaded) return <div className="min-h-screen" />;
  const returnToChapterOne = () => {
    stopNarration(); setPanel(null);
    update((x) => ({ ...x, activeChapter: 1, viewedScreen: "room" }));
  };
  const enterChapterTwo = () => {
    if (!chapterTwoUnlocked(p)) return;
    stopNarration(); setPanel(null);
    update((x) => ({ ...x, activeChapter: 2, ...(x.activeChapter === 2 ? { chapterTwo: { ...x.chapterTwo, started: true, screen: "desk" as const } } : {}) }));
  };
  const enterChapterThree = () => {
    if (!chapterThreeUnlocked(p)) return;
    stopNarration(); setPanel(null);
    update(x=>({...x,activeChapter:3}));
  };
  const enterChapterFour = () => {
    if (!chapterFourUnlocked(p)) return;
    stopNarration(); setPanel(null);
    update(x => ({ ...x, activeChapter: 4 }));
  };
  const audioControls = <div className="flex flex-wrap items-center gap-2"><MusicControls resumeLabel="Start / Resume music" music={music} configured={Boolean(C.backgroundMusic.src)} resumeAdventure={adventureActive ? undefined : () => { setAdventureActive(true); music.start(); }} /><Button variant="secondary" onClick={() => update(x=>({...x,sound:!x.sound}))} aria-label="Toggle sound">{p.sound?'🔊 Sound effects on':'🔇 Sound effects off'}</Button></div>;
  if (inChapterFour) return <>
    <ChapterFour p={p.chapterFour} update={f => update(x => ({ ...x, chapterFour: f(x.chapterFour) }))} music={music} controls={audioControls} Dialog={Modal} onVoyage={() => setPanel('chapters')} />
    {panel === 'chapters' && <Modal stage="chapters" onClose={() => setPanel(null)}><Chapters p={p} onEnterChapterFour={enterChapterFour} onEnterChapterThree={enterChapterThree} onEnterChapterTwo={enterChapterTwo} onChapterOne={returnToChapterOne}/></Modal>}
  </>;
  if (inChapterThree) return <>
    <ChapterThree p={p.chapterThree} update={f=>update(x=>({...x,chapterThree:f(x.chapterThree)}))} music={music} controls={audioControls} Dialog={Modal} onVoyage={()=>setPanel('chapters')} />
    {panel==='chapters'&&<Modal stage="chapters" onClose={()=>setPanel(null)}><Chapters p={p} onEnterChapterFour={enterChapterFour} onEnterChapterThree={enterChapterThree} onEnterChapterTwo={enterChapterTwo} onChapterOne={returnToChapterOne}/></Modal>}
  </>;
  const restartAll = () => { if (confirm(C.restartActions.confirmEntire)) { resetAdventure(); setPanel(null); } };
  if (inChapterTwo) return <>
    <ChapterTwo p={p.chapterTwo} update={(f) => update((x) => ({ ...x, chapterTwo: f(x.chapterTwo) }))}
      nextAvailable={chapterThreeUnlocked(p)} onVoyage={() => setPanel("chapters")} voyageOpen={panel === "chapters"}
      onRestart={() => { if (confirm(C.restartActions.confirmTwo)) { resetChapterTwo(); setPanel(null); return true; } return false; }}
      onRestartAdventure={restartAll} Dialog={Modal}
      controls={<div className="flex flex-wrap items-center gap-2"><MusicControls resumeLabel="Start / Resume music" music={music} configured={Boolean(C.backgroundMusic.src)} resumeAdventure={adventureActive ? undefined : () => { setAdventureActive(true); music.start(); }} /><Button variant="secondary" onClick={() => update((x) => ({ ...x, sound: !x.sound }))} aria-label="Toggle sound">{p.sound ? "🔊 Sound effects on" : "🔇 Sound effects off"}</Button></div>} />
    {panel === "chapters" && <Modal stage="chapters" onClose={() => setPanel(null)}><Chapters p={p} onEnterChapterFour={enterChapterFour} onEnterChapterThree={enterChapterThree} onEnterChapterTwo={enterChapterTwo} onChapterOne={returnToChapterOne} /></Modal>}
  </>;
  if (view === "prologue") return <Prologue onContinue={() => update((x) => ({ ...x, prologueComplete: true, viewedScreen: "intro" }))} />;
  if (view === "intro") return <Intro onBack={() => update((x) => ({ ...x, viewedScreen: "prologue" }))} onStart={() => { setAdventureActive(true); music.start(); play("click"); update((x) => ({ ...x, started: true, viewedScreen: "room" })); }} />;

  const open = (id: C.HotspotId) => {
    play("click");
    const h = C.hotspots[id];
    update((x) => ({
      ...x,
      ...(id === "box" ? { viewedScreen: x.solved ? rewardViewToReopen(x) : "lock" as AdventureView } : {}),
      visited: x.visited.includes(id) ? x.visited : [...x.visited, id],
      clues: h.clue && !x.clues.includes(h.clue.id) ? [...x.clues, h.clue.id] : x.clues,
      inventory: h.item && !x.inventory.includes(h.item) ? [...x.inventory, h.item] : x.inventory,
    }));
    setPanel(id === "box" ? null : id);
  };

  return (
    <div className="game-layout chapter-one-layout">
      <header ref={roomHeader} className="chapter-one-header">
        <div className="chapter-one-title">
          <BackArrow label="Back to birthday welcome" onClick={() => update(x=>({...x,viewedScreen:"intro"}))} className="chapter-one-title-back"/>
          <h1 className="font-display text-gold">{C.title}</h1>
        </div>
        <div className="chapter-one-tools">
          <ToolBtn onClick={() => setPanel("notebook")}>Notebook ({p.clues.length})</ToolBtn>
          <ToolBtn onClick={() => setPanel("hints")}>Hints ({p.hintsUsed}/3)</ToolBtn>
          <ToolBtn onClick={() => setPanel("chapters")}>Voyage</ToolBtn>
          <Button variant="secondary" aria-haspopup="dialog" aria-expanded={panel === "sound"} onClick={() => setPanel("sound")}>🔊 Sound</Button>
        </div>
      </header>
      <div ref={roomInstructions} className="chapter-one-instructions">
        <p>Chapter 1 · The Missing Treasure · Tap anything that sparkles.</p>
        {p.started && !p.chapterComplete && (p.solved || p.slots.some(Boolean)) && <button type="button" className="chapter-one-back" onClick={()=>open("box")}>Resume adventure</button>}
      </div>

      <div className="scene-space">
      <div ref={roomScene} className="room-scene relative overflow-hidden rounded-2xl border-4 border-gold/70 shadow-2xl">
        <img src={C.images.livingRoom} alt="The captain's living room" className="absolute inset-0 h-full w-full object-cover" />
        <img src={C.images.crewFigures} alt="" className="pointer-events-none absolute" style={{ left: "7%", top: "53%", width: "28%" }} />
        <div className="pointer-events-none absolute parchment scene-log-label flex items-center justify-center rounded-md font-display leading-none" style={{ left: "78%", top: "82%", width: "12%", height: "8%", transform: "rotate(-6deg)" }}>
          Captain's Log
        </div>
        {(Object.keys(C.hotspots) as C.HotspotId[]).map((id) => {
          const [l, t, w, h] = C.hotspots[id].pos;
          const seen = p.visited.includes(id);
          return (
            <button key={id} aria-label={C.hotspots[id].label} onClick={() => open(id)}
              className="hotspot object-hotspot absolute"
              style={{ left: `${l}%`, top: `${t}%`, width: `${w}%`, height: `${h}%` }}><Sparkle/></button>
          );
        })}
        {p.solved && (
          <div
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-gold px-2 py-1 text-xs font-bold text-primary-foreground"
            style={{
              left: `${C.hotspots.box.pos[0] + C.hotspots.box.pos[2] / 2}%`,
              top: `${C.hotspots.box.pos[1] + C.hotspots.box.pos[3] / 2}%`,
            }}
          >Opened ✓</div>
        )}
      </div>

      </div>

      <nav aria-label={C.objectControls.label} className="object-controls">
        {C.objectControls.objects.map(({ id, label }) => (
          <button key={id} type="button" onClick={() => open(id)}
            className="rounded-full border-2 border-gold bg-secondary px-3 py-2 text-sm font-semibold text-secondary-foreground transition hover:bg-accent">{label}</button>
        ))}
      </nav>

      <section ref={roomInventory} className="game-inventory chapter-one-inventory parchment">
        <h2 className="font-display text-xl">Inventory</h2>
        <div className="chapter-one-items">
          {p.inventory.length === 0 && <span className="text-sm text-muted-foreground">Empty. Go explore, Captain.</span>}
          {p.inventory.map(item=>item==="Captain's log" ? (
            <button type="button" key={item} className="inventory-item inventory-readable" onClick={()=>open("log")}>
              <InventoryIcon kind="book"/> <span>Captain’s log</span>
            </button>
          ) : (
            <span key={item} className="inventory-item"><InventoryIcon kind="map"/><span>{item}</span></span>
          ))}
        </div>
        <InventoryOptions onRestartChapter={()=>{if(confirm(C.restartActions.confirmOne)){resetChapterOne();setPanel(null);}}} onRestartAdventure={restartAll}/>
      </section>

      {activePanel && (
        <Modal onClose={closePanel} stage={activePanel === "box" ? view : activePanel}
          {...(activePanel === "box" ? {backLabel: ({lock:"Back to room",memory:"Back to room",drawer:"Back to LEGO memory",phrase:"Back to drawer instruction",tease:"Back to secret phrase",response:"Back to question",complete:"Back to your answer"} as Record<string,string>)[view] ?? "Back to room",
            onBack:()=>{const target=({lock:"room",memory:"room",drawer:"memory",phrase:"drawer",tease:"phrase",response:"tease",complete:p.teaseAnswer!==null?"response":"tease"} as Record<string,AdventureView>)[view] ?? "room";setPanel(null);update(x=>({...x,viewedScreen:target,lastRewardScreen:target==="room"&&isRewardView(view)?view:x.lastRewardScreen}));}} : {})}>
          {activePanel === "box" ? (
            <LockPanel p={p} update={update} play={play} onEnterChapterTwo={enterChapterTwo} />
          ) : activePanel === "sound" ? (
            <section className="chapter-one-sound"><h2 className="font-display text-3xl">Sound</h2><div className="mt-4">{audioControls}</div></section>
          ) : activePanel === "notebook" ? (
            <Notebook p={p} />
          ) : activePanel === "hints" ? (
            <Hints p={p} update={update} />
          ) : activePanel === "chapters" || activePanel === "finale" ? (
            <Chapters p={p} onEnterChapterFour={enterChapterFour} onEnterChapterThree={enterChapterThree} onEnterChapterTwo={enterChapterTwo} onChapterOne={returnToChapterOne} />
          ) : (
            <Dialogue id={activePanel} />
          )}
        </Modal>
      )}
    </div>
  );
}


function ToolBtn(props: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button {...props} className="rounded-full border-2 border-gold bg-secondary px-3 py-1.5 text-sm font-semibold text-secondary-foreground transition hover:bg-accent" />;
}


function Prologue({ onContinue }: { onContinue: () => void }) {
  const [viewChat, setViewChat] = useState(false);
  const [zoom, setZoom] = useState(1);
  const openChat = () => { setZoom(1); setViewChat(true); };
  return (
    <div className="game-intro flex items-center justify-center p-4">
      <article className="prologue-card parchment love-letter relative w-full max-w-2xl rounded-2xl p-7 text-center md:p-10">
        <p className="text-sm text-blush-deep">{C.prologue.caption}</p>
        <h1 className="mt-3 font-display text-3xl leading-tight md:text-4xl">{C.prologue.heading}</h1>
        <p className="mt-3 font-semibold text-blush-deep">{C.prologue.openingLine}</p>
        <button type="button" onClick={openChat} aria-label={C.prologue.readChat} title={C.prologue.readChat} className="polaroid mx-auto my-4 block w-fit -rotate-2">
          <img src={C.prologue.image} alt={C.prologue.imageAlt} className="chat-preview" />
        </button>
        <div className="mt-4 space-y-3 text-left leading-relaxed">
          {C.prologue.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </div>
        <button type="button" onClick={openChat}
          className="mt-5 rounded-full bg-primary px-6 py-3 font-display text-2xl text-primary-foreground shadow-lg">{C.prologue.continue}</button>
      </article>
      {viewChat && (
        <Modal onClose={() => setViewChat(false)} onBack={() => setViewChat(false)} backLabel="Back to memory" stage="first-chat" imageView>
          <div className="chat-viewer-heading">
          <h2 data-stage-heading tabIndex={-1} className="font-display text-2xl">{C.prologue.readChat}</h2>
          <div className="chat-zoom-controls">
            <button type="button" disabled={zoom <= 1} onClick={() => setZoom((x) => Math.max(1, x - 0.5))}
              className="rounded-full border-2 border-border bg-card px-3 py-2 disabled:opacity-40">{C.prologue.zoomOut}</button>
            <button type="button" disabled={zoom >= 3} onClick={() => setZoom((x) => Math.min(3, x + 0.5))}
              className="rounded-full border-2 border-border bg-card px-3 py-2 disabled:opacity-40">{C.prologue.zoomIn}</button>
          </div>
          </div>
          <div className="chat-image-scroll" tabIndex={0} role="region" aria-label={C.prologue.imageRegion}>
            <img src={C.prologue.image} alt={C.prologue.imageAlt} className="chat-full-image" style={{ width: `${zoom * 100}%` }} />
          </div>
          <button type="button" onClick={onContinue} className="mt-5 rounded-full bg-primary px-6 py-3 font-display text-2xl text-primary-foreground shadow-lg">{C.prologue.startAdventure}</button>
        </Modal>
      )}
    </div>
  );
}

function Intro({ onStart, onBack }: { onStart: () => void; onBack: () => void }) {
  return (
    <div className="game-intro flex items-center justify-center p-4">
      <div className="intro-card parchment love-letter relative max-w-xl rounded-2xl p-7 text-center md:p-12">
        <div aria-hidden className="absolute -top-5 left-1/2 flex h-10 w-10 -translate-x-1/2 items-center justify-center rounded-full bg-blush-deep text-lg text-parchment shadow-lg">♥</div>
        <p className="font-display text-lg text-accent">{C.title}</p>
        <h1 className="mt-3 font-display text-4xl leading-tight md:text-5xl">{C.intro.heading}</h1>
        <img src={C.images.crewFigures} alt="Captain Pumba and First Mate Nancy" className="mx-auto my-4 w-56" />
        <p className="text-base leading-relaxed">{C.intro.body}</p>
        <p className="mt-5 inline-block -rotate-2 rounded-lg bg-blush/30 px-4 py-1 font-display text-2xl text-blush-deep">{C.intro.dedication}</p>
        <RecordedVoiceControls narration={C.narration.intro} />
        <button onClick={onStart} className="mt-6 rounded-full bg-primary px-8 py-3 font-display text-2xl text-primary-foreground shadow-lg transition hover:scale-105">
          {C.intro.cta}
        </button>
        <BackArrow label="Back to first chat" className="card-back-arrow" onClick={onBack}/>
      </div>
    </div>
  );
}

function Modal({ children, onClose, stage, imageView = false, onBack, backLabel }: { children: React.ReactNode; onClose: () => void; stage: string; imageView?: boolean; onBack?:()=>void; backLabel?:string }) {
  const scrollPanel = useRef<HTMLDivElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const viewport = window.visualViewport;
    let frame = 0;
    const fitViewport = () => {
      const element = backdrop.current;
      if (!element) return;
      element.style.setProperty("--dialog-height", `${viewport?.height ?? window.innerHeight}px`);
      element.style.setProperty("--dialog-top", `${viewport?.offsetTop ?? 0}px`);
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        // Keep the input and submit action reachable above an on-screen keyboard.
        if (scrollPanel.current?.contains(document.activeElement) && document.activeElement?.tagName === "INPUT") {
          scrollPanel.current.scrollTop = scrollPanel.current.scrollHeight;
        }
      });
    };
    fitViewport();
    viewport?.addEventListener("resize", fitViewport);
    viewport?.addEventListener("scroll", fitViewport);
    window.addEventListener("resize", fitViewport);
    return () => {
      cancelAnimationFrame(frame);
      viewport?.removeEventListener("resize", fitViewport);
      viewport?.removeEventListener("scroll", fitViewport);
      window.removeEventListener("resize", fitViewport);
      const canRestore = previousFocus?.isConnected && previousFocus !== document.body;
      const target = canRestore ? previousFocus : document.querySelector<HTMLElement>("h1");
      if (target) {
        if (!canRestore) target.tabIndex = -1;
        target.focus({ preventScroll: true });
      }
    };
  }, []);
  useEffect(() => {
    const panel = scrollPanel.current;
    if (!panel) return;
    panel.scrollTop = 0;
    const heading = panel.querySelector<HTMLElement>("[data-stage-heading], h2");
    if (heading) {
      heading.id = "game-dialog-title";
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }, [stage]);

  return (
    <div ref={backdrop} className="game-dialog-backdrop fixed z-50 flex items-end justify-center bg-background/70 backdrop-blur-sm md:items-center" onClick={onClose}
      onKeyDown={(event) => {
        if (event.key === "Escape") { event.preventDefault(); onClose(); }
        if (event.key !== "Tab") return;
        const buttons = Array.from(backdrop.current?.querySelectorAll<HTMLElement>("button:not(:disabled), input:not(:disabled), a[href], [tabindex='0']") ?? []);
        const first = buttons[0], last = buttons.at(-1);
        const active = document.activeElement;
        if (!buttons.includes(active as HTMLElement) || (event.shiftKey ? active === first : active === last)) {
          event.preventDefault();
          (event.shiftKey ? last : first)?.focus();
        }
      }}>
      <div role="dialog" aria-modal="true" aria-labelledby="game-dialog-title" className={`game-dialog parchment relative w-full rounded-2xl ${imageView ? "chat-image-dialog" : "max-w-lg"}`} onClick={(e) => e.stopPropagation()}>
        {onBack&&<BackArrow className="dialog-back-arrow" label={backLabel??"Back"} onClick={onBack}/>}
        <button onClick={onClose} title="Close" aria-label="Close" className="dialog-close absolute right-2 top-1 z-10 flex items-center justify-center text-2xl">×</button>
        <div ref={scrollPanel} data-panel-scroll className="game-dialog-scroll overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
}

function Dialogue({ id }: { id: C.HotspotId }) {
  const h = C.hotspots[id];
  return (
    <div>
      <h2 className="font-display text-3xl">{h.title}</h2>
      {h.dialogue.map((d, i) => <p key={i} className="mt-3 whitespace-pre-line">{d}</p>)}
      {id === "nancy" && <RecordedVoiceControls narration={C.narration.nancy} />}
      {h.clue && <p className="mt-4 rounded-lg bg-muted p-2 text-sm font-semibold">✍️ Added to your clue notebook.</p>}
      {h.item && <p className="mt-2 rounded-lg bg-muted p-2 text-sm font-semibold">🎒 {h.item} added to inventory.</p>}
    </div>
  );
}

function Notebook({ p }: { p: Progress }) {
  const all = Object.values(C.hotspots).flatMap((h) => (h.clue ? [h.clue] : []));
  const found = all.filter((c) => p.clues.includes(c.id));
  return (
    <div>
      <h2 className="font-display text-3xl">Clue Notebook</h2>
      <p className="text-sm text-muted-foreground">{found.length} of {all.length} clues found</p>
      <ul className="mt-3 space-y-2">
        {found.map((c) => (
          <li key={c.id} className="rounded-lg border border-border p-2"><b>{c.source}:</b> {c.text}</li>
        ))}
        {found.length === 0 && <li>Nothing yet. Investigate the room.</li>}
      </ul>
    </div>
  );
}

function Hints({ p, update }: { p: Progress; update: (f: (x: Progress) => Progress) => void }) {
  return (
    <div>
      <h2 className="font-display text-3xl">Hints</h2>
      <p className="text-sm text-muted-foreground">A true captain tries first. Each hint reveals a little more.</p>
      <ol className="mt-3 space-y-2">
        {C.hints.slice(0, p.hintsUsed).map((h, i) => (
          <li key={i} className="rounded-lg bg-muted p-2"><b>Hint {i + 1}:</b> {h}</li>
        ))}
      </ol>
      {p.hintsUsed < C.hints.length ? (
        <button onClick={() => update((x) => ({ ...x, hintsUsed: x.hintsUsed + 1 }))}
          className="mt-3 rounded-full bg-primary px-4 py-2 font-semibold text-primary-foreground">
          Reveal hint {p.hintsUsed + 1}
        </button>
      ) : <p className="mt-3 text-sm">No more hints. You've got this.</p>}
    </div>
  );
}

function LockPanel({ p, update, play, onEnterChapterTwo }: { p: Progress; update: (f: (x: Progress) => Progress) => void; play: (k: "click" | "good" | "bad" | "win") => void; onEnterChapterTwo: () => void }) {
  const [feedback, setFeedback] = useState<{ tone: "bad" | "good"; text: string } | null>(null);
  const [shake, setShake] = useState(false);
  const ids = Object.keys(C.symbols) as C.SymbolId[];

  if (p.solved) return <Ending p={p} update={update} play={play} onEnterChapterTwo={onEnterChapterTwo} />;

  const setSlot = (i: number, v: C.SymbolId | null) => {
    play("click");
    setFeedback(null);
    update((x) => {
      const slots = x.slots.map((s) => (s === v ? null : s));
      slots[i] = v;
      return { ...x, slots };
    });
  };
  const nextFree = (v: C.SymbolId) => {
    const i = p.slots.findIndex((s) => !s);
    if (i >= 0) setSlot(i, v);
  };

  const submit = () => {
    const r = checkArrangement(p.slots);
    if (!r.complete) { setFeedback({ tone: "bad", text: C.lockFeedback.incomplete }); return; }
    if (r.ok) {
      play("win");
      update((x) => ({ ...x, solved: true, viewedScreen: "memory", inventory: x.inventory.includes(C.rewardItem) ? x.inventory : [...x.inventory, C.rewardItem] }));
    } else {
      play("bad");
      setShake(true); setTimeout(() => setShake(false), 800);
      setFeedback({ tone: "bad", text: `${C.lockFeedback.incorrect} ${C.lockFeedback.positioned.replace("{correct}", String(r.correct))}` });
    }
  };

  return (
    <div>
      <h2 className="font-display text-3xl">{C.hotspots.box.title}</h2>
      <p className="mt-1">{C.hotspots.box.dialogue[0]}</p>
      <div className={`mt-4 grid grid-cols-4 gap-2 ${shake ? "shake" : ""}`}>
        {p.slots.map((s, i) => (
          <button key={i} onClick={() => s && setSlot(i, null)}
            className="flex aspect-square flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-muted text-4xl"
            aria-label={`Slot ${i + 1}${s ? `: ${C.symbols[s].label}, tap to remove` : ", empty"}`}>
            {s ? <KeepsakeIcon id={s}/> : ""}
            <span className="text-xs font-bold text-muted-foreground">{i + 1}</span>
          </button>
        ))}
      </div>
      <p className="mt-3 text-sm text-muted-foreground">Tap a keepsake to place it in the next empty slot. Tap a slot to clear it.</p>
      <div className="keepsake-choices">
        {ids.map((id) => (
          <button key={id} onClick={() => nextFree(id)} disabled={p.slots.includes(id)} title={C.symbols[id].label} aria-label={C.symbols[id].label}
            className="keepsake-choice rounded-xl border-2 border-border bg-card disabled:opacity-40">
            <KeepsakeIcon id={id}/>
          </button>
        ))}
      </div>
      {feedback && <p role="status" className="mt-3 rounded-lg bg-destructive/15 p-2 text-sm font-semibold text-destructive">{feedback.text}</p>}
      <button onClick={submit} className="mt-4 w-full rounded-full bg-primary py-3 font-display text-2xl text-primary-foreground">Try the lock 🔒</button>
    </div>
  );
}

function Ending({ p, update, play, onEnterChapterTwo }: { p: Progress; update: (f: (x: Progress) => Progress) => void; play: (k: "click" | "good" | "bad" | "win") => void; onEnterChapterTwo: () => void }) {
  const [value, setValue] = useState("");
  const [wrong, setWrong] = useState(false);
  const check = (e: React.FormEvent) => {
    e.preventDefault();
    if (C.phraseMatches(value)) { play("good"); setWrong(false); update((x) => ({ ...x, phraseAccepted: true, viewedScreen: "tease" })); }
    else { play("bad"); setWrong(true); }
  };
  const answer = C.tease.options.find((option) => option.id === p.teaseAnswer);
  const stage = viewedScreen(p);
  const go = (viewedScreen: AdventureView) => update((x) => ({ ...x, viewedScreen, lastRewardScreen: viewedScreen === "room" && isRewardView(stage) ? stage : x.lastRewardScreen }));

  if (stage === "complete") {
    return (
      <div className="text-center">
        <h2 data-stage-heading tabIndex={-1} className="font-display text-3xl">{C.chapterComplete.heading}</h2>
        <p className="mt-3">{C.chapterComplete.body}</p>
        <RecordedVoiceControls narration={C.narration.complete} />
        {chapterTwoUnlocked(p) && <Button className="mt-4 w-full" onClick={onEnterChapterTwo}>{C.chapterTwo.enter}</Button>}

      </div>
    );
  }
  if (stage === "tease" || stage === "response") {
    return (
      <div className="text-center">
        <p role="status" className="rounded-lg bg-muted p-2 font-semibold">{C.phrase.right}</p>
        <h2 data-stage-heading tabIndex={-1} className="mt-4 font-display text-2xl">{C.tease.question}</h2>
        {stage === "response" && answer ? (
          <>
            <p className="mt-3 font-semibold">{answer.label}</p>
            <p className="mt-2">{answer.response}</p>
            <button onClick={() => { play("click"); update((x) => ({ ...x, phraseAccepted: true, chapterComplete: true, viewedScreen: "complete" })); }}
              className="mt-4 w-full rounded-full bg-primary py-3 font-display text-2xl text-primary-foreground">{C.tease.continue}</button>

          </>
        ) : (
          <>
            <RecordedVoiceControls narration={C.narration.phraseAccepted} />
            <div className="mt-3 flex flex-col gap-2">
              {C.tease.options.map((o) => (
                <button key={o.id} aria-label={o.label} aria-pressed={o.id === p.teaseAnswer}
                  onClick={() => { play("click"); update((x) => ({ ...x, teaseAnswer: o.id, viewedScreen: "response" })); }}
                  className="rounded-full border-2 border-border bg-card px-3 py-2 text-sm font-semibold">
                  {o.id === p.teaseAnswer && <span aria-hidden>✓ </span>}{o.label}
                </button>
              ))}
            </div>

          </>
        )}
      </div>
    );
  }
  if (stage === "memory") {
    return (
      <div className="text-center">
        <h2 data-stage-heading tabIndex={-1} className="font-display text-3xl">{C.success.heading}</h2>
        <figure className="polaroid mx-auto my-4 w-44 -rotate-3">
          <img src={C.success.memoryPhoto ?? C.images.crewFigures} alt={C.success.memoryPhoto ? "Our LEGO store memory" : "Captain Pumba and First Mate Nancy"} className="aspect-square w-full bg-muted object-contain" />
        </figure>
        <div className="rounded-xl border border-blush-deep/30 bg-card/70 p-3 text-left shadow-md">
          <p className="font-display text-lg text-blush-deep">{C.rewardFlow.memoryTitle}</p>
          <p className="mt-1 leading-relaxed">{C.success.body}</p>
        </div>
        <p className="mt-3 font-semibold">{C.rewardFlow.rewardMessage}</p>
        <button onClick={() => { play("click"); update((x) => ({ ...x, rewardStage: x.rewardStage === "phrase" ? "phrase" : "drawer", viewedScreen: "drawer" })); }}
          className="mt-4 w-full rounded-full bg-primary py-3 font-display text-2xl text-primary-foreground">{C.rewardFlow.nextFromMemory}</button>

      </div>
    );
  }
  if (stage === "drawer") {
    return (
      <div className="text-center">
        <div className="relative mt-4 rounded-xl border-2 border-dashed border-blush-deep/50 bg-blush/20 p-3 pt-4 text-left font-semibold shadow-md">
          <span aria-hidden className="absolute -top-3 right-3 rounded-full bg-blush-deep px-2 text-sm text-parchment">♥</span>
          <h2 data-stage-heading tabIndex={-1}>{C.success.drawer}</h2>
        </div>
        <button onClick={() => { play("click"); update((x) => ({ ...x, rewardStage: "phrase", viewedScreen: "phrase" })); }}
          className="mt-4 w-full rounded-full bg-primary py-3 font-display text-2xl text-primary-foreground">{p.rewardStage === "phrase" || hasPhraseProgress(p) ? C.navigation.continue : C.rewardFlow.drawerConfirmed}</button>

      </div>
    );
  }
  if (hasPhraseProgress(p)) {
    return (
      <div className="text-left">
        <h2 data-stage-heading tabIndex={-1} className="font-display text-xl">{C.phrase.heading}</h2>
        <p role="status" className="mt-3 rounded-lg bg-muted p-2 font-semibold">{C.phrase.right}</p>
        <button type="button" onClick={() => go("tease")}
          className="mt-3 w-full rounded-full bg-primary py-2 font-display text-xl text-primary-foreground">{C.navigation.continue}</button>

      </div>
    );
  }
  return (
    <form onSubmit={check} className="text-left">
      <h2 data-stage-heading tabIndex={-1} className="font-display text-xl">{C.phrase.heading}</h2>
      <p className="mt-1 text-sm">{C.phrase.prompt}</p>
      <input id="secret-phrase" aria-label={C.phrase.label} value={value} autoComplete="off"
        onChange={(e) => { setValue(e.target.value); setWrong(false); }}
        className="mt-2 w-full rounded-lg border-2 border-border bg-card px-3 py-2" />
      {wrong && <p role="status" className="mt-2 rounded-lg bg-destructive/15 p-2 text-sm font-semibold text-destructive">{C.phrase.wrong}</p>}
      <button type="submit" className="mt-3 w-full rounded-full bg-primary py-2 font-display text-xl text-primary-foreground">{C.phrase.button}</button>

    </form>
  );
}

function Chapters({ p, onEnterChapterTwo, onEnterChapterThree, onEnterChapterFour, onChapterOne }: { p: Progress; onEnterChapterFour: () => void; onEnterChapterTwo: () => void; onEnterChapterThree: () => void; onChapterOne: () => void }) {
  return (
    <div>
      <h2 className="font-display text-3xl">The Voyage</h2>
      <ul className="mt-3 space-y-2">
        {C.chapters.filter((c) => c.id <= 2 || (c.id === 3 ? chapterTwoUnlocked(p) || chapterThreeUnlocked(p) || p.chapterThree.complete : chapterFourUnlocked(p) || p.chapterFour.complete)).map((c) => {
          const locked = c.id === 4 ? !chapterFourUnlocked(p) : c.id === 3 ? !chapterThreeUnlocked(p) : c.id === 2 ? !chapterTwoUnlocked(p) : c.locked;
          const complete = c.id === 1 ? p.chapterComplete : c.id === 2 ? p.chapterTwo.complete : c.id === 3 ? p.chapterThree.complete : p.chapterFour.complete;
          return <li key={c.id} className={`rounded-lg border-2 border-border p-3 ${locked ? "opacity-60" : ""}`}>
            {locked ? "🔒" : complete ? "✅" : "⚓"} {c.name}
            {!locked && <Button variant="secondary" className="mt-2 w-full" onClick={c.id === 1 ? onChapterOne : c.id===3 ? onEnterChapterThree : c.id===4 ? onEnterChapterFour : onEnterChapterTwo}>{c.id === 4 ? C.chapterFour.title : c.id === 3 ? C.chapterThree.title : c.id === 1 ? "Chapter 1 mein wapas" : p.activeChapter === 2 ? C.chapterTwo.resume : C.chapterTwo.enter}</Button>}
            {locked && <p className="text-sm text-muted-foreground">{c.lockedMessage}</p>}
          </li>;
        })}
        {chapterFourUnlocked(p) && <li className="rounded-lg border-2 border-gold p-3">
          <p className="font-display text-xl">{C.lockedFinale}</p>
        </li>}
      </ul>
    </div>
  );
}
