import assert from 'node:assert/strict';
import { planifier } from './aventure-plan.js';
import { POUVOIRS, pouvoirDuMonde, secretDuPouvoir, niveauPouvoir, siteMaritime, siteTerrestre, pasDuPont, dureeTraversee, creerEpreuvesPouvoirs } from './aventure-pouvoirs.js';

const MATIERES = { terre: ['bio','geo','histoire','cuisine'], feu: ['techno','ia','art','sport','securite'], eau: ['chimie','maths','argent','emc'], vent: ['fr','en','es','contes','musique'], air: ['terre','temps','logique','apprendre','monde','civique','langues'], harmonie: ['cultures','evar'] };
const dist = (a,b) => Math.hypot(a.x-b.x,a.z-b.z);
assert.equal(Object.keys(POUVOIRS).length, 6);
assert.equal(new Set(Object.values(POUVOIRS).map(p=>p.lieu)).size, 6);
assert.equal(POUVOIRS.vent.nom,'Air'); assert.equal(POUVOIRS.air.nom,'Éther');
for(const [id,p] of Object.entries(POUVOIRS)) {
  assert.notEqual(p.lieu,id,'Chaque pouvoir ouvre un autre monde');
  assert.equal(pouvoirDuMonde(p.lieu),id);
  assert.deepEqual(niveauPouvoir({cristaux:[id]},id),{ouvert:true,rang:0},'Les cartes ne bloquent jamais le pouvoir');
  assert.deepEqual(niveauPouvoir({cartesAventure:{affinites:{[id]:{rang:99}}}},id),{ouvert:false,rang:3},'Les cartes seules ne remplacent pas le cristal');
  const plan=planifier(p.lieu,MATIERES[p.lieu]);
  if (['terre','eau','vent'].includes(id)) {
    const site=siteMaritime(plan);
    assert(site,p.lieu+' doit avoir un quai');
    assert(plan.hauteur(site.depart.x,site.depart.z)>plan.mer+0.5);
    assert(dist(site.depart,site.arrivee)>10, 'pas de saut trivial');
    const pas=pasDuPont(site,0), larges=pasDuPont(site,3);
    assert(larges[0].r>pas[0].r);
    // Chaque point de la ligne a un plancher, même entre deux marches.
    for(let t=0;t<=1;t+=.005) {const q={x:site.depart.x+(site.arrivee.x-site.depart.x)*t,z:site.depart.z+(site.arrivee.z-site.depart.z)*t};assert(pas.some(p=>dist(p,q)<p.r));}
  } else {
    const site=siteTerrestre(plan);
    assert.equal(site.length,4);
    for(const p of site) {assert(plan.hauteur(p.x,p.z)>plan.mer+.5);assert(plan.auChemin(p.x,p.z)<1.9);}
    const bloque=siteTerrestre(plan,[site[0]],[]);
    assert(bloque && bloque.every(p=>dist(site[0],p)>=2.4),'un autre site doit rester possible');
  }
}
assert(dureeTraversee('vent',3)<dureeTraversee('vent',0));
assert(dureeTraversee('eau',3)<dureeTraversee('eau',0));

