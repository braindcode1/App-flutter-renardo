// La vidéo d'une leçon en motion design (outil, rien n'est embarqué dans l'application) : à droite, Renardeau en 3D
// (modèle officiel, jamais modifié) explique comme un professeur avec ses gestes ; à gauche, la carte de la leçon :
// les images de la banque de la leçon, des étiquettes, des compteurs et des transitions bleu-blanc-rouge, synchronisés
// mot à mot sur la voix. Sous la carte, les sous-titres s'allument au fil des mots.
//
// Le temps est virtuel : tool/lecon-video/rendre.mjs appelle window.rendre(t) image par image (Date.now et Math.random
// sont figés), si bien que chaque rendu donne exactement la même vidéo. Données : /timeline.json
// (jeux-src/outils/lecon-video-preparer.mjs), images /banque/<nom>, objets animés /objets/<nom>.glb (facultatifs).
import * as THREE from 'three';
import { charger, normaliser, ombreDouce, piloteRenardeau, animateur } from './commun.js';
import { animerBouche, poserBouche } from './bouche.js';

// ---------- temps et hasard figés
let maintenant = 0;
const ORIGINE = 1.7e12;
Date.now = () => ORIGINE + maintenant * 1000;
let graine = 34;
Math.random = () => {
  graine = (graine + 0x6d2b79f5) | 0;
  let x = Math.imul(graine ^ (graine >>> 15), 1 | graine);
  x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
  return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
};

// ---------- courbes
const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const prog = (t, a, d) => borne((t - a) / d);
const sortDos = (x) => 1 + 2.70158 * (x - 1) ** 3 + 1.70158 * (x - 1) ** 2;
const sortCube = (x) => 1 - (1 - x) ** 3;
const douce = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
/** 0 → 1 à l'entrée (rebond), 1 → 0 à la sortie. */
const presence = (t, debut, fin, entree = 0.5, sortie = 0.35) => (t < debut || t > fin + sortie ? 0 : t < debut + entree ? sortDos(prog(t, debut, entree)) : t > fin ? 1 - douce(prog(t, fin, sortie)) : 1);

const $ = (s) => document.querySelector(s);
const el = (tag, cls, parent, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; parent?.appendChild(e); return e; };
const sansPonctuation = (m) => m.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9']/g, '');

const ICONES = {
  vote: '<svg viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="11" rx="2" fill="#fff" stroke="currentColor" stroke-width="2"/><rect x="8" y="9" width="8" height="2" fill="currentColor"/><path d="M9 3h6v7H9z" fill="#fff" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  fleche: '<svg viewBox="0 0 24 24"><path d="M4 12h13m-5-6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  maison: '<svg viewBox="0 0 24 24"><path d="M3 11 12 4l9 7v9H3z" fill="#fff" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M10 20v-5h4v5" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  loi: '<svg viewBox="0 0 24 24"><path d="M6 3h11a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6z" fill="#fff" stroke="currentColor" stroke-width="2"/><path d="M9 8h7M9 12h7M9 16h4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  lieu: '<svg viewBox="0 0 24 24"><path d="M12 22s7-7 7-12a7 7 0 1 0-14 0c0 5 7 12 7 12z" fill="currentColor"/><circle cx="12" cy="10" r="2.6" fill="#fff"/></svg>',
  horloge: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="#fff" stroke="currentColor" stroke-width="2.4"/><path d="M12 7v5l3 2" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
};

let donnees, scenes, renderer, camera, scene3d, pilote, objets = {};
const actions = []; // { t, faire } triées
let prochaine = 0;
const majs = []; // (t) => void, pour la partie 2D

// ---------- quand : un mot de la scène (« mot », « mot@2 » pour sa deuxième fois) ou un nombre de secondes depuis son début
function quand(s, au) {
  if (au == null) return s.debut;
  if (typeof au === 'number') return s.debut + au;
  const [mot, rang = '1'] = au.split('@');
  const cle = sansPonctuation(mot);
  let n = Number(rang);
  for (const [texte, debut] of s.mots) if (sansPonctuation(texte).startsWith(cle) && --n === 0) return s.debut + debut;
  console.warn(`mot introuvable : ${au} (${s.clip})`);
  return s.debut;
}
const finScene = (i) => (i + 1 < scenes.length ? scenes[i + 1].debut - 0.45 : donnees.total);

