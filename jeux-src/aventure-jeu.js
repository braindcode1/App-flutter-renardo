// Le jeu par-dessus le monde : sauter, les petits vilains, les pouvoirs, les objets à lancer, la course contre l'ordinateur
// et la coupe, l'île de l'enfant et ses décors. `S` (scene-aventure.js) prête le monde, Renardeau, le kart et les effets.
import * as THREE from 'three';
import { clone as cloner } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { creerVilain, VILAINS, CHEFS, PAR_MONDE } from './aventure-vilains.js';
import { creerCourse, NIVEAUX, OBJETS, tirage, classementCoupe } from './aventure-course.js';
import { ARTEFACTS, emplacements } from './aventure-piste.js';
import { KARTS, PRIX, EQUIPEMENT } from './aventure-kart.js';
import { musique } from './aventure-musique.js';
import { sons } from './circuit-sons.js';
import { poserVitrine } from './aventure-cartes-ile.js';

const $ = (s) => document.querySelector(s);
const ARC = ['#ff6b6b', '#ffb347', '#ffe35c', '#7fe08a', '#5cb8ff', '#b48cff'];
const RANG = ['1er', '2e', '3e', '4e'];
const AMIS = { lapin: 'Lapin', ours: 'Ours', canard: 'Canard', loup: 'Loup', castor: 'Castor', souris: 'Souris' };
/** Combien de temps dure chaque pouvoir (secondes). */
const DUREE = { etoile: 9, renardeau: 11, fleur: 25 };
export const MONDES_COUPE = ['terre', 'feu', 'eau', 'vent', 'air'];

