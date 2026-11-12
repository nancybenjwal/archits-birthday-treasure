import {layout,coord} from './engine.mjs';
import * as S from './session.mjs';
const $=id=>document.getElementById(id),glyph={N:'↑',E:'→',S:'↓',W:'←'};
let s;try{s=S.restore(JSON.parse(localStorage.getItem(S.storageKey)));}catch{s=S.newSession();}let timer=null,lastPresentation='';
function save(){try{localStorage.setItem(S.storageKey,JSON.stringify(S.serialize(s)));}catch{}}
function commit(next){s=next;save();render();}
const messages={connection:'Baby, next tile ki opening yahan connect nahi ho rahi. Same arrangement mein dono journeys sochni thi. 💙',wall:'Yahan wall hai, baby. Reply ke liye bhi raasta banana padega. 💙',edge:'Board ke bahar chit nahi bhej sakte, Pumba. 😂',deadend:'Yahan exit nahi bacha, baby. Route ko phir se trace karo. 💛',loop:'Hum isi direction se yahan phir aa gaye, baby. Is route mein loop hai. 💙',invalid:'Tiles ko check karke phir try karo, baby.'};
function choose(i){if(!S.editable(s))return;if(s.swapping&&s.selected!==null&&s.selected!==i)commit({...S.swapTiles(s,s.selected,i),selected:i});else commit({...s,selected:i});}
function pathSvg(path){return `<svg class="path" viewBox="0 0 100 100" aria-hidden="true">${[...path].map(d=>`<line x1="50" y1="50" x2="${{N:50,E:100,S:50,W:0}[d]}" y2="${{N:0,E:50,S:100,W:50}[d]}"/>`).join('')}</svg>`;}
function feedback(){
 if(s.status==='failed')return 'Bubu, Pikachu yahan atak gaya. Ek chance aur hai… zara raasta trace karke dekho? 👀';
 if(s.status==='exhausted')return '';
 if(s.status==='complete')return 'Aa gaya tumhara jawaab, Pumba. Ab ye wali chit main apne paas rakhungi. 💙';
 if(s.status==='paused')return 'Pehli chit deliver ho gayi. Tiles locked hain—ab reply ki baari. 💙';
 if(s.status==='running')return s.phase==='outbound'?'Goomba ki sealed chit leke Pikachu chal padi… 💌':'Ab Pumba ka reply Goomba ke paas… 💙';
 if(s.status==='stopped')return 'Stopped. Chance nahi gaya, baby. Tumhare tiles wahi hain—dono journeys phir plan kar lo. 💛';
 return 'Dono journeys ka plan bana lo, baby. Editing aur hints free hain. 💛';
}
function render(){
 const spec=S.specFor(s),{sockets,fixed,goomba,pumba,fork,arrows}=layout(spec),{board,phase,index,results,selected}=s;
 const exhausted=s.status==='exhausted',failureResult=results[s.failedPhase??phase];
 const current=results[phase],frame=current?.frames[index]??{cell:goomba};
 const failedCell=exhausted?failureResult?.frames.at(-1)?.cell:s.status==='failed'&&s.failedPhase===phase&&!current?.ok&&index===current?.frames.length-1?frame.cell:null;
 const presentation=`${spec.id}:${s.cycle}:${s.status}`;
 if(presentation!==lastPresentation){$('history').open=false;lastPresentation=presentation;}
 $('active-controls').hidden=exhausted;$('chances').hidden=exhausted;$('reset').hidden=exhausted;
 $('history-label').textContent=exhausted?'Aakhri raasta dekhein':'Raasta phir dekhein';
 $('failure-detail').hidden=!['failed','exhausted'].includes(s.status)||!failureResult;
 $('failure-detail').textContent=failureResult?`${failureResult.location}: ${messages[failureResult.reason]??'Route ko check karo, baby.'}${failureResult.reason==='connection'?` Entry side: ${failureResult.frames.at(-1)?.entry}.`:''}`:'';

 const focused=document.activeElement?.dataset.socket;
 $('board-name').textContent=spec.name;$('chances').textContent=`${s.remaining} ${s.remaining===1?'chance':'chances'} baaki 💛`;
 $('board-notice').hidden=true;$('board-notice').textContent='';
 $('board').replaceChildren(...Array.from({length:16},(_,cell)=>{
  const i=sockets.indexOf(cell),path=i<0?fixed[cell]??'':board[i],isGoomba=cell===goomba,isPumba=cell===pumba,isFork=cell===fork,e=document.createElement(i<0?'div':'button');
  e.className=`cell ${path?'':'wall'} ${isGoomba?'goal-goomba':''} ${isPumba?'goal-pumba':''} ${isFork?'fork':''} ${selected===i&&selected!==null?'selected':''} ${current?.frames.slice(0,index+1).some(f=>f.cell===cell)?'visited':''} ${frame.cell===cell?'current':''} ${failedCell===cell?'failed':''}`;
  const label=isGoomba?'Goomba 🏠':isPumba?'Pumba 📮':isFork?'Fork':i<0?(path?'🔒 Fixed':'Wall'):'①②③④⑤⑥'[i];
  e.innerHTML=`<span class="coordinate">${coord(cell)}</span>${pathSvg(path)}${isGoomba||isPumba?`<span class="icon" aria-hidden="true">${isGoomba?'💗':'💙'}</span>`:''}${isFork?`<span class="fork-arrows" aria-hidden="true"><span class="phase-arrow ${phase==='outbound'?'active':''}">💌 ${glyph[arrows.outbound]}</span><span class="phase-arrow reply ${phase==='reply'?'active':''}">💙 ${glyph[arrows.reply]}</span></span>`:''}<span class="label">${label}</span>${frame.cell===cell?'<span class="courier" role="img" aria-label="Pikachu"><img src="/pikachu.png" alt=""></span>':''}${failedCell===cell?'<span class="failure-mark" aria-hidden="true">✕</span>':''}`;
  e.setAttribute('aria-label',i<0?`${coord(cell)}, ${label}${isFork?`, Goomba ki chit ${arrows.outbound}, Pumba ka reply ${arrows.reply}`:''}`:`Tile ${i+1}, ${coord(cell)}, ${path}`);
  if(i>=0){e.type='button';e.dataset.socket=i;e.disabled=!S.editable(s);e.setAttribute('aria-pressed',String(selected===i));e.onclick=()=>choose(i);}return e;
 }));
 if(focused!==undefined&&S.editable(s))document.querySelector(`[data-socket="${focused}"]`)?.focus({preventScroll:true});
 $('state').textContent=`${phase==='outbound'?'Goomba ki chit 💌':'Pumba ka reply 💙'} · ${coord(frame.cell)} · ${S.locked(s)?'🔒 Tiles locked':s.remaining===0?'Aakhri raasta dekh lo, Pumba':s.status==='complete'?'Puzzle complete 💙':'Tiles editable'}${s.outboundDelivered?' · First chit delivered ✓':''}`;
 $('selection').textContent=S.locked(s)?'🔒 Same arrangement for both journeys':s.remaining===0?'Do chances ho gaye — arrangement stays for review':selected===null?'Tap a numbered tile':`Selected: tile ${selected+1} (${coord(sockets[selected])})`;
 $('left').disabled=$('right').disabled=$('swap').disabled=!S.editable(s)||selected===null||s.swapping;
 $('swap-note').hidden=!s.swapping;$('cancel').disabled=!S.editable(s);$('run').disabled=!S.editable(s)||s.swapping;$('stop').disabled=!S.locked(s);$('reset').disabled=!S.editable(s);$('reply').disabled=s.status!=='paused';$('handoff').hidden=s.status!=='paused';
 $('feedback').className=`feedback ${s.status==='complete'?'success':''} ${['failed','exhausted'].includes(s.status)?'failed-route':''}`;$('feedback').textContent=feedback();
 $('next-board-panel').hidden=s.status!=='exhausted';
 $('history').hidden=S.locked(s)||!results.outbound;$('view-outbound').setAttribute('aria-pressed',String(phase==='outbound'));$('view-reply').setAttribute('aria-pressed',String(phase==='reply'));$('view-reply').disabled=!results.reply;
 $('step').max=Math.max(0,(current?.frames.length??1)-1);$('step').value=index;$('step-label').textContent=`${index+1} / ${current?.frames.length??1}`;
 $('trail').replaceChildren(...(current?.frames??[]).map((f,i)=>{const li=document.createElement('li'),b=document.createElement('button');b.textContent=coord(f.cell);b.setAttribute('aria-label',`Trace step ${i+1}: ${coord(f.cell)}`);b.setAttribute('aria-current',String(i===index));b.onclick=()=>commit({...s,index:i});li.append(b);return li;}));
 $('hints').replaceChildren(...spec.hints.slice(0,s.hintsUsed).map((text,i)=>{const p=document.createElement('p');p.textContent=`${i+1}. ${text}`;return p;}));$('hint').disabled=s.hintsUsed===3;$('hint').textContent=s.hintsUsed===3?'Bas, teen hints. Tum kar loge. 💙':'A little hint?';
 $('fork-rule').textContent=`Goomba ki chit 💌 ${glyph[arrows.outbound]}; Pumba ka reply 💙 ${glyph[arrows.reply]}`;
}
function animate(next){clearTimeout(timer);commit(next);if(s.status!=='running')return;const token=`${s.cycle}:${s.cursor}:${s.serial}:${s.phase}`;const delay=()=>matchMedia('(prefers-reduced-motion: reduce)').matches?130:430;const tick=()=>{if(s.status!=='running'||`${s.cycle}:${s.cursor}:${s.serial}:${s.phase}`!==token)return;commit(S.advance(s));if(s.status==='running')timer=setTimeout(tick,delay());else if(s.status==='paused')$('reply').focus();};timer=setTimeout(tick,delay());}
$('left').onclick=()=>commit(S.rotateTile(s,s.selected,false));$('right').onclick=()=>commit(S.rotateTile(s,s.selected,true));
$('swap').onclick=()=>{if(S.editable(s)&&s.selected!==null)commit({...s,swapping:true});};$('cancel').onclick=()=>{if(S.editable(s))commit({...s,swapping:false});};
$('run').onclick=()=>{if(S.editable(s)&&!s.swapping)animate(S.begin(s));};$('reply').onclick=()=>{if(s.status==='paused')animate(S.reply(s));};$('stop').onclick=()=>{clearTimeout(timer);commit(S.stop(s));};
$('step').oninput=e=>commit({...s,index:Number(e.target.value)});
for(const name of ['outbound','reply'])$('view-'+name).onclick=()=>{if(!S.locked(s)&&s.results[name])commit({...s,phase:name,index:0});};
$('hint').onclick=()=>commit({...s,hintsUsed:Math.min(3,s.hintsUsed+1)});
$('reset').onclick=()=>{if(S.editable(s)&&confirm('Restore only this board’s starting tiles? Chances and hints will stay unchanged.'))commit(S.resetTiles(s));};
$('next-board').onclick=()=>{if(s.status!=='exhausted')return;clearTimeout(timer);$('help').open=false;$('hint-panel').open=false;commit(S.nextBoard(s));$('board-name').focus();};
window.addEventListener('pagehide',()=>{clearTimeout(timer);save();});save();render();