// ---------- la carte : une couche par scène, des transitions bleu-blanc-rouge
function image(nom) {
  if (!nom) return null;
  return nom.startsWith('assets/') ? `/${nom}` : `/banque/${nom}`;
}

function construireCarte() {
  const carte = $('#carte');
  scenes.forEach((s, i) => {
    const couche = el('section', 'couche', carte);
    const debut = i === 0 ? -1 : s.debut - 0.45, fin = finScene(i);
    const photos = [];
    if (s.image) photos.push({ div: el('div', 'photo', couche), url: image(s.image), de: debut });
    if (s.image2) photos.push({ div: el('div', 'photo', couche), url: image(s.image2.nom), de: quand(s, s.image2.au) - 0.3 });
    photos.forEach((p) => { p.div.style.backgroundImage = `url("${p.url}")`; });
    if (!s.image) couche.classList.add('vide');
    const sens = i % 2 ? 1 : -1;
    majs.push((t) => {
      const visible = t >= debut && t < fin;
      couche.style.visibility = visible ? 'visible' : 'hidden';
      if (!visible) return;
      const k = prog(t, debut, fin - debut);
      photos.forEach((p, j) => {
        const kk = prog(t, p.de, fin - p.de);
        p.div.style.transform = `scale(${1.05 + 0.11 * kk}) translate(${sens * (kk - 0.5) * 2.4}%, ${(0.5 - kk) * 1.6}%)`;
        p.div.style.opacity = j === 0 ? 1 : douce(prog(t, p.de, 0.6));
      });
      couche.dataset.k = k.toFixed(3);
    });
    for (const e of s.elements || []) construireElement(e, s, i, couche);
  });
  // le volet tricolore entre deux scènes : trois bandes inclinées balaient la carte, l'image change dessous
  const volet = el('div', 'volet', carte);
  const bandes = ['#2B4FA8', '#FFFFFF', '#E0393E'].map((c) => { const b = el('div', 'bande', volet); b.style.background = c; return b; });
  majs.push((t) => {
    const s = scenes.find((x, i) => i > 0 && t > x.debut - 1.0 && t < x.debut + 0.1);
    volet.style.visibility = s ? 'visible' : 'hidden';
    if (!s) return;
    const k = prog(t, s.debut - 1.0, 1.1);
    bandes.forEach((b, j) => { b.style.transform = `translateX(${-150 + 330 * douce(borne(k * 1.25 - j * 0.12))}%) skewX(-14deg)`; });
  });
}

