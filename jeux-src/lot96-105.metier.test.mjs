import assert from 'node:assert/strict';
import {nombreEchanges,melangePuzzle} from './jeux/puzzle-images.js';
import {tirageMarche,ALIMENTS} from './jeux/mercado-comida.js';
import {uniteDistincte} from './jeux/paquets-de-dix.js';
for(let d=1;d<=9;d++){const u=Array.from({length:8},(_,j)=>uniteDistincte(d,()=>j));assert.equal(new Set(u).size,8);assert.ok(u.every(x=>x>=1&&x<=9&&x!==d));}
let seed=96;const rnd=n=>(seed=(1664525*seed+1013904223)>>>0)%n;
const melanger=a=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=rnd(i+1);[b[i],b[j]]=[b[j],b[i]];}return b;};
for(let i=0;i<100;i++){
 for(const n of [2,3]){const a=melangePuzzle(n,melanger);assert.deepEqual([...a].sort((a,b)=>a-b),Array.from({length:n*n},(_,i)=>i));assert.ok(n===2?a.every((v,k)=>v!==k):nombreEchanges(a)>=5);}
 const b=tirageMarche(melanger);assert.equal(b.length,8);assert.ok(ALIMENTS.every(x=>b.includes(x)));assert.ok(b.every((x,j)=>j===0||x!==b[j-1]));
}
assert.equal(nombreEchanges([0,1,2,3]),0);assert.equal(nombreEchanges([1,0,3,2]),2);assert.equal(nombreEchanges(melangePuzzle(3,a=>a)),8);
console.log('96–97, 100 tirages et replis bornés OK');
