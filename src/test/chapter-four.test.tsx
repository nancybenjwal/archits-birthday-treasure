import type { YouTubeOptions, YouTubePlayer } from '@/game/YouTubeMessage';
import { chapterFourYouTubeIds } from '@/game/chapterFourVideos';
import { useState, type ReactNode } from 'react';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Game } from '@/game/Game';
import { ChapterFour } from '@/game/ChapterFour';
import { chapterFour as C } from '@/game/content';
import { createInitialChapterFour, restoreChapterFour, recordVideoEnded, chapterFourUnlocked } from '@/game/chapterFour';
import { createInitialProgress, restoreProgress, restartChapterOne, restartChapterTwo, restartAdventure } from '@/game/useProgress';
import { restoreChapterThree } from '@/game/chapterThree';
import { permutations, symbols, wins } from '@/game/sangeet/engine.mjs';

const click = (name:string) => fireEvent.click(screen.getByRole('button',{name}));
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
    for(const section of [...C.sections].reverse()){click(section.title);expect(screen.getByText('Video coming soon')).toBeInTheDocument();expect(document.querySelector('video')).toBeNull();click('Back to messages');}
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
    chapterFourYouTubeIds.parents='mvxDH32p0Vw';const h=mount();click(C.sections[0]!.title);
    await waitFor(()=>expect(options).toBeDefined());act(()=>options.events.onReady({target}));act(()=>options.events.onStateChange({data:1}));
    click('↺ Restart Chapter 4');expect(target.pauseVideo).toHaveBeenCalledOnce();expect(target.destroy).toHaveBeenCalledOnce();expect(h.progress()).toEqual(createInitialChapterFour());
  });
  it('uses YouTube API events for independent watched progress, retry, replay, and music',async()=>{
    const players: { options:YouTubeOptions; target:YouTubePlayer }[]=[];
    vi.stubGlobal('YT',{Player:class {
      constructor(element:HTMLElement,options:YouTubeOptions){const iframe=document.createElement('iframe');element.replaceWith(iframe);const target={destroy:vi.fn(()=>iframe.remove()),playVideo:vi.fn(),pauseVideo:vi.fn(),unMute:vi.fn(),seekTo:vi.fn(),cueVideoById:vi.fn(),loadVideoById:vi.fn(),getCurrentTime:()=>17,getIframe:()=>iframe};players.push({options,target});return target;}
    }});
    Object.keys(chapterFourYouTubeIds).forEach(id=>chapterFourYouTubeIds[id as keyof typeof chapterFourYouTubeIds]='mvxDH32p0Vw');
    const h=mount();let count=0;
    for(const section of C.sections){
      click(section.title);count++;await waitFor(()=>expect(players).toHaveLength(count));
      let player=players.at(-1)!;
      act(()=>player.options.events.onReady({target:player.target}));
      expect(player.options.videoId).toBe('mvxDH32p0Vw');expect(player.options.playerVars.autoplay).toBe(0);expect(player.target.loadVideoById).toHaveBeenCalledWith({videoId:'mvxDH32p0Vw',startSeconds:0});expect(player.target.cueVideoById).not.toHaveBeenCalled();expect(player.target.playVideo).not.toHaveBeenCalled();expect(player.target.unMute).toHaveBeenCalledOnce();expect(player.target.getIframe().getAttribute('allow')).toContain('autoplay');
      act(()=>player.options.events.onAutoplayBlocked());expect(screen.getByRole('button',{name:'Play birthday message ❤️'})).toBeInTheDocument();expect(h.progress().watched).not.toContain(section.id);
      if(section.id==='parents')vi.useFakeTimers();
      click('Play birthday message ❤️');expect(player.target.playVideo).toHaveBeenCalledOnce();
      if(section.id==='parents'){
        // Buffering then CUED must not cancel the stalled-start fallback or
        // silently retry playback. This reproduces the previously missing CTA.
        act(()=>player.options.events.onStateChange({data:3}));
        act(()=>player.options.events.onStateChange({data:5}));
        act(()=>vi.advanceTimersByTime(4100));
        expect(screen.getByRole('button',{name:'Play birthday message ❤️'})).toBeInTheDocument();
        expect(player.target.playVideo).toHaveBeenCalledOnce();
        click('Play birthday message ❤️');vi.useRealTimers();
      }
      act(()=>player.options.events.onStateChange({data:5}));expect(h.progress().watched).not.toContain(section.id);
      // Ignore stray ENDED events before playback ever starts.
      act(()=>player.options.events.onStateChange({data:0}));expect(h.progress().watched).not.toContain(section.id);
      act(()=>player.options.events.onStateChange({data:1}));expect(h.m.pause).toHaveBeenCalled();
      if(section.id==='parents'){
        click('🗺️ Voyage');expect(player.target.pauseVideo).toHaveBeenCalledOnce();expect(h.progress().watched).toEqual([]);
        act(()=>player.options.events.onStateChange({data:1}));
        act(()=>player.options.events.onError());expect(h.m.start).toHaveBeenCalled();expect(h.progress().watched).toEqual([]);
        click('Retry video');count++;await waitFor(()=>expect(players).toHaveLength(count));player=players.at(-1)!;act(()=>player.options.events.onReady({target:player.target}));
        click('↻ Replay video');expect(player.target.seekTo).toHaveBeenCalledWith(0,true);expect(player.target.playVideo).toHaveBeenCalledOnce();act(()=>player.options.events.onStateChange({data:1}));
      }
      act(()=>player.options.events.onStateChange({data:0}));
      expect(h.progress().watched).toContain(section.id);
      if(section.id!=='friends'){expect(h.progress().complete).toBe(false);click('Back to messages');act(()=>player.options.events.onStateChange({data:0}));}
    }
    expect(h.progress().watched).toEqual(['parents','family','friends']);expect(h.progress().complete).toBe(true);expect(screen.getByText(C.finalHeading)).toBeInTheDocument();
    expect(restoreChapterFour(h.progress())).toEqual(h.progress());
  });
  it('records only ended videos, deduplicates replays, and pauses/restores the shared music',()=>{
    C.sections.forEach(s=>s.src='/test-message.mp4');const h=mount();
    for(const section of C.sections){
      click(section.title);const video=document.querySelector('video')!;
      fireEvent.play(video);expect(h.m.pause).toHaveBeenCalled();expect(h.progress().watched).not.toContain(section.id);
      video.currentTime=12;fireEvent.timeUpdate(video);expect(h.progress().positions[section.id]).toBe(12);
      fireEvent.pause(video);expect(h.m.start).toHaveBeenCalled();expect(h.progress().watched).not.toContain(section.id);
      fireEvent.ended(video);
      if(section.id!=='friends'){expect(screen.queryByText(C.finalHeading)).not.toBeInTheDocument();expect(h.progress().complete).toBe(false);click('Back to messages');}
    }
    expect(h.progress().watched).toEqual(['parents','family','friends']);expect(h.progress().complete).toBe(true);expect(screen.getByText(C.finalHeading)).toBeInTheDocument();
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
    C.sections[0]!.src='/missing.mp4';const m=music();m.playing=false;m.muted=true;const h=mount(m);click(C.sections[0]!.title);
    fireEvent.play(document.querySelector('video')!);fireEvent.error(document.querySelector('video')!);
    expect(screen.getByRole('alert')).toHaveTextContent(C.unavailable);expect(m.start).not.toHaveBeenCalled();expect(h.progress().watched).toEqual([]);
  });
  it('restores video position without autoplay and releases music on leaving playback',()=>{
    C.sections[0]!.src='/parents.mp4';const initial=createInitialChapterFour();initial.screen='parents';initial.positions.parents=23;
    const h=mount(music(),initial);const v=document.querySelector('video')!;Object.defineProperty(v,'duration',{value:60});fireEvent.loadedMetadata(v);
    expect(v.currentTime).toBe(23);expect(v.autoplay).toBe(false);fireEvent.play(v);cleanup();expect(h.m.start).toHaveBeenCalledOnce();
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
