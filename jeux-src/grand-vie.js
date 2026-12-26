// La vie du Grand Monde : les habitants qui se promènent, les karts qui roulent, les coffres cachés et l'intérieur des maisons.
import * as THREE from 'three';
import { clone as cloner } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { hacher, PAYS, PIECE } from './aventure-grand.js';
import { meubler } from './grand-salle-ia.js';
import { meublerEcole } from './grand-auto-ecole.js';
import { normaliser } from './commun.js';
import { sons } from './circuit-sons.js';
import { KARTS } from './aventure-kart.js';
import { lueur } from './aventure-matieres.js';
import { QUESTIONS, HABITANTS, MAISONS } from './grand-vie-donnees.js';

const TAU = Math.PI * 2, tourner = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * Math.min(1, k), ote = (l, x) => { const i = l.indexOf(x); if (i >= 0) l.splice(i, 1); };
const VENTS = ['le sud', 'le sud-est', "l'est", 'le nord-est', 'le nord', 'le nord-ouest', "l'ouest", 'le sud-ouest'];
/** Où se trouve (x, z) quand on est en j : « à 200 mètres, vers le nord ». */
export function chemin(j, x, z) { const d = Math.hypot(x - j.x, z - j.z), a = Math.atan2(x - j.x, z - j.z); return `à environ ${d < 95 ? Math.max(10, Math.round(d / 10) * 10) : Math.round(d / 50) * 50} mètres, vers ${VENTS[Math.round((a + TAU) / (TAU / 8)) % 8]}`; }