function construireElement(e, s, i, couche) {
  const debut = quand(s, e.au), fin = e.fin ? quand(s, e.fin) : finScene(i) - 0.25;
  const pos = (div) => { if (e.x != null) div.style.left = `${e.x * 100}%`; if (e.y != null) div.style.top = `${e.y * 100}%`; };
  if (e.type === 'titre') {
    const d = el('div', 'grand-titre', couche, `<span>${e.texte}</span>`);
    majs.push((t) => { const p = presence(t, debut, fin, 0.7); d.style.opacity = borne(p * 1.5); d.style.transform = `translate(-50%, ${(1 - p) * 60}px) scale(${0.7 + 0.3 * p})`; });
  } else if (['badge', 'lieu', 'duree'].includes(e.type)) {
    const icone = e.type === 'lieu' ? 'lieu' : e.type === 'duree' ? 'horloge' : e.icone;
    const d = el('div', `badge ${e.type}`, couche, `${icone ? `<i>${ICONES[icone]}</i>` : ''}<span>${e.texte}</span>`);
    d.style.setProperty('--c', e.couleur || (e.type === 'lieu' ? '#E0393E' : e.type === 'duree' ? '#23324A' : '#2B6CD4'));
    pos(d);
    majs.push((t) => {
      const p = presence(t, debut, fin);
      d.style.opacity = borne(p * 2);
      const flotte = Math.sin((t - debut) * 1.7 + i) * 3;
      d.style.transform = e.type === 'duree' ? `scale(${p}) rotate(${(1 - p) * -40}deg)` : `translateY(${(1 - p) * 30 + flotte}px) scale(${0.6 + 0.4 * p})`;
    });
  } else if (e.type === 'compteur') {
    const d = el('div', 'compteur', couche, '<b>0</b><span></span>');
    d.querySelector('span').textContent = e.legende;
    pos(d);
    const fin2 = e.fin ? fin : Math.min(fin, debut + 3.2);
    majs.push((t) => {
      const p = presence(t, debut - 0.15, fin2, 0.55, 0.45);
      d.style.opacity = borne(p * 2);
      d.style.transform = `translate(-50%, -50%) scale(${0.5 + 0.5 * p})`;
      d.querySelector('b').textContent = Math.round(e.valeur * sortCube(prog(t, debut, 1.1)));
    });
  } else if (e.type === 'puces') {
    const ligne = el('div', 'puces', couche);
    pos(ligne);
    const puces = e.liste.map(([texte, au]) => ({ d: el('div', 'puce', ligne, texte), t: quand(s, au) }));
    majs.push((t) => puces.forEach(({ d, t: a }) => { const p = presence(t, a - 0.1, fin, 0.45); d.style.opacity = borne(p * 2); d.style.transform = `translateY(${(1 - p) * 40}px) scale(${p})`; }));
  } else if (e.type === 'drapeau' || e.type === 'echarpe') {
    const d = el('div', e.type, couche, '<i></i><i></i><i></i>');
    const bandes = [...d.children];
    majs.push((t) => {
      const p = presence(t, debut, fin, 0.8);
      d.style.opacity = borne(p * 2);
      if (e.type === 'drapeau') {
        d.style.transform = `scale(${p}) rotate(${(1 - p) * 20}deg)`;
        bandes.forEach((b, j) => { b.style.transform = `translateY(${Math.sin(t * 4.2 - j * 0.9) * 5}px) skewY(${Math.sin(t * 4.2 - j * 0.9 + 0.6) * 4}deg)`; });
      } else {
        d.style.clipPath = `inset(0 ${100 - 100 * sortCube(prog(t, debut, 0.9))}% 0 0)`;
      }
    });
  } else if (e.type === 'equation') {
    const ligne = el('div', 'equation', couche);
    pos(ligne);
    const morceaux = [['pilule bleu', e.gauche], ['signe', '+'], ['pilule rouge', e.droite], ['signe', '='], ['pilule or', e.resultat]]
      .map(([c, texte], j) => ({ d: el('div', c, ligne, texte), t: debut + j * 0.32 }));
    majs.push((t) => morceaux.forEach(({ d, t: a }, j) => {
      const p = presence(t, a, fin, 0.5);
      d.style.opacity = borne(p * 2);
      d.style.transform = `scale(${p * (j === 4 ? 1 + 0.08 * Math.sin(Math.max(0, t - a) * 5) * Math.exp(-Math.max(0, t - a)) : 1)})`;
    }));
  } else if (e.type === 'recap') {
    const grille = el('div', 'recap', couche);
    const cartes = e.cartes.map((c, j) => {
      const d = el('div', 'mini', grille, `<div class="photo"></div><b>${c.texte}</b><span>${c.detail}</span>`);
      d.querySelector('.photo').style.backgroundImage = `url("${image(c.image)}")`;
      return { d, t: quand(s, c.au) - 0.15, j };
    });
    majs.push((t) => cartes.forEach(({ d, t: a, j }) => {
      const p = presence(t, a, fin + 5, 0.6);
      d.style.opacity = borne(p * 2);
      d.style.transform = `translateY(${(1 - p) * 70}px) rotate(${(1 - p) * (j % 2 ? 8 : -8)}deg) scale(${0.6 + 0.4 * p})`;
    }));
  } else if (e.type === 'confettis') {
    const boite = el('div', 'confettis', couche);
    const couleurs = ['#E8731A', '#FFD23F', '#2F9E6E', '#2B6CD4', '#7A4FC9', '#E8486B'];
    const grains = Array.from({ length: 70 }, (_, j) => {
      const d = el('i', '', boite);
      d.style.background = couleurs[j % couleurs.length];
      return { d, x: 0.5 + (Math.random() - 0.5) * 0.3, vx: (Math.random() - 0.5) * 1.3, vy: -1.1 - Math.random() * 0.9, r: Math.random() * 360, vr: (Math.random() - 0.5) * 900 };
    });
    majs.push((t) => {
      const a = t - debut;
      boite.style.display = a < 0 || a > 4 ? 'none' : 'block';
      if (a < 0 || a > 4) return;
      for (const g of grains) {
        g.d.style.left = `${(g.x + g.vx * a * 0.35) * 100}%`;
        g.d.style.top = `${(0.75 + g.vy * a + 0.75 * a * a) * 100}%`;
        g.d.style.transform = `rotate(${g.r + g.vr * a}deg) scale(${1 - a / 4})`;
      }
    });
  }
}

