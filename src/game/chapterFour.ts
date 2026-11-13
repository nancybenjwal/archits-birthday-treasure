import { chapterFourYouTubeIds } from './chapterFourVideos';
import type { Progress } from './useProgress';
import { chapterFour as C } from './content';
import { record, recognizedItems, boolean } from './savedData';

export type MessageId = 'parents' | 'family' | 'friends';
export type ChapterFourProgress = {
  screen: 'envelopes' | MessageId | 'final' | 'continuation';
  watched: MessageId[];
  positions: Partial<Record<MessageId, number>>;
  complete: boolean;
};
export const createInitialChapterFour = (): ChapterFourProgress => ({ screen: 'envelopes', watched: [], positions: {}, complete: false });
export function chapterFourUnlocked(p: Pick<Progress, 'chapterThree'>) { return p.chapterThree.complete; }
export function allMessagesWatched(p: ChapterFourProgress) { return C.sections.every(s => p.watched.includes(s.id)); }
export function recordVideoEnded(p: ChapterFourProgress, id: MessageId): ChapterFourProgress {
  if (!C.sections.some(s => s.id === id && (s.src || chapterFourYouTubeIds[id]))) return p;
  const watched = p.watched.includes(id) ? p.watched : [...p.watched, id];
  const next = { ...p, watched, positions: { ...p.positions, [id]: 0 } };
  return allMessagesWatched(next) ? { ...next, complete: true, screen: 'final' } : next;
}
export function restoreChapterFour(raw: unknown): ChapterFourProgress {
  const d = record(raw), p = createInitialChapterFour();
  // Preserve earned viewing even if a recording is temporarily unconfigured.
  p.watched = recognizedItems(d['watched'], C.sections.map(s => s.id)) as MessageId[];
  const positions = record(d['positions']);
  for (const { id } of C.sections) {
    const value = positions[id];
    if (typeof value === 'number' && Number.isFinite(value) && value >= 0) p.positions[id] = value;
  }
  p.complete = allMessagesWatched(p);
  const screen = d['screen'];
  if (screen === 'envelopes' || C.sections.some(s => s.id === screen)) p.screen = screen as ChapterFourProgress['screen'];
  else if (p.complete && (screen === 'final' || screen === 'continuation')) p.screen = screen;
  else if (p.complete || boolean(d['complete'])) p.screen = p.complete ? 'final' : 'envelopes';
  return p;
}
