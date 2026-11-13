import { useEffect, useRef, useState, type MutableRefObject } from 'react';
import { Button } from '@/components/ui/button';

export type YouTubePlayer = {
  destroy(): void; playVideo(): void; pauseVideo(): void; unMute(): void; seekTo(seconds: number, allowSeekAhead: boolean): void;
  loadVideoById(options: { videoId: string; startSeconds: number }): void;
  cueVideoById(options: { videoId: string; startSeconds: number }): void;
  getCurrentTime(): number; getIframe(): HTMLIFrameElement;
};
export type YouTubeOptions = {
  videoId: string; width: string; height: string;
  playerVars: { autoplay: number; playsinline: number; origin: string; rel: number };
  events: { onReady(e: { target: YouTubePlayer }): void; onStateChange(e: { data: number }): void; onError(): void; onAutoplayBlocked(): void };
};
type API = { Player: new (element: HTMLElement, options: YouTubeOptions) => YouTubePlayer };
declare global { interface Window { YT?: API; onYouTubeIframeAPIReady?: () => void } }
let loading: Promise<API> | undefined;
function loadAPI(): Promise<API> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (loading) return loading;
  loading = new Promise((resolve, reject) => {
    const previous = window.onYouTubeIframeAPIReady;
    const script = document.createElement('script');
    let settled = false;
    const finish = (error?: Error) => {
      if (settled) return; settled = true; clearTimeout(timeout);
      if (previous) window.onYouTubeIframeAPIReady = previous; else delete window.onYouTubeIframeAPIReady;
      if (error) { loading = undefined; script.remove(); reject(error); }
      else if (window.YT?.Player) resolve(window.YT);
      else { loading = undefined; reject(new Error('YouTube API unavailable')); }
    };
    const timeout = setTimeout(() => finish(new Error('YouTube API timed out')), 20000);
    window.onYouTubeIframeAPIReady = () => { try { previous?.(); } finally { finish(); } };
    script.src = 'https://www.youtube.com/iframe_api'; script.async = true;
    script.onerror = () => finish(new Error('YouTube API failed to load'));
    document.head.appendChild(script);
  });
  return loading;
}
type Props = {
  videoId: string; title: string; position: number; autoPlay?: boolean; pauseRef: MutableRefObject<(() => void) | null>;
  onPlaying(): void; onPaused(): void; onEnded(): void; onError(): void; onPosition(seconds: number): void;
};
export function YouTubeMessage(props: Props) {
  const host = useRef<HTMLDivElement>(null), player = useRef<YouTubePlayer | null>(null);
  const latest = useRef(props); latest.current = props;
  const [needsPlay, setNeedsPlay] = useState(false);
  const startPlayback = useRef<((load?: boolean) => void) | null>(null);
  const [ready, setReady] = useState(false), [failed, setFailed] = useState(false), [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let disposed = false, playing = false, hasPlayed = false, errored = false, autoPlay = props.autoPlay === true;
    let fallback: ReturnType<typeof setTimeout> | undefined;
    const blocked = () => { if (disposed || errored) return; clearTimeout(fallback); setNeedsPlay(true); latest.current.onPaused(); };
    startPlayback.current = (load = false) => {
      if (disposed || errored || !player.current) return;
      clearTimeout(fallback); setNeedsPlay(false); latest.current.onPlaying();
      try { player.current.unMute(); if (load) player.current.loadVideoById({ videoId: props.videoId, startSeconds: latest.current.position }); else player.current.playVideo(); fallback = setTimeout(() => { if (!playing) blocked(); }, 4000); } catch { blocked(); }
    };
    setReady(false); setFailed(false); setNeedsPlay(!autoPlay);
    props.pauseRef.current = () => { autoPlay = false; clearTimeout(fallback); try { player.current?.pauseVideo(); } catch { /* Player may still be loading. */ } latest.current.onPaused(); };
    const save = () => { try { if (hasPlayed && player.current) latest.current.onPosition(player.current.getCurrentTime()); } catch { /* Optional position. */ } };
    const fail = () => { if (disposed) return; errored = true; playing = false; clearTimeout(fallback); setFailed(true); latest.current.onError(); };
    const timeout = setTimeout(fail, 25000);
    const mount = document.createElement('div'); host.current?.appendChild(mount);
    void loadAPI().then(api => {
      if (disposed) return;
      player.current = new api.Player(mount, {
        videoId: props.videoId, width: '100%', height: '100%',
        playerVars: { autoplay: 0, playsinline: 1, origin: window.location.origin, rel: 0 },
        events: {
          onReady: ({ target }) => {
            if (disposed || errored) return;
            clearTimeout(timeout); setReady(true);
            target.getIframe().title = latest.current.title;
            target.getIframe().setAttribute('allow', 'autoplay; encrypted-media; fullscreen; picture-in-picture');
            target.getIframe().setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
            // Cue and play are asynchronous competing commands. Autoplay must
            // load-and-play once; a saved-screen refresh only cues the video.
            if (autoPlay) { autoPlay = false; startPlayback.current?.(true); }
            else target.cueVideoById({ videoId: props.videoId, startSeconds: latest.current.position });
          },
          onStateChange: ({ data }) => {
            if (disposed || errored) return;
            if (data === 1) { clearTimeout(fallback); setNeedsPlay(false); hasPlayed = true; playing = true; latest.current.onPlaying(); }
            else if (data === 0) { clearTimeout(fallback); playing = false; if (hasPlayed) { hasPlayed = false; latest.current.onEnded(); } }
            else if (data === 2) { clearTimeout(fallback); playing = false; save(); latest.current.onPaused(); }
            // Keep the startup fallback alive through buffering or a reset to CUED.
            // Buffering keeps background music paused; cueing never counts as watched.
          },
          onError: fail,
          onAutoplayBlocked: blocked,
        },
      });
    }).catch(fail);
    const interval = setInterval(() => { if (playing) save(); }, 2000);
    return () => {
      disposed = true; clearTimeout(fallback); startPlayback.current = null; props.pauseRef.current = null; clearTimeout(timeout); clearInterval(interval); save();
      try { player.current?.destroy(); } catch { /* The iframe may already be gone. */ }
      player.current = null; mount.remove(); host.current?.replaceChildren();
    };
  }, [props.videoId, attempt]);
  return <>
    <div className="message-youtube" ref={host} />
    {!ready && !failed && <p role="status">Loading video…</p>}
    {failed && <p role="alert">Video play nahi ho paaya, baby. Dobara try kar. 💙</p>}
    <div className="messages-actions">
      {!failed && ready && needsPlay && <Button onClick={() => startPlayback.current?.()}>Play birthday message ❤️</Button>}
      {!failed && <Button variant="secondary" disabled={!ready} onClick={() => {
        try { player.current?.seekTo(0, true); startPlayback.current?.(); } catch { setFailed(true); latest.current.onError(); }
      }}>↻ Replay video</Button>}
      {failed && <Button variant="secondary" onClick={() => setAttempt(x => x + 1)}>Retry video</Button>}
    </div>
  </>;
}