// ---------- titre de chapitre et sous-titres
function construireTextes() {
  const pilule = $('#chapitre');
  majs.push((t) => {
    let i = scenes.findIndex((s, j) => t < finScene(j));
    if (i < 0) i = scenes.length - 1;
    const s = scenes[i], debut = i === 0 ? 0.3 : s.debut - 0.45;
    if (pilule.dataset.i !== String(i)) { pilule.dataset.i = i; pilule.textContent = s.chapitre; }
    const p = presence(t, debut, finScene(i) - 0.1, 0.55, 0.3);
    pilule.style.opacity = borne(p * 2);
    pilule.style.transform = `translateX(${(1 - p) * -40}px)`;
  });
  // les phrases de chaque scène
  const zone = $('#sous-titres');
  const phrases = [];
  scenes.forEach((s) => {
    let courante = [];
    s.mots.forEach(([texte, debut, fin], j) => {
      courante.push({ texte, debut: s.debut + debut, fin: s.debut + fin });
      if (/[.!?]$/.test(texte) || j === s.mots.length - 1) { phrases.push(courante); courante = []; }
    });
  });
  const lignes = phrases.map((mots) => {
    const ligne = el('div', 'phrase', zone);
    mots.forEach((m) => { m.span = el('span', '', ligne, m.texte); });
    return { ligne, mots, debut: mots[0].debut - 0.25, fin: mots[mots.length - 1].fin + 0.45 };
  });
  lignes.forEach((l, i) => { if (lignes[i + 1]) l.fin = Math.min(l.fin, lignes[i + 1].debut); });
  majs.push((t) => lignes.forEach((l) => {
    const p = presence(t, l.debut, l.fin, 0.3, 0.2);
    l.ligne.style.display = p > 0 ? 'block' : 'none';
    if (!p) return;
    l.ligne.style.opacity = borne(p * 2);
    l.ligne.style.transform = `translateY(${(1 - p) * 16}px)`;
    for (const m of l.mots) {
      const dit = t >= m.debut, enCours = dit && t < m.fin + 0.08;
      m.span.className = enCours ? 'dit maintenant' : dit ? 'dit' : '';
      m.span.style.transform = enCours ? `scale(${1 + 0.12 * Math.sin(Math.PI * prog(t, m.debut, Math.max(0.12, m.fin - m.debut)))})` : '';
    }
  }));
}

// ---------- décor : taches de lumière qui flottent derrière tout
function construireDecor() {
  const fond = $('#fond');
  const taches = Array.from({ length: 9 }, (_, i) => {
    const d = el('i', '', fond);
    const taille = 120 + Math.random() * 260;
    Object.assign(d.style, { width: `${taille}px`, height: `${taille}px`, background: ['#FFD9A0', '#FFC6B4', '#BFE3D0', '#C9D9F7'][i % 4] });
    return { d, x: Math.random() * 1280, y: Math.random() * 720, v: 0.2 + Math.random() * 0.5, p: Math.random() * 6 };
  });
  majs.push((t) => taches.forEach((c) => { c.d.style.transform = `translate(${c.x + Math.sin(t * c.v + c.p) * 60}px, ${c.y + Math.cos(t * c.v * 0.8 + c.p) * 40}px)`; }));
}

