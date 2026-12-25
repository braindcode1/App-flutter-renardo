// Les 360 missions de la série « L'école de Riko » (assets/data/missions.json, tool/serie/missions.py) : une par épisode.
// Une mission : une petite scène, un ou plusieurs objectifs dans le monde, une question du cours, la fin de l'histoire.
// Réussie, elle est rangée dans le sac (`missions`) : l'application ouvre alors l'épisode sans attendre dimanche.
import * as THREE from 'three';
import { sons } from './circuit-sons.js';
import { preparerObjectifs, choisirSuite, nombreEtapes, optionsAssemblage } from './aventure-missions-variete.js';
import { construireMaquette } from './aventure-missions-maquettes.js';

const $ = (s) => document.querySelector(s);
const MONDE = { terre: 'le monde de la Terre', feu: 'le monde du Feu', eau: "le monde de l'Eau", vent: "le monde de l'Air", air: "le monde de l'Éther", harmonie: "le jardin de l'Amour", arbre: "la forêt de l'Arbre-Livre" };
const DORE = '#ffd23d';

/** Le monde où se joue la mission : le jardin de l'Amour n'ouvre qu'avec les cinq cristaux, avant elle se joue dans la forêt. */
export const lieuMission = (m, cristaux) => (m.w === 'harmonie' && cristaux.length < 5 ? 'arbre' : m.w);
/** La mission à faire : celle que l'enfant a choisie sur la page des histoires, sinon la première pas encore réussie. */
export const missionSuivante = (liste, faites, voulue) => liste.find((m) => m.id === voulue && !faites.includes(m.id)) || liste.find((m) => !faites.includes(m.id)) || null;
/** `n` places le long des chemins, au sec, loin les unes des autres ; toujours les mêmes pour une même mission. */
export function placesDuChemin(chemins, n, graine, libre) {
  let g = graine * 7919 + 13; const r = () => ((g = (g * 48271) % 2147483647) / 2147483647), longs = chemins.filter(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]) > 3), l = [];
  for (const ecart of [9, 6, 3.5, 2]) for (let i = 0; i < 90 && l.length < n && longs.length; i++) { const [a, b] = longs[Math.floor(r() * longs.length)], t = 0.12 + r() * 0.76, p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; if (libre(...p) && l.every((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) > ecart)) l.push(p); }
  return l;
}

