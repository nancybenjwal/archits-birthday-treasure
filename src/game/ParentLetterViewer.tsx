import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Content as DialogContent } from '@radix-ui/react-dialog';
import { Dialog, DialogClose, DialogOverlay, DialogPortal, DialogTitle } from '@/components/ui/dialog';
import './parentLetterViewer.css';

type Page = { src: string; width: number; height: number; alt: string };
type Props = { title: string; pages: readonly Page[]; initialPage: number; trigger: HTMLElement | null; onClose(): void };
const clampZoom = (value: number) => Math.max(1, Math.min(4, value));

export function ParentLetterViewer({ title, pages, initialPage, trigger, onClose }: Props) {
  const [page, setPage] = useState(initialPage), [zoom, setZoom] = useState(1);
  const [viewport, setViewport] = useState<HTMLDivElement | null>(null);
  const [area, setArea] = useState({ width: 1, height: 1 });
  const latestZoom = useRef(zoom);latestZoom.current = zoom;
  const frame = useRef<number | null>(null);
  const current = pages[page]!;
  const fit = Math.min(area.width / current.width, area.height / current.height);
  const width = current.width * fit * zoom, height = current.height * fit * zoom;
  useLayoutEffect(() => {
    if (!viewport) return;
    const measure = () => {
      const next = { width: Math.max(1, viewport.clientWidth), height: Math.max(1, viewport.clientHeight) };
      setArea(old => old.width === next.width && old.height === next.height ? old : next);
    };
    measure();const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    observer?.observe(viewport);window.addEventListener('resize', measure);
    return () => { observer?.disconnect();window.removeEventListener('resize', measure); };
  }, [viewport]);
  const zoomTo = useCallback((value: number) => {
    const next = clampZoom(value);latestZoom.current = next;setZoom(next);
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      frame.current = null;
      if (viewport) {
        viewport.scrollLeft = Math.max(0, (viewport.scrollWidth - viewport.clientWidth) / 2);
        viewport.scrollTop = Math.max(0, (viewport.scrollHeight - viewport.clientHeight) / 2);
      }
    });
  }, [viewport]);
  const changePage = (index: number) => {
    if (index < 0 || index >= pages.length) return;
    if (frame.current !== null) { cancelAnimationFrame(frame.current);frame.current = null; }
    setPage(index);setZoom(1);latestZoom.current = 1;
    if (viewport) { viewport.scrollTop = 0;viewport.scrollLeft = 0; }
  };
  useEffect(() => () => { if (frame.current !== null) cancelAnimationFrame(frame.current); }, []);
  useEffect(() => {
    if (!viewport) return;
    let pinch: { distance: number; zoom: number } | null = null;
    const distance = (touches: TouchList) => Math.hypot(touches[0]!.clientX - touches[1]!.clientX, touches[0]!.clientY - touches[1]!.clientY);
    const start = (event: TouchEvent) => { if (event.touches.length === 2) pinch = { distance: distance(event.touches), zoom: latestZoom.current }; };
    const move = (event: TouchEvent) => {
      if (event.touches.length !== 2 || !pinch || pinch.distance === 0) return;
      event.preventDefault();zoomTo(pinch.zoom * distance(event.touches) / pinch.distance);
    };
    const end = () => { pinch = null; };
    const wheel = (event: WheelEvent) => {
      // Trackpad pinch is commonly delivered as Ctrl+wheel. Ordinary wheel events scroll natively.
      if (event.ctrlKey) { event.preventDefault();zoomTo(latestZoom.current * Math.exp(-event.deltaY * .01)); }
    };
    viewport.addEventListener('touchstart', start, { passive: true });
    viewport.addEventListener('touchmove', move, { passive: false });
    viewport.addEventListener('touchend', end);viewport.addEventListener('touchcancel', end);
    viewport.addEventListener('wheel', wheel, { passive: false });
    return () => {
      viewport.removeEventListener('touchstart', start);viewport.removeEventListener('touchmove', move);
      viewport.removeEventListener('touchend', end);viewport.removeEventListener('touchcancel', end);viewport.removeEventListener('wheel', wheel);
    };
  }, [viewport, zoomTo]);
  return <Dialog open onOpenChange={open => { if (!open) onClose(); }}>
    <DialogPortal><DialogOverlay />
    <DialogContent id="parent-letter-viewer" className="parent-document-viewer fixed z-50" style={{ translate: 'none' }} aria-describedby={undefined}
      onCloseAutoFocus={event => { event.preventDefault();if (trigger?.isConnected) trigger.focus({ preventScroll: true }); }}
      onKeyDown={event => {
        if (pages.length > 1 && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
          event.preventDefault();changePage(page + (event.key === 'ArrowLeft' ? -1 : 1));
        }
      }}>
      <DialogTitle className="sr-only">{title}</DialogTitle>
      <div className="parent-lightbox-toolbar">
        <div className="parent-lightbox-zoom" aria-label="Document zoom">
          <button type="button" aria-label="Zoom out" title="Zoom out" disabled={zoom <= 1} onClick={() => zoomTo(zoom - .5)}>−</button>
          <button type="button" aria-label="Zoom in" title="Zoom in" disabled={zoom >= 4} onClick={() => zoomTo(zoom + .5)}>+</button>
        </div>
        <DialogClose asChild><button type="button" className="parent-lightbox-close" aria-label="Close" title="Close">×</button></DialogClose>
      </div>
      <div ref={setViewport} className="parent-lightbox-scroll" role="region" tabIndex={0} aria-label="Handwritten page. Scroll to read; use zoom controls or pinch to enlarge.">
        <div className="parent-lightbox-canvas" style={{ width: Math.max(area.width, width), height: Math.max(area.height, height) }}>
          <img src={current.src} width={current.width} height={current.height} alt={current.alt} style={{ width, height }} draggable={false} />
        </div>
      </div>
      {pages.length > 1 && <nav className="parent-lightbox-pages" aria-label="Letter pages">
        <button type="button" aria-label="Previous page" title="Previous page" disabled={page === 0} onClick={() => changePage(page - 1)}>‹</button>
        {pages.map((_, index) => <button key={index} type="button" className="parent-lightbox-dot" aria-label={`Show page ${index + 1}`} title={`Page ${index + 1}`}
          aria-current={page === index ? 'page' : undefined} onClick={() => changePage(index)}><span aria-hidden="true" /></button>)}
        <button type="button" aria-label="Next page" title="Next page" disabled={page === pages.length - 1} onClick={() => changePage(page + 1)}>›</button>
      </nav>}
    </DialogContent></DialogPortal>
  </Dialog>;
}
