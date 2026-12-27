import { direEs, boutonEcoute, APRES } from './langues.js';
// planches.js — déroulé commun des jeux « une image, trois ou quatre planches » des nouvelles matières
// (espagnol, sciences, EMC, arts, technologie). Comme anglais.js pour les jeux d'anglais : chaque jeu garde son
// décor et ses manches, et ce fichier gère le tableau, les planches, Renardeau, les explications et la fin.
//
// Mise en page (téléphone debout) : le tableau d'images en haut (y ≈ 3,6), Renardeau à gauche sur son estrade,
// les planches de réponse devant (z = 5). Trois réponses : trois planches l'une sous l'autre ; quatre : deux
// colonnes. Il n'y a ni chrono ni vies : une erreur est toujours expliquée, puis on passe à la suite.
//
// Manche : {
//   dessin(g, l, h)   dessine l'image du tableau (canvas 2D, 640 × 400) ; facultatif,
//   question          la question écrite (cartouche du haut),
//   dire              ce que Renardeau lit (sinon la question),
//   choix             2 à 4 textes de planches,
//   bon               rang de la bonne réponse dans `choix`,
//   explication       phrase dite après la réponse (juste ou non),
//   async avant()     préparation 3D de la manche (un objet qui arrive, une lumière qui change…) ; facultatif,
//   async apres(juste) effet 3D de la réponse ; facultatif,
// }
const POLICE = '"Nunito", "Trebuchet MS", Arial, sans-serif';
const PZ = 5.0;
const Y3 = [1.72, 1.08, 0.44];
const C4 = [[-0.79, 1.5], [0.79, 1.5], [-0.79, 0.82], [0.79, 0.82]];
/** Dessus de la colline, et place d'un compagnon (objet ou animal) à côté de Renardeau. */
export const HAUT = 2.0;
export const PLACE = [0.9, HAUT, 3.0];
export const TL = 640, TH = 400;

export function arrondi(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

/** Écrit un texte centré, la police rétrécit jusqu'à tenir dans `max` pixels (deux lignes si besoin). */
export function ecrire(g, texte, x, y, max, taille, couleur = '#23324A') {
  g.fillStyle = couleur;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const police = (t) => { g.font = `800 ${t}px ${POLICE}`; };
  let t = taille;
  police(t);
  while (g.measureText(texte).width > max && t > taille * 0.72) { t -= 2; police(t); }
  if (g.measureText(texte).width <= max) { g.fillText(texte, x, y); return; }
  // deux lignes, coupées au mot le plus proche du milieu
  const mots = texte.split(' ');
  let i = 1, mieux = Infinity;
  for (let k = 1; k < mots.length; k++) {
    const d = Math.abs(mots.slice(0, k).join(' ').length - mots.slice(k).join(' ').length);
    if (d < mieux) { mieux = d; i = k; }
  }
  const l1 = mots.slice(0, i).join(' '), l2 = mots.slice(i).join(' ');
  t = Math.round(taille * 0.75);
  police(t);
  while (t > 18 && Math.max(g.measureText(l1).width, g.measureText(l2).width) > max) { t -= 2; police(t); }
  g.fillText(l1, x, y - t * 0.55);
  g.fillText(l2, x, y + t * 0.55);
}

function texture(THREE, c) {
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Prépare la scène commune : clairière, estrade de Renardeau, tableau. Renvoie de quoi le jeu ajoute son décor. */
export function scenePlanches(api, { fond = null, herbe = '#7CC65A', tableau = true } = {}) {
  const { THREE, scene, renard } = api;
  api.foret(false);
  api.cadrer({ debout: [[0, 3.1, 11], [0, 3.1, 0]], couche: [[0, 3.6, 12.5], [0, 2.4, 1]] });
  api.boutons([]);
  if (fond) scene.background = new THREE.Color(fond);
  const bois = new THREE.MeshLambertMaterial({ color: '#8A5A33' });

  // la colline : Renardeau à gauche, un compagnon (objet, animal, ampoule…) à droite, en PLACE
  const terre = new THREE.MeshLambertMaterial({ color: '#B98352' });
  const colline = new THREE.Mesh(new THREE.CylinderGeometry(3.0, 3.25, HAUT, 48),
    [terre, new THREE.MeshLambertMaterial({ color: herbe }), terre]);
  colline.position.set(0, HAUT / 2, 1.2);
  colline.receiveShadow = true;
  scene.add(colline);
  renard.groupe.position.set(-1.35, HAUT, 3.0);
  renard.groupe.scale.setScalar(0.75);
  renard.groupe.rotation.y = 0.35;

  // le tableau d'images, en haut
  const c = document.createElement('canvas');
  c.width = TL; c.height = TH;
  const g = c.getContext('2d');
  const tex = texture(THREE, c);
  const cadre = new THREE.Group();
  if (tableau) {
    const fondCadre = new THREE.Mesh(new THREE.BoxGeometry(3.95, 2.55, 0.1), bois);
    const image = new THREE.Mesh(new THREE.PlaneGeometry(3.75, 3.75 * TH / TL), new THREE.MeshBasicMaterial({ map: tex }));
    image.position.z = 0.06;
    cadre.add(fondCadre, image);
    for (const x of [-1.7, 1.7]) {
      const pied = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.7, 8), bois);
      pied.position.set(x, -2.0, -0.05);
      cadre.add(pied);
    }
    cadre.position.set(0, 4.85, 1.2);
    scene.add(cadre);
  }
  const effacer = (couleur = '#FFF8EC') => { g.fillStyle = couleur; g.fillRect(0, 0, TL, TH); };
  effacer();
  tex.needsUpdate = true;
  return { THREE, scene, bois, g, tex, cadre, effacer, maj: () => { tex.needsUpdate = true; } };
}

