// Outils partagés par le moteur des jeux (moteur.js), la scène de Renardeau (scene-renardeau.js) et le circuit des
// jeux (scene-circuit.js).
import * as THREE from 'three';
import { creerGestes, GESTES } from './gestes.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

/** Message vers l'application Flutter (canal « Renardeau ») ; gardé aussi dans window.__messages pour les tests. */
export const envoyer = (type, data = {}) => {
  const msg = JSON.stringify({ type, ...data });
  if (window.Renardeau) window.Renardeau.postMessage(msg);
  (window.__messages ||= []).push(msg);
};

const chargeur = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder); // les modèles sont rangés plus serrés (tool/glb/serrer.mjs)
/** Charge un modèle .glb servi par l'application (aucune requête hors du téléphone). */
export const charger = (url) => new Promise((ok, ko) => chargeur.load(url, ok, undefined, ko));

/**
 * Met un modèle à la hauteur voulue, posé sur le sol (y = 0) et centré, dans un groupe neuf. `emprise` vrai : `hauteur`
 * est alors la plus grande largeur au sol (cases de piste, îles, stands).
 */
export function normaliser(objet, hauteur, emprise = false) {
  const t = new THREE.Box3().setFromObject(objet).getSize(new THREE.Vector3());
  objet.scale.multiplyScalar(hauteur / Math.max(emprise ? Math.max(t.x, t.z) : t.y, 0.001));
  const b = new THREE.Box3().setFromObject(objet);
  const c = b.getCenter(new THREE.Vector3());
  objet.position.x -= c.x;
  objet.position.z -= c.z;
  objet.position.y -= b.min.y;
  const groupe = new THREE.Group();
  groupe.add(objet);
  objet.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.frustumCulled = false; } });
  return groupe;
}

/** Rendu WebGL commun aux scènes pilotées par l'application : sRGB, tons doux, ombres adoucies. */
export function creerRendu(canvas, { alpha = false, exposition = 1.05 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  if (alpha) renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = exposition;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  return renderer;
}

/**
 * Garde les images fluides sur un petit téléphone : quand elles traînent, l'image devient un peu moins fine, puis les ombres
 * portées s'arrêtent (sans recompiler les matériaux). À appeler avant chaque rendu avec l'heure de l'image, en millisecondes.
 */
export function qualiteAuto(renderer, lumiere = null) {
  const crans = [1.75, 1.5, 1.3, 1.1, 0.9];
  let cran = 0, avant = null, debut = 0, n = 0, precedente = 0, vain = 0, fige = false;
  const regler = () => { const r = Math.min(devicePixelRatio, crans[cran]); if (r !== renderer.getPixelRatio()) renderer.setPixelRatio(r); };
  regler();
  return (t) => {
    if (fige) return;
    if (avant === null || t - avant > 250) { avant = debut = t; n = 0; return; } // début, retour de veille ou chargement
    avant = t;
    if (++n < 30 || t - debut < 900) return;
    const m = (t - debut) / n; debut = t; n = 0;
    if (m < 20.5) { precedente = 0; return; }
    vain = precedente && m > precedente * 0.94 ? vain + 1 : 0; precedente = m;
    if (vain >= 3) { cran = Math.max(0, cran - 3); fige = true; } // ce n'est pas l'image qui coûte : inutile de la rendre floue
    else if (cran < crans.length - 1) cran++;
    else { fige = true; if (lumiere) { lumiere.shadow.autoUpdate = false; lumiere.shadow.intensity = 0; } }
    regler();
  };
}

/** Tache d'ombre ronde et floue posée au sol (sous un personnage), `largeur` × `profondeur` mètres. */
export function ombreDouce(largeur = 1.5, profondeur = 1.1) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const d = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  d.addColorStop(0, 'rgba(35,50,74,0.45)');
  d.addColorStop(1, 'rgba(35,50,74,0)');
  g.fillStyle = d;
  g.fillRect(0, 0, 128, 128);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(largeur, profondeur), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.002;
  return m;
}

