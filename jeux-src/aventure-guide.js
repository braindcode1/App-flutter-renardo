// Le guide du chemin, comme dans un jeu de voiture : de grandes flèches de lumière posées sur la route, et une petite flèche transparente
// en haut de l'écran avec la distance. Le nom de la mission passe quelques secondes, puis laisse la vue libre.
import * as THREE from 'three';
import { reseau, versLeBut, filDevant } from './aventure-chemin.js';

const N = 7, ECART = 4.2, svg = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4 41 41 24 32 7 41z" fill="#ffd23d" stroke="#2b1a66" stroke-width="3.5" stroke-linejoin="round"/></svg>';

/** Un chevron couché sur le sol, pointe vers l'avant : un bord blanc, le cœur bleu. */
function chevron() {
  const v = (l, e, a) => [[0, 0.9 + a], [l, -0.35 - a * 0.4], [l, -0.35 - e], [0, 0.9 + a - e - a * 0.6], [-l, -0.35 - e], [-l, -0.35 - a * 0.4]], P = [], C = [];
  for (const [f, c] of [[v(1.24, 0.98, 0.2), '#ffffff'], [v(1.05, 0.72, 0), '#1697ff']]) { const k = new THREE.Color(c); for (const i of [0, 3, 1, 1, 3, 2, 0, 5, 3, 5, 4, 3]) { P.push(f[i][0], c === '#ffffff' ? 0 : 0.012, f[i][1]); C.push(k.r, k.g, k.b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return g;
}

export function creerGuide(S) {
  const { joueur, kart } = S, fleches = S.horsFilm(new THREE.InstancedMesh(chevron(), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.62, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false }), N));
  fleches.frustumCulled = false; fleches.renderOrder = 2; fleches.visible = false; S.scene.add(fleches);
  let plan = null, R = null, C = null, fil = null, attente = 0, avance = 0; const o = new THREE.Object3D(), vise = new THREE.Vector3();
  const sur = (s) => { const i = Math.min(fil.points.length - 2, Math.floor(s / 2)), t = Math.min(1, s / 2 - i), a = fil.points[i], b = fil.points[i + 1]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, fil.haut[i] + (fil.haut[i + 1] - fil.haut[i]) * t]; };
  /** À chaque image : `but` { x, z } ou null. Rend la direction à prendre (angle dans le monde) et la distance par la route. */
  function suivre(but, dt) {
    if (!but) { C = fil = null; fleches.visible = false; return null; }
    if (S.monde.plan !== plan) { plan = S.monde.plan; R = null; C = null; }
    if (!C || Math.hypot(C.but.x - but.x, C.but.z - but.z) > 4) { R ??= reseau(plan); C = versLeBut(R, but); attente = 0; }
    if ((attente -= dt) <= 0 || !fil) {
      attente = 0.15; fil = filDevant(C, joueur.x, joueur.z, 42, plan.grand && kart.actif ? 1.7 : 0); if (fil.points.length < 2) fil.points.push([but.x, but.z]);
      fil.haut = fil.points.map(([x, z]) => Math.max(S.sol(x, z), plan.mer + 0.1) + 0.13);
    }
    const L = (fil.points.length - 1) * 2, d = Math.hypot(but.x - joueur.x, but.z - joueur.z), debut = kart.actif ? 4.5 : 2.6;
    fleches.visible = !joueur.vehicule && !S.occupe() && d > debut + 1.5; avance = (avance + dt * (3 + Math.abs(joueur.vitesse) * 0.25)) % ECART;
    if (fleches.visible) for (let i = 0; i < N; i++) {
      const s = debut + i * ECART + avance, bout = Math.min(L - 1.2, debut + N * ECART), k = Math.max(0, Math.min(1, (s - debut) / 2, (bout - s) / 5)) * (kart.actif ? 1.15 : 0.85);
      if (k > 0) { const a = sur(s), b = sur(Math.min(L, s + 1.4)); o.position.set(a[0], a[2], a[1]); o.up.set(0, 1, 0); vise.set(b[0], b[2], b[1]); if (vise.distanceToSquared(o.position) > 1e-4) o.lookAt(vise); }
      o.scale.setScalar(k || 1e-4); o.updateMatrix(); fleches.setMatrixAt(i, o.matrix);
    }
    fleches.instanceMatrix.needsUpdate = true;
    const q = sur(Math.min(L, kart.actif ? 14 : 8)); return { angle: Math.atan2(q[0] - joueur.x, q[1] - joueur.z), loin: fil.loin };
  }
  /** La petite flèche du haut. `texte` passe six secondes quand il change ; `compte` (« 1/3 ») et la distance restent. */
  function pastille(b) {
    b.classList.add('cap'); b.innerHTML = `${svg}<b></b><span></span>`; const [f, loin, mot] = b.children; let vu = '', dit = '', fin = 0, tourne = null;
    return (e, dt) => {
      b.classList.toggle('la', !!e); if (!e) { vu = dit = ''; tourne = null; return; }
      if (e.texte !== dit) { dit = e.texte; fin = 6; mot.textContent = dit; b.classList.add('dit'); }
      if (fin > 0 && !S.occupe() && (fin -= dt) <= 0 && e.cap) b.classList.remove('dit'); if (!e.cap) b.classList.add('dit');
      if (e.cap) { const a = -(e.cap.angle - S.lacet() + Math.PI) * 180 / Math.PI; tourne = tourne === null ? a : tourne + (((a - tourne) % 360 + 540) % 360 - 180) * Math.min(1, dt * 9); }
      const d = e.cap ? `${e.cap.loin >= 950 ? `${(e.cap.loin / 1000).toFixed(1).replace('.', ',')} km` : `${Math.max(1, Math.round(e.cap.loin / 5) * 5)} m`}` : e.lieu || '', t = [e.compte, d].filter(Boolean).join(' · '), cle = `${t}|${e.cap ? Math.round(tourne) : ''}`;
      if (cle === vu) return; vu = cle; if (loin.textContent !== t) { loin.textContent = t; b.setAttribute('aria-label', `Ma mission : ${dit}. ${t}`); } f.style.cssText = e.cap ? `transform:perspective(110px) rotateX(32deg) rotate(${Math.round(tourne)}deg)` : 'display:none';
    };
  }
  return { suivre, pastille, etat: () => ({ visible: fleches.visible, points: fil?.points, loin: fil?.loin }) };
}
