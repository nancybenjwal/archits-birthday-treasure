import { act, fireEvent, screen, within } from "@testing-library/react";
import { vi } from "vitest";
import * as D from "@/game/paired/session.mjs";
import type { BoardSpec, Session } from "@/game/paired/types";
import { solve, shortestEdits } from "./support/paired-solver.mjs";
import { chapterTwo as C } from "@/game/content";
export const routeClick = (name: string | RegExp) => fireEvent.click((screen.queryByRole("dialog") ? within(screen.getByRole("dialog")) : screen).getAllByRole("button", { name })[0]!);
export function currentDelivery(): Session { return D.restore(JSON.parse(localStorage.getItem("pumba-progress-v1")!).chapterTwo.delivery); }
const analyses = new Map<string, ReturnType<typeof solve>>();
export function analysisFor(spec: BoardSpec) {
  if (!analyses.has(spec.id)) analyses.set(spec.id, solve(spec));
  return analyses.get(spec.id)!;
}
export function winningBoard(s: Session) { return analysisFor(D.specFor(s)).winners[0]!.board; }
export function trapBoard(s: Session) { return analysisFor(D.specFor(s)).localWitness.board; }
export function arrangeRoute(target?: number[]) {
  const s = currentDelivery(), goal = target ?? winningBoard(s);
  for (const move of shortestEdits(D.specFor(s), s.board, goal)) {
    routeClick(new RegExp(`^Tile ${(move.kind === 'swap' ? move.a : move.slot) + 1},`));
    if (move.kind === 'swap') { routeClick('Swap'); routeClick(new RegExp(`^Tile ${move.b + 1},`)); }
    else routeClick(move.clockwise ? /Rotate right/ : /Rotate left/);
  }
}
export function advanceRoute() { for (let i = 0; i < 35; i++) act(() => vi.advanceTimersByTime(500)); }
export function completeRoundTrip() { routeClick(C.run); advanceRoute(); routeClick(C.replyButton); advanceRoute(); }
export function completedSession(s: Session): Session {
  s = D.begin({ ...s, board: winningBoard(s) }); while (s.status === 'running') s = D.advance(s);
  s = D.reply(s); while (s.status === 'running') s = D.advance(s); return s;
}
