import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useRef, useState } from 'react';
import { MemoryAlbum } from '@/game/MemoryAlbum';
import { memoryAlbumSource, memoryAlbumCopy, memoryStoryCaption } from '@/game/memoryAlbum';
import { memoryAlbum as album } from '@/game/memoryAlbum';
const onVideo=vi.fn();
function AlbumHarness(){
  const [index,setIndex]=useState(0);const pauseRef=useRef<(()=>void)|null>(null);
  return <><h1>{memoryAlbumCopy.title}</h1><MemoryAlbum index={index} onIndexChange={setIndex} onVideo={onVideo} pauseRef={pauseRef} onPlaying={()=>{}} onPaused={()=>{}}/></>;
}
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
afterEach(()=>{cleanup();onVideo.mockClear();});
describe('Family masonry gallery', () => {
  it('keeps all 62 photos in supplied order, with natural dimensions and lazy loading', () => {
    render(<AlbumHarness />);
    const figures=[...document.querySelectorAll('figure[data-memory-id]')];
    expect(figures.map(e=>e.getAttribute('data-memory-id'))).toEqual(album.photos.map(p=>p.id));
    expect(figures).toHaveLength(62);
    expect(new Set(album.photos.map(p=>p.image)).size).toBe(62);
    figures.forEach((figure,i)=>{
      const img=figure.querySelector('img')!;
      expect(img).toHaveAttribute('loading','lazy');expect(img).toHaveAttribute('width',String(album.photos[i]!.width));
      expect(img).toHaveAttribute('height',String(album.photos[i]!.height));
    });
    expect(screen.queryByText('Find a page')).not.toBeInTheDocument();
    expect(screen.queryByRole('button',{name:'Next →'})).not.toBeInTheDocument();
  });
  it('shows only approved captions backed by Aai’s notes, without repeating the same event',()=>{
    render(<AlbumHarness />);
    for(const photo of album.photos){
      const figure=document.querySelector(`[data-memory-id="${photo.id}"]`)!;
      const caption=figure.querySelector('figcaption');
      if(photo.eventConfirmed && !['M23b','M26b'].includes(photo.id))expect(caption?.textContent).toBe(memoryAlbumCopy.photos[photo.id]!.caption);
      else expect(caption).toBeNull();
      expect(figure.querySelector('h3,h4')).toBeNull();
    }
    expect(document.querySelectorAll('figcaption')).toHaveLength(29);
  });
  it('enlarges photos accessibly, supports keyboard navigation and closes back to the gallery',()=>{
    render(<AlbumHarness />);click(`Enlarge ${album.photos[0]!.title}`);
    const dialog=screen.getByRole('dialog');
    expect(within(dialog).getByRole('img')).toHaveAttribute('alt',album.photos[0]!.title);
    expect(within(dialog).getByRole('button',{name:'← Previous'})).toBeDisabled();
    fireEvent.keyDown(dialog,{key:'ArrowRight'});
    expect(within(dialog).getByRole('img')).toHaveAttribute('alt',album.photos[1]!.title);
    expect(dialog.querySelector('p')).toBeNull(); // No invented caption for an unannotated photo.
    fireEvent.keyDown(dialog,{key:'ArrowLeft'});click('Close');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('region',{name:'Family photographs'})).toBeInTheDocument();
  });
  it('places the childhood-video tile beside its memory and the parents-message action after all photos',()=>{
    render(<AlbumHarness />);
    const tile=screen.getByRole('button',{name:'Watch childhood video: A family visit'});
    expect(tile.closest('.memory-gallery-tile')?.querySelector('figure')).toHaveAttribute('data-memory-id','M22');
    expect(document.querySelector('iframe')).toBeNull();
    const ending=screen.getByRole('button',{name:'Read Aai & Baba’s messages ❤️'});
    expect(ending.closest('footer')?.previousElementSibling).toHaveClass('memory-masonry');
    click('Read Aai & Baba’s messages ❤️');expect(onVideo).toHaveBeenCalledOnce();
    expect(document.querySelectorAll('figure[data-memory-id]')).toHaveLength(62);
  });
  it('never changes the real adventure save simply by browsing or enlarging photos',()=>{
    const saved=JSON.stringify({chapterFour:{watched:['friends']},chapterTwo:{complete:true}});
    localStorage.setItem('pumba-progress-v1',saved);render(<AlbumHarness />);
    click(`Enlarge ${album.photos[0]!.title}`);click('Next →');click('Close');
    expect(localStorage.getItem('pumba-progress-v1')).toBe(saved);
    expect(document.querySelector('iframe,video')).toBeNull();
  });
  it('retains a usable photo button and other memories if an image fails',()=>{
    render(<AlbumHarness />);fireEvent.error(document.querySelector('figure img')!);
    expect(screen.getByRole('status')).toHaveTextContent('This photograph could not load.');
    expect(screen.getByRole('button',{name:`Enlarge ${album.photos[0]!.title}`})).toBeEnabled();
    expect(document.querySelectorAll('figure[data-memory-id]')).toHaveLength(62);
  });
});
it('preserves every original filename, caption source and approved copy without changing image files',async()=>{
  const {existsSync,readFileSync}=await import('node:fs');const {resolve}=await import('node:path');
  const original=JSON.parse(readFileSync(resolve('scripts/data/memory-album-source.json'),'utf8'));
  for(let i=0;i<62;i++){
    const photo=album.photos[i]!;expect(photo.id).toBe(original.photos[i].id);expect(photo.fileName).toBe(original.photos[i].fileName);
    expect(memoryAlbumSource.photos[i]!.caption).toBe(original.photos[i].caption);
    expect(photo.caption).toBe(memoryAlbumCopy.photos[photo.id]!.caption);expect(existsSync(resolve('public',photo.image))).toBe(true);
  }
  expect(memoryStoryCaption(album.photos[1]!)).toBe('');
});
