import { createRef } from 'react';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { FullscreenVideo, type FullscreenVideoHandle, type VideoRequest } from '@/game/FullscreenVideo';
import type { YouTubeOptions, YouTubePlayer } from '@/game/YouTubeMessage';
let options:YouTubeOptions;
let target: YouTubePlayer;
beforeEach(()=>{
  options=undefined as unknown as YouTubeOptions;
  Object.defineProperty(document,'fullscreenElement',{configurable:true,writable:true,value:null});
  vi.stubGlobal('YT',{Player:class{constructor(el:HTMLElement,o:YouTubeOptions){options=o;const iframe=document.createElement('iframe');el.replaceWith(iframe);target={destroy:vi.fn(()=>iframe.remove()),pauseVideo:vi.fn(),playVideo:vi.fn(),unMute:vi.fn(),seekTo:vi.fn(),cueVideoById:vi.fn(),loadVideoById:vi.fn(),getCurrentTime:()=>8,getIframe:()=>iframe};return target;}}});
});
afterEach(()=>{cleanup();vi.useRealTimers();vi.restoreAllMocks();vi.unstubAllGlobals();delete (document as unknown as Record<string,unknown>)['fullscreenElement'];delete (document.documentElement as unknown as Record<string,unknown>)['requestFullscreen'];delete (document as unknown as Record<string,unknown>)['exitFullscreen'];});
function mount(request:VideoRequest={title:'Test video',youtubeId:'mvxDH32p0Vw'}){
  const ref=createRef<FullscreenVideoHandle>(),onOpen=vi.fn(),onClose=vi.fn(),pauseRef={current:null as null|(()=>void)};
  render(<><button onClick={()=>ref.current?.open(request)}>Watch</button><FullscreenVideo ref={ref} onOpen={onOpen} onClose={onClose} pauseRef={pauseRef}/></>);
  return {ref,onOpen,onClose};
}
it('starts YouTube before requesting native fullscreen, preserving activation for audible autoplay',async()=>{
  const fullscreen=vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(document.documentElement,'requestFullscreen',{configurable:true,value:fullscreen});
  mount();fireEvent.click(screen.getByText('Watch'));await waitFor(()=>expect(options).toBeDefined());
  expect(fullscreen).not.toHaveBeenCalled();expect(screen.getByRole('dialog')).toHaveClass('chapter-video-fullscreen');
  act(()=>options.events.onReady({target}));
  expect(target.loadVideoById).toHaveBeenCalledOnce();expect(fullscreen).not.toHaveBeenCalled();
  act(()=>options.events.onAutoplayBlocked());expect(fullscreen).not.toHaveBeenCalled();
  fireEvent.click(screen.getByText('Play video'));expect(fullscreen).not.toHaveBeenCalled();
  act(()=>options.events.onStateChange({data:1}));expect(fullscreen).toHaveBeenCalledOnce();
  expect(screen.queryByText('Play video')).toBeNull();
  act(()=>options.events.onStateChange({data:2}));act(()=>options.events.onStateChange({data:1}));expect(fullscreen).toHaveBeenCalledOnce();
});
it('keeps the envelope delay and cancels YouTube startup without requesting fullscreen',()=>{
  vi.useFakeTimers();const fullscreen=vi.fn().mockResolvedValue(undefined),started=vi.fn();
  Object.defineProperty(document.documentElement,'requestFullscreen',{configurable:true,value:fullscreen});
  const h=mount({title:'Delayed',youtubeId:'supplied-video',delay:520,onStarted:started});
  fireEvent.click(screen.getByText('Watch'));expect(started).not.toHaveBeenCalled();expect(fullscreen).not.toHaveBeenCalled();
  act(()=>h.ref.current?.close());act(()=>vi.advanceTimersByTime(1000));
  expect(started).not.toHaveBeenCalled();expect(screen.queryByRole('dialog')).toBeNull();expect(fullscreen).not.toHaveBeenCalled();
});
it('retains the viewport overlay when playback starts after user activation expires',async()=>{
  const fullscreen=vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(document.documentElement,'requestFullscreen',{configurable:true,value:fullscreen});
  Object.defineProperty(navigator,'userActivation',{configurable:true,value:{isActive:false}});
  try {
    mount();fireEvent.click(screen.getByText('Watch'));await waitFor(()=>expect(options).toBeDefined());
    act(()=>options.events.onReady({target}));act(()=>options.events.onStateChange({data:1}));
    expect(fullscreen).not.toHaveBeenCalled();expect(screen.getByRole('dialog')).toHaveClass('chapter-video-fullscreen');
  } finally { delete (navigator as unknown as Record<string,unknown>)['userActivation']; }
});
it('keeps the viewport overlay and a working Play fallback if fullscreen/autoplay are rejected',async()=>{
  Object.defineProperty(document.documentElement,'requestFullscreen',{configurable:true,value:vi.fn().mockRejectedValue(new Error('denied'))});
  mount();fireEvent.click(screen.getByText('Watch'));await waitFor(()=>expect(options).toBeDefined());
  act(()=>options.events.onReady({target}));act(()=>options.events.onAutoplayBlocked());
  expect(screen.getByRole('dialog')).toHaveClass('chapter-video-fullscreen','left-0','top-0','translate-x-0','translate-y-0');
  expect(screen.getByRole('dialog')).not.toHaveClass('translate-x-[-50%]','translate-y-[-50%]');
  fireEvent.click(screen.getByText('Play video'));
  expect(target.unMute).toHaveBeenCalled();expect(target.playVideo).toHaveBeenCalledOnce();expect(document.querySelectorAll('iframe')).toHaveLength(1);
});
it('native fullscreen exit closes once and destroys playback',async()=>{
  Object.defineProperty(document.documentElement,'requestFullscreen',{configurable:true,value:vi.fn(()=>{Object.defineProperty(document,'fullscreenElement',{configurable:true,writable:true,value:document.documentElement});document.dispatchEvent(new Event('fullscreenchange'));return Promise.resolve();})});
  const ended=vi.fn(),onReturn=vi.fn();const h=mount({title:'Native',youtubeId:'mvxDH32p0Vw',onEnded:ended,onClose:onReturn});
  fireEvent.click(screen.getByText('Watch'));await waitFor(()=>expect(options).toBeDefined());act(()=>options.events.onReady({target}));act(()=>options.events.onStateChange({data:1}));
  act(()=>{Object.defineProperty(document,'fullscreenElement',{configurable:true,writable:true,value:null});document.dispatchEvent(new Event('fullscreenchange'));});
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();expect(target.destroy).toHaveBeenCalledOnce();expect(target.pauseVideo).toHaveBeenCalled();expect(onReturn).toHaveBeenCalledOnce();expect(h.onClose).toHaveBeenCalledOnce();expect(ended).not.toHaveBeenCalled();
});
it('does not auto-close on end, deduplicates duplicate ended events and saves final position before leaving',async()=>{
  const onEnded=vi.fn(),onPosition=vi.fn();mount({title:'Message',youtubeId:'mvxDH32p0Vw',onEnded,onPosition});
  fireEvent.click(screen.getByText('Watch'));await waitFor(()=>expect(options).toBeDefined());act(()=>options.events.onReady({target}));
  act(()=>options.events.onStateChange({data:0}));expect(onEnded).not.toHaveBeenCalled();
  act(()=>options.events.onStateChange({data:1}));act(()=>options.events.onStateChange({data:0}));act(()=>options.events.onStateChange({data:0}));
  expect(onEnded).toHaveBeenCalledOnce();expect(screen.getByRole('dialog')).toBeInTheDocument();
  act(()=>options.events.onStateChange({data:1}));fireEvent.click(screen.getByRole('button',{name:'Close'}));expect(onPosition).toHaveBeenCalledWith(8);expect(target.destroy).toHaveBeenCalledOnce();
});
it('Escape closes the fallback overlay; repeated open clicks do not duplicate the player',async()=>{
  const h=mount();fireEvent.click(screen.getByText('Watch'));act(()=>h.ref.current?.open({title:'Duplicate',youtubeId:'other'}));
  await waitFor(()=>expect(document.querySelectorAll('iframe')).toHaveLength(1));fireEvent.keyDown(screen.getByRole('dialog'),{key:'Escape',code:'Escape'});
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();expect(target.destroy).toHaveBeenCalledOnce();
});
it('cancels a pending delayed player on close, including a late fullscreen grant',async()=>{
  vi.useFakeTimers();let grant!:()=>void;
  Object.defineProperty(document.documentElement,'requestFullscreen',{configurable:true,value:vi.fn(()=>new Promise<void>(resolve=>{grant=resolve;}))});
  const exit=vi.fn().mockResolvedValue(undefined);Object.defineProperty(document,'exitFullscreen',{configurable:true,value:exit});
  const h=mount({title:'Delayed',src:'/supplied-video.mp4',delay:520});fireEvent.click(screen.getByText('Watch'));act(()=>h.ref.current?.close());
  await act(async()=>{Object.defineProperty(document,'fullscreenElement',{configurable:true,writable:true,value:document.documentElement});grant();await Promise.resolve();});
  act(()=>vi.advanceTimersByTime(1000));expect(screen.queryByRole('dialog')).not.toBeInTheDocument();expect(h.onOpen).not.toHaveBeenCalled();expect(exit).toHaveBeenCalledOnce();
});
it('supports native portrait/local videos with controls, saved position and click-to-play recovery',async()=>{
  vi.mocked(HTMLMediaElement.prototype.play).mockRejectedValueOnce(new Error('blocked'));
  const ended=vi.fn();mount({title:'Portrait',src:'/portrait.mp4',position:5,onEnded:ended});fireEvent.click(screen.getByText('Watch'));
  const video=document.querySelector('video')!;Object.defineProperty(video,'duration',{value:30});fireEvent.loadedMetadata(video);
  await waitFor(()=>expect(screen.getByText('Play video')).toBeInTheDocument());expect(video.currentTime).toBe(5);expect(video.controls).toBe(true);expect(video.playsInline).toBe(true);
  fireEvent.click(screen.getByText('Play video'));fireEvent.ended(video);expect(ended).not.toHaveBeenCalled();fireEvent.play(video);fireEvent.ended(video);expect(ended).toHaveBeenCalledOnce();expect(screen.getByRole('dialog')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button',{name:'Close'}));expect(video.pause).toHaveBeenCalled();expect(document.querySelector('video')).toBeNull();
});
