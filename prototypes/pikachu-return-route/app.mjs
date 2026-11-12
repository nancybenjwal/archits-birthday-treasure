import {sockets,fixed,features,coord,initialBoard,validBoard,rotate,simulate} from './engine.mjs';
const $=id=>document.getElementById(id),key='pumba-route-lab-v1';
let board=initialBoard(),hintsUsed=0,selected=null,swapping=false,attempt=null,index=0,running=false,timer=null,stopped=false;
try{const saved=JSON.parse(localStorage.getItem(key));if(saved?.version===1&&validBoard(saved.board)){board=[...saved.board];hintsUsed=Number.isInteger(saved.hints)?Math.max(0,Math.min(3,saved.hints)):0;}}catch{}
const hints=[
 'Baby, sirf chit tak ka route mat dekho. Fork par chit ke saath aane ke baad ka raasta ungli se trace karo. 💛',
 'Fork ke dono printed arrows alag hain. Socho: bridge ko chit lene jaate hue kharch karna hai, ya waapas aate hue?',
 'Switch wali side ko empty-paws journey ke liye investigate karo. Return par crossing tumhe seedha gate ki taraf le jaa sakti hai. Ab straights aur corners ki jagah check karo. 💛',
];
const messages={bridge:'Chit toh mil gayi, baby… ab waapas kaise aaoge? 💛 Bridge pehle hi collapse ho chuka hai. Trace ko peeche karke dekho.',gate:'Gate abhi band hai, baby. Pehle switch tak pahunchna hoga. 💛',connection:'Yahan dono edges nahi mil rahe, Pumba. Entry aur exit check karo. 💛',wall:'Idhar wall hai, baby. Route ko ek aur look do. 💛',edge:'Board ke bahar delivery nahi hoti, baby. 😂💛',loop:'Pumba, hum isi state mein phir aa gaye. Route ko ek nayi direction chahiye. 💛',missing:'Inbox mil gaya, par Goomba ki chit reh gayi, baby. 💛',invalid:'Tiles ko reset karke dobara try karo, baby.',delivered:'Chit pahunch gayi, mere clever Pumba! 💛 Waapas ka raasta bhi socha tumne. Goomba approves. 😌'};
function save(){try{localStorage.setItem(key,JSON.stringify({version:1,board,hints:hintsUsed}));}catch{}}
function clear(){attempt=null;index=0;stopped=false;$('feedback').textContent='Arrangement ready. Jab chaaho, dobara run karo. 💛';}
function stop(){clearTimeout(timer);timer=null;running=false;if(attempt)attempt={...attempt,frames:attempt.frames.slice(0,index+1)};stopped=true;$('feedback').textContent='Stopped. Tiles wahi hain, baby. Naya Run bridge restore karega. 💛';render();}
function choose(i){if(running)return;if(swapping&&selected!==null&&selected!==i){[board[selected],board[i]]=[board[i],board[selected]];swapping=false;clear();save();}selected=i;render();}
function svg(path){return `<svg class="path" viewBox="0 0 100 100" aria-hidden="true">${[...path].map(d=>`<line x1="50" y1="50" x2="${{N:50,E:100,S:50,W:0}[d]}" y2="${{N:0,E:50,S:100,W:50}[d]}"/>`).join('')}</svg>`;}
const names={start:'Start ↑',chit:'Chit ↩',fork:'Fork',crossing:'Straight through',bridge:'Bridge',switch:'Switch',gate:'Gate',inbox:'Inbox'};
function render(){
 const f=attempt?.frames[index]??{cell:13,envelope:false,gate:false,collapsed:false};
 const failure=attempt&&!running&&!stopped&&!attempt.ok&&index===attempt.frames.length-1;
 const focused=document.activeElement?.dataset.socket;
 $('board').replaceChildren(...Array.from({length:16},(_,cell)=>{
  const socket=sockets.indexOf(cell),feature=features[cell],path=socket<0?fixed[cell]??'':board[socket],e=document.createElement(socket<0?'div':'button');
  e.className=`cell ${path?'':'wall'} ${socket===selected&&selected!==null?'selected':''} ${feature??''} ${feature==='bridge'&&f.collapsed?'collapsed':''} ${feature==='gate'&&!f.gate?'closed':''} ${attempt?.frames.slice(0,index+1).some(p=>p.cell===cell)?'visited':''} ${f.cell===cell?'current':''} ${failure&&f.cell===cell?'failed':''}`;
  let label=socket<0?(names[feature]??(path?'🔒 Fixed':'Wall')):`${'①②③④'[socket]}`;
  if(feature==='gate')label=f.gate?'Gate open':'Gate closed';if(feature==='bridge'&&f.collapsed)label='Collapsed';if(feature==='chit'&&f.envelope)label='Chit ✓';
  const icons={chit:f.envelope?'✓':'✉',switch:f.gate?'⚡✓':'⚡',gate:f.gate?'🔓':'🔒',inbox:'💛'};
  e.innerHTML=`<span class="coordinate">${coord(cell)}</span>${svg(path)}${icons[feature]?`<span class="icon" aria-hidden="true">${icons[feature]}</span>`:''}${feature==='fork'?'<span class="fork-arrows" aria-hidden="true">empty ↓<br>✉ ←</span>':''}<span class="label">${label}</span>${f.cell===cell?'<span class="courier" role="img" aria-label="Pikachu"><img src="/pikachu.png" alt=""></span>':''}${failure&&f.cell===cell?'<span class="failure-mark" aria-hidden="true">✕</span>':''}`;
  e.setAttribute('aria-label',socket<0?`${coord(cell)}, ${label}${feature==='fork'?', empty paws south, carrying chit west':''}${feature==='crossing'?', never turn':''}`:`Tile ${socket+1}, ${coord(cell)}, ${path}`);
  if(socket>=0){e.type='button';e.dataset.socket=socket;e.disabled=running;e.setAttribute('aria-pressed',String(selected===socket));e.onclick=()=>choose(socket);}
  return e;
 }));
 if(focused!==undefined&&!running)document.querySelector(`[data-socket="${focused}"]`)?.focus({preventScroll:true});
 $('state').textContent=`Chit: ${f.envelope?'collected ✉':'waiting'} · Switch: ${f.gate?'on':'off'} · Gate: ${f.gate?'open':'closed'} · Bridge: ${f.collapsed?'collapsed':'intact'}${attempt?' · '+coord(f.cell):''}`;
 $('selection').textContent=selected===null?'Tap a numbered tile':`Selected: tile ${selected+1} (${coord(sockets[selected])})`;
 $('left').disabled=$('right').disabled=$('swap').disabled=running||selected===null||swapping;
 $('swap-note').hidden=!swapping;$('cancel').disabled=running;$('run').disabled=running||swapping;$('stop').disabled=!running;$('reset').disabled=running;
 $('review').hidden=!attempt||running;$('step').max=Math.max(0,(attempt?.frames.length??1)-1);$('step').value=index;$('step-label').textContent=`${index+1} / ${attempt?.frames.length??1}`;
 $('trail').replaceChildren(...(attempt?.frames??[]).map((f,i)=>{const li=document.createElement('li'),b=document.createElement('button');b.textContent=coord(f.cell);b.setAttribute('aria-label',`Trace step ${i+1}: ${coord(f.cell)}`);b.setAttribute('aria-current',String(i===index));b.onclick=()=>{index=i;render();};li.append(b);return li;}));
 $('hints').replaceChildren(...hints.slice(0,hintsUsed).map((text,i)=>{const p=document.createElement('p');p.textContent=`${i+1}. ${text}`;return p;}));$('hint').disabled=hintsUsed===3;$('hint').textContent=hintsUsed===3?'Bas, teen hints. Tum kar loge. 💛':'A little hint?';
}
$('left').onclick=()=>{board[selected]=rotate(board[selected],false);clear();save();render();};$('right').onclick=()=>{board[selected]=rotate(board[selected]);clear();save();render();};
$('swap').onclick=()=>{swapping=true;render();};$('cancel').onclick=()=>{swapping=false;render();};
$('run').onclick=()=>{
 clearTimeout(timer);attempt=simulate(board);index=0;running=true;stopped=false;$('feedback').textContent='Pikachu chal padi… 💛';render();
 const tick=()=>{if(!running)return;if(index+1<attempt.frames.length){index++;render();timer=setTimeout(tick,matchMedia('(prefers-reduced-motion: reduce)').matches?130:450);}else{running=false;$('feedback').textContent=`${attempt.location}: ${messages[attempt.reason]}`;render();}};
 timer=setTimeout(tick,matchMedia('(prefers-reduced-motion: reduce)').matches?130:450);
};
$('stop').onclick=stop;$('step').oninput=event=>{index=Number(event.target.value);render();};
$('hint').onclick=()=>{hintsUsed=Math.min(3,hintsUsed+1);save();render();};
$('reset').onclick=()=>{if(!confirm('Reset only this prototype’s tiles and hints?'))return;board=initialBoard();selected=null;swapping=false;hintsUsed=0;clear();save();render();};
window.addEventListener('pagehide',()=>clearTimeout(timer));render();