/** Petites animations codées : `animer(durée, (k de 0 à 1) => …)` → Promise résolue à la fin ; `maj(dt)` à chaque image. */
export function creerAnimateur() {
  const liste = [];
  return {
    animer: (duree, fn) => new Promise((ok) => liste.push({ duree, t: 0, fn, ok })),
    maj(dt) {
      for (let i = liste.length - 1; i >= 0; i--) {
        const a = liste[i];
        a.t += dt;
        a.fn(Math.min(1, a.t / a.duree));
        if (a.t >= a.duree) { liste.splice(i, 1); a.ok(); }
      }
    },
  };
}

export const REPOS = 'Idle_11';
export const PAROLES = ['Talk_with_Hands_Open', 'Talk_with_Left_Hand_Raised', 'Talk_with_Right_Hand_Open'];
/** Animations de Renardeau jouées en boucle ; toutes les autres sont jouées une fois, puis la suite s'enchaîne. */
export const BOUCLES = new Set([REPOS, 'Walking', 'Running', 'Listening_Gesture', ...PAROLES]);

const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
/** Gestes de réponse quand l'enfant touche Renardeau (ceux de gestes.js et ceux du modèle). */
export const TOUCHERS = ['Grimace', 'Rire', 'Surpris', 'GrimaceJoues', 'Coeur', 'Bisou', 'TopLa', 'JouesGonflees', 'Chatouilles', 'LeverLaMain', 'Hop_with_Arms_Raised', 'Agree_Gesture'];
/** Petits gestes qu'il fait tout seul quand il attend. */
const ATTENTES = ['LeverLaMain', 'Reflechir', 'Idee', 'PouceLeve', 'Timide', 'Bailler', 'JouesGonflees'];
/** De quoi varier une réaction : une animation du modèle ou l'un des gestes ajoutés qui disent la même chose. */
const VARIANTES = {
  Victory_Cheer: ['Victory_Cheer', 'Applaudir', 'LeverLesBras', 'Hourra'],
  Motivational_Cheer: ['Motivational_Cheer', 'PouceLeve', 'Fort'],
};
/** Une variante au hasard de cette réaction (elle-même si elle n'en a pas). */
export const varier = (nom) => { const v = VARIANTES[nom]; return v ? v[Math.floor(Math.random() * v.length)] : nom; };
/** Les gestes d'une réponse juste : ils font voler les confettis. */
export const BRAVOS = new Set(VARIANTES.Victory_Cheer);
const FETES = new Set([...BRAVOS, 'Motivational_Cheer', 'Hop_with_Arms_Raised', 'Bubble_Dance', 'Wave_One_Hand', 'Clapping_Run', 'LeverLaMain', 'Rire', 'Chatouilles', 'DeuxPouces', 'TopLa', 'Tourner', 'Grimace']);

/**
 * Ce que les animations d'origine ne bougent pas : la queue, les oreilles et la mâchoire du modèle officiel, et un
 * regard qui suit un point. Tout est ajouté image par image par-dessus l'animation en cours ; le fichier du modèle
 * n'est jamais modifié. Appeler `avant()` puis `mixer.update()` puis `apres(dt, nom de l'animation en cours)`.
 */
