import {act,cleanup,fireEvent,render,screen,within} from '@testing-library/react';
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {Game} from '@/game/Game';
import {createInitialProgress,restoreProgress,restartAdventure,restartChapterOne,restartChapterTwo} from '@/game/useProgress';
import {chapterThree as C,chapterTwo,rewardItem} from '@/game/content';
import {chapterThreeUnlocked,createInitialChapterThree,restoreChapterThree,restartDiyas} from '@/game/chapterThree';
import {symbols,clues,checks,permutations,wins} from '@/game/sangeet/engine.mjs';
import {newLamps,tap,toggle,initialLamps,undo,lit} from '@/game/sangeet/lamps.mjs';
const key='pumba-progress-v1';
const click=(name:string|RegExp)=>{const d=screen.queryByRole('dialog');fireEvent.click((d?within(d):screen).getAllByRole('button',{name})[0]!);};
const ready=()=>({...createInitialProgress(),started:true,solved:true,prologueComplete:true,chapterComplete:true,phraseAccepted:true,teaseAnswer:0,inventory:[rewardItem],activeChapter:2 as const,chapterTwo:{...createInitialProgress().chapterTwo,started:true,solved:true,complete:true,screen:'desk' as const,inventory:[chapterTwo.reward]}});
const saved=()=>JSON.parse(localStorage.getItem(key)!);
beforeEach(()=>{localStorage.clear();vi.stubGlobal('Audio',vi.fn(function(){return{play:vi.fn().mockResolvedValue(undefined),pause:vi.fn(),currentTime:0};}));});
afterEach(()=>{cleanup();vi.useRealTimers();vi.unstubAllGlobals();});
describe('Chapter 3',()=>{
 it('shows all unchanged melody clues without hints and keeps token/slot swapping accessible',()=>{
  localStorage.setItem(key,JSON.stringify({...ready(),activeChapter:3}));render(<Game/>);
  expect(screen.queryByText('Need a hint? 💙')).not.toBeInTheDocument();
  expect(screen.queryByRole('button',{name:/Reveal hint/})).not.toBeInTheDocument();
  const help=screen.getByText('How to play').closest('details');expect(help).not.toHaveAttribute('open');
  clues.forEach(clue=>expect(screen.getByText(clue)).toBeInTheDocument());
  expect(screen.getByRole('heading',{name:C.cluesHeading})).toBeInTheDocument();
  expect(screen.queryByText('Empty')).not.toBeInTheDocument();
  click('Damru');click('Slot 1: empty');click('Bansuri');click('Slot 2: empty');
  click('Slot 1: Damru');expect(screen.getByRole('button',{name:'Slot 1: Damru'})).toHaveAttribute('aria-pressed','true');
  click('Slot 2: Bansuri');expect(saved().chapterThree.slots.slice(0,2)).toEqual(['bansuri','damru']);
  cleanup();render(<Game/>);expect(screen.getByRole('button',{name:'Slot 1: Bansuri'})).toBeInTheDocument();
 });
 it('keeps both solver proofs: 120 permutations, unique necessary clues, minimum four lamps and every valid order',()=>{
  const ps=permutations(symbols.map(s=>s.id));expect(ps).toHaveLength(120);expect(ps.filter(wins)).toHaveLength(1);
  checks.forEach((_,i)=>expect(ps.filter(p=>checks.every((c,j)=>i===j||c(p))).length).toBeGreaterThan(1));
  const sets=[];for(let m=0;m<64;m++){const ids=Array.from({length:6},(_,i)=>i).filter(i=>m&(1<<i));if(ids.reduce(toggle,initialLamps()).every(Boolean))sets.push(ids);}
  expect(sets).toHaveLength(1);expect(sets[0]).toHaveLength(4);for(const order of permutations(sets[0]!))expect(lit(order.reduce(tap,newLamps()))).toBe(true);
  expect(undo(tap(newLamps(),0))).toEqual(newLamps());
 });
 it('migrates legacy earned fragments without losing earlier progress, validates stage and resets independently',()=>{
  const old=ready();const {chapterThree:_,...legacy}=old;expect(chapterThreeUnlocked(restoreProgress(legacy))).toBe(true);
  expect(restoreChapterThree({stage:'complete',doorOpen:true,complete:true})).toEqual(createInitialChapterThree());
  const done=restoreChapterThree({slots:permutations(symbols.map(s=>s.id)).find(wins),doorOpen:true,lamps:{history:[0,2,3,5]},complete:true,stage:'complete'});
  const p={...old,chapterThree:done};expect(restoreProgress({...p,activeChapter:3}).chapterThree).toEqual(done);
  expect(restartChapterOne(p).chapterThree).toEqual(done);expect(restartChapterTwo(p).chapterThree).toEqual(done);expect(restartAdventure(p).chapterThree).toEqual(createInitialChapterThree());
 });

 it('keeps earned completion and the unique fragment while replaying and restoring a fresh attempt',()=>{
  const earned=restoreChapterThree({slots:permutations(symbols.map(s=>s.id)).find(wins),doorOpen:true,lamps:{history:[0,2,3,5]},complete:true,stage:'complete'});
  const replay=restartDiyas(earned);expect(replay.complete).toBe(true);expect(replay.diyasSolved).toBe(true);expect(replay.inventory).toEqual([C.reward]);expect(replay.lamps).toEqual(newLamps());
  expect(restoreChapterThree(replay)).toEqual(replay);
  expect(restoreChapterThree({...replay,lamps:tap(newLamps(),1)}).complete).toBe(true);
 });
 it('backs up without resetting, restarts before exhaustion and replays from both ending cards',()=>{
  const p={...ready(),activeChapter:3,chapterThree:restoreChapterThree({slots:permutations(symbols.map(s=>s.id)).find(wins),doorOpen:true,stage:'lamps'})};
  localStorage.setItem(key,JSON.stringify(p));render(<Game/>);
  click('Diya 2: on');const before=saved().chapterThree.lamps;click(C.backToDoor);expect(screen.getByText(C.invitation)).toBeInTheDocument();click(C.enter);
  expect(screen.getByText('3 moves left')).toBeInTheDocument();expect(saved().chapterThree.lamps).toEqual(before);click(C.restartDiyas);
  expect(screen.getByText('4 moves left')).toBeInTheDocument();expect(saved().chapterThree.doorOpen).toBe(true);expect(document.querySelectorAll('.previewed')).toHaveLength(0);
  const solve=()=>[1,3,4,6].forEach(i=>click(new RegExp('Diya '+i+':')));
  solve();click(C.replayDiyas);expect(screen.getByText('4 moves left')).toBeInTheDocument();expect(saved().chapterThree.inventory).toEqual([C.reward]);
  cleanup();render(<Game/>);expect(screen.getByText('4 moves left')).toBeInTheDocument();solve();click(C.finish);click(C.replayDiyas);
  click('Diya 2: on');cleanup();render(<Game/>);expect(screen.getByText('3 moves left')).toBeInTheDocument();expect(saved().chapterThree.complete).toBe(true);expect(saved().chapterThree.inventory).toEqual([C.reward]);
  click(/Voyage/);expect(screen.getByText(/✅ Goomba ki birthday tune 🎵/)).toBeInTheDocument();
 });

 it('rereads and restarts the melody without relocking the door or losing a diya attempt and earned reward',async()=>{
  const melody=permutations(symbols.map(s=>s.id)).find(wins)!;
  const three=restoreChapterThree({slots:melody,doorOpen:true,lamps:{history:[1]},diyasSolved:true,complete:true,inventory:[C.reward],stage:'lamps'});
  localStorage.setItem(key,JSON.stringify({...ready(),activeChapter:3,chapterThree:three}));render(<Game/>);
  click(C.backToDoor);click(C.backToMelody);expect(saved().chapterThree.slots).toEqual(melody);click(C.returnToDoor);click(C.enter);
  expect(screen.getByText('3 moves left')).toBeInTheDocument();expect(saved().chapterThree.lamps).toEqual(three.lamps);
  click(C.backToDoor);click(C.backToMelody);click(C.restartMelody);
  expect(saved().chapterThree.slots).toEqual([null,null,null,null,null]);expect(saved().chapterThree.doorOpen).toBe(true);
  cleanup();render(<Game/>);expect(screen.getByRole('button',{name:'Slot 1: empty'})).toBeInTheDocument();expect(saved().chapterThree.complete).toBe(true);expect(saved().chapterThree.inventory).toEqual([C.reward]);
  melody.forEach((id,i)=>{click(new RegExp(symbols.find(s=>s.id===id)!.label));click('Slot '+(i+1)+': empty');});
  vi.useFakeTimers();click(C.run);await act(async()=>{await vi.advanceTimersByTimeAsync(5000);});vi.useRealTimers();expect(screen.getByText(C.invitation)).toBeInTheDocument();
  click(C.enter);expect(screen.getByText('3 moves left')).toBeInTheDocument();expect(saved().chapterThree.lamps).toEqual(three.lamps);expect(saved().chapterThree.complete).toBe(true);expect(saved().chapterThree.inventory).toEqual([C.reward]);
 });
 it.each([false,true])('completes both acts from the actual desk and preserves refresh/rewards with music muted=%s',async muted=>{
  const before=ready();localStorage.setItem(key,JSON.stringify(before));localStorage.setItem('pumba-music-v1',JSON.stringify({muted,volume:.15}));render(<Game/>);
  click(/Voyage/);click('Goomba ki birthday tune 🎵');expect(screen.getByText(C.opening)).toBeInTheDocument();
  click(/Damru/);click('Slot 1: empty');click(/Bansuri/);click('Slot 2: empty');click(/Diya$/);click('Slot 3: empty');click(/Chand/);click('Slot 4: empty');click(/Mor pankh/);click('Slot 5: empty');
  vi.useFakeTimers();click(C.run);await act(async()=>{await vi.advanceTimersByTimeAsync(5000);});vi.useRealTimers();expect(screen.getByText(C.wrong)).toBeInTheDocument();
  const answer=permutations(symbols.map(s=>s.id)).find(wins)!;answer.forEach((id,i)=>{click(new RegExp(symbols.find(s=>s.id===id)!.label));click(new RegExp('Slot '+(i+1)+':'));});
  vi.useFakeTimers();click(C.run);await act(async()=>{await vi.advanceTimersByTimeAsync(5000);});vi.useRealTimers();expect(screen.getByText(C.invitation)).toBeInTheDocument();expect(screen.queryByText(C.rule)).not.toBeInTheDocument();
  click(C.enter);
  expect(screen.getByRole('button',{name:C.restartDiyas})).toBeDisabled();
  click('👀 Preview a move');
  expect(screen.getByRole('button',{name:'Exit preview'})).toHaveAttribute('aria-pressed','true');
  click('Diya 2: on');expect(saved().chapterThree.lamps.history).toEqual([]);
  expect(screen.getByText('4 moves left')).toBeInTheDocument();
  expect(screen.getByRole('button',{name:C.restartDiyas})).toBeDisabled();
  click('Exit preview');
  expect(screen.getByRole('button',{name:'👀 Preview a move'})).toHaveAttribute('aria-pressed','false');
  click('Diya 2: on');
  expect(saved().chapterThree.lamps).toEqual(tap(newLamps(),1));
  expect(screen.getByRole('button',{name:C.restartDiyas})).toBeEnabled();
  click('Undo');expect(saved().chapterThree.lamps).toEqual(newLamps());
  expect(screen.getByRole('button',{name:C.restartDiyas})).toBeDisabled();
  for(let i=0;i<4;i++)click(/Diya 2:/);expect(screen.getByText(C.exhausted)).toBeInTheDocument();expect(document.querySelectorAll('.previewed')).toHaveLength(0);click(C.restartDiyas);
  [1,3].forEach(i=>click(new RegExp('Diya '+i+':')));cleanup();render(<Game/>);expect(saved().chapterThree.lamps.history).toEqual([0,2]);
  [4,6].forEach(i=>click(new RegExp('Diya '+i+':')));expect(screen.getByText(C.success.replace(/\s+/g,' '))).toBeInTheDocument();expect(saved().chapterThree.inventory).toEqual([C.reward]);click(C.finish);click(C.map);
  expect(screen.getByRole('heading',{name:'The Voyage'})).toBeInTheDocument();expect(saved().chapterThree.complete).toBe(true);
  cleanup();render(<Game/>);click(/Voyage/);expect(screen.getByText(/✅ Goomba ki birthday tune 🎵/)).toBeInTheDocument();
  expect(saved().chapterTwo).toEqual(before.chapterTwo);expect(saved().inventory).toEqual(before.inventory);expect(JSON.parse(localStorage.getItem('pumba-music-v1')!)).toEqual({muted,volume:.15});
  if(muted)expect(vi.mocked(Audio)).not.toHaveBeenCalled();
 });
});
