import { act, fireEvent, screen, within } from "@testing-library/react";
import { vi } from "vitest";
import * as D from "@/game/reply/session.mjs";
import { arrangements, attempt, rotate } from "@/game/reply/engine.mjs";
import type { Path, Session } from "@/game/reply/types";
import { chapterTwo as C } from "@/game/content";
export const routeClick = (name: string | RegExp) => fireEvent.click((screen.queryByRole("dialog") ? within(screen.getByRole("dialog")) : screen).getAllByRole("button", { name })[0]!);
export function currentDelivery(): Session { return D.restore(JSON.parse(localStorage.getItem("pumba-progress-v1")!).chapterTwo.delivery); }
export function winningBoard(s:Session) { return [...arrangements()].find(board => attempt(board,D.specFor(s)).ok)!; }
export function trapBoard(s:Session) { return [...arrangements()].find(board => {const r=attempt(board,D.specFor(s));return r.outbound.ok&&!r.ok;})!; }
export function arrangeRoute(target?: Path[]) {
  const s=currentDelivery(), goal=target??winningBoard(s);
  const queue: [Path[], {i:number;cw?:boolean;j?:number}[]][]=[[s.board,[]]],seen=new Set([JSON.stringify(s.board)]);
  for(let at=0;at<queue.length;at++){
    const [board,moves]=queue[at]!;
    if(JSON.stringify(board)===JSON.stringify(goal)){
      for(const move of moves){routeClick(new RegExp(`^Tile ${move.i+1},`));if(move.j!==undefined){routeClick("Swap");routeClick(new RegExp(`^Tile ${move.j+1},`));}else routeClick(move.cw?/Rotate right/:/Rotate left/);}return;
    }
    const next:[Path[],{i:number;cw?:boolean;j?:number}][]=[];
    for(let i=0;i<6;i++){for(const cw of [true,false]){const n=[...board];n[i]=rotate(n[i]!,cw);next.push([n,{i,cw}]);}for(let j=i+1;j<6;j++){const n=[...board];[n[i],n[j]]=[n[j]!,n[i]!];next.push([n,{i,j}]);}}
    for(const [b,move]of next){const key=JSON.stringify(b);if(!seen.has(key)){seen.add(key);queue.push([b,[...moves,move]]);}}
  }
  throw Error("No edit sequence found");
}
export function advanceRoute() { for (let i = 0; i < 35; i++) act(() => vi.advanceTimersByTime(500)); }
export function completeRoundTrip() { routeClick(C.run); advanceRoute(); routeClick(C.replyButton); advanceRoute(); }
export function completedSession(s:Session): Session { s={...s,board:winningBoard(s)};s=D.begin(s);while(s.status==='running')s=D.advance(s);s=D.reply(s);while(s.status==='running')s=D.advance(s);return s; }
