import { niveau, nbChoix, direEs, APRES } from '../langues.js';
import { matiere, solPrairie, eclairage, pastille } from './decor-studio-store.js';
// jeux/cuerpo-renardeau.js
// Jeu — El cuerpo : les parties du corps en espagnol (après la leçon 194 « El cuerpo »).
// Renardeau montre une partie de son corps : une flèche et un anneau dorés la désignent, et il fait un geste.
// L'enfant touche le mot espagnol parmi quatre gros boutons. Les mots espagnols sont écrits ; la voix française
// ne les lit pas telle quelle : elle donne une prononciation en syllabes. Pas de chrono, pas de vies.
// La flèche et l'anneau sont des formes simples three.js. Renardeau n'est jamais modifié.
const PARTIES = [
  { id: 'cabeza', es: 'la cabeza', fr: 'la tête', montre: 'sa tête', son: 'la ca-bé-ssa', geste: 'Agree_Gesture', cx: 0, cy: 0.78, r: 0.2 },
  { id: 'brazos', es: 'los brazos', fr: 'les bras', montre: 'ses bras', son: 'losse bra-sosse', geste: 'Wave_One_Hand', cx: 0.2, cy: 0.5, r: 0.09 },
  { id: 'manos', es: 'las manos', fr: 'les mains', montre: 'ses mains', son: 'lasse ma-nosse', geste: 'Talk_with_Hands_Open', cx: 0.22, cy: 0.36, r: 0.07 },
  { id: 'piernas', es: 'las piernas', fr: 'les jambes', montre: 'ses jambes', son: 'lasse pi-èr-nasse', geste: 'Walking', cx: 0.09, cy: 0.18, r: 0.08 },
  { id: 'pies', es: 'los pies', fr: 'les pieds', montre: 'ses pieds', son: 'losse pi-èsse', geste: 'Hop_with_Arms_Raised', cx: 0.1, cy: 0.03, r: 0.07 },
];
const MANCHES = 8;
const IDEE = 'En espagnol, le corps se dit « el cuerpo ». Chaque partie du corps a son mot.';
const cap = (t) => t[0].toUpperCase() + t.slice(1);

