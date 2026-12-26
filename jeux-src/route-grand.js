// La route dans le Grand Monde : les ronds-points et les parkings, les panneaux dits au passage, le choix du véhicule,
// les missions du CP à la 6e et leurs films. Textes et voix : assets/data/route.json (tool/permis/route.py).
import * as THREE from 'three';
import ROUTE from '../assets/data/route.json';
import { PANNEAUX, panneau, imagePanneau } from './auto-ecole.js';
import { ROND, PARKING, surParking } from './aventure-grand.js';
import { planter } from './grand-auto-ecole.js';
import { VEHICULES, vehicule, garerVehicule } from './vehicules.js';
import { sons, voix as enregistrement, dire } from './circuit-sons.js';

export const CLASSES = ['CP', 'CE1', 'CE2', 'CM1', 'CM2', '6e'];
const TAU = Math.PI * 2;
const mats = {}, M = (c, plus) => (mats[c + (plus ? 1 : 0)] ??= new THREE.MeshStandardMaterial({ color: c, roughness: 0.92, envMapIntensity: 0.4, ...plus }));
const blanc = new THREE.MeshBasicMaterial({ color: '#f4f4ee', toneMapped: false });
const plat = (g, geo, mat, x, y, z, ry = 0) => { const o = new THREE.Mesh(geo.rotateX(-Math.PI / 2), mat); o.position.set(x, y, z); o.rotation.y = ry; o.receiveShadow = true; g.add(o); return o; };
const boite = (g, w, h, d, mat, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };

