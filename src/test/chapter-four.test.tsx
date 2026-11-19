import type { YouTubeOptions, YouTubePlayer } from '@/game/YouTubeMessage';
import { chapterFourYouTubeIds } from '@/game/chapterFourVideos';
import { useState, type ReactNode } from 'react';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Game } from '@/game/Game';
import { ChapterFour } from '@/game/ChapterFour';
import { memoryAlbum } from '@/game/memoryAlbum';
import { chapterFour as C } from '@/game/content';
import { createInitialChapterFour, restoreChapterFour, recordVideoEnded, chapterFourUnlocked } from '@/game/chapterFour';
import { createInitialProgress, restoreProgress, restartChapterOne, restartChapterTwo, restartAdventure } from '@/game/useProgress';
import { restoreChapterThree } from '@/game/chapterThree';
import { permutations, symbols, wins } from '@/game/sangeet/engine.mjs';

const click = (name:string) => fireEvent.click(screen.getByRole('button',{name}));
const openParentsVideo = () => {
  while (screen.queryByRole('button', { name: 'Next →' })) click('Next →');
  click('Watch Aai & Baba’s video ❤️');
};
const returnToMessages = () => {
  if(screen.queryByRole('button',{name:'Close'}))click('Close');
  if(!document.querySelector('.message-envelope'))click('Back to Messages 💌');
};
const music = () => ({playing:true,muted:false,volume:.15,unavailable:false,start:vi.fn(),pause:vi.fn(),playCue:vi.fn(),toggleMute:vi.fn(),setVolume:vi.fn()});
function mount(m=music(), initial=createInitialChapterFour()) {
  let latest=initial;
  const Harness=()=>{const [p,setP]=useState(initial);latest=p;return <ChapterFour p={p} update={setP} music={m} controls={null} onVoyage={vi.fn()} Dialog={({children}:{children:ReactNode})=><div>{children}</div>}/>;};
  const view=render(<Harness/>);return {m,progress:()=>latest,rerender:()=>view.rerender(<Harness/>)};
}
beforeEach(()=>{Object.keys(chapterFourYouTubeIds).forEach(id=>chapterFourYouTubeIds[id as keyof typeof chapterFourYouTubeIds]='');vi.spyOn(window,'matchMedia').mockImplementation(q=>({matches:q.includes('reduce'),media:q} as MediaQueryList));});
afterEach(()=>{cleanup();C.sections.forEach(s=>delete s.src);vi.useRealTimers();vi.restoreAllMocks();vi.unstubAllGlobals();vi.unstubAllEnvs();Object.keys(chapterFourYouTubeIds).forEach(id=>chapterFourYouTubeIds[id as keyof typeof chapterFourYouTubeIds]='mvxDH32p0Vw');});
describe('Chapter 4 birthday recordings',()=>{
  it('opens placeholders in any order without earning watched status',()=>{
    const h=mount();
    for(const section of [...C.sections].reverse()){click(section.title);if(section.id==='parents')openParentsVideo();expect(screen.getByText('Video coming soon')).toBeInTheDocument();expect(document.querySelector('video')).toBeNull();click('Back to messages');}
    expect(h.progress().watched).toEqual([]);expect(h.progress().complete).toBe(false);
    expect(h.progress()).toEqual(createInitialChapterFour());
  });
  it.each([true,false])('has no development preview when DEV=%s and cannot reveal an unearned ending',dev=>{
    vi.stubEnv('DEV',dev);const h=mount();
    expect(screen.queryByText('Development preview')).not.toBeInTheDocument();
    expect(screen.queryByRole('button',{name:'Preview final message'})).not.toBeInTheDocument();
    expect(screen.queryByText(C.finalHeading)).not.toBeInTheDocument();
    expect(h.progress()).toEqual(createInitialChapterFour());
  });
  it('offers a chapter-only restart from the final gift only in development',()=>{
    vi.stubEnv('DEV',true);
    const done=restoreChapterFour({watched:['parents','family','friends'],screen:'continuation',complete:true,positions:{parents:17}});
    const h=mount(music(),done);click('↺ Restart Chapter 4');
    expect(h.progress()).toEqual(createInitialChapterFour());
    expect(screen.getByRole('button',{name:C.sections[0]!.title})).toBeInTheDocument();
    vi.stubEnv('DEV',false);h.rerender();expect(screen.queryByRole('button',{name:'↺ Restart Chapter 4'})).not.toBeInTheDocument();
  });
  it('cancels a pending envelope animation when development restart is clicked',()=>{
    vi.stubEnv('DEV',true);vi.mocked(window.matchMedia).mockReturnValue({matches:false} as MediaQueryList);vi.useFakeTimers();
    const h=mount();click(C.sections[0]!.title);click('↺ Restart Chapter 4');act(()=>vi.advanceTimersByTime(600));
    expect(h.progress()).toEqual(createInitialChapterFour());expect(screen.queryByText('Video coming soon')).not.toBeInTheDocument();
  });
  it('stops and destroys a playing YouTube message without restoring its old position after restart',async()=>{
    vi.stubEnv('DEV',true);let options:YouTubeOptions;
    const target={destroy:vi.fn(),playVideo:vi.fn(),pauseVideo:vi.fn(),unMute:vi.fn(),seekTo:vi.fn(),cueVideoById:vi.fn(),loadVideoById:vi.fn(),getCurrentTime:()=>17,getIframe:()=>document.createElement('iframe')};
    vi.stubGlobal('YT',{Player:class{constructor(_el:HTMLElement,o:YouTubeOptions){options=o;return target;}}});
    chapterFourYouTubeIds.parents='mvxDH32p0Vw';const h=mount();click(C.sections[0]!.title);openParentsVideo();
    await waitFor(()=>expect(options).toBeDefined());act(()=>options.events.onReady({target}));act(()=>options.events.onStateChange({data:1}));
    fireEvent.click(document.querySelector('.messages-dev-restart')!);expect(target.pauseVideo).toHaveBeenCalledOnce();expect(target.destroy).toHaveBeenCalledOnce();expect(h.progress()).toEqual(createInitialChapterFour());
  });
  it('uses YouTube events for independent completion, user Play fallback, and no navigation on end',async()=>{
    const players:{options:YouTubeOptions;target:YouTubePlayer}[]=[];
    vi.stubGlobal('YT',{Player:class{constructor(el:HTMLElement,options:YouTubeOptions){const iframe=document.createElement('iframe');el.replaceWith(iframe);const target={destroy:vi.fn(()=>iframe.remove()),playVideo:vi.fn(),pauseVideo:vi.fn(),unMute:vi.fn(),seekTo:vi.fn(),cueVideoById:vi.fn(),loadVideoById:vi.fn(),getCurrentTime:()=>17,getIframe:()=>iframe};players.push({options,target});return target;}}});
    Object.keys(chapterFourYouTubeIds).forEach(id=>chapterFourYouTubeIds[id as keyof typeof chapterFourYouTubeIds]='mvxDH32p0Vw');
    const h=mount();let count=0;
    for(const section of C.sections){
      click(section.title);if(section.id==='parents')openParentsVideo();
      count++;await waitFor(()=>expect(players).toHaveLength(count));const player=players.at(-1)!;
      act(()=>player.options.events.onReady({target:player.target}));
      expect(player.target.loadVideoById).toHaveBeenCalledWith({videoId:'mvxDH32p0Vw',startSeconds:0});
      act(()=>player.options.events.onStateChange({data:0}));expect(h.progress().watched).not.toContain(section.id);
      act(()=>player.options.events.onAutoplayBlocked());click('Play video');expect(player.target.playVideo).toHaveBeenCalledOnce();
      act(()=>player.options.events.onStateChange({data:1}));expect(h.m.pause).toHaveBeenCalled();
      act(()=>player.options.events.onStateChange({data:2}));expect(h.m.start).not.toHaveBeenCalled();
      act(()=>player.options.events.onStateChange({data:1}));act(()=>player.options.events.onStateChange({data:0}));
      expect(h.progress().watched).toContain(section.id);expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(h.progress().screen).toBe(section.id);returnToMessages();expect(player.target.destroy).toHaveBeenCalledOnce();
      act(()=>player.options.events.onStateChange({data:0}));
      h.m.start.mockClear();
    }
    expect(h.progress().watched).toEqual(['parents','family','friends']);expect(h.progress().complete).toBe(true);
    click('Goomba ka message 💙');expect(screen.getByText(C.finalHeading)).toBeInTheDocument();
    expect(restoreChapterFour(h.progress())).toEqual(h.progress());
  });
  it('records only ended videos, deduplicates replays, and pauses/restores the shared music',()=>{
    C.sections.forEach(s=>s.src='/test-message.mp4');const h=mount();
    for(const section of C.sections){
      click(section.title);if(section.id==='parents')openParentsVideo();const video=document.querySelector('video')!;
      fireEvent.play(video);expect(h.m.pause).toHaveBeenCalled();expect(h.progress().watched).not.toContain(section.id);
      video.currentTime=12;fireEvent.timeUpdate(video);expect(h.progress().positions[section.id]).toBe(12);
      fireEvent.pause(video);expect(h.m.start).not.toHaveBeenCalled();expect(h.progress().watched).not.toContain(section.id);
      fireEvent.ended(video);
      expect(screen.queryByText(C.finalHeading)).not.toBeInTheDocument();returnToMessages();h.m.start.mockClear();
    }
    expect(h.progress().watched).toEqual(['parents','family','friends']);expect(h.progress().complete).toBe(true);click('Goomba ka message 💙');expect(screen.getByText(C.finalHeading)).toBeInTheDocument();
    const restored=restoreChapterFour(h.progress());expect(restored).toEqual(h.progress());
    expect(recordVideoEnded(restored,'parents').watched).toEqual(restored.watched);
    click(C.continue);expect(h.progress().screen).toBe('continuation');
    expect(screen.getByRole('heading',{name:C.gift.heading})).toBeInTheDocument();
    expect(screen.getByText(C.gift.message)).toBeInTheDocument();expect(screen.getByText(C.gift.closing)).toBeInTheDocument();
    expect(screen.queryByRole('button',{name:'Apna map dekhein 💙'})).not.toBeInTheDocument();
    expect(restoreChapterFour(h.progress()).screen).toBe('continuation');
    const earned=[...h.progress().watched];click('Back to messages');expect(h.progress().watched).toEqual(earned);expect(h.progress().complete).toBe(true);
  });
  it('does not restore music that was paused or muted, and media errors do not award completion',()=>{
    C.sections[0]!.src='/missing.mp4';const m=music();m.playing=false;m.muted=true;const h=mount(m);click(C.sections[0]!.title);openParentsVideo();
    fireEvent.play(document.querySelector('video')!);fireEvent.error(document.querySelector('video')!);
    expect(screen.getByRole('alert')).toHaveTextContent('Video could not load.');expect(m.start).not.toHaveBeenCalled();expect(h.progress().watched).toEqual([]);
  });
  it('restores video position without autoplay and releases music on leaving playback',()=>{
    C.sections[0]!.src='/parents.mp4';const initial=createInitialChapterFour();initial.screen='parents';initial.positions.parents=23;
    const h=mount(music(),initial);expect(document.querySelector('video')).toBeNull();click('Watch video');const v=document.querySelector('video')!;Object.defineProperty(v,'duration',{value:60});fireEvent.loadedMetadata(v);
    expect(v.currentTime).toBe(23);expect(v.autoplay).toBe(true);fireEvent.play(v);cleanup();expect(h.m.start).toHaveBeenCalledOnce();
  });
  it('enters from Voyage after Chapter 3, resumes an envelope after refresh, and preserves earlier chapters',()=>{
    const p=createInitialProgress();Object.assign(p,{started:true,prologueComplete:true,viewedScreen:'room',solved:true,phraseAccepted:true,teaseAnswer:0,chapterComplete:true});
    Object.assign(p.chapterTwo,{solved:true,complete:true});
    p.chapterThree=restoreChapterThree({doorOpen:true,slots:permutations(symbols.map(s=>s.id)).find(wins),lamps:{history:[0,2,3,5]},complete:true,stage:'complete'});
    localStorage.setItem('pumba-progress-v1',JSON.stringify(p));render(<Game/>);
    fireEvent.click(screen.getByRole('button',{name:'Voyage'}));expect(screen.getAllByRole('listitem')).toHaveLength(4);expect(screen.queryByText(/Ek surprise abhi baaki hai/)).not.toBeInTheDocument();click(C.title);click(C.sections[1]!.title);
    expect(screen.getByText('Video coming soon')).toBeInTheDocument();cleanup();render(<Game/>);
    expect(screen.getByRole('heading',{name:C.sections[1]!.title})).toBeInTheDocument();
    const saved=JSON.parse(localStorage.getItem('pumba-progress-v1')!);expect(saved.activeChapter).toBe(4);expect(saved.chapterFour.watched).toEqual([]);expect(saved.chapterThree).toEqual(p.chapterThree);
    click('↺ Restart Chapter 4');const reset=JSON.parse(localStorage.getItem('pumba-progress-v1')!);expect(reset.chapterFour).toEqual(createInitialChapterFour());expect(reset.chapterThree).toEqual(p.chapterThree);expect(reset.chapterTwo).toEqual(saved.chapterTwo);expect(reset.activeChapter).toBe(4);
    click('🗺️ Voyage');click('Chapter 1 mein wapas');expect(document.querySelector('.room-scene')).not.toBeNull();
  });
  it('migrates old saves, protects earned earlier progress, and independently validates viewing fields',()=>{
    const old=createInitialProgress();old.chapterThree=restoreChapterThree({doorOpen:true,slots:permutations(symbols.map(s=>s.id)).find(wins),lamps:{history:[0,2,3,5]},complete:true,stage:'complete'});
    expect(chapterFourUnlocked(old)).toBe(true);
    const {chapterFour:_,...legacy}=old;expect(restoreProgress(legacy).chapterFour).toEqual(createInitialChapterFour());
    const p={...old,activeChapter:4 as const,chapterFour:restoreChapterFour({screen:'family',watched:['parents','parents','invented'],positions:{parents:25,family:-1},complete:true})};
    expect(p.chapterFour.complete).toBe(false);expect(p.chapterFour.watched).toEqual(['parents']);expect(restoreProgress(p).activeChapter).toBe(4);
    expect(restoreProgress(p).chapterThree).toEqual(old.chapterThree);expect(restartChapterOne(p).chapterFour).toEqual(p.chapterFour);expect(restartChapterTwo(p).chapterFour).toEqual(p.chapterFour);expect(restartAdventure(p).chapterFour).toEqual(createInitialChapterFour());
    expect(recordVideoEnded(createInitialChapterFour(),'parents')).toEqual(createInitialChapterFour());
    expect(restoreChapterFour({screen:'final',watched:[],complete:true}).screen).toBe('envelopes');
  });
});

