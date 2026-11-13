import { useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { BackArrow } from './AdventureControls';
import { chapterFour as C } from './content';
import { allMessagesWatched, recordVideoEnded, type ChapterFourProgress, type MessageId } from './chapterFour';
import type { useBackgroundMusic } from './useBackgroundMusic';

type Props = {
  p: ChapterFourProgress;
  update: (f: (p: ChapterFourProgress) => ChapterFourProgress) => void;
  music: ReturnType<typeof useBackgroundMusic>;
  controls: ReactNode;
  Dialog: ComponentType<{ children: ReactNode; onClose: () => void; stage: string }>;
  onVoyage: () => void;
};
export function ChapterFour({ p, update, music, controls, Dialog, onVoyage }: Props) {
  const heading = useRef<HTMLHeadingElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const latestMusic = useRef(music); latestMusic.current = music;
  const musicHeld = useRef(false), resumeMusic = useRef(false);
  const [sound, setSound] = useState(false), [failed, setFailed] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(false);
  // Development previews never write watched flags, completion, or saved screens.
  const [devScreen, setDevScreen] = useState<'final' | 'continuation' | null>(null);
  const screen = devScreen ?? p.screen;
  const section = C.sections.find(s => s.id === screen);
  const releaseMusic = () => {
    if (!musicHeld.current) return;
    musicHeld.current = false;
    const m = latestMusic.current;
    if (resumeMusic.current && !m.muted && m.volume > 0) m.start();
    resumeMusic.current = false;
  };
  useEffect(() => {
    heading.current?.focus({ preventScroll: true }); window.scrollTo(0, 0);
    setFailed(false); setVideoPlaying(false);
  }, [screen]);
  useEffect(() => () => { releaseMusic(); }, []);
  useEffect(() => { if (videoPlaying && music.playing) music.pause(); }, [videoPlaying, music.playing, music.pause]);
  const rememberPosition = (id: MessageId, player: HTMLVideoElement) => {
    const position = player.currentTime;
    if (!Number.isFinite(position)) return;
    update(x => Math.abs((x.positions[id] ?? 0) - position) >= 2
      ? { ...x, positions: { ...x.positions, [id]: position } } : x);
  };
  const stopVideo = () => { video.current?.pause(); setVideoPlaying(false); releaseMusic(); };
  const back = () => { stopVideo(); setDevScreen(null); update(x => ({ ...x, screen: 'envelopes' })); };
  const [opening, setOpening] = useState<MessageId | null>(null);
  const openSection = (id: MessageId) => {
    if (opening) return;
    if (!window.matchMedia || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { update(x => ({ ...x, screen: id })); return; }
    setOpening(id);
    window.setTimeout(() => { setOpening(null); update(x => ({ ...x, screen: id })); }, 520);
  };
  const keepTogether = (t: string) => { const i = t.lastIndexOf(' '); return i < 0 ? t : `${t.slice(0, i)}\u00A0${t.slice(i + 1)}`; };
  const showFinal = screen === 'final' && (devScreen !== null || allMessagesWatched(p));
  return (
    <div className="messages-chapter">
      <header className="messages-header">
        <div><p>Chapter 4</p><h1 className="font-display text-gold">{C.title}</h1></div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => { stopVideo(); onVoyage(); }}>🗺️ Voyage</Button>
          <Button variant="secondary" onClick={() => setSound(true)}>🔊 Sound</Button>
        </div>
      </header>
      <section className="messages-salon">
        <span className="messages-corner messages-corner--tl" aria-hidden="true">❀</span>
        <span className="messages-corner messages-corner--tr" aria-hidden="true">❀</span>
        <span className="messages-corner messages-corner--bl" aria-hidden="true">✿</span>
        <span className="messages-corner messages-corner--br" aria-hidden="true">✿</span>
        <span className="messages-sparkle" aria-hidden="true">✦ · ✧ · ✦</span>
        <div className="messages-flourish" aria-hidden="true">❀ ── ♡ ── ❀</div>
        {screen !== 'envelopes' && <BackArrow label="Back to messages" onClick={back} />}
        <h2 ref={heading} tabIndex={-1} className="font-display">
          {showFinal ? C.finalHeading : screen === 'continuation' ? C.waitingHeading : section?.title ?? keepTogether(C.heading)}
        </h2>
        {screen === 'envelopes' && <div className="messages-stage" key="envelopes">
          <p className="messages-intro">{C.opening}</p>
          <div className="messages-envelopes">
            {C.sections.map(s => <button key={s.id} className={`message-envelope message-envelope--${s.id}${opening === s.id ? ' is-opening' : ''}`} onClick={() => openSection(s.id)}>
              <span className="envelope-art" aria-hidden="true"><span>{s.icon}</span></span>
              <span className="envelope-title">{s.title}</span>
              {p.watched.includes(s.id) && <small>Watched ✓</small>}
            </button>)}
          </div>
          {allMessagesWatched(p) && <Button onClick={() => update(x => ({ ...x, screen: 'final' }))}>Goomba ka message 💙</Button>}
          {import.meta.env.DEV && <details className="messages-dev"><summary>Development preview</summary>
            <p>Preview the ending without marking any videos watched. This is not saved.</p>
            <Button variant="secondary" onClick={() => setDevScreen('final')}>Preview final message</Button>
          </details>}
        </div>}
        {section && <div className="messages-stage" key={section.id}>
          {section.src ? <div className="message-video-frame"><span className="frame-bloom frame-bloom--l" aria-hidden="true">❀</span><span className="frame-bloom frame-bloom--r" aria-hidden="true">❀</span>
            <video key={`${section.id}:${section.src}`} ref={video} controls playsInline preload="metadata" poster={section.poster}
              aria-label={section.title} src={section.src}
              onLoadedMetadata={e => { const v = e.currentTarget; const saved = p.positions[section.id] ?? 0; if (Number.isFinite(v.duration)) v.currentTime = Math.min(saved, Math.max(0, v.duration - .25)); }}
              onPlay={() => { setFailed(false); if (!musicHeld.current) { resumeMusic.current = latestMusic.current.playing; musicHeld.current = true; } music.pause(); setVideoPlaying(true); }}
              onTimeUpdate={e => rememberPosition(section.id, e.currentTarget)}
              onPause={e => { if (!e.currentTarget.ended) rememberPosition(section.id, e.currentTarget); setVideoPlaying(false); releaseMusic(); }}
              onEnded={() => { setVideoPlaying(false); releaseMusic(); update(x => recordVideoEnded(x, section.id)); }}
              onError={() => { setFailed(true); setVideoPlaying(false); releaseMusic(); }}>
              {section.captions && <track kind="captions" src={section.captions} srcLang="en" label="Captions" default />}
            </video>
          </div> : <div className="message-placeholder"><span className="frame-bloom frame-bloom--l" aria-hidden="true">❀</span><span className="frame-bloom frame-bloom--r" aria-hidden="true">❀</span><span aria-hidden="true">♡</span><p>{C.placeholder}</p><small>Video coming soon</small></div>}
          {failed && <p role="alert">{C.unavailable}</p>}
          <div className="messages-actions">
            {section.src && <Button variant="secondary" onClick={() => { const v = video.current; if (!v) return; v.currentTime = 0; void v.play().catch(() => setFailed(true)); }}>↻ Replay video</Button>}
            {failed && <Button variant="secondary" onClick={() => { setFailed(false); video.current?.load(); }}>Retry video</Button>}
          </div>
          {p.watched.includes(section.id) && <p className="messages-watched">Watched ✓</p>}
        </div>}
        {showFinal && <div className="messages-love-letter">
          {devScreen && <small className="messages-preview-label">Development preview — no viewing progress saved</small>}
          {C.finalParagraphs.map(line => <p key={line}>{line}</p>)}
          <Button onClick={() => { if (devScreen) setDevScreen('continuation'); else update(x => ({ ...x, screen: 'continuation' })); }}>{C.continue}</Button>
        </div>}
        {screen === 'continuation' && <div className="messages-love-letter"><p>{C.waiting}</p><Button onClick={() => { stopVideo(); onVoyage(); }}>Apna map dekhein 💙</Button></div>}
      </section>
      {sound && <Dialog stage="chapter-four-sound" onClose={() => setSound(false)}><h2 className="font-display text-3xl">Sound</h2>{controls}</Dialog>}
    </div>
  );
}
