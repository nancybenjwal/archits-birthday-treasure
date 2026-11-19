import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { chapterTwo as C } from "./content";
import { updateDelivery, type ChapterTwoProgress } from "./chapterTwo";
import * as D from "./paired/session.mjs";
import { layout, coord, pathFor } from "./paired/presentation.mjs";
import type { Phase, Session } from "./paired/types";

type Props = {
  p: ChapterTwoProgress;
  update: (f: (p: ChapterTwoProgress) => ChapterTwoProgress) => void;
};
export function RoutePuzzle({ p, update }: Props) {
  const s = p.delivery;
  const [historyOpen, setHistoryOpen] = useState(false),
    [helpOpen, setHelpOpen] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null),
    replyButton = useRef<HTMLButtonElement>(null);
  const latestUpdate = useRef(update);
  latestUpdate.current = update;
  const change = (f: (s: Session) => Session) => update((x) => updateDelivery(x, f));
  useEffect(() => {
    if (!s) update((x) => updateDelivery(x, (state) => state));
  }, [s, update]);
  useEffect(
    () => () => {
      latestUpdate.current((x) =>
        x.delivery?.status === "running" ? updateDelivery(x, D.stop) : x,
      );
    },
    [],
  );
  useEffect(() => {
    if (!s || s.status !== "running") return;
    const token = `${s.cycle}:${s.cursor}:${s.serial}:${s.phase}:${s.index}`;
    const timeout = window.setTimeout(
      () =>
        update((x) => {
          const current = x.delivery;
          return current?.status === "running" &&
            `${current.cycle}:${current.cursor}:${current.serial}:${current.phase}:${current.index}` ===
              token
            ? updateDelivery(x, D.advance)
            : x;
        }),
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 130 : 430,
    );
    return () => window.clearTimeout(timeout);
  }, [s, update]);
  useEffect(() => {
    setHistoryOpen(false);
    if (s?.status === "paused") replyButton.current?.focus();
  }, [s?.status, s?.cursor, s?.cycle]);
  useEffect(() => {
    if (!s) return;
    setHelpOpen(false);
    heading.current?.focus({ preventScroll: true });
    const scroll = heading.current?.closest("[data-panel-scroll]");
    if (scroll) scroll.scrollTop = 0;
  }, [s?.order[s.cursor], s?.cycle]);
  if (!s)
    return (
      <h2 id="game-dialog-title" className="font-display text-2xl">
        {C.puzzleTitle}
      </h2>
    );
  const spec = D.specFor(s),
    { sockets, fixed, goomba, pumba } = layout(spec);
  const exhausted = s.status === "exhausted",
    active = s.results[s.phase],
    frame = active?.frames[s.index] ?? { cell: s.phase === "reply" ? pumba : goomba };
  const failureResult = s.results[s.failedPhase ?? s.phase];
  const failedCell = exhausted
    ? failureResult?.frames.at(-1)?.cell
    : s.status === "failed" &&
        s.failedPhase === s.phase &&
        s.index === (active?.frames.length ?? 0) - 1
      ? frame.cell
      : null;
  const glyph: Record<string, string> = { N: "↑", E: "→", S: "↓", W: "←" };
  const failures: Record<string, string> = {
    connection: "These openings do not connect. Check the entry and exit.",
    wall: "There is a wall here. Trace both routes again.",
    edge: "The route leaves the board.",
    deadend: "There is no exit here.",
    loop: "The route returns to the same cell and direction, creating a loop.",
    invalid: "Check the tiles and try again.",
    departure: "The departure road is disconnected.",
  };
  const select = (i: number) => {
    if (!D.editable(s)) return;
    change((x) =>
      x.swapping && x.selected !== null && x.selected !== i
        ? { ...D.swapTiles(x, x.selected, i), selected: i }
        : { ...x, selected: i },
    );
  };
  const feedback =
    s.status === "failed"
      ? C.firstFailure
      : s.status === "stopped"
        ? "Stopped. No chance used; your tiles are unchanged."
        : s.status === "running"
          ? s.phase === "reply"
            ? "Pumba ka reply Goomba ke paas… 💙"
            : "Goomba ki sealed chit leke Pikachu chal padi… 💌"
          : s.status === "paused"
            ? "The first chit has arrived. Send the reply using the same tiles."
            : "Plan both routes before you run.";
  return (
    <div className="reply-puzzle">
      <h2
        ref={heading}
        id="game-dialog-title"
        data-stage-heading
        tabIndex={-1}
        className="font-display text-2xl"
      >
        {C.puzzleTitle}
      </h2>
      <p className="reply-intro">Deliver Goomba’s chit, then bring Pumba’s reply back to Goomba.</p>
      <div className="reply-meta">
        <h3 className="font-display text-lg">{spec.name}</h3>
        {!exhausted && (
          <p className="reply-chances" role="status">
            {s.remaining} {s.remaining === 1 ? "chance" : "chances"} baaki 💛
          </p>
        )}
      </div>
      <div className="reply-workspace">
        <div>
          <div className="route-actions paired-previews" aria-label="Path preview">
            {(["outbound", "reply"] as Phase[]).map((phase) => (
              <Button key={phase} variant="secondary" disabled={s.status === "running"}
                aria-pressed={s.phase === phase}
                onClick={() => change((x) => ({ ...x, phase, index: 0 }))}>
                {phase === "outbound" ? "💌 Delivery paths" : "💙 Return paths"}
              </Button>
            ))}
          </div>
          <div
            className="route-board reply-board"
            role="group"
            aria-label="Four by four delivery board"
          >
            {Array.from({ length: 16 }, (_, cell) => {
              const i = sockets.indexOf(cell),
                path = i < 0 ? (fixed[cell] ?? "") : pathFor(spec, s.board[i]!, s.phase),
                here = frame.cell === cell;
              const label =
                cell === goomba
                  ? "Goomba 🏠"
                  : cell === pumba
                    ? "Pumba 📮"
                    : i < 0
                        ? path
                          ? "🔒 Fixed"
                          : "Wall"
                        : `${i + 1} · ${String.fromCharCode(65 + Math.floor(s.board[i]! / 4))}`;
              const body = (
                <>
                  <span className="route-coordinate">{coord(cell)}</span>
                  <svg viewBox="0 0 100 100" className="route-path" aria-hidden="true">
                    {[...path].map((d) => (
                      <line
                        key={d}
                        x1="50"
                        y1="50"
                        x2={({ N: 50, E: 100, S: 50, W: 0 } as Record<string, number>)[d]}
                        y2={({ N: 0, E: 50, S: 100, W: 50 } as Record<string, number>)[d]}
                      />
                    ))}
                  </svg>
                  {spec.departures && (cell === goomba || cell === pumba) && (
                    <span className="reply-fork-arrows" style={{ inset: "auto 3px 1rem auto" }} aria-label={`${cell === goomba ? "Goomba's chit starts" : "Pumba's reply starts"} ${["N", "E", "S", "W"][spec.departures[cell === goomba ? "delivery" : "reply"]]}`}>
                      <span>{cell === goomba ? "💌" : "💙"} {glyph[["N", "E", "S", "W"][spec.departures[cell === goomba ? "delivery" : "reply"]]!]}</span>
                    </span>
                  )}
                  <span className="route-feature">{label}</span>
                  {here && (
                    <span
                      className="route-courier route-courier-sprite"
                      role="img"
                      aria-label={C.courier.alt}
                    >
                      <img src={C.courier.image} alt="" />
                    </span>
                  )}
                  {failedCell === cell && (
                    <span className="reply-failure-mark" aria-label="Pikachu got stuck here">
                      ×
                    </span>
                  )}
                </>
              );
              const className = `route-cell ${i < 0 ? "route-fixed" : "route-movable"} ${!path ? "route-wall" : ""} ${here ? "route-current" : ""} ${failedCell === cell ? "route-failed" : ""} ${active?.frames.slice(0, s.index + 1).some((f) => f.cell === cell) ? "route-visited" : ""}`;
              return i < 0 ? (
                <div key={cell} className={className} aria-label={`${coord(cell)}, ${label}`}>
                  {body}
                </div>
              ) : (
                <button
                  key={cell}
                  type="button"
                  className={className}
                  disabled={!D.editable(s)}
                  aria-label={`Tile ${i + 1}, ${coord(cell)}, delivery ${pathFor(spec, s.board[i]!, "outbound")}, return ${pathFor(spec, s.board[i]!, "reply")}`}
                  aria-pressed={s.selected === i}
                  onClick={() => select(i)}
                >
                  {body}
                </button>
              );
            })}
          </div>
        </div>
        {exhausted ? (
          <section className="reply-controls paired-exhausted" aria-label="Play again">
            <p role="status">{C.exhausted}</p>
            <Button className="reply-main-action" onClick={() => change(D.nextBoard)}>{C.retry}</Button>
          </section>
        ) : (
          <section className="reply-controls" aria-label="Active puzzle controls">
            {s.status === "paused" && (
              <section className="reply-handoff">
                <p id="reply-handoff-text">{C.handoff}</p>
                <Button
                  ref={replyButton}
                  className="reply-main-action"
                  aria-describedby="reply-handoff-text"
                  onClick={() => change(D.reply)}
                >
                  {C.replyButton}
                </Button>
              </section>
            )}
            <p className="reply-state" role="status">
              {s.phase === "outbound" ? "Goomba ki chit 💌" : "Pumba ka reply 💙"} ·{" "}
              {coord(frame.cell)} · {D.locked(s) ? "🔒 Tiles locked" : "Tiles editable"}
            </p>
            {s.status !== "paused" && (
              <fieldset disabled={!D.editable(s)}>
                <legend>
                  {D.locked(s)
                    ? "Same arrangement for both journeys"
                    : s.selected === null
                      ? "Tap a numbered tile"
                      : `Selected: tile ${s.selected + 1} (${coord(sockets[s.selected]!)})`}
                </legend>
                <div className="route-actions">
                  <Button
                    variant="secondary"
                    disabled={s.selected === null || s.swapping}
                    onClick={() => change((x) => D.rotateTile(x, x.selected, false))}
                  >
                    ↶ Rotate left
                  </Button>
                  <Button
                    variant="secondary"
                    disabled={s.selected === null || s.swapping}
                    onClick={() => change((x) => D.rotateTile(x, x.selected, true))}
                  >
                    ↷ Rotate right
                  </Button>
                  <Button
                    variant="secondary"
                    disabled={s.selected === null || s.swapping}
                    onClick={() => change((x) => ({ ...x, swapping: true }))}
                  >
                    Swap
                  </Button>
                </div>
                {s.swapping && (
                  <div className="reply-swap">
                    <p role="status">Choose another tile to swap</p>
                    <Button
                      variant="secondary"
                      onClick={() => change((x) => ({ ...x, swapping: false }))}
                    >
                      Cancel swap
                    </Button>
                  </div>
                )}
              </fieldset>
            )}
            <div className="route-actions">
              {s.status !== "paused" && (
                <Button disabled={!D.editable(s) || s.swapping} onClick={() => change(D.begin)}>
                  {C.run}
                </Button>
              )}
              <Button variant="secondary" disabled={!D.locked(s)} onClick={() => change(D.stop)}>
                Stop
              </Button>
            </div>
            <p className="reply-feedback" role="status">
              {feedback}
            </p>
          </section>
        )}
        <div className="reply-optionals">
          {!D.locked(s) && s.results.outbound && (
            <details open={historyOpen} onToggle={(e) => setHistoryOpen(e.currentTarget.open)}>
              <summary tabIndex={0}>
                {exhausted ? "Aakhri raasta dekhein" : "Raasta phir dekhein"}
              </summary>
              {["failed", "exhausted"].includes(s.status) && failureResult && (
                <p className="reply-feedback" role="status">
                  <strong>{failureResult.location}: </strong>
                  {failures[failureResult.reason]}
                  {failureResult.reason === "connection"
                    ? ` Entry side: ${failureResult.frames.at(-1)?.entry}.`
                    : ""}
                </p>
              )}
              <div className="route-actions">
                {(["outbound", "reply"] as Phase[]).map((phase) => (
                  <Button
                    key={phase}
                    variant="secondary"
                    aria-pressed={s.phase === phase}
                    disabled={!s.results[phase]}
                    onClick={() => change((x) => ({ ...x, phase, index: 0 }))}
                  >
                    {phase === "outbound"
                      ? "Goomba ki chit 💌 — trace"
                      : "Pumba ka reply 💙 — trace"}
                  </Button>
                ))}
              </div>
              <label className="reply-trace-label">
                Trace step {s.index + 1} / {active?.frames.length ?? 1}
                <input
                  aria-label="Trace step"
                  type="range"
                  min={0}
                  max={Math.max(0, (active?.frames.length ?? 1) - 1)}
                  value={s.index}
                  onChange={(e) => change((x) => ({ ...x, index: Number(e.target.value) }))}
                />
              </label>
              <ol className="reply-trail">
                {active?.frames.map((f, i) => (
                  <li key={i}>
                    <button
                      aria-label={`Trace step ${i + 1}: ${coord(f.cell)}`}
                      aria-current={s.index === i ? "step" : undefined}
                      onClick={() => change((x) => ({ ...x, index: i }))}
                    >
                      {coord(f.cell)}
                    </button>
                  </li>
                ))}
              </ol>
            </details>
          )}
          <details open={helpOpen} onToggle={(e) => setHelpOpen(e.currentTarget.open)}>
            <summary tabIndex={0}>How to play</summary>
            <ul>
              {C.rules.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ul>
          </details>
        </div>
      </div>
    </div>
  );
}
