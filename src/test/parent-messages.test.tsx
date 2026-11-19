import { useState, type ReactNode } from 'react';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ChapterFour } from '@/game/ChapterFour';
import { createInitialChapterFour, recordParentVideoEnded, restoreChapterFour } from '@/game/chapterFour';
import { parentBirthdayVideos } from '@/game/chapterFourVideos';
import { parentDocuments } from '@/game/ParentMessages';
import type { YouTubeOptions, YouTubePlayer } from '@/game/YouTubeMessage';

const click=(name:string)=>fireEvent.click(screen.getByRole('button',{name}));
const music=()=>({playing:true,muted:false,volume:.15,unavailable:false,start:vi.fn(),pause:vi.fn(),playCue:vi.fn(),toggleMute:vi.fn(),setVolume:vi.fn()});
function mount(initial=restoreChapterFour({screen:'parents',watched:['family','friends']})) {
  let latest=initial;const m=music();
  function Harness(){const[p,update]=useState(initial);latest=p;return <ChapterFour p={p} update={update} music={m} controls={null} Dialog={({children}:{children:ReactNode})=><div>{children}</div>} onVoyage={vi.fn()}/>}
  render(<Harness/>);return{progress:()=>latest,m};
}
const configuredParentIds = { aai: parentBirthdayVideos.aai.youtubeId, baba: parentBirthdayVideos.baba.youtubeId };
beforeEach(()=>{parentBirthdayVideos.aai.youtubeId='';parentBirthdayVideos.baba.youtubeId='';});
afterEach(()=>{cleanup();parentBirthdayVideos.aai.youtubeId=configuredParentIds.aai;parentBirthdayVideos.baba.youtubeId=configuredParentIds.baba;vi.unstubAllGlobals();vi.restoreAllMocks();});
it('shows both original Aai pages in order without redundant navigation and enlarges every page independently',()=>{
  const h=mount();
  expect(screen.getByRole('tab',{name:'From Aai'})).toHaveAttribute('aria-selected','true');
  expect([...document.querySelectorAll('.parent-spread-sheet img')].map(image=>image.getAttribute('src'))).toEqual(parentDocuments[0].pages.map(image=>image.src));
  expect(screen.queryByRole('button',{name:'Previous page'})).toBeNull();expect(screen.queryByRole('button',{name:'Next page'})).toBeNull();expect(screen.queryByText('Page 1 of 2')).toBeNull();
  for(const doc of parentDocuments){
    fireEvent.click(screen.getByRole('tab',{name:doc.from==='aai'?'From Aai':'From Baba'}));
    for(const[page,image]of doc.pages.entries()){
      const label=doc.pages.length>1?`${doc.label} · Page ${page+1}`:doc.label;click(`Enlarge ${label}`);
      expect(screen.getByRole('dialog').querySelector('img')).toHaveAttribute('src',image.src);
      expect(screen.getByRole('button',{name:'Zoom out'})).toBeDisabled();click('Zoom in');expect(screen.getByRole('button',{name:'Zoom out'})).toBeEnabled();
      if(doc.pages.length===2){
        const other=page===0?1:0;click(page===0?'Next page':'Previous page');
        expect(screen.getByRole('dialog').querySelector('img')).toHaveAttribute('src',doc.pages[other]!.src);
      }else expect(screen.queryByRole('button',{name:'Next page'})).toBeNull();
      click('Close');expect(screen.queryByRole('dialog')).toBeNull();expect(document.querySelectorAll('.parent-spread-sheet img')).toHaveLength(2);
    }
  }
  expect(h.progress().watched).toEqual(['family','friends']);click('Back to Messages 💌');expect(h.progress().screen).toBe('envelopes');
});
it('switches parent tabs with the keyboard and shows Baba’s letter and poem separately without earning progress',()=>{
  const h=mount();fireEvent.keyDown(screen.getByRole('tab',{name:'From Aai'}),{key:'ArrowRight'});
  expect(screen.getByRole('tab',{name:'From Baba'})).toHaveFocus();expect(screen.getByRole('tab',{name:'From Baba'})).toHaveAttribute('aria-selected','true');
  expect(screen.getByRole('button',{name:"Enlarge Baba's Letter"})).toBeInTheDocument();expect(screen.getByRole('button',{name:"Enlarge Baba's Poem"})).toBeInTheDocument();
  expect([...document.querySelectorAll('.parent-spread-sheet img')].map(image=>image.getAttribute('src'))).toEqual([parentDocuments[1].pages[0].src,parentDocuments[2].pages[0].src]);
  fireEvent.keyDown(screen.getByRole('tab',{name:'From Baba'}),{key:'Home'});expect(document.querySelectorAll('.parent-spread-sheet img')).toHaveLength(2);
  expect(h.progress().watched).toEqual(['family','friends']);expect(h.progress().complete).toBe(false);
});
it('uses the shared player, saves both endings independently, restores sections and deduplicates completion',async()=>{
  parentBirthdayVideos.aai.youtubeId='aai-final';parentBirthdayVideos.baba.youtubeId='baba-final';
  const players:{options:YouTubeOptions;target:YouTubePlayer}[]=[];
  vi.stubGlobal('YT',{Player:class{constructor(el:HTMLElement,options:YouTubeOptions){const iframe=document.createElement('iframe');el.replaceWith(iframe);const target={destroy:vi.fn(()=>iframe.remove()),playVideo:vi.fn(),pauseVideo:vi.fn(),unMute:vi.fn(),seekTo:vi.fn(),cueVideoById:vi.fn(),loadVideoById:vi.fn(),getCurrentTime:()=>12,getIframe:()=>iframe};players.push({options,target});return target;}}});
  const h=mount();
  for(const [i,name]of ['Aai','Baba'].entries()){
    fireEvent.click(screen.getByRole('tab',{name:`From ${name}`}));
    click(`Watch ${name}'s Video ❤️`);await waitFor(()=>expect(players).toHaveLength(i+1));const player=players[i]!;
    expect(player.options.videoId).toBe(`${name.toLowerCase()}-final`);act(()=>player.options.events.onReady({target:player.target}));
    act(()=>player.options.events.onStateChange({data:0}));expect(h.progress().parentVideosWatched).toHaveLength(i);
    act(()=>player.options.events.onStateChange({data:1}));expect(h.m.pause).toHaveBeenCalled();act(()=>player.options.events.onStateChange({data:0}));
    expect(h.progress().parentVideosWatched).toHaveLength(i+1);expect(h.progress().watched.includes('parents')).toBe(i===1);
    expect(h.progress().screen).toBe('parents');expect(screen.getByRole('dialog')).toBeInTheDocument();click('Close');
    expect(player.target.destroy).toHaveBeenCalledOnce();expect(h.progress().screen).toBe('parents');
  }
  expect(h.progress().complete).toBe(true);expect(restoreChapterFour(h.progress())).toEqual(h.progress());
  expect(recordParentVideoEnded(h.progress(),'aai').watched.filter(x=>x==='parents')).toHaveLength(1);
  click('Back to Messages 💌');click('Goomba ka message 💙');expect(h.progress().screen).toBe('final');
});
it('does not count missing videos and preserves legacy earned parents completion and valid independent positions',()=>{
  expect(recordParentVideoEnded(createInitialChapterFour(),'aai')).toEqual(createInitialChapterFour());
  const old=restoreChapterFour({screen:'parents',watched:['parents','family','friends'],positions:{parents:22}});
  expect(old.complete).toBe(true);expect(old.parentVideosWatched).toEqual([]);expect(old.positions.parents).toBe(22);
  const restored=restoreChapterFour({screen:'parents',parentVideosWatched:['aai','aai','other'],parentVideoPositions:{aai:28,baba:-1},watched:['family']});
  expect(restored.parentVideosWatched).toEqual(['aai']);expect(restored.parentVideoPositions).toEqual({aai:28});expect(restored.watched).toEqual(['family']);
});
it('resumes a parent video at its own saved position without changing the other video or earlier watched status',async()=>{
  parentBirthdayVideos.baba.youtubeId='baba-final';let options:YouTubeOptions;
  const target={destroy:vi.fn(),playVideo:vi.fn(),pauseVideo:vi.fn(),unMute:vi.fn(),seekTo:vi.fn(),cueVideoById:vi.fn(),loadVideoById:vi.fn(),getCurrentTime:()=>35,getIframe:()=>document.createElement('iframe')};
  vi.stubGlobal('YT',{Player:class{constructor(_el:HTMLElement,o:YouTubeOptions){options=o;return target;}}});
  const initial=restoreChapterFour({screen:'parents',parentVideoPositions:{aai:12,baba:33},watched:['parents']});const h=mount(initial);
  expect(document.querySelector('iframe,video')).toBeNull();fireEvent.click(screen.getByRole('tab',{name:'From Baba'}));click("Watch Baba's Video ❤️");await waitFor(()=>expect(options).toBeDefined());act(()=>options.events.onReady({target}));
  expect(target.loadVideoById).toHaveBeenCalledWith({videoId:'baba-final',startSeconds:33});act(()=>options.events.onStateChange({data:1}));click('Close');
  expect(h.progress().parentVideoPositions).toEqual({aai:12,baba:35});expect(h.progress().watched).toEqual(['parents']);
});

