import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Game } from "@/game/Game";
import { chapterTwo as C, rewardItem } from "@/game/content";
import { createInitialProgress, type Progress } from "@/game/useProgress";
import { createInitialChapterTwo, restoreChapterTwo, serializeChapterTwo, updateDelivery, solveDelivery } from "@/game/chapterTwo";
import { boards } from "@/game/reply/boards.mjs";
import * as D from "@/game/reply/session.mjs";
import { arrangements, attempt, journey, changedRouteTiles, initialBoard } from "@/game/reply/engine.mjs";
import { advanceRoute, routeClick as click, arrangeRoute, trapBoard, currentDelivery, completeRoundTrip, winningBoard } from "./route-helpers";
const key="pumba-progress-v1";
const saved=(): Progress=>JSON.parse(localStorage.getItem(key)!);
const ready=()=>({...createInitialProgress(),prologueComplete:true,started:true,solved:true,phraseAccepted:true,teaseAnswer:0,chapterComplete:true,viewedScreen:"room" as const,inventory:[rewardItem],activeChapter:2 as const});
function sessionFor(id:string){const s=D.newSession(()=>0);s.cursor=s.order.indexOf(id);s.board=initialBoard(D.specFor(s));return s;}
function mount(id=boards[0]!.id){localStorage.setItem(key,JSON.stringify({...ready(),chapterTwo:{...createInitialChapterTwo(),started:true,screen:"desk",delivery:sessionFor(id)}}));render(<Game/>);click(C.monitor.label);}
beforeEach(()=>localStorage.clear());afterEach(()=>{cleanup();vi.useRealTimers();vi.restoreAllMocks();});
describe("Shared playtested boards",()=>{
 for(const spec of boards)it(`${spec.id}: unique round trip and outbound edit difficulty`,()=>{
  let wins=0,min=Infinity,total=Infinity,traps=0;const routes=new Set<string>();let count=0;
  for(const board of arrangements()){count++;const r=attempt(board,spec);if(r.outbound.ok){const changed=changedRouteTiles(board,spec)!;expect(changed).toBeGreaterThanOrEqual(2);min=Math.min(min,changed);total=Math.min(total,board.filter((p,i)=>p!==spec.initial[i]).length);routes.add(r.outbound.route.join(','));if(!r.ok)traps++;}if(r.ok)wins++;}
  expect(count).toBe(15360);expect(wins).toBe(1);expect(routes.size).toBeGreaterThanOrEqual(3);expect(traps).toBeGreaterThan(0);expect(min).toBeGreaterThanOrEqual(2);expect(total).toBeLessThanOrEqual(3);expect(journey(spec.initial,'outbound',spec).ok).toBe(false);
 });
 it("charges each failed round trip once, never for Stop, and fairly cycles all three maps",()=>{
  let s=sessionFor(boards[0]!.id);s=D.stop(D.begin(s));expect(s.remaining).toBe(2);s=D.begin(s);while(s.status==='running')s=D.advance(s);expect(s.remaining).toBe(1);expect(D.finish(s)).toBe(s);
  const restored=D.restore(D.serialize(s));expect(restored.remaining).toBe(1);s=D.begin(restored);while(s.status==='running')s=D.advance(s);expect(s.status).toBe('exhausted');expect(D.restore(D.serialize(s)).remaining).toBe(0);
  const dealt:string[]=[];let previous='';for(let n=0;n<30;n++){if(n%3===0)expect(D.specFor(s).id).not.toBe(previous);previous=D.specFor(s).id;dealt.push(previous);s=D.nextBoard({...s,status:'exhausted',remaining:0},()=>.3);expect(s.remaining).toBe(2);}for(let n=0;n<30;n+=3)expect(new Set(dealt.slice(n,n+3)).size).toBe(3);
 });
 it("does not award on a forged completed flag or partial return trace",()=>{
  const s=sessionFor(boards[0]!.id),board=winningBoard(s);
  expect(solveDelivery({...createInitialChapterTwo(),delivery:{...s,board,status:'complete'}}).solved).toBe(false);
  let done=D.begin({...s,board});while(done.status==='running')done=D.advance(done);done=D.reply(done);while(done.status==='running')done=D.advance(done);
  const serialized=D.serialize(done);serialized.traceLengths.reply=1;
  const restored=restoreChapterTwo({routeVersion:2,started:true,screen:'puzzle',delivery:serialized});expect(restored.solved).toBe(false);expect(restored.delivery?.status).toBe('stopped');
 });
 it("migrates old unfinished boards and preserves earned legacy rewards and completion",()=>{
  expect(restoreChapterTwo({started:true,screen:'puzzle',routeVersion:1,board:['EW','NE','NS','NE','NW'],hintsUsed:3})).toMatchObject({delivery:null,hintsUsed:0,screen:'puzzle',routeVersion:2});
  for(const screen of ['success','complete'])expect(restoreChapterTwo({solved:true,complete:screen==='complete',screen,inventory:[C.reward,C.reward]})).toMatchObject({solved:true,screen,inventory:[C.reward]});
  const s=sessionFor(boards[0]!.id);const p={...createInitialChapterTwo(),delivery:{...s,board:winningBoard(s)}};expect(solveDelivery(p).solved).toBe(false);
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
