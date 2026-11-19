import { chapterTwo, tease } from "./content";
import { boolean, recognizedItems, record } from "./savedData";
import * as delivery from "./paired/session.mjs";
import { attempt, layout } from "./paired/presentation.mjs";
import type { Session } from "./paired/types";
import type { Progress } from "./useProgress";

export type ChapterTwoScreen = "intro" | "desk" | "puzzle" | "success" | "complete";
export type ChapterTwoProgress = {
  screen: ChapterTwoScreen; started: boolean; visited: string[]; hintsUsed: number;
  routeVersion: 3; delivery: Session | null;
  solved: boolean; complete: boolean; inventory: string[];
};
export function createInitialChapterTwo(): ChapterTwoProgress {
  return { screen: "intro", started: false, visited: [], hintsUsed: 0, routeVersion: 3, delivery: null, solved: false, complete: false, inventory: [] };
}
export const initialChapterTwo = createInitialChapterTwo();
export function chapterTwoUnlocked(p: Pick<Progress, "chapterComplete" | "phraseAccepted" | "teaseAnswer">) {
  return p.chapterComplete && p.phraseAccepted && tease.options.some((o) => o.id === p.teaseAnswer);
}
function roundTripFinished(s: Session): boolean {
  // Editing and animation frames cannot earn a reward; avoid retraversing both
  // routes on every tile selection or animation tick.
  if (s.status !== "complete" || !s.outboundDelivered) return false;
  const spec = delivery.specFor(s), result = attempt(s.board, spec);
  const outbound = s.results.outbound, reply = s.results.reply;
  return result.ok && !!outbound?.ok && !!reply?.ok
    && outbound.frames.length === result.outbound.frames.length && reply.frames.length === result.reply?.frames.length
    && reply.frames.at(-1)?.cell === layout(spec).goomba;
}
export function solveDelivery(p: ChapterTwoProgress): ChapterTwoProgress {
  if (p.solved) return { ...p, inventory: [...new Set([...p.inventory, chapterTwo.reward])] };
  const s = p.delivery;
  // Arranging a correct board or delivering only the first chit never awards a reward.
  if (!s || !roundTripFinished(s)) return p;
  return { ...p, started: true, solved: true, screen: "success", inventory: [...new Set([...p.inventory, chapterTwo.reward])] };
}
export function updateDelivery(p: ChapterTwoProgress, f: (s: Session) => Session): ChapterTwoProgress {
  const next = f(p.delivery ?? delivery.newSession());
  return solveDelivery({ ...p, delivery: next, hintsUsed: next.hintsUsed });
}
export function serializeChapterTwo(p: ChapterTwoProgress) {
  return { ...p, delivery: p.delivery ? delivery.serialize(p.delivery) : null };
}
export function restoreChapterTwo(saved?: unknown): ChapterTwoProgress {
  const data = record(saved);
  const solved = boolean(data['solved']);
  const complete = solved && boolean(data['complete']);
  const started = solved || boolean(data['started']);
  let session: Session | null = null;
  if (data['routeVersion'] === 3 && data['delivery']) {
    const raw = record(data['delivery']);
    // Accept both the hook's serialized storage shape and an in-memory chapter copy (restart Chapter 1).
    let payload: unknown = raw;
    if (raw['results']) {
      const results = record(raw['results']);
      const lengths: Record<string,number> = {};
      for (const phase of ['outbound','reply']) {
        const frames = record(results[phase])['frames'];
        if (Array.isArray(frames)) lengths[phase] = raw['status'] === 'running' && raw['phase'] === phase && typeof raw['index'] === 'number' ? raw['index'] + 1 : frames.length;
      }
      payload = { ...raw, traceLengths: lengths };
    }
    session = delivery.restore(payload);
    if (session.status === "complete" && !roundTripFinished(session)) session = { ...session, status: "stopped", notice: "stopped" };
  }
  const allowed = ["intro", ...(started ? ["desk", "puzzle"] : []), ...(solved ? ["success"] : []), ...(complete ? ["complete"] : [])];
  const p: ChapterTwoProgress = {
    screen: typeof data['screen'] === "string" && allowed.includes(data['screen']) ? data['screen'] as ChapterTwoScreen : "intro",
    started, solved, complete, visited: recognizedItems(data['visited'], chapterTwo.clues.map(c => c.id)),
    hintsUsed: session?.hintsUsed ?? 0, routeVersion: 3, delivery: session,
    inventory: solved ? [chapterTwo.reward] : [],
  };
  return solveDelivery(p);
}