export function creerRoute(S, V) {
  const { P, monde } = V, { joueur, kart } = S;
  let signes = [], enCours = null, voixLa = null, silence = 0, dernier = new Map(), tic = 0;

  // ---------------------------------------------------------------- la voix
  async function parler(nom) { voixLa?.stop?.(); voixLa = null; const b = await enregistrement(nom); if (b && S.monde === monde) voixLa = dire(b); return b?.duration || 0; }

  // ---------------------------------------------------------------- les ronds-points et les parkings
  function rondPoint(o) {
    const g = new THREE.Group(), y = P.hauteur(o.x, o.z) + 0.085; g.position.set(o.x, y, o.z);
    plat(g, new THREE.RingGeometry(ROND.ile, ROND.r, 64), M('#59626f'), 0, 0, 0); for (const r of [ROND.r - 0.45, ROND.ile + 0.3]) plat(g, new THREE.RingGeometry(r, r + 0.22, 72), blanc, 0, 0.008, 0);
    for (let i = 0; i < 20; i++) plat(g, new THREE.RingGeometry(9.2, 9.36, 4, 1, i / 20 * TAU, 0.16), blanc, 0, 0.01, 0);
    const bord = new THREE.Mesh(new THREE.TorusGeometry(ROND.ile, 0.22, 10, 56), M('#e9e4d6')); bord.rotation.x = Math.PI / 2; bord.position.y = 0.08; g.add(bord);
    const ile = new THREE.Mesh(new THREE.CylinderGeometry(ROND.ile - 1.6, ROND.ile, 0.75, 48), M('#6fbb45')); ile.position.y = 0.32; ile.receiveShadow = true; g.add(ile);
    const fleurs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.17, 10, 8), M('#ffffff'), 54), m = new THREE.Matrix4(), c = new THREE.Color(); for (let i = 0; i < 54; i++) { const a = i / 54 * TAU * 7, r = 1 + (i % 9) * 0.36; fleurs.setMatrixAt(i, m.makeTranslation(Math.sin(a) * r, 0.8 - Math.max(0, r - 2.4) * 0.1, Math.cos(a) * r)); fleurs.setColorAt(i, c.set(['#ff6b6b', '#ffe35c', '#ff9ff3', '#ffffff'][i % 4])); } g.add(fleurs);
    for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.4, s = planter('b21c1', 1.0, 1.1); s.position.set(Math.sin(a) * (ROND.ile - 1), 0.6, Math.cos(a) * (ROND.ile - 1)); s.rotation.y = a; g.add(s); }
    monde.groupe.add(g); S.mur(o.x, o.z, ROND.ile);
    // à chaque entrée : « rond-point » et « cédez le passage », sur le bord droit de celui qui arrive
    for (const [r, s] of [[o.rayon, o.s], [o.boucle, o.sb]]) for (const k of [-1, 1]) {
      if (!r.ferme && (s + k * 22 < 0 || s + k * 22 > r.L)) continue; for (const [d, id] of [[24, 'ab25'], [15.5, 'ab3a']]) { const q = r.sur(s - k * d, -k * 5.6), p = planter(id, 1.7, 1.3); S.poser(p, q.x, q.z, q.cap + (k > 0 ? Math.PI : 0)); S.mur(q.x, q.z, 0.3); }
    }
  }
  const PLACE_LIBRE = { a: 8.4, b: -3.2 };
  function parking(o) {
    const y = P.hauteur(o.x, o.z) + 0.08, g = new THREE.Group(); g.position.set(o.x, y, o.z); g.rotation.y = o.cap;
    plat(g, new THREE.PlaneGeometry(PARKING.l, PARKING.p), M('#5d6673'), 0, 0, 0); plat(g, new THREE.PlaneGeometry(9, 13), M('#5d6673'), 0, 0.002, PARKING.p / 2 + 5);
    for (let i = 0; i <= 10; i++) { const x = -14 + i * 2.8; for (const z of [-4.9, 4.9]) plat(g, new THREE.PlaneGeometry(0.16, 4.6), blanc, x, 0.01, z * 1.02); }
    for (const [w, d, x, z] of [[28, 0.16, 0, -7.2], [PARKING.l + 0.4, 0.45, 0, -PARKING.p / 2], [0.45, PARKING.p, -PARKING.l / 2, 0], [0.45, PARKING.p, PARKING.l / 2, 0]]) boite(g, w, w > 30 || d > 2 ? 0.2 : 0.02, d, M('#e9e4d6'), x, 0.05, z);
    monde.groupe.add(g);
    const COULEURS = ['#e5432f', '#2864b7', '#ffc53d', '#2E8B57', '#7754bc'];
    [[-12.6, -4.6, 'voiture'], [-9.8, -4.6, 'voiture'], [-4.2, -4.6, 'moto'], [1.4, -4.6, 'voiture'], [-7, 4.6, 'velo'], [-12.6, 4.6, 'voiture'], [12.6, 4.6, 'voiture']].forEach(([a, b, id], i) => { const v = garerVehicule(id, COULEURS[(i + o.s | 0) % 5]); v.position.set(a, 0.02, b); v.rotation.y = b < 0 ? 0 : Math.PI; if (id === 'velo' || id === 'moto') v.scale.setScalar(1.05); g.add(v); const [x, z] = surParking(o, a, b); S.mur(x, z, id === 'voiture' ? 1.2 : 0.5); });
    const pn = planter('c1a', 2.3, 1.6); pn.position.set(5.6, 0, PARKING.p / 2 - 0.4); g.add(pn); { const [x, z] = surParking(o, 5.6, PARKING.p / 2 - 0.4); S.mur(x, z, 0.35); }
  }
  const lieux = () => [...P.ronds.map((o) => ({ id: o.id, x: o.x, z: o.z, voir: 170, nu: ROND.r + 1, faire: async () => rondPoint(o) })), ...P.parkings.map((o) => ({ id: o.id, x: o.x, z: o.z, voir: 170, nu: 21, faire: async () => parking(o) }))];

  // ---------------------------------------------------------------- les panneaux dits au passage
  const appris = () => PANNEAUX.filter((p) => V.a(`panneau-${p.id}`)).length;
  function passer(t) {
    for (const s of signes) {
      const d = Math.hypot(s.x - joueur.x, s.z - joueur.z); if (d > 10.5 || t < (dernier.get(s.code) || 0)) continue;
      compter(s); if (t < silence) continue; const p = panneau(s.code); dernier.set(s.code, t + 45); silence = t + 3;
      const neuf = !V.a(`panneau-${s.code}`); if (neuf) { V.noter(`panneau-${s.code}`); S.gagnerPieces(2); }
      S.bandeau(p.nom, neuf ? `Nouveau dans ton carnet : ${appris()} sur ${PANNEAUX.length}` : p.sens); void parler(`panneau-${s.code}`).then((n) => { if (n) silence = Math.max(silence, t + n + 0.6); }); break;
    }
  }

  // ---------------------------------------------------------------- les missions
  const faite = (id) => V.a(`route-${id}`);
  const rang = () => { const i = CLASSES.indexOf(S.donnees.niveauScolaire); return i < 0 ? CLASSES.length - 1 : i; };
  const ouvertes = () => ROUTE.missions.filter((m) => CLASSES.indexOf(m.classe) <= rang());
  const suivante = () => ouvertes().find((m) => !faite(m.id));
  const etape = () => enCours?.m.etapes[enCours.i];
  const convient = (e, code) => { if (e.codes) return e.codes.includes(code); const p = panneau(code); return e.familles ? e.familles.includes(p.famille) : !V.a(`panneau-${code}`); };
  const plusPres = (l) => l.reduce((a, b) => (!a || Math.hypot(b.x - joueur.x, b.z - joueur.z) < Math.hypot(a.x - joueur.x, a.z - joueur.z) ? b : a), null);
  /** Où aller pour l'étape en cours. */
  function cible() {
    const e = etape(); if (!e) return null;
    if (e.sorte === 'panneaux') return plusPres(signes.filter((s) => convient(e, s.code) && !enCours.vus.has(s.code)));
    if (e.sorte === 'arret') return plusPres(signes.filter((s) => s.code === e.code));
    if (e.sorte === 'rond') return plusPres(P.ronds.filter((r) => !enCours.ronds.has(r.id)));
    if (e.sorte === 'garer') { const o = plusPres(P.parkings); if (!o) return null; const [x, z] = surParking(o, PLACE_LIBRE.a, PLACE_LIBRE.b); return { x, z, o }; }
    return null;
  }
  function compter(s) {
    const e = etape(); if (e?.sorte !== 'panneaux' || enCours.vus.has(s.code) || !convient(e, s.code)) return;
    enCours.vus.add(s.code); enCours.n++; sons.piece(); if (enCours.n >= e.n) reussir(); else montrer();
  }
  function reussir(mot) {
    const e = etape(); enCours.i++; enCours.n = 0; enCours.tour = 0; enCours.arret = 0; enCours.cible = null; sons.fanfare(); for (const c of ['#ffd84a', '#7fe08a', '#5cb8ff']) S.eclabousser(joueur.x, joueur.y + 2, joueur.z, c, 14);
    const suite = etape(), m = enCours.m;
    if (suite) { S.bandeau(mot || 'Très bien !', suite.texte); void parler(mot === 'Bel arrêt !' ? 'route-arret' : 'route-etape').then((d) => setTimeout(() => { if (etape() === suite) void parler(`route-${m.id}-${enCours.i + 1}`); }, d * 1000 + 300)); montrer(); return; }
    enCours = null; montrer(); V.noter(`route-${m.id}`); S.gagnerPieces(30); silence = 0;
    const reste = ouvertes().filter((x) => x.classe === m.classe && !faite(x.id)).length; S.bandeau('Mission réussie !', reste ? m.titre : `Toutes les missions de ${m.classe} sont faites !`); void parler(e.sorte === 'examen' ? 'route-permis' : reste ? 'route-bravo' : 'route-classe-finie');
  }

  // ---- ce qui s'affiche : la mission, sa flèche, la balise au-dessus du but
  const css = document.createElement('style'); css.textContent = `#broute{position:fixed;right:24px;top:198px;width:66px;height:66px;border-radius:50%;border:4px solid #fff;background:#2864b7;box-shadow:0 5px 0 #0004;padding:0;display:grid;place-items:center}#broute img{width:42px;height:42px}
.enmission #mission{display:none!important}.parle #broute,.cine #broute,.parle #rmission,.cine #rmission{opacity:0;pointer-events:none}#rmission{position:fixed;left:12px;right:104px;top:150px;width:fit-content;max-width:330px;display:none;align-items:center;gap:9px;background:#163a6bee;color:#fff;border:3px solid #ffd23d;border-radius:22px;padding:8px 14px 8px 8px;text-align:left;font:inherit;line-height:1.15;z-index:3}#rmission.la{display:flex}#rmission svg{width:34px;height:34px;flex:none}#rmission b{display:block;font-size:17px}#rmission small{font-size:14px}
#route{position:fixed;inset:0;z-index:9;background:#163a6b;color:#fff;overflow:auto;padding:max(14px,env(safe-area-inset-top)) 14px 24px;display:none}#route.la{display:block}#route h1{margin:2px 0 4px;font-size:27px;text-align:center}#route h2{margin:18px 0 8px;font-size:20px}#route p{margin:0 0 8px;text-align:center}#route .g{display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(250px,1fr))}
#route button{font:inherit;border:0;border-radius:20px;text-align:left;padding:12px 14px;background:#fff;color:#1d2433;box-shadow:0 4px 0 #0005}#route button b{display:block;font-size:19px}#route button small{display:block;font-size:14px;line-height:1.3}#route button.faite{background:#c9f0d2}#route button[disabled]{opacity:.45}#route .f{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:18px}#route .f button{text-align:center;background:#ffc53d;font-weight:700}`; document.head.append(css);
  const bouton = document.createElement('button'); bouton.id = 'broute'; bouton.setAttribute('aria-label', 'La route : véhicules et missions'); bouton.innerHTML = `<img src="${imagePanneau('ab25')}" alt="">`; document.body.append(bouton);
  const carton = document.createElement('button'); carton.id = 'rmission'; carton.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4 41 41 24 32 7 41z" fill="#ffd23d" stroke="#7a3f00" stroke-width="3" stroke-linejoin="round"/></svg><span><b></b><small></small></span>'; document.body.append(carton);
  const page = document.createElement('div'); page.id = 'route'; document.body.append(page);
  const balise = new THREE.Mesh(new THREE.ConeGeometry(0.9, 1.8, 20).rotateX(Math.PI), new THREE.MeshBasicMaterial({ color: '#ffd23d', toneMapped: false })), disque = new THREE.Mesh(new THREE.RingGeometry(1.6, 2.2, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffd23d', toneMapped: false })); balise.visible = disque.visible = false; monde.groupe.add(balise, disque);
  function montrer() {
    const e = etape(); carton.classList.toggle('la', !!e); document.body.classList.toggle('enmission', !!e); if (!e) { balise.visible = disque.visible = false; return; }
    carton.querySelector('b').textContent = enCours.m.titre; carton.querySelector('small').textContent = e.sorte === 'panneaux' ? `${e.texte} (${enCours.n} sur ${e.n})` : e.texte;
  }
  carton.onclick = () => { if (S.occupe()) return; if (etape()?.sorte === 'examen') void examen(); else void parler(`route-${enCours.m.id}${enCours.i ? `-${enCours.i + 1}` : ''}`); };
  async function examen() {
    if (S.donnees.permis) { reussir(); return; }
    if ((await S.dialogue('L’examen du code', 'Passe l’examen du code, vingt questions !', ['J’y vais !', 'Plus tard'])) === 0) S.envoyer('jeu', { id: 'permis-riko' });
  }

  // ---- les films : la caméra va voir où il faudra aller
  const vue = (x, z, d, h, tour = 1) => (k) => { const a = 0.6 + k * tour, y = P.hauteur(x, z); return { pos: new THREE.Vector3(x + Math.sin(a) * d, y + h - k * h * 0.25, z + Math.cos(a) * d), vise: new THREE.Vector3(x, y + 1.2, z), fov: 50 }; };
  const ici = (k) => { const a = joueur.cap + 2.6 - k * 0.5; return { pos: new THREE.Vector3(joueur.x + Math.sin(a) * 7, joueur.y + 3, joueur.z + Math.cos(a) * 7), vise: new THREE.Vector3(joueur.x, joueur.y + 1, joueur.z), fov: 46 }; };
  const film = async (titre, sous, plans) => { if (S.kart.actif) joueur.vitesse = 0; await S.cinema.jouer({ titre, sous, musique: 'conte', eleve: true, plans: plans.map(([f, t, v]) => ({ p: 'libre', f, t, v })) }); };
  async function commencer(m) {
    fermer(); await S.prendreKart(m.vehicule); enCours = { m, i: 0, n: 0, vus: new Set(), ronds: new Set(), tour: 0, arret: 0 };
    const c = cible(), but = c ? vue(c.x, c.z, etape().sorte === 'rond' ? 30 : 14, etape().sorte === 'rond' ? 18 : 7) : ici;
    await film(m.titre, `Mission de ${m.classe}`, [[but, m.etapes[0].texte, `route-${m.id}`], [ici, `Prends ${vehicule(m.vehicule).nom.toLowerCase()} : la flèche jaune te montre le chemin.`]]); montrer(); silence = 0;
  }
  async function tutoriel() {
    fermer(); const r = plusPres(P.ronds), p = plusPres(P.parkings), s = plusPres(signes), t = (id) => ROUTE.voix[`route-tuto-${id}`];
    const scene = { bienvenue: ici, choisir: p ? vue(p.x, p.z, 26, 13) : ici, conduire: ici, panneaux: s ? vue(s.x, s.z, 9, 4, 0.7) : ici, missions: ici, rond: r ? vue(r.x, r.z, 30, 19) : ici, parking: p ? vue(p.x, p.z, 24, 14) : ici, stop: (() => { const q = plusPres(signes.filter((x) => x.code === 'ab4')); return q ? vue(q.x, q.z, 10, 4, 0.6) : ici; })(), permis: ici };
    await film('La route de Riko', 'Ton tutoriel', ROUTE.tuto.map((x) => [scene[x.id], t(x.id), `route-tuto-${x.id}`]));
    if (!V.a('route-tuto')) V.noter('route-tuto'); ouvrir();
  }

  // ---- la page de la route : le véhicule, puis les missions année par année
  function fermer() { page.classList.remove('la'); S.parle(false); }
  function ouvrir() {
    if (S.occupe() || S.cinema.actif()) return; S.parle(true); sons.clic(); page.replaceChildren(); page.classList.add('la');
    const t = (n, texte, ou = page) => { const x = document.createElement(n); x.textContent = texte; ou.append(x); return x; }, grille = () => { const g = document.createElement('div'); g.className = 'g'; page.append(g); return g; };
    const carte = (g, titre, lignes, action, plus = '') => { const b = document.createElement('button'); b.className = plus; t('b', titre, b); for (const l of lignes) t('small', l, b); b.onclick = action; g.append(b); return b; };
    t('h1', 'La route de Riko'); t('p', `Ton carnet : ${appris()} panneaux sur ${PANNEAUX.length} · ${ROUTE.missions.filter((m) => faite(m.id)).length} missions sur ${ROUTE.missions.length}`);
    t('h2', 'Comment te déplaces-tu ?'); const v = grille();
    for (const w of VEHICULES) carte(v, w.nom, [`${w.roues} · ${w.force}`, `Où : ${w.ou}`, w.age], () => { fermer(); sons.piece(); void S.prendreKart(w.id); void S.dialogue(w.nom, `${w.dit} ${w.age}.`, ['En route !']); void parler(`route-vehicule-${w.id}`); }, kart.actif && kart.id === w.id ? 'faite' : '');
    for (const c of CLASSES) {
      t('h2', `${c} : mes missions`); const g = grille(), ferme = CLASSES.indexOf(c) > rang();
      for (const m of ROUTE.missions.filter((x) => x.classe === c)) carte(g, `${faite(m.id) ? '✔ ' : ''}${m.titre}`, [ferme ? `Elle t’attend en ${c}.` : m.etapes[0].texte, vehicule(m.vehicule).nom], () => void commencer(m), faite(m.id) ? 'faite' : '').disabled = ferme;
    }
    const f = document.createElement('div'); f.className = 'f'; page.append(f);
    carte(f, 'Le tutoriel', [], () => void tutoriel()); if (enCours) carte(f, 'Arrêter la mission', [], () => { enCours = null; montrer(); fermer(); }); carte(f, 'Fermer', [], fermer);
  }
  bouton.onclick = () => { if (page.classList.contains('la')) fermer(); else if (!V.a('route-tuto') && !S.occupe()) void tutoriel(); else ouvrir(); };

  // ---------------------------------------------------------------- à chaque image
  let t0 = 0, angle = null;
  function maj(t, dt) {
    t0 = t; if (S.cinema.actif() || S.occupe() || V.dedans()) return; tic++; if (tic % 6 === 0) passer(t);
    const e = etape(); if (!e) return; const c = enCours.cible = tic % 20 === 0 || !enCours.cible ? cible() : enCours.cible; if (tic % 30 === 0) montrer();
    if (e.sorte === 'examen') { if (S.donnees.permis) reussir(); else if (!enCours.demande) { enCours.demande = true; void examen(); } return; }
    if (!c) return; const d = Math.hypot(c.x - joueur.x, c.z - joueur.z), y = P.hauteur(c.x, c.z);
    balise.visible = true; balise.position.set(c.x, y + (e.sorte === 'rond' ? 6 : 4.6) + Math.sin(t * 3) * 0.3, c.z); balise.rotation.y = t * 2; disque.visible = e.sorte === 'garer'; if (disque.visible) disque.position.set(c.x, y + 0.14, c.z);
    carton.querySelector('svg').style.transform = `rotate(${(S.lacet() + Math.PI - Math.atan2(c.x - joueur.x, c.z - joueur.z)) * 180 / Math.PI}deg)`;
    const arrete = Math.abs(joueur.vitesse) < 0.6;
    if (e.sorte === 'arret' || e.sorte === 'garer') { const pres = d < (e.sorte === 'garer' ? 2.6 : 8); enCours.arret = pres && arrete ? enCours.arret + dt : 0; if (enCours.arret > 1) { silence = 0; if (e.sorte === 'garer') { void parler('route-garer'); reussir('Bien garé !'); } else reussir('Bel arrêt !'); } return; }
    if (e.sorte === 'rond') {
      const dx = joueur.x - c.x, dz = joueur.z - c.z, r = Math.hypot(dx, dz); if (r > ROND.r + 1.5) { angle = null; enCours.tour = 0; return; }
      const a = Math.atan2(dx, dz); if (angle !== null) enCours.tour += Math.atan2(Math.sin(a - angle), Math.cos(a - angle)); angle = a; // il faut tourner en laissant l'île à sa gauche
      if (enCours.tour < -1.6) { enCours.tour = 0; S.bandeau('Oups !', 'Au rond-point, on tourne par la droite.'); void parler('route-sens-rond'); }
      else if (enCours.tour > 4.7) { enCours.ronds.add(c.id); angle = null; void parler('route-rond'); reussir('Rond-point réussi !'); }
    }
  }
  return {
    lieux, maj, ouvrir, tutoriel, commencer: (id) => commencer(ROUTE.missions.find((m) => m.id === id)), signes: (l) => { signes = l; }, suivante, fermer: () => { document.body.classList.remove('enmission'); bouton.remove(); carton.remove(); page.remove(); css.remove(); enCours = null; },
    etat: () => ({ mission: enCours?.m.id, etape: enCours?.i, n: enCours?.n, cible: enCours && cible(), appris: appris(), faites: ROUTE.missions.filter((m) => faite(m.id)).map((m) => m.id) }),
  };
}