export function vieRenardeau(racine) {
  racine.updateWorldMatrix(true, true);
  const inverse = racine.getWorldQuaternion(new THREE.Quaternion()).invert();
  const os = {};
  for (const nom of ['Tail1', 'Tail2', 'Tail3', 'LeftEar1', 'LeftEar2', 'RightEar1', 'RightEar2', 'Jaw', 'Head']) {
    // GLTFLoader retire les deux-points des noms (mixamorig:Head → mixamorigHead)
    const o = racine.getObjectByName(nom) || racine.getObjectByName(`mixamorig${nom}`);
    if (!o) continue;
    // axes du personnage (droite, haut, avant) vus depuis l'os
    const versOs = inverse.clone().multiply(o.getWorldQuaternion(new THREE.Quaternion())).invert();
    os[nom] = { o, pose: o.quaternion.clone(), x: X.clone().applyQuaternion(versOs), y: Y.clone().applyQuaternion(versOs), z: Z.clone().applyQuaternion(versOs) };
  }
  const q = new THREE.Quaternion();
  const tourner = (nom, axe, angle) => { const b = os[nom]; if (b) b.o.quaternion.multiply(q.setFromAxisAngle(b[axe], angle)); };
  let t = 0, phase = 0, gaiete = 0, elan = 0, bouche = 0, regardFin = 0, prochaine = 2, oreille = 'Left', secousse = 1;
  const but = new THREE.Vector2(), regard = new THREE.Vector2();
  return {
    /** La bouche mobile (animerBouche de bouche.js), si la scène l'a posée : elle remplace le jeu de la mâchoire. */
    levres: null,
    /** Regarde vers (x, y), de -1 à 1 (droite et haut positifs), pendant `duree` secondes. */
    regarder(x, y, duree = 2.5) {
      but.set(THREE.MathUtils.clamp(Number(x) || 0, -1, 1), THREE.MathUtils.clamp(Number(y) || 0, -1, 1));
      regardFin = t + duree;
    },
    /** Un élan de joie : la queue remue fort et les oreilles se dressent, puis tout se calme. */
    egayer() { elan = 1; },
    avant() { for (const b of Object.values(os)) b.o.quaternion.copy(b.pose); },
    apres(dt, nom = '', parole = false, ou = 0) {
      const parle = PAROLES.includes(nom), joie = FETES.has(nom);
      t += dt;
      // la tête est animée par le modèle : on garde sa pose d'origine pour la rendre avant l'image suivante
      if (os.Head) os.Head.pose.copy(os.Head.o.quaternion);
      elan = Math.max(0, elan - dt / 2.5);
      gaiete += (Math.max(joie ? 1 : 0, elan) - gaiete) * Math.min(1, dt * 4);
      // queue : balancement lent au repos, vif quand il est content ; le bout suit avec du retard
      phase += dt * (1.9 + gaiete * 8);
      const ampleur = 0.13 + gaiete * 0.17 + (parle ? 0.04 : 0);
      for (const [i, nom] of ['Tail1', 'Tail2', 'Tail3'].entries()) {
        tourner(nom, 'y', Math.sin(phase - i * 0.7) * ampleur * (0.8 + i * 0.3));
        tourner(nom, 'x', Math.sin(t * 1.1 - i * 0.5) * 0.04);
      }
      // oreilles : petite secousse de temps en temps, dressées quand il est content
      if (t > prochaine) { secousse = 0; oreille = Math.random() < 0.5 ? 'Left' : 'Right'; prochaine = t + 2.5 + Math.random() * 4; }
      secousse = Math.min(1, secousse + dt / 0.45);
      const coup = Math.sin(secousse * Math.PI * 4) * (1 - secousse) * 0.3;
      for (const cote of ['Left', 'Right']) {
        const sens = cote === 'Left' ? 1 : -1;
        const angle = (cote === oreille ? coup : 0) + Math.sin(t * 1.3 + sens) * 0.025 + gaiete * 0.09 * Math.sin(phase * 0.5);
        tourner(`${cote}Ear1`, 'z', sens * angle);
        tourner(`${cote}Ear2`, 'z', sens * angle * 0.8);
      }
      // bouche : sans la pièce mobile, elle est sculptée fermée ; seul le menton bouge au rythme de syllabes
      this.levres?.maj(dt, { parle: parole, nom, ou, gaiete });
      const syllabe = Math.abs(Math.sin(t * 11.5)) * (0.55 + 0.45 * Math.sin(t * 5.3 + 1)) * (Math.sin(t * 1.7) > -0.85 ? 1 : 0.1);
      bouche += ((parle ? syllabe : gaiete * 0.35) - bouche) * Math.min(1, dt * 22);
      if (!this.levres) tourner('Jaw', 'x', bouche * 0.16);
      // regard : la tête accompagne le doigt, puis revient
      if (t > regardFin) but.set(0, 0);
      regard.lerp(but, Math.min(1, dt * 5));
      tourner('Head', 'y', regard.x * 0.5);
      tourner('Head', 'x', -regard.y * 0.28);
    },
  };
}

/**
 * Pilote des animations d'origine du modèle officiel de Renardeau (gltf chargé, jamais modifié) : fondus, parole
 * pendant un temps donné (les trois gestes au hasard), gestes enchaînés, retour au repos. Chaque animation lancée
 * est signalée à l'application (message « animation »). Appeler `maj(dt)` à chaque image.
 */
