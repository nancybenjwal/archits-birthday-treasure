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
import './chapterFourAfterglow.css';

type Props = {
  p: ChapterFourProgress;
  update: (f: (p: ChapterFourProgress) => ChapterFourProgress) => void;
  music: ReturnType<typeof useBackgroundMusic>;
  controls: ReactNode;
  Dialog: ComponentType<{ children: ReactNode; onClose: () => void; stage: string }>;
  onVoyage: () => void;
  onRequestMessages?: (() => void) | undefined;
};
export function ChapterFour({ p, update, music, controls, Dialog, onVoyage, onRequestMessages }: Props) {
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
  const back = () => { stopVideo(); if (onRequestMessages) onRequestMessages(); else update(x => ({ ...x, screen: 'envelopes' })); };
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
    <div className={`messages-chapter${screen !== 'envelopes' ? ' messages-chapter--afterglow' : ''}`}>
      <header className="messages-header">
        <div><p>Chapter 4</p><h1 className="font-display text-gold">{C.title}</h1></div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => { stopVideo(); onVoyage(); }}>🗺️ Voyage</Button>
          <Button variant="secondary" onClick={() => setSound(true)}>🔊 Sound</Button>
        </div>
      </header>
      <section className={`messages-salon${screen === 'parents' ? ' messages-salon--parents' : screen === 'album' ? ' messages-salon--album' : screen === 'envelopes' ? ' messages-salon--letters' : screen === 'continuation' ? ' messages-salon--gift' : showFinal ? ' messages-salon--final' : section && section.id !== 'parents' ? ' messages-salon--recording' : ''}`}>
        <span className="messages-corner messages-corner--tl" aria-hidden="true">❀</span>
        <span className="messages-corner messages-corner--tr" aria-hidden="true">❀</span>
        <span className="messages-corner messages-corner--bl" aria-hidden="true">✿</span>
        <span className="messages-corner messages-corner--br" aria-hidden="true">✿</span>
        <span className="messages-sparkle" aria-hidden="true">✦ · ✧ · ✦</span>
        <div className="messages-flourish" aria-hidden="true">❀ ── ♡ ── ❀</div>
        {screen !== 'envelopes' && screen !== 'parents' && <BackArrow label="Back to messages" onClick={back} />}
        {screen === 'continuation' && <div className="gift-scene" aria-hidden="true">
          <FinaleVignette />
          <span className="gift-scene-flowers gift-scene-flowers--left"><KeepsakeBouquet /></span>
          <span className="gift-scene-flowers gift-scene-flowers--right"><KeepsakeBouquet /></span>
        </div>}
        {screen !== 'parents' && <h2 ref={heading} tabIndex={-1} className="font-display">
          {showFinal ? C.finalHeading : screen === 'album' ? memoryAlbumCopy.title : screen === 'continuation' ? C.gift.heading : section?.title ?? keepTogether(C.heading)}
        </h2>}
        {screen === 'envelopes' && <div className="messages-stage letters-composition" key="envelopes">
          <div className="letters-note">
            <span className="letters-sprig letters-sprig--l" aria-hidden="true"><Sprig /></span>
            <span className="letters-sprig letters-sprig--r" aria-hidden="true"><Sprig /></span>
            <span className="letters-bouquet" aria-hidden="true"><KeepsakeBouquet /></span>
            {C.opening.map(line => <p key={line} className="messages-intro">{line}</p>)}
            <span className="letters-sign" aria-hidden="true">— with love, Goomba</span>
          </div>
          <div className={`messages-envelopes${opening ? ' is-choosing' : ''}`}>
            {C.sections.map(s => <button key={s.id} className={`message-envelope message-envelope--${s.id}${opening === s.id ? ' is-opening' : ''}`} onClick={() => openSection(s.id)}>
              <span className="envelope-art" aria-hidden="true"><i className="envelope-letter" /><i className="envelope-flap" /><Seal icon={s.icon} /><span className="envelope-petal" /><span className="envelope-botanical"><Sprig /></span></span>
              <span className="envelope-title">{s.title}</span>
              {p.watched.includes(s.id) && <small>Watched ✓</small>}
            </button>)}
            <div className="letters-ribbon" aria-hidden="true">
              <svg viewBox="0 0 580 460" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="keepsake-ribbon-satin" x1="0" y1="0" x2=".45" y2="1">
                    <stop stopColor="#bd929b" /><stop offset=".4" stopColor="#d4b0ae" /><stop offset=".7" stopColor="#c49da2" /><stop offset="1" stopColor="#b88e98" />
                  </linearGradient>
                  <path id="keepsake-ribbon-flow" d="M-82 75C-16 44 40 44 98 60C164 78 227 91 284 96C231 118 172 130 144 165C121 194 121 234 143 268C160 293 183 282 199 260C221 230 246 225 271 230C303 233 317 245 342 261C365 276 392 294 422 306L418 316C387 305 359 287 336 270C312 254 300 243 270 240C245 234 225 242 208 267C188 292 158 306 136 274C111 239 112 194 136 160C166 123 226 109 282 88C225 83 166 70 101 52C42 34-20 36-86 67Z" />
                </defs>
                <use href="#keepsake-ribbon-flow" fill="#001c2c" opacity=".24" transform="translate(0 2)" />
                <use href="#keepsake-ribbon-flow" fill="url(#keepsake-ribbon-satin)" />
                <path d="M-80 71C-14 40 40 42 100 56C165 74 227 87 279 94C229 115 172 131 144 167C123 194 124 233 144 264M207 253C229 228 249 229 269 233C300 237 316 248 339 264" fill="none" stroke="#f2d7ca" strokeOpacity=".35" strokeWidth="1.4" />
                <path d="M137 176Q141 178 144 180M222 239Q225 244 227 246M316 247Q315 251 316 255" fill="none" stroke="#896571" strokeOpacity=".23" strokeWidth="1" />
              </svg>
            </div>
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
          <div className={`recording-keepsake recording-keepsake--${section.id}`} aria-hidden="true"><i /><Seal icon={section.icon} /></div>
          {(youtubeId || section.src) ? <div className="messages-actions">
            <Button onClick={() => watchSection(section.id)}>Watch video</Button>
          </div> : <div className="message-placeholder"><span aria-hidden="true">♡</span><p>{C.placeholder}</p><small>Video coming soon</small></div>}
          <div className="messages-actions"><Button variant="secondary" onClick={back}>Back to Messages 💌</Button></div>
          {p.watched.includes(section.id) && <p className="messages-watched">Watched ✓</p>}
        </div>}
        {showFinal && <div className="messages-love-letter">
          <span className="farewell-bouquet" aria-hidden="true"><KeepsakeBouquet /></span>
          <span className="farewell-sprig" aria-hidden="true"><Sprig /></span>
          <span className="farewell-ribbon" aria-hidden="true" />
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
  return <svg viewBox="0 0 100 100" width="86" height="86" fill="none">
    <path d="M9 89C8 35 15 12 89 9M12 56Q22 40 39 34M52 13Q61 24 76 25" stroke="#ba995f" strokeWidth="1.2" />
    <g fill="#d1b579" opacity=".8">
      <ellipse cx="12" cy="69" rx="8" ry="3" transform="rotate(-62 12 69)" />
      <ellipse cx="25" cy="42" rx="8" ry="3" transform="rotate(-32 25 42)" />
      <ellipse cx="62" cy="12" rx="8" ry="3" transform="rotate(10 62 12)" />
      <ellipse cx="70" cy="24" rx="7" ry="3" transform="rotate(22 70 24)" />
    </g>
    <g stroke="#b9797f" strokeWidth=".65">
      <path d="M22 11C13 8 9 16 13 22C7 30 16 37 23 33C30 39 39 30 34 23C40 16 32 8 26 12Z" fill="#e7b1b1" />
      <path d="M21 17C16 16 14 22 18 25C17 31 25 33 28 28C34 26 29 19 25 21C25 16 21 15 21 17Z" fill="#f3cebf" />
      <path d="M20 24Q23 18 27 24Q28 29 23 28Q20 28 22 24" stroke="#bd7c7d" />
    </g>
    <circle cx="42" cy="13" r="3.3" fill="#edc5bd" /><circle cx="42" cy="13" r="1" fill="#b89454" />
  </svg>;
}
function KeepsakeBouquet() {
  return <svg viewBox="0 0 240 190" width="220" height="174" fill="none">
    <g stroke="#c5a36c" strokeWidth="1.3" strokeLinecap="round">
      <path d="M101 157C42 145 27 90 30 18M102 158C71 127 85 90 132 69M97 156C135 152 172 168 221 174M71 142C40 130 19 123 5 101" />
      <path d="M28 47L14 33M30 65L46 49M38 94L17 79M99 98L99 79M163 162L180 147M186 168L203 158" />
    </g>
    <g fill="#ceb47f" stroke="#a88a58" strokeWidth=".45">
      <ellipse cx="26" cy="34" rx="13" ry="4.5" transform="rotate(-82 26 34)" />
      <ellipse cx="14" cy="33" rx="11" ry="4" transform="rotate(46 14 33)" />
      <ellipse cx="44" cy="50" rx="13" ry="4.5" transform="rotate(-44 44 50)" />
      <ellipse cx="28" cy="72" rx="14" ry="4.5" transform="rotate(-79 28 72)" />
      <ellipse cx="17" cy="79" rx="12" ry="4" transform="rotate(30 17 79)" />
      <ellipse cx="100" cy="82" rx="11" ry="4" transform="rotate(-89 100 82)" />
      <ellipse cx="125" cy="75" rx="12" ry="4" transform="rotate(-32 125 75)" />
      <ellipse cx="178" cy="150" rx="13" ry="4" transform="rotate(-34 178 150)" />
      <ellipse cx="194" cy="172" rx="13" ry="4" transform="rotate(13 194 172)" />
      <ellipse cx="210" cy="160" rx="12" ry="4" transform="rotate(-22 210 160)" />
    </g>
    <g fill="#8aafa1" opacity=".9">
      <path d="M58 129Q36 103 47 96Q65 103 58 129ZM107 146Q113 119 127 126Q129 141 107 146ZM91 158Q67 171 62 158Q73 146 91 158Z" />
    </g>
    {([[65,131,1.12],[112,145,.96],[145,111,.76]] as const).map(([x,y,scale]) => <g key={x} transform={`translate(${x} ${y}) scale(${scale})`} stroke="#ba8284" strokeWidth=".7">
      <path d="M-3-23C-18-30-30-10-23 1C-31 14-15 30-2 24C10 32 28 15 22 3C31-10 13-29-3-23Z" fill="#dca7a5" />
      <path d="M-13-14C-4-25 13-20 16-10C28-1 17 16 8 15C0 27-19 15-16 6C-25-4-19-14-13-14Z" fill="#edc7ba" />
      <path d="M-6-10C2-18 14-7 9 0C17 8 1 19-5 10C-18 9-15-7-6-10Z" fill="#f5dac5" />
      <path d="M-7 3C-11-5 2-11 7-4C13 4 0 11-3 5C-6 1 1-3 3 1" fill="none" stroke="#b47b7e" />
      <path d="M-17-5Q-19 7-12 12M5-17Q14-14 14-9" stroke="#fff0d7" strokeWidth="1.1" opacity=".8" />
    </g>)}
    <path d="M130 69Q127 54 137 55Q146 64 135 72" fill="#e4b4ad" stroke="#ba8284" strokeWidth=".7" />
  </svg>;
}
function FinaleVignette() {
  return <svg className="gift-scene-illustration" viewBox="0 0 1120 570" preserveAspectRatio="none" fill="none">
    <defs>
      <linearGradient id="finale-wax" x1="0" y1="0" x2="1" y2="0">
        <stop stopColor="#b9a184" /><stop offset=".32" stopColor="#fff0d3" /><stop offset=".7" stopColor="#e4cba6" /><stop offset="1" stopColor="#b79c79" />
      </linearGradient>
      <linearGradient id="finale-brass" x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="#e3c18b" /><stop offset=".45" stopColor="#977b50" /><stop offset="1" stopColor="#c5a577" />
      </linearGradient>
      <linearGradient id="finale-flame" x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="#fff3da" /><stop offset=".6" stopColor="#f4ca7a" /><stop offset="1" stopColor="#b78148" />
      </linearGradient>
    </defs>
    <g stroke="#c5a575" strokeWidth="1">
      <path d="M88 455V229C88 98 262 34 560 34S1032 98 1032 229V455" opacity=".48" />
      <path d="M99 422V234C99 111 273 46 560 46S1021 111 1021 234V422" opacity=".15" />
      <path d="M235 524Q560 576 885 524" opacity=".4" />
      <path d="M520 34Q542 16 560 25Q578 16 600 34M560 25V41" opacity=".8" />
    </g>
    <g fill="#c7ac7a" opacity=".8">
      <ellipse cx="535" cy="24" rx="8" ry="3" transform="rotate(28 535 24)" />
      <ellipse cx="585" cy="24" rx="8" ry="3" transform="rotate(-28 585 24)" />
      <path d="M560 13L564 20L560 27L556 20Z" />
    </g>
    {[0, 1].map(side => <g key={side} transform={side ? 'translate(1120 0) scale(-1 1)' : undefined}><g className="gift-scene-candlelight">
      <ellipse cx="164" cy="536" rx="83" ry="10" fill="#001421" opacity=".6" />
      <path d="M119 530Q164 517 209 530L220 539Q164 549 108 539Z" fill="url(#finale-brass)" />
      <path d="M159 505H169L174 535H154Z" fill="url(#finale-brass)" />
      <path d="M84 503Q164 512 244 503L237 515Q164 531 91 515Z" fill="url(#finale-brass)" />
      <ellipse cx="164" cy="503" rx="80" ry="8" fill="#d1b27e" />
      {([[121,145],[163,190],[205,113]] as const).map(([x,height]) => <g key={x}>
        <rect x={x - 8} y={501 - height} width="16" height={height} rx="3" fill="url(#finale-wax)" />
        <ellipse cx={x} cy={502 - height} rx="7" ry="2.3" fill="#f2ddba" />
        <path d={`M${x - 4} ${507 - height}v17q3 5 5 0v-12`} stroke="#fff1da" strokeWidth="2" opacity=".65" />
        <path d={`M${x} ${501 - height}v-8`} stroke="#9c7950" strokeWidth="1.3" />
        <path d={`M${x} ${492 - height}C${x - 10} ${485 - height} ${x - 5} ${472 - height} ${x + 2} ${465 - height}C${x + 11} ${479 - height} ${x + 10} ${487 - height} ${x} ${492 - height}Z`} fill="url(#finale-flame)" />
        <path d={`M${x} ${488 - height}Q${x - 2} ${481 - height} ${x + 2} ${476 - height}`} stroke="#fff8df" strokeWidth="2" opacity=".8" />
      </g>)}
      <path d="M96 500Q72 457 89 426M229 500Q252 473 243 451" stroke="#b9a174" strokeWidth="1.2" />
      <g fill="#c3a574" opacity=".8">
        <ellipse cx="80" cy="455" rx="11" ry="4" transform="rotate(65 80 455)" />
        <ellipse cx="88" cy="438" rx="11" ry="4" transform="rotate(-50 88 438)" />
        <ellipse cx="246" cy="471" rx="10" ry="3.5" transform="rotate(-65 246 471)" />
      </g>
    </g></g>)}
  </svg>;
}
function Seal({ icon }: { icon: string }) {
  return <span className="wax-seal"><svg viewBox="0 0 64 64" width="56" height="56"><path d="M32 3c5 0 7 4 11 5s9-1 11 3-1 8 1 12 6 6 5 11-5 6-6 10 1 9-3 11-8 0-11 2-6 6-10 6-7-4-11-5-9 1-11-3 1-8-1-12-6-6-5-11 5-6 6-10-1-9 3-11 8 0 11-2 6-6 10-6z" fill="currentColor" /><circle cx="32" cy="32" r="18" fill="none" stroke="#ffffff55" strokeWidth="1.5" /></svg><b>{icon}</b></span>;
}
