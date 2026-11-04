import { useEffect, useState } from "react";
import * as C from "./content";
import { checkArrangement } from "./puzzle";
import { useProgress, type Progress } from "./useProgress";
import { blip } from "./sound";
import { RecordedVoiceControls } from "./RecordedVoiceControls";
import { useBackgroundMusic } from "./useBackgroundMusic";
import { MusicControls } from "./MusicControls";
import { stopNarration } from "./narration";

type Panel = null | C.HotspotId | "notebook" | "hints" | "chapters" | "finale";

export function Game() {
  const { p, setP, reset, loaded } = useProgress();
  const music = useBackgroundMusic(C.backgroundMusic.src);
  const [adventureActive, setAdventureActive] = useState(false);
  const [panel, setPanel] = useState<Panel>(null);
  const play = (k: Parameters<typeof blip>[0]) => blip(k, p.sound);
  const update = (f: (x: Progress) => Progress) => setP(f);

  useEffect(() => {
    stopNarration();
    // Cancel speech left over from an older version; never synthesize new speech.
    try { window.speechSynthesis?.cancel?.(); } catch { /* Voice support is optional. */ }
  }, []);

  useEffect(() => {
    if (!p.started) { music.pause(); setAdventureActive(false); }
  }, [p.started, music.pause]);

  if (!loaded) return <div className="min-h-screen" />;
  if (!p.started) return <Intro onStart={() => { setAdventureActive(true); music.start(); play("click"); update((x) => ({ ...x, started: true })); }} />;

  const open = (id: C.HotspotId) => {
    play("click");
    const h = C.hotspots[id];
    update((x) => ({
      ...x,
      visited: x.visited.includes(id) ? x.visited : [...x.visited, id],
      clues: h.clue && !x.clues.includes(h.clue.id) ? [...x.clues, h.clue.id] : x.clues,
      inventory: h.item && !x.inventory.includes(h.item) ? [...x.inventory, h.item] : x.inventory,
    }));
    setPanel(id);
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col gap-3 p-3 md:p-5">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="font-display text-2xl text-gold md:text-4xl">{C.title}</h1>
        <div className="flex flex-wrap gap-2">
          <ToolBtn onClick={() => setPanel("notebook")}>📓 Notebook ({p.clues.length})</ToolBtn>
          <ToolBtn onClick={() => setPanel("hints")}>💡 Hints ({p.hintsUsed}/3)</ToolBtn>
          <ToolBtn onClick={() => setPanel("chapters")}>🗺️ Voyage</ToolBtn>
          <ToolBtn onClick={() => update((x) => ({ ...x, sound: !x.sound }))} aria-label="Toggle sound">
            {p.sound ? "🔊 Sound effects on" : "🔇 Sound effects off"}
          </ToolBtn>
        </div>
      </header>
      <MusicControls music={music} configured={Boolean(C.backgroundMusic.src)}
        resumeAdventure={adventureActive ? undefined : () => { setAdventureActive(true); music.start(); }} />

      <p className="text-sm text-foreground/80">Chapter 1: The Missing Treasure. Tap glowing things in the room to investigate.</p>

      <div className="relative w-full overflow-hidden rounded-2xl border-4 border-gold/70 shadow-2xl" style={{ aspectRatio: "16 / 10" }}>
        <img src={C.images.livingRoom} alt="The captain's living room" className="absolute inset-0 h-full w-full object-cover" />
        <img src={C.images.crewFigures} alt="" className="pointer-events-none absolute" style={{ left: "7%", top: "53%", width: "28%" }} />
        <div className="pointer-events-none absolute parchment flex items-center justify-center rounded-md font-display text-[1.6vw] leading-none md:text-xl" style={{ left: "78%", top: "82%", width: "12%", height: "8%", transform: "rotate(-6deg)" }}>
          Captain's Log
        </div>
        {(Object.keys(C.hotspots) as C.HotspotId[]).map((id) => {
          const [l, t, w, h] = C.hotspots[id].pos;
          const seen = p.visited.includes(id);
          return (
            <button key={id} aria-label={C.hotspots[id].label} onClick={() => open(id)}
              className={`hotspot absolute ${seen ? "" : "hotspot-pulse"}`}
              style={{ left: `${l}%`, top: `${t}%`, width: `${w}%`, height: `${h}%` }} />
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

      <section className="parchment rounded-xl p-3">
        <h2 className="font-display text-xl">Inventory</h2>
        <div className="mt-1 flex flex-wrap gap-2">
          {p.inventory.length === 0 && <span className="text-sm text-muted-foreground">Empty. Go explore, Captain.</span>}
          {p.inventory.map((i) => (
            <span key={i} className="rounded-lg border border-border bg-muted px-3 py-1 text-sm font-semibold">
              {i === C.rewardItem ? "🧩 " : "📜 "}{i}
            </span>
          ))}
        </div>
        <button onClick={() => { if (confirm("Restart the chapter?")) { reset(); setPanel(null); } }}
          className="mt-2 text-xs text-muted-foreground underline">Restart chapter</button>
      </section>

      {panel && (
        <Modal onClose={() => setPanel(null)}>
          {panel === "box" ? (
            <LockPanel p={p} update={update} play={play} />
          ) : panel === "notebook" ? (
            <Notebook p={p} />
          ) : panel === "hints" ? (
            <Hints p={p} update={update} />
          ) : panel === "chapters" || panel === "finale" ? (
            <Chapters p={p} />
          ) : (
            <Dialogue id={panel} />
          )}
        </Modal>
      )}
    </div>
  );
}

function ToolBtn(props: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button {...props} className="rounded-full border-2 border-gold bg-secondary px-3 py-1.5 text-sm font-semibold text-secondary-foreground transition hover:bg-accent" />;
}

function Intro({ onStart }: { onStart: () => void }) {
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="parchment love-letter relative max-w-xl rounded-2xl p-7 text-center md:p-12">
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
      </div>
    </div>
  );
}

function Modal({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-background/70 p-3 backdrop-blur-sm md:items-center" onClick={onClose}>
      <div className="parchment relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl p-5" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} aria-label="Close" className="absolute right-3 top-2 text-2xl">×</button>
        {children}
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

function LockPanel({ p, update, play }: { p: Progress; update: (f: (x: Progress) => Progress) => void; play: (k: "click" | "good" | "bad" | "win") => void }) {
  const [feedback, setFeedback] = useState<{ tone: "bad" | "good"; text: string } | null>(null);
  const [shake, setShake] = useState(false);
  const ids = Object.keys(C.symbols) as C.SymbolId[];

  if (p.solved) return <Ending p={p} update={update} play={play} />;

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
      update((x) => ({ ...x, solved: true, inventory: x.inventory.includes(C.rewardItem) ? x.inventory : [...x.inventory, C.rewardItem] }));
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
            {s ? C.symbols[s].emoji : ""}
            <span className="text-xs font-bold text-muted-foreground">{i + 1}</span>
          </button>
        ))}
      </div>
      <p className="mt-3 text-sm text-muted-foreground">Tap a keepsake to place it in the next empty slot. Tap a slot to clear it.</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {ids.map((id) => (
          <button key={id} onClick={() => nextFree(id)} disabled={p.slots.includes(id)}
            className="rounded-full border-2 border-border bg-card px-3 py-1 text-sm font-semibold disabled:opacity-40">
            {C.symbols[id].emoji} {C.symbols[id].label}
          </button>
        ))}
      </div>
      {feedback && <p role="status" className="mt-3 rounded-lg bg-destructive/15 p-2 text-sm font-semibold text-destructive">{feedback.text}</p>}
      <button onClick={submit} className="mt-4 w-full rounded-full bg-primary py-3 font-display text-2xl text-primary-foreground">Try the lock 🔒</button>
    </div>
  );
}

