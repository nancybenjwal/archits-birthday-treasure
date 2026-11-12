import {newLamps,affected,tap,undo,lit} from './lamps.mjs';
import {symbols,clues,hints,complete,wins,place} from './engine.mjs';
const $=id=>document.getElementById(id);
let doorSolved=false;
let slots=Array(5).fill(null),selected=null,playing=false,muted=false,hintCount=0,ctx;
const symbol=id=>symbols.find(s=>s.id===id);
$('clues').replaceChildren(...clues.map(c=>{const li=document.createElement('li');li.textContent=c;return li;}));
function draw(){
 const focus=document.activeElement?.id;
 $('slots').replaceChildren(...slots.map((id,i)=>{const b=document.createElement('button');b.id=`slot-${i}`;b.className='slot';b.disabled=playing||doorSolved;b.setAttribute('aria-label',`Slot ${i+1}: ${id?symbol(id).label:'khaali'}`);b.setAttribute('aria-pressed',String(selected?.slot===i));b.innerHTML=`<small>${i+1}</small><span aria-hidden="true">${id?symbol(id).icon:'＋'}</span><b>${id?symbol(id).label:'Khaali'}</b>`;b.onclick=()=>{if(selected){slots=place(slots,selected.id,i);selected=null;}else if(id)selected={id,slot:i};draw();};return b;}));
 $('symbols').replaceChildren(...symbols.map(s=>{const b=document.createElement('button');b.id=`symbol-${s.id}`;b.disabled=playing||doorSolved;b.setAttribute('aria-pressed',String(selected?.id===s.id));b.innerHTML=`<span aria-hidden="true">${s.icon}</span> ${s.label}`;b.onclick=()=>{selected=selected?.id===s.id?null:{id:s.id};draw();};return b;}));
 $('run').disabled=playing||doorSolved||!complete(slots);$('selection').textContent=selected?`${symbol(selected.id).label} selected — tap a slot.`:'Choose a symbol, then tap a slot.';
 if(focus)$(focus)?.focus({preventScroll:true});
}
function note(freq){if(muted)return;try{if(!ctx||ctx.state!=='running')return;const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;o.type='sine';o.frequency.value=freq;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.12,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.85);o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+.9);}catch{/* Visual sequence remains playable. */}}
const delay=ms=>new Promise(r=>setTimeout(r,ms));
$('run').onclick=async()=>{
 if(playing||!complete(slots))return;
 playing=true;selected=null;draw();$('success').hidden=true;$('door').classList.remove('open');$('door').setAttribute('aria-label','Closed moonlit doorway');
 try{if(!muted){ctx??=new (window.AudioContext||window.webkitAudioContext)();await ctx.resume();}}catch{/* Unsupported audio never blocks the visual phrase. */}
 for(let i=0;i<5;i++){const s=symbol(slots[i]);$('slot-'+i).classList.add('sounding');$('feedback').textContent=`Note ${i+1} / 5 · ${s.label}`;note(s.note);await delay(i===4?1100:650);$('slot-'+i).classList.remove('sounding');}
 if(wins(slots)){$('door').classList.add('open');$('door').setAttribute('aria-label','Open moonlit doorway');$('feedback').textContent='Sahi dhun, Pumba! 💙';await delay(matchMedia('(prefers-reduced-motion: reduce)').matches?0:550);doorSolved=true;$('success').hidden=false;$('door-edit').hidden=true;$('door-help').hidden=true;}else $('feedback').textContent='The door is still closed. Check the clues together and try again.';
 playing=false;draw();(doorSolved?$('enter'):$('run')).focus({preventScroll:true});
};
$('mute').onclick=()=>{muted=!muted;if(muted&&ctx)ctx.suspend().catch(()=>{});$('mute').setAttribute('aria-pressed',String(muted));$('mute').textContent=muted?'🔇':'🔊';$('mute').setAttribute('aria-label',muted?'Unmute sound':'Mute sound');$('mute').title=muted?'Unmute sound':'Mute sound';if(!muted&&playing)audioReady();};
$('hint').onclick=()=>{if(hintCount===hints.length)return;const li=document.createElement('li');li.textContent=hints[hintCount++];$('hints').append(li);$('hint').textContent=hintCount===hints.length?'Saare hints dikh gaye 💙':'Agla hint dikhao';$('hint').disabled=hintCount===hints.length;};
document.addEventListener('keydown',e=>{if(e.key==='Escape'){selected=null;draw();}});
draw();

