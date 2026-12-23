// Les premiers pas : on apprend le joystick, la vue, le saut, le bouton d'action et le kart en les faisant, un geste à la fois.
// Renardeau explique (voix : assets/voix/, sinon la phrase se lit). Chaque étape attend que l'enfant ait réussi ; on peut passer.
import { sons, audio } from './circuit-sons.js';
import { ETAPES, voixTuto } from './aventure-tuto-textes.js';
import PRETES from './aventure-contes-voix.js';

const $ = (s) => document.querySelector(s);
export function creerTuto(S) {
  let i = -1, fait = 0, depart = null, source = null, fini = null, etoiles = [], attente = 0; const { joueur, kart } = S, boite = $('#tuto');
  const actif = () => i >= 0;
  async function parler(e) {
    source?.stop?.(); source = null; const nom = voixTuto(e), { ctx, actif: son } = audio(); if (!ctx || !son || globalThis.__film || (nom.startsWith('contes/') && !PRETES.includes(nom))) return;
    try { const r = await fetch(`/voix/${nom}.mp3`), b = await ctx.decodeAudioData(await r.arrayBuffer()); if (ETAPES[i] !== e) return; source = ctx.createBufferSource(); source.buffer = b; source.connect(ctx.destination); source.start(); } catch (x) { /* la phrase est à l'écran */ }
  }
  function poserEtoiles(liste) { retirer(); liste.forEach(([dx, dz, h = 0.8]) => { const a = joueur.cap, x = joueur.x + Math.cos(a) * dx + Math.sin(a) * dz, z = joueur.z - Math.sin(a) * dx + Math.cos(a) * dz; const o = S.etoile(); if (!o) return; o.position.set(x, S.sol(x, z) + h, z); S.monde.groupe.add(o); etoiles.push({ o, x, z, h }); }); }
  const retirer = () => { for (const e of etoiles) e.o.parent?.remove(e.o); etoiles = []; };
  function etape(n) {
    i = n; fait = 0; attente = 0; const e = ETAPES[i]; if (!e) return arreter(); depart = { x: joueur.x, z: joueur.z, lacet: S.lacet() };
    $('#tphrase').textContent = e.t; $('#tpoints').innerHTML = ETAPES.map((_, k) => `<i class="${k < i ? 'fait' : k === i ? 'ici' : ''}"></i>`).join(''); boite.dataset.geste = e.montre || ''; boite.classList.add('la'); void parler(e);
    if (e.id === 'tourner') poserEtoiles([[-3, 3], [3, 4], [0, 7]]); if (e.id === 'courir') poserEtoiles([[0, 6], [0, 9], [0, 12]]); if (e.id === 'sauter') poserEtoiles([[0, 2, 2], [0, 4, 2]]); if (e.id === 'grand-saut') poserEtoiles([[0, 3, 2.9]]);
    if (e.id === 'agir') S.ecureuil(); if (e.id === 'fin') setTimeout(() => { if (ETAPES[i]?.id === 'fin') arreter(); }, 6500);
  }
  function reussi() { if (attente) return; attente = 0.9; sons.avaler(); S.geste('Agree_Gesture'); boite.classList.add('bravo'); setTimeout(() => boite.classList.remove('bravo'), 800); }
  function arreter() { i = -1; source?.stop?.(); retirer(); boite.classList.remove('la'); S.donnees.tuto = true; S.garder(); fini?.(); fini = null; }
  function maj(dt, t) {
    if (!actif()) return; if (attente) { attente -= dt; if (attente <= 0) etape(i + 1); return; } const e = ETAPES[i], d = Math.hypot(joueur.x - depart.x, joueur.z - depart.z);
    for (const s of [...etoiles]) { s.o.rotation.y = t * 2.4; if (Math.hypot(s.x - joueur.x, s.z - joueur.z) < 1 && Math.abs(S.sol(s.x, s.z) + s.h - joueur.y - joueur.air - 0.9) < (s.h > 1.5 ? 1.15 : 2)) { s.o.parent?.remove(s.o); etoiles.splice(etoiles.indexOf(s), 1); sons.piece(); S.eclabousser(s.x, joueur.y + s.h, s.z, '#ffd84a', 14); fait++; } }
    if (e.id === 'marcher' && d > 2) reussi(); if (e.id === 'tourner' && (!etoiles.length || fait >= 3)) reussi(); if (e.id === 'courir') { if (joueur.vitesse > 4.4) fait += dt; if (fait > 1.6 || !etoiles.length) reussi(); }
    if (e.id === 'regarder') { const l = S.lacet(); fait += Math.min(0.3, Math.abs(l - depart.lacet)); depart.lacet = l; if (fait > 1.1 && S.regarde()) reussi(); } if (e.id === 'sauter' && (joueur.air > 0.5 || !etoiles.length)) reussi(); if (e.id === 'grand-saut' && joueur.air > 1.55) reussi();
    if (e.id === 'agir' && (S.parleAvec() || S.equipe().length)) reussi(); if (e.id === 'kart') { if (kart.actif && joueur.vitesse > 3) fait += dt; if (fait > 2.2) reussi(); }
  }
  $('#tpasser').onclick = () => { if (ETAPES[i]) etape(i + 1); }; $('#tfinir').onclick = arreter;
  return { lancer: () => new Promise((ok) => { fini = ok; etape(0); }), maj, actif, etat: () => ETAPES[i]?.id, passer: () => etape(i + 1), arreter };
}