export default {
  id: 'cuerpo-renardeau',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.foret(false);
    solPrairie(api,'#91A77B');eclairage(api,{ciel:'#EAF0F5',sol:'#BDB99B',soleil:'#FFF0D8',amb:1.04,key:1.57});
    api.cadrer({ debout: [[0, 1.4, 4.2], [0, 1.15, 0]], couche: [[0, 1.3, 4.6], [0, 1.0, 0]] });

    renard.groupe.position.set(0, 0, 0);
    // Un petit podium anatomique, sans obstacle devant le personnage.
    const tapis=new THREE.Mesh(new THREE.CircleGeometry(1.32,40),matiere(THREE,'#D6BD89','tissu',[4,4],.95));tapis.rotation.x=-Math.PI/2;tapis.position.y=.008;scene.add(tapis);
    const bord=new THREE.Mesh(new THREE.TorusGeometry(1.31,.025,8,36),new THREE.MeshStandardMaterial({color:'#947044',metalness:.15,roughness:.66}));bord.rotation.x=Math.PI/2;bord.position.y=.015;scene.add(bord);
    const boite = new THREE.Box3().setFromObject(renard.groupe);
    const H = boite.max.y > 0.5 ? boite.max.y : 1.7;

    // flèche dorée (pointe vers la gauche) et anneau orange autour de la partie montrée
    const fleche = new THREE.Group();
    const matF = new THREE.MeshLambertMaterial({ color: '#F2B33D', emissive: '#6b4a10' });
    const pointe = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.18, 20), matF);
    pointe.rotation.z = Math.PI / 2;
    pointe.position.x = 0.09;
    const tige = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.27, 12), matF);
    tige.rotation.z = Math.PI / 2;
    tige.position.x = 0.315;
    fleche.add(pointe, tige);
    fleche.visible = false;
    const anneau = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 10, 48),
      new THREE.MeshBasicMaterial({ color: '#E8731A', transparent: true, opacity: 0.85, depthTest: false }));
    anneau.renderOrder = 5;
    anneau.visible = false;
    scene.add(fleche, anneau);
    let flecheX=0,flecheY=0,partieActive=null;
    // Les GLB Riko et élèves partagent la nomenclature Mixamo ; Three retire parfois le ':'.
    const bones=new Map();renard.groupe.traverse(o=>{if(o.isBone&&o.name)bones.set(o.name.toLowerCase().replace(/[^a-z0-9]/g,''),o);});
    const trouver=n=>[...bones].find(([k])=>k.endsWith(n.toLowerCase().replace(/[^a-z0-9]/g,'')))?.[1];
    const cibles={cabeza:['head','headtopend'],brazos:['leftarm','leftforearm'],manos:['lefthand','leftHandIndex1'],piernas:['leftupleg','leftleg'],pies:['leftfoot','lefttoebase']};
    const pointsOs=Object.fromEntries(Object.entries(cibles).map(([id,n])=>[id,n.map(trouver)]));
    const a3=new THREE.Vector3(),b3=new THREE.Vector3();
    const suivre=p=>{
      const r=Math.max(p.r*H,.08),[a,b]=pointsOs[p.id]||[];
      if(a){a.getWorldPosition(a3);if(b){b.getWorldPosition(b3);a3.lerp(b3,.5);}anneau.position.copy(a3);anneau.position.z+=.39;}
      else anneau.position.set(p.cx*H,p.cy*H+(p.id==='pies'?.05:0),.35);
      anneau.scale.set(r,r,1);flecheX=anneau.position.x+r+.05;flecheY=anneau.position.y;fleche.position.z=anneau.position.z+.045;
      if(camera)anneau.quaternion.copy(camera.quaternion);
    };

    const montrer = (p) => {
      partieActive=p;suivre(p);
      anneau.material.opacity = 0.85;
      anneau.visible = true;
      fleche.position.x=flecheX;fleche.position.y=flecheY;
      fleche.visible = true;
      if (p.geste === 'Walking') {
        api.jouer('Walking');
        api.apres(1.8, () => api.jouer('Idle_11'));
      } else {
        api.jouer(p.geste, { boucle: false, puis: 'Idle_11' });
      }
    };
    const cacher = () => { fleche.visible = false; anneau.visible = false;partieActive=null; };

    // ordre des manches : chaque partie revient, jamais deux fois de suite
    const tirage = [];
    while (tirage.length < MANCHES) {
      for (const p of api.melanger(PARTIES)) {
        if (tirage.length < MANCHES && tirage[tirage.length - 1] !== p) tirage.push(p);
      }
    }

    // CP : on entend le mot avant de le toucher ; CM2 et 6e : les cinq mots, sans le français
    const niv = niveau(api);
    let manche = -1, juste = 0, ouvert = false, bon = -1, choix = [], temps = 0;
    const exposer = () => { window.__cuerpo = { ouvert, manche, bon, choix: choix.map(c=>c.id), partie:tirage[manche]?.id, osTrouves:bones.size, osActif:!!(tirage[manche]&&pointsOs[tirage[manche].id][0]) }; };
    exposer();

    api.touchable(renard.groupe, () => {
      if (ouvert) { const p = tirage[manche]; if (niv === 1) direEs(api, p.es); else api.dire(`Riko montre ${p.montre}. Touche le mot espagnol.`); montrer(p); }
    });

    const finir = () => {
      cacher();
      api.boutons([]);
      hud.consigne('');
      hud.question('La cabeza, los brazos, las manos, las piernas, los pies : el cuerpo !');
      api.jouer(juste >= 5 ? 'Victory_Cheer' : 'Motivational_Cheer');
      api.dire(`Bravo pour ta partie ! ${IDEE}`);
      const s = juste > 1 ? 's' : '';
      api.terminer(juste >= 7 ? 3 : juste >= 5 ? 2 : 1, `${juste} bon${s} mot${s} sur ${MANCHES}. Le corps, en espagnol, c'est el cuerpo !`);
    };

    const choisir = (i) => {
      if (!ouvert) return;
      ouvert = false;
      exposer();
      const p = tirage[manche];
      direEs(api, p.es, APRES);
      hud.temps((manche + 1) / MANCHES);
      if (i === bon) {
        hud.score(++juste);
        api.etinceler(new THREE.Vector3(anneau.position.x, anneau.position.y, 0.5));
        hud.bandeau('¡Muy bien !', '#2E8B57', 1000);
        hud.question(`${cap(p.fr)} = ${p.es}`);
        api.dire(`Bravo ! ${cap(p.fr)}, en espagnol, ça se dit : ${p.son}.`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        api.apres(3.6, nouvelle);
      } else {
        const faux = choix[i];
        hud.bandeau(`C'était « ${p.es} »`, '#C0392B', 2200);
        hud.question(`${cap(p.fr)} = ${p.es}\n(« ${faux.es} », ce sont ${faux.fr})`);
        api.dire(`Pas tout à fait : tu as touché le mot pour ${faux.fr}. Riko montrait ${p.fr}. En espagnol, ça se dit : ${p.son}.`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        api.apres(5.5, nouvelle);
      }
    };

    const COULEURS = ['', 'vert', 'bleu', 'violet', ''];
    const nouvelle = () => {
      manche++;
      if (manche >= MANCHES) return finir();
      const p = tirage[manche];
      choix = api.melanger([p, ...api.melanger(PARTIES.filter((x) => x !== p)).slice(0, niv >= 5 ? 4 : nbChoix(niv, 4) - 1)]);
      bon = choix.indexOf(p);
      api.boutons(choix.map((c, k) => ({ html: c.es, classe: `texte ${COULEURS[k]}`, action: () => choisir(k), touche: String(k + 1) })));
      hud.consigne(`Mot ${manche + 1} / ${MANCHES} — touche le mot espagnol`);
      hud.question(niv >= 5 ? 'Regarde ce que montre Riko : ¿qué es?' : niv === 1 ? `Écoute : « ${p.es} », ${p.fr}. Touche ce mot\u00a0!` : `Riko montre ${p.montre}. En espagnol ?`);
      if (niv === 1) direEs(api, p.es, 0.3);
      else api.dire(`Riko montre ${p.montre}. Touche le mot espagnol.`);
      montrer(p);
      api.apres(0.6, () => { ouvert = true; exposer(); });
    };

    api.boutons([]);
    hud.score(0);
    hud.temps(0);
    hud.consigne('Regarde, puis touche le bon mot.');
    hud.question('El cuerpo = le corps');
    api.dire(`El cuerpo ! ${IDEE} Regarde ce que Riko montre, puis touche le bon mot.`);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    api.apres(6, nouvelle);

    return (dt) => {
      temps += dt;
      if(fleche.visible&&partieActive){suivre(partieActive);fleche.position.x=flecheX+.06+Math.sin(temps*6)*.05;fleche.position.y=flecheY;}
      if (anneau.visible) anneau.material.opacity = 0.6 + 0.3 * Math.sin(temps * 5);
    };
  },
};