export function piloteRenardeau(gltf, { fondu = 0.35, vivant = false } = {}) {
  const mixer = new THREE.AnimationMixer(gltf.scene);
  const vie = vieRenardeau(gltf.scene);
  const actions = {};
  for (const clip of gltf.animations) actions[clip.name] = mixer.clipAction(clip);
  if (!actions[REPOS]) throw new Error(`animation ${REPOS} absente`);
  const gestes = creerGestes(gltf.scene, actions[REPOS].getClip());
  /** L'action d'une animation du modèle ou d'un geste ajouté (calculé à sa première utilisation) ; null : inconnu. */
  const action = (nom) => {
    if (Object.hasOwn(actions, nom)) return actions[nom];
    const clip = gestes.clip(nom);
    return clip ? (actions[nom] = mixer.clipAction(clip)) : null;
  };
  let courante = null, derniereParole = '', dernierToucher = '', parleJusqua = 0, direJusqua = 0, temps = 0;
  let montre = null, attente = 12; // le geste pour montrer ce dont il parle ; le prochain petit geste tout seul
  const auHasard = (noms, sauf) => { const c = noms.filter((n) => n !== sauf); return c[Math.floor(Math.random() * c.length)]; };
  const enParole = () => { const n = courante?.getClip().name; return PAROLES.includes(n) || (n && n === montre); };
  const file = []; // gestes à jouer une fois, après la parole

  function lancer(nom, boucle) {
    const a = action(nom);
    if (!a) return false;
    attente = temps + 9 + Math.random() * 9;
    if (a === courante && boucle) return true;
    a.reset();
    a.setLoop(boucle ? THREE.LoopRepeat : THREE.LoopOnce, Infinity);
    a.clampWhenFinished = !boucle;
    a.setEffectiveWeight(1);
    a.play();
    if (courante && courante !== a) courante.crossFadeTo(a, fondu, false);
    courante = a;
    envoyer('animation', { nom });
    return true;
  }
  function parlerEncore() {
    // il montre, puis il raconte, puis il montre…
    derniereParole = montre && derniereParole !== montre ? montre : auHasard(PAROLES, derniereParole);
    lancer(derniereParole, false);
  }
  /** Après la parole : le prochain geste en attente, sinon le repos. */
  const apresParole = () => { while (file.length) if (lancer(file.shift(), false)) return; lancer(REPOS, true); };
  /** Ce qui suit une animation jouée une fois : la parole si elle continue, sinon la suite. */
  mixer.addEventListener('finished', (e) => { if (e.action === courante) (temps < parleJusqua ? parlerEncore() : apresParole()); });
  const enBoucle = () => courante && courante.loop === THREE.LoopRepeat;

  return {
    actions,
    lancer,
    /** Joue une animation ; `boucle` par défaut : vrai pour le repos, la marche, l'écoute et la parole. */
    jouer(nom, { boucle } = {}) { parleJusqua = 0; vie.levres?.taire(); file.length = 0; lancer(nom, boucle ?? (BOUCLES.has(nom) || Boolean(GESTES[nom]?.boucle))); },
    /** Ce qu'il montre en parlant (l'un des gestes PresenterEcran, PresenterAGauche…), un geste de parole sur deux ; null : rien. */
    presenter(nom) { montre = nom && action(nom) ? nom : null; },
    /** Parle pendant `secondes`, puis joue les gestes de `puis` (une fois chacun) et revient au repos. Un geste en
     *  cours finit d'abord, sauf avec `maintenant`. `levres` : { piste, debut } de l'enregistrement lu. */
    parler(secondes, puis = [], maintenant = false, { piste, debut } = {}) {
      vie.levres?.parler(piste, debut);
      parleJusqua = temps + Math.max(0, Number(secondes) || 0);
      file.length = 0;
      file.push(...puis);
      if (parleJusqua <= temps) { if (enBoucle()) apresParole(); } else if (maintenant || enBoucle()) parlerEncore();
    },
    /** Ses lèvres suivent une voix, sans rien changer à ce que fait son corps (les joueurs de la récré, l'avatar). */
    dire(secondes, { piste, debut } = {}) { vie.levres?.parler(piste, debut); direJusqua = temps + secondes; },
    /** Gestes joués une fois chacun, dans l'ordre, puis retour au repos. */
    enchainer(noms) { parleJusqua = 0; file.length = 0; file.push(...noms); apresParole(); },
    /** Pose la bouche mobile (animerBouche). */
    set levres(l) { vie.levres = l; },
    /** Réaction : un bravo ou un encouragement (voir VARIANTES), une seule fois. */
    reagir(juste) { lancer(varier(juste ? 'Victory_Cheer' : 'Motivational_Cheer'), false); },
    /** Il regarde vers (x, y), de -1 à 1, puis revient de face. */
    regarder: vie.regarder,
    /** On le touche : il est content, et répond par un geste s'il est au repos (sans jamais couper la parole). */
    toucher() {
      vie.egayer();
      if (courante?.getClip().name !== REPOS) return;
      dernierToucher = auHasard(TOUCHERS, dernierToucher);
      lancer(dernierToucher, false);
    },
    get courante() { return courante?.getClip().name; },
    maj(dt) {
      temps += dt;
      vie.avant();
      mixer.update(dt);
      vie.apres(dt, courante?.getClip().name, temps < Math.max(parleJusqua, direJusqua), courante?.time);
      if (vivant && temps > attente && courante === actions[REPOS]) lancer(auHasard(ATTENTES), false);
      // fin du temps de parole : la suite en fondu, sans attendre la fin du geste
      if (parleJusqua && temps >= parleJusqua && enParole()) {
        parleJusqua = 0;
        apresParole();
      }
    },
  };
}