function Ending({ p, update, play }: { p: Progress; update: (f: (x: Progress) => Progress) => void; play: (k: "click" | "good" | "bad" | "win") => void }) {
  const [value, setValue] = useState("");
  const [wrong, setWrong] = useState(false);
  const check = (e: React.FormEvent) => {
    e.preventDefault();
    if (C.phraseMatches(value)) { play("good"); setWrong(false); update((x) => ({ ...x, phraseAccepted: true })); }
    else { play("bad"); setWrong(true); }
  };
  const answer = C.tease.options.find((option) => option.id === p.teaseAnswer);

  if (p.chapterComplete) {
    return (
      <div className="text-center">
        <h2 className="font-display text-3xl">{C.chapterComplete.heading}</h2>
        <p className="mt-3">{C.chapterComplete.body}</p>
        <RecordedVoiceControls narration={C.narration.complete} />
        <p className="mt-3 text-sm font-semibold text-muted-foreground">🔒 {C.chapterComplete.next}</p>
      </div>
    );
  }
  if (p.phraseAccepted) {
    return (
      <div className="text-center">
        <p role="status" className="rounded-lg bg-muted p-2 font-semibold">{C.phrase.right}</p>
        <h2 className="mt-4 font-display text-2xl">{C.tease.question}</h2>
        {answer ? (
          <>
            <p className="mt-3 font-semibold">{answer.label}</p>
            <p className="mt-2">{answer.response}</p>
            <button onClick={() => { play("click"); update((x) => ({ ...x, chapterComplete: true })); }}
              className="mt-4 w-full rounded-full bg-primary py-3 font-display text-2xl text-primary-foreground">{C.tease.continue}</button>
          </>
        ) : (
          <>
            <RecordedVoiceControls narration={C.narration.phraseAccepted} />
            <div className="mt-3 flex flex-col gap-2">
              {C.tease.options.map((o) => (
                <button key={o.id} onClick={() => { play("click"); update((x) => ({ ...x, teaseAnswer: o.id })); }}
                  className="rounded-full border-2 border-border bg-card px-3 py-2 text-sm font-semibold">{o.label}</button>
              ))}
            </div>
          </>
        )}
      </div>
    );
  }
  return (
    <div className="text-center">
      <h2 className="font-display text-3xl">{C.success.heading}</h2>
      <figure className="polaroid mx-auto my-4 w-44 -rotate-3">
        <img src={C.success.memoryPhoto ?? C.images.crewFigures} alt={C.success.memoryPhoto ? "Our LEGO store memory" : "Captain Pumba and First Mate Nancy"} className="aspect-square w-full bg-muted object-contain" />
      </figure>
      <div className="rounded-xl border border-blush-deep/30 bg-card/70 p-3 text-left shadow-md">
        <p className="font-display text-lg text-blush-deep">Our little memory 💙</p>
        <p className="mt-1 leading-relaxed">{C.success.body}</p>
      </div>
      <p className="mt-3 font-semibold">🎒 {C.rewardItem} added to inventory.</p>
      <div className="relative mt-4 rounded-xl border-2 border-dashed border-blush-deep/50 bg-blush/20 p-3 pt-4 text-left font-semibold shadow-md">
        <span aria-hidden className="absolute -top-3 right-3 rounded-full bg-blush-deep px-2 text-sm text-parchment">♥</span>
        {C.success.drawer}
      </div>
      <RecordedVoiceControls narration={C.narration.solved} />
      <form onSubmit={check} className="mt-4 text-left">
        <p className="font-display text-xl">{C.phrase.heading}</p>
        <p className="mt-1 text-sm">{C.phrase.prompt}</p>
        <label htmlFor="secret-phrase" className="mt-1 block text-sm">{C.phrase.label}</label>
        <input id="secret-phrase" aria-label={C.phrase.label} value={value} autoComplete="off"
          onChange={(e) => { setValue(e.target.value); setWrong(false); }}
          className="mt-2 w-full rounded-lg border-2 border-border bg-card px-3 py-2" />
        {wrong && <p role="status" className="mt-2 rounded-lg bg-destructive/15 p-2 text-sm font-semibold text-destructive">{C.phrase.wrong}</p>}
        <button type="submit" className="mt-3 w-full rounded-full bg-primary py-2 font-display text-xl text-primary-foreground">{C.phrase.button}</button>
      </form>
    </div>
  );
}

function Chapters({ p }: { p: Progress }) {
  return (
    <div>
      <h2 className="font-display text-3xl">The Voyage</h2>
      <ul className="mt-3 space-y-2">
        {C.chapters.map((c) => (
          <li key={c.id} className={`rounded-lg border-2 border-border p-3 ${c.locked ? "opacity-60" : ""}`}>
            {c.locked ? "🔒" : p.chapterComplete ? "✅" : "⚓"} {c.name}
            {c.locked && c.id === 2 && <p className="text-sm text-muted-foreground">{C.chapterComplete.next}</p>}
          </li>
        ))}
        <li className="rounded-lg border-2 border-gold p-3">
          <p className="font-display text-xl">🔒 Finale: Messages from Your Crew</p>
          <p className="text-sm text-muted-foreground">Unlocks after the last map fragment is found.</p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {C.crewMessages.map((m) => (
              <div key={m.from} className="flex aspect-video items-center justify-center rounded-md bg-ink/80 p-1 text-center text-xs text-parchment">
                🎬 {m.from}
              </div>
            ))}
          </div>
        </li>
      </ul>
    </div>
  );
}
