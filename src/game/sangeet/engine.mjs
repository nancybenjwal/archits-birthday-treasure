export const symbols = [
 {id:'damru',label:'Damru',icon:'🥁',note:261.63},
 {id:'bansuri',label:'Bansuri',icon:'🪈',note:329.63},
 {id:'diya',label:'Diya',icon:'🪔',note:392},
 {id:'chand',label:'Chand',icon:'🌙',note:440},
 {id:'mor',label:'Mor pankh',icon:'🦚',note:523.25},
];
export const clues = [
 'There is exactly one slot between Damru and Bansuri.',
 'Mor pankh comes immediately after Bansuri.',
 'Chand comes before Damru.',
 'Diya comes before Chand.',
];
export const hints = [
 'Treat the immediately-after pair as one group. Check where both could fit before fixing any symbol in place.',
 'Leave exactly one slot between Damru and Bansuri. Test each possible pair against all the other clues.',
 'Diya comes before Chand, and Chand before Damru. Combine that order with the Bansuri–Mor pankh pair and the one-slot gap between Damru and Bansuri.',
];
export const checks = [
 a=>Math.abs(a.indexOf('damru')-a.indexOf('bansuri'))===2,
 a=>a.indexOf('mor')===a.indexOf('bansuri')+1,
 a=>a.indexOf('chand')<a.indexOf('damru'),
 a=>a.indexOf('diya')<a.indexOf('chand'),
];
export const complete = a=>a.length===5&&new Set(a).size===5&&a.every(x=>symbols.some(s=>s.id===x));
export const wins = a=>complete(a)&&checks.every(c=>c(a));
export function permutations(a){if(!a.length)return [[]];return a.flatMap((x,i)=>permutations(a.filter((_,j)=>i!==j)).map(t=>[x,...t]));}
export function place(slots,id,index){const a=[...slots],old=a.indexOf(id);if(old>=0)a[old]=a[index];a[index]=id;return a;}