it('keeps parent document navigation separate from the real saved adventure',()=>{
  const saved=JSON.stringify({activeChapter:2,chapterFour:{watched:['friends']}});
  localStorage.setItem('pumba-progress-v1',saved);mount();
  expect(screen.getByRole('heading',{name:"Aai & Baba ❤️"})).toBeInTheDocument();
  click("Enlarge Aai's Letter · Page 1");click('Next page');click('Close');click('Back to Messages 💌');
  expect(localStorage.getItem('pumba-progress-v1')).toBe(saved);
});

it('opens Aai’s second page directly and keeps the spread unchanged after zooming and closing',()=>{
  const h=mount();const before=h.progress();click("Enlarge Aai's Letter · Page 2");
  expect(screen.getByRole('dialog').querySelector('img')).toHaveAttribute('src',parentDocuments[0].pages[1].src);
  expect(within(screen.getByRole('dialog')).getByRole('button',{name:'Next page'})).toBeDisabled();click('Zoom in');click('Close');
  expect([...document.querySelectorAll('.parent-spread-sheet img')].map(image=>image.getAttribute('src'))).toEqual(parentDocuments[0].pages.map(image=>image.src));
  expect(h.progress()).toEqual(before);expect(screen.queryByText('Page 2 of 2')).toBeNull();
});

it('configures Nancy’s two real parent recordings separately',()=>{
  expect(configuredParentIds).toEqual({aai:'MmWZ1G-Arcw',baba:'FgvYIDfX1VU'});
});
