import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {arrangements,simulate,initialBoard,rotate,coord} from './engine.mjs';
const all=[...arrangements()],wins=all.filter(b=>simulate(b).ok),counts={};
for(const board of all){const reason=simulate(board).reason;counts[reason]=(counts[reason]||0)+1;}
assert.equal(all.length,512);assert.equal(new Set(all.map(JSON.stringify)).size,512);assert.equal(wins.length,1);
const win=wins[0],shortcut=simulate(initialBoard());
assert.equal(shortcut.reason,'bridge');assert.equal(shortcut.location,'C3');assert.ok(shortcut.frames.at(-1).envelope);assert.ok(shortcut.frames.at(-1).collapsed);assert.equal(shortcut.crossings,1);
assert.equal(shortcut.frames.filter(f=>f.cell===15&&f.envelope).length,1);
assert.deepEqual(simulate(initialBoard()),shortcut);assert.equal(simulate(initialBoard()).frames[0].collapsed,false);
assert.equal(simulate(win,{disableSwitch:true}).reason,'gate');assert.equal(all.filter(b=>simulate(b,{disableSwitch:true}).ok).length,0);
assert.equal(simulate(win).crossings,1);
// Shortest edit sequence: either rotate 90 degrees or swap any pair; identical pieces have no IDs.
const queue=[[initialBoard(),[]]],seen=new Set([JSON.stringify(initialBoard())]);let moves;
for(let i=0;i<queue.length;i++){
 const [b,m]=queue[i];if(JSON.stringify(b)===JSON.stringify(win)){moves=m;break;}
 const next=[];for(let j=0;j<4;j++){for(const cw of [true,false]){const n=[...b];n[j]=rotate(n[j],cw);next.push([n,`Tile ${j+1}: rotate ${cw?'right':'left'}`]);}for(let k=j+1;k<4;k++){const n=[...b];[n[j],n[k]]=[n[k],n[j]];next.push([n,`Swap tiles ${j+1} and ${k+1}`]);}}
 for(const [b,move]of next){const key=JSON.stringify(b);if(!seen.has(key)){seen.add(key);queue.push([b,[...m,move]]);}}
}
const proof=`# SPOILERS — solution and exhaustive proof\n\nDo not open until after playtesting.\n\n## Layout\nFour editable sockets: A2 (1), B2 (2), D2 (3), A3 (4). Other cells: A1 gate ES, B1 inbox W, C2 switch EW, B3 fixed crossing NESW (straight through), C3 single-use bridge EW, D3 fork NSW (empty→S, carrying→W), B4 start N, D4 chit dead-end N. C1,D1,A4,C4 are walls.\n\n## Unique solved layout\n${win.map((p,i)=>`Tile ${i+1}: ${p}`).join('\n')}\n\n## Shortest edits from the starting board\n${moves.map((m,i)=>`${i+1}. ${m}`).join('\n')}\n\n## Winning route\n${simulate(win).frames.map(f=>coord(f.cell)).join(' → ')}\n\n## Tempting starting route\n${shortcut.frames.map(f=>coord(f.cell)).join(' → ')}\nCollects the chit, then fails at the collapsed bridge. The far-side step collapses the bridge, not entry onto it.\n\n## Proof\nExactly 512 distinct arrangements: 4 placements of the one straight × 2 straight orientations × 4³ corner orientations. Corners are indistinguishable; straights have only two distinct orientations.\nOutcome counts: ${JSON.stringify(counts)}. Exactly one win. Solver imports the same simulate() used by app.mjs. No separate movement implementation. Disabling switch activation yields zero wins; the solved arrangement then fails at the gate. A new simulation restores the bridge with the arrangement unchanged. Exact initial repeated results compare equal.\n\nThe only additional routing tile is a fixed crossover: it never turns or chooses a branch. The chit is a visibly marked turnaround dead-end. These rules allow both journeys on 4×4 without a second fork, larger board or mid-run editing. Four editable pieces replace five because the fork/bridge/crossing use space; all four are used in the winning route.\n\nFive-minute difficulty remains a human-playtesting target, not a solver result.\n`;
await writeFile(new URL('./SPOILERS.md',import.meta.url),proof);
console.log('PASS: 512 distinct arrangements; exactly one win. Shortcut collects chit before second-crossing failure; switch required; retry resets bridge. Solution written only to SPOILERS.md.');
