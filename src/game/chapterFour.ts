import { chapterFourYouTubeIds } from './chapterFourVideos';
import type { Progress } from './useProgress';
import { chapterFour as C } from './content';
import { record, recognizedItems, boolean } from './savedData';
import { memoryAlbum } from './memoryAlbum';

export type MessageId = 'parents' | 'family' | 'friends';
export type ChapterFourProgress = {
  screen: 'envelopes' | 'album' | MessageId | 'final' | 'continuation';
  albumIndex: number;
  albumScroll?: number;
  watched: MessageId[];
  positions: Partial<Record<MessageId, number>>;
  complete: boolean;
};
export const createInitialChapterFour = (): ChapterFourProgress => ({ screen: 'envelopes', albumIndex: 0, albumScroll: 0, watched: [], positions: {}, complete: false });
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
  const albumIndex = d['albumIndex'];
  // A save on the retired note page resumes at the final photograph.
  if (typeof albumIndex === 'number' && Number.isInteger(albumIndex)) p.albumIndex = Math.max(0, Math.min(memoryAlbum.photos.length - 1, albumIndex));
  const albumScroll = d['albumScroll'];
  if (typeof albumScroll === 'number' && Number.isFinite(albumScroll) && albumScroll >= 0) p.albumScroll = albumScroll;
  else if (p.albumIndex > 0) delete p.albumScroll; // Older sequential saves restore the selected photo as a gallery anchor.
  const screen = d['screen'];
  if (screen === 'envelopes' || screen === 'album' || C.sections.some(s => s.id === screen)) p.screen = screen as ChapterFourProgress['screen'];
  else if (p.complete && (screen === 'final' || screen === 'continuation')) p.screen = screen;
  else if (p.complete || boolean(d['complete'])) p.screen = p.complete ? 'final' : 'envelopes';
  return p;
}
