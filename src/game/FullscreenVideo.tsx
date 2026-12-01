import { forwardRef, useEffect, useImperativeHandle, useRef, useState, type MutableRefObject } from 'react';
import { flushSync } from 'react-dom';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { YouTubeMessage } from './YouTubeMessage';
import './fullscreenVideo.css';

export type VideoRequest = {
  title: string;
  youtubeId?: string | undefined; src?: string | undefined;
  poster?: string | undefined; captions?: string | undefined; position?: number | undefined;
  delay?: number; onStarted?(): void; onClose?(): void;
  onEnded?(): void; onPosition?(seconds: number): void;
};
export type FullscreenVideoHandle = { open(request: VideoRequest): void; close(): void };
type Props = { onOpen(): void; onClose(): void; pauseRef: MutableRefObject<(() => void) | null> };
export const FullscreenVideo = forwardRef<FullscreenVideoHandle, Props>(function FullscreenVideo(props, ref) {
  const [active, setActive] = useState<VideoRequest | null>(null);
  const [position, setPosition] = useState(0), [needsPlay, setNeedsPlay] = useState(false), [failed, setFailed] = useState(false);
  const latest = useRef(props); latest.current = props;
  const request = useRef<VideoRequest | null>(null), trigger = useRef<HTMLElement | null>(null);
  const youtubePause = useRef<(() => void) | null>(null), nativeVideo = useRef<HTMLVideoElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closing = useRef(false);
  const nativeAttempted = useRef(false), nativeRequested = useRef(false), nativeEntered = useRef(false), opened = useRef(false), hasPlayed = useRef(false);
  const pause = () => { youtubePause.current?.(); try { nativeVideo.current?.pause(); } catch { /* Media may still be loading. */ } };
  const exitNative = () => {
    if (nativeRequested.current && document.fullscreenElement && document.exitFullscreen) void document.exitFullscreen().catch(() => {});
    nativeRequested.current = false; nativeEntered.current = false;
  };
  const close = () => {
    const current = request.current;
    if (!current || closing.current) return;
    closing.current = true;
    if (nativeVideo.current && hasPlayed.current) current.onPosition?.(nativeVideo.current.currentTime);
    if (timer.current) { clearTimeout(timer.current); timer.current = null; }
    pause();
    // Destroy the iframe before returning to a chapter screen or restoring music.
    flushSync(() => setActive(null));
    request.current = null;
    latest.current.pauseRef.current = null;
    exitNative();
    if (opened.current) { opened.current = false; latest.current.onClose(); }
    current.onClose?.();
    closing.current = false;
  };
  const requestNative = (current: VideoRequest) => {
    if (request.current !== current || nativeAttempted.current) return;
    nativeAttempted.current = true;
    if (document.fullscreenElement || !document.documentElement.requestFullscreen) return;
    // A slow player may outlive transient activation; keep the viewport overlay.
    if (navigator.userActivation && !navigator.userActivation.isActive) return;
    nativeRequested.current = true;
    try {
      void document.documentElement.requestFullscreen().then(() => {
        if (request.current !== current) { if (document.fullscreenElement === document.documentElement) void document.exitFullscreen().catch(() => {}); return; }
        nativeEntered.current = true;
      }).catch(() => { nativeRequested.current = false; });
    } catch { nativeRequested.current = false; }
  };
  useImperativeHandle(ref, () => ({ close, open: current => {
    if (request.current || (!current.youtubeId && !current.src)) return;
    request.current = current; nativeAttempted.current = false;
    trigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    // Fullscreen consumes the click's activation. Let YouTube start with sound
    // first; the same full-viewport overlay opens immediately while it loads.
    if (!current.youtubeId) requestNative(current);
    const start = () => {
      timer.current = null;
      if (request.current !== current) return;
      opened.current = true; hasPlayed.current = false;
      latest.current.onOpen(); current.onStarted?.();
      setPosition(current.position ?? 0); setNeedsPlay(false); setFailed(false); setActive(current);
    };
    if (current.delay) timer.current = setTimeout(start, current.delay);
    else flushSync(start);
  } }));
  useEffect(() => {
    const change = () => {
      if (nativeRequested.current && document.fullscreenElement) nativeEntered.current = true;
      else if (nativeEntered.current && !document.fullscreenElement) close();
    };
    document.addEventListener('fullscreenchange', change);
    return () => {
      document.removeEventListener('fullscreenchange', change);
      request.current = null;
      if (timer.current) clearTimeout(timer.current);
      pause(); exitNative();
      if (opened.current) { opened.current = false; latest.current.onClose(); }
    };
  }, []);
  const remember = (seconds: number) => { if (request.current && Number.isFinite(seconds)) { setPosition(seconds); request.current.onPosition?.(seconds); } };
  const ended = () => { if (request.current) { setPosition(0); request.current.onEnded?.(); } };
  const playNative = () => {
    const element = nativeVideo.current;
    if (!element) return;
    setNeedsPlay(false);
    void element.play().catch(() => setNeedsPlay(true));
  };
  return <Dialog open={active !== null} onOpenChange={open => { if (!open) close(); }}>
    {active && <DialogContent className="chapter-video-fullscreen left-0 top-0 translate-x-0 translate-y-0" style={{ translate: 'none' }} aria-describedby={undefined}
      onEscapeKeyDown={event => { event.preventDefault(); close(); }}
      onPointerDownOutside={event => event.preventDefault()}
      onCloseAutoFocus={event => { event.preventDefault(); if (trigger.current?.isConnected) trigger.current.focus({ preventScroll: true }); }}>
      <DialogTitle className="sr-only">{active.title}</DialogTitle>
      {active.youtubeId ? <YouTubeMessage videoId={active.youtubeId} title={active.title} position={position}
        autoPlay pauseRef={youtubePause}
        onPlaying={() => { latest.current.pauseRef.current = pause; if (request.current) requestNative(request.current); }} onPaused={() => {}} onError={() => {}}
        onEnded={ended} onPosition={remember} /> : <>
        <video ref={nativeVideo} src={active.src} poster={active.poster} controls playsInline autoPlay preload="metadata"
          aria-label={active.title}
          onLoadedMetadata={event => { const v = event.currentTarget; v.currentTime = Math.min(position, Number.isFinite(v.duration) ? Math.max(0, v.duration - .25) : position); latest.current.pauseRef.current = pause; playNative(); }}
          onPlay={() => { hasPlayed.current = true; setNeedsPlay(false); }}
          onTimeUpdate={event => remember(event.currentTarget.currentTime)}
          onPause={event => { if (!event.currentTarget.ended) remember(event.currentTarget.currentTime); }}
          onEnded={() => { if (hasPlayed.current) { hasPlayed.current = false; ended(); } }}
          onError={() => setFailed(true)}>
          {active.captions && <track kind="captions" src={active.captions} srcLang="en" label="Captions" default />}
        </video>
        {needsPlay && !failed && <Button className="chapter-video-play" onClick={playNative}>Play video</Button>}
        {failed && <div className="chapter-video-error" role="alert"><p>Video could not load.</p><Button onClick={() => { setFailed(false); nativeVideo.current?.load(); }}>Retry video</Button></div>}
      </>}
    </DialogContent>}
  </Dialog>;
});
