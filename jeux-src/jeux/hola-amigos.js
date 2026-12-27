import { niveau, direEs, boutonEcoute, APRES } from '../langues.js';
import { matiere, solPrairie, eclairage, pastille } from './decor-studio-store.js';
// jeux/hola-amigos.js
// Jeu — ¡Hola, los animales! (espagnol, après la leçon 177 « Hola, adiós : saluer en espagnol »).
// Les animaux officiels arrivent un par un sur la colline et saluent en espagnol (¡Hola!, ¡Adiós!, ¡Buenos días!).
// Le mot est écrit dans une bulle. L'enfant touche le panneau qui donne la bonne traduction en français.
// Une erreur est toujours expliquée. Il n'y a ni chrono ni vies. La bulle, la colline et les panneaux sont dessinés en code.
const SALUTS = [
  { es: '¡Hola!', fr: 'Salut !', frDit: 'salut', son: 'ola', astuce: 'On le dit pour saluer, à toute heure. Le h ne se prononce pas.' },
  { es: '¡Adiós!', fr: 'Au revoir !', frDit: 'au revoir', son: 'adiosse', astuce: "On le dit quand on s'en va." },
  { es: '¡Buenos días!', fr: 'Bonjour ! (le matin)', frDit: 'bonjour, le matin', son: 'bouénosse diasse', astuce: 'On le dit le matin, en arrivant.' },
];
const ANIMAUX = [
  { id: 'souris', nom: 'la souris', taille: 0.55 },
  { id: 'poule', nom: 'la poule', taille: 0.8 },
  { id: 'poussin', nom: 'le poussin', taille: 0.55 },
  { id: 'mouton', nom: 'le mouton', taille: 0.95 },
  { id: 'cochon', nom: 'le cochon', taille: 0.85 },
  { id: 'canard', nom: 'le canard', taille: 0.8 },
  { id: 'tortue', nom: 'la tortue', taille: 0.55 },
  { id: 'loup', nom: 'le loup', taille: 1.0 },
  { id: 'lion', nom: 'le lion', taille: 1.05 },
  { id: 'vache', nom: 'la vache', taille: 1.1 },
];
const MANCHES = 8;
const HAUT = 2.0; // dessus de la colline
const XA = 0.85, ZA = 3.0, TOURNE = -0.25; // place de l'animal
const PZ = 5.0; // panneaux
const Y = [1.72, 1.08, 0.44]; // hauteurs des trois planches
const POLICE = '"Nunito", "Trebuchet MS", Arial, sans-serif';
const IDEE = 'En espagnol, on dit « ¡Hola! » pour saluer et « ¡Adiós! » pour dire au revoir.';
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);

function arrondi(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}
function ajuster(g, texte, max, taille) {
  let t = taille;
  g.font = `bold ${t}px ${POLICE}`;
  while (g.measureText(texte).width > max && t > 18) { t -= 2; g.font = `bold ${t}px ${POLICE}`; }
}

