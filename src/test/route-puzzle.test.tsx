import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Game } from "@/game/Game";
import { chapterTwo as C, rewardItem } from "@/game/content";
import { createInitialProgress, type Progress } from "@/game/useProgress";
import { createInitialChapterTwo, restoreChapterTwo, serializeChapterTwo, solveDelivery } from "@/game/chapterTwo";
import { boards } from "@/game/paired/boards.mjs";
import * as D from "@/game/paired/session.mjs";
import { attempt, journey } from "@/game/paired/presentation.mjs";
import { advanceRoute, routeClick as click, arrangeRoute, trapBoard, currentDelivery, winningBoard, analysisFor } from "./route-helpers";
import legacySessionRaw from "./fixtures/chapter-two-v2.json?raw";
const key="pumba-progress-v1";
const saved=(): Progress=>JSON.parse(localStorage.getItem(key)!);
const ready=()=>({...createInitialProgress(),prologueComplete:true,started:true,solved:true,phraseAccepted:true,teaseAnswer:0,chapterComplete:true,viewedScreen:"room" as const,inventory:[rewardItem],activeChapter:2 as const});
function sessionFor(id:string){const s=D.newSession(()=>0);s.cursor=s.order.indexOf(id);s.board=[...D.specFor(s).initial];return s;}
function mount(id=boards[0]!.id){localStorage.setItem(key,JSON.stringify({...ready(),chapterTwo:{...createInitialChapterTwo(),started:true,screen:"desk",delivery:sessionFor(id)}}));render(<Game/>);click(C.monitor.label);}
beforeEach(()=>localStorage.clear());afterEach(()=>{cleanup();vi.useRealTimers();vi.restoreAllMocks();});
describe("Verified paired-route integration",()=>{
 for(const spec of boards)it(`${spec.id}: keeps the exact verified board and unique round trip`,()=>{
  const result=analysisFor(spec);
  expect(result.examined).toBe(1474560);expect(result.winners).toHaveLength(1);
  expect(result.meaningfulOutboundPlans).toBeGreaterThanOrEqual(6);
  expect(result.winners[0]!.differentShared).toBe(5);
  expect(result.localFalsePlans).toBeGreaterThan(0);
  expect(attempt(spec.initial,spec).outbound.ok).toBe(false);
  const coreWinner=result.winners[0]!;
  expect(attempt(coreWinner.board,spec).ok).toBe(true);
  expect(attempt(result.localWitness.board,spec).outbound.ok).toBe(true);
  expect(attempt(result.localWitness.board,spec).ok).toBe(false);
 },15000);
 it("restores board, chances, preview, traces and paused handoff; interrupted animation stops free",()=>{
  let s=sessionFor(boards[0]!.id);s=D.stop(D.begin(s));expect(s.remaining).toBe(2);
  s=D.begin(s);while(s.status==='running')s=D.advance(s);
  expect(D.restore(D.serialize(s)).remaining).toBe(1);
  s={...s,board:winningBoard(s)};s=D.begin(s);while(s.status==='running')s=D.advance(s);
  expect(s.status).toBe('paused');
  const preview={...s,phase:'reply' as const,index:0};
  const restored=D.restore(D.serialize(preview));
  expect(restored.status).toBe('paused');expect(restored.board).toEqual(s.board);expect(restored.phase).toBe('reply');
  expect(D.rotateTile(restored,0)).toBe(restored);
  let replying=D.reply(restored);expect(D.restore(D.serialize(replying)).status).toBe('stopped');
  while(replying.status==='running')replying=D.advance(replying);
  expect(replying.status).toBe('complete');expect(replying.remaining).toBe(1);
  expect(D.finish(replying)).toBe(replying);
  expect(solveDelivery({...createInitialChapterTwo(),delivery:replying}).inventory).toEqual([C.reward]);
 });
 it("deals each board once and avoids an immediate cycle-boundary repeat",()=>{
  let s=D.newSession(()=>0);const seen:string[]=[];
  for(let n=0;n<12;n++){const id=D.specFor(s).id;seen.push(id);s=D.nextBoard({...s,status:'exhausted',remaining:0},()=>0);expect(D.specFor(s).id).not.toBe(id);expect(s.remaining).toBe(2);}
  for(let n=0;n<12;n+=3)expect(new Set(seen.slice(n,n+3)).size).toBe(3);
 });
 it("safely replaces unfinished old formats while preserving earned completion and unique rewards",()=>{
  const old=JSON.parse(legacySessionRaw); // Captured from the retired v2 serializer; keep migration coverage independent.
  expect(restoreChapterTwo({routeVersion:2,started:true,screen:'puzzle',delivery:old})).toMatchObject({routeVersion:3,delivery:null,screen:'puzzle'});
  for(const screen of ['success','complete'])expect(restoreChapterTwo({routeVersion:2,delivery:old,solved:true,complete:screen==='complete',screen,inventory:[C.reward,C.reward]})).toMatchObject({solved:true,screen,inventory:[C.reward],routeVersion:3});
 });
 it("rejects forged complete flags and incomplete return traces",()=>{
  let s=sessionFor(boards[0]!.id);s={...s,board:winningBoard(s)};
  expect(solveDelivery({...createInitialChapterTwo(),delivery:{...s,status:'complete'}}).solved).toBe(false);
  s=D.begin(s);while(s.status==='running')s=D.advance(s);s=D.reply(s);while(s.status==='running')s=D.advance(s);
  const raw=D.serialize(s);raw.traceLengths.reply=1;
  const restored=restoreChapterTwo({routeVersion:3,started:true,screen:'puzzle',delivery:raw});
  expect(restored.solved).toBe(false);expect(restored.delivery?.status).toBe('stopped');
 });
});
describe("Actual Chapter 2 desk and round trip",()=>{
 it("locks through the first delivery, refreshes at Pumba, and wins with one chance left into the personal note",()=>{
  mount();vi.useFakeTimers();click(C.run);advanceRoute();expect(currentDelivery().remaining).toBe(1);expect(saved().chapterTwo.solved).toBe(false);
  arrangeRoute();const arranged=[...currentDelivery().board];click(C.run);advanceRoute();expect(screen.getByText(C.handoff)).toBeInTheDocument();expect(screen.queryByRole('button',{name:'↶ Rotate left'})).not.toBeInTheDocument();expect(screen.queryByRole('button',{name:'Swap'})).not.toBeInTheDocument();expect(screen.queryByRole('button',{name:C.run})).not.toBeInTheDocument();expect(screen.getByRole('button',{name:'Stop'})).toBeEnabled();expect(screen.getByRole('button',{name:/^Tile 1,/})).toBeDisabled();expect(currentDelivery().remaining).toBe(1);expect(saved().chapterTwo.inventory).toEqual([]);
  cleanup();render(<Game/>);expect(screen.getByRole('button',{name:C.replyButton})).toBeEnabled();expect(currentDelivery().board).toEqual(arranged);expect(currentDelivery().status).toBe('paused');
  click(C.replyButton);const current=currentDelivery();const steps=journey(current.board,'reply',D.specFor(current)).frames.length;for(let i=1;i<steps;i++)act(()=>vi.advanceTimersByTime(500));expect(saved().chapterTwo.solved).toBe(true);expect(saved().chapterTwo.inventory).toEqual([C.reward]);expect(screen.getByRole('heading',{name:C.successHeading})).toBeInTheDocument();expect(screen.queryByText(/chance baaki/)).not.toBeInTheDocument();expect(screen.queryByRole('button',{name:C.run})).not.toBeInTheDocument();expect(screen.getByText(C.signature)).toBeInTheDocument();expect(screen.getByText(C.aside)).toBeInTheDocument();
  click(C.finishButton);cleanup();render(<Game/>);expect(saved().chapterTwo.complete).toBe(true);click('Back to Goomba’s note');expect(saved().chapterTwo.inventory).toEqual([C.reward]);expect(screen.getByText(C.signature)).toBeInTheDocument();
 },30000);
 it("counts a failed reply, preserves the final trace and silently retries on the next map",()=>{
  mount();arrangeRoute(trapBoard(currentDelivery()));vi.useFakeTimers();click(C.run);advanceRoute();expect(currentDelivery().remaining).toBe(2);click(C.replyButton);advanceRoute();expect(currentDelivery().remaining).toBe(1);expect(saved().chapterTwo.solved).toBe(false);
  click(C.run);advanceRoute();click(C.replyButton);advanceRoute();expect(currentDelivery().remaining).toBe(0);expect(screen.getByText(C.exhausted)).toBeInTheDocument();expect(screen.queryByRole('button',{name:C.run})).not.toBeInTheDocument();expect(screen.queryByText('0 chances baaki 💛')).not.toBeInTheDocument();const id=D.specFor(currentDelivery()).id;
  cleanup();render(<Game/>);expect(screen.getByText('Aakhri raasta dekhein').closest('details')).not.toHaveAttribute('open');fireEvent.click(screen.getByText('Aakhri raasta dekhein'));expect(screen.getByRole('button',{name:'Pumba ka reply 💙 — trace'})).toBeEnabled();click(C.retry);expect(currentDelivery().remaining).toBe(2);expect(D.specFor(currentDelivery()).id).not.toBe(id);expect(document.body.textContent).not.toMatch(/shuffl|next board|gali badal/i);
 },30000);
 it("keeps Stop and close free, preserves tiles on reopen, and restores exhausted storage without another charge",()=>{
  mount();click(/^Tile 2,/);click('Swap');expect(screen.getByText('Choose another tile to swap')).toBeInTheDocument();click('Cancel swap');vi.useFakeTimers();click(C.run);click('Stop');advanceRoute();expect(currentDelivery().remaining).toBe(2);click(C.run);click('Close');advanceRoute();expect(saved().chapterTwo.solved).toBe(false);click(C.monitor.label);expect(currentDelivery().remaining).toBe(2);expect(currentDelivery().status).toBe('stopped');
  const p=restoreChapterTwo(saved().chapterTwo);expect(restoreChapterTwo(serializeChapterTwo(p)).delivery?.remaining).toBe(2);
 });
});
