import { useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { RotateCcw, Undo2 } from "lucide-react";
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
      <section className={`sangeet-card parchment ${p.stage === "melody" ? "sangeet-melody" : p.stage === "door" ? "sangeet-melody sangeet-opened" : p.stage === "lamps" ? "diya-chamber" : p.stage === "success" ? "diya-chamber diya-celebration" : p.stage === "complete" ? "diya-chamber diya-celebration diya-complete" : ""}`}>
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
            <div className="diya-chamber-intro">
              <p>{C.lampOpening}</p>
              <p className="mt-3">{C.rule}</p>
            </div>
            <div className="diya-chamber-stage">
            <div className="diya-move-count" role="status">
              <strong>{moves} {moves === 1 ? "move" : "moves"} left</strong>
              <span className="diya-move-marks" aria-hidden="true">
                {Array.from({length:4}, (_,i)=><span key={i} className={i < moves ? "available" : "used"}>✦</span>)}
              </span>
            </div>
            <div className="sangeet-lamps diya-lamps">
              {p.lamps.lamps.map((on, i) => (
                <Button
                  key={i}
                  variant="ghost"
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
                  <svg className="diya-art" viewBox="0 0 120 150" aria-hidden="true">
                    <ellipse className="diya-shadow" cx="60" cy="132" rx="43" ry="7" />
                    <path className="diya-flame" d="M60 12C58 36 39 47 44 66C48 86 76 86 79 65C82 47 66 37 60 12Z" />
                    <path className="diya-flame-core" d="M60 47C58 59 51 65 53 73C56 83 68 81 69 72C70 63 63 58 60 47Z" />
                    <path className="diya-wick" d="M61 92Q56 84 60 77" />
                    <path className="diya-bowl" d="M16 96Q60 80 104 96Q95 128 60 128Q25 128 16 96Z" />
                    <ellipse className="diya-rim" cx="60" cy="96" rx="44" ry="10" />
                    <path className="diya-engraving" d="M31 111Q60 132 89 111M47 109L60 118L73 109" />
                    <path className="diya-heart" d="M60 98C49 88 45 96 50 100L60 107L70 100C75 96 71 88 60 98Z" />
                  </svg>
                  <b>{on ? "On" : "Off"}</b>
                </Button>
              ))}
            </div>
            </div>
            <div className="sangeet-actions diya-tools">
              <Button
                variant="secondary"
                disabled={spent}
                aria-pressed={preview}
                onClick={() => {
                  setPreview(!preview);
                  setPeek(null);
                }}
              >
                <span>{preview ? "Exit preview" : "👀 Preview a move"}</span>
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
                <Undo2 aria-hidden="true" /> Undo
              </Button>
              <Button variant="secondary" disabled={p.lamps.history.length === 0} onClick={restart}>
                <RotateCcw aria-hidden="true" /> {C.restartDiyas}
              </Button>
            </div>
            <p role="status" className="diya-preview-note">
              {spent
                ? C.exhausted
                : !preview
                  ? ""
                  : peek === null
                  ? C.preview
                  : `Diya ${peek + 1} switches ${list} on or off. Preview is free.`}
            </p>
            <Button
              variant="ghost"
              className="diya-back"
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
            <div className="diya-celebration-lamps" role="img" aria-label="All six diyas lit">
              {Array.from({ length: 6 }, (_, i) => (
                <span key={i}><svg className="diya-art" viewBox="0 0 120 150" aria-hidden="true">
                    <ellipse className="diya-shadow" cx="60" cy="132" rx="43" ry="7" />
                    <path className="diya-flame" d="M60 12C58 36 39 47 44 66C48 86 76 86 79 65C82 47 66 37 60 12Z" />
                    <path className="diya-flame-core" d="M60 47C58 59 51 65 53 73C56 83 68 81 69 72C70 63 63 58 60 47Z" />
                    <path className="diya-wick" d="M61 92Q56 84 60 77" />
                    <path className="diya-bowl" d="M16 96Q60 80 104 96Q95 128 60 128Q25 128 16 96Z" />
                    <ellipse className="diya-rim" cx="60" cy="96" rx="44" ry="10" />
                    <path className="diya-engraving" d="M31 111Q60 132 89 111M47 109L60 118L73 109" />
                    <path className="diya-heart" d="M60 98C49 88 45 96 50 100L60 107L70 100C75 96 71 88 60 98Z" />
                  </svg></span>
              ))}
            </div>
            <p className="diya-celebration-message">{C.success}</p>
            <p className="diya-celebration-reward">{C.rewardMessage}</p>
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
            <p className="diya-celebration-reward">{C.rewardMessage}</p>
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