describe('Chapter 4 local memory journey',()=>{
  it('opens the gallery, enlarges a photo, saves position and returns from the parents video',async()=>{
    C.sections[0]!.src='/parents.mp4';
    const h=mount();click(C.sections[0]!.title);
    expect(h.progress().screen).toBe('album');expect(h.progress().watched).toEqual([]);
    expect(document.querySelectorAll('figure[data-memory-id]')).toHaveLength(62);
    expect(document.querySelector('video,iframe')).toBeNull();
    click(`Enlarge ${memoryAlbum.photos[1]!.title}`);expect(h.progress().albumIndex).toBe(1);
    expect(screen.getByRole('dialog')).toBeInTheDocument();click('Close');
    const gallery=screen.getByRole('region',{name:'Family photographs'});
    fireEvent.scroll(gallery,{target:{scrollTop:800}});
    await waitFor(()=>expect(h.progress().albumScroll).toBe(800));
    expect(restoreChapterFour(h.progress()).albumScroll).toBe(800);
    openParentsVideo();expect(h.progress().screen).toBe('parents');expect(h.progress().watched).toEqual([]);
    click('Close');expect(h.progress().screen).toBe('envelopes');click(C.sections[0]!.title);expect(screen.getByRole('region',{name:'Family photographs'})).toBeInTheDocument();
    expect(h.progress().albumScroll).toBe(800);expect(h.progress().albumIndex).toBe(1);
  });
  it('clears gallery scroll on chapter restart without re-saving the departing position',async()=>{
    vi.stubEnv('DEV',true);
    const h=mount(music(),{...createInitialChapterFour(),screen:'album',albumScroll:900});
    fireEvent.scroll(screen.getByRole('region',{name:'Family photographs'}),{target:{scrollTop:1200}});
    click('↺ Restart Chapter 4');
    expect(h.progress()).toEqual(createInitialChapterFour());
    expect(document.querySelector('.memory-gallery')).toBeNull();
  });
  it('keeps the optional M22 clip separate from watched birthday messages',async()=>{
    let options:YouTubeOptions;
    const target={destroy:vi.fn(),playVideo:vi.fn(),pauseVideo:vi.fn(),unMute:vi.fn(),seekTo:vi.fn(),cueVideoById:vi.fn(),loadVideoById:vi.fn(),getCurrentTime:()=>0,getIframe:()=>document.createElement('iframe')};
    vi.stubGlobal('YT',{Player:class{constructor(_el:HTMLElement,o:YouTubeOptions){options=o;return target;}}});
    const h=mount();click(C.sections[0]!.title);
    click('Watch childhood video: A family visit');await waitFor(()=>expect(options).toBeDefined());
    expect(options!.videoId).toBe('RyV7dOD0bqw');
    act(()=>options.events.onReady({target}));act(()=>options.events.onStateChange({data:1}));act(()=>options.events.onStateChange({data:0}));
    expect(h.progress().watched).toEqual([]);expect(h.progress().complete).toBe(false);expect(h.progress().screen).toBe('album');
    click('Close');expect(document.querySelector(`[data-memory-id="${memoryAlbum.photos[20]!.id}"]`)).toHaveAttribute('data-memory-id',memoryAlbum.photos[20]!.id);
  });
  it.each(['loading', 'playing', 'paused', 'ended', 'replayed', 'blocked', 'error'] as const)('keeps the childhood popup minimal while %s and closes without losing gallery progress', async state => {
    let options: YouTubeOptions;
    const target = { destroy: vi.fn(), playVideo: vi.fn(), pauseVideo: vi.fn(), unMute: vi.fn(), seekTo: vi.fn(), cueVideoById: vi.fn(), loadVideoById: vi.fn(), getCurrentTime: () => 7, getIframe: () => document.createElement('iframe') };
    vi.stubGlobal('YT', { Player: class { constructor(_el: HTMLElement, o: YouTubeOptions) { options = o; return target; } } });
    const h = mount(music(), { ...createInitialChapterFour(), screen: 'album', albumIndex: 20, watched: ['family'] });
    const gallery=screen.getByRole('region',{name:'Family photographs'});
    fireEvent.scroll(gallery,{target:{scrollTop:900}});
    click('Watch childhood video: A family visit');await waitFor(() => expect(options).toBeDefined());
    expect(options!.videoId).toBe('RyV7dOD0bqw');expect(options!.playerVars.autoplay).toBe(0);
    if(state!=='loading') {
      act(() => options.events.onReady({ target }));
      expect(target.unMute).toHaveBeenCalledOnce();expect(target.loadVideoById).toHaveBeenCalledWith({videoId:'RyV7dOD0bqw',startSeconds:0});
      if(state==='blocked') act(()=>options.events.onAutoplayBlocked());
      else if(state==='error') act(()=>options.events.onError());
      else {
        act(() => options.events.onStateChange({ data: 1 }));
        if(state==='paused')act(()=>options.events.onStateChange({data:2}));
        if(state==='ended'||state==='replayed')act(()=>options.events.onStateChange({data:0}));
        if(state==='replayed'){act(()=>{target.seekTo(0,true);target.playVideo();options.events.onStateChange({data:1});});}
      }
    }
    const dialog=screen.getByRole('dialog',{name:'A family visit'});
    expect(within(dialog).queryByRole('button',{name:'↻ Replay video'})).not.toBeInTheDocument();
    expect(within(dialog).getByRole('button',{name:'Close'})).toBeEnabled();
    expect(dialog.querySelector('.message-youtube')).not.toBeNull();
    expect(dialog.querySelector('nav')).toBeNull();
    expect(document.querySelectorAll('figure[data-memory-id]')).toHaveLength(62);
    expect(document.querySelector('.memory-gallery')).toBe(gallery);
    click('Close');expect(target.pauseVideo).toHaveBeenCalled();expect(target.destroy).toHaveBeenCalledOnce();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();expect(gallery.scrollTop).toBe(900);
    expect(h.progress()).toMatchObject({screen:'album',albumIndex:20,albumScroll:900,watched:['family'],complete:false});
    act(()=>options.events.onStateChange({data:0}));expect(h.progress().watched).toEqual(['family']);
    expect(document.querySelector('.message-youtube')).toBeNull();
  });
  it('preserves legacy watched videos and clamps invalid album positions',()=>{
    expect(restoreChapterFour({screen:'parents',watched:['parents'],positions:{parents:23}})).toMatchObject({screen:'parents',albumIndex:0,watched:['parents'],positions:{parents:23}});
    expect(restoreChapterFour({screen:'album',albumIndex:999})).toMatchObject({screen:'album',albumIndex:61,complete:false});
    expect(restoreChapterFour({screen:'album',albumIndex:-5}).albumIndex).toBe(0);
  });
});

