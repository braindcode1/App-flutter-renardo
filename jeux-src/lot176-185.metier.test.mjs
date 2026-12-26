import A from 'node:assert/strict';
import {NOTES,y,directionNotes,parcoursNotes} from './jeux/escalier-notes.js';
import {LAMES,AIRS,nomLame} from './jeux/xylophone-couleurs.js';
import {CONTINENTS,INSTRUMENTS} from './jeux/tour-monde-musiques.js';
import {MUSIQUES,SCENES,REGLAGES} from './jeux/musique-humeur.js';
import {sorteAngle,choixAngles,point,rapporteur} from './jeux/proprietes-angles.js';
import {PARTS,calculPourcentage,choixPourcentage,barre} from './jeux/marche-pourcentages.js';
import {retirer,valeurBoite,balance} from './jeux/balance-inconnue.js';
import {ROLES,SCENE} from './jeux/theatre-repliques.js';
import {VUES,ROLE,flouMiseAuPoint,visMiseAuPoint} from './jeux/microscope-cellules.js';
import {SORTES,ETAPES,donneurValide,destinationValide} from './jeux/abeille-pollen.js';
let x=235;const hasard=n=>(x=(x*1664525+1013904223)>>>0)%n;const melanger=t=>{const a=[...t];for(let i=a.length-1;i>0;i--){const j=hasard(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
for(let r=0;r<100;r++){
 const p=parcoursNotes(melanger);A.equal(NOTES.length,5);A.equal(new Set(p).size,5);A.notEqual(p[0],4);const dirs=p.map((a,i)=>directionNotes(i?p[i-1]:4,a));A.ok(dirs.includes('haut')&&dirs.includes('bas'));A.ok(!dirs.includes(null));for(let i=0;i<4;i++)A.ok(y(i)>y(i+1));
 A.equal(new Set(LAMES).size,8);A.notEqual(nomLame('do5'),nomLame('do6'));for(const a of AIRS){const n=a.split(' ');A.equal(n.length,8);A.ok(n.every(k=>LAMES.includes(k)));}
 A.equal(Object.keys(INSTRUMENTS).length,9);A.equal(new Set(Object.values(INSTRUMENTS).map(a=>a[1])).size,Object.keys(CONTINENTS).length);A.ok(Object.values(INSTRUMENTS).every(a=>CONTINENTS[a[1]]&&a[2].length>15));
 A.equal(SCENES.length,6);A.ok(SCENES.every(([_,a,b])=>a!==b&&MUSIQUES[a]&&MUSIQUES[b]));A.equal(new Set(REGLAGES.map(a=>a[1]+' '+a[2])).size,4);for(const m of Object.values(MUSIQUES)){A.ok(m.notes.length>2&&m.pas>0&&m.gain>0&&m.gain<=1);}
 for(const a of [0,30,45,60,90,120,145,180]){const c=choixAngles(a,melanger);A.equal(new Set(c).size,4);A.ok(c.includes(a)&&c.every(v=>v>=0&&v<=180));A.ok(rapporteur(a,'d',null).includes('circle'));A.equal(point(0,0)[0],'180.0');}A.ok(rapporteur(90,'g',null).includes('cx="78.0" cy="172.0" r="10"'));A.ok(rapporteur(90,'d',null).includes('cx="299.0" cy="172.0" r="10"'));A.ok(sorteAngle(90).includes('droit'));A.ok(sorteAngle(30).includes('aigu'));A.ok(sorteAngle(130).includes('obtus'));
 for(const total of [20,30,40,50,60,70,80])for(const p of [10,25,50])if(total%PARTS[p]===0)for(const remise of [false,true]){const a=calculPourcentage(p,total,remise);A.equal(a.part,total*p/100);A.equal(a.bon,remise?total-a.part:a.part);const c=choixPourcentage(p,total,remise,melanger);A.equal(new Set(c).size,4);A.ok(c.includes(a.bon)&&c.every(v=>v>0&&v<=total));A.ok(barre(total,a.parts,1,'€',remise).includes(remise?'Reste à payer':'Part demandée'));}
 const e={boites:1+hasard(2),gauche:1+hasard(30),droite:0};e.droite=e.boites*(1+hasard(40))+e.gauche;const v=valeurBoite(e);for(const n of [1,5,10,0,100]){const p=retirer(e,n);if([1,5,10].includes(n)&&n<=e.gauche){A.equal(valeurBoite(p),v);A.equal(p.gauche,e.gauche-n);A.equal(p.droite,e.droite-n);}else A.equal(p,null);}A.ok(balance(e).includes('svg')||balance(e).includes('path'));
 A.equal(SCENE.length,8);for(const [type,bon,t] of SCENE){if(type==='qui')A.ok(ROLES[bon]);else A.equal(bon,t.startsWith('(')?'fait':'dit');}
 A.equal(Object.keys(VUES).length,4);A.equal(Object.keys(ROLE).length,4);for(let z=0;z<=8;z++)for(let n=2;n<=6;n++){A.equal(flouMiseAuPoint(z,n)===0,z===n);A.ok(visMiseAuPoint(z,'plus')<=8&&visMiseAuPoint(z,'moins')>=0);}
 const f=melanger(Object.keys(SORTES).flatMap(s=>[s,s])).map(sorte=>({sorte,vide:false,fruit:false}));for(let i=0;i<6;i++){A.ok(donneurValide(f,i));A.equal(f.filter((_,j)=>destinationValide(f,i,j)).length,1);}f[0].vide=true;A.equal(donneurValide(f,0),false);A.equal(f.some((_,i)=>destinationValide(f,0,i)),false);A.equal(ETAPES.length,5);A.deepEqual(ETAPES.map(x=>x[0]),['pistil','tube','ovule','petales','fruit']);
}
console.log('10 jeux : logique, couverture et invariants OK (100 tirages)');
