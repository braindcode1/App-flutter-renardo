// Outils communs des jeux d'anglais (pont, montgolfière, wagons, cuisine).
// - écouter : api.ecouter(clip, texte) fait entendre assets/voix/en-*.mp3 ; jamais de micro, l'enfant écoute et touche.
// - panneaux : textes écrits dans un canvas, images /images/en-*.webp (même nom que le clip), secours écrit.
// - partie : le déroulé commun des manches (consigne, bouton Réécouter, erreur expliquée puis mot rejoué, étoiles, fin).

import { POLICE, dessiner, etiquette as etiquetteTexte } from './textes.js';

/** Identifiant du clip : « I'm happy. » → en-im-happy (sept premiers mots, sans ponctuation). Même règle que l'application. */
export const cle = (texte) => `en-${texte.toLowerCase().replace(/-/g, ' ').replace(/[^a-z0-9 ]+/g, '').split(' ').filter(Boolean).slice(0, 7).join('-')}`;

/** Espaces insécables du français : jamais de « : », « ? » ou « ! » seul en début de ligne. */
export const nb = (t) => t.replace(/ ([:!?;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');

/** Coupe un texte en lignes d'au plus `max` caractères (pour les ballons, wagons, pierres). */
export function couper(texte, max = 14) {
  const lignes = [];
  for (const mot of texte.split(' ')) {
    const l = lignes.length - 1;
    if (l >= 0 && (lignes[l] + ' ' + mot).length <= max) lignes[l] += ' ' + mot;
    else lignes.push(mot);
  }
  return lignes;
}

/** Les éléments à proposer : d'abord ceux des activités déjà terminées (config.faites), puis les autres. */
export function prefererFaites(api, liste, n) {
  const faites = api.config.faites;
  if (!Array.isArray(faites)) return api.melanger(liste).slice(0, n);
  const vus = api.melanger(liste.filter((x) => faites.includes(x.act)));
  const autres = api.melanger(liste.filter((x) => !faites.includes(x.act)));
  return [...vus, ...autres].slice(0, n);
}

/** Fabrique de formes, de textes et d'images, prête une fois la police chargée. */
export async function outils(api) {
  const { THREE, camera } = api;
  await Promise.race([document.fonts.load(`800 40px ${POLICE}`).catch(() => {}), new Promise((r) => setTimeout(r, 1500))]);
  const mat = (couleur) => new THREE.MeshLambertMaterial({ color: couleur });
  const boite = (l, h, p, couleur) => { const m = new THREE.Mesh(new THREE.BoxGeometry(l, h, p), mat(couleur)); m.castShadow = true; return m; };

  const TEXTE = { taille: 0.78, plafond: 0.5 };
  /** Panneau de texte (l × h mètres) ; `panneau.userData.ecrire(lignes)` le réécrit. */
  const etiquette = (lignes, l, h, { fond = null, couleur = '#23324A' } = {}) => etiquetteTexte(THREE, lignes, l, h, { ...TEXTE, fond, couleur });

  // images carrées /images/en-*.webp ; tant qu'elle n'est pas chargée (ou si elle manque), le mot anglais est écrit
  const images = {};
  function image(nom, secours) {
    if (images[nom]) return images[nom];
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    dessiner(c.getContext('2d'), 256, 256, couper(secours, 9), { ...TEXTE, fond: '#FFF8EC' });
    const t0 = new THREE.CanvasTexture(c);
    t0.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.MeshBasicMaterial({ map: t0 });
    new THREE.TextureLoader().load(`/images/${nom}.webp`, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; m.map = t; m.needsUpdate = true; }, undefined, () => {});
    images[nom] = m;
    return m;
  }
  /** Panneau carré portant l'image d'une expression, dans un cadre de couleur. */
  function tableau(cote, couleur) {
    const g = new THREE.Group();
    const cadre = boite(cote + 0.16, cote + 0.16, 0.08, couleur);
    const vue = new THREE.Mesh(new THREE.PlaneGeometry(cote, cote), new THREE.MeshBasicMaterial({ color: '#FFF8EC' }));
    vue.position.z = 0.05;
    g.add(cadre, vue);
    g.userData = { cadre, vue, montrer: (nom, secours) => { vue.material = image(nom, secours); } };
    return g;
  }

  /** Position à l'écran (pixels) d'un point 3D : pour les scénarios de test. */
  const ecran = (v) => { const p = v.clone().project(camera); return [Math.round(((p.x + 1) / 2) * innerWidth), Math.round(((1 - p.y) / 2) * innerHeight)]; };
  const centre = (o) => ecran(new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()));
  /** Fait entendre l'expression anglaise (enregistrement, ou voix anglaise du téléphone). */
  const ecouter = (en) => api.ecouter(cle(en), en);

  return { mat, boite, etiquette, image, tableau, ecran, centre, ecouter };
}

/**
 * Déroulé commun d'une partie d'anglais. Le jeu fournit :
 * - total, titre, idee (dite au début), fin(juste, total) → phrase de fin ;
 * - manche(m) : prépare la manche m (async), renvoie { consigne, ecoute() } ; ecoute() fait (ré)entendre l'anglais ;
 * - verifier(i) → { juste, fini, explication } quand l'enfant touche la cible i (fini : la manche est gagnée) ;
 * - bien(i, v), mal(i, v) : animations (async) ; reussie(m) : animation de fin de manche (async, en option) ;
 * - points() : positions à l'écran des cibles (null si absente), bonne() : la cible attendue (pour les tests) ;
 * - boutons(m, ecoute) en option : les gros boutons de la manche (par défaut, 🔊 Réécouter).
 * Pas de chronomètre ; une erreur est expliquée en français, puis l'anglais est rejoué. 3 étoiles dès 3 manches sur 4
 * réussies du premier coup, 2 dès la moitié, 1 sinon.
 */
export function partie(api, o) {
  const { hud } = api;
  let m = -1, juste = 0, erreurs = 0, ouvert = false, fini = false, courante = null;
  const exposer = () => { window.__anglais = { ouvert, fini, manche: m, bon: ouvert ? o.bonne() : -1, points: o.points() }; };
  const rejouer = () => { if (courante && !fini) { courante.ecoute(); api.jouer('Listening_Gesture', { boucle: false, puis: 'Idle_11' }); } };
  const boutons = (manche) => api.boutons(o.boutons ? o.boutons(manche, rejouer) : [{ html: '🔊 Réécouter', classe: 'bleu texte', action: rejouer, touche: ' ' }]);

  const finir = () => {
    fini = true;
    hud.question(null);
    hud.consigne('');
    api.boutons([]);
    exposer();
    api.jouer(juste >= o.total / 2 ? 'Victory_Cheer' : 'Motivational_Cheer');
    api.terminer(juste >= o.total * 0.75 ? 3 : juste >= o.total / 2 ? 2 : 1, o.fin(juste, o.total));
  };

  const nouvelle = async () => {
    m++;
    if (m >= o.total) return finir();
    erreurs = 0;
    courante = await o.manche(m);
    boutons(m);
    hud.consigne(`${o.titre} ${m + 1} / ${o.total}`);
    hud.question(nb(courante.consigne));
    courante.ecoute();
    api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
    ouvert = true;
    exposer();
  };

  async function toucher(i) {
    if (!ouvert) return;
    ouvert = false;
    exposer();
    const v = o.verifier(i);
    if (v.juste) {
      await o.bien(i, v);
      if (!v.fini) { ouvert = true; exposer(); return; }
      if (erreurs === 0) hud.score(++juste);
      hud.temps((m + 1) / o.total);
      hud.bandeau(erreurs === 0 ? 'Bravo !' : 'Bien joué !', '#2E8B57', 900);
      api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
      if (o.reussie) await o.reussie(m);
      api.apres(1.2, nouvelle);
      return;
    }
    // l'erreur est expliquée en français, sans moquerie ; puis on réécoute l'anglais et on rejoue
    erreurs++;
    hud.question(nb(v.explication));
    api.dire(v.explication);
    api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
    await o.mal(i, v);
    await api.attendre(3.2);
    if (fini) return;
    hud.question(nb(courante.consigne));
    courante.ecoute();
    ouvert = true;
    exposer();
  }

  hud.consigne(o.titre);
  hud.question(nb(o.idee));
  hud.temps(0);
  api.dire(o.idee);
  exposer();
  // on laisse à Renardeau le temps de dire l'idée du jeu avant la première manche
  api.apres(4.2, nouvelle);
  return { toucher };
}
