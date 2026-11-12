import {test} from 'node:test';
import assert from 'node:assert/strict';
import {boards} from './boards.mjs';
import {arrangements,attempt,initialBoard} from './engine.mjs';
import {newSession,specFor,begin,reply,advance,finish,stop,rotateTile,swapTiles,resetTiles,nextBoard,serialize,restore,editable,locked,shuffled} from './session.mjs';
const witnesses=boards.map(spec=>{const all=[...arrangements()];return {spec,trap:all.find(b=>{const r=attempt(b,spec);return r.outbound.ok&&!r.ok;}),win:all.find(b=>attempt(b,spec).ok)};});
function stateFor(id){const s=newSession(()=>0);s.cursor=s.order.indexOf(id);Object.assign(s,{board:initialBoard(specFor(s))});return s;}
function completeLeg(s){for(let i=0;i<1000&&s.status==='running';i++)s=advance(s);assert.notEqual(s.status,'running');return s;}
for(const {spec,trap,win} of witnesses){
 test(`${spec.id}: both failure stages charge once; Stop, edits, hints and handoff are free`,()=>{
  let s=stateFor(spec.id);const initial=[...s.board];s=begin(s);assert.ok(locked(s));assert.strictEqual(rotateTile(s,0),s);assert.strictEqual(swapTiles(s,0,1),s);s=stop(s);assert.equal(s.remaining,2);assert.deepEqual(s.board,initial);
  s=completeLeg(begin(s));assert.equal(s.remaining,1);assert.equal(s.status,'failed');assert.strictEqual(finish(s),s);assert.deepEqual(s.board,initial);
  s=rotateTile(s,0);assert.equal(s.remaining,1);s=swapTiles(s,0,1);assert.equal(s.remaining,1);s=resetTiles(s);assert.equal(s.remaining,1);
  s={...s,board:[...trap]};s=completeLeg(begin(s));assert.equal(s.status,'paused');assert.equal(s.remaining,1);assert.ok(locked(s));assert.strictEqual(rotateTile(s,0),s);assert.strictEqual(nextBoard(s),s);const snapshot=[...s.board];s=reply(s);assert.deepEqual(s.snapshot,snapshot);s=completeLeg(s);assert.equal(s.status,'exhausted');assert.equal(s.remaining,0);assert.strictEqual(finish(s),s);assert.strictEqual(begin(s),s);assert.strictEqual(rotateTile(s,0),s);
  const restored=restore(JSON.parse(JSON.stringify(serialize(s))));assert.equal(restored.status,'exhausted');assert.equal(restored.remaining,0);assert.deepEqual(restored.results,s.results);assert.deepEqual(restored.board,s.board);assert.deepEqual(restored.order,s.order);
 });
 test(`${spec.id}: success completes both journeys without spending a chance`,()=>{let s={...stateFor(spec.id),board:[...win]};s=completeLeg(begin(s));assert.equal(s.status,'paused');const saved=serialize(s);s=restore(saved);assert.equal(s.status,'paused');assert.ok(locked(s));assert.equal(s.remaining,2);s=completeLeg(reply(s));assert.equal(s.status,'complete');assert.equal(s.remaining,2);assert.equal(restore(serialize(s)).status,'complete');});
}
test('refresh while running stops for free and never reveals untravelled frames',()=>{let s=begin(newSession(()=>0));s=advance(s);const r=restore(serialize(s));assert.equal(r.status,'stopped');assert.equal(r.remaining,2);assert.equal(r.results.outbound.frames.length,s.index+1);assert.deepEqual(r.order,s.order);assert.deepEqual(r.board,s.board);});
test('failed trace scrub, hints and remaining chance survive refresh',()=>{let s=completeLeg(begin(newSession(()=>0)));s={...s,index:0,hintsUsed:2,selected:3};const r=restore(serialize(s));assert.equal(r.remaining,1);assert.equal(r.index,0);assert.equal(r.hintsUsed,2);assert.equal(r.selected,3);assert.deepEqual(r.results,s.results);});
test('deck deals each board once, reshuffles, avoids cycle-boundary repeat, and persists order',()=>{
 let seed=29;const rng=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);let s=newSession(rng),seen=[],previous=null;
 for(let i=0;i<60;i++){const id=specFor(s).id;if(i%3===0)assert.notEqual(id,previous);seen.push(id);s={...s,status:'exhausted',remaining:0};previous=id;const next=nextBoard(s,rng);assert.equal(next.remaining,2);assert.equal(next.notice,'new-board');s=restore(serialize(next),()=>{throw Error('Refresh must not reshuffle');});assert.deepEqual(s.order,next.order);assert.equal(s.cursor,next.cursor);}
 for(let i=0;i<seen.length;i+=3)assert.equal(new Set(seen.slice(i,i+3)).size,3);
});
test('malformed storage recovers safely; valid zero-chance storage never resets chances',()=>{for(const raw of [null,3,{}, {version:3,order:['bad']}])assert.equal(restore(raw,()=>0).remaining,2);const s={...newSession(()=>0),status:'exhausted',remaining:0};assert.equal(restore(serialize(s)).remaining,0);assert.equal(restore(serialize(s)).status,'exhausted');assert.equal(new Set(shuffled(()=>0,'chaand')).size,3);});