function fauxObjet() {
  const pos={x:0,y:0,z:0,set(x,y,z){Object.assign(this,{x,y,z});}};
  return {position:pos, rotation:{x:0,y:0,z:0},visible:true,scale:{setScalar(){}},userData:{eveil(){}},parent:null};
}
function scene(id, ouvert=true, rang=0, fini=false) {
  const w=POUVOIRS[id].lieu, plan=planifier(w,MATIERES[w]), objets=[], passerelles=[], effets=[], enfants=[];
  const monde={id:w,plan,objets,passerelles,murs:[],majs:[],mixers:[],groupe:{add(o){enfants.push(o);o.parent=this;},remove(o){const i=enfants.indexOf(o);if(i>=0)enfants.splice(i,1);o.parent=null;}}};
  const joueur={x:plan.depart[0],z:plan.depart[1],y:plan.base,cap:0,vitesse:0};
  const donnees={cristaux:ouvert?[id]:[],eclats:fini?[secretDuPouvoir(id)]:[],cartesAventure:{affinites:{[id]:{rang,cartes:4,familles:1,magies:0,total:10}}}};
  let parle=false;
  const S={monde,joueur,donnees,D:{COULEURS:Object.fromEntries(Object.keys(POUVOIRS).map(k=>[k,'#cccccc'])),
    ENIGMES:Object.fromEntries(Object.keys(POUVOIRS).map(k=>[k,{objet:fauxObjet,pas:fauxObjet}])), VEHICULES:{eau:fauxObjet,vent:fauxObjet}, forme:fauxObjet, cristal:fauxObjet},
    sol(x,z){return Math.max(plan.hauteur(x,z),...passerelles.filter(p=>Math.hypot(x-p.x,z-p.z)<p.r).map(p=>p.y));},
    texte:fauxObjet,horsFilm:o=>o,objet(x,z,r,texte,action,plus){const o={x,z,r,texte,action,...plus};objets.push(o);return o;},
    poser(o,x,z){o.position.set(x,this.sol(x,z),z);monde.groupe.add(o);return o;},
    retirer(o){const i=objets.indexOf(o);if(i>=0)objets.splice(i,1);},
    modele:async()=>({objet:fauxObjet()}),occupe:()=>parle,jeu:{enCourse:()=>false},tuto:{actif:()=>false},cinema:{actif:()=>false},
    quitterKart(){},dialogue:async()=>0,sons:{fanfare(){},eclat(){},turbo(){}},eclabousser(){},gagnerEclat(id){assert(!donnees.eclats.includes(id));donnees.eclats.push(id);effets.push(id);},
    garder(){},bandeau(){},geste(){},parle(v){parle=v;},equipe:()=>[], async animer(d,f){f(0);f(.5);f(1);}
  };
  return {S, pouvoirs:creerEpreuvesPouvoirs(S),effets,plan,objets,passerelles};
}
for(const id of Object.keys(POUVOIRS)) {
  const verrou=scene(id,false,3);
  await verrou.pouvoirs.poser(verrou.plan);
  assert(verrou.objets.length>0, 'la station explique le cristal manquant');
  await verrou.objets.find(o=>o.texte[1]===POUVOIRS[id].titre).action();
  assert.equal(verrou.effets.length,0);
  const x=scene(id,true,2), carte=JSON.stringify(x.S.donnees.cartesAventure);
  await x.pouvoirs.poser(x.plan);
  const station=x.objets.find(o=>o.texte[1]===POUVOIRS[id].titre);
  assert(station,'station existante');
  x.S.joueur.x=station.x;x.S.joueur.z=station.z;
  await station.action();
  if (['terre','eau','vent'].includes(id)) {
    const gain=x.objets.find(o=>o.texte[0]==='Retrouver');
    assert(gain);
    if(id==='terre') assert(x.passerelles.length>6,'pont physique créé');
    else assert(Math.hypot(x.S.joueur.x-gain.x,x.S.joueur.z-gain.z)<.01,'transport jusqu’au secret');
    x.S.joueur.x=gain.x;x.S.joueur.z=gain.z;await gain.action();
    if(id!=='terre') {const retour=x.objets.find(o=>o.texte[0]==='Rentrer'); await retour.action(); assert(!x.S.joueur.vehicule);assert(Math.hypot(x.S.joueur.x-station.x,x.S.joueur.z-station.z)<.01);}
  } else if(id==='harmonie') {
    const amis=x.objets.filter(o=>o.texte[0]==='Écouter');
    assert.equal(amis.length,2);
    await amis[0].action(); assert.equal(x.effets.length,0);
    await amis[1].action(); const rencontre=x.objets.find(o=>o.texte[0]==='Réunir'); assert(rencontre); await rencontre.action();
  } else {
    const verbe=id==='feu'?'Allumer':'Relier';
    const buts=x.objets.filter(o=>o.texte[0]===verbe);
    assert.equal(buts.length,3);
    if(id==='air') {
      assert.equal(buts[2].r,0,'troisième étoile cachée avant progression');
      await buts[1].action(); assert.equal(x.effets.length,0,'ordre des étoiles');
    }
    for(const b of buts) await b.action();
  }
  assert.deepEqual(x.effets,[secretDuPouvoir(id)],'récompense unique '+id);
  assert.equal(JSON.stringify(x.S.donnees.cartesAventure),carte,'les cartes restent au joueur');
  const reouvert=scene(id,true,2,true);
  await reouvert.pouvoirs.poser(reouvert.plan);
  assert(!reouvert.objets.some(o=>o.texte[0]==='Retrouver'), 'pas de second cristal '+id);
}
console.log('Pouvoirs : 6 mondes, 6 épreuves résolues, verrou des cristaux, carte intacte, récompenses uniques, pont, traversées et retour, placements testés.');
