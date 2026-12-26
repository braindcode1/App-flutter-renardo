// Le pays Gourmand : la cantine de l'application, à parcourir comme les autres mondes. La marmite aux recettes, le restaurant des menus,
// le marché et sa liste de courses, le potager des aliments de saison, la fête des jeux de cuisine ; au nord, à la place du temple,
// le château-gâteau où l'on cuisine. Tout vient de la vraie cantine (lib/data/gourmand.dart) : rien n'est inventé ici.
import * as THREE from 'three';
import { clone as cloner } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { charger, normaliser } from './commun.js';
import { pierresDuVillage } from './aventure-plan.js';
import { brut } from './grand-poses.js';
import { sons } from './circuit-sons.js';
import * as D from './aventure-decor.js';
import { defiGourmand } from './aventure-gourmand-defi.js';

/** Les cinq lieux, dans l'ordre du plan : à gauche et à droite de la place, puis le dernier au milieu. */
export const LIEUX_GOURMANDS = ['recettes', 'menus', 'courses', 'aliments', 'jeux'];
const FICHES = {
  recettes: { nom: 'La marmite aux recettes', mot: 'cinq idées pour aujourd\'hui', couleur: '#d9574a', modele: 'maison-m-cuisine', z: -3.6, mur: [[0, -3.6, 3.3]], hote: ['fraise', 'Fraisie', "Chaque pierre cache une recette d'aujourd'hui. Choisis, puis cuisine avec un adulte !"] },
  menus: { nom: 'Le restaurant des menus', mot: 'les quatre repas du jour', couleur: '#3f7f5f', modele: 'restaurant', z: -5.2, e: 0.86, mur: [[-4.2, -7.5, 1.7], [-1.4, -7.5, 1.7], [1.4, -7.5, 1.7], [4.2, -7.5, 1.7]], hote: ['tomate', 'Tomatina', "Du matin au soir, quatre repas pour bien grandir. Tu as faim ?"] },
  courses: { nom: 'Le marché', mot: 'la liste de courses', couleur: '#2f8fae', modele: 'marche', z: -3.4, e: 1.15, mur: [[-3.4, -4, 1.7], [0, -4, 1.7], [3.4, -4, 1.7]], hote: ['citron', 'Le marchand', "Ta liste de courses est ici. On coche ensemble ?"] },
  aliments: { nom: 'Le potager', mot: 'les aliments de saison', couleur: '#4f8f3a', modele: 'potager', z: -4.4, mur: [[-1.6, -6.7, 1.7], [1.6, -6.7, 1.7], [-3.6, -2.9, 1.1], [-1.25, -1.9, 1.1], [1.25, -1.9, 1.1], [3.6, -2.9, 1.1]], hote: ['brocoli', 'Le jardinier', "Voilà ce qui pousse en ce moment. Un aliment de saison a plus de goût !"] },
  jeux: { nom: 'La fête des jeux', mot: 'les jeux de cuisine', couleur: '#7b5cd6', modele: 'fete-jeux', z: -3.4, mur: [[0, -3.4, 3.3]], hote: ['orange', 'Le forain', "Pizzas, crêpes, gâteaux : à toi de jouer !"] },
};
const GEANTS = [['geant-fraise', 1.5], ['geant-carotte', 1.3], ['geant-ananas', 1.4], ['geant-pasteque', 1.7], ['geant-fromage', 1.7], ['geant-sucette', 0.9]];

/** Ce que montre chaque lieu : [image ronde, mot du bouton, titre, page de la cantine, son numéro, réussite]. */
export function pierresGourmandes(lieu, G) {
  if (!G) return []; const photo = (x) => (x ? `/cantine/r/${x}.webp` : null), aliment = (x) => (x ? `/cantine/a/${x}.webp` : null);
  if (lieu === 'recettes') return G.recettes.map((r) => ({ image: photo(r.id), mot: r.metal ? 'Refaire' : 'Cuisiner', titre: r.nom, ou: 'recette', id: r.id, metal: r.metal }));
  if (lieu === 'menus') return [{ image: '/cantine/a/tomate-ronde.webp', mot: 'Regarder', titre: 'Miamonde, la chaîne de cuisine', ou: 'chaine' }, ...G.repas.map((r) => ({ image: photo(r.recette) || aliment(r.aliment), mot: 'Regarder', titre: r.nom, ou: 'journee', id: r.id })), { mot: 'Regarder', titre: 'Les menus de la semaine', ou: 'menus' }];
  if (lieu === 'courses') return [{ mot: 'Ouvrir', titre: G.courses.total ? `Ma liste : ${G.courses.prises} sur ${G.courses.total}` : 'Ma liste de courses', ou: 'courses' }, { mot: 'Jouer', titre: 'Le panier malin', ou: 'minijeu', id: 'panier-malin' }, { mot: 'Visiter', titre: 'Le marché des aliments', ou: 'aliments' }];
  if (lieu === 'aliments') return G.saison.map((a) => ({ image: aliment(a.id), mot: 'Rencontrer', titre: a.nom, ou: 'aliment', id: a.id }));
  return G.minijeux.map((j) => ({ mot: 'Jouer', titre: j.nom, ou: 'minijeu', id: j.id, metal: [null, 'bronze', 'argent', 'or'][j.etoiles] }));
}

