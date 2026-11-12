import {boards} from './boards.mjs';
const B=boards[0];
export const directions=['N','E','S','W'];
export const paths=['NE','ES','SW','NW','NS','EW'];
export const toCell=c=>'ABCD'.indexOf(c[0])+(Number(c[1])-1)*4;
export const coord=cell=>`${'ABCD'[cell%4]}${Math.floor(cell/4)+1}`;
export const sockets=B.sockets.map(toCell), fixed=Object.fromEntries(Object.entries(B.fixed).map(([cell,path])=>[toCell(cell),path]));
export const goomba=toCell(B.goomba),pumba=toCell(B.pumba),fork=toCell(B.fork);
export const arrows={outbound:B.outArrow,reply:B.replyArrow};
export const initialBoard=(spec=B)=>[...spec.initial];
export function layout(spec=B){return {sockets:spec.sockets.map(toCell),fixed:Object.fromEntries(Object.entries(spec.fixed).map(([cell,path])=>[toCell(cell),path])),goomba:toCell(spec.goomba),pumba:toCell(spec.pumba),fork:toCell(spec.fork),arrows:{outbound:spec.outArrow,reply:spec.replyArrow}};}
export const validBoard=b=>Array.isArray(b)&&b.length===6&&b.every(p=>paths.includes(p))&&b.filter(p=>p==='NS'||p==='EW').length===2;
export function rotate(path,cw=true){const next=[...path].map(d=>directions[(directions.indexOf(d)+(cw?1:3))%4]);return paths.find(p=>[...p].every(d=>next.includes(d)));}
/** Pure traversal shared by UI and exhaustive solver. No phase depends on visit counts. */
export function journey(board,phase='outbound',spec=B){
 const {sockets,fixed,goomba,pumba,fork,arrows}=layout(spec);
 const frames=[],seen=new Set();let cell=phase==='reply'?pumba:goomba,entry='';const target=phase==='reply'?goomba:pumba;
 const ports=cell=>{const i=sockets.indexOf(cell);return i<0?fixed[cell]:board[i];};
 const finish=reason=>({ok:reason==='delivered',reason,location:coord(cell),frames,route:frames.map(f=>f.cell),phase});
 if(!validBoard(board)||!['outbound','reply'].includes(phase))return finish('invalid');
 while(true){
  const state=`${cell}:${entry}`;if(seen.has(state)){frames.push({cell,entry});return finish('loop');}seen.add(state);frames.push({cell,entry});
  const con=ports(cell);if(!con)return finish('wall');if(entry&&!con.includes(entry))return finish('connection');
  // Reaching a destination counts only through a connected entrance.
  if(cell===target)return finish('delivered');
  const exit=cell===fork?arrows[phase]:[...con].find(d=>d!==entry);
  const d=directions.indexOf(exit);if(d<0)return finish('deadend');
  const x=cell%4+[0,1,0,-1][d],y=Math.floor(cell/4)+[-1,0,1,0][d];
  if(x<0||x>=4||y<0||y>=4)return finish('edge');
  cell=y*4+x;entry=directions[(d+2)%4];
 }
}
export function attempt(board,spec=B){const outbound=journey(board,'outbound',spec);const reply=outbound.ok?journey(board,'reply',spec):null;return {outbound,reply,ok:!!reply?.ok};}
export function* arrangements(){
 function* fill(choices,prefix=[]){if(prefix.length===6){yield prefix;return;}for(const path of choices[prefix.length])yield*fill(choices,[...prefix,path]);}
 for(let a=0;a<6;a++)for(let b=a+1;b<6;b++)yield*fill(Array.from({length:6},(_,i)=>i===a||i===b?['NS','EW']:['NE','ES','SW','NW']));
}

export function changedRouteTiles(board,spec=B){const result=journey(board,"outbound",spec);if(!result.ok)return null;const cells=new Set(result.route);return spec.sockets.reduce((n,cell,i)=>n+(cells.has(toCell(cell))&&board[i]!==spec.initial[i]?1:0),0);}