export function creerJeu(S) {
  const { joueur, kart } = S;
  Object.assign(joueur, { air: 0, vy: 0, choc: 0 }); Object.assign(kart, { objetTenu: null, bulle: 0, etourdi: 0 });
  const pouvoir = { type: null, reste: 0 };
  let vilains = [], tirs = [], pieges = [], course = null, coupe = null, reglage = { niveau: 'doux', monde: 'terre' }, appui = 0, aura = null, bulle = null, mini = null, ambiance = null, roue = 0;
  const invincible = () => pouvoir.type === 'etoile' || pouvoir.type === 'renardeau';

  // ---------------------------------------------------------------- la musique suit ce qui se passe
  function ecouter() {
    const roi = vilains.some((v) => v.v.type === 'roi' && !v.v.parti && Math.hypot(v.v.x - joueur.x, v.v.z - joueur.z) < 17) && !kart.actif;
    const m = invincible() ? 'invincible' : course ? 'course' : roi ? 'roi' : ['ile', 'famille'].includes(S.monde.id) ? 'foret' : 'instru';
    if (document.body.classList.contains('cine')) { ambiance = null; return; } if (m !== ambiance) { ambiance = m; musique(m); }
  }

  // ---------------------------------------------------------------- pouvoirs
  function donner(type) {
    pouvoir.type = type; pouvoir.reste = DUREE[type]; sons.avaler(); S.geste(null);
    if (type === 'etoile') { kart.etoile = DUREE.etoile; S.bandeau('Étoile arc-en-ciel !', 'Rien ne peut t\'arrêter'); }
    if (type === 'renardeau') { kart.etoile = DUREE.renardeau; S.bandeau('Le petit Riko !', 'Invincible, et les pièces viennent à toi'); if (!mini) { mini = cloner(S.modeleRenardeau()); mini.scale.multiplyScalar(0.34); const m = new THREE.AnimationMixer(mini); m.clipAction(S.animations().find((a) => a.name === 'Running')).play(); mini.userData.mixer = m; } S.scene.add(mini); }
    if (type === 'fleur') S.bandeau('Fleur de lumière !', 'Lance des boules de lumière');
    for (const c of ARC) S.eclabousser(joueur.x, joueur.y + 1.2, joueur.z, c, 8); majBoutons();
  }
  function finPouvoir() { pouvoir.type = null; pouvoir.reste = 0; if (mini) S.scene.remove(mini); majBoutons(); }
  function majPouvoir(dt, t) {
    if (pouvoir.type && (pouvoir.reste -= dt) <= 0) finPouvoir();
    if (!aura) { const f = (c, o) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { c: { value: new THREE.Color(c) }, o: { value: o } }, vertexShader: 'varying float b; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.); b = 1. - abs(dot(normalize(normalMatrix * normal), normalize(-p.xyz))); gl_Position = projectionMatrix * p; }', fragmentShader: 'uniform vec3 c; uniform float o; varying float b; void main(){ gl_FragColor = vec4(c + b * .25, (.1 + b * b) * o); }' })); m.visible = false; m.frustumCulled = false; S.scene.add(m); return m; }; aura = f('#ffe35c', 0.85); bulle = f('#8fdcff', 0.9); }
    const r = kart.actif ? 1.95 : 1.25, y = joueur.y + joueur.air + (kart.actif ? 0.8 : 0.95);
    aura.visible = invincible() && !(pouvoir.reste < 2 && Math.floor(t * 8) % 2); aura.position.set(joueur.x, y, joueur.z); aura.scale.setScalar(r + Math.sin(t * 9) * 0.05); aura.material.uniforms.c.value.setHSL((t * 0.7) % 1, 0.95, 0.6);
    kart.bulle = Math.max(0, kart.bulle - dt); bulle.visible = kart.actif && kart.bulle > 0; bulle.position.copy(aura.position); bulle.scale.setScalar(2.05 + Math.sin(t * 3) * 0.05);
    if (invincible() && Math.floor(t * 14) !== roue) { roue = Math.floor(t * 14); S.eclabousser(joueur.x, y, joueur.z, ARC[roue % 6], 2); }
    if (mini && pouvoir.type === 'renardeau') { const a = t * 1.9; mini.position.set(joueur.x + Math.cos(a) * r * 1.15, joueur.y + (kart.actif ? 0.9 : 0.05) + Math.abs(Math.sin(t * 6)) * 0.12, joueur.z + Math.sin(a) * r * 1.15); mini.rotation.y = -a; mini.userData.mixer.update(dt); }
    const j = $('#pouvoir'); j.classList.toggle('la', !!pouvoir.type); if (pouvoir.type) { j.style.setProperty('--r', `${Math.max(0, pouvoir.reste / DUREE[pouvoir.type]) * 360}deg`); if (j.dataset.t !== pouvoir.type) { j.dataset.t = pouvoir.type; j.innerHTML = image(pouvoir.type); } }
  }

  // ---------------------------------------------------------------- sauter
  function sauter() { if (S.occupe() || kart.actif || joueur.vehicule || joueur.saut) return; const n = S.donnees.ressorts || 0; if (joueur.air > 0.02) { if (!n || joueur.double) return; joueur.double = true; joueur.vy = 6.4 + n * 0.5; appui = 0; S.eclabousser(joueur.x, joueur.y + joueur.air, joueur.z, '#8fdcff', 14); sons.saut(); return; } joueur.double = false; joueur.vy = 7.2 + n * EQUIPEMENT.ressorts.gain; joueur.air = 0.03; appui = 0.001; sons.saut(); S.sauteAnime(); }
  /** Le bouton est relâché : le saut s'arrête de monter. Bouton gardé : un grand saut. */
  const lacher = () => { if (appui > 0 && appui < 0.14) joueur.court = true; appui = 0; };
  function majSaut(dt) {
    if (joueur.air <= 0 && joueur.vy <= 0) return; if (kart.actif) { joueur.air = joueur.vy = 0; return; }
    if (appui > 0) appui += dt; if (appui > 0.42) appui = 0; joueur.vy -= (appui > 0.1 && joueur.vy > 0 ? 7 : 19) * dt; joueur.air += joueur.vy * dt; if (joueur.air <= 0) { joueur.air = 0; joueur.vy = 0; sons.atterrir(); S.eclabousser(joueur.x, joueur.y + 0.1, joueur.z, '#fff4dc', 5); }
  }

  // ---------------------------------------------------------------- les petits vilains
  async function peupler(plan) {
    vilains = []; tirs = []; pieges = []; course = null; $('#course').classList.remove('la'); const id = S.monde.id; if (!PAR_MONDE[id] && !CHEFS[id]) return;
    const sorte = PAR_MONDE[id] || [], routes = plan.chemins.map(([a, b]) => [a, b, Math.hypot(b[0] - a[0], b[1] - a[1])]).filter((r) => r[2] > 9), lieux = [];
    const loin = (p) => Math.hypot(p[0] - plan.depart[0], p[1] - plan.depart[1]) > 11 && S.auSec(...p);
    if (plan.piste) for (const f of [0.28, 0.55, 0.8]) { const p = plan.piste.sur(plan.piste.L * f, 6.5), q = plan.piste.sur(plan.piste.L * f + 6, 6.5); lieux.push([[p.x, p.z], [q.x, q.z]]); }
    else if (sorte.length) for (let i = 0; lieux.length < 7 && i < routes.length * 2; i++) { const [a, b, l] = routes[i % routes.length], t = i < routes.length ? 0.25 : 0.62, p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], q = [p[0] + (b[0] - a[0]) / l * 4.5, p[1] + (b[1] - a[1]) / l * 4.5]; if (loin(p) && S.auSec(...q)) lieux.push([p, q]); }
    const liste = lieux.map((l, i) => [sorte[i % sorte.length], ...l]);
    if (PAR_MONDE[id] && plan.temple && !S.donnees.eclats.includes(`${id}-roi`)) { const [x, z] = plan.temple; liste.push(plan.lieux.some((l) => !l.cote) ? ['roi', [x + 8, z + 12], [x + 6, z + 9]] : ['roi', [x + 1, z + 17], [x - 1, z + 13]]); }
    if (id === 'harmonie' && !S.donnees.eclats.includes('harmonie-roi')) liste.push(['roi', [3, 14], [-3, 14]]);
    await inviter(liste);
  }
  /** Fait venir des vilains [sorte, d'ici, jusque-là] : au début d'un monde, ou pour une mission du Grand Monde. */
  async function inviter(liste) {
    const id = S.monde.id, plan = S.monde.plan;
    await Promise.all(liste.map(async ([type, de, vers]) => {
      const chef = type === 'roi' ? CHEFS[id] : null, T = chef || VILAINS[type], o = await S.sculpte(chef ? chef.modele : `vilain-${type}`, T.haut); if (S.monde.plan !== plan || !o) return;
      const g = new THREE.Group(); g.add(o); if (chef) { if (chef.teinte) S.repeindre(o, chef.teinte); const c = S.parure(id, chef.haut); g.add(c); g.userData.parure = c; } S.monde.groupe.add(S.horsFilm(g)); vilains.push({ v: creerVilain(type, de, vers, chef), g, o, T, parti: 0, phase: Math.random() * 6 });
    }));
  }
  function gagner(x) { // un vilain est vaincu : il retrouve le sourire et s'envole
    const { v, T } = x; x.envol = 0.001; if (v.type === 'roi') { sons.fanfare(); S.gagnerEclat(`${S.monde.id}-roi`); S.bandeau(`${T.nom} sourit !`, `${T.pieces} pièces et une étoile`); for (const c of ARC) S.eclabousser(v.x, joueur.y + 2, v.z, c, 14); } else { sons.ecraser(); S.missions?.vaincu(); }
    S.gagnerPieces(T.pieces); S.eclabousser(v.x, joueur.y + 0.7, v.z, '#e8ecff', 16);
  }
  function majVilains(dt, t) {
    const libre = !S.occupe() && !joueur.vehicule; joueur.choc = Math.max(0, joueur.choc - dt);
    const j = { x: joueur.x, z: joueur.z, air: joueur.air + (joueur.saut ? 0.9 : 0), vy: joueur.saut ? -1 : joueur.vy, invincible: invincible(), kart: kart.actif, vitesse: joueur.vitesse }, ailleurs = { x: 1e4, z: 1e4 }, abri = S.monde.objets.some((o) => o.type === 'brume' && Math.hypot(o.x - joueur.x, o.z - joueur.z) < 3.4); // on aide un Brumeux : les vilains nous laissent tranquilles
    for (const x of vilains) {
      const { v, g, o, T } = x, pret = joueur.choc <= 0, e = v.maj(dt, libre && pret && (!abri || v.type === 'roi') ? j : ailleurs);
      if (e === 'vaincu') { gagner(x); if (!kart.actif) joueur.vy = 5.6; } else if (e === 'touche') { sons.roi(); joueur.vy = 7.6; joueur.air = Math.max(joueur.air, 0.05); S.eclabousser(v.x, joueur.y + 2.5, v.z, '#b48cff', 26); S.bandeau(T.nom, `Encore ${v.vies} saut${v.vies > 1 ? 's' : ''}`); }
      else if (e === 'choc' || e === 'pique') { joueur.choc = 1.6; sons.aie(); const d = Math.hypot(joueur.x - v.x, joueur.z - v.z) || 1, nx = joueur.x + (joueur.x - v.x) / d * 1.5, nz = joueur.z + (joueur.z - v.z) / d * 1.5; if (S.auSec(nx, nz)) { joueur.x = nx; joueur.z = nz; } joueur.vitesse = 0; joueur.vy = 4; joueur.air = Math.max(joueur.air, 0.05); if (e === 'pique') S.bandeau('Aïe, ça pique !', 'Celle-là, on la contourne'); S.perdreCoeur(); }
      if (x.envol) { x.envol += dt; g.position.y += dt * 4.2; g.rotation.y += dt * 9; g.scale.setScalar(Math.max(0.001, 1 - x.envol / 1.1)); if (x.envol > 1.1) { x.envol = 0; } g.visible = x.envol > 0; continue; }
      const vu = !v.parti && Math.hypot(v.x - joueur.x, v.z - joueur.z) < 42; g.visible = vu; if (!vu) continue; if (g.scale.x < 1) g.scale.setScalar(Math.min(1, g.scale.x + dt * 2));
      const pas = t * (v.type === 'roi' ? 4 : 8) + x.phase, h = Math.abs(Math.sin(pas)); g.position.set(v.x, S.sol(v.x, v.z) + h * T.haut * 0.1, v.z); g.rotation.y = v.cap; o.rotation.z = Math.sin(pas) * 0.1;
      g.userData.parure?.userData.maj?.(t); if (v.elan > 0) o.rotation.x = 0.35; else o.rotation.x = 0;
      const s = v.calme > 0 ? 0.62 + 0.38 * Math.min(1, Math.abs(1.2 - v.calme)) : 1 - (1 - h) * 0.07; o.scale.set(1 + (1 - s) * 0.6, s, 1 + (1 - s) * 0.6);
    }
  }

  // ---------------------------------------------------------------- ce qu'on lance
  const reserve = {}; const objet3d = async (nom, taille) => cloner(await (reserve[nom] ??= S.sculpte(nom, taille).then((o) => o || new THREE.Mesh(new THREE.SphereGeometry(taille / 2, 12, 10).translate(0, taille / 2, 0), new THREE.MeshStandardMaterial({ color: '#a8692e' })))));
  const boule = () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 10), new THREE.MeshBasicMaterial({ color: '#ffd86b' })); return m; };
  function lancerBoule() { // la fleur de lumière, à pied
    if (S.occupe() || pouvoir.type !== 'fleur' || kart.actif) return; sons.lancer(); const m = boule(); S.monde.groupe.add(m);
    const cible = vilains.filter((x) => !x.v.parti).map((x) => ({ x, d: Math.hypot(x.v.x - joueur.x, x.v.z - joueur.z) })).filter((c) => c.d < 15 && Math.cos(Math.atan2(c.x.v.x - joueur.x, c.x.v.z - joueur.z) - joueur.cap) > 0.45).sort((a, b) => a.d - b.d)[0]?.x.v; // elle vise un peu toute seule
    const cap = cible ? Math.atan2(cible.x - joueur.x, cible.z - joueur.z) : joueur.cap; tirs.push({ o: m, x: joueur.x, z: joueur.z, y: joueur.y + 0.9, vx: Math.sin(cap) * 13, vz: Math.cos(cap) * 13, vy: 1, vie: 1.5, rebond: true });
  }
  async function utiliser() { // l'objet du kart
    const n = kart.objetTenu; if (!n || S.occupe() || !kart.actif) return; kart.objetTenu = null; majBoutons();
    if (n === 'bulle') { kart.bulle = 22; sons.bulle(); return; } if (n === 'turbo') { kart.turbo = 2; sons.turbo(); return; } if (n === 'etoile' || n === 'renardeau') return donner(n);
    if (n === 'pomme') sons.lancer(); else sons.colle();
    if (course?.partie) { course.c.lancer(n, { d: course.d, cote: course.cote }); return; }
    const m = await objet3d(n === 'pomme' ? 'pomme-de-pin' : 'pot-de-miel', n === 'pomme' ? 0.75 : 0.7); S.monde.groupe.add(m); const a = Math.sin(joueur.cap), b = Math.cos(joueur.cap);
    if (n === 'pomme') tirs.push({ o: m, x: joueur.x + a * 2, z: joueur.z + b * 2, y: joueur.y + 0.4, vx: a * 24, vz: b * 24, vy: 0, vie: 1.8, roule: true }); else { m.position.set(joueur.x - a * 2.2, joueur.y, joueur.z - b * 2.2); pieges.push({ o: m, vie: 30 }); }
  }
  function majTirs(dt) {
    for (let i = tirs.length - 1; i >= 0; i--) {
      const b = tirs[i]; b.vie -= dt; b.x += b.vx * dt; b.z += b.vz * dt; const y = S.sol(b.x, b.z); if (b.rebond) { b.vy -= 14 * dt; b.y += b.vy * dt; if (b.y < y + 0.3) { b.y = y + 0.3; b.vy = 3.6; } } else b.y = y + 0.05; b.o.position.set(b.x, b.y, b.z); b.o.rotation.x += dt * 14;
      const t = vilains.find((x) => !x.v.parti && !x.envol && Math.hypot(x.v.x - b.x, x.v.z - b.z) < x.T.r + 0.7); if (t) { const e = t.v.vaincre(); if (e === 'vaincu') gagner(t); else { sons.roi(); S.bandeau('Touché !', `Encore ${t.v.vies}`); } }
      if (t || b.vie < 0) { S.eclabousser(b.x, b.y + 0.3, b.z, '#ffd86b', 8); S.monde.groupe.remove(b.o); tirs.splice(i, 1); }
    }
    for (let i = pieges.length - 1; i >= 0; i--) { const p = pieges[i]; p.vie -= dt; const t = vilains.find((x) => !x.v.parti && Math.hypot(x.v.x - p.o.position.x, x.v.z - p.o.position.z) < 1.2); if (t) gagner((t.v.vaincre(), t)); if (t || p.vie < 0) { S.monde.groupe.remove(p.o); pieges.splice(i, 1); } }
  }
  /** Ce que donne une boîte surprise. */
  function surprise(x, y, z) {
    sons.eclat(); for (const c of ARC) S.eclabousser(x, y, z, c, 7);
    if (!kart.actif) { const t = ['pieces', 'fleur', 'etoile', 'renardeau'][Math.floor(Math.random() * 4)]; if (t === 'pieces') { S.gagnerPieces(10); S.bandeau('10 pièces !', 'Bonne pioche'); } else donner(t); return; }
    if (kart.objetTenu) { S.gagnerPieces(3); return; } kart.objetTenu = tirage(course?.partie ? course.place : 0); const o = OBJETS[kart.objetTenu]; if (!course) S.bandeau(o.nom, o.mot); majBoutons();
  }
  function etourdir() { kart.etourdi = 1.3; joueur.vitesse *= 0.2; sons.toucher(); for (const c of ['#ffe35c', '#ffffff']) S.eclabousser(joueur.x, joueur.y + 1.6, joueur.z, c, 10); }

  // ---------------------------------------------------------------- la course
  const piste = () => S.monde.piste;
  async function lancerCourse(options = {}) {
    const plan = S.monde.plan, P = piste(); if (!P || course) return; const niveau = coupe?.niveau || options.niveau || reglage.niveau; S.transition(true); await S.prendreKart(); await S.fondu(true); finPouvoir(); kart.objetTenu = null; kart.bulle = 0; majBoutons();
    const noms = coupe?.noms || Object.keys(AMIS).sort(() => Math.random() - 0.5).slice(0, 3), autres = KARTS.filter((k) => k.id !== kart.id), c = creerCourse(P.L, kart.v * (plan.vite || 1), { niveau, tours: P.L < 190 ? 3 : 2 });
    const pilotes = await Promise.all(noms.map(async (n, i) => { const g = new THREE.Group(), t = new THREE.Group(), k = (await S.modele(autres[(i + 1) % autres.length].fichier, 2.5, true)) || (await S.modele(KARTS[0].fichier, 2.5, true)), a = await S.modele(`animaux/${n}`, 1.25); g.add(t); if (k) t.add(k.objet); if (a) { a.objet.position.set(0, 0.42, -0.25); t.add(a.objet); if (a.anim) S.monde.mixers.push(a.anim.mixer); } S.monde.groupe.add(g); return { g, t, a, nom: n }; }));
    if (S.monde.plan !== plan) return S.transition(false);
    const lots = { pommes: [], miels: [] }; for (const [l, nom, h] of [['pommes', 'pomme-de-pin', 0.8], ['miels', 'pot-de-miel', 0.75]]) for (let i = 0; i < 8; i++) { const o = await objet3d(nom, h); o.visible = false; S.monde.groupe.add(o); lots[l].push(o); }
    Object.assign(joueur, P.sur(0, 0)); joueur.y = S.sol(joueur.x, joueur.z); joueur.vitesse = 0; joueur.saut = null; S.derriere();
    course = { c, pilotes, lots, d: 0, s: 0, cote: 0, partie: false, place: 4, tour: 1, niveau, t: 0 }; placer(0); $('#course').classList.add('la'); afficher({ place: 4, tour: 1 }); ecouter();
    await S.fondu(false); S.parle(true);
    for (const [t, x] of [['3', 'À vos marques'], ['2', 'Prêts'], ['1', 'Attention…']]) { S.bandeau(t, x); sons.clic(); await new Promise((ok) => setTimeout(ok, 850)); }
    if (!course) return; S.bandeau('Partez !', coupe ? `Coupe : course ${coupe.i + 1} sur 5` : `${c.tours} tours de piste`); sons.depart(); S.parle(false); S.transition(false); course.partie = true;
  }
  function placer(dt) {
    const P = piste(); course.c.amis.forEach((a, i) => { const p = P.sur(a.d, a.cote), q = course.pilotes[i]; q.g.position.set(p.x, S.sol(p.x, p.z), p.z); q.g.rotation.y = p.cap; q.t.rotation.y = a.etourdi > 0 ? q.t.rotation.y + dt * 12 : 0; if (a.fini && !q.fete) { q.fete = true; q.a?.anim?.jouer('Bravo'); } });
    for (const l of ['pommes', 'miels']) course.lots[l].forEach((o, i) => { const e = course.c[l][i]; o.visible = !!e; if (!e) return; const p = P.sur(e.d, e.cote); o.position.set(p.x, S.sol(p.x, p.z) + (l === 'pommes' ? 0.1 : 0), p.z); if (l === 'pommes') { o.rotation.y = p.cap; o.rotation.x += dt * 13; } });
  }
  function afficher(e) { $('#course').innerHTML = `<b>${RANG[e.place - 1]}</b><span>tour ${e.tour} sur ${course.c.tours}</span>`; }
  function courir(dt) {
    if (!course?.partie) return; const P = piste(), { s, ecart } = P.lire(joueur.x, joueur.z), L = P.L; let d = s - course.s; if (d > L / 2) d -= L; if (d < -L / 2) d += L; course.s = s; course.cote = ecart; course.t += dt; if (Math.abs(ecart) < 9 && Math.abs(d) < 5) course.d += d;
    const e = course.c.avancer(dt, { d: course.d, cote: ecart, protege: kart.bulle > 0 || kart.etoile > 0 || kart.etourdi > 0 }); placer(dt);
    for (const x of e.evenements) {
      if (x.type === 'lance') { if (x.de !== 'toi') { const p = course.pilotes[x.de].g.position; if (Math.hypot(p.x - joueur.x, p.z - joueur.z) < 25) (x.objet === 'pomme' ? sons.lancer : sons.colle)(); } continue; }
      if (x.qui === 'toi') { if (kart.bulle > 0) { kart.bulle = 0; sons.plop(); S.bandeau('Plop !', 'Ta bulle t\'a protégé'); } else if (!x.protege) { etourdir(); S.bandeau(x.objet === 'miel' ? 'Ça colle !' : 'Oups !', 'On repart !'); } } else { const p = course.pilotes[x.qui]; S.eclabousser(p.g.position.x, p.g.position.y + 1.4, p.g.position.z, '#ffe35c', 14); if (x.de === 'toi') { sons.toucher(); S.bandeau('Touché !', `${AMIS[p.nom]} tourne sur place`); } }
    }
    if (e.place !== course.place || e.tour !== course.tour) { if (e.tour > course.tour) { S.bandeau(e.tour === course.c.tours ? 'Dernier tour !' : `Tour ${e.tour}`, 'Continue !'); sons.eclat(); } course.place = e.place; course.tour = e.tour; afficher(e); }
    if (e.fini) void finirCourse(e.place);
  }
  async function finirCourse(place) {
    const c = course; course = null; $('#course').classList.remove('la'); if (!c) return; const g = S.monde.groupe; if (!place) coupe = null;
    for (const l of Object.values(c.lots)) for (const o of l) g.remove(o);
    if (place) {
      const N = NIVEAUX[c.niveau], n = Math.round(PRIX[place - 1] * N.prix); musique('victoire'); ambiance = 'victoire'; for (const x of ARC) S.eclabousser(joueur.x, joueur.y + 2.5, joueur.z, x, 18); S.gagnerPieces(n);
      const cle = `course-${S.monde.id}-${c.niveau}`, etoile = place === 1 && !S.donnees.eclats.includes(cle); if (etoile) S.gagnerEclat(cle);
      await S.dialogue(place === 1 ? 'Victoire !' : 'Belle course !', `Tu finis ${RANG[place - 1]} et tu gagnes ${n} pièces${etoile ? ' et une étoile' : ''}.${place === 1 ? '' : ' Attrape les boîtes surprises pour rattraper tes amis !'}`, [coupe ? 'Voir le classement' : 'Super !']);
      if (coupe) { const ordre = c.pilotes.map((p, i) => ({ nom: AMIS[p.nom], d: c.c.amis[i].fini ? 1e6 - i : c.c.amis[i].d })).sort((a, b) => b.d - a.d).map((x) => x.nom); ordre.splice(place - 1, 0, 'Riko'); coupe.resultats.push(ordre); for (const p of c.pilotes) g.remove(p.g); return suiteCoupe(); }
    }
    for (const p of c.pilotes) g.remove(p.g); ambiance = null;
  }
  async function suiteCoupe() {
    const cl = classementCoupe(coupe.resultats), rang = cl.findIndex((x) => x.nom === 'Riko'), texte = cl.map((x, i) => `${i + 1}. ${x.nom} : ${x.points}`).join('\n');
    if (++coupe.i < MONDES_COUPE.length) { const r = await S.dialogue(`Coupe : course ${coupe.i} sur 5`, texte, ['Course suivante', 'Arrêter']); if (r === 1) { coupe = null; ambiance = null; return; } await S.aller(MONDES_COUPE[coupe.i]); return lancerCourse(); }
    const n = Math.round([150, 90, 60, 40][rang] * NIVEAUX[coupe.niveau].prix), neuve = rang === 0 && !S.donnees.coupes.includes(coupe.niveau); S.gagnerPieces(n); if (neuve) { S.donnees.coupes.push(coupe.niveau); for (let i = 1; i <= 3; i++) S.gagnerEclat(`coupe-${coupe.niveau}-${i}`); S.garder(); } S.geste('Victory_Cheer'); sons.fanfare();
    await S.dialogue(rang === 0 ? 'Tu gagnes la grande coupe des éléments !' : 'La coupe est finie', `${texte}\nTu gagnes ${n} pièces${neuve ? ' et 3 étoiles' : ''}.`, ['Hourra !']); coupe = null; ambiance = null;
  }
  async function demarrerCourse({ monde, niveau, enCoupe, circuit = 0 }) {
    reglage = { monde, niveau, circuit }; coupe = enCoupe ? { niveau, i: 0, resultats: [], noms: Object.keys(AMIS).sort(() => Math.random() - 0.5).slice(0, 3) } : null;
    const but = enCoupe ? MONDES_COUPE[0] : monde; if (S.monde.id !== but) await S.aller(but); if (but === 'grand') S.monde.piste = S.monde.plan.circuits[circuit]; return lancerCourse();
  }

  // ---------------------------------------------------------------- l'île : les artefacts et les jeux posés par l'enfant
  async function decorer(plan, reglages) {
    const lieux = emplacements(reglages.r);
    await Promise.all(Object.entries(reglages.poses).map(async ([k, v]) => {
      const p = lieux[k], [genre, id] = v.split(':'); if (!p) return;
      if (genre === 'carte') return poserVitrine(S, plan, p, id);
      if (genre === 'jeu') {
        const j = (S.donnees.mesJeux || []).find((x) => x.id === id); if (!j) return; const t = await new THREE.TextureLoader().loadAsync(`/affiches/affiche-${id}.webp`).catch(() => null); if (S.monde.plan !== plan) return; if (t) t.colorSpace = THREE.SRGBColorSpace;
        const g = S.panneau(t); S.poser(g, p.x, p.z, p.cap); S.mur(p.x, p.z, 1.6); S.objet(p.x + Math.sin(p.cap) * 1.6, p.z + Math.cos(p.cap) * 1.6, 3, ['Jouer', j.titre], () => { sons.turbo(); setTimeout(() => S.envoyer('jeu', { id }), 350); }, { icone: 'jeu', type: 'jeu' }); return;
      }
      const a = ARTEFACTS.find((x) => x.id === id); if (!a || !S.donnees.artefacts.includes(id)) return; const o = await S.sculpte(id, a.h); if (!o || S.monde.plan !== plan) return; const b = new THREE.Box3().setFromObject(o), t = b.getSize(new THREE.Vector3());
      if (a.sur) { const q = plan.piste.sur(plan.piste.lire(Math.sin(p.a) * 26, Math.cos(p.a) * 26).s); S.poser(o, q.x, q.z, q.cap + (id === 'tunnel-tronc' ? 0 : Math.PI), id === 'tunnel-tronc' ? -a.h * 0.2 : -0.1); for (const c of [-1, 1]) S.mur(q.x + Math.cos(q.cap) * c * t.x * 0.42, q.z - Math.sin(q.cap) * c * t.x * 0.42, 0.7); if (id === 'tunnel-tronc') S.monde.couverts.push([q.x, q.z, t.z / 2 + 5]); return; }
      S.poser(o, p.x, p.z, p.cap, -0.05); const r = Math.min(t.x, t.z) * 0.44; S.mur(p.x, p.z, r); if (a.tourne) S.monde.majs.push((h) => { o.rotation.y = h * a.tourne; });
      const dx = p.x + Math.sin(p.cap) * r, dz = p.z + Math.cos(p.cap) * r;
      if (id === 'fontaine') S.objet(dx, dz, 2.6, ['Toucher', "L'eau de la fontaine"], () => { S.soigner(); sons.bulle(); S.eclabousser(p.x, S.sol(p.x, p.z) + 4, p.z, '#8fdcff', 40); S.bandeau('Ça fait du bien !', 'Tes cœurs sont rechargés'); }, { icone: 'coeur', type: 'decor' });
      else if (id === 'tribune') for (const [i, n] of ['mouton', 'poule', 'cochon'].entries()) S.modele(`animaux/${n}`, 1.05).then((m) => { if (!m || S.monde.plan !== plan) return; const g = new THREE.Group(), e = new THREE.Group(); g.add(e); m.objet.position.set((i - 1) * t.x * 0.25, a.h * (0.2 + 0.13 * (i % 2)), t.z * (0.12 - 0.2 * (i % 2))); e.add(m.objet); S.poser(g, p.x, p.z, p.cap); if (m.anim) { S.monde.mixers.push(m.anim.mixer); const f = () => { if (S.monde?.plan === plan) { m.anim.jouer(['Bravo', 'Danse', 'Coucou'][i]); setTimeout(f, 4200 + i * 700); } }; setTimeout(f, i * 500); } });
      else S.objet(dx, dz, 2.6, ['Admirer', a.nom], () => { sons.eclat(); S.geste('Agree_Gesture'); for (const c of ARC) S.eclabousser(p.x, S.sol(p.x, p.z) + a.h * 0.7, p.z, c, 8); S.bandeau(a.nom, a.mot); }, { icone: 'etoile', type: 'decor' });
    }));
  }
  /** Deux fleurs de lumière à cueillir dans chaque monde. */
  async function fleurs(plan) {
    if (!PAR_MONDE[S.monde.id]) return; const f = await S.sculpte('fleur-lumiere', 1.15); if (!f || S.monde.plan !== plan) return;
    const lieux = plan.piste ? [plan.piste.sur(plan.piste.L * 0.5, 4.6)] : plan.chemins.filter(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]) > 8).filter((_, i) => i % 3 === 1).slice(0, 2).map(([a, b]) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { x: a[0] + (b[0] - a[0]) * 0.5 - (b[1] - a[1]) / l * 1.4, z: a[1] + (b[1] - a[1]) * 0.5 + (b[0] - a[0]) / l * 1.4 }; });
    for (const { x, z } of lieux) { if (!S.auSec(x, z)) continue; const o = cloner(f); S.caches(S.poser(o, x, z), 45); let libre = 0; S.monde.majs.push((t) => { o.scale.setScalar(t > libre ? 1 + Math.sin(t * 3) * 0.05 : 0.001); o.rotation.y = Math.sin(t) * 0.4; if (t > libre && !S.occupe() && !kart.actif && Math.hypot(x - joueur.x, z - joueur.z) < 1.1) { libre = t + 40; donner('fleur'); } }); }
  }

  // ---------------------------------------------------------------- les boutons
  const image = (n) => ({ pomme: '<img src="/aventure/obj-pomme.webp" alt="">', miel: '<img src="/aventure/obj-miel.webp" alt="">', fleur: '<img src="/aventure/obj-fleur.webp" alt="">', renardeau: '<img src="/renardeau/renardeau-tete.webp" alt="">', etoile: '<svg viewBox="0 0 48 48"><defs><linearGradient id="arc"><stop stop-color="#ff6b6b"/><stop offset=".35" stop-color="#ffe35c"/><stop offset=".65" stop-color="#7fe08a"/><stop offset="1" stop-color="#5cb8ff"/></linearGradient></defs><path d="m24 3 6.500 13.500 14.500 1.700-10.700 10.100L37 43l-13-7.200L11 43l2.700-14.700L3 18.200l14.500-1.700z" fill="url(#arc)" stroke="#fff" stroke-width="2.500"/></svg>', bulle: '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="19" fill="#8fdcff88" stroke="#fff" stroke-width="3"/><path d="M13 20a12 12 0 0 1 9-8" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/></svg>', turbo: '<svg viewBox="0 0 48 48"><path d="M9 8l15 16L9 40V29l6-5-6-5zM24 8l16 16-16 16V29l5-5-5-5z" fill="#ffb02e" stroke="#fff" stroke-width="2.500"/></svg>' }[n] || '');
  function majBoutons() {
    const s = $('#sauter'), l = $('#lancer'); s.classList.toggle('kart', kart.actif); s.classList.toggle('vide', kart.actif && !kart.objetTenu); s.dataset.objet = kart.actif ? kart.objetTenu || '' : ''; s.innerHTML = kart.actif ? image(kart.objetTenu) || '<span>?</span>' : '<svg viewBox="0 0 48 48"><path d="M24 5 41 24H31v9H17v-9H7z" fill="#fff"/><path d="M15 41h18" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>';
    s.setAttribute('aria-label', kart.actif ? (kart.objetTenu ? `Utiliser : ${OBJETS[kart.objetTenu].nom}` : 'Pas encore d\'objet') : 'Sauter'); l.classList.toggle('la', !kart.actif && pouvoir.type === 'fleur'); if (!l.innerHTML) l.innerHTML = image('fleur');
  }

  return {
    peupler, inviter, fleurs, decorer, surprise, donner, sauter, lancerBoule, utiliser, lancerCourse, demarrerCourse, finirCourse, majBoutons, ecouter, reglage: () => reglage,
    bouton() { if (kart.actif) void utiliser(); else sauter(); }, lacher,
    vilains: () => vilains.filter((x) => x.v.type !== 'roi').length, vilainProche: () => vilains.filter((x) => x.v.type !== 'roi' && !x.v.parti).map(({ v }) => ({ x: v.x, z: v.z, d: Math.hypot(v.x - joueur.x, v.z - joueur.z) })).sort((a, b) => a.d - b.d)[0] || null,
    enCourse: () => course, aimant: () => pouvoir.type === 'renardeau', invincible,
    etat: () => ({ air: joueur.air, pouvoir: pouvoir.type, objet: kart.objetTenu, bulle: kart.bulle, vilains: vilains.map((x) => ({ type: x.v.type, x: x.v.x, z: x.v.z, parti: x.v.parti > 0 })), course: course && { d: course.d, place: course.place, tour: course.tour, partie: course.partie, L: course.c.L, but: course.c.but }, coupe: coupe && { i: coupe.i } }),
    essai: { tenir(n) { kart.objetTenu = n; majBoutons(); }, avancerCourse(d) { if (course) course.d += d; } },
    maj(dt, t) { majSaut(dt); majVilains(dt, t); majTirs(dt); majPouvoir(dt, t); courir(dt); kart.etourdi = Math.max(0, kart.etourdi - dt); if (Math.floor(t * 3) !== Math.floor((t - dt) * 3) && ambiance !== 'victoire') ecouter(); },
  };
}