const images = new THREE.TextureLoader(), textures = new Map();
const image = (url) => { if (!textures.has(url)) textures.set(url, images.loadAsync(url).then((t) => { t.colorSpace = THREE.SRGBColorSpace; return t; }).catch(() => null)); return textures.get(url); };

export function creerGourmand(S) {
  /** La cantine est lourde à lire : on la demande à l'application en partant, et on l'attend un peu. */
  async function preparer() { S.envoyer('cantine', { ou: 'donnees' }); for (let i = 0; i < 50 && !S.donnees.gourmand; i++) await new Promise((ok) => setTimeout(ok, 100)); }
  const partir = (q) => { S.geste('Agree_Gesture'); sons.eclat(); setTimeout(() => S.envoyer('cantine', { ou: q.ou, ...(q.id != null ? { id: q.id } : {}) }), 350); };

  async function lieu(plan, l) {
    const F = FICHES[l.id], monde = S.monde, la = () => S.monde === monde, corps = await brut(F.modele); if (!la()) return;
    if (corps) { if (F.e) corps.scale.setScalar(F.e); S.poser(corps, l.x, l.z + F.z, 0, -0.03); corps.position.y = plan.hauteur(l.x, l.z) - 0.03; } for (const [x, z, r] of F.mur) S.mur(l.x + x, l.z + z, r);
    const enseigne = S.horsFilm(S.texte(F.nom, F.mot, F.couleur)); enseigne.position.set(l.x, plan.hauteur(l.x, l.z) + 9.4, l.z - 2.6); monde.groupe.add(enseigne);
    const P = pierresGourmandes(l.id, S.donnees.gourmand), taille = await S.sculpte('pierre-runes', 2.45); if (!la()) return;
    await Promise.all(pierresDuVillage(l, P.length).map(async (q, i) => {
      const p = P[i], a = Math.atan2(q.x - l.x, q.z - l.z), o = D.pierre(p.metal, i === 0, F.couleur, taille && cloner(taille)); S.poser(o, q.x, q.z, a); S.mur(q.x, q.z, 0.75);
      S.objet(q.x, q.z, 1.9, [p.mot, p.titre], () => partir(p), { icone: p.ou === 'minijeu' ? 'jeu' : 'livre', type: 'pierre', guide: i === 0, metal: p.metal, gourmand: { ou: p.ou, id: p.id } });
      if (p.image) { const t = await image(p.image); if (!t || !la()) return; const plat = new THREE.Group(), dos = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.84, 0.09, 32).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#fffaf0', roughness: 0.6 })), face = new THREE.Mesh(new THREE.CircleGeometry(0.74, 32), new THREE.MeshBasicMaterial({ map: t })); face.position.z = 0.05; plat.add(dos, face); plat.position.set(q.x, plan.hauteur(q.x, q.z) + 3.15, q.z); plat.rotation.y = a; monde.groupe.add(plat); const y = plat.position.y; monde.majs.push((s) => {
        plat.position.y = y + Math.sin(s * 1.4 + i) * 0.07;
        // La photo se tourne vers la caméra quand on s'approche : elle ne
        // devient plus une tranche illisible selon le chemin emprunté.
        if (Math.hypot(S.joueur.x - q.x, S.joueur.z - q.z) < 14) {
          const cam = S.camera().position;
          plat.rotation.y = Math.atan2(cam.x - q.x, cam.z - q.z);
        }
      }); }
    }));
    // l'hôte du lieu : un végéfruité de l'école
    const [perso, nom, mot] = F.hote, g = await charger(`/3d/renardeau.glb?perso=${perso}`).catch(() => null); if (!g || !la()) return;
    const c = cloner(g.scene); c.updateMatrixWorld(true); const o = normaliser(c, 1.7), x = l.x + (l.cote > 0 ? -2.4 : 2.4), z = l.z + 1.2, mx = new THREE.AnimationMixer(o), an = g.animations.find((k) => k.name === 'Wave_One_Hand') || g.animations[0]; S.poser(o, x, z, 0); S.mur(x, z, 0.4); o.traverse((k) => { if (k.isMesh) k.frustumCulled = false; }); if (an) mx.clipAction(an).play(); monde.mixers.push(mx); monde.lointains.push({ o, m: mx, d: 46, x, z });
    S.objet(x, z + 0.5, 1.6, ['Parler', nom], async () => { sons.clic(); await S.dialogue(nom, mot, ['Merci !']); }, { icone: 'coeur', type: 'ami' });
  }

  async function chateau(plan) { // au nord : on y cuisine pour de vrai
    const monde = S.monde, [x, z] = plan.temple, corps = await brut('chateau-gateau'); if (S.monde !== monde) return; if (corps) S.poser(corps, x, z, 0, -0.05); S.mur(x, z, 6);
    const e = S.horsFilm(S.texte('Le château-gâteau', 'la grande cuisine', '#c2459b')); e.position.set(x, plan.hauteur(x, z) + 13.4, z); monde.groupe.add(e);
    S.objet(x, z + 7.8, 2.8, ['Entrer', 'La grande cuisine'], async () => {
      sons.clic(); const G = S.donnees.gourmand, film = (S.donnees.films || []).some((f) => f.id === 'gourmand'), n = G?.cuisinees || 0, r = await S.dialogue('Le château-gâteau', n ? `Tu as déjà ${n} carte${n > 1 ? 's' : ''}-recette${n > 1 ? 's' : ''} ! On fait quoi ?` : 'Bienvenue dans la grande cuisine ! On fait quoi ?', ['Cuisiner', 'Voir la chaîne de cuisine', 'Mes cartes-recettes', 'Les recettes du monde', ...(film ? ['Le film du pays Gourmand'] : [])]);
      if (film && r === 4) return S.envoyer('film', { id: 'gourmand' });
      partir([{ ou: 'cuisiner' }, { ou: 'chaine' }, { ou: 'cartes' }, { ou: 'pays' }][r] || { ou: 'cuisiner' });
    }, { icone: 'etoile', type: 'temple' });
  }

  async function geants(plan) { // les aliments géants, au bord des chemins
    const monde = S.monde, M = await Promise.all(GEANTS.map(([n]) => brut(n))); if (S.monde !== monde) return; const mis = [];
    for (let k = 0, i = 0; k < 400 && i < 18; k++) { const a = k * 2.39996, r = 8 + (k * 7.3) % (plan.rayon - 15), x = Math.sin(a) * r, z = Math.cos(a) * r, [, R] = GEANTS[i % 6]; if (plan.auChemin(x, z) < R + 2.4 || Math.abs(Math.hypot(x, z) - plan.anneau) < R + 3.4 || plan.plats.some((p) => Math.hypot(p.x - x, p.z - z) < p.r + R + 0.4) || plan.lieux.some((l) => Math.abs(l.x - x) < 11 + R && z > l.z - 9 && z < l.z + 19) || mis.some((m) => Math.hypot(m[0] - x, m[1] - z) < 9) || plan.hauteur(x, z) < plan.mer + 0.9) continue; const o = M[i % 6]?.clone(); if (o) { o.scale.setScalar(0.85 + (i % 3) * 0.2); S.poser(o, x, z, a * 1.7, -0.1); S.caches(o, 95); S.mur(x, z, R); mis.push([x, z]); } i++; }
  }

  /** L'entrée du pays, à l'accueil : la grande marmite au bord du chemin de l'Arbre-Livre, et Fraisie qui invite. */
  async function porte(plan) {
    const monde = S.monde, x = 7, z = 13.4, cap = -0.62, corps = await brut('maison-m-cuisine'); if (!corps || monde.plan !== plan || S.monde !== monde) return; corps.scale.setScalar(0.74);
    S.poser(corps, x, z, cap, -0.03); S.mur(x, z, 2.5); const px = x + Math.sin(cap) * 3.5, pz = z + Math.cos(cap) * 3.5, entrer = () => { sons.clic(); return S.aller('gourmand'); };
    const e = S.horsFilm(S.texte('La cantine', 'le pays Gourmand', '#e07a1f')); e.position.set(x, plan.base + 6, z); e.scale.multiplyScalar(0.75); monde.groupe.add(e); S.objet(px, pz, 2.2, ['Entrer', 'Le pays Gourmand'], entrer, { icone: 'gourmand', type: 'arche', monde: 'gourmand' });
    void (async () => { const g = await charger('/3d/renardeau.glb?perso=fraise').catch(() => null); if (!g || S.monde !== monde) return; const c = cloner(g.scene); c.updateMatrixWorld(true); const o = normaliser(c, 1.6), fx = px - 1.5, fz = pz - 1.3, mx = new THREE.AnimationMixer(o), an = g.animations.find((k) => k.name === 'Wave_One_Hand') || g.animations[0]; o.traverse((k) => { if (k.isMesh) k.frustumCulled = false; }); S.poser(o, fx, fz, -0.3); S.mur(fx, fz, 0.35); if (an) mx.clipAction(an).play(); monde.mixers.push(mx); })();
  }

  /** Construit le pays : appelé par la scène quand le sol est prêt. */
  async function batir(plan) {
    await Promise.all([...plan.lieux.map((l) => lieu(plan, l)), chateau(plan), geants(plan)]); const monde = S.monde; if (monde.plan !== plan) return;
    const porche = await S.sculpte('arche-pierre', 5.6), z = plan.depart[1] - 0.5; if (S.monde !== monde) return;
    for (const [c, id, nom, ic] of [[-1, 'arbre', "La forêt de l'Arbre-Livre", 'maison'], [1, 'grand', 'Le Grand Monde', 'kart']]) { const o = D.arche('terre', true, porche && cloner(porche)), x = c * 4.8, cap = -c * 1.1; S.poser(o, x, z, cap); o.children.at(-1).visible = false; for (const d of [-1.5, 1.5]) S.mur(x + Math.cos(cap) * d, z - Math.sin(cap) * d, 0.55); S.objet(x, z, 2, [c < 0 ? 'Rentrer' : 'Partir', nom], () => S.aller(id), { icone: ic, type: 'arche' }); }
  }
  const FILM = { titre: 'Le pays Gourmand', sous: 'Bienvenue à table', plans: [{ p: 'large', v: 'contes/gourmand-1', t: 'Au pays Gourmand, les chemins sentent le pain chaud, et les fraises sont plus grandes que toi.' }, { p: 'village', i: 0, v: 'contes/gourmand-2', t: "Ici, chaque pierre cache une vraie recette de la cantine. On la cuisine avec un adulte." }, { p: 'village', i: 2, v: 'contes/gourmand-3', t: 'Au marché, ta liste de courses t\'attend. Au potager, on rencontre les aliments de saison.' }, { p: 'large2', v: 'contes/gourmand-4', t: 'Et tout là-haut, le château-gâteau garde la grande cuisine. Tu viens ?' }] };
  const conseil = () => { const G = S.donnees.gourmand; return !G ? 'Cinq lieux à visiter' : G.cuisinees ? `${G.cuisinees} recette${G.cuisinees > 1 ? 's' : ''} cuisinée${G.cuisinees > 1 ? 's' : ''}` : 'Choisis ta première recette'; };
  const pastille = document.querySelector('#gmission');
  let vu = '';
  function majMission() {
    const visible = S.monde?.id === 'gourmand' && !S.jeu.enCourse() && !S.tuto.actif() && !S.cinema.actif();
    pastille.classList.toggle('la', !!visible);
    if (!visible) { vu = ''; return; }
    const d = defiGourmand(S.donnees.gourmand), etape = d.suite;
    const cible = etape && S.monde.objets.find(o => o.gourmand?.ou === etape.ou && o.gourmand?.id === etape.id);
    const dist = cible ? Math.round(Math.hypot(cible.x - S.joueur.x, cible.z - S.joueur.z)) : null;
    const angle = cible ? Math.round((Math.atan2(cible.x - S.joueur.x, cible.z - S.joueur.z) - S.lacet() + Math.PI) * 180 / Math.PI / 8) * 8 : null;
    const progress = d.etapes.length ? `Défi gourmand · ${d.faites}/${d.etapes.length}` : 'Pays Gourmand';
    const texte = d.detail, distance = dist === null ? '' : `${Math.max(1, dist)} m`;
    const cle = `${progress}|${d.titre}|${texte}|${distance}|${angle}`;
    if (cle === vu) return;
    vu = cle;
    pastille.querySelector('#gprogress').textContent = progress;
    pastille.querySelector('#gdist').textContent = distance;
    pastille.querySelector('#gtitre').textContent = d.titre;
    pastille.querySelector('#gdetail').textContent = texte;
    const fleche = pastille.querySelector('#gflech');
    fleche.style.display = angle === null ? 'none' : '';
    fleche.style.transform = angle === null ? '' : `rotate(${-angle}deg)`;
    pastille.setAttribute('aria-label', `${progress} : ${d.titre}. ${texte} ${distance}`);
  }
  pastille.onclick = async () => {
    if (S.monde?.id !== 'gourmand' || S.occupe()) return;
    const d = defiGourmand(S.donnees.gourmand);
    const texte = d.etapes.length ? d.etapes.map(e => `${e.fait ? '✓' : '○'} ${e.texte} : ${e.nom}`).join('\n') : d.detail;
    const r = await S.dialogue('Mon défi gourmand', texte, d.suite ? ['Ouvrir cette activité', 'Continuer à explorer'] : ['Continuer à explorer'], 'choix');
    if (d.suite && r === 0) partir(d.suite);
  };
  return { preparer, porte, batir, conseil, film: FILM, partir, majMission };
}