/** Lance la partie. `o` : { id, decor (de scenePlanches), manches, intro, idee, consigne, fin(juste, total) → { phrase, dire } }. */
export function partiePlanches(api, o) {
  const { THREE, scene, camera, renard, hud } = api;
  const { decor } = o;
  const bois = decor.bois;
  const total = o.manches.length;
  const nMax = Math.max(...o.manches.map((m) => m.choix.length));

  // les planches (créées pour le plus grand nombre de choix ; les autres sont cachées)
  const planches = [];
  for (let i = 0; i < nMax; i++) {
    const c = document.createElement('canvas');
    c.width = 640; c.height = 116;
    const tex = texture(THREE, c);
    const face = new THREE.MeshBasicMaterial({ map: tex });
    const large = nMax === 4 ? 1.5 : 2.9;
    const m = new THREE.Mesh(new THREE.BoxGeometry(large, 0.52, 0.08), [bois, bois, bois, bois, face, bois]);
    m.castShadow = true;
    scene.add(m);
    const p = { m, face, c, g: c.getContext('2d'), tex, large, x: 0, y: 0 };
    api.touchable(m, () => choisir(i));
    planches.push(p);
  }
  const ecrirePlanche = (p, texte) => {
    const { g, c } = p;
    g.fillStyle = '#8A5A33';
    g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = '#FFF8EC';
    arrondi(g, 5, 5, c.width - 10, c.height - 10, 26);
    g.fill();
    g.lineWidth = 8;
    g.strokeStyle = '#E8731A';
    g.stroke();
    ecrire(g, texte, c.width / 2, c.height / 2 + 3, c.width - 70, nMax === 4 ? 70 : 62);
    p.tex.needsUpdate = true;
  };
  if (nMax <= 3) {
    for (const x of [-1.3, 1.3]) {
      const poteau = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 2.15, 10), bois);
      poteau.position.set(x, 1.075, PZ - 0.08);
      scene.add(poteau);
    }
  }

  let manche = -1, juste = 0, ouvert = false, ordre = [], erreurManche=false;
  const proj = (x, y, z) => {
    camera.updateMatrixWorld();
    const v = new THREE.Vector3(x, y, z).project(camera);
    return [Math.round((v.x + 1) / 2 * innerWidth), Math.round((1 - v.y) / 2 * innerHeight)];
  };
  const exposer = () => {
    const m = o.manches[manche];
    window[`__${o.id}`] = {
      ouvert, manche, erreurManche,
      bon: m ? ordre.indexOf(m.bon) : -1,
      points: m ? ordre.map((_, k) => proj(planches[k].x, planches[k].y, PZ + 0.04)) : [],
    };
  };

  const placer = (n) => {
    planches.forEach((p, k) => {
      if (k >= n) { p.m.visible = false; return; }
      p.m.visible = true;
      if (n === 4) [p.x, p.y] = C4[k];
      else if (n === 2) [p.x, p.y] = [0, [1.5, 0.78][k]];
      else [p.x, p.y] = [0, Y3[k]];
      p.m.position.set(p.x, p.y, PZ);
    });
  };

  const finir = () => {
    api.boutons([]);
    hud.consigne('');
    const f = o.fin(juste, total);
    hud.question(f.phrase);
    const etoiles = juste >= Math.ceil(total * 0.85) ? 3 : juste >= Math.ceil(total / 2) ? 2 : 1;
    api.jouer(juste >= total / 2 ? 'Victory_Cheer' : 'Motivational_Cheer');
    api.dire(f.dire);
    api.terminer(etoiles, f.phrase);
  };

  /** La question : dite en français, ou entendue dans la langue du jeu (`son`). */
  const dire = (m) => (m.son ? direEs(api, m.son) : api.dire(m.dire || m.question));

  const nouvelle = async () => {
    manche++;
    ouvert = false; erreurManche=false;
    exposer();
    if (manche >= total) { finir(); return; }
    const m = o.manches[manche];
    hud.consigne(`${o.consigne || 'Question'} ${manche + 1} / ${total}`);
    hud.question(m.question);
    ordre = m.garderOrdre ? m.choix.map((_, k) => k) : api.melanger(m.choix.map((_, k) => k));
    placer(m.choix.length);
    planches.forEach((p, k) => {
      if (k >= m.choix.length) return;
      p.face.color.set('#ffffff');
      p.m.rotation.z = 0;
      ecrirePlanche(p, m.choix[ordre[k]]);
      p.m.scale.set(0.01, 1, 1);
      void api.tween(p.m.scale, { x: 1 }, 0.35, 'rebond');
    });
    if (m.dessin) {
      decor.effacer();
      m.dessin(decor.g, TL, TH);
      decor.maj();
      decor.cadre.scale.set(0.9, 0.9, 1);
      void api.tween(decor.cadre.scale, { x: 1, y: 1 }, 0.45, 'rebond');
    }
    if (m.avant) await m.avant();
    api.jouer(['Talk_with_Hands_Open', 'Talk_with_Right_Hand_Open', 'Talk_with_Left_Hand_Raised'][manche % 3]);
    dire(m);
    api.boutons(m.son ? boutonEcoute(() => ouvert && dire(m)) : []);
    await api.attendre(0.5);
    api.jouer('Listening_Gesture');
    ouvert = true;
    exposer();
  };

  const choisir = (k) => {
    if (!ouvert) return;
    const m = o.manches[manche];
    if (k >= m.choix.length) return;
    ouvert = false;
    exposer();
    const choisi = ordre[k];
    const kb = ordre.indexOf(m.bon);
    const pb = planches[kb];
    if (choisi === m.bon || !m.reessayer) hud.temps((manche + 1) / total);
    pb.face.color.set('#9BE7B8');
    void api.tween(pb.m.scale, { x: 1.05, y: 1.15 }, 0.15, 'sortie').then(() => api.tween(pb.m.scale, { x: 1, y: 1 }, 0.4, 'rebond'));
    const ok = choisi === m.bon;
    if (ok) {
      if(!erreurManche) hud.score(++juste);
      api.etinceler(new THREE.Vector3(pb.x, pb.y, PZ + 0.3));
      hud.bandeau('Bravo !', '#2E8B57', 1100);
      api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
      api.dire(`Bravo ! ${m.explication}`);
    } else {
      const pf = planches[k];
      pf.face.color.set('#B8BEC8');
      void api.tween(pf.m.rotation, { z: 0.08 }, 0.1, 'sortie').then(() => api.tween(pf.m.rotation, { z: 0 }, 0.5, 'elastique'));
      hud.bandeau(m.choix[m.bon].length <= 16 ? `C'était : ${m.choix[m.bon]}` : 'Presque !', '#C0392B', 2000);
      api.jouer('Confused_Scratch', { boucle: false, puis: 'Talk_with_Left_Hand_Raised' });
      api.dire(`Pas tout à fait ! ${m.explication}`);
    }
    if (m.sonApres) direEs(api, m.sonApres, APRES);
    void (async () => {
      if(!ok && m.reessayer){
        // Option explicite par manche : l'enfant fait lui-même la correction.
        erreurManche=true;
        if(m.apresErreur) await m.apresErreur();
        await api.attendre(3.2);
        planches.forEach(p=>{p.face.color.set('#ffffff');p.m.rotation.z=0;});
        if(m.dessin){decor.effacer();m.dessin(decor.g,TL,TH);decor.maj();}
        hud.question(m.question);api.jouer('Listening_Gesture');ouvert=true;exposer();return;
      }
      if (m.apres) await m.apres(ok);
      await api.attendre(ok ? 3.2 : 4.8);
      api.jouer('Idle_11');
      await nouvelle();
    })();
  };

  // toucher Renardeau fait réentendre la question
  api.touchable(renard.groupe, () => {
    const m = o.manches[manche];
    if (ouvert && m) dire(m);
  });

  placer(0);
  hud.score(0);
  hud.temps(0);
  hud.consigne(o.consigneDepart || 'Écoute, puis touche la bonne planche.');
  hud.question(o.idee);
  api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
  api.dire(o.intro);
  exposer();
  api.apres(o.attente || 6, () => { void nouvelle(); });
}

