export const initialLamps=()=>[false,true,true,true,true,false];
export const affected=i=>[i-1,i,i+1].filter(n=>n>=0&&n<6);
export const toggle=(lamps,i)=>lamps.map((on,n)=>affected(i).includes(n)?!on:on);
export const newLamps=()=>({lamps:initialLamps(),history:[]});
export const lit=s=>s.lamps.every(Boolean);
export function tap(s,i){if(!Number.isInteger(i)||i<0||i>5||lit(s)||s.history.length>=4)return s;return {lamps:toggle(s.lamps,i),history:[...s.history,i]};}
export function undo(s){if(!s.history.length||lit(s))return s;return {lamps:toggle(s.lamps,s.history.at(-1)),history:s.history.slice(0,-1)};}
