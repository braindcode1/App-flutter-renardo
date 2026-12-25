// Voyager autrement dans le Grand Monde : le bateau autour de l'île, la montgolfière au-dessus des routes,
// et le château de la princesse, qui flotte au loin et se rapproche à chaque saison finie.
import * as THREE from 'three';
import { PAYS, RAYON } from './aventure-grand.js';
import { sons } from './circuit-sons.js';
import { chemin } from './grand-vie.js';
import { CHATEAU } from './grand-vie-donnees.js';

const TAU = Math.PI * 2, LARGE = RAYON + 1450, borne = (x, a, b) => Math.min(b, Math.max(a, x));
/** Le château flotte au large, au nord. Il lui reste une étape par saison à finir. */
export const ANGLE = Math.PI, placeDuChateau = (finies) => { const reste = 12 - finies, d = RAYON + 300 + reste * 90; return { x: Math.sin(ANGLE) * d, z: Math.cos(ANGLE) * d, y: 8 + reste * 2.4, d }; };
/** Les saisons finies : trente missions réussies sur trente. */
export const saisonsFinies = (missions) => { const n = {}; for (const m of new Set(missions || [])) n[m.slice(0, 3)] = (n[m.slice(0, 3)] || 0) + 1; return Object.values(n).filter((x) => x >= 30).length; };

/** Un petit voilier : la coque par tranches, le pont, le bastingage, un mât devant l'élève et deux voiles rayées. */
function voilier() {
  const o = new THREE.Group(), M = (c, plus) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, envMapIntensity: 0.5, side: THREE.DoubleSide, ...plus }), N = 18, T = [[0, -0.55], [0.55, -0.42], [0.86, 0.05], [1, 0.62], [1, 0.86]], long = 6.4;
  const tranche = (i) => { const u = i / N, z = (u - 0.44) * long, l = 1.35 * Math.min(1, 0.72 + u * 1.1) * Math.sqrt(Math.max(0, 1 - Math.max(0, (u - 0.42) / 0.58) ** 2.2)), y = 0.42 * Math.max(0, (u - 0.45) / 0.55) ** 2 + 0.14 * Math.max(0, 1 - u * 4); return { z, l, y }; };
  const bande = (de, a, c) => { const p = [], ix = []; for (let i = 0; i <= N; i++) { const s = tranche(i); for (const k of [-1, 1]) for (let j = de; j <= a; j++) p.push(k * T[j][0] * s.l, T[j][1] + s.y * (j / 4), s.z); } const n = a - de + 1; for (let i = 0; i < N; i++) for (const k of [0, 1]) for (let j = 0; j < n - 1; j++) { const q = (i * 2 + k) * n + j, r = q + n * 2; ix.push(q, r, q + 1, q + 1, r, r + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); const m = new THREE.Mesh(g, M(c)); m.castShadow = true; o.add(m); };
  bande(0, 2, '#2f7fc4'); bande(2, 3, '#fff3da'); bande(3, 4, '#d5342c');
  const plan = (y, c, e) => { const s = new THREE.Shape(); for (let i = 0; i <= N; i++) { const t = tranche(i); s[i ? 'lineTo' : 'moveTo'](t.l * e, -t.z); } for (let i = N; i >= 0; i--) { const t = tranche(i); s.lineTo(-t.l * e, -t.z); } const m = new THREE.Mesh(new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2), M(c)); m.position.y = y; m.receiveShadow = true; o.add(m); }; plan(0.42, '#c98f55', 0.93);
  { const t = tranche(0), m = new THREE.Mesh(new THREE.BoxGeometry(t.l * 1.9, 1.15, 0.12), M('#fff3da')); m.position.set(0, 0.42, t.z); o.add(m); const g = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.3, 0.5), M('#7a4f2c')); g.position.set(0, 0, t.z - 0.25); o.add(g); }
  for (const k of [-1, 1]) { const p = []; for (let i = 0; i <= N; i++) { const s = tranche(i); p.push(new THREE.Vector3(k * s.l, 0.9 + s.y, s.z)); } const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 40, 0.07, 8), M('#8a5a34')); m.castShadow = true; o.add(m); }
  const banc = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.1, 0.42), M('#8a5a34')); banc.position.set(0, 0.72, -2.1); o.add(banc); const mat = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 5.4, 12), M('#8a5a34')); mat.position.set(0, 3, 1.15); mat.castShadow = true; o.add(mat); const bome = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.7, 8).rotateX(Math.PI / 2), M('#8a5a34')); bome.position.set(0.22, 2.35, -0.15); bome.rotation.y = 0.16; o.add(bome);
  const c = document.createElement('canvas'); c.width = 8; c.height = 256; const x = c.getContext('2d'); for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#fffaf0' : '#ffb347'; x.fillRect(0, i * 32, 8, 32); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const voile = (A, B, C2, creux) => { const n = 12, p = [], uv = [], ix = [], v = new THREE.Vector3(); for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const a = i / n, b = j / n; v.set(0, 0, 0).addScaledVector(A, 1 - a - b).addScaledVector(B, a).addScaledVector(C2, b); p.push(v.x + creux * 27 * a * b * (1 - a - b) + creux * 1.4 * b * (1 - b), v.y, v.z); uv.push(0.5, v.y / 5.6); } const k = (i, j) => { let s = 0; for (let q = 0; q < i; q++) s += n - q + 1; return s + j; }; for (let i = 0; i < n; i++) for (let j = 0; j < n - i; j++) { ix.push(k(i, j), k(i + 1, j), k(i, j + 1)); if (j < n - i - 1) ix.push(k(i + 1, j), k(i + 1, j + 1), k(i, j + 1)); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); const m = new THREE.Mesh(g, M('#ffffff', { map: t })); m.castShadow = true; o.add(m); }; const V3 = (a, b, d) => new THREE.Vector3(a, b, d);
  voile(V3(0, 2.42, 1.08), V3(0, 5.5, 1.1), V3(0.42, 2.42, -1.45), 0.55); voile(V3(0, 1.55, 3.3), V3(0, 5.2, 1.22), V3(0.2, 1.9, 1.4), 0.4);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.4, 6, 1), M('#2e8b57')); f.rotation.y = Math.PI / 2; f.position.set(0, 5.55, 0.75); o.add(f); return o;
}

