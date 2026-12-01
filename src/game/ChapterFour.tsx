import { FullscreenVideo, type FullscreenVideoHandle } from './FullscreenVideo';
import { ParentMessages } from './ParentMessages';
import { MemoryAlbum } from './MemoryAlbum';
import { memoryAlbumCopy } from './memoryAlbum';
import { chapterFourYouTubeIds, parentBirthdayVideos, type ParentMessageId } from './chapterFourVideos';
import { useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { BackArrow } from './AdventureControls';
import { chapterFour as C } from './content';
import { allMessagesWatched, createInitialChapterFour, recordVideoEnded, recordParentVideoEnded, type ChapterFourProgress, type MessageId } from './chapterFour';
import type { useBackgroundMusic } from './useBackgroundMusic';
import './chapterFourTheme.css';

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
  const player = useRef<FullscreenVideoHandle>(null);
  const openingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resetting = useRef(false);
  const youtubePause = useRef<(() => void) | null>(null);
  const latestMusic = useRef(music); latestMusic.current = music;
  const { playing: musicPlaying, pause: pauseMusic } = music;
  const musicHeld = useRef(false), resumeMusic = useRef(false);
  const [sound, setSound] = useState(false);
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
    if (!videoPlaying) { heading.current?.focus({ preventScroll: true }); window.scrollTo(0, 0); }
  }, [screen]);
  useEffect(() => () => { if (openingTimer.current) clearTimeout(openingTimer.current); releaseMusic(); }, []);
  useEffect(() => { if (videoPlaying && musicPlaying) pauseMusic(); }, [videoPlaying, musicPlaying, pauseMusic]);
  const rememberPosition = (id: MessageId, position: number) => {
    if (resetting.current) return;
    if (!Number.isFinite(position)) return;
    update(x => Math.abs((x.positions[id] ?? 0) - position) >= 2
      ? { ...x, positions: { ...x.positions, [id]: position } } : x);
  };
  const startVideo = () => {
    if (!musicHeld.current) {
      resumeMusic.current = latestMusic.current.playing;
      musicHeld.current = true;
    }
    pauseMusic();
    setVideoPlaying(true);
  };
  const pauseVideo = () => { setVideoPlaying(false); releaseMusic(); };
  const finishVideo = (id: MessageId) => {
    update(x => {
      const next = recordVideoEnded(x, id);
      return { ...next, screen: x.screen };
    });
  };
  const stopVideo = () => { youtubePause.current?.(); pauseVideo(); };
  const back = () => { stopVideo(); update(x => ({ ...x, screen: 'envelopes' })); };
  const [opening, setOpening] = useState<MessageId | null>(null);
  const focusHeading = () => requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
  const watchSection = (id: MessageId, delay = 0) => {
    const item = C.sections.find(s => s.id === id)!;
    if (!chapterFourYouTubeIds[id] && !item.src) { update(x => ({ ...x, screen: id })); return; }
    player.current?.open({ title: item.title, youtubeId: chapterFourYouTubeIds[id], src: item.src,
      poster: item.poster, captions: item.captions, position: p.positions[id] ?? 0, delay,
      onStarted: () => { resetting.current = false; setOpening(null); update(x => ({ ...x, screen: id })); },
      onClose: () => { setOpening(null); update(x => ({ ...x, screen: id === 'parents' ? 'envelopes' : id })); focusHeading(); },
      onEnded: () => finishVideo(id), onPosition: seconds => rememberPosition(id, seconds) });
  };
  const watchParent = (id: ParentMessageId) => {
    const video = parentBirthdayVideos[id];
    if (!video.youtubeId) return;
    player.current?.open({ title: `From ${id === 'aai' ? 'Aai' : 'Baba'} ❤️`, youtubeId: video.youtubeId,
      position: p.parentVideoPositions[id] ?? 0,
      onClose: focusHeading,
      onEnded: () => update(x => ({ ...recordParentVideoEnded(x, id), screen: x.screen })),
      onPosition: seconds => { if (!resetting.current && Number.isFinite(seconds)) update(x => ({ ...x, parentVideoPositions: { ...x.parentVideoPositions, [id]: seconds } })); },
    });
  };
  const openSection = (id: MessageId) => {
    if (opening) return;
    const delay = !window.matchMedia || window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 520;
    if (id !== 'parents' && (chapterFourYouTubeIds[id] || C.sections.find(s => s.id === id)?.src)) {
      setOpening(delay ? id : null); watchSection(id, delay); return;
    }
    const enter = () => { resetting.current = false; setOpening(null); update(x => ({ ...x, screen: id === 'parents' ? 'album' : id })); };
    if (!delay) { enter(); return; }
    setOpening(id); openingTimer.current = setTimeout(() => { openingTimer.current = null; enter(); }, delay);
  };
  const restartForTesting = () => {
    if (!import.meta.env.DEV) return;
    resetting.current = true; // Ignore position writes from the departing player.
    if (openingTimer.current) clearTimeout(openingTimer.current);
    openingTimer.current = null;
    player.current?.close(); stopVideo(); setOpening(null); setSound(false);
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
      <section className={`messages-salon${screen === 'parents' ? ' messages-salon--parents' : screen === 'album' ? ' messages-salon--album' : screen === 'envelopes' ? ' messages-salon--letters' : screen === 'continuation' ? ' messages-salon--gift' : showFinal ? ' messages-salon--final' : ''}`}>
        <span className="messages-corner messages-corner--tl" aria-hidden="true">❀</span>
        <span className="messages-corner messages-corner--tr" aria-hidden="true">❀</span>
        <span className="messages-corner messages-corner--bl" aria-hidden="true">✿</span>
        <span className="messages-corner messages-corner--br" aria-hidden="true">✿</span>
        <span className="messages-sparkle" aria-hidden="true">✦ · ✧ · ✦</span>
        <div className="messages-flourish" aria-hidden="true">❀ ── ♡ ── ❀</div>
        {screen !== 'envelopes' && screen !== 'parents' && <BackArrow label="Back to messages" onClick={back} />}
        {screen !== 'parents' && <h2 ref={heading} tabIndex={-1} className="font-display">
          {showFinal ? C.finalHeading : screen === 'album' ? memoryAlbumCopy.title : screen === 'continuation' ? C.gift.heading : section?.title ?? keepTogether(C.heading)}
        </h2>}
        {screen === 'envelopes' && <div className="messages-stage" key="envelopes">
          <div className="letters-note">
            <span className="letters-sprig letters-sprig--l" aria-hidden="true"><Sprig /></span>
            <span className="letters-sprig letters-sprig--r" aria-hidden="true"><Sprig /></span>
            {C.opening.map(line => <p key={line} className="messages-intro">{line}</p>)}
            <span className="letters-sign" aria-hidden="true">— with love, Goomba</span>
          </div>
          <div className="letters-ribbon" aria-hidden="true"><span /></div>
          <div className={`messages-envelopes${opening ? ' is-choosing' : ''}`}>
            {C.sections.map(s => <button key={s.id} className={`message-envelope message-envelope--${s.id}${opening === s.id ? ' is-opening' : ''}`} onClick={() => openSection(s.id)}>
              <span className="envelope-art" aria-hidden="true"><i className="envelope-letter" /><i className="envelope-flap" /><Seal icon={s.icon} /><span className="envelope-petal" /></span>
              <span className="envelope-title">{s.title}</span>
              {p.watched.includes(s.id) && <small>Watched ✓</small>}
            </button>)}
          </div>
          {allMessagesWatched(p) && <Button onClick={() => update(x => ({ ...x, screen: 'final' }))}>Goomba ka message 💙</Button>}

        </div>}
        {screen === 'album' && <div className="messages-stage" key="album">
          <MemoryAlbum scrollTop={p.albumScroll} onScrollChange={albumScroll => { if (!resetting.current) update(x => x.albumScroll === albumScroll ? x : { ...x, albumScroll }); }} index={p.albumIndex} onIndexChange={albumIndex => update(x => ({ ...x, albumIndex }))}
            onVideo={() => update(x => ({ ...x, screen: 'parents' }))}
            pauseRef={youtubePause} onPlaying={startVideo} onPaused={pauseVideo} />
        </div>}
        {screen === 'parents' && <ParentMessages headingRef={heading} onMessages={back} onWatch={watchParent} onAlbum={() => update(x => ({ ...x, screen: 'album' }))} />}
        {section && section.id !== 'parents' && <div className="messages-stage" key={section.id}>
          {(youtubeId || section.src) ? <div className="messages-actions">
            <Button onClick={() => watchSection(section.id)}>Watch video</Button>
          </div> : <div className="message-placeholder"><span aria-hidden="true">♡</span><p>{C.placeholder}</p><small>Video coming soon</small></div>}
          <div className="messages-actions"><Button variant="secondary" onClick={back}>Back to Messages 💌</Button></div>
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
      <FullscreenVideo ref={player} onOpen={startVideo} onClose={pauseVideo} pauseRef={youtubePause} />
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