/**
 * Le temps entre deux images, lissé : un téléphone affiche rarement ses images à intervalle régulier, et un pas de temps
 * irrégulier fait trembler tout ce qui bouge. Le temps total reste juste : ce qui est retenu est rendu aux images suivantes.
 */
export function tempsLisse(plafond = 0.05) {
  let avant = null, moyenne = 1 / 60, reste = 0;
  return (t) => {
    const brut = avant === null ? 1 / 60 : t - avant > 400 ? plafond : Math.max(0, (t - avant) / 1000); // très lent ou retour de veille : un pas entier
    if (avant === null || t - avant > 400) { moyenne = brut; reste = 0; }
    avant = t; moyenne += (brut - moyenne) * 0.15; reste += brut;
    const dt = Math.min(plafond, Math.max(0.001, moyenne + (reste - moyenne) * 0.2));
    reste = Math.min(0.1, reste - dt); return dt;
  };
}

/** Met la scène en veille ou la réveille ; l'application l'appelle (window.dormir) quand la page 3D n'est plus à l'écran. */
export function veiller(lancer, arreter) {
  let dort = !!window.__dort, tourne = false;
  const maj = () => { const oui = !dort && !document.hidden; if (oui === tourne) return; tourne = oui; if (oui) lancer(); else arreter(); };
  window.dormir = (oui) => { dort = window.__dort = !!oui; maj(); };
  document.addEventListener('visibilitychange', maj); maj();
}

/** Lance la boucle d'images : `image(dt)` (dt lissé, en secondes, au plus `plafond`) ; tout s'arrête quand la page est cachée. */
export function boucleImages(renderer, image, plafond = 0.05, qualite = null) {
  let pas = tempsLisse(plafond);
  veiller(() => { pas = tempsLisse(plafond); renderer.setAnimationLoop((t) => { qualite?.(t); image(pas(t)); }); }, () => renderer.setAnimationLoop(null));
}

/**
 * Animations intégrées d'un modèle : `repos` en boucle, toutes les autres une fois puis retour en fondu à `repos`.
 * Renvoie { mixer, actions, jouer(nom, boucle?), courante } ; un nom inconnu est ignoré.
 */
export function animateur(racine, clips, repos = 'Repos', fondu = 0.3) {
  const mixer = new THREE.AnimationMixer(racine);
  const actions = Object.fromEntries(clips.map((c) => [c.name, mixer.clipAction(c)]));
  let courante = null;
  const jouer = (nom, boucle = nom === repos) => {
    const a = actions[nom];
    if (!a) return false;
    if (a === courante) { if (!boucle) a.reset(); return true; }
    a.reset();
    a.setLoop(boucle ? THREE.LoopRepeat : THREE.LoopOnce, Infinity);
    a.clampWhenFinished = true;
    a.play();
    if (courante) courante.crossFadeTo(a, fondu, false);
    courante = a;
    return true;
  };
  mixer.addEventListener('finished', (e) => { if (e.action === courante) jouer(repos); });
  jouer(repos);
  return { mixer, actions, jouer, get courante() { return courante?.getClip().name; } };
}