export function creerVoyages(V) {
  const { S, P, monde } = V, { joueur, kart } = S, g = new THREE.Group(); monde.groupe.add(g); let voyage = null;
  const bois = new THREE.MeshStandardMaterial({ color: '#b07a48', roughness: 0.9, envMapIntensity: 0.4 }), fonce = new THREE.MeshStandardMaterial({ color: '#7a4f2c', roughness: 0.9, envMapIntensity: 0.4 });
  const bateau = async () => (await V.neuf('bateau', 5.2)) || voilier(), ballon = () => S.sculpte('montgolfiere', 11);
  /** Le véhicule : un groupe qui avance vers son avant (+z), avec la place de l'élève. */
  async function vehicule(sorte) { const m = await (sorte === 'bateau' ? bateau() : ballon()); if (!m) return null; const v = new THREE.Group(); v.add(m); v.userData.modele = m; return v; }

  // ---------------------------------------------------------------- les pontons et leur bateau
  async function quai(q) {
    const G = new THREE.Group(), dx = Math.sin(q.cap), dz = Math.cos(q.cap), y = 1.15, n = Math.ceil(q.long / 0.62), pl = new THREE.InstancedMesh(new THREE.BoxGeometry(3.4, 0.14, 0.54), bois, n), o = new THREE.Object3D(); for (let i = 0; i < n; i++) { o.position.set(0, 0, i * 0.62); o.rotation.y = Math.sin(i * 7.3) * 0.02; o.updateMatrix(); pl.setMatrixAt(i, o.matrix); } pl.receiveShadow = pl.castShadow = true; G.add(pl);
    const pieux = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.17, 0.2, 4.4, 10), fonce, 12); let k = 0; for (let s = 0.4; s <= q.long && k < 12; s += Math.max(2.6, q.long / 5.4)) for (const c of [-1.75, 1.75]) { o.position.set(c, -1.25, s); o.rotation.y = 0; o.updateMatrix(); if (k < 12) pieux.setMatrixAt(k++, o.matrix); } pieux.count = k; pieux.castShadow = true; G.add(pieux); G.position.set(q.x - dx * 1.5, y, q.z - dz * 1.5); G.rotation.y = q.cap; monde.groupe.add(G);
    if (!q.pose) { q.pose = true; for (let s = 0; s < q.long - 0.6; s += 1) monde.passerelles.push({ x: q.x + dx * (s - 1.2), z: q.z + dz * (s - 1.2), r: 1.6, y: y + 0.08 }); }
    const v = await vehicule('bateau'); if (!v || S.monde !== monde) return; const [bx, bz] = [q.eau[0] + dz * 1.5, q.eau[1] - dx * 1.5]; v.position.set(bx, 0, bz); v.rotation.y = q.cap + Math.PI / 2; monde.groupe.add(v); monde.majs.push((t) => { v.position.y = Math.sin(t * 1.3) * 0.09; v.rotation.z = Math.sin(t * 0.9) * 0.02; v.visible = voyage?.sorte !== 'bateau'; });
    const t = S.horsFilm(S.texte('Le bateau', "Le tour de l'île", '#2864b7')); t.position.set(q.x, y + 4.6, q.z); t.scale.multiplyScalar(0.75); monde.groupe.add(t); const e = q.long - 2.4;
    S.objet(q.x + dx * e, q.z + dz * e, 3.4, ['Monter', 'Dans le bateau'], () => void partir('bateau', bx, bz, q.cap), { icone: 'eau', type: 'bateau' });
  }
  async function terrain(b) {
    const v = await vehicule('ballon'); if (!v || S.monde !== monde) return; S.poser(v, b.x, b.z, b.cap); S.mur(b.x, b.z, 1.5); monde.majs.push(() => { v.visible = voyage?.sorte !== 'ballon'; }); const c = new THREE.Mesh(new THREE.RingGeometry(3.4, 3.9, 40).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#fff6dd', roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 })); S.poser(c, b.x, b.z, 0, 0.07);
    const t = S.horsFilm(S.texte('La montgolfière', 'Le monde vu du ciel', '#d9812c')); t.position.set(b.x, P.hauteur(b.x, b.z) + 12.6, b.z); t.scale.multiplyScalar(0.85); monde.groupe.add(t);
    S.objet(b.x + Math.sin(b.cap) * 2.6, b.z + Math.cos(b.cap) * 2.6, 3, ['Monter', 'Dans la montgolfière'], () => void partir('ballon', b.x, b.z, b.cap), { icone: 'vent', type: 'ballon' });
  }

  // ---------------------------------------------------------------- le voyage
  const mer = (x, z) => P.hauteur(x, z) < -1, sur = { bateau: { vite: 13, vire: 1.15, recul: 14, pied: 1.25, z: -0.2 }, ballon: { vite: 17, vire: 1, recul: 9.5, hauteur: 0.1, pied: 0.75, z: 0 } };
  async function partir(sorte, x, z, cap) {
    if (S.transitionEnCours() || voyage) return; if (kart.actif) S.quitterKart(); S.transition(true); await S.fondu(true); const v = await vehicule(sorte); if (!v || S.monde !== monde) { await S.fondu(false); return S.transition(false); }
    const y = sorte === 'bateau' ? 0 : P.hauteur(x, z); g.add(v); v.position.set(x, y, z); voyage = { sorte, v, h: y, lac: 0, pose: false, t: 0, ...sur[sorte] }; Object.assign(joueur, { x, z, y: y + voyage.pied, cap, vitesse: 0, saut: null, air: 0 }); v.userData.recul = voyage.recul; v.userData.hauteur = voyage.hauteur; v.userData.conduire = conduire; v.userData.sortie = sortie; joueur.vehicule = v; v.rotation.y = cap; S.recadrer(); sons.turbo(); await S.fondu(false); S.transition(false);
    S.bandeau(sorte === 'bateau' ? 'Larguez les amarres !' : 'On décolle !', 'Pousse le rond pour avancer'); if (S.missions?.etat && !V.a('voyage')) V.noter('voyage');
  }
  /** Appelé par la scène à chaque petit pas : (mx, my) est le rond, `force` de 0 à 1. */
  function conduire(dt, mx, my, force, lacet) {
    const q = voyage, v = q.v; q.t += dt; if (q.pose) { q.h += (q.sol - q.h) * Math.min(1, dt * 1.3); if (q.h - q.sol < 0.25) return debarquer(q.ou); joueur.vitesse = 0; } else {
      const but = force * q.vite; joueur.vitesse += (but - joueur.vitesse) * Math.min(1, dt * (but > joueur.vitesse ? 0.8 : 1.1)); if (force > 0.05) { const c = Math.atan2(mx, my) + lacet, d = Math.atan2(Math.sin(c - joueur.cap), Math.cos(c - joueur.cap)), vire = borne(d * 1.6, -q.vire, q.vire); joueur.cap += vire * dt; q.lac += (vire - q.lac) * Math.min(1, dt * 3); } else q.lac *= 1 - Math.min(1, dt * 2);
      const pas = joueur.vitesse * dt, x = joueur.x + Math.sin(joueur.cap) * pas, z = joueur.z + Math.cos(joueur.cap) * pas, C = place(), libre = (a, b) => Math.hypot(a, b) < LARGE && Math.hypot(a - C.x, b - C.z) > 210 && (q.sorte === 'ballon' || (mer(a + Math.sin(joueur.cap) * 2.4, b + Math.cos(joueur.cap) * 2.4) && mer(a, b))); if (libre(x, z)) { joueur.x = x; joueur.z = z; } else if (q.sorte === 'ballon' && libre(x, joueur.z)) joueur.x = x; else { joueur.vitesse *= 1 - Math.min(0.9, dt * 6); }
      if (q.sorte === 'ballon') { const s = Math.max(0, P.hauteur(joueur.x, joueur.z), P.hauteur(joueur.x + Math.sin(joueur.cap) * 25, joueur.z + Math.cos(joueur.cap) * 25)) + (Math.hypot(joueur.x, joueur.z) > RAYON + 60 ? 62 : 34); q.h += (s - q.h) * Math.min(1, dt * 0.55); }
    }
    const roule = Math.sin(q.t * 1.3); v.position.set(joueur.x, q.sorte === 'bateau' ? roule * 0.1 : q.h + roule * 0.25, joueur.z); v.rotation.set(0, joueur.cap, 0); v.rotation.z = (q.sorte === 'bateau' ? -0.09 : 0.05) * q.lac + Math.sin(q.t * 0.9) * 0.015; joueur.y = v.position.y + q.pied; if (q.sorte === 'bateau' && joueur.vitesse > 4 && Math.random() < dt * 14) S.eclabousser(joueur.x - Math.sin(joueur.cap) * 2.6, 0.15, joueur.z - Math.cos(joueur.cap) * 2.6, '#ffffff', 2);
  }
  /** Peut-on descendre ici ? Un bouton apparaît alors (majBouton de la scène). */
  let descente = null, quand = 0;
  function sortie() {
    if (!voyage || voyage.pose) return null; if (voyage.t - quand < 0.25 && voyage.t > quand) return descente; quand = voyage.t; let ou = null;
    if (voyage.t > 3) { if (voyage.sorte === 'bateau') { const q = P.quais.find((k) => Math.hypot(k.eau[0] - joueur.x, k.eau[1] - joueur.z) < 11); if (q) ou = [q.x + Math.sin(q.cap) * (q.long - 4), q.z + Math.cos(q.cap) * (q.long - 4), q.cap + Math.PI]; else for (let i = 0; i < 12 && !ou; i++) { const a = i * TAU / 12, x = joueur.x + Math.sin(a) * 9, z = joueur.z + Math.cos(a) * 9, h = P.hauteur(x, z); if (h > P.mer + 0.8 && h < 4) ou = [x, z, a]; } }
      else { const b = P.ballons.find((k) => Math.hypot(k.x - joueur.x, k.z - joueur.z) < 12), x = b ? b.x : joueur.x, z = b ? b.z : joueur.z, h = P.hauteur(x, z); if (h > P.mer + 1 && [[3, 0], [-3, 0], [0, 3], [0, -3]].every(([a, c]) => Math.abs(P.hauteur(x + a, z + c) - h) < 1.3)) ou = [x + Math.cos(joueur.cap) * 2.6, z - Math.sin(joueur.cap) * 2.6, joueur.cap]; } }
    if (!ou) return (descente = null); descente ??= { icone: voyage.sorte === 'bateau' ? 'eau' : 'vent', texte: ['Descendre', voyage.sorte === 'bateau' ? 'Sur la terre' : 'Tout en douceur'], action: () => { if (!voyage) return; if (voyage.sorte === 'bateau') return void debarquer(voyage.ou); voyage.pose = true; voyage.sol = P.hauteur(joueur.x, joueur.z); sons.clic(); } }; voyage.ou = ou; return descente;
  }
  function debarquer(ou) { const v = voyage?.v; if (!v) return; voyage = null; descente = null; quand = 0; joueur.vehicule = null; g.remove(v); const [x, z, cap] = ou || [joueur.x, joueur.z, joueur.cap]; Object.assign(joueur, { x, z, cap, vitesse: 0 }); joueur.y = S.sol(x, z); for (const e of S.equipe()) { e.x = x; e.z = z; } S.recadrer(); V.replanter(); sons.reussi(); }

  // ---------------------------------------------------------------- le château : toujours visible à l'horizon
  let chateau = null, finies = -1, parle = 0; const place = () => placeDuChateau(Math.max(0, finies)); const voile = new THREE.Color();
  void (async () => {
    const neuf = await V.neuf('chateau-princesse', 172), c = neuf || (await S.sculpte('chateau', 120)); if (!c || S.monde !== monde) return; const G = new THREE.Group(); G.add(c); const mats = [];
    const roche = new THREE.Mesh(new THREE.ConeGeometry(74, 54, 9, 3).rotateX(Math.PI).translate(0, -28, 0), new THREE.MeshStandardMaterial({ color: '#8d7a94', roughness: 1, flatShading: true, envMapIntensity: 0.4 })), pre = new THREE.Mesh(new THREE.CylinderGeometry(76, 72, 9, 28).translate(0, -3, 0), new THREE.MeshStandardMaterial({ color: '#7fb95c', roughness: 1, envMapIntensity: 0.4 })); if (neuf) c.position.y -= 48; else G.add(roche, pre); // le nouveau château a déjà son île
    G.traverse((m) => { if (!m.isMesh) return; m.castShadow = false; m.receiveShadow = false; m.frustumCulled = false; m.material = m.material.clone(); m.material.fog = false; m.material.emissiveMap = m.material.map; const x = m.material.color.clone(); m.material.onBeforeCompile = (s) => { s.uniforms.voile = { value: voile }; s.uniforms.part = part; s.fragmentShader = `uniform vec3 voile; uniform float part;\n${s.fragmentShader}`.replace('#include <opaque_fragment>', 'outgoingLight = mix(outgoingLight, voile, part);\n#include <opaque_fragment>'); }; mats.push([m.material, x]); });
    const nuees = new THREE.Group(); for (let i = 0; i < 15; i++) { const a = i * TAU / 15, s = new THREE.Sprite(new THREE.SpriteMaterial({ map: V.nuage(), transparent: true, opacity: 0.75, depthWrite: false, fog: false })); s.position.set(Math.sin(a) * (72 + (i % 3) * 16), -14 - (i % 4) * 8, Math.cos(a) * (72 + (i % 3) * 16)); s.scale.set(88, 44, 1); nuees.add(s); } G.add(nuees);
    G.visible = false; g.add(G); chateau = { G, nuees };
  })();
  const part = { value: 0 };
  function avancer() { // une saison de plus ?
    const n = saisonsFinies(S.donnees.missions); if (n === finies) return; finies = n; const vues = Array.from({ length: 12 }, (_, i) => i + 1).filter((i) => V.a(`chateau-${i}`)).length; if (n > vues && !S.occupe()) { for (let i = 1; i <= n; i++) V.noter(`chateau-${i}`); sons.fanfare(); S.bandeau("Le château s'est rapproché !", `${n} saison${n > 1 ? 's' : ''} finie${n > 1 ? 's' : ''} sur 12`); }
  }
  let tic = 0;
  function maj(t, dt) {
    if (++tic % 40 === 0 || finies < 0) avancer(); if (!chateau) return; const c = S.camera().position, p = place(), dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz) || 1, D = Math.min(d, 325), k = D / d, G = chateau.G; G.visible = !V.dedans();
    G.scale.setScalar(k * 1.1); G.position.set(c.x + dx * k, c.y + (p.y + Math.sin(t * 0.4) * 2 - c.y) * k, c.z + dz * k); G.rotation.y = Math.atan2(-dx, -dz) + 0.35; chateau.nuees.rotation.y = t * 0.02; voile.copy(S.scene.fog.color); part.value = borne((d - 250) / 3300, 0, 0.62); for (const s of chateau.nuees.children) s.material.color.copy(voile).lerp(new THREE.Color('#fff'), 0.45 * (1 - V.nuit()));
    if (parle) parle = Math.max(0, parle - dt); if (d < 430 && voyage && !parle && !S.occupe()) { parle = 90; joueur.vitesse = 0; void visite(); }
  }
  async function visite() { const fin = finies >= 12; V.dire(fin ? 'chateau-fin' : 'chateau-loin'); sons.eclat(); await S.dialogue('La princesse Solène', `${fin ? CHATEAU.la : CHATEAU.loin}`, [fin ? 'Bravo !' : 'Je reviendrai !']); if (fin && !V.a('chateau-libre')) { V.noter('chateau-libre'); S.gagnerPieces(200); sons.fanfare(); S.bandeau('La princesse est libre !', 'Merci à toi'); } }
  return { maj, quai, terrain, partir, enVoyage: () => voyage?.sorte || null, chateau: place, finies: () => Math.max(0, finies), abandonner: () => { if (voyage) debarquer([joueur.x, joueur.z, joueur.cap]); }, direction: () => { const p = place(); return chemin(joueur, p.x, p.z); }, pays: PAYS, etat: () => ({ voyage: voyage?.sorte || null, haut: voyage?.v.position.y ?? null, finies, chateau: place().d }) };
}
