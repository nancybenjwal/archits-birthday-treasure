import './memoryAlbum.css';
import { useEffect, useLayoutEffect, useRef, useState, type MutableRefObject, type PointerEvent, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { FullscreenVideo, type FullscreenVideoHandle } from './FullscreenVideo';
import { memoryAlbum as album, memoryImageUrl, memoryStoryCaption, type Memory } from './memoryAlbum';

type Props = {
  index: number; onIndexChange(index: number): void; onVideo(): void;
  scrollTop?: number | undefined; onScrollChange?(top: number): void;
  pauseRef: MutableRefObject<(() => void) | null>; onPlaying(): void; onPaused(): void;
};
function MasonryTile({ children }: { children: ReactNode }) {
  const content = useRef<HTMLDivElement>(null);
  const [span, setSpan] = useState(1);
  useLayoutEffect(() => {
    const measure = () => {
      const height = content.current?.getBoundingClientRect().height ?? 0;
      if (height) setSpan(Math.ceil((height + 16) / 24)); // 8px grid rows + 16px gaps.
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    if (content.current) observer.observe(content.current);
    return () => observer.disconnect();
  }, []);
  return <div className="memory-gallery-tile" style={{ gridRowEnd: `span ${span}` }}><div ref={content}>{children}</div></div>;
}
function Photograph({ photo }: { photo: Memory }) {
  const [failed, setFailed] = useState(false);
  return failed ? <span className="memory-gallery-error" role="status">This photograph could not load.</span> :
    <img src={memoryImageUrl(photo)} alt={photo.title} width={photo.width} height={photo.height}
      loading="lazy" decoding="async" onError={() => setFailed(true)} />;
}
export function MemoryAlbum(props: Props) {
  const { index, onIndexChange, onVideo, pauseRef, onPlaying, onPaused } = props;
  const [viewer, setViewer] = useState<number | null>(null);
  const player = useRef<FullscreenVideoHandle>(null);
  const gallery = useRef<HTMLDivElement>(null), trigger = useRef<HTMLElement | null>(null);
  const latest = useRef(props); latest.current = props;
  const position = useRef(props.scrollTop ?? 0), anchor = useRef<number | null>(props.scrollTop === undefined && index > 0 ? index : null);
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const snapshot = () => {
    position.current = window.innerWidth > 720 ? gallery.current?.scrollTop ?? position.current : window.scrollY;
    latest.current.onScrollChange?.(position.current);
  };
  useLayoutEffect(() => {
    // Measure the masonry first, then restore the gallery without moving focus.
    let second = 0;
    const first = requestAnimationFrame(() => { second = requestAnimationFrame(() => {
      const element = gallery.current;
      if (!element) return;
      const item = anchor.current === null ? null : element.querySelector<HTMLElement>(`[data-memory-id="${album.photos[anchor.current]?.id}"]`);
      if (window.innerWidth > 720) element.scrollTop = item ? element.scrollTop + item.getBoundingClientRect().top - element.getBoundingClientRect().top - 8 : position.current;
      else window.scrollTo(0, item ? window.scrollY + item.getBoundingClientRect().top - 20 : position.current);
      anchor.current = null;
    }); });
    return () => { cancelAnimationFrame(first); cancelAnimationFrame(second); };
  }, []);
  useEffect(() => {
    const element = gallery.current;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const remember = () => {
      position.current = window.innerWidth > 720 ? element?.scrollTop ?? 0 : window.scrollY;
      clearTimeout(timer); timer = setTimeout(() => latest.current.onScrollChange?.(position.current), 150);
    };
    element?.addEventListener('scroll', remember, { passive: true });
    window.addEventListener('scroll', remember, { passive: true });
    return () => { clearTimeout(timer); element?.removeEventListener('scroll', remember); window.removeEventListener('scroll', remember); latest.current.onScrollChange?.(position.current); };
  }, []);
  const stepViewer = (delta: number) => {
    if (viewer === null) return;
    const next = Math.max(0, Math.min(album.photos.length - 1, viewer + delta));
    setViewer(next); onIndexChange(next);
  };
  const openPhoto = (i: number, button: HTMLElement) => { snapshot(); trigger.current = button; onIndexChange(i); setViewer(i); };
  const swipeStart = (event: PointerEvent) => { if (event.pointerType !== 'mouse') pointer.current = { x: event.clientX, y: event.clientY }; };
  const swipeEnd = (event: PointerEvent) => {
    const start = pointer.current; pointer.current = null;
    if (start && Math.abs(event.clientX - start.x) > 50 && Math.abs(event.clientX - start.x) > Math.abs(event.clientY - start.y) * 1.3) stepViewer(event.clientX < start.x ? 1 : -1);
  };
  const photo = viewer === null ? null : album.photos[viewer]!;
  return <div className="memory-album">
    <div ref={gallery} className="memory-gallery" role="region" aria-label="Family photographs" tabIndex={0}>
      <div className="memory-masonry">
        {album.photos.map((memory, i) => <MasonryTile key={memory.id}>
          <figure data-memory-id={memory.id}>
            <button className="memory-gallery-photo" aria-label={`Enlarge ${memory.title}`} onClick={event => openPhoto(i, event.currentTarget)}>
              <Photograph photo={memory} />
            </button>
            {memoryStoryCaption(memory) && <figcaption>{memoryStoryCaption(memory)}</figcaption>}
          </figure>
          {memory.id === 'M22' && memory.videoUrl && <button className="memory-gallery-video" aria-label="Watch childhood video: A family visit" onClick={event => { snapshot(); trigger.current = event.currentTarget; onIndexChange(i); player.current?.open({title:'A family visit',youtubeId:'RyV7dOD0bqw'}); }}>
            <span aria-hidden="true">▷</span><span>A family visit</span><small>Watch childhood video</small>
          </button>}
        </MasonryTile>)}
      </div>
      <footer className="memory-gallery-ending">
        <Button variant="ghost" onClick={() => { snapshot(); onVideo(); }}>Read Aai & Baba’s messages ❤️</Button>
      </footer>
    </div>
    <FullscreenVideo ref={player} onOpen={onPlaying} onClose={onPaused} pauseRef={pauseRef} />
    <Dialog open={photo !== null} onOpenChange={open => { if (!open) setViewer(null); }}>
      <DialogContent className="memory-photo-viewer" aria-describedby={undefined}
        onCloseAutoFocus={event => { event.preventDefault(); trigger.current?.focus({ preventScroll: true }); }}
        onKeyDown={event => { if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); stepViewer(event.key === 'ArrowLeft' ? -1 : 1); } }}>
        <DialogTitle className="sr-only">{photo?.title ?? 'Photograph'}</DialogTitle>
        {photo && <>
          <div className="memory-photo-large" onPointerDown={swipeStart} onPointerUp={swipeEnd} onPointerCancel={() => { pointer.current = null; }}>
            <Photograph key={photo.id} photo={photo} />
          </div>
          {memoryStoryCaption(photo) && <p>{memoryStoryCaption(photo)}</p>}
          <nav className="memory-album-actions" aria-label="Enlarged photo navigation">
            <Button variant="ghost" disabled={viewer === 0} onClick={() => stepViewer(-1)}>← Previous</Button>
            <Button variant="ghost" disabled={viewer === album.photos.length - 1} onClick={() => stepViewer(1)}>Next →</Button>
          </nav>
        </>}
      </DialogContent>
    </Dialog>
  </div>;
}