export function creerVie(V) {
  const { S, P, monde } = V, { joueur, kart } = S, g = new THREE.Group(); monde.groupe.add(g);
  const a = (id) => S.donnees.contes.includes(id), noter = (id) => { if (!a(id)) S.donnees.contes.push(id); S.garder(); };
  const repos = () => S.jeu.enCourse() || S.cinema?.actif() || V.dedans();

  // ---------------------------------------------------------------- un personnage de l'école, ou un animal
  async function habitant(qui, haut) {
    if (qui.startsWith('animaux/')) { const m = await S.modele(qui, qui.endsWith('tortue') ? 1 : 1.3); if (!m) return null; return { objet: m.objet, animal: true, mixer: m.anim?.mixer, jouer: (n) => m.anim?.jouer(n) }; }
    const p = await V.cherPerso(qui); if (!p) return null; const c = cloner(p.scene); c.updateMatrixWorld(true); const o = normaliser(c, haut || 1.9), mixer = new THREE.AnimationMixer(o); let la = null, nom = ''; o.traverse((k) => { if (k.isMesh) { k.frustumCulled = false; k.castShadow = true; } });
    return { objet: o, mixer, jouer(n) { if (n === nom) return; const f = p.animations.find((x) => x.name === n); if (!f) return; const y = mixer.clipAction(f); y.reset().play(); if (la) la.crossFadeTo(y, 0.3, false); la = y; nom = n; } };
  }

  // ---------------------------------------------------------------- les habitants : chacun se promène sur son bout de route
  let postes = null; const gens = new Map(); let charge = false, tours = 0;
  function preparer() {
    postes = []; P.routes.forEach((r, k) => { if (r.circuit) return; for (let s = 70, n = k; s < r.L - 40; s += 165, n++) { const c = (hacher(n, k) < 0.5 ? -1 : 1) * (r.large + 1.3), q = r.sur(s, c); if (Math.hypot(q.x, q.z) < 55) continue; let bon = true; for (let d = -14; d <= 14; d += 7) { const e = r.sur(s + d, c); if (P.hauteur(e.x, e.z) < P.mer + 1 || P.proche(e.x, e.z).d < r.large + 0.7) bon = false; } if (!bon) continue; const p = Math.hypot(q.x, q.z) < 190 ? 'terre' : P.pays(q.x, q.z); postes.push({ id: `${k}-${s}`, r, s, c, x: q.x, z: q.z, pays: p, n: postes.filter((o) => o.pays === p).length % 3 }); } });
  }
  async function venir(p) {
    charge = true; const [qui, nom] = HABITANTS[p.pays][p.n]; let h = null; try { h = await habitant(qui); } finally { charge = false; } if (!h || S.monde !== monde || gens.has(p.id)) return;
    const o = S.objet(p.x, p.z, 3, ['Parler', nom], () => void parler(p, h), { icone: 'parler', type: 'habitant', vie: true }), m = Object.assign([p.x, p.z, 0.45], { vie: true }); monde.murs.push(m); g.add(h.objet); Object.assign(h, { p, o, m, s: 0, t: hacher(p.s, p.n) * 40, sens: 1, cap: 0, salue: 0 }); gens.set(p.id, h); h.jouer(h.animal ? 'Repos' : 'Walking');
  }
  function partir(id) { const h = gens.get(id); if (!h) return; g.remove(h.objet); ote(monde.objets, h.o); ote(monde.murs, h.m); gens.delete(id); }
  async function parler(p, h) {
    const [, nom, ...phrases] = HABITANTS[p.pays][p.n], i = (h.fois = (h.fois ?? -1) + 1) % 2; h.cause = true; h.jouer(h.animal ? 'Coucou' : 'Talk_with_Hands_Open'); V.dire(`${p.pays}-${p.n + 1}-${i + 1}`);
    const t = prochain(p.pays), r = await S.dialogue(nom, phrases[i], t ? ['Un trésor ?', 'Au revoir !'] : ['Au revoir !']);
    if (t && r === 0) await S.dialogue(nom, `Un coffre est caché ${chemin(joueur, t.x, t.z)}. Regarde bien : il brille !`, ["J'y vais !"]); h.cause = false; h.salue = 2; h.jouer(h.animal ? 'Repos' : 'Wave_One_Hand');
  }
  function promener(dt, t) {
    postes || preparer(); const cache = repos();
    if (++tours % 24 === 0 && !cache) {
      for (const [id, h] of gens) if (!h.cause && Math.hypot(h.p.x - joueur.x, h.p.z - joueur.z) > 135) partir(id);
      if (!charge && gens.size < 5) { const p = postes.filter((q) => !gens.has(q.id)).map((q) => [Math.hypot(q.x - joueur.x, q.z - joueur.z), q]).filter(([d]) => d < 112).sort((x, y) => x[0] - y[0])[0]; if (p) void venir(p[1]); }
    }
    for (const h of gens.values()) {
      h.objet.visible = !cache; h.m[2] = cache ? 0 : 0.45; if (cache) continue; const { r, s, c } = h.p, d = Math.hypot(h.o.x - joueur.x, h.o.z - joueur.z), pres = (d < (kart.actif ? 8 : 5.5) && !joueur.vehicule) || h.cause; if (d < 75) h.mixer?.update(dt);
      if (pres) { h.cap = tourner(h.cap, Math.atan2(joueur.x - h.o.x, joueur.z - h.o.z), dt * 6); if (!h.arret) { h.arret = true; h.jouer(h.animal ? 'Coucou' : 'Wave_One_Hand'); } }
      else {
        h.salue = Math.max(0, h.salue - dt); if (h.arret && !h.salue) { h.arret = false; h.jouer(h.animal ? 'Repos' : 'Walking'); }
        if (!h.arret) { h.s += h.sens * dt * 1.05; if (Math.abs(h.s) > 13) { h.s = 13 * Math.sign(h.s); h.sens = -h.sens; } const q = r.sur(s + h.s, c); h.o.x = h.m[0] = q.x; h.o.z = h.m[1] = q.z; h.cap = tourner(h.cap, q.cap + (h.sens > 0 ? 0 : Math.PI), dt * 4); }
      }
      h.objet.position.set(h.o.x, P.hauteur(h.o.x, h.o.z) + (h.animal && !h.arret ? Math.abs(Math.sin(t * 7 + s)) * 0.16 : 0), h.o.z); h.objet.rotation.y = h.cap;
    }
  }

  // ---------------------------------------------------------------- les karts des animaux : ils tiennent leur droite et laissent passer l'enfant
  const PILOTES = ['lapin', 'cochon', 'canard', 'ecureuil', 'mouton', 'souris'], voitures = []; let chargeK = false, routesK = null;
  async function garer() {
    chargeK = true; const i = voitures.length, f = KARTS.filter((k) => k.id !== kart.id), [k, p] = await Promise.all([S.modele(f[i % f.length].fichier, 2.5, true), S.modele(`animaux/${PILOTES[(i + Math.floor(joueur.x)) % PILOTES.length] || 'lapin'}`, 1.25)]); chargeK = false; if (!k || S.monde !== monde) return;
    const o = new THREE.Group(); o.add(k.objet); if (p) { p.objet.position.set(0, 0.42, -0.25); o.add(p.objet); } g.add(o); const m = Object.assign([0, 0, 0], { vie: true }); monde.murs.push(m); voitures.push({ o, m, p, r: null, v: 0, cap: 0, attend: 0 });
  }
  function placer(v) {
    routesK ??= P.routes.filter((r) => !r.circuit && r.L > 160); for (let i = 0; i < 14; i++) { const a = Math.random() * TAU, d = 100 + Math.random() * 70, x = joueur.x + Math.sin(a) * d, z = joueur.z + Math.cos(a) * d; let b = null; const near = P.proche(x, z); if (near.d < 30) b = P.routes[near.k]; if (!b || b.circuit || b.L < 160) continue; const s = b.lire(x, z).s; if (!b.ferme && (s < 20 || s > b.L - 20)) continue; const q = b.sur(s); if (Math.hypot(q.x - joueur.x, q.z - joueur.z) < 85) continue; Object.assign(v, { r: b, s, sens: Math.random() < 0.5 ? 1 : -1, v: 7 }); v.cap = q.cap + (v.sens > 0 ? 0 : Math.PI); return; }
  }
  function rouler(dt) {
    const cache = repos(); if (voitures.length < 4 && !chargeK && !cache && tours > 90) void garer();
    for (const v of voitures) {
      if (!v.r) { v.o.visible = false; v.m[2] = 0; if (!cache && tours % 15 === 0) placer(v); continue; } v.o.visible = !cache; v.m[2] = cache ? 0 : 1.05; if (cache) continue;
      const x = v.o.position.x, z = v.o.position.z, dx = Math.sin(v.cap), dz = Math.cos(v.cap), gene = [joueur, ...voitures.filter((q) => q !== v && q.r).map((q) => q.o.position)].some((q) => { const ex = q.x - x, ez = q.z - z, av = ex * dx + ez * dz; return av > 0 && av < 8 && Math.abs(ex * dz - ez * dx) < 2.3 && !(q === joueur && joueur.vehicule); });
      v.v += ((gene ? 0 : 9.5) - v.v) * Math.min(1, dt * (gene ? 5 : 1.2)); v.attend = gene ? v.attend + dt : 0; if (v.attend > 2.2) { v.attend = -4; if (Math.hypot(joueur.x - x, joueur.z - z) < 14) { sons.klaxon(); v.p?.anim?.jouer('Coucou'); } }
      v.s += v.sens * v.v * dt; if (!v.r.ferme && (v.s < 9 || v.s > v.r.L - 9)) { v.sens = v.s < 9 ? 1 : -1; v.s = Math.min(v.r.L - 9, Math.max(9, v.s)); }
      const dr = Math.min(99, ...(v.r.ronds || []).map((k) => Math.abs(k - v.s))), q = v.r.sur(v.s, -v.sens * Math.max(1.95, dr < 9.4 ? Math.sqrt(90 - dr * dr) : 0)) /* autour de l'île du rond-point */, nx = x ? x + (q.x - x) * Math.min(1, dt * 5) : q.x, nz = z ? z + (q.z - z) * Math.min(1, dt * 5) : q.z; if (Math.hypot(q.x - x, q.z - z) > 25) v.o.position.set(q.x, 0, q.z); else v.o.position.set(nx, 0, nz); v.o.position.y = S.sol(v.o.position.x, v.o.position.z) + 0.05;
      v.cap = tourner(v.cap, q.cap + (v.sens > 0 ? 0 : Math.PI), dt * 4); v.o.rotation.y = v.cap; v.m[0] = v.o.position.x; v.m[1] = v.o.position.z; const d = Math.hypot(v.m[0] - joueur.x, v.m[1] - joueur.z); if (d < 60) v.p?.anim?.mixer.update(dt); if (d < 9 && !v.salue) { v.salue = true; v.p?.anim?.jouer('Coucou'); } if (d > 30) v.salue = false; if (d > 215) v.r = null;
    }
  }

  // ---------------------------------------------------------------- les coffres : une question, vingt-cinq pièces, et un éclat par pays
  const ouverts = (p) => P.tresors.filter((t) => (!p || t.pays === p) && a(t.id)).length, prochain = (p) => P.tresors.filter((t) => t.pays === p && !a(t.id)).sort((x, y) => Math.hypot(x.x - joueur.x, x.z - joueur.z) - Math.hypot(y.x - joueur.x, y.z - joueur.z))[0];
  async function coffre(t) {
    const m = await S.modele('carte/coffre-tresor', 1.6); if (!m || S.monde !== monde) return; S.poser(m.objet, t.x, t.z, t.cap); S.mur(t.x, t.z, 0.85); if (m.anim) monde.mixers.push(m.anim.mixer); const y = P.hauteur(t.x, t.z), pan = await V.neuf('panneau-tresor', 2); if (S.monde !== monde) return; if (pan) S.poser(pan, t.x + Math.cos(t.cap) * 2, t.z - Math.sin(t.cap) * 2, t.cap);
    const ouvrir = (vite) => { const c = m.anim?.actions.Ouverture; if (!c) return; m.anim.jouer('Ouverture', false); c.setLoop(THREE.LoopOnce, 1); c.clampWhenFinished = true; if (vite) c.time = c.getClip().duration - 0.05; };
    if (a(t.id)) { ouvrir(true); return; }
    const rayon = S.horsFilm(lueur('#ffcf4a', 1)); rayon.scale.set(2.6, 17, 1); rayon.position.set(t.x, y + 6.5, t.z); rayon.material.opacity = 0.55; rayon.material.blending = THREE.NormalBlending; const rond = S.horsFilm(lueur('#ffe08a', 4.4)); rond.position.set(t.x, y + 1, t.z); monde.groupe.add(rayon, rond); const eclat = (s) => { rond.material.opacity = 0.55 + Math.sin(s * 2.4) * 0.2; rayon.material.opacity = 0.42 + Math.sin(s * 1.7) * 0.14; }; monde.majs.push(eclat);
    const o = S.objet(t.x, t.z, 3, ['Ouvrir', 'Un coffre au trésor'], async () => {
      if (kart.actif) S.quitterKart(); sons.verrou?.(); const [q, bonne, f1, f2, expl] = QUESTIONS[t.pays][t.k]; let choix = [bonne, f1, f2].map((x) => [Math.random(), x]).sort((x, z) => x[0] - z[0]).map((x) => x[1]); V.dire(`tresor-${t.pays}-${t.k + 1}`);
      let intro = `Le coffre pose une question. ${q}`; for (;;) { const r = await S.dialogue('Le coffre au trésor', intro, choix, 'choix'); if (choix[r] === bonne) break; choix = choix.filter((_, i) => i !== r); intro = `Pas tout à fait. Essaie encore ! ${q}`; }
      ote(monde.objets, o); monde.groupe.remove(rayon, rond); ote(monde.majs, eclat); ouvrir(); sons.fanfare(); S.geste('Victory_Cheer'); for (const c of ['#ffd84a', '#ffffff', '#ff9a5c']) S.eclabousser(t.x, y + 1.4, t.z, c, 16); noter(t.id); S.gagnerPieces(25); V.recarte(); V.dire(`tresor-${t.pays}-${t.k + 1}-r`);
      const n = ouverts(t.pays); await S.dialogue('Bravo !', `${expl} Tu gagnes 25 pièces.`, ['Merci !']); if (n === 6) { S.gagnerEclat(`tresor-${t.pays}`); sons.fanfare(); S.bandeau('Les six coffres du pays !', 'Un grand éclat de lumière'); } else S.bandeau('Un trésor !', `${n} coffre${n > 1 ? 's' : ''} sur 6 dans ce pays`);
    }, { icone: 'coffre', type: 'coffre', id: t.id });
  }

  // ---------------------------------------------------------------- l'intérieur des maisons : une pièce par matière
  const SALLES = { ia: ['La salle IA', 'les 7 amis', 'amis-ia', meubler], securite: ['L’auto-école', 'le code de la route', 'permis-riko', meublerEcole] };
  let piece = null, retour = null; const mat = (c, plus = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, envMapIntensity: 0.45, ...plus });
  function planches(c) { const k = document.createElement('canvas'); k.width = k.height = 256; const x = k.getContext('2d'); for (let i = 0; i < 8; i++) for (let j = -1; j < 3; j++) { const l = 0.86 + hacher(i, j + 5) * 0.22; x.fillStyle = `rgb(${205 * l},${150 * l},${96 * l})`; x.fillRect(i * 32, j * 128 + (i % 2) * 64, 31, 127); } const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(c, c * 0.8); t.anisotropy = 4; return t; }
  async function construire(l, v) {
    const G = new THREE.Group(), { large: L, long: Z, x: X, z: ZZ, sol } = PIECE, H = 5.4, c = new THREE.Color(v.couleur), clair = c.clone().lerp(new THREE.Color('#fff8ea'), 0.72); G.position.set(X, sol, ZZ); const boite = (w, h, d, x, y, z, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.receiveShadow = b.castShadow = true; G.add(b); return b; };
    const sols = new THREE.Mesh(new THREE.PlaneGeometry(L * 2, Z * 2).rotateX(-Math.PI / 2), mat('#ffffff', { map: planches(3) })); sols.receiveShadow = true; sols.position.y = 0.02; G.add(sols); const dessous = new THREE.Mesh(new THREE.CircleGeometry(150, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: clair.clone().lerp(new THREE.Color('#fff'), 0.3), fog: false })); dessous.position.y = -0.12; G.add(dessous);
    // les murs ne se voient que de l'intérieur : celui qui est entre la caméra et l'enfant disparaît
    const murs = mat(clair, { side: THREE.BackSide }), bas = mat(c.clone().lerp(new THREE.Color('#7a5a3c'), 0.35), { side: THREE.BackSide }); for (const [w, h, d, y, m] of [[L * 2, H, Z * 2, H / 2, murs], [L * 2 - 0.06, 1.1, Z * 2 - 0.06, 0.55, bas]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [m, m, null, null, m, m].map((q) => q || new THREE.MeshBasicMaterial({ visible: false }))); b.position.y = y; b.receiveShadow = true; G.add(b); }
    const tapis = new THREE.Mesh(new THREE.CircleGeometry(3.1, 48).rotateX(-Math.PI / 2), mat(c)), t2 = new THREE.Mesh(new THREE.RingGeometry(2.3, 2.6, 48).rotateX(-Math.PI / 2), mat('#fff6dd')); tapis.position.y = 0.035; t2.position.y = 0.045; tapis.receiveShadow = t2.receiveShadow = true; G.add(tapis, t2);
    // la grande image du mur du fond, avec son cadre, et le nom de la matière
    const salle = SALLES[l.id], img = salle ? await new THREE.TextureLoader().loadAsync(`/affiches/affiche-${salle[2]}.webp`).then((t) => { t.colorSpace = THREE.SRGBColorSpace; return { t }; }).catch(() => null) : await V.decor(l.pays).catch(() => null), bois = mat('#8a5a34'); if (img) { const t = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 2.9), new THREE.MeshBasicMaterial({ map: img.t, fog: false })), u = t.geometry.attributes.uv; for (let i = 0; i < 4; i++) u.setY(i, 0.33 + u.getY(i) * 0.62); t.position.set(0, 3.05, -Z + 0.14); G.add(t); boite(6.8, 3.3, 0.1, 0, 3.05, -Z + 0.06, bois); }
    const nom = S.texte(salle ? salle[0] : v.nom, salle ? salle[1] : 'la maison', v.couleur); nom.position.set(0, H + 0.3, -Z + 0.4); nom.scale.multiplyScalar(0.62); G.add(nom);
    // une bibliothèque de chaque côté
    const livres = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.8 }), 150), o = new THREE.Object3D(), teinte = new THREE.Color(); let n = 0; for (const s of [-1, 1]) { const x = s * (L - 0.45); boite(0.7, 0.12, 4.4, x, 3.5, -2.6, bois); for (const y of [0.15, 1.25, 2.35]) { boite(0.7, 0.1, 4.4, x, y, -2.6, bois); for (let z = -4.6, i = 0; z < -0.7 && n < 150; i++) { const e = 0.1 + hacher(i, y * 9 + s) * 0.1, h = 0.6 + hacher(i, y * 7 - s) * 0.32; o.position.set(x, y + 0.05 + h / 2, z + e / 2); o.scale.set(0.45, h, e); o.rotation.x = 0; o.updateMatrix(); livres.setMatrixAt(n, o.matrix); livres.setColorAt(n++, teinte.setHSL(hacher(i, y + s * 3), 0.55, 0.55)); z += e + (hacher(i, 4) < 0.12 ? 0.5 : 0.02); } } for (const z of [-4.8, -0.4]) boite(0.7, 3.5, 0.1, x, 1.75, z, bois); S.mur(X + x, ZZ - 1.4, 0.8); S.mur(X + x, ZZ - 2.6, 0.8); S.mur(X + x, ZZ - 3.8, 0.8); } livres.count = n; G.add(livres);
    // la porte, au milieu du mur de devant
    const seuil = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.3).rotateX(-Math.PI / 2), mat(c.clone().multiplyScalar(0.8))); seuil.position.set(0, 0.04, Z - 0.8); G.add(seuil);
    monde.groupe.add(G); const meuble = !salle && await V.neuf(`meuble-m-${l.id}`, 2.6); if (meuble) { meuble.position.set(0, 0, -Z + 1.6); G.add(meuble); }
    if (salle) { await salle[3](S, V, G); return G; } // la salle IA (les sept amis) et l'auto-école : des bornes de jeu et un grand écran
    // les objets de la matière, sur de petits socles
    const places = [[-3.6, -4.6], [3.6, -4.6], [-5.6, 1.6], [5.6, 1.6], [-5.2, 4.4], [5.2, 4.4]]; await Promise.all((V.UNIVERS[l.id] || []).slice(0, 6).map(async (q, i) => { const e = await V.chose(q, i < 2 ? 1.7 : 1.35); if (!e) return; const [x, z] = places[i], b = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.95, 0.5, 24), mat('#fff3da')); b.position.set(x, 0.25, z); b.receiveShadow = b.castShadow = true; G.add(b); e.position.set(x, 0.5, z); e.rotation.y = Math.atan2(-x, -z + 2); G.add(e); S.mur(X + x, ZZ + z, 0.95); V.vivre(e, X, ZZ); }));
    return G;
  }
  async function entrer(l) {
    const v = S.donnees.mondes[l.pays].villages.find((q) => q.id === l.id); if (!v || S.occupe() || S.jeu.enCourse()) return; S.transition(true); sons.clic(); await S.fondu(true); if (kart.actif) S.quitterKart(); retour = { x: l.x, z: l.z + 5, l }; const avant = monde.murs.slice(), objets = monde.objets.slice();
    monde.objets.length = 0; monde.murs.length = 0; piece = { l, avant, objets, majs: new Set(monde.majs) }; document.body.classList.add('dedans'); const [qui, nom, phrase] = MAISONS[l.id], [G, h] = await Promise.all([construire(l, v), habitant(qui, 1.95)]); if (S.monde !== monde) return; piece.G = G; piece.h = h;
    if (h) { h.objet.position.set(0, 0.03, -2.9); G.add(h.objet); h.jouer('Wave_One_Hand'); S.mur(PIECE.x, PIECE.z - 2.9, 0.5); S.objet(PIECE.x, PIECE.z - 2.9, 2.7, ['Écouter', nom], async () => { h.jouer('Talk_with_Hands_Open'); V.dire(`maison-${l.id}`); const neuf = !a(`maison-${l.id}`); await S.dialogue(nom, phrase, ['Merci !']); h.jouer('Idle_11'); if (neuf && S.monde === monde) { noter(`maison-${l.id}`); S.gagnerPieces(10); sons.reussi(); const n = P.lieux.filter((q) => a(`maison-${q.id}`)).length; S.bandeau('Une chose de plus !', `${n} maison${n > 1 ? 's' : ''} visitée${n > 1 ? 's' : ''} sur 27`); } }, { icone: 'parler', type: 'prof' }); }
    S.objet(PIECE.x, PIECE.z + PIECE.long - 0.8, 1.9, ['Sortir', 'Dehors'], () => void sortir(), { icone: 'maison', type: 'porte' });
    for (const x of S.equipe()) x.objet.visible = false; Object.assign(joueur, { x: PIECE.x, z: PIECE.z + 3, cap: Math.PI, vitesse: 0, saut: null }); joueur.y = PIECE.sol; S.recadrer(); await S.fondu(false); S.transition(false); S.bandeau(SALLES[l.id]?.[0] || v.nom, `Chez ${nom}`);
  }
  function vider() { const p = piece; piece = null; document.body.classList.remove('dedans'); if (!p) return null; if (p.G) { monde.groupe.remove(p.G); p.G.traverse((m) => { if (m.isInstancedMesh) m.dispose(); }); } for (let i = monde.majs.length - 1; i >= 0; i--) if (!p.majs.has(monde.majs[i])) monde.majs.splice(i, 1); monde.objets.length = 0; monde.objets.push(...p.objets); monde.murs.length = 0; monde.murs.push(...p.avant); for (const x of S.equipe()) { x.objet.visible = true; x.x = retour.x; x.z = retour.z; } S.menage(); return p; }
  async function sortir() { if (!piece || S.transitionEnCours()) return; S.transition(true); sons.clic(); await S.fondu(true); vider(); Object.assign(joueur, { x: retour.x, z: retour.z, cap: 0, vitesse: 0, saut: null }); joueur.y = S.sol(joueur.x, joueur.z); S.recadrer(); V.replanter(); await S.fondu(false); S.transition(false); }

  function maj(t, dt) {
    promener(dt, t); rouler(dt); if (piece) { piece.h?.mixer?.update(dt); joueur.x = Math.min(PIECE.x + PIECE.large - 0.7, Math.max(PIECE.x - PIECE.large + 0.7, joueur.x)); joueur.z = Math.min(PIECE.z + PIECE.long - 0.6, Math.max(PIECE.z - PIECE.long + 0.7, joueur.z)); }
  }
  return { maj, coffre, entrer, sortir, vider, ouverts, prochain, dedans: () => !!piece, retour: () => retour, noter, a, etat: () => ({ gens: [...gens.values()].map((h) => [h.o.x, h.o.z, h.o.texte[1]]), voitures: voitures.filter((v) => v.r).map((v) => [v.o.position.x, v.o.position.z]), piece: piece?.l.id || null }) };
}
