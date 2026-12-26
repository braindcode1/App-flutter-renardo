import assert from 'node:assert/strict';
import {MOIS,mod,choisirManquants,questionsAvantApres} from './jeux/ronde-des-mois.js';
import {MOTIFS,miroirsCase,manquesValides} from './jeux/mosaique-romaine.js';
import {romain,valeur,valeurActuelle} from './jeux/colonnes-romaines.js';
import {QUESTIONS,parcoursEgypte} from './jeux/pyramide-pharaon.js';
import {MOTS,choixHoraires} from './jeux/wolf-time.js';
import {tracer,DIRS} from './jeux/city-walk.js';
import {PHRASES as CH,ecrire,prefixeValide,melangerPhrase} from './jeux/chantier-phrase.js';
import {PAIRES,pourquoi,morceau} from './jeux/pont-contraires.js';
import {PHRASES as SU,sujetDivers} from './jeux/aimants-sujet.js';
import {PHRASES as GA,QUAI_DU_TEMPS,explication,trainsEquilibres} from './jeux/gare-des-temps.js';
let x=235;const hasard=n=>(x=(x*1664525+1013904223)>>>0)%n;
const melanger=t=>{const a=[...t];for(let i=a.length-1;i>0;i--){const j=hasard(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
for(let r=0;r<100;r++){
  const t=choisirManquants(melanger);assert.equal(new Set(t).size,4);assert.equal(new Set(t.map(x=>Math.floor(((x+1)%12)/3))).size,4);assert.ok(t.every(x=>t.every(y=>mod(x-y)!==1)));const q=questionsAvantApres(melanger);assert.equal(q.length,4);assert.ok(q.some(q=>q.x===11&&q.sens==='après')&&q.some(q=>q.x===0&&q.sens==='avant'));
  for(const g of MOTIFS)for(const n of [2,3,4]){const v=manquesValides(g,melanger,n);assert.equal(new Set(v).size,n);assert.ok(new Set(v.map(k=>g[Math.floor(k/5)][k%5])).size>=2);const secours=manquesValides(g,a=>a,n);assert.ok(new Set(secours.map(k=>g[Math.floor(k/5)][k%5])).size>=2);assert.ok(v.every(k=>k!==12&&miroirsCase(k).some(m=>!v.includes(m)&&g[Math.floor(k/5)][k%5]===g[Math.floor(m/5)][m%5])));}
  for(let n=1;n<=21;n++)assert.equal(valeurActuelle(romain(n)),n);assert.equal(valeurActuelle('IIII'),null);assert.equal(valeurActuelle('IIV'),null);assert.equal(valeur('XIV'),14);
  const eg=parcoursEgypte(melanger);assert.equal(new Set(eg).size,8);for(const n of [0,1,2,4,5,7])assert.ok(eg.includes(QUESTIONS[n]));
  for(let h=1;h<=12;h++){assert.equal(MOTS[h].length>0,true);const p=choixHoraires(h,melanger,true);assert.equal(new Set(p).size,3);assert.ok(p.includes(h)&&p.includes((h===1?12:h-1))&&p.includes((h===12?1:h+1)));}
  const chemin=tracer({melanger});assert.equal(chemin.seq.length,8);assert.equal(new Set(chemin.noeuds.map(p=>p.join(','))).size,9);assert.equal(new Set(chemin.seq).size,3);assert.ok(chemin.seq.every(i=>DIRS[i]));
  for(const p of CH){const ordres=p.ordres.map(o=>o.split(' '));const m=melangerPhrase(ordres,melanger);assert.deepEqual([...m].sort(),[...ordres[0]].sort());assert.ok(!prefixeValide(ordres,m));for(const o of ordres){assert.ok(prefixeValide(ordres,o.slice(0,2)));assert.ok(prefixeValide(ordres,o));assert.ok(/[.!?]$/.test(ecrire(o)));}}
  for(const p of PAIRES){assert.notEqual(p.mot,p.contraire);assert.equal(new Set([p.mot,p.contraire,...p.pieges.map(x=>x.m)]).size,4);for(const pi of p.pieges)assert.ok(pourquoi(p,pi).length>20);if(morceau(p))assert.equal(morceau(p)+p.mot,p.contraire);}
  const su=sujetDivers(melanger);assert.equal(new Set(su).size,8);assert.ok(su.filter(p=>p.s===1).length>=2);for(const q of ['je','tu','nous','vous','ils'])assert.ok(su.some(p=>p.mots[p.s].toLowerCase()===q));
  const ga=trainsEquilibres(melanger);assert.equal(new Set(ga).size,8);for(const t of ['present','imparfait','pc','futur'])assert.equal(ga.filter(p=>p.t===t).length,2);assert.equal(new Set(ga.filter(p=>p.t==='pc').map(p=>p.aux)).size,2);for(const p of ga){assert.ok(QUAI_DU_TEMPS[p.t]>=0);assert.ok(explication(p).includes(p.v));}
}
console.log('10 jeux : logique, couverture et invariants OK (100 tirages)');