let lampState=newLamps(),inspecting=false,previewIndex=null,celebration=false,flashTimer;
async function audioReady(){if(muted)return;try{ctx??=new (window.AudioContext||window.webkitAudioContext)();await ctx.resume();}catch{}}
function beat(){if(muted||ctx?.state!=='running')return;try{const t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();o.type='triangle';o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(65,t+.14);g.gain.setValueAtTime(.045,t);g.gain.exponentialRampToValueAtTime(.001,t+.19);o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+.2);}catch{}}
function previewLamp(i){if(lit(lampState)||lampState.history.length>=4)return;previewIndex=i;document.querySelectorAll('.lamp').forEach((b,n)=>b.classList.toggle('previewed',affected(i).includes(n)));$('preview').textContent=`Tapping Diya ${i+1} would switch Diyas ${affected(i).map(n=>n+1).join(', ').replace(/, ([^,]*)$/, ' and $1')} on or off. You still have ${4-lampState.history.length} ${4-lampState.history.length===1?'move':'moves'} left.`;}
function drawLamps(){
 const focus=document.activeElement?.id,done=lit(lampState),spent=lampState.history.length===4;
 previewIndex=null;
 $('preview').hidden=done||spent;
 $('preview').textContent='Turn on preview, then tap a diya to see which ones would change. Previewing is free.';
 $('moves').textContent=done?'All six diyas are lit 💙':`${4-lampState.history.length} ${4-lampState.history.length===1?'move':'moves'} left`;
 $('lamps').classList.toggle('all-lit',done);
 $('lamps').replaceChildren(...lampState.lamps.map((on,i)=>{const b=document.createElement('button');b.id=`lamp-${i}`;b.className=`lamp ${on?'lit':'unlit'}`;b.disabled=done||spent;b.setAttribute('aria-label',`Diya ${i+1}: ${on?'on':'off'}`);b.innerHTML=`<small>${i+1}</small><span class="flame" aria-hidden="true">${on?'🔥':'◇'}</span><span aria-hidden="true">🪔</span><b>${on?'On':'Off'}</b>`;b.onmouseenter=()=>previewLamp(i);b.onfocus=()=>previewLamp(i);b.onclick=async()=>{if(inspecting){previewLamp(i);return;}lampState=tap(lampState,i);previewIndex=null;drawLamps();const touched=affected(i);touched.forEach(n=>$('lamp-'+n).classList.add('toggled'));clearTimeout(flashTimer);flashTimer=setTimeout(()=>document.querySelectorAll('.toggled').forEach(b=>b.classList.remove('toggled')),450);if(lit(lampState))celebrate();};return b;}));
 $('undo').disabled=!lampState.history.length||done;$('inspect').disabled=done||spent;$('retry').hidden=!spent||done;
 $('lamp-feedback').textContent=spent&&!done?'Four moves used. Undo your last move or try again. 💛':'';
 $('lamp-success').hidden=!done;$('lamp-hint').hidden=done;
 if(done){$('lamp-success').append($('mute'));$('mute').hidden=false;}
 if(spent&&!done&&focus?.startsWith('lamp-'))$('undo').focus({preventScroll:true});
 else if(focus)$(focus)?.focus({preventScroll:true});
}
async function celebrate(){if(celebration)return;celebration=true;await audioReady();playing=true;for(const id of slots){beat();note(symbol(id).note);await delay(650);}playing=false;}
$('enter').onclick=()=>{if(!doorSolved)return;$('mute').hidden=true;$('act-one').hidden=true;$('act-two').hidden=false;drawLamps();$('lamp-title').focus();$('lamp-title').scrollIntoView({block:'start'});};
$('inspect').onclick=()=>{inspecting=!inspecting;$('inspect').setAttribute('aria-pressed',String(inspecting));$('preview').textContent=inspecting?'Turn on preview, then tap a diya to see which ones would change. Previewing is free.':'Preview is off. Tapping a diya uses one move.';if(!inspecting)document.querySelectorAll('.previewed').forEach(b=>b.classList.remove('previewed'));};
$('undo').onclick=()=>{lampState=undo(lampState);drawLamps();};
$('retry').onclick=()=>{lampState=newLamps();previewIndex=null;drawLamps();$('lamp-0').focus();};
