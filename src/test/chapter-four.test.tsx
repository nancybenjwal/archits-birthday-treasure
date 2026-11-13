import { useState, type ReactNode } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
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
  render(<Harness/>);return {m,progress:()=>latest};
}
beforeEach(()=>{vi.spyOn(window,'matchMedia').mockImplementation(q=>({matches:q.includes('reduce'),media:q} as MediaQueryList));});
afterEach(()=>{cleanup();C.sections.forEach(s=>delete s.src);vi.restoreAllMocks();});
describe('Chapter 4 birthday recordings',()=>{
  it('opens placeholders in any order without earning watched status; development ending preview is unsaved',()=>{
    const h=mount();
    for(const section of [...C.sections].reverse()){click(section.title);expect(screen.getByText('Video coming soon')).toBeInTheDocument();expect(document.querySelector('video')).toBeNull();click('Back to messages');}
    expect(h.progress().watched).toEqual([]);expect(h.progress().complete).toBe(false);
    click('Preview final message');expect(screen.getByText(C.finalHeading)).toBeInTheDocument();click(C.continue);expect(screen.getByText(C.waiting)).toBeInTheDocument();
    expect(h.progress()).toEqual(createInitialChapterFour());
  });
  it('records only ended videos, deduplicates replays, and pauses/restores the shared music',()=>{
    C.sections.forEach(s=>s.src='/test-message.mp4');const h=mount();
    for(const section of C.sections){
      click(section.title);const video=document.querySelector('video')!;
      fireEvent.play(video);expect(h.m.pause).toHaveBeenCalled();expect(h.progress().watched).not.toContain(section.id);
      video.currentTime=12;fireEvent.timeUpdate(video);expect(h.progress().positions[section.id]).toBe(12);
      fireEvent.pause(video);expect(h.m.start).toHaveBeenCalled();expect(h.progress().watched).not.toContain(section.id);
      fireEvent.ended(video);
      if(section.id!=='friends'){click('Back to messages');}
    }
    expect(h.progress().watched).toEqual(['parents','family','friends']);expect(h.progress().complete).toBe(true);expect(screen.getByText(C.finalHeading)).toBeInTheDocument();
    const restored=restoreChapterFour(h.progress());expect(restored).toEqual(h.progress());
    expect(recordVideoEnded(restored,'parents').watched).toEqual(restored.watched);
    click(C.continue);expect(h.progress().screen).toBe('continuation');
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
    fireEvent.click(screen.getByRole('button',{name:'Voyage'}));click(C.title);click(C.sections[1]!.title);
    expect(screen.getByText('Video coming soon')).toBeInTheDocument();cleanup();render(<Game/>);
    expect(screen.getByRole('heading',{name:C.sections[1]!.title})).toBeInTheDocument();
    const saved=JSON.parse(localStorage.getItem('pumba-progress-v1')!);expect(saved.activeChapter).toBe(4);expect(saved.chapterFour.watched).toEqual([]);expect(saved.chapterThree).toEqual(p.chapterThree);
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
