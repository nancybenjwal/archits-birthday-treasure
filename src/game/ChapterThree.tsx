import { useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { chapterThree as C } from "./content";
import { finishLamps, restartDiyas, type ChapterThreeProgress } from "./chapterThree";
import {
  symbols,
  clues,
  complete,
  wins,
  place,
  type MusicSymbol,
} from "./sangeet/engine.mjs";
import { affected, newLamps, tap, undo, lit } from "./sangeet/lamps.mjs";
import type { useBackgroundMusic } from "./useBackgroundMusic";
type Music = ReturnType<typeof useBackgroundMusic>;
type Props = {
  p: ChapterThreeProgress;
  update: (f: (p: ChapterThreeProgress) => ChapterThreeProgress) => void;
  music: Music;
  controls: ReactNode;
  onVoyage: () => void;
  Dialog: ComponentType<{ children: ReactNode; stage: string; onClose: () => void }>;
};
export function ChapterThree({ p, update, music, controls, onVoyage, Dialog }: Props) {
  const [sound, setSound] = useState(false),
    [selected, setSelected] = useState<MusicSymbol | null>(null),
    [note, setNote] = useState<number | null>(null),
    [feedback, setFeedback] = useState(""),
    [preview, setPreview] = useState(false),
    [peek, setPeek] = useState<number | null>(null),
    [touched, setTouched] = useState<number[]>([]);
  const undoButton = useRef<HTMLButtonElement>(null);
  const context = useRef<AudioContext | null>(null),
    generation = useRef(0),
    heading = useRef<HTMLHeadingElement>(null);
  const prefs = useRef({ muted: music.muted, volume: music.volume });
  prefs.current = { muted: music.muted, volume: music.volume };
  const current = useRef(p);
  current.current = p;
  const leaving = useRef(false);
  const resumeMusic = useRef(false),
    pause = useRef(music.pause);
  pause.current = music.pause;
  const oscillators = useRef<OscillatorNode[]>([]);
  const stopNotes = () => {
    oscillators.current.forEach((o) => {
      try {
        o.stop();
      } catch {}
    });
    oscillators.current = [];
  };
  useEffect(
    () => () => {
      generation.current++;
      stopNotes();
      void context.current?.close().catch(() => {});
      if (!leaving.current) pause.current();
    },
    [],
  );
  useEffect(() => {
    if (music.muted || music.volume === 0) stopNotes();
  }, [music.muted, music.volume]);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [p.stage]);
  useEffect(() => {
    if (p.stage === "lamps" && music.playing) {
      resumeMusic.current = true;
      music.pause();
    }
  }, [p.stage, music.playing, music.pause]);
  useEffect(() => {
    setPeek(null);
  }, [p.stage]);
  function tone(freq: number) {
    if (prefs.current.muted || prefs.current.volume === 0) return;
    try {
      const ctx = context.current;
      if (!ctx || ctx.state !== "running") return;
      const o = ctx.createOscillator(),
        g = ctx.createGain(),
        t = ctx.currentTime;
      o.type = "sine";
      o.frequency.value = freq;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.25 * prefs.current.volume, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.85);
      o.connect(g);
      g.connect(ctx.destination);
      oscillators.current.push(o);
      o.start(t);
      o.stop(t + 0.9);
    } catch {}
  }
  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
  async function run() {
    if (note !== null || !complete(p.slots)) return;
    const token = ++generation.current;
    const arrangement = [...p.slots];
    setSelected(null);
    setNote(0);
    setFeedback("");
    try {
      if (!prefs.current.muted && prefs.current.volume > 0) {
        context.current ??= new AudioContext();
        await context.current.resume();
      }
    } catch {}
    for (let i = 0; i < 5; i++) {
      if (token !== generation.current) return;
      setNote(i);
      tone(symbols.find((s) => s.id === arrangement[i])!.note);
      await sleep(i === 4 ? 1100 : 650);
    }
    if (token !== generation.current) return;
    setNote(null);
    if (wins(arrangement))
      update((x) => ({
        ...x,
        solvedMelody: [...arrangement] as MusicSymbol[],
        doorOpen: true,
        stage: "door",
      }));
    else setFeedback(C.wrong);
  }
  const done = lit(p.lamps),
    spent = p.lamps.history.length === 4,
    moves = 4 - p.lamps.history.length;
  useEffect(() => {
    if (p.stage === "lamps" && spent) undoButton.current?.focus();
  }, [spent, p.stage]);
  useEffect(() => {
    if (!touched.length) return;
    const timer = setTimeout(() => setTouched([]), 450);
    return () => clearTimeout(timer);
  }, [touched]);
  function leave() {
    leaving.current = true;
    generation.current++;
    stopNotes();
    setNote(null);
    music.pause();
    if (resumeMusic.current) music.start();
    onVoyage();
  }
  function restart() {
    music.pause();
    setPreview(false);
    setPeek(null);
    setTouched([]);
    setFeedback("");
    update(restartDiyas);
  }
  function lampTap(i: number) {
    if (done || spent) return;
    if (preview) {
      setPeek(i);
      return;
    }
    setPeek(null);
    setTouched(affected(i));
    update((x) => finishLamps({ ...x, lamps: tap(x.lamps, i) }));
    if (lit(tap(p.lamps, i))) music.playCue(C.victorySeconds);
  }
  const list =
    peek === null
      ? ""
      : affected(peek)
          .map((i) => i + 1)
          .join(", ")
          .replace(/, ([^,]*)$/, " and $1");
  return (
    <div className="sangeet-game">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm">Chapter 3</p>
          <h1 className="font-display text-3xl text-gold">{C.title}</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={leave}>
            🗺️ Voyage
          </Button>
          <Button variant="secondary" onClick={() => setSound(true)}>
            🔊 Sound
          </Button>
        </div>
      </header>
      <section className={`sangeet-card parchment ${p.stage === "melody" ? "sangeet-melody" : p.stage === "door" ? "sangeet-melody sangeet-opened" : ""}`}>
        <h2 ref={heading} tabIndex={-1} className={p.stage === "melody" ? "sr-only" : "font-display text-3xl"}>
          {p.stage === "melody"
            ? C.title
            : p.stage === "door"
              ? C.doorHeading
              : p.stage === "lamps"
                ? C.lampTitle
                : p.stage === "complete"
                  ? "Chapter 3 complete 💙"
                  : C.successHeading}
        </h2>
        {p.stage === "melody" && (
          <>
            <div className="melody-note">
              <span className="melody-note-hearts" aria-hidden="true">♡ ♪ ♡</span>
              <p>{C.opening}</p>
            </div>
            <div className="melody-stage">
              <div className="melody-scene">
                <MusicDoor open={p.doorOpen} />
            <div className="sangeet-slots">
              {p.slots.map((id, i) => {
                const s = symbols.find((s) => s.id === id);
                return (
                  <button
                    key={i}
                    disabled={note !== null}
                    aria-label={`Slot ${i + 1}: ${s?.label ?? "empty"}`}
                    aria-pressed={selected !== null && selected === id}
                    className={note === i ? "sangeet-sounding" : ""}
                    onClick={() => {
                      if (selected) {
                        update((x) => ({ ...x, slots: place(x.slots, selected, i) }));
                        setSelected(null);
                      } else if (id) setSelected(id);
                    }}
                  >
                    <small>{i + 1}</small>
                    <span aria-hidden>{s?.icon ?? "＋"}</span>
                    {s && <b>{s.label}</b>}
                  </button>
                );
              })}
            </div>
            <div className="melody-tokens">
              {symbols.map((s) => (
                <Button
                  key={s.id}
                  variant="secondary"
                  disabled={note !== null}
                  aria-pressed={selected === s.id}
                  onClick={() => setSelected(selected === s.id ? null : s.id)}
                >
                  <span className="melody-token-icon" aria-hidden="true">{s.icon}</span><span>{s.label}</span>
                </Button>
              ))}
            </div>
            <p role="status">
              {selected
                ? `${symbols.find((s) => s.id === selected)?.label} selected — tap a slot.`
                : ""}
            </p>
            <div className="sangeet-actions">
              <Button disabled={!complete(p.slots) || note !== null} onClick={run}>
                {C.run}
              </Button>
              {p.doorOpen && (
                <>
                  <Button
                    variant="secondary"
                    disabled={note !== null}
                    onClick={() => {
                      setSelected(null);
                      setFeedback("");
                      update((x) => ({ ...x, stage: "door" }));
                    }}
                  >
                    {C.returnToDoor}
                  </Button>
                  <Button
                    variant="secondary"
                    disabled={note !== null}
                    onClick={() => {
                      setSelected(null);
                      setFeedback("");
                      update((x) => ({
                        ...x,
                        slots: [null, null, null, null, null],
                        hintsUsed: 0,
                      }));
                    }}
                  >
                    {C.restartMelody}
                  </Button>
                </>
              )}
            </div>
            <p role="status">
              {note === null
                ? feedback
                : `Note ${note + 1} / 5 · ${symbols.find((s) => s.id === p.slots[note])?.label}`}
            </p>
            <details className="melody-help">
              <summary>How to play</summary>
              <p>Choose a symbol, then tap a numbered slot. To swap, tap an occupied slot, then another slot. Each symbol is used once. Fill all five slots, then play your tune.</p>
            </details>
              </div>
            <section className="melody-clues" aria-labelledby="melody-clues-title">
              <h3 id="melody-clues-title" className="font-display text-xl">{C.cluesHeading}</h3>
              <ol>{clues.map((clue) => <li key={clue}>{clue}</li>)}</ol>
            </section>
            </div>
          </>
        )}
        {p.stage === "door" && (
          <div className="opened-door-layout">
            <MusicDoor open />
            <div className="opened-door-invitation">
            <div className="melody-note"><p>{C.invitation}</p></div>
            <div className="sangeet-actions">
              <Button onClick={() => update((x) => ({ ...x, stage: "lamps" }))}>{C.enter}</Button>
              <Button
                variant="ghost"
                onClick={() => {
                  setSelected(null);
                  setFeedback("");
                  update((x) => ({
                    ...x,
                    stage: "melody",
                    slots: [...(x.solvedMelody ?? x.slots)],
                  }));
                }}
              >
                {C.backToMelody}
              </Button>
            </div>
            </div>
          </div>
        )}
        {p.stage === "lamps" && (
          <>
            <p className="my-4">{C.rule}</p>
            <p role="status">
              {moves} {moves === 1 ? "move" : "moves"} left
            </p>
            <div className="sangeet-lamps">
              {p.lamps.lamps.map((on, i) => (
                <button
                  key={i}
                  disabled={done || spent}
                  aria-label={`Diya ${i + 1}: ${on ? "on" : "off"}`}
                  className={`${on ? "lit" : "unlit"} ${touched.includes(i) ? "sangeet-toggled" : ""} ${!spent && peek !== null && affected(peek).includes(i) ? "previewed" : ""}`}
                  onMouseEnter={() => {
                    if (!spent) setPeek(i);
                  }}
                  onFocus={() => {
                    if (!spent) setPeek(i);
                  }}
                  onClick={() => lampTap(i)}
                >
                  <small>{i + 1}</small>
                  <span aria-hidden>{on ? "🔥" : "◇"}</span>
                  <span aria-hidden>🪔</span>
                  <b>{on ? "On" : "Off"}</b>
                </button>
              ))}
            </div>
            <div className="sangeet-actions">
              <Button
                variant="secondary"
                disabled={spent}
                aria-pressed={preview}
                onClick={() => {
                  setPreview(!preview);
                  setPeek(null);
                }}
              >
                👀 Preview a move
              </Button>
              <Button
                ref={undoButton}
                variant="secondary"
                disabled={!p.lamps.history.length}
                onClick={() => {
                  setPeek(null);
                  update((x) => ({ ...x, lamps: undo(x.lamps) }));
                }}
              >
                Undo
              </Button>
              <Button variant="secondary" onClick={restart}>
                {C.restartDiyas}
              </Button>
            </div>
            <p role="status">
              {spent
                ? C.exhausted
                : peek === null
                  ? C.preview
                  : `Tapping Diya ${peek + 1} would switch Diyas ${list} on or off. You still have ${moves} ${moves === 1 ? "move" : "moves"} left.`}
            </p>
            <details>
              <summary tabIndex={0}>Need a hint? 💙</summary>
              <p>{C.hint}</p>
            </details>
            <Button
              variant="secondary"
              className="mt-4"
              onClick={() => {
                setPeek(null);
                setTouched([]);
                update((x) => ({ ...x, stage: "door" }));
              }}
            >
              {C.backToDoor}
            </Button>
          </>
        )}
        {p.stage === "success" && (
          <>
            <div className="sangeet-lamps all-lit" aria-label="All six diyas lit">
              {Array.from({ length: 6 }, (_, i) => (
                <span key={i}>
                  🔥
                  <br />
                  🪔
                </span>
              ))}
            </div>
            <p className="my-4">{C.success}</p>
            <p>🧩 {C.reward} added to inventory.</p>
            <div className="sangeet-ending-actions">
            <Button
              onClick={() => update((x) => ({ ...x, complete: true, stage: "complete" }))}
            >
              {C.finish}
            </Button>
            <button type="button" className="sangeet-replay-link" onClick={restart}>
              {C.replayDiyas}
            </button>
            </div>
          </>
        )}
        {p.stage === "complete" && (
          <>
            <p className="my-4">🧩 {C.reward}</p>
            <p>🔒 Ek surprise abhi baaki hai… 💙</p>
            <div className="sangeet-ending-actions">
            <Button onClick={leave}>
              {C.map}
            </Button>
            <button type="button" className="sangeet-replay-link" onClick={restart}>
              {C.replayDiyas}
            </button>
            </div>
          </>
        )}
      </section>
      {sound && (
        <Dialog stage="chapter-three-sound" onClose={() => setSound(false)}>
          <h2 className="font-display text-3xl">Sound</h2>
          {controls}
        </Dialog>
      )}
    </div>
  );
}

function MusicDoor({ open }: { open: boolean }) {
  return (
    <div className="melody-door-wrap">
      <span className="melody-float n1" aria-hidden="true">♪</span>
      <span className="melody-float n2" aria-hidden="true">♡</span>
      <span className="melody-float n3" aria-hidden="true">♫</span>
      <span className="melody-float n4" aria-hidden="true">✦</span>
      <div
        className={`sangeet-door melody-door ${open ? "open" : ""}`}
        role="img"
        aria-label={open ? "Open moonlit doorway" : "Closed moonlit doorway"}
      >
        <div className="melody-door-stars" aria-hidden="true">✧ · ♬ · ✧</div>
        <div className="melody-door-panels" aria-hidden="true"><span>☾</span><span>♪</span></div>
        <div className="melody-door-seal" aria-hidden="true">♡</div>
      </div>
    </div>
  );
}