it('migrates the retired note position to photo 62 without changing earned video progress',()=>{
  const restored=restoreChapterFour({screen:'album',albumIndex:62,watched:['family'],positions:{family:14}});
  expect(restored.albumIndex).toBe(61);expect(restored.watched).toEqual(['family']);expect(restored.positions.family).toBe(14);expect(restored.complete).toBe(false);
  mount(music(),restored);
  expect(document.querySelector(`[data-memory-id="${memoryAlbum.photos[61]!.id}"]`)).not.toBeNull();
  expect(screen.queryByRole('button',{name:'Next →'})).not.toBeInTheDocument();
});

it('records the parents video ending without leaving the screen, then offers the final message from Messages',()=>{
  C.sections[0]!.src='/parents.mp4';
  const h=mount(music(),restoreChapterFour({screen:'album',albumIndex:61,watched:['family','friends']}));
  expect(document.querySelector(`[data-memory-id="${memoryAlbum.photos[61]!.id}"]`)).not.toBeNull();
  openParentsVideo();
  expect(h.progress().screen).toBe('parents');expect(h.progress().complete).toBe(false);
  const video=document.querySelector('video')!;fireEvent.play(video);
  expect(h.progress().watched).not.toContain('parents');
  fireEvent.ended(video);
  expect(h.progress().watched).toEqual(['family','friends','parents']);expect(h.progress().screen).toBe('parents');
  expect(h.progress().complete).toBe(true);expect(restoreChapterFour(h.progress()).screen).toBe('parents');expect(screen.queryByText('Watched ✓')).not.toBeInTheDocument();
  expect(screen.queryByRole('button',{name:'↻ Replay video'})).not.toBeInTheDocument();
  click('Close');expect(h.progress().screen).toBe('envelopes');
  expect(screen.getByRole('button',{name:'Goomba ka message 💙'})).toBeInTheDocument();
  click('Goomba ka message 💙');expect(screen.getByText(C.finalHeading)).toBeInTheDocument();
});
