// Le cinéma de l'aventure : joue un conte (aventure-contes.js) dans le monde affiché, en plein écran, avec la vraie 3D.
// Les plans sont des mouvements de caméra ; le minuscule héros du conte les traverse. On peut toujours « Passer ».
import * as THREE from 'three';
import { CONTES, fichierVoix, lecture } from './aventure-contes.js';
import { musique } from './aventure-musique.js';
import PRETES from './aventure-contes-voix.js';
import { audio } from './circuit-sons.js';

const $ = (s) => document.querySelector(s), V = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a + (b - a) * k, doux = (k) => k * k * (3 - 2 * k);
const TITRE = 3.2;

export function creerCinema(S) {
  let film = null; const heros = {}, voix = new Map();

  // ---------------------------------------------------------------- les héros minuscules
  function ecrit(mot, taille = 1) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 192; const x = c.getContext('2d'); x.font = '800 128px Baloo2, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 18; x.strokeStyle = '#7a3f00'; x.strokeText(mot, 256, 100); x.fillStyle = '#fff3cf'; x.fillText(mot, 256, 100);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false })); s.scale.set(taille, taille * 0.375, 1); return s;
  }
  const halo = (couleur, taille) => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(0.25, couleur); g.addColorStop(1, '#0000'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); s.scale.setScalar(taille); return s; };
  const m = (geo, couleur, o = {}) => { const x = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: couleur, roughness: 0.45, ...o })); x.castShadow = true; return x; };
  const FABRIQUE = {
    graine() {
      const g = new THREE.Group(), corps = m(new THREE.SphereGeometry(0.16, 24, 18).scale(0.78, 1.15, 0.7), '#9a5a26'); corps.position.y = 0.16; const raie = m(new THREE.TorusGeometry(0.115, 0.012, 6, 30).scale(1, 1.3, 1), '#e8b67a'); raie.position.set(0, 0.16, 0.02);
      const pousse = new THREE.Group(), tige = m(new THREE.CylinderGeometry(0.018, 0.028, 0.6, 8).translate(0, 0.3, 0), '#6cae3a'); pousse.add(tige); for (const [y, a, t] of [[0.34, 0.4, 0.8], [0.44, 2.6, 0.95], [0.56, 4.4, 1.1], [0.6, 1.3, 1.2]]) { const f = m(new THREE.SphereGeometry(0.1, 12, 8).scale(1.5, 0.16, 0.75).translate(0.15, 0, 0), '#7cc845'); f.position.y = y; f.rotation.set(0, a, 0.42); f.scale.setScalar(t); pousse.add(f); } pousse.position.y = 0.26; pousse.scale.setScalar(0.001);
      g.add(corps, raie, pousse); g.userData.pousse = pousse; return g;
    },
    etincelle() { const g = new THREE.Group(), n = m(new THREE.IcosahedronGeometry(0.07, 1), '#fff2b0', { emissive: '#ff9a2e', emissiveIntensity: 2.4 }); n.position.y = 0.25; const h = halo('#ff7a1e55', 0.8); h.position.y = 0.25; const l = new THREE.PointLight('#ffa040', 0.9, 6); l.position.y = 0.3; g.add(n, h, l); g.userData.vit = (t) => { h.scale.setScalar(1 + Math.sin(t * 17) * 0.12 + Math.sin(t * 41) * 0.08); n.rotation.y = t * 5; }; return g; },
    goutte() { const p = []; for (let i = 0; i <= 18; i++) { const a = i / 18; p.push(new THREE.Vector2(Math.sin(a * Math.PI) * 0.16 * (1 - a * 0.62), a * 0.46)); } const g = new THREE.Group(), n = m(new THREE.LatheGeometry(p, 26), '#7fd4f5', { transparent: true, opacity: 0.82, roughness: 0.04, metalness: 0.1, envMapIntensity: 2.2 }); g.add(n); g.userData.vit = (t) => { n.scale.set(1 + Math.sin(t * 5) * 0.04, 1 - Math.sin(t * 5) * 0.05, 1 + Math.sin(t * 5) * 0.04); }; return g; },
    mot(t = 'bonjour') { const g = new THREE.Group(), s = ecrit(t, 1.05); s.position.y = 0.42; g.add(s); g.userData.vit = (h) => { s.position.y = 0.42 + Math.sin(h * 2) * 0.05; s.material.rotation = Math.sin(h * 1.4) * 0.09; }; return g; },
    question() { const g = new THREE.Group(), b = m(new THREE.SphereGeometry(0.3, 28, 20), '#dff4ff', { transparent: true, opacity: 0.32, roughness: 0.03, envMapIntensity: 2.4, depthWrite: false }); b.position.y = 0.4; const s = ecrit('?', 1.3); s.position.y = 0.4; g.add(s, b); g.userData.vit = (t) => { b.scale.set(1 + Math.sin(t * 3) * 0.03, 1 - Math.sin(t * 3) * 0.03, 1); }; return g; },
  };
  const prendre = (nom, mot) => { const k = `${nom}${mot || ''}`; heros[k] ??= FABRIQUE[nom](mot); return heros[k]; };

  // ---------------------------------------------------------------- les plans : où est la caméra, où est le héros
  const PLANS = {
    large: (k, c) => ({ pos: V(mix(-15, 11, k), 9 + k * 2, c.R < 40 ? 37 : c.R * 0.62), vise: V(0, c.R < 40 ? 8 : 5, -4), fov: 44 }),
    large2: (k) => ({ pos: V(mix(3, 0, k), mix(6, 25, k), mix(21, 45, k)), vise: V(0, 6, 0), fov: 46 }),
    monte: (k) => ({ pos: V(mix(17, -9, k), mix(3, 15, k), mix(26, 30, k)), vise: V(0, mix(5, 12, k), 0), fov: 44 }),
    arches: (k, c) => ({ pos: V(mix(-2.5, 2.5, k), c.sol(0, 18) + mix(2.4, 1.7, k), mix(20, 17.5, k)), vise: V(mix(6.5, 9.4, k), 3.8, 10), fov: 46 }),
    brume: (k) => ({ pos: V(mix(-8, -2, k), mix(11, 9, k), mix(31, 41, k)), vise: V(0, 9, 0), fov: 44, brume: k }),
    chute: (k, c) => { const t = Math.min(1, k * 1.25), h = 7.5 * (1 - t * t), [x, z] = c.place, y = c.sol(x, z); return { pos: V(x + 1.5, y + 0.45 + h * 0.25, z + 2.6 - k * 0.6), vise: V(x, y + 0.2 + h * 0.82, z), fov: 40, heros: V(x + Math.sin(t * 9) * 0.35 * (1 - t), y + h, z), tour: h > 0.02 ? k * 14 : 0 }; },
    envol: (k, c) => { const [x, z] = c.place, y = c.sol(x, z), h = k * k * 7; return { pos: V(x - 1.6, y + 0.8 + h * 0.4, z + 3.4), vise: V(x, y + 0.4 + h * 0.95, z), fov: 42, heros: V(x + Math.sin(k * 7) * 0.4, y + 0.2 + h, z) }; },
    macro: (k, c) => { const [x, z] = c.place, y = c.sol(x, z), a = mix(-0.7, 0.75, k), d = mix(2.3, 1.75, k); return { pos: V(x + Math.sin(a) * d, y + mix(0.75, 0.5, k), z + Math.cos(a) * d), vise: V(x, y + 0.26, z), fov: 34, heros: V(x, y, z) }; },
    macro2: (k, c) => { const [x, z] = c.place, a = mix(0.9, -0.6, k); return { pos: V(x + Math.sin(a) * 5, c.sol(x, z) + 1.2 + k, z + Math.cos(a) * 5), vise: V(0, mix(3, 6, k), 0), fov: 48 }; },
    pousse: (k, c) => { const [x, z] = c.place, y = c.sol(x, z); return { pos: V(x + mix(-0.9, 0.9, k), y + mix(0.4, 0.95, k), z + mix(1.7, 2.6, k)), vise: V(x, y + mix(0.2, 0.75, k), z), fov: 36, heros: V(x, y - 0.04, z), pousse: Math.min(1, k * 1.15) }; },
    /** Une clairière du Grand Monde : trois regards sur la scène du dessin animé. */
    clairiere: (k, c, p) => { const l = p.l, f = [Math.sin(l.cap), Math.cos(l.cap)], q = [f[1], -f[0]], y = c.sol(l.x, l.z), [d, x, h, v] = [[mix(25, 17, k), mix(-5, 2, k), mix(7, 4.4, k), 4.6], [mix(12, 10, k), mix(5, -5, k), mix(3, 2.6, k), 2.5], [mix(15, 27, k), mix(3, 7, k), mix(4, 12, k), 4.6]][p.i || 0]; return { pos: V(l.x + f[0] * d + q[0] * x, y + h, l.z + f[1] * d + q[1] * x), vise: V(l.x - f[0] * 2, y + v, l.z - f[1] * 2), fov: 46 }; },
    /** Le Grand Monde : autour de l'Arbre-Livre, puis dans la brume, puis le départ sur la route. */
    grand: (k, c, p) => { const i = p.i || 0; if (i === 2) { const z = mix(72, 150, k), a = c.plan.routes.find((r) => r.id === 'rayon-terre'), s = a.sur(z - 62), t = a.sur(z - 20); return { pos: V(s.x, c.sol(s.x, s.z) + mix(4, 9, k), s.z), vise: V(t.x, c.sol(t.x, t.z) + 2, t.z), fov: 56 }; } const a = mix(-0.5, 0.7, k) + i * 2.4, d = i ? 62 : mix(96, 74, k); return { pos: V(Math.sin(a) * d, i ? mix(17, 12, k) : mix(40, 24, k), Math.cos(a) * d), vise: V(0, i ? 16 : 18, 0), fov: 52, brume: i ? k : 0 }; },
    ciel: (k, c) => { const [x, z] = c.place, y = c.sol(x, z); return { pos: V(x, y + 1.3, z + 5), vise: V(x + mix(-7, 7, k), y + mix(2.5, 13, doux(Math.min(1, k * 1.4))), z - 20), fov: 58 }; },
    village: (k, c, p) => { const l = c.plan.lieux[(p.i || 0) % Math.max(1, c.plan.lieux.length)] || { x: 0, z: 0, cote: 1 }, s = l.cote || 1, x = l.x + mix(-s * 6.5, s * 1.5, k), z = l.z + mix(11, 7.6, k); return { pos: V(x, Math.max(c.sol(l.x, l.z), c.sol(x, z)) + mix(5, 3.4, k), z), vise: V(l.x, c.sol(l.x, l.z) + 1.9, l.z - 3), fov: 42, heros: V(l.x + mix(-2.2, 1.6, k), c.sol(l.x, l.z) + 2.5 + Math.sin(k * 6) * 0.25, l.z + 4.6) }; },
    survol: (k, c) => ({ pos: V(mix(-8, 6, k), mix(24, 15, k), mix(c.R * 0.95, 4, k)), vise: V(0, 3, mix(0, -c.R * 0.75, k)), fov: 50 }),
    mer: (k, c) => ({ pos: V(c.R * 0.84, c.sol(c.R * 0.84, mix(12, -8, k)) + mix(4.2, 2.6, k), mix(12, -8, k)), vise: V(c.R + 26, c.plan.mer + 1, mix(-8, -26, k)), fov: 50 }),
    temple: (k, c) => { const [x, z] = c.plan.temple || [0, 0]; return { pos: V(x + (c.plan.lieux.some((l) => !l.cote) ? mix(12, 8, k) : mix(7, 0, k)), c.sol(x, z + 9) + mix(1.4, 5.5, k), z + (c.plan.lieux.some((l) => !l.cote) ? mix(10, 15, k) : mix(15, 22, k))), vise: V(x, c.sol(x, z) + mix(4, 9, k), z), fov: 46, heros: V(x + mix(2.6, 0, k), c.sol(x, z + 9) + mix(0.8, 3, k), z + mix(10, 9, k)) }; },
    suivre: (k, c) => { const A = c.axe, s = mix(0.06, 0.94, k) * A.l, f = (d) => { let r = Math.max(0, Math.min(A.l, d)); for (const [a, b, l] of A.s) { if (r <= l) return [mix(a[0], b[0], r / l), mix(a[1], b[1], r / l)]; r -= l; } return A.s.at(-1)[1]; }, [x, z] = f(s), [bx, bz] = f(s - 3.4), [vx, vz] = f(s + 5), h = 0.7 + Math.abs(Math.sin(k * 15)) * 0.35; return { pos: V(bx + 0.8, c.sol(bx, bz) + 1.5, bz + 0.6), vise: V(vx, c.sol(vx, vz) + 1, vz), fov: 50, heros: V(x, c.sol(x, z) + h, z), tour: k * 20 }; },
    proche: (k, c, p) => { const L = p.qui.map((id) => S.monde.gens?.[id]).filter(Boolean); if (!L.length) return PLANS.large(k, c); const x = L.reduce((t, l) => t + l.x, 0) / L.length, z = L.reduce((t, l) => t + l.z, 0) / L.length, h = Math.max(...L.map((l) => l.t)), e = Math.max(0, ...L.map((l) => Math.abs(l.x - x))), y = c.sol(x, z); return { pos: V(x + mix(-0.7, 0.7, k), y + h * (e > 1 ? 1.15 : 0.82), z + mix(3.6, 3.1, k) + e * 2.7), vise: V(x, y + h * 0.6, z), fov: e > 1 ? 46 : 38 }; },
    route: (k, c) => { const P = c.piste; if (!P) return PLANS.survol(k, c); const a = P.sur(P.L * mix(0.03, 0.34, k)), b = P.sur(P.L * mix(0.03, 0.34, k) + 9); return { pos: V(a.x, c.sol(a.x, a.z) + 2.6, a.z), vise: V(b.x, c.sol(b.x, b.z) + 1.8, b.z), fov: 56 }; },
    eleve: (k) => { const j = S.joueur, a = j.cap + mix(-0.55, 0.5, k), d = mix(4.1, 3.3, k); return { pos: V(j.x + Math.sin(a) * d, j.y + 1.7, j.z + Math.cos(a) * d), vise: V(j.x, j.y + 1.05, j.z), fov: 42 }; },
    heros: (k, c) => { const [x, z] = c.place, y = c.sol(x, z); return { pos: V(x + mix(-2.1, 2.1, k), y + 0.9, z + 3.9), vise: V(x + mix(-0.9, 0.9, k), y + 0.38, z), fov: 38, tous: V(x, y, z) }; },
  };

  // ---------------------------------------------------------------- la voix
  async function charger(nom) {
    if (voix.has(nom)) return voix.get(nom); const { ctx } = audio(); let b = null; if (nom.startsWith('contes/') && !PRETES.includes(nom)) return null;
    try { const r = await fetch(`/voix/${nom}.mp3`); if (r.ok && ctx) b = await ctx.decodeAudioData(await r.arrayBuffer()); } catch (e) { /* sans voix : le sous-titre suffit */ }
    voix.set(nom, b); return b;
  }
  function parler(b) { const { ctx, actif } = audio(); if (!b || !ctx || !actif) return; if (globalThis.__film) return; film.source?.stop?.(); const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; g.gain.value = 0.95; s.connect(g).connect(ctx.destination); s.start(ctx.currentTime + 0.3); film.source = s; }

  // ---------------------------------------------------------------- jouer un conte
  /** L'élève se tourne vers le côté le plus dégagé : la caméra, devant lui, ne se retrouve pas dans une maison. */
  function seTourner() {
    const j = S.joueur, gene = (a) => { let d = 9; for (const [x, z, r] of [...S.monde.murs, ...S.monde.objets.filter((o) => o.type !== 'mission').map((o) => [o.x, o.z, 0.8]), ...S.monde.feuillages]) for (const k of [1.5, 3, 4.2]) d = Math.min(d, Math.hypot(j.x + Math.sin(a) * k - x, j.z + Math.cos(a) * k - z) - r); return d + (S.auSec(j.x + Math.sin(a) * 4, j.z + Math.cos(a) * 4) ? 0 : -2); };
    j.cap = Array.from({ length: 16 }, (_, i) => j.cap + i * Math.PI / 8).map((a) => [Math.min(gene(a), gene(a - 0.5), gene(a + 0.5)), a]).sort((p, q) => q[0] - p[0])[0][1];
  }
  /** `id` : un conte, ou une scène toute prête { titre, sous, plans: [{ p, t, d }], musique, eleve } (les missions, l'ouverture). */
  async function jouer(id) {
    const k = typeof id === 'object' ? id : CONTES[id]; if (!k || film) return; const plan = S.monde.plan;
    const sons = await Promise.all(k.plans.map((x, i) => (k !== id ? charger(fichierVoix(id, i)) : x.v ? charger(x.v) : null))); if (S.monde.plan !== plan) return;
    const axe = plan.chemins.filter(([a, b]) => a === plan.place || Math.hypot(b[0] - a[0], b[1] - a[1]) > 0); let s = []; const but = plan.temple || [0, 6]; // le grand chemin, de la place au temple
    for (let ici = plan.place, n = 0; n < 6; n++) { const suite = axe.filter(([a]) => a === ici).sort((p, q) => Math.hypot(p[1][0] - but[0], p[1][1] - but[1]) - Math.hypot(q[1][0] - but[0], q[1][1] - but[1]))[0]; if (!suite) break; s.push([...suite, Math.hypot(suite[1][0] - suite[0][0], suite[1][1] - suite[0][1]) || 0.01]); ici = suite[1]; }
    if (!s.length) s = [[plan.place, [plan.place[0], plan.place[1] - 6], 6]];
    const c = { plan, R: plan.rayon, place: plan.rayon < 40 ? [0, 17.5] : plan.place, sol: (x, z) => Math.max(plan.hauteur(x, z), plan.mer), piste: S.monde.piste, axe: { s, l: s.reduce((t, x) => t + x[2], 0) } };
    const cap = S.joueur.cap; if (k.eleve) seTourner(); S.parle(true); document.body.classList.add('cine'); $('#ctitre').textContent = k.titre; $('#csous').textContent = k.sous; $('#clap').classList.add('la'); $('#legende').textContent = ''; musique(k.musique || 'conte'); $('#clap').classList.toggle('attend', attendSon(k));
    return new Promise((ok) => { film = { id: k === id ? k.titre : id, k, c, i: -1, t: 0, d: k.debut ?? TITRE, sons, montres: [], ok, cap }; });
  }
  /** Une chanson attend le premier toucher : le téléphone n'autorise pas le son avant. */
  const attendSon = (k) => !!k.attend && !globalThis.__film && audio().ctx?.state !== 'running';
  function montrer(p) {
    for (const h of film.montres) S.scene.remove(h); film.montres = []; if (!p) return; const noms = p.h === 'tous' ? ['graine', 'etincelle', 'goutte', 'mot', 'question'] : film.k.heros ? [film.k.heros] : [];
    if (p.mot) film.mot = p.mot; for (const n of noms) { const h = prendre(n, n === 'mot' ? film.mot || 'bonjour' : undefined); S.scene.add(h); film.montres.push(h); }
  }
  function finir() { if (!film) return; const f = film; montrer(null); f.source?.stop?.(); film = null; document.body.classList.remove('cine'); $('#clap').classList.remove('la'); $('#gris').style.opacity = 0; S.parle(false); S.joueur.cap = f.cap; S.derriere(); f.ok(); }
  /** Une image du film : bouge la caméra et le héros. */
  function filmer(dt, camera, t) {
    const f = film; if (f.i < 0 && attendSon(f.k)) f.t = 0; else { f.t += dt; if (f.i < 0) $('#clap').classList.remove('attend'); }
    if (f.t >= f.d) { f.i++; const p = f.k.plans[f.i]; if (!p) return finir(); f.t = 0; const b = f.sons[f.i]; f.d = p.d || (b ? b.duration + 1.1 : lecture(p.t)); montrer(p); parler(b); if (globalThis.__film && b) globalThis.__film.push(['voix', p.v || fichierVoix(f.id, f.i)]); $('#clap').classList.remove('la'); const l = $('#legende'); l.textContent = p.t.replace(/ ([!?:;♪»])/g, '\u00a0$1'); l.classList.remove('la'); void l.offsetWidth; l.classList.add('la'); f.coupe = true; }
    const p = f.k.plans[Math.max(0, f.i)], k = f.i < 0 ? 0 : Math.min(1, f.t / f.d), e = PLANS[p.p](mix(k, doux(k), 0.5), f.c, p);
    e.pos.y = Math.max(e.pos.y, f.c.sol(e.pos.x, e.pos.z) + 0.35); camera.position.copy(e.pos); camera.up.set(0, 1, 0); camera.lookAt(e.vise); const debout = innerHeight > innerWidth, fov = e.fov * (debout ? 1.28 : 0.86); if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix(); }
    const large = e.tous ? 0.9 : 0; f.montres.forEach((h, i) => { const q = e.tous ? V(e.tous.x + (i - 2) * large, e.tous.y + (i === 0 ? 0 : 0.05), e.tous.z) : e.heros; h.visible = !!q; if (!q) return; h.scale.setScalar(e.tous && i > 2 ? 0.62 : 1); h.position.copy(q); h.rotation.y = e.tour ? e.tour * 0.4 : t * 0.5; h.rotation.z = e.tour ? Math.sin(e.tour) * 0.5 : 0; h.userData.vit?.(t); if (h.userData.pousse) h.userData.pousse.scale.setScalar(Math.max(0.001, e.pousse || 0)); });
    $('#gris').style.opacity = (e.brume || 0) * 0.72; f.foyer = e.heros || e.vise; S.eclairer(p.p === 'ciel' || p.p === 'mer' ? e.pos : f.foyer); return true;
  }
  return { jouer, passer: finir, filmer, actif: () => !!film, eleve: () => !!film?.k.eleve, foyer: () => film?.foyer, etat: () => film && { id: film.id, plan: film.i, t: film.t, d: film.d }, compter: () => film.k.plans.length, avancer(k) { film.t = film.d * k; }, aller(i) { if (film) { film.i = i - 1; film.t = film.d = 0; } } };
}