export default {
  id: 'hola-amigos',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.foret(false);
    solPrairie(api,'#8DA77A');eclairage(api,{ciel:'#E4EAF4',sol:'#B6AA83',soleil:'#FFF1D3',amb:1.03,key:1.57});
    api.cadrer({ debout: [[0, 3.1, 11], [0, 3.1, 0]], couche: [[0, 3.6, 12.5], [0, 2.4, 1]] });
    api.boutons([]);

    // CP : deux saluts ; CM1 : on écoute sans lire ; CM2 et 6e : on cherche aussi le mot espagnol
    const niv = niveau(api), NP = niv === 1 ? 2 : 3;
    const enEspagnol = (m) => niv === 6 || (niv === 5 && m % 2 === 1);

    // la colline où montent les animaux
    const terre = matiere(THREE,'#B98352','pierre',[9,3],.95);
    const colline = new THREE.Mesh(new THREE.CylinderGeometry(3.0, 3.25, HAUT, 48),
      [terre,matiere(THREE,'#91B36D','herbe',[5,5],.96),terre]);
    colline.position.set(0, HAUT / 2, 1.2);
    colline.receiveShadow = true;
    scene.add(colline);

    // le poteau et les trois planches (une par traduction)
    const bois = matiere(THREE,'#8A5A33','bois',[2,4],.83);
    // Petite place de rencontre : pavés sous les amis, fanions festifs derrière eux.
    const place=new THREE.Mesh(new THREE.CircleGeometry(2.05,36),matiere(THREE,'#D6BA88','pierre',[5,5],.92));
    place.rotation.x=-Math.PI/2;place.position.set(0,HAUT+.012,2.1);scene.add(place);
    const fil=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-2.1,3.8,1.3),new THREE.Vector3(0,3.52,1.3),new THREE.Vector3(2.1,3.8,1.3)]),new THREE.LineBasicMaterial({color:'#785436'}));scene.add(fil);
    for(let i=0;i<9;i++){
      const x=-1.85+i*.46,y=3.52+Math.abs(x)*.13,g=new THREE.Shape();g.moveTo(-.17,0);g.lineTo(.17,0);g.lineTo(0,-.27);g.closePath();
      const f=new THREE.Mesh(new THREE.ShapeGeometry(g),new THREE.MeshStandardMaterial({color:['#D65C3E','#F0C759','#2F7C72'][i%3],side:THREE.DoubleSide,roughness:.9}));f.position.set(x,y,1.3);scene.add(f);
    }
    for (const x of [-1.3, 1.3]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 2.15, 10), bois);
      p.position.set(x, 1.075, PZ - 0.08);
      p.castShadow = true;
      scene.add(p);
    }
    const planches = SALUTS.map((s, i) => {
      const c = document.createElement('canvas');
      c.width = 640; c.height = 116;
      const g = c.getContext('2d');
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      const ecrire = (texte) => {
      g.fillStyle = '#8A5A33';
      g.fillRect(0, 0, c.width, c.height);
      g.fillStyle = '#FFF8EC';
      arrondi(g, 5, 5, c.width - 10, c.height - 10, 26);
      g.fill();
      g.lineWidth = 8;
      g.strokeStyle = '#E8731A';
      g.stroke();
      g.fillStyle = '#23324A';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      ajuster(g, texte, c.width - 80, 62);
      g.fillText(texte, c.width / 2, c.height / 2 + 3);
      tex.needsUpdate = true;
      };
      ecrire(s.fr);
      const face = new THREE.MeshBasicMaterial({ map: tex });
      const m = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.52, 0.08), [bois, bois, bois, bois, face, bois]);
      m.position.set(0, Y[i], PZ);
      m.castShadow = true;
      scene.add(m);
      api.touchable(m, () => choisir(i));
      return { m, face, cible: Y[i], ecrire };
    });

    // la bulle où s'écrit le mot espagnol
    const cBulle = document.createElement('canvas');
    cBulle.width = 640; cBulle.height = 260;
    const gB = cBulle.getContext('2d');
    const texBulle = new THREE.CanvasTexture(cBulle);
    texBulle.colorSpace = THREE.SRGBColorSpace;
    const bulle = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6 * 260 / 640),
      new THREE.MeshBasicMaterial({ map: texBulle, transparent: true, depthWrite: false }));
    bulle.position.set(0.55, 3.8, 3.25);
    bulle.scale.setScalar(0.01);
    bulle.visible = false;
    scene.add(bulle);
    const dessinerBulle = (mot, traduction = '') => {
      gB.clearRect(0, 0, 640, 260);
      gB.fillStyle = '#FFFFFF';
      gB.strokeStyle = '#23324A';
      gB.lineWidth = 8;
      arrondi(gB, 8, 8, 624, 182, 50);
      gB.fill();
      gB.stroke();
      gB.beginPath();
      gB.moveTo(362, 186); gB.lineTo(400, 252); gB.lineTo(432, 186);
      gB.closePath();
      gB.fill();
      gB.beginPath();
      gB.moveTo(362, 190); gB.lineTo(400, 252); gB.lineTo(432, 190);
      gB.stroke();
      gB.textAlign = 'center';
      gB.textBaseline = 'middle';
      if (traduction) {
        gB.fillStyle = '#7754BC';
        ajuster(gB, mot, 570, 74);
        gB.fillText(mot, 320, 68);
        gB.fillStyle = '#2E8B57';
        ajuster(gB, traduction, 570, 50);
        gB.fillText(traduction, 320, 146);
      } else {
        gB.fillStyle = '#7754BC';
        ajuster(gB, mot, 570, 96);
        gB.fillText(mot, 320, 102);
      }
      texBulle.needsUpdate = true;
    };

    // Renardeau sur la colline, tourné vers l'animal
    renard.groupe.position.set(-1.35, HAUT, 3.0);
    renard.groupe.scale.setScalar(0.75);
    renard.groupe.rotation.y = 0.35;
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });

    // les animaux (chargés d'avance, cachés jusqu'à leur tour)
    const choisis = api.melanger(ANIMAUX).slice(0, MANCHES);
    const charges = [];
    for (const def of choisis) {
      const avant = new Set(scene.children);
      let ami = null;
      try { ami = await api.animal(def.id, { taille: def.taille, position: [XA, HAUT, ZA], tourne: TOURNE, toucher: false }); } catch (e) { ami = null; }
      if (!ami) continue;
      const objs = scene.children.filter((o) => !avant.has(o));
      const mobile = objs.length > 0 && objs.every((o) => Math.abs(o.position.x - XA) < 0.3 && Math.abs(o.position.z - ZA) < 0.3);
      if (!mobile) {
        // on ne sait pas le déplacer : il reste seul sur la colline pour toute la partie
        charges.length = 0;
        charges.push({ def, ami, objs: [] });
        break;
      }
      for (const o of objs) {
        o.position.y = HAUT;
        o.userData.p0 = o.position.clone();
        o.userData.r0 = o.rotation.y;
        o.userData.s0 = o.scale.clone();
        o.visible = false;
      }
      charges.push({ def, ami, objs });
    }

    const arriver = async (q) => {
      if (!q || !q.objs.length) { await api.attendre(0.4); return; }
      for (const o of q.objs) {
        const { p0, s0, r0 } = o.userData;
        o.position.set(p0.x + 2.8, p0.y, p0.z);
        o.rotation.y = r0 - 1.4;
        o.scale.set(s0.x * 0.4, s0.y * 0.4, s0.z * 0.4);
        o.visible = true;
        api.tween(o.position, { x: p0.x }, 0.8, 'sortie');
        api.tween(o.scale, { x: s0.x, y: s0.y, z: s0.z }, 0.6, 'rebond');
      }
      await api.attendre(0.8);
      for (const o of q.objs) api.tween(o.rotation, { y: o.userData.r0 }, 0.3, 'sortie');
      await api.attendre(0.3);
    };
    const partir = async (q) => {
      if (!q || !q.objs.length) { await api.attendre(0.3); return; }
      for (const o of q.objs) {
        const { p0, s0, r0 } = o.userData;
        api.tween(o.rotation, { y: r0 + 1.6 }, 0.25, 'sortie');
        api.tween(o.position, { x: p0.x + 2.8 }, 0.8, 'entreeSortie');
        api.tween(o.scale, { x: s0.x * 0.4, y: s0.y * 0.4, z: s0.z * 0.4 }, 0.8, 'entreeSortie');
      }
      await api.attendre(0.85);
      for (const o of q.objs) o.visible = false;
    };

    // trois saluts de chaque sorte (au moins deux), dans le désordre
    const tirage = api.melanger(NP === 2 ? [0, 0, 0, 0, 1, 1, 1, 1] : [0, 0, 0, 1, 1, 1, 2, 2]);
    planches.forEach((p, i) => { p.m.visible = i < NP; });
    let manche = -1, juste = 0, ouvert = false, courant = null;

    const proj = (x, y, z) => {
      camera.updateMatrixWorld();
      const v = new THREE.Vector3(x, y, z).project(camera);
      return [Math.round((v.x + 1) / 2 * innerWidth), Math.round((1 - v.y) / 2 * innerHeight)];
    };
    const exposer = () => {
      window['__hola-amigos'] = {
        ouvert, manche,
        bon: manche >= 0 && manche < MANCHES ? tirage[manche] : -1,
        points: planches.slice(0, NP).map((p) => proj(0, p.cible, PZ + 0.04)),
      };
    };

    const finir = () => {
      api.boutons([]);
      bulle.visible = false;
      hud.consigne('');
      hud.question('¡Hola! = Salut !  ¡Adiós! = Au revoir !');
      const etoiles = juste >= 7 ? 3 : juste >= 4 ? 2 : 1;
      api.jouer(juste >= 4 ? 'Victory_Cheer' : 'Motivational_Cheer');
      api.dire(`${juste} sur ${MANCHES} ! En espagnol, ola veut dire salut, et adiosse veut dire au revoir. Adiosse !`);
      api.terminer(etoiles, `${juste} sur ${MANCHES} ! ¡Hola! pour saluer, ¡Adiós! pour partir.`);
    };

    const nouvelle = async () => {
      manche++;
      exposer();
      if (manche >= MANCHES) return finir();
      hud.question(null);
      const s = SALUTS[tirage[manche]];
      const q = charges.length ? charges[manche % charges.length] : null;
      const nom = q ? q.def.nom : choisis[manche].nom;
      courant = { s, q, nom };
      hud.consigne(`Animal ${manche + 1} / ${MANCHES}`);
      // les planches changent de place
      const ordre = api.melanger([0, 1, 2].slice(0, NP));
      planches.forEach((p, i) => {
        if (i >= NP) return;
        p.ecrire(enEspagnol(manche) ? SALUTS[i].es : SALUTS[i].fr);
        p.face.color.set('#ffffff');
        p.m.rotation.z = 0;
        p.cible = Y[ordre[i]];
        api.tween(p.m.scale, { x: 0.01, y: 1 }, 0.18, 'entreeSortie').then(() => {
          p.m.position.y = p.cible;
          return api.tween(p.m.scale, { x: 1, y: 1 }, 0.3, 'sortie');
        });
      });
      await arriver(q);
      const envers = enEspagnol(manche);
      dessinerBulle(envers ? s.fr : niv >= 4 ? '¿ ? 🔊' : s.es);
      hud.question(envers ? `« ${s.fr} » : comment le dire en espagnol ?` : niv >= 4 ? 'Écoute bien, puis touche la bonne planche.' : '« '+s.es+' » • touche 🔊 pour réécouter.');
      bulle.visible = true;
      bulle.scale.setScalar(0.01);
      api.tween(bulle.scale, { x: 1, y: 1, z: 1 }, 0.45, 'rebond');
      q?.ami?.jouer('Coucou');
      api.jouer('Listening_Gesture');
      hud.consigne(`Animal ${manche + 1} / ${MANCHES} — ${envers ? 'trouve le mot espagnol' : 'que veut dire ce mot ?'}`);
      if (!envers) direEs(api, s.es);
      api.boutons(envers ? [] : boutonEcoute(() => ouvert && direEs(api, s.es)));
      await api.attendre(0.6);
      ouvert = true;
      exposer();
    };

    const suite = async () => {
      api.tween(bulle.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.25, 'sortie').then(() => { bulle.visible = false; });
      api.jouer('Idle_11');
      await partir(courant.q);
      void nouvelle();
    };

    const choisir = (i) => {
      if (!ouvert || i >= NP) return;
      ouvert = false;
      exposer();
      direEs(api, courant.s.es, APRES);
      const { s, q } = courant;
      const bon = tirage[manche];
      hud.temps((manche + 1) / MANCHES);
      const pb = planches[bon];
      hud.question('« '+s.es+' » = '+s.fr);
      pb.face.color.set('#9BE7B8');
      api.tween(pb.m.scale, { x: 1.05, y: 1.15 }, 0.15, 'sortie').then(() => api.tween(pb.m.scale, { x: 1, y: 1 }, 0.4, 'rebond'));
      dessinerBulle(s.es, `= ${s.fr}`);
      if (i === bon) {
        hud.score(++juste);
        api.etinceler(new THREE.Vector3(0, pb.cible, PZ + 0.3));
        hud.bandeau('Bravo !', '#2E8B57', 1100);
        q?.ami?.reagir(true);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        api.dire(`Bravo ! ${cap(s.son)}, ça veut dire ${s.frDit}. ${s.astuce}`);
        api.apres(4.5, suite);
      } else {
        const pf = planches[i];
        pf.face.color.set('#EBA99C');
        api.tween(pf.m.rotation, { z: 0.08 }, 0.1, 'sortie').then(() => api.tween(pf.m.rotation, { z: 0 }, 0.5, 'elastique'));
        hud.bandeau(`C'était « ${s.fr} »`, '#C0392B', 2000);
        q?.ami?.reagir(false);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Talk_with_Left_Hand_Raised' });
        api.dire(`Pas tout à fait ! ${cap(s.son)}, ça veut dire ${s.frDit}. ${s.astuce} Et ${SALUTS[i].frDit}, en espagnol, c'est ${SALUTS[i].son}.`);
        api.apres(6.5, suite);
      }
    };

    // toucher Renardeau fait réentendre le mot
    api.touchable(renard.groupe, () => {
      if (!ouvert || !courant) return;
      if (!enEspagnol(manche)) direEs(api, courant.s.es);
      courant.q?.ami?.jouer('Coucou');
    });

    hud.consigne('Écoute, puis touche la bonne traduction. Riko répète si tu le touches.');
    hud.question(IDEE);
    hud.temps(0);
    hud.score(0);
    api.dire("Les animaux vont te saluer en espagnol ! En espagnol, on dit ola pour saluer, et adiosse pour dire au revoir. Touche le bon panneau.");
    exposer();
    api.apres(7, nouvelle);

    let temps = 0;
    return (dt) => {
      temps += dt;
      // la bulle flotte doucement
      if (bulle.visible) bulle.position.y = 3.8 + Math.sin(temps * 2.2) * 0.04;
    };
  },
};
