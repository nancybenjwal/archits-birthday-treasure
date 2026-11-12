import {boards} from './boards.mjs';
import {initialBoard,validBoard,journey,rotate} from './engine.mjs';
export const storageKey='pumba-reply-deck-v1';
const ids=boards.map(b=>b.id);
export const specFor=s=>boards.find(b=>b.id===s.order[s.cursor]);
export const locked=s=>s.status==='running'||s.status==='paused';
export const editable=s=>!locked(s)&&s.remaining>0&&s.status!=='complete';
export function shuffled(rng=Math.random,previous=null){const order=[...ids];for(let i=order.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[order[i],order[j]]=[order[j],order[i]];}if(order[0]===previous){const j=1+Math.floor(rng()*2);[order[0],order[j]]=[order[j],order[0]];}return order;}
function fresh(spec){return {board:initialBoard(spec),remaining:2,status:'editing',phase:'outbound',results:{outbound:null,reply:null},index:0,snapshot:null,hintsUsed:0,selected:null,swapping:false,serial:0,charged:null,outboundDelivered:false,notice:'initial',failedPhase:null};}
export function newSession(rng=Math.random){const order=shuffled(rng);return {version:3,order,cursor:0,cycle:1,...fresh(boards.find(b=>b.id===order[0]))};}
export function nextBoard(s,rng=Math.random){if(s.status!=='exhausted'||s.remaining!==0)return s;const end=s.cursor===2;const order=end?shuffled(rng,s.order[s.cursor]):[...s.order],cursor=end?0:s.cursor+1;return {version:3,order,cursor,cycle:s.cycle+(end?1:0),...fresh(boards.find(b=>b.id===order[cursor])),notice:'new-board'};}
function cleared(s,board){return {...s,board:[...board],status:'editing',phase:'outbound',results:{outbound:null,reply:null},index:0,snapshot:null,swapping:false,outboundDelivered:false,notice:'ready',failedPhase:null};}
export function rotateTile(s,index,cw=true){if(!editable(s)||!Number.isInteger(index)||index<0||index>=6)return s;const board=[...s.board];board[index]=rotate(board[index],cw);return cleared(s,board);}
export function swapTiles(s,a,b){if(!editable(s)||![a,b].every(i=>Number.isInteger(i)&&i>=0&&i<6))return s;const board=[...s.board];[board[a],board[b]]=[board[b],board[a]];return cleared(s,board);}
export function resetTiles(s){return editable(s)?cleared(s,initialBoard(specFor(s))):s;}
export function begin(s){if(!editable(s)||s.swapping)return s;return {...s,status:'running',phase:'outbound',snapshot:[...s.board],results:{outbound:journey(s.board,'outbound',specFor(s)),reply:null},index:0,serial:s.serial+1,charged:null,outboundDelivered:false,notice:'moving',failedPhase:null};}
export function reply(s){if(s.status!=='paused')return s;return {...s,status:'running',phase:'reply',results:{...s.results,reply:journey(s.snapshot,'reply',specFor(s))},index:0,notice:'moving'};}
export function advance(s){if(s.status!=='running')return s;const result=s.results[s.phase];if(s.index+1<result.frames.length){const next={...s,index:s.index+1};return next.index===result.frames.length-1?finish(next):next;}return finish(s);}
export function finish(s){if(s.status!=='running')return s;const result=s.results[s.phase];if(s.index!==result.frames.length-1)return s;if(!result.ok){const remaining=Math.max(0,s.remaining-(s.charged===s.serial?0:1));return {...s,remaining,charged:s.serial,status:remaining===0?'exhausted':'failed',notice:'failure',failedPhase:s.phase};}return s.phase==='outbound'?{...s,status:'paused',outboundDelivered:true,notice:'paused'}:{...s,status:'complete',notice:'complete'};}
export function stop(s){if(!locked(s))return s;const results={...s.results};if(s.status==='running')results[s.phase]={...results[s.phase],frames:results[s.phase].frames.slice(0,s.index+1)};return {...s,results,status:'stopped',notice:'stopped'};}
export function serialize(s){const traceLengths={};for(const phase of ['outbound','reply'])if(s.results[phase])traceLengths[phase]=s.status==='running'&&s.phase===phase?s.index+1:s.results[phase].frames.length;const {results,...data}=s;return {...data,traceLengths};}
export function restore(value,rng=Math.random){
 if(!value||value.version!==3||!Array.isArray(value.order)||value.order.length!==3||new Set(value.order).size!==3||!value.order.every(id=>ids.includes(id))||!Number.isInteger(value.cursor)||value.cursor<0||value.cursor>2)return newSession(rng);
 const s={...newSession(()=>0),order:[...value.order],cursor:value.cursor,cycle:Number.isInteger(value.cycle)&&value.cycle>0?value.cycle:1};const spec=specFor(s);Object.assign(s,fresh(spec));
 s.board=validBoard(value.board)?[...value.board]:initialBoard(spec);s.remaining=[0,1,2].includes(value.remaining)?value.remaining:2;s.hintsUsed=Number.isInteger(value.hintsUsed)?Math.max(0,Math.min(3,value.hintsUsed)):0;
 s.serial=Number.isSafeInteger(value.serial)&&value.serial>=0?value.serial:0;s.charged=value.charged===s.serial?s.serial:null;s.phase=value.phase==='reply'?'reply':'outbound';s.selected=Number.isInteger(value.selected)&&value.selected>=0&&value.selected<6?value.selected:null;
 s.failedPhase=['outbound','reply'].includes(value.failedPhase)?value.failedPhase:null;
 s.notice=['initial','new-board','ready','failure','stopped','paused','complete','moving'].includes(value.notice)?value.notice:'ready';
 const statuses=['editing','running','paused','failed','exhausted','stopped','complete'];s.status=statuses.includes(value.status)?value.status:'editing';s.outboundDelivered=value.outboundDelivered===true;
 if(validBoard(value.snapshot)&&JSON.stringify(value.snapshot)===JSON.stringify(s.board)){
  s.snapshot=[...value.snapshot];for(const phase of ['outbound','reply']){const length=value.traceLengths?.[phase];if(Number.isInteger(length)&&length>0){const result=journey(s.snapshot,phase,spec);s.results[phase]={...result,frames:result.frames.slice(0,length)};}}
 }
 if(!s.results[s.phase]){s.status='editing';s.phase='outbound';s.index=0;s.outboundDelivered=false;}else{s.index=Number.isInteger(value.index)?Math.max(0,Math.min(value.index,s.results[s.phase].frames.length-1)):0;}
 // Reload never replays a callback or charges an interrupted attempt.
 if(s.status==='running'){s.status='stopped';s.notice='stopped';}
 if(s.status==='paused'&&!s.results.outbound?.ok){s.status='stopped';s.notice='stopped';}
 if(s.remaining===0&&s.status!=='complete'){s.status='exhausted';s.notice='failure';}
 return s;
}
