// Standalone prototype only. No imports or writes to live chapter progress.
export const directions = ['N', 'E', 'S', 'W'];
export const paths = ['NE', 'ES', 'SW', 'NW', 'NS', 'EW'];
export const sockets = [4, 5, 7, 8];
export const initialBoard = () => ['ES', 'SW', 'NS', 'NE'];
export const fixed = {0:'ES',1:'W',6:'EW',9:'NESW',10:'EW',11:'NSW',13:'N',15:'N'};
export const features = {0:'gate',1:'inbox',6:'switch',9:'crossing',10:'bridge',11:'fork',13:'start',15:'chit'};
export const coord = cell => `${'ABCD'[cell % 4]}${Math.floor(cell / 4) + 1}`;
export const validBoard = board => Array.isArray(board) && board.length === 4 && board.every(p=>paths.includes(p)) && board.filter(p=>p==='NS'||p==='EW').length===1;
export function rotate(path, clockwise = true) {
  const ports=[...path].map(p=>directions[(directions.indexOf(p)+(clockwise?1:3))%4]);
  return paths.find(p=>[...p].every(d=>ports.includes(d)));
}
export function simulate(board, {disableSwitch = false, bridgeLimit = 1} = {}) {
  const frames=[], seen=new Set(); let cell=13, entry='', envelope=false, gate=false, collapsed=false, crossings=0;
  const ports = c => { const index=sockets.indexOf(c); return index<0?fixed[c]:board[index]; };
  const frame = () => ({cell, entry, envelope, gate, collapsed, crossings});
  const finish = (reason, location=coord(cell))=>({ok:reason==='delivered',reason,location,frames,crossings});
  if(!validBoard(board))return finish('invalid');
  while(true){
    const state=[cell,entry,envelope,gate,collapsed,crossings].join(':');
    if(seen.has(state)){frames.push(frame());return finish('loop');} seen.add(state);
    if(cell===10&&collapsed){frames.push(frame());return finish('bridge');}
    if(cell===0&&!gate){frames.push(frame());return finish('gate');}
    if(cell===15)envelope=true;
    if(cell===6&&!disableSwitch)gate=true;
    if(cell===10)crossings++;
    frames.push(frame());
    if(cell===1)return finish(envelope?'delivered':'missing');
    let exit;
    if(cell===11)exit=envelope?'W':'S'; // Both directions are printed on the fork.
    else if(cell===9)exit=directions[(directions.indexOf(entry)+2)%4]; // Never turn at crossing.
    else if(cell===15)exit='N'; // Collect, then turn around at the marked dead-end.
    else exit=[...ports(cell)].find(p=>p!==entry);
    const d=directions.indexOf(exit),x=cell%4+[0,1,0,-1][d],y=Math.floor(cell/4)+[-1,0,1,0][d];
    if(d<0||x<0||x>3||y<0||y>3)return finish('edge');
    const next=y*4+x, nextEntry=directions[(d+2)%4];
    if(!ports(next)||!ports(next).includes(nextEntry)){cell=next;entry=nextEntry;frames.push(frame());return finish(ports(next)?'connection':'wall');}
    // Collapse only after Pikachu legally steps off the far side.
    if(cell===10&&crossings>=bridgeLimit)collapsed=true;
    cell=next;entry=nextEntry;
  }
}
export function* arrangements(){
  function* expand(choices,prefix=[]){if(prefix.length===4){yield prefix;return;}for(const p of choices[prefix.length])yield*expand(choices,[...prefix,p]);}
  for(let straight=0;straight<4;straight++)yield*expand(Array.from({length:4},(_,i)=>i===straight?['NS','EW']:['NE','ES','SW','NW']));
}
