import assert from 'node:assert/strict';
import {COULEURS,paletteEquilibree,familleCouleur} from './jeux/chaud-froid.js';
import {analyserRythme} from './jeux/rythme-tambour.js';
import {composerPlanMusee,indiceObservation} from './jeux/musee-renardeau.js';
import {tirerInstruments,FAMILLES} from './jeux/familles-instruments.js';
import {sonParametres,tirerSons} from './jeux/aigu-grave.js';
import {construirePartition,LONGUEURS} from './jeux/orchestre-chef.js';
import {associerPeintures} from './jeux/grotte-peinte.js';
import {OBJETS as FONCTIONS,choixFonctions} from './jeux/objet-fonction.js';
import {OBJETS as MATIERES,MATERIAUX} from './jeux/matieres-objets.js';
import {OBJETS as CIRCUIT} from './jeux/conducteur-isolant.js';
const mel=a=>[...a].reverse();
assert.equal(COULEURS.length,8);assert.equal(COULEURS.filter(c=>familleCouleur(c)===0).length,4);assert.equal(COULEURS.filter(c=>familleCouleur(c)===1).length,4);
assert.equal(new Set(paletteEquilibree(mel).map(c=>c.nom)).size,8);
assert.equal(analyserRythme([0,.5,1.5,2], 'clc'),true);
assert.equal(analyserRythme([0,.28,.84,1.13], 'clc'),true);
assert.equal(analyserRythme([0,.4,.8,1.2], 'clc'),false);
assert.equal(analyserRythme([0,.4,.8], 'clc'),false);
assert.equal(analyserRythme([0,.25,.5,.75], 'ccc'),true);
assert.equal(analyserRythme([0,.25,.5,1.2], 'ccc'),false);
assert.equal(analyserRythme([0,0,.2], 'cc'),false);
const plan=composerPlanMusee(mel);assert.equal(plan.length,9);for(const t of ['portrait','paysage','nature']){assert.equal(plan.filter(x=>x===t).length,3);assert.ok(indiceObservation(t));}
const tirage=tirerInstruments(mel);assert.equal(new Set(tirage.map(i=>i.id)).size,8);for(const f of FAMILLES)assert.ok(tirage.filter(i=>i.famille===f.id).length>=2);
const a=sonParametres({hauteur:'aigu',volume:'fort'}),b=sonParametres({hauteur:'aigu',volume:'doux'}),c=sonParametres({hauteur:'grave',volume:'fort'});
assert.equal(a.frequence,b.frequence);assert.equal(a.gain,c.gain);assert.equal(a.onde,c.onde);assert.ok(a.frequence>c.frequence&&a.gain>b.gain);
const sons=tirerSons(mel,()=>0);assert.equal(sons.length,8);assert.equal(sons.filter(s=>s.type==='h').length,5);assert.equal(sons.filter(s=>s.type==='v').length,3);
for(const n of LONGUEURS){const seq=construirePartition(n,()=>0);assert.equal(seq.length,n);assert.ok(!seq.some((x,i)=>i>0&&x===seq[i-1]));}
const art=associerPeintures();assert.equal(art.length,6);assert.equal(art.find(q=>q.q.includes('main négative')).peinture,0);
for(const o of FONCTIONS){const choix=choixFonctions(o,FONCTIONS,mel);assert.equal(choix.length,4);assert.equal(new Set(choix.map(c=>c.id)).size,4);assert.ok(choix.includes(o));}
assert.ok(MATIERES.every(o=>MATERIAUX[o.m]));assert.ok(MATIERES.find(o=>o.id==='robot').ex.includes('plusieurs matériaux'));
assert.equal(CIRCUIT.filter(o=>o.conduit).length,4);assert.equal(CIRCUIT.filter(o=>!o.conduit).length,4);assert.ok(CIRCUIT.some(o=>o.nom.includes('bois sec')&&!o.conduit));
console.log('10 jeux : logique, couverture et invariants OK (lot 81–90)');