export function creerMissions(S) {
  let liste = [], m = null, objectifs = [], etape = -1, compte = 0, pose = null, occupe = false, buts = [], ajouts = [], porte = null; // etape -1 : la mission attend son marqueur
  const pastille = $('#mission'), { joueur, kart } = S;
  const faites = () => (S.donnees.missions ||= []), grand = () => !!S.monde?.plan?.grand, ici = () => m && (grand() || S.monde?.id === lieuMission(m, S.donnees.cristaux)), objectif = () => objectifs[etape];
  const pret = fetch('/missions.json').then((r) => r.json()).then((j) => { liste = j.missions; choisir(); }).catch(() => { /* pas de missions : l'aventure se joue sans */ });

  function reprendre(x) { m = x; objectifs = preparerObjectifs(m); etape = -1; compte = 0; pose = null; }
  function choisir() { if (!S.donnees) return; reprendre(missionSuivante(liste, faites(), S.donnees.mission)); if (grand()) S.grand.agrandir(); }
  /** Depuis une clairière du Grand Monde : cette mission commence tout de suite (son histoire vient d'être racontée). */
  async function lancer(id) { const x = liste.find((q) => q.id === id); if (!x || occupe || faites().includes(id)) return; S.donnees.mission = id; reprendre(x); vider(); await commencer(true); }
  /** L'enfant revient avec un autre choix (la page des histoires) : on change de mission, sauf au milieu d'une. */
  function maj2() { if (liste.length && (!m || (etape < 0 && missionSuivante(liste, faites(), S.donnees.mission) !== m))) choisir(); }

  // ---------------------------------------------------------------- ce qu'on pose dans le monde
  const ajouter = (o) => { o.userData.mission = true; S.monde.groupe.add(S.horsFilm(o)); ajouts.push(o); return o; };
  function vider() { for (const o of ajouts) { o.parent?.remove(o); if (o.userData.missionPropre) o.traverse((q) => { q.geometry?.dispose(); q.material?.dispose(); }); } ajouts = []; for (const b of buts) if (b.objet) { const i = S.monde.objets.indexOf(b.objet); if (i >= 0) S.monde.objets.splice(i, 1); } buts = []; if (porte) { porte.parent?.remove(porte); porte = null; } }
  function lumiere(x, z, couleur, haut = 7, r = 0.9) { // une colonne de lumière, visible de loin
    const y = S.sol(x, z), c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, haut, 24, 1, true).translate(0, haut / 2, 0), new THREE.MeshBasicMaterial({ color: couleur, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })), a = new THREE.Mesh(new THREE.TorusGeometry(r * 1.25, 0.09, 8, 36).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: couleur, fog: false }));
    a.position.y = 0.12; const g = new THREE.Group(); g.userData.missionPropre = true; g.add(c, a); g.position.set(x, y, z); return ajouter(g);
  }
  /** Dans le Grand Monde, la mission se joue autour de la clairière de son épisode. */
  const clairiere = () => { const c = S.grand.clairiereDe(m.id); return { x: c.x + Math.sin(c.cap) * 9, z: c.z + Math.cos(c.cap) * 9, i: 0, c }; };
  const village = () => { if (grand()) return clairiere(); const p = S.monde.plan, i = S.donnees.mondes[S.monde.id]?.villages.findIndex((v) => v.id === m.v) ?? -1; return i >= 0 && p.lieux[i] ? { ...p.lieux[i], i } : { x: p.place[0], z: p.place[1], i: 0 }; };
  const libre = (x, z) => S.auSec(x, z) && !(S.monde.plan.temple && Math.hypot(S.monde.plan.temple[0] - x, S.monde.plan.temple[1] - z) < 19) && Math.hypot(x - joueur.x, z - joueur.z) > 5 && S.monde.objets.every((o) => o.type === 'mission' || Math.hypot(o.x - x, o.z - z) > 2.6);
  const places = (n, plus = 0) => { if (grand()) return S.grand.places(m.id, n, plus); const P = S.monde.piste; if (P && !S.monde.plan.chemins.length) return Array.from({ length: n }, (_, i) => { const p = P.sur(P.L * (i + 0.6) / (n + 1)); return [p.x, p.z]; }); return placesDuChemin(S.monde.plan.chemins, n, m.n + plus * 31, libre); };
  function pres(x, z) { for (let r = 3.4; r < 12; r += 1.1) for (let a = 0; a < 12; a++) { const px = x + Math.sin(a * 0.52) * r, pz = z + Math.cos(a * 0.52) * r; if (S.auSec(px, pz) && S.monde.objets.every((o) => Math.hypot(o.x - px, o.z - pz) > 2.7)) return [px, pz]; } return [x, z]; }
  async function chose(nom, taille) { const x = nom === 'etoile' ? null : await S.modele(`objets-anim/${nom}`, taille); return x?.objet || S.etoile() || new THREE.Mesh(new THREE.OctahedronGeometry(0.4), new THREE.MeshBasicMaterial({ color: DORE })); }

  /** Un repère d'enquête et un atelier de formes simples : aucun nouvel asset ni modèle de personnage. */
  function maquette(x, z, genre) {
    const { groupe, ajouterPiece } = construireMaquette(genre, S.couleur(m.w) || DORE);
    groupe.userData.missionPropre = true; groupe.position.set(x, S.sol(x, z), z);
    for (let i = 0; i < compte; i++) ajouterPiece(i);
    ajouter(groupe);
    return ajouterPiece;
  }

  async function poser() {
    const plan = S.monde.plan; pose = plan; vider(); if (!ici()) return; const moi = m, q = etape;
    if (etape < 0) { const v = village(), [x, z] = pres(v.x, v.z + 2); lumiere(x, z, DORE, 11, 1.1); buts.push({ x, z, objet: S.objet(x, z, 2.6, ['Mission', m.t], () => void commencer(), { icone: 'etoile', type: 'mission' }) }); return; }
    if (grand() && objectif().g === 'calmer' && !S.jeu.vilains()) { await S.jeu.inviter(places(Math.max(3, objectif().n) + 1, 1).map((p, i) => [['caillou', 'chataigne', 'nuage'][i % 3], p, [p[0] + 2.5, p[1] + 2.5]])); if (S.monde.plan !== plan || m !== moi || etape !== q) return; }
    const o = objectif(), n = o.g === 'calmer' && !S.jeu.vilains() ? Math.min(o.n, 5) : o.n;
    if (o.g === 'calmer' && S.jeu.vilains()) return; // ils sont déjà sur les chemins
    if (o.g === 'chercher' || o.g === 'calmer') {
      const nom = o.g === 'calmer' ? 'etoile' : o.o, l = places(n - compte, compte); for (const [x, z] of l) { const obj = await chose(nom, 1.05); if (S.monde.plan !== plan || m !== moi || etape !== q) return; obj.position.set(x, S.sol(x, z) + 0.45, z); ajouter(obj); lumiere(x, z, DORE, 4, 0.55); buts.push({ x, z, r: 1.5, tourne: obj, prendre() { avancer(obj); } }); }
    } else if (o.g === 'route') {
      const l = places(n, 1).map((p) => ({ p })); let ou = [joueur.x, joueur.z]; const suite = []; while (l.length) { l.sort((a, b) => Math.hypot(a.p[0] - ou[0], a.p[1] - ou[1]) - Math.hypot(b.p[0] - ou[0], b.p[1] - ou[1])); ou = l.shift().p; suite.push(ou); }
      suite.slice(compte).forEach(([x, z], i) => { const a = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.16, 10, 40), new THREE.MeshBasicMaterial({ color: ['#ff6b6b', '#ffb347', '#ffe35c', '#7fe08a', '#5cb8ff', '#b48cff', '#ff8fd0', '#ffffff'][(i + compte) % 8], fog: false })); a.userData.missionPropre = true; a.position.set(x, S.sol(x, z) + 1.6, z); ajouter(a); buts.push({ x, z, r: 2.3, face: a, prendre() { avancer(a); } }); });
    } else if (o.g === 'porter') {
      const [d, a] = places(2, 2), v = village(), but = a || pres(v.x, v.z), obj = await chose(o.o, 1.15); if (S.monde.plan !== plan || m !== moi || etape !== q) return; const depart = d || pres(v.x, v.z);
      obj.position.set(depart[0], S.sol(...depart) + 0.45, depart[1]); ajouter(obj); lumiere(...depart, DORE, 6, 0.7);
      buts.push({ x: depart[0], z: depart[1], r: 1.6, tourne: obj, prendre() { porte = obj; sons.avaler(); S.bandeau('Tu le portes !', 'Suis la flèche jusqu\'à la lumière bleue'); lumiere(...but, '#5cc8ff', 9, 1.3); buts.push({ x: but[0], z: but[1], r: 1.9, prendre() { porte = null; obj.position.set(but[0], S.sol(...but) + 0.45, but[1]); avancer(); } }); } });
    } else if (['choix', 'observer', 'assembler'].includes(o.g)) {
      // Un seul repère à la fois pour les enquêtes, à distance raisonnable de la clairière.
      // Les décisions et constructions se font près de l'enfant, sans aller-retour forcé.
      const [x, z] = o.g === 'observer' ? (places(o.n, 2)[compte] || pres(joueur.x, joueur.z)) : pres(joueur.x, joueur.z);
      const couleur = o.g === 'choix' ? '#ffd23d' : '#5cc8ff';
      lumiere(x, z, couleur, 7, 0.8);
      const construirePiece = o.g === 'assembler' ? maquette(x, z, o.genre) : null;
      const nom = o.g === 'choix' ? o.lieu : o.g === 'observer' ? o.indices[compte].nom : 'L’atelier des éléments';
      const action = o.g === 'choix' ? 'Choisir' : o.g === 'observer' ? 'Observer' : 'Construire';
      let utilise = false;
      buts.push({ x, z, objet: S.objet(x, z, 2.8, [action, nom], async () => {
        if (utilise || occupe || m !== moi || etape !== q) return;
        utilise = true; occupe = true;
        if (o.g === 'choix') {
          const r = await S.dialogue(o.lieu, o.question, o.options.map((c) => c.nom));
          const suite = choisirSuite(objectifs, etape, r);
          if (suite === objectifs) { utilise = false; occupe = false; return; }
          objectifs = suite; const choisie = o.options[r];
          await S.dialogue('Tu choisis ton chemin !', choisie.objectif.t + '.', ['En route !']);
        } else if (o.g === 'observer') {
          const i = o.indices[compte];
          await S.dialogue(i.nom, i.texte, ['J’ai observé']);
          S.eclabousser(x, S.sol(x, z) + 1.2, z, couleur, 20); sons.piece();
          if (compte + 1 === o.n && o.conclusion) {
            const c = o.conclusion, { bonne, boutons } = optionsAssemblage(c, (m.n + compte) % 2 === 1);
            for (;;) {
              const r = await S.dialogue('Résous l’enquête', c.question, boutons);
              if (r === bonne) { sons.piece(); await S.dialogue('Les indices ont parlé !', c.explication, ['Continuer']); break; }
              sons.verrou(); await S.dialogue('Regarde les indices', c.explication, ['Je réessaie']);
            }
          }
        } else {
          // L'enfant choisit l'ordre de montage ; une erreur explique pourquoi et laisse réessayer.
          while (compte < o.n && etape === q) {
            const p = o.pieces[compte], { bonne, boutons } = optionsAssemblage(p, (m.n + compte) % 2 === 1);
            const r = await S.dialogue('La maquette ' + (compte + 1) + '/' + o.n, 'Quelle pièce faut-il poser maintenant ?', boutons);
            if (r !== bonne) { sons.verrou(); await S.dialogue('Essaie encore', p.explication, ['Je réessaie']); continue; }
            construirePiece(compte); sons.piece(); S.eclabousser(x, S.sol(x, z) + 1.2, z, couleur, 20);
            await S.dialogue('Bravo !', p.confirmation, [compte + 1 === o.n ? 'Terminer' : 'Pièce suivante']);
            // La dernière pièce déclenche la suite ; les autres restent dans la maquette.
            if (compte + 1 === o.n) { occupe = false; avancer(); return; }
            avancer();
          }
          occupe = false; return;
        }
        occupe = false;
        avancer();
        // L'enquête se poursuit sur un autre repère, sans laisser l'ancien activable.
        if (o.g === 'observer' && etape === q) void poser();
      }, { icone: o.g === 'assembler' ? 'etoile' : 'parler', type: 'mission' }) });
    } else { // parler : quelqu'un donne l'indice
      const v = village(), autre = grand() ? S.grand.maisonProche(m.id) : S.monde.plan.lieux.find((l, i) => i !== v.i) || v, [x, z] = pres(autre.x, autre.z + 2); lumiere(x, z, '#5cc8ff', 9, 1);
      buts.push({ x, z, objet: S.objet(x, z, 2.6, ['Demander', 'un indice pour la mission'], async () => { sons.clic(); await S.dialogue("L'indice", m.i || o.t, ['Merci !']); avancer(); }, { icone: 'parler', type: 'mission' }) });
    }
  }

  // ---------------------------------------------------------------- le fil de la mission
  const scene = (plans, sous) => S.cinema.jouer({ titre: m.t, sous, plans, eleve: true });
  async function commencer(vue = false) {
    if (occupe || etape >= 0) return; occupe = true; const v = village().i, film = (S.donnees.films || []).find((f) => f.id === m.id);
    if (kart.actif) S.quitterKart(); sons.mission();
    const l = grand() && clairiere().c; if (!vue) await scene([l ? { p: 'clairiere', l, t: m.a } : { p: 'village', i: v, t: m.a }, l ? { p: 'clairiere', l, i: 1, t: m.b } : { p: S.monde.plan.temple ? 'temple' : 'large', t: m.b }, { p: 'eleve', t: m.m }], `Saison ${+m.id.slice(1, 3)}, mission ${+m.id.slice(4)}`);
    if (film && !vue && (await S.dialogue('La mission', 'Cette mission a son dessin animé. Tu veux le regarder ?', ['Jouer la mission', 'Voir le film'])) === 1) S.envoyer('film', { id: m.id });
    etape = 0; compte = 0; occupe = false; await annoncer();
  }
  async function annoncer() { sons.etape(); S.bandeau('À toi de jouer !', objectif().t); await poser(); }
  function avancer(objet) {
    const o = objectif(); if (!o) return; compte++; if (objet) { objet.parent?.remove(objet); S.eclabousser(joueur.x, joueur.y + 1.2, joueur.z, DORE, 22); }
    if (compte < o.n && (o.g !== 'calmer' || S.jeu.vilains() || compte < 5)) { sons.etape(compte); return; }
    etape++; compte = 0; sons.eclat(); if (etape < objectifs.length) void annoncer(); else void terminer();
  }
  /** Un petit vilain vient de retrouver le sourire (aventure-jeu.js). */
  function vaincu() { if (ici() && objectif()?.g === 'calmer') avancer(); }

  async function terminer() {
    occupe = true; vider(); await new Promise((ok) => setTimeout(ok, 700)); if (kart.actif) S.quitterKart();
    if (m.q) { const [, phrase, vrai] = m.q; for (let essais = 0; essais < 3; essais++) { const r = await S.dialogue('La question de la mission', phrase, ['Vrai', 'Faux'], true); S.envoyer('reponse', { lecon: m.n, question: m.q[0], juste: (r === 0) === vrai }); if ((r === 0) === vrai) { sons.eclat(); break; } sons.verrou(); await S.dialogue('Presque !', `C'était ${vrai ? 'vrai' : 'faux'}. ${phrase}${m.i ? `\n${m.i}` : ''}`, ['J\'ai compris']); break; } }
    await scene([{ p: 'eleve', t: m.f }, { ...(grand() ? { p: 'clairiere', l: clairiere().c, i: 2 } : { p: 'survol' }), t: m.id === 's12e30' ? 'La princesse Solène est libre. Les sept éléments brillent, grâce à toi !' : 'Une lumière de plus sur le chemin du château de la princesse Solène.' }], 'Mission réussie');
    const id = m.id, n = m.p; if (faites().includes(id)) { occupe = false; choisir(); return; } faites().push(id); S.donnees.mission = null; S.gagnerPieces(n); S.garder(true); S.envoyer('mission', { id }); sons.reussi(); S.geste('Victory_Cheer'); for (const c of ['#ff6b6b', '#ffe35c', '#7fe08a', '#5cb8ff', '#b48cff']) S.eclabousser(joueur.x, joueur.y + 2, joueur.z, c, 16);
    const film = (S.donnees.films || []).find((f) => f.id === id), suite = missionSuivante(liste, faites());
    const r = await S.dialogue('Mission réussie !', `Tu gagnes ${n} pièces.\n${film ? "L'épisode est ouvert : tu peux le regarder !" : "Cet épisode s'ouvrira pour toi dès qu'il sera prêt."}${suite ? `\nLa prochaine mission : ${suite.t}` : ''}`, film ? ['Continuer', "Voir l'épisode"] : ['Continuer']);
    if (r === 1) S.envoyer('film', { id }); occupe = false; choisir();
  }

  /** La fiche de la mission, quand on touche la pastille. */
  async function fiche() {
    if (!m || occupe || S.occupe()) return; sons.clic(); const o = objectif(), loin = !ici(), ou = MONDE[lieuMission(m, S.donnees.cristaux)];
    const r = await S.dialogue(`Saison ${+m.id.slice(1, 3)}, mission ${+m.id.slice(4)} · ${faites().length} réussie${faites().length > 1 ? 's' : ''} sur ${liste.length}`, `${m.t}\n${o ? o.t : loin ? `Elle commence dans ${ou}.` : 'Va à la colonne de lumière dorée.'}`, loin ? ['Y aller', 'Plus tard'] : o ? ['Continuer', 'Arrêter la mission'] : ['Continuer']);
    if (loin && r === 0) void S.aller(lieuMission(m, S.donnees.cristaux)); if (!loin && o && r === 1) reprendre(m);
  }
  pastille.onclick = () => void fiche();

  let vu = '';
  function afficher() {
    const la = m && !S.jeu.enCourse() && !S.tuto.actif() && !S.cinema.actif() && !['famille', 'ile', 'gourmand'].includes(S.monde.id); pastille.classList.toggle('la', !!la); if (!la) { vu = ''; return; }
    const o = objectif(), b = ici() && buts.length && !(o?.g === 'calmer' && S.jeu.vilains()) ? (o?.g === 'route' ? buts[0] : buts.reduce((x, y) => (Math.hypot(y.x - joueur.x, y.z - joueur.z) < Math.hypot(x.x - joueur.x, x.z - joueur.z) ? y : x))) : o?.g === 'calmer' && ici() ? S.jeu.vilainProche() : null;
    const t = o ? `${etape + 1}/${nombreEtapes(objectifs)} · ${o.t}${o.n > 1 ? ` · ${compte} sur ${o.n}` : ''}` : m.t, f = b ? Math.round((Math.atan2(b.x - joueur.x, b.z - joueur.z) - S.lacet() + Math.PI) * 180 / Math.PI / 6) * 6 : null, d = b ? Math.round(Math.hypot(b.x - joueur.x, b.z - joueur.z) / 3) * 3 : 0, cle = `${t}|${f}|${d}`;
    if (cle === vu) return; vu = cle; $('#mtexte').textContent = t; $('#mloin').textContent = b ? `${Math.max(1, d)} m` : ici() ? '' : `dans ${MONDE[lieuMission(m, S.donnees.cristaux)]}`; $('#mfleche').style.cssText = f === null ? 'display:none' : `transform:rotate(${-f}deg)`;
  }
  function maj(dt, t) {
    if (!m || !S.monde?.ciel) return; if (pose !== S.monde.plan && !occupe) void poser();
    if (!occupe && !S.occupe() && ici() && !S.jeu.enCourse()) {
      const suivi = objectif()?.g === 'route' ? buts.slice(0, 1) : buts;
      for (const b of [...suivi]) if (b.prendre && Math.hypot(b.x - joueur.x, b.z - joueur.z) < b.r + (kart.actif ? 0.7 : 0)) { buts.splice(buts.indexOf(b), 1); b.prendre(); }
    }
    for (const b of buts) { if (b.tourne) { b.tourne.rotation.y = t * 1.6; } if (b.face) { b.face.rotation.y = Math.atan2(joueur.x - b.x, joueur.z - b.z); b.face.scale.setScalar((b === buts[0] ? 1.1 : 0.75) + Math.sin(t * 4) * 0.04); } }
    if (porte) porte.position.set(joueur.x, joueur.y + joueur.air + (kart.actif ? 2.2 : 2.05) + Math.sin(t * 5) * 0.05, joueur.z);
    afficher();
  }
  return { lancer, actuelle: () => m, maj, vaincu, choisir: maj2, commencer, fiche, pret, etat: () => ({ id: m?.id, lecon: m?.n, monde: m && lieuMission(m, S.donnees.cristaux), g: objectif()?.g, etape, total: nombreEtapes(objectifs), compte, buts: buts.map((b) => ({ x: b.x, z: b.z })), faites: faites().length, occupe }) };
}