/**
 * Un seul compagnon à la fois sur la colline, en PLACE : `const c = vitrine(api); await c.montrer('animal', 'vache')`.
 * Les modèles déjà chargés sont gardés (cachés) pour être remontrés sans recharger. `c.ami` : le compagnon visible
 * (ou null si le modèle ne charge pas : le jeu continue sans lui).
 */
export function vitrine(api, place = PLACE) {
  const charges = new Map();
  const v = {
    ami: null,
    async montrer(sorte, nom, { taille = 0.75, tourne = -0.3 } = {}) {
      if (v.ami) v.ami.groupe.visible = false;
      const cle = `${sorte}/${nom}`;
      if (!charges.has(cle)) {
        let ami = null;
        try { ami = await (sorte === 'animal' ? api.animal(nom, { taille, position: place, tourne }) : api.objet(nom, { taille, position: place, tourne })); } catch { ami = null; }
        charges.set(cle, ami);
      }
      v.ami = charges.get(cle);
      if (!v.ami) return null;
      const g = v.ami.groupe;
      g.visible = true;
      const s = g.scale.x;
      g.scale.setScalar(s * 0.3);
      void api.tween(g.scale, { x: s, y: s, z: s }, 0.5, 'rebond');
      v.ami.jouer('Coucou');
      return v.ami;
    },
    cacher() { if (v.ami) v.ami.groupe.visible = false; v.ami = null; },
  };
  return v;
}
