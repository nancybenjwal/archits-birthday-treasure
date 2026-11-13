import { YouTubeMessage } from './YouTubeMessage';
import { chapterFourYouTubeIds } from './chapterFourVideos';
import { useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { BackArrow } from './AdventureControls';
import { chapterFour as C } from './content';
import { allMessagesWatched, createInitialChapterFour, recordVideoEnded, type ChapterFourProgress, type MessageId } from './chapterFour';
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
  const openingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resetting = useRef(false);
  const youtubePause = useRef<(() => void) | null>(null);
  const latestMusic = useRef(music); latestMusic.current = music;
  const musicHeld = useRef(false), resumeMusic = useRef(false);
  const [sound, setSound] = useState(false), [failed, setFailed] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const screen = p.screen;
  const section = C.sections.find(s => s.id === screen);
  const youtubeId = section ? chapterFourYouTubeIds[section.id] : undefined;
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
  useEffect(() => () => { if (openingTimer.current) clearTimeout(openingTimer.current); releaseMusic(); }, []);
  useEffect(() => { if (videoPlaying && music.playing) music.pause(); }, [videoPlaying, music.playing, music.pause]);
  const rememberPosition = (id: MessageId, player: HTMLVideoElement) => {
    if (resetting.current) return;
    const position = player.currentTime;
    if (!Number.isFinite(position)) return;
    update(x => Math.abs((x.positions[id] ?? 0) - position) >= 2
      ? { ...x, positions: { ...x.positions, [id]: position } } : x);
  };
  const stopVideo = () => { youtubePause.current?.(); video.current?.pause(); setVideoPlaying(false); releaseMusic(); };
  const back = () => { stopVideo(); setAutoplaySection(null); update(x => ({ ...x, screen: 'envelopes' })); };
  const [autoplaySection, setAutoplaySection] = useState<MessageId | null>(null);
  const [opening, setOpening] = useState<MessageId | null>(null);
  const openSection = (id: MessageId) => {
    if (opening) return;
    const enter = () => { resetting.current = false; setAutoplaySection(id); update(x => ({ ...x, screen: id })); };
    if (!window.matchMedia || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { enter(); return; }
    setOpening(id);
    openingTimer.current = setTimeout(() => { openingTimer.current = null; setOpening(null); enter(); }, 520);
  };
  const restartForTesting = () => {
    if (!import.meta.env.DEV) return;
    resetting.current = true; // Ignore position writes from the departing player.
    if (openingTimer.current) clearTimeout(openingTimer.current);
    openingTimer.current = null;
    stopVideo(); setOpening(null); setAutoplaySection(null); setFailed(false); setSound(false);
    update(createInitialChapterFour);
  };
  const keepTogether = (t: string) => { const i = t.lastIndexOf(' '); return i < 0 ? t : `${t.slice(0, i)}\u00A0${t.slice(i + 1)}`; };
  const showFinal = screen === 'final' && allMessagesWatched(p);
  return (
    <div className="messages-chapter">
      <header className="messages-header">
        <div><p>Chapter 4</p><h1 className="font-display text-gold">{C.title}</h1></div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => { stopVideo(); onVoyage(); }}>🗺️ Voyage</Button>
          <Button variant="secondary" onClick={() => setSound(true)}>🔊 Sound</Button>
        </div>
      </header>
      <section className={`messages-salon${screen === 'envelopes' ? ' messages-salon--letters' : screen === 'continuation' ? ' messages-salon--gift' : ''}`}>
        <span className="messages-corner messages-corner--tl" aria-hidden="true">❀</span>
        <span className="messages-corner messages-corner--tr" aria-hidden="true">❀</span>
        <span className="messages-corner messages-corner--bl" aria-hidden="true">✿</span>
        <span className="messages-corner messages-corner--br" aria-hidden="true">✿</span>
        <span className="messages-sparkle" aria-hidden="true">✦ · ✧ · ✦</span>
        <div className="messages-flourish" aria-hidden="true">❀ ── ♡ ── ❀</div>
        {screen !== 'envelopes' && <BackArrow label="Back to messages" onClick={back} />}
        <h2 ref={heading} tabIndex={-1} className="font-display">
          {showFinal ? C.finalHeading : screen === 'continuation' ? C.gift.heading : section?.title ?? keepTogether(C.heading)}
        </h2>
        {screen === 'envelopes' && <div className="messages-stage" key="envelopes">
          <div className="letters-note">
            <span className="letters-sprig letters-sprig--l" aria-hidden="true"><Sprig /></span>
            <span className="letters-sprig letters-sprig--r" aria-hidden="true"><Sprig /></span>
            {C.opening.map(line => <p key={line} className="messages-intro">{line}</p>)}
            <span className="letters-sign" aria-hidden="true">— with love, Goomba</span>
          </div>
          <div className="letters-ribbon" aria-hidden="true"><span /></div>
          <div className="messages-envelopes">
            {C.sections.map(s => <button key={s.id} className={`message-envelope message-envelope--${s.id}${opening === s.id ? ' is-opening' : ''}`} onClick={() => openSection(s.id)}>
              <span className="envelope-art" aria-hidden="true"><i className="envelope-flap" /><Seal icon={s.icon} /><span className="envelope-petal" /></span>
              <span className="envelope-title">{s.title}</span>
              {p.watched.includes(s.id) && <small>Watched ✓</small>}
            </button>)}
          </div>
          {allMessagesWatched(p) && <Button onClick={() => update(x => ({ ...x, screen: 'final' }))}>Goomba ka message 💙</Button>}

        </div>}
        {section && <div className="messages-stage" key={section.id}>
          {youtubeId ? <div className="message-video-frame"><span className="frame-bloom frame-bloom--l" aria-hidden="true">❀</span><span className="frame-bloom frame-bloom--r" aria-hidden="true">❀</span>
            <YouTubeMessage key={section.id} autoPlay={autoplaySection === section.id} pauseRef={youtubePause} videoId={youtubeId} title={section.title} position={p.positions[section.id] ?? 0}
              onPlaying={() => { if (!musicHeld.current) { resumeMusic.current = latestMusic.current.playing; musicHeld.current = true; } music.pause(); setVideoPlaying(true); }}
              onPaused={() => { setVideoPlaying(false); releaseMusic(); }}
              onEnded={() => { setVideoPlaying(false); releaseMusic(); update(x => recordVideoEnded(x, section.id)); }}
              onError={() => { setVideoPlaying(false); releaseMusic(); }}
              onPosition={position => { if (!resetting.current && Number.isFinite(position)) update(x => Math.abs((x.positions[section.id] ?? 0) - position) >= 2 ? { ...x, positions: { ...x.positions, [section.id]: position } } : x); }} />
          </div> : section.src ? <div className="message-video-frame"><span className="frame-bloom frame-bloom--l" aria-hidden="true">❀</span><span className="frame-bloom frame-bloom--r" aria-hidden="true">❀</span>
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
            {!youtubeId && section.src && <Button variant="secondary" onClick={() => { const v = video.current; if (!v) return; v.currentTime = 0; void v.play().catch(() => setFailed(true)); }}>↻ Replay video</Button>}
            {failed && <Button variant="secondary" onClick={() => { setFailed(false); video.current?.load(); }}>Retry video</Button>}
          </div>
          {p.watched.includes(section.id) && <p className="messages-watched">Watched ✓</p>}
        </div>}
        {showFinal && <div className="messages-love-letter">
          {C.finalParagraphs.map(line => <p key={line}>{line}</p>)}
          <Button className="messages-final-continue" onClick={() => update(x => ({ ...x, screen: 'continuation' }))}>{C.continue}</Button>
        </div>}
        {screen === 'continuation' && <div className="gift-finale">
          <span className="gift-heart" aria-hidden="true">♡</span>
          <p>{C.gift.message}</p>
          <p className="gift-closing">{C.gift.closing}</p>
        </div>}
      </section>
      {import.meta.env.DEV && <button type="button" className="messages-dev-restart" onClick={restartForTesting}>↺ Restart Chapter 4</button>}
      {sound && <Dialog stage="chapter-four-sound" onClose={() => setSound(false)}><h2 className="font-display text-3xl">Sound</h2>{controls}</Dialog>}
    </div>
  );
}

function Sprig() {
  return <svg viewBox="0 0 60 120" width="60" height="120"><path d="M30 118C28 80 34 46 30 4" stroke="#c9a96a" strokeWidth="1.4" fill="none" />
    {([[30,20,-1],[31,40,1],[30,60,-1],[31,80,1],[30,100,-1]] as const).map(([x,y,d]) => <ellipse key={y} cx={x + d * 9} cy={y} rx="9" ry="4" fill="#9cbfbf" opacity=".85" transform={`rotate(${d * -35} ${x + d * 9} ${y})`} />)}
    <circle cx="30" cy="6" r="6" fill="#efb0c4" /><circle cx="30" cy="6" r="2.4" fill="#e9d6ad" /></svg>;
}
function Seal({ icon }: { icon: string }) {
  return <span className="wax-seal"><svg viewBox="0 0 64 64" width="56" height="56"><path d="M32 3c5 0 7 4 11 5s9-1 11 3-1 8 1 12 6 6 5 11-5 6-6 10 1 9-3 11-8 0-11 2-6 6-10 6-7-4-11-5-9 1-11-3 1-8-1-12-6-6-5-11 5-6 6-10-1-9 3-11 8 0 11-2 6-6 10-6z" fill="currentColor" /><circle cx="32" cy="32" r="18" fill="none" stroke="#ffffff55" strokeWidth="1.5" /></svg><b>{icon}</b></span>;
}
