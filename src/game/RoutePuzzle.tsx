import { useEffect, useState } from "react";
import { Mail, MailCheck, ToggleLeft, ToggleRight, DoorClosed, DoorOpen, Inbox, Zap, LockKeyhole, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { chapterTwo as C } from "./content";
import { solveDelivery, type ChapterTwoProgress } from "./chapterTwo";
import { coordinate, fixedPaths, rotatePath, socketCells, traceRoute, type RouteResult } from "./routePuzzle";

type Props = { p: ChapterTwoProgress; update: (f: (p: ChapterTwoProgress) => ChapterTwoProgress) => void; onBack: () => void };
export function RoutePuzzle({ p, update, onBack }: Props) {
  const [selected, setSelected] = useState<number | null>(null);
  const [swapping, setSwapping] = useState(false);
  const [attempt, setAttempt] = useState<RouteResult | null>(null);
  const [index, setIndex] = useState(0);
  const [running, setRunning] = useState(false);
  const [stopped, setStopped] = useState(false);
  useEffect(() => {
    if (!running || !attempt) return;
    const timeout = window.setTimeout(() => {
      if (index + 1 < attempt.steps.length) setIndex(index + 1);
      else { setRunning(false); if (attempt.ok) update(solveDelivery); }
    }, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 100 : 450);
    return () => window.clearTimeout(timeout);
  }, [running, attempt, index, update]);
  const clear = () => { setAttempt(null); setStopped(false); };
  const select = (socket: number) => {
    if (running) return;
    if (swapping && selected !== null && selected !== socket) {
      update((x) => { const board = [...x.board]; [board[selected], board[socket]] = [board[socket]!, board[selected]!]; return { ...x, board }; });
      setSwapping(false); clear();
    }
    setSelected(socket);
  };
  const rotate = (clockwise: boolean) => {
    if (selected === null) return;
    update((x) => ({ ...x, board: x.board.map((path, i) => i === selected ? rotatePath(path, clockwise) : path) })); clear();
  };
  const step = attempt?.steps[index] ?? { cell: 0, envelope: false, gateOpen: false };
  const labels: Record<number, string> = { 0: "Start →", 3: "✉ Chit", 4: "Wall", 8: "⚡ Switch", 14: "Gate", 15: "💛 Inbox" };
  const failure = attempt && !running && !stopped && !attempt.ok;
  return <>
    <h2 className="font-display text-3xl">{C.puzzleTitle}</h2>
    <p className="mt-3">{C.mission}</p>
    <div className="route-workspace mt-4">
      <div>
        <div className="route-board" role="group" aria-label="Delivery route board, columns A to D, rows 1 to 4">
          {Array.from({ length: 16 }, (_, cell) => {
            const socket = socketCells.indexOf(cell as typeof socketCells[number]);
            const path = socket >= 0 ? p.board[socket]! : fixedPaths[cell] ?? "";
            const here = step.cell === cell;
            const feature = cell === 3 ? (step.envelope ? <MailCheck /> : <Mail />) : cell === 8 ? (step.gateOpen ? <ToggleRight /> : <ToggleLeft />) : cell === 14 ? (step.gateOpen ? <DoorOpen /> : <DoorClosed />) : cell === 15 ? <Inbox /> : null;
            const featureState = cell === 3 ? `Envelope ${step.envelope ? "collected" : "waiting"}` : cell === 8 ? `Switch ${step.gateOpen ? "on" : "off"}` : cell === 14 ? `Gate ${step.gateOpen ? "open" : "closed"}` : "Birthday inbox";
            const reaction = running && ((cell === 3 && here && step.envelope) || (cell === 8 && here && step.gateOpen));
            const visited = attempt?.steps.slice(0, index + 1).some((s) => s.cell === cell);
            const body = <>
              <span className="route-coordinate">{coordinate(cell)}</span>
              {feature && <span key={`${cell}-${featureState}`} className={`route-landmark ${reaction ? "route-pop" : ""} ${cell === 14 && !step.gateOpen ? "route-gate-closed" : ""} ${cell === 8 && step.gateOpen ? "route-switch-on" : ""}`} role="img" aria-label={featureState}>{feature}</span>}
              {socket < 0 && !feature && cell !== 0 && cell !== 4 && <LockKeyhole className="route-fixed-icon" aria-hidden="true" />}
              <svg aria-hidden="true" viewBox="0 0 100 100" className="route-path">{[...path].map((d) => <line key={d} x1="50" y1="50" x2={{ N: 50, E: 100, S: 50, W: 0 }[d]} y2={{ N: 0, E: 50, S: 100, W: 50 }[d]} />)}</svg>
              <span className="route-feature">{socket >= 0 ? `①②③④⑤`[socket] : cell === 3 && step.envelope ? "Chit ✓" : cell === 14 ? (step.gateOpen ? "Open" : "Closed") : labels[cell] ?? "Fixed"}</span>
              {failure && here && <X className="route-error-mark" aria-label="Blocked here" />}
              {here && <span className={`route-courier ${C.courier.image ? "route-courier-sprite" : ""}`} role="img" aria-label={C.courier.alt}>{C.courier.image ? <img src={C.courier.image} alt={C.courier.alt} /> : <Zap aria-hidden="true" />}</span>}
            </>;
            const className = `route-cell ${socket >= 0 ? "route-movable" : "route-fixed"} ${cell === 4 ? "route-wall" : ""} ${visited ? "route-visited" : ""} ${here ? "route-current" : ""} ${failure && here ? "route-failed" : ""}`;
            return socket >= 0 ? <button key={cell} type="button" className={className} disabled={running} aria-label={`Tile ${socket + 1}, ${coordinate(cell)}, ${path.split("").join("–")}`} aria-pressed={selected === socket} onClick={() => select(socket)}>{body}</button>
              : <div key={cell} className={className} aria-label={`${coordinate(cell)}, ${labels[cell] ?? "fixed path"}, ${path.split("").join("–")}`}>{body}</div>;
          })}
        </div>
        <p className="route-legend mt-2 text-xs">🔒 Fixed paths · ① Editable tiles · Double outline = selected · ✕ = blocked</p>
        <p className="mt-2 font-semibold" role="status">Envelope: {step?.envelope ? "collected ✉" : "at D1"} · Gate: {step?.gateOpen ? "open ✓" : "closed 🔒"}{running ? ` · ${coordinate(step!.cell)}` : ""}</p>
      </div>
      <div className="route-rules">
        <ol className="route-steps space-y-3">{C.steps.map((text, i) => <li key={text}><span className="route-step-number">{i + 1}</span><span>{text}</span></li>)}</ol>
        <p className="mt-3 text-sm">{C.reassurance}</p>
        <details className="route-help mt-3 rounded-xl border border-border p-3">
          <summary tabIndex={0} className="cursor-pointer font-semibold">Kaise khelein?</summary>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm">{C.rules.map((rule) => <li key={rule}>{rule}</li>)}</ul>
        </details>
      </div>
    </div>
    <fieldset disabled={running} className="mt-3">
      <legend className="font-semibold">{selected === null ? "Select a numbered tile to edit" : `Selected: tile ${selected + 1} (${coordinate(socketCells[selected]!)})`}</legend>
      <div className="route-actions mt-2">
        <Button variant="secondary" disabled={selected === null || swapping} onClick={() => rotate(false)}>↶ Rotate left</Button>
        <Button variant="secondary" disabled={selected === null || swapping} onClick={() => rotate(true)}>↷ Rotate right</Button>
        <Button variant="secondary" disabled={selected === null || swapping} onClick={() => setSwapping(true)}>Swap</Button>
      </div>
      {swapping && <div className="mt-2 rounded-lg border-2 border-gold p-2"><p role="status">Choose another tile to swap</p><Button variant="secondary" onClick={() => setSwapping(false)}>Cancel swap</Button></div>}
    </fieldset>
    {failure && <p role="status" className="mt-3 rounded-lg border-2 border-destructive p-3"><strong>{attempt.location}: </strong>{C.failures[attempt.reason as keyof typeof C.failures]}</p>}
    {stopped && <p role="status" className="mt-3">Stopped. Your arrangement is unchanged; edit or try again. 💛</p>}
    <div className="route-actions mt-3">
      <Button disabled={running || swapping} onClick={() => { setAttempt(traceRoute(p.board)); setIndex(0); setRunning(true); setStopped(false); }}>{C.run}</Button>
      <Button variant="secondary" disabled={!running} onClick={() => { setRunning(false); setStopped(true); }}>Stop</Button>
    </div>
    <Button variant="ghost" className="mt-3" onClick={onBack}>← Desk pe wapas</Button>
  </>;
}