// ---------- la scène 3D : Renardeau et l'objet animé de la scène
async function construire3D() {
  const toile = $('#scene3d');
  renderer = new THREE.WebGLRenderer({ canvas: toile, antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setSize(toile.clientWidth, toile.clientHeight, false);
  scene3d = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(28, toile.clientWidth / toile.clientHeight, 0.1, 50);
  camera.position.set(0.05, 1.12, 5.1);
  camera.lookAt(0.05, 0.86, 0);
  scene3d.add(new THREE.HemisphereLight('#ffffff', '#ffe2c4', 1.6));
  const principale = new THREE.DirectionalLight('#fff4e0', 2.0);
  principale.position.set(2.5, 5, 4);
  principale.castShadow = true;
  principale.shadow.mapSize.set(1024, 1024);
  principale.shadow.radius = 6;
  principale.shadow.bias = -0.0005;
  Object.assign(principale.shadow.camera, { left: -2, right: 2, top: 2.5, bottom: -1, near: 0.5, far: 15 });
  scene3d.add(principale);
  const contre = new THREE.DirectionalLight('#ffd9a8', 0.9);
  contre.position.set(-3, 3, -4);
  scene3d.add(contre);
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.ShadowMaterial({ opacity: 0.18 }));
  sol.rotation.x = -Math.PI / 2;
  sol.receiveShadow = true;
  scene3d.add(sol, ombreDouce());

  const gltf = await charger('/3d/renardeau.glb');
  const groupe = normaliser(gltf.scene, 1.7);
  groupe.rotation.y = -0.22; // un peu tourné vers la carte, comme un professeur devant son tableau
  scene3d.add(groupe);
  const regler = await poserBouche(gltf.scene);
  pilote = piloteRenardeau(gltf, { vivant: false });
  if (regler) pilote.levres = animerBouche(regler);
  pilote.lancer('Idle_11', true);

  // objets animés de la leçon (Lovable), s'ils existent
  for (const nom of new Set(scenes.map((s) => s.objet).filter(Boolean))) {
    try {
      const g = await charger(`/objets/${nom}.glb`);
      const o = normaliser(g.scene, 0.62);
      o.position.set(0.98, 0, 0.25);
      o.rotation.y = -0.5;
      o.visible = false;
      scene3d.add(o);
      objets[nom] = { o, anim: g.animations.length ? animateur(g.scene, g.animations) : null };
    } catch { /* objet absent : la scène se passe de lui */ }
  }
}

function programmer() {
  const ajouter = (t, faire) => actions.push({ t, faire });
  const premiere = scenes[0];
  if (premiere.entree === 'coucou') ajouter(0.05, () => pilote.lancer('Wave_One_Hand', false));
  scenes.forEach((s, i) => {
    ajouter(s.debut - 0.5, () => pilote.regarder(-0.75, -0.05, 1.3)); // il regarde la nouvelle image
    ajouter(s.debut, () => {
      pilote.presenter(s.presenter || null);
      pilote.parler(s.duree, [], i > 0, { piste: s.bouche, debut: Date.now() });
    });
    for (const g of s.gestes || []) ajouter(quand(s, g.au) - 0.15, () => pilote.lancer(g.geste, false));
  });
  ajouter(donnees.total - 1.9, () => pilote.lancer('Wave_One_Hand', false));
  actions.sort((a, b) => a.t - b.t);
}

function majObjets(t, dt) {
  const i = scenes.findIndex((s, j) => t < finScene(j));
  const nom = scenes[i]?.objet;
  for (const [n, { o, anim }] of Object.entries(objets)) {
    const s = scenes[i];
    const p = n === nom ? presence(t, s.debut - 0.2, finScene(i) - 0.5, 0.7, 0.45) : 0;
    o.visible = p > 0.001;
    if (!o.visible) { o.userData.salue = false; continue; }
    o.scale.setScalar(Math.max(0.001, p));
    o.position.y = Math.abs(Math.sin(t * 2.2)) * 0.02;
    if (!o.userData.salue && anim) { anim.jouer('Coucou'); o.userData.salue = true; }
    anim?.mixer.update(dt);
  }
}

window.rendre = (t) => {
  const dt = Math.max(0, t - maintenant);
  maintenant = t;
  while (prochaine < actions.length && actions[prochaine].t <= t) actions[prochaine++].faire();
  pilote.maj(dt);
  majObjets(t, dt);
  for (const m of majs) m(t);
  renderer.render(scene3d, camera);
};

window.pret = (async () => {
  donnees = await (await fetch('/timeline.json')).json();
  scenes = donnees.scenes;
  document.documentElement.style.setProperty('--matiere', donnees.couleur);
  construireDecor();
  construireCarte();
  construireTextes();
  await construire3D();
  programmer();
  await document.fonts.ready;
  await Promise.all([...document.querySelectorAll('.photo')].map((d) => new Promise((ok) => {
    const url = d.style.backgroundImage.slice(5, -2);
    const im = new Image();
    im.onload = im.onerror = ok;
    im.src = url;
  })));
  window.rendre(0);
  return { total: donnees.total, objets: Object.keys(objets) };
})();
