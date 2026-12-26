import A from 'node:assert/strict';
import {genererConsigne} from './jeux/consigne-piege.js';
import {MANCHES,choixGestes} from './jeux/traverse-renardeau.js';
import {EQUIP,STATIONS} from './jeux/permis-velo.js';
import {SITUATIONS} from './jeux/perdu-trouve.js';
import {SCENES} from './jeux/maison-dangers.js';
import {GROUPES,numerosChoix,NUMEROS} from './jeux/numeros-urgence.js';
import {CARTES,classementCorrect} from './jeux/besoin-envie.js';
import {PRODUITS,COMBOS,fabriquerOffre,meilleur,prix} from './jeux/juste-prix.js';
import {PRIX,PAR_SEMAINE,semainesRestantes,bilanBudget} from './jeux/tirelire-projet.js';
import {PUBS,VIDEO,ASTUCES,choisirAffiches,choixAstuce} from './jeux/detective-pub.js';
let x=235;const hasard=n=>(x=(x*1664525+1013904223)>>>0)%n;const melanger=t=>{const a=[...t];for(let i=a.length-1;i>0;i--){const j=hasard(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
for(let r=0;r<100;r++){
 for(const modele of ['puis','dabord','avant','apres']){const c=genererConsigne({hasard,melanger},modele);A.equal(c.objets.length,4);A.equal(new Set(c.objets.map(o=>o.forme.id)).size,4);A.equal(new Set(c.objets.map(o=>o.couleur.hex)).size,4);A.equal(new Set(c.objets.map(o=>o.taille)).size,4);A.notEqual(c.etapes[0].cible,c.etapes[1].cible);A.ok(c.texte.length>15);for(const e of c.etapes){A.ok(e.cible>=0&&e.cible<4);if(e.type==='petit')A.equal(c.objets[e.cible].taille,Math.min(...c.objets.map(o=>o.taille)));if(e.type==='grand')A.equal(c.objets[e.cible].taille,Math.max(...c.objets.map(o=>o.taille)));}}
 for(let i=0;i<8;i++){const c=choixGestes(i,melanger);A.equal(c.filter(x=>x.id===MANCHES[i].id).length,1);A.equal(new Set(c.map(x=>x.id)).size,c.length);if(i===6)A.ok(c.some(x=>x.id==='courir'));}
 A.equal(new Set(EQUIP.map(x=>x.id)).size,5);A.ok(EQUIP.find(e=>e.id==='casque').fait.includes('12 ans'));A.equal(STATIONS.reduce((n,s)=>n+s.manches.length,0),5);for(const s of STATIONS)for(const m of s.manches)A.equal(new Set(m.choix).size,m.choix.length);
 A.equal(SITUATIONS.length,10);for(const s of SITUATIONS){A.equal(s.choix.filter(x=>x.bon).length,1);A.equal(new Set(s.choix.map(x=>x.t)).size,s.choix.length);}A.ok(SITUATIONS[6].bien.includes('seulement à la gardienne'));
 A.equal(SCENES.length,7);for(const s of SCENES)A.equal(s.choix.filter(c=>c.juste).length,1);A.ok(SCENES.at(-1).choix.find(c=>c.juste).t.includes('adulte'));A.ok(SCENES.at(-1).fait.includes('20 minutes'));
 for(const g of GROUPES)for(const m of g){const {choix,bons}=numerosChoix(m,melanger);A.equal(new Set(choix).size,choix.length);A.ok(choix.length>=3&&choix.length<=4);A.ok(bons.includes(choix.indexOf(m.n)));if(m.vital)A.ok(bons.includes(choix.indexOf('112')));for(const c of m.autres||[])A.ok(bons.includes(choix.indexOf(c)));for(const c of m.eviter||[])A.ok(!choix.includes(c));A.ok(choix.every(n=>NUMEROS[n]));}
 for(const c of CARTES)for(const t of ['besoin','envie','deux'])A.equal(classementCorrect(c,t),c.type==='deux'||c.type===t);A.equal(classementCorrect(CARTES[0],'invalid'),false);
 for(const type of ['euros','centimes','quantite'])for(const combo of COMBOS){const p=fabriquerOffre(type,PRODUITS[0],hasard,combo);A.ok(p.p.every(x=>Number.isInteger(x)&&x>0));A.notEqual(meilleur(p),0);A.equal(meilleur(p),Math.sign(p.p[0]/p.q[0]-p.p[1]/p.q[1]));if(type==='quantite')A.deepEqual([p.q[p.petit],p.k],combo);A.ok(prix(p.p[0]).length>0);}
 for(let semaine=0;semaine<=8;semaine++)for(let total=semaine;total<=semaine*2;total++){const b=bilanBudget(semaine,total);A.equal(b.recu,b.depense+b.epargne);A.ok(b.depense>=0);A.equal(semainesRestantes(total),Math.max(0,Math.ceil((PRIX-total)/PAR_SEMAINE)));}
 const aff=choisirAffiches(melanger);A.equal(new Set(aff.map(p=>p.id)).size,6);A.equal(aff.filter(p=>p.info).length,2);A.ok(aff.includes(VIDEO));for(const a of ['mascotte','vite','offert'])A.ok(aff.some(p=>p.astuces?.includes(a)));for(const p of [VIDEO,...PUBS]){const c=choixAstuce(p,melanger);A.equal(new Set(c).size,3);A.ok(c.every(x=>ASTUCES[x]));A.equal(c.filter(x=>p.astuces.includes(x)).length,Math.min(2,p.astuces.length));}
}
console.log('10 jeux : logique, couverture et invariants OK (100 tirages)');
