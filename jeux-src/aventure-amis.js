// Les amis reliés par le même Wi-Fi, dans le même monde (lib/jeux/partie_monde.dart). Chacun dirige son personnage sur son téléphone et
// dit où il est, une dizaine de fois par seconde ; ici, on montre les autres. Rien d'autre ne s'échange : ni prénom, ni texte, ni son.
// Messages reçus : { t: 'la', n, p, u, nom, voix } un ami arrive, { t: 'e', n, e } sa place, { t: 'mot', n, id, texte }, { t: 'part', n }, { t: 'fin' }.
import * as THREE from 'three';
import { charger, normaliser, piloteRenardeau, REPOS } from './commun.js';
import { KARTS } from './aventure-kart.js';
import { voix, dire, sons } from './circuit-sons.js';

const $ = (s) => document.querySelector(s), RYTHME = 0.11;
const vers = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;

export function creerAmis(S) {
  const amis = new Map(); let mots = [], relie = false, attente = 0, repos = 0, dernier = '';

  async function habiller(a) {
    try { const g = await charger(`/3d/renardeau.glb?perso=${encodeURIComponent(a.p)}&tenue=${encodeURIComponent(a.u)}`); if (!amis.has(a.n) || amis.get(a.n) !== a) return; a.corps = normaliser(g.scene, 1.7); a.pilote = piloteRenardeau(g, { fondu: 0.22 }); a.pilote.jouer(REPOS); a.groupe.add(a.corps); } catch (e) { console.warn('ami sans modèle', a.p); }
  }
  async function monter(a, id) {
    a.k = id; if (a.kart) { a.groupe.remove(a.kart); a.kart = null; } if (!id) return;
    const k = KARTS.find((x) => x.id === id) || KARTS[0], m = await S.modele(k.fichier, 2.7, true); if (m && a.k === id) { a.kart = m.objet; a.groupe.add(a.kart); }
  }
  function etiquette(a, texte, sous, couleur) { if (a.mot) { a.groupe.remove(a.mot); a.mot.material.map.dispose(); a.mot.material.dispose(); } a.mot = S.texte(texte, sous, couleur); a.mot.scale.multiplyScalar(0.42); a.mot.position.y = 2.35; a.groupe.add(a.mot); }
  function retirer(a) { S.scene.remove(a.groupe); a.groupe.traverse((o) => { if (o.isSkinnedMesh) { o.geometry.dispose(); o.material.map?.dispose(); o.material.dispose(); } }); amis.delete(a.n); }
  function compter() { const n = amis.size, b = $('#amis'); b.classList.toggle('la', relie); b.querySelector('b').textContent = n + 1; }

  function recevoir(m) {
    const a = amis.get(m.n);
    if (m.t === 'debut') { relie = true; mots = m.mots || []; dernier = ''; S.bandeau('Tu es relié !', 'Tes amis arrivent dans le monde'); }
    else if (m.t === 'la' && !a) { const x = { n: m.n, p: m.p, u: m.u || '', nom: m.nom, voix: m.voix || 'garcon', groupe: new THREE.Group(), e: null, x: 0, z: 0, cap: 0, age: 0, k: null, bulle: 0 }; x.groupe.visible = false; amis.set(m.n, x); S.scene.add(x.groupe); etiquette(x, x.nom, 'joue avec toi', '#2864b7'); void habiller(x); sons.mission(); S.bandeau(`${x.nom} est là !`, 'Retrouvez-vous dans un monde'); }
    else if (m.t === 'e' && a) { const neuf = a.e?.m !== m.e.m; a.e = m.e; a.age = 0; if (neuf) Object.assign(a, { x: m.e.x, z: m.e.z, cap: m.e.a }); if ((m.e.k || null) !== a.k) void monter(a, m.e.k || null); }
    else if (m.t === 'mot' && a) { etiquette(a, m.texte, a.nom, '#e8731a'); a.bulle = 3.2; void voix(`avatar-${a.voix}-${m.id}`).then(dire); }
    else if (m.t === 'part' && a) { retirer(a); S.bandeau(`${a.nom} est parti`, 'À bientôt !'); }
    else if (m.t === 'fin') { for (const x of [...amis.values()]) retirer(x); if (relie) S.bandeau('Vous n\'êtes plus reliés', 'Tu peux continuer à jouer'); relie = false; }
    compter();
  }

  /** Dit ma place aux autres : souvent quand je bouge, une fois par seconde sinon. */
  function direPlace(dt) {
    attente += dt; repos += dt; if (!relie || attente < RYTHME) return; attente = 0; const dans = S.grand?.dedans(), j = dans ? { ...S.grand.vie().retour(), cap: 0, vitesse: 0 } : S.joueur, r = (v) => Math.round(v * 100) / 100, e = { m: S.monde.id, x: r(j.x), z: r(j.z), h: r(j.air || 0), a: r(Math.atan2(Math.sin(j.cap), Math.cos(j.cap))), v: r(j.vitesse), k: S.kart.actif ? S.kart.id : null };
    const t = JSON.stringify(e); if (t === dernier && repos < 1) return; dernier = t; repos = 0; S.envoyer('pos', { e });
  }
  function maj(dt) {
    direPlace(dt);
    for (const a of amis.values()) {
      const e = a.e, la = !!e && e.m === S.monde.id && !S.cinema.actif() && !S.grand?.dedans(); a.groupe.visible = la; if (!e) continue; a.age += dt;
      const suite = Math.min(a.age, 0.35) * e.v, k = 1 - Math.exp(-9 * dt), bx = e.x + Math.sin(e.a) * suite, bz = e.z + Math.cos(e.a) * suite; if (Math.hypot(bx - a.x, bz - a.z) > 12) { a.x = bx; a.z = bz; } a.x += (bx - a.x) * k; a.z += (bz - a.z) * k; a.cap = vers(a.cap, e.a, k);
      if (a.bulle > 0 && (a.bulle -= dt) <= 0) etiquette(a, a.nom, 'joue avec toi', '#2864b7');
      if (!la) continue; a.groupe.position.set(a.x, Math.max(S.sol(a.x, a.z), S.monde.plan.mer) + e.h, a.z); a.groupe.rotation.y = a.cap; if (!a.pilote || Math.hypot(a.x - S.joueur.x, a.z - S.joueur.z) > 70) continue;
      const v = a.age > 2.5 ? 0 : e.v, geste = a.kart ? REPOS : v > 3.6 ? 'Running' : v > 0.4 ? 'Walking' : REPOS; if (a.pilote.courante !== geste) a.pilote.jouer(geste, { boucle: true }); a.corps.position.z = a.kart ? -0.28 : 0; a.pilote.maj(dt); if (a.kart) S.asseoir(a.corps);
    }
  }
  /** Un mot tout fait, pour tout le monde. */
  function mot(m) { sons.clic(); S.envoyer('mot', { id: m.id }); S.bandeau(m.texte, 'Tes amis l\'entendent'); if (S.monde && !S.kart.actif) S.geste('Talk_with_Hands_Open'); }
  return { recevoir, maj, mot, mots: () => mots, relie: () => relie, liste: () => [...amis.values()].map((a) => ({ n: a.n, nom: a.nom, p: a.p, monde: a.e?.m, x: a.e?.x, z: a.e?.z, kart: a.k, pret: !!a.pilote, vu: a.groupe.visible })) };
}
