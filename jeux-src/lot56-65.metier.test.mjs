import assert from 'node:assert/strict';
import {ordreMelange} from './jeux/graine-plante.js';
import {choisirAnimaux,OEUFS} from './jeux/cycle-poule.js';
import {choisirMilieux,ANIMAUX} from './jeux/milieux-animaux.js';
import {CHAINES,melangerChaine} from './jeux/chaine-alimentaire.js';
import {choixEquilibre,CHOSES} from './jeux/trois-etats.js';
import {cibleChangement,tirageTransitions} from './jeux/glacon-fond.js';
let seed=20261225;const rnd=n=>(seed=(1664525*seed+1013904223)>>>0)%n;
const melanger=a=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=rnd(i+1);[b[i],b[j]]=[b[j],b[i]];}return b;};
assert.deepEqual(ordreMelange(a=>a),[2,0,3,1]);
for(let k=0;k<100;k++){
 const o=ordreMelange(melanger);assert.deepEqual([...o].sort(),[0,1,2,3]);assert.ok(o.some((x,i)=>x!==i));
 const x=choisirAnimaux(melanger);assert.equal(x.length,5);assert.equal(new Set(x).size,5);assert.equal(x.filter(a=>a.oui).length,2);assert.ok(x.every(a=>OEUFS.includes(a)));
 const y=choisirMilieux(melanger);assert.equal(y.length,6);assert.equal(new Set(y).size,6);assert.equal(new Set(y.map(a=>a.m)).size,4);assert.ok(y.every(a=>ANIMAUX.includes(a)));
 for(const c of CHAINES){const t=melangerChaine(c.ids,melanger);assert.equal(c.ids.length,3);assert.equal(new Set(c.ids).size,3);assert.deepEqual([...t].sort(),[...c.ids].sort());assert.notDeepEqual(t,c.ids);assert.equal(c.liens.length,2);}
 const z=choixEquilibre(melanger);assert.equal(new Set(z).size,9);assert.ok(z.every(c=>CHOSES.includes(c)));for(let e=0;e<3;e++)assert.equal(z.filter(c=>c.etat===e).length,3);
 const tr=tirageTransitions(melanger);assert.equal(tr.length,8);for(const s of ['0,1','1,0','1,2','2,1','0,2','2,0'])assert.ok(tr.some(x=>x.join(',')===s));for(const [a,b] of tr){let x=a,n=0;while(x!==b){x=cibleChangement(x,Math.sign(b-x));assert.ok(++n<=2);}}
}
assert.equal(cibleChangement(0,-1),0);assert.equal(cibleChangement(2,1),2);
console.log('6 modules : ordre, couverture et invariants, 100 tirages OK');
