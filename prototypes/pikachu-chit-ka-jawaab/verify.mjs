import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {boards} from './boards.mjs';
import {attempt,arrangements,initialBoard,rotate,coord,journey,changedRouteTiles} from './engine.mjs';
const all=[...arrangements()];assert.equal(all.length,15360);assert.equal(new Set(all.map(JSON.stringify)).size,15360);
const proof=['# SPOILERS — three-board Chit ka jawaab deck','Do not open before playtesting. The page/server never serves this file.'];
function canonicalMap(spec){
 const variants=[];
 for(const flip of [false,true])for(let turns=0;turns<4;turns++){
  const transform=(x,y)=>{if(flip)x=3-x;for(let i=0;i<turns;i++)[x,y]=[3-y,x];return [x,y];};
  const cell=c=>{const [x,y]=transform(c.charCodeAt(0)-65,Number(c[1])-1);return `${'ABCD'[x]}${y+1}`;};
  const port=p=>[...p].map(d=>{let [x,y]={N:[0,-1],E:[1,0],S:[0,1],W:[-1,0]}[d];if(flip)x=-x;for(let i=0;i<turns;i++)[x,y]=[-y,x];return Object.entries({N:[0,-1],E:[1,0],S:[0,1],W:[-1,0]}).find(([,v])=>v[0]===x&&v[1]===y)[0];}).sort().join('');
  variants.push(JSON.stringify({g:cell(spec.goomba),p:cell(spec.pumba),fork:cell(spec.fork),out:port(spec.outArrow),reply:port(spec.replyArrow),fixed:Object.entries(spec.fixed).map(([c,p])=>[cell(c),port(p)]).sort(),sockets:spec.sockets.map(cell).sort()}));
 }return variants.sort()[0];
}
const routeSignatures=new Set(),geometries=new Set();
for(const spec of boards){
 const wins=[],outboundRoutes=new Map(),firstSuccess=[],counts={};let min=Infinity,minTotal=Infinity,witness;
 assert.equal(journey(initialBoard(spec),'outbound',spec).ok,false);
 for(const board of all){
  const result=attempt(board,spec);const category=result.outbound.ok?`reply:${result.reply.reason}`:`outbound:${result.outbound.reason}`;counts[category]=(counts[category]??0)+1;
  if(result.outbound.ok){const changed=changedRouteTiles(board,spec);assert.ok(changed>=2,`${spec.id}: outbound cannot be too easy`);min=Math.min(min,changed);firstSuccess.push(board);const total=board.filter((p,i)=>p!==spec.initial[i]).length;minTotal=Math.min(minTotal,total);if(!witness&&changed<=3&&total<=3)witness={board,changed,total};const route=result.outbound.route.map(coord).join(' → ');if(!outboundRoutes.has(route))outboundRoutes.set(route,{board,result});}
  if(result.ok)wins.push(board);
 }
 assert.ok(outboundRoutes.size>=3);assert.equal(wins.length,1);assert.ok(min===2||min===3);assert.ok(minTotal===2||minTotal===3);assert.ok(witness);
 const trap=firstSuccess.find(b=>!attempt(b,spec).ok);assert.ok(trap);assert.ok(attempt(trap,spec).outbound.ok);assert.equal(attempt(trap,spec).reply.ok,false);
 const win=attempt(wins[0],spec);routeSignatures.add(win.outbound.route.join(','));geometries.add(canonicalMap(spec));
 const q=[[initialBoard(spec),[]]],seen=new Set([JSON.stringify(initialBoard(spec))]);let moves;
 for(let at=0;at<q.length;at++){const [b,m]=q[at];if(JSON.stringify(b)===JSON.stringify(wins[0])){moves=m;break;}const next=[];for(let i=0;i<6;i++){for(const cw of [true,false]){const n=[...b];n[i]=rotate(n[i],cw);next.push([n,`Rotate tile ${i+1} ${cw?'right':'left'}`]);}for(let j=i+1;j<6;j++){const n=[...b];[n[i],n[j]]=[n[j],n[i]];next.push([n,`Swap tiles ${i+1} and ${j+1}`]);}}for(const [b,a]of next){const key=JSON.stringify(b);if(!seen.has(key)){seen.add(key);q.push([b,[...m,a]]);}}}
 proof.push(`## ${spec.name} (${spec.id})\nFixed map: ${JSON.stringify({goomba:spec.goomba,pumba:spec.pumba,fork:spec.fork,outArrow:spec.outArrow,replyArrow:spec.replyArrow,fixed:spec.fixed,sockets:spec.sockets})}\n\nExactly one round-trip winner in 15,360 visually distinct arrangements. ${outboundRoutes.size} actual outbound cell sequences. First delivery minimum: **${min} distinct changed tiles on its route**. Route comparison uses a Set of visited socket cells; rotations of the same tile count once and unused-tile changes do not count.\nZero edits fail before Pumba: ${journey(initialBoard(spec),'outbound',spec).reason} at ${journey(initialBoard(spec),'outbound',spec).location}.\n\nSolved tile paths: ${wins[0].join(', ')}\nShortest edits:\n${moves.map((m,i)=>`${i+1}. ${m}`).join('\n')}\n\nWinning outgoing: ${win.outbound.route.map(coord).join(' → ')}\nWinning reply: ${win.reply.route.map(coord).join(' → ')}\n\nFirst-delivery witness with ${witness.changed} changed route tiles (${witness.total} total changed tiles): ${witness.board.join(', ')}\nRoute: ${journey(witness.board,'outbound',spec).route.map(coord).join(' → ')}\n\nTempting first-success/return-failure arrangement: ${trap.join(', ')}\nOutbound: ${attempt(trap,spec).outbound.route.map(coord).join(' → ')}\nReply: ${attempt(trap,spec).reply.route.map(coord).join(' → ')}; fails ${attempt(trap,spec).reply.reason} at ${attempt(trap,spec).reply.location}.\n\nEvery distinct outbound route, represented once:\n${[...outboundRoutes].map(([r,e],i)=>`${i+1}. ${r}; representative tiles ${e.board.join(', ')}`).join('\n')}\n\nOutcome counts: ${JSON.stringify(counts)}.`);
 console.log(`PASS ${spec.name}: 15,360 arrangements, ${outboundRoutes.size} outbound routes, one round-trip winner; minimum ${min} changed route tiles (${minTotal} total in a minimal witness); zero edits fail; failed-return witness exists.`);
}
assert.equal(routeSignatures.size,3);assert.equal(geometries.size,3);
proof.push('## Counting and reproducibility\nEach map enumerates choose(6,2) × 2² × 4⁴ = 15,360 configurations. Identical pieces have no IDs; equivalent straight rotations have only two states. UI and solver call the same journey()/attempt() engine. All three fixed maps differ even after whole-board rotation/reflection, and all three winning outbound cell sequences differ. Session/chance/deck/refresh rules have separate automated tests in session.test.mjs. Difficulty still needs Nancy’s human playtest.');
await writeFile(new URL('./SPOILERS.md',import.meta.url),proof.join('\n\n'));
console.log('PASS: three distinct fixed maps and winning routes. Exact layouts, edit sequences and witnesses written only to SPOILERS.md.');
