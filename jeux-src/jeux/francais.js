// Outils communs aux cinq jeux de français (peche-syllabes, caisses-mots, collier-accords, grue-phrases,
// ports-complements) : textes écrits en code sur des panneaux, images de l'application, déroulé d'une partie.
// Les lettres et les mots sont toujours dessinés en code (police de l'application), jamais pris dans une image.
// Une erreur est toujours expliquée ; on réessaie jusqu'à la bonne réponse, sans chronomètre ; seul le premier
// essai compte pour les étoiles. Ce module n'est pas un jeu : il n'est pas inscrit dans jeux/index.js.

export const CHARTE = {
  orange: '#E8731A', vert: '#2E8B57', bleu: '#2864B7', violet: '#7754BC', rouge: '#C0392B',
  or: '#F2B33D', sapin: '#1F5B45', encre: '#23324A', creme: '#FFF8EC',
};

/** Espaces insécables avant « : ! ? » et à l'intérieur des guillemets (pas de signe seul en début de ligne). */
export const nb = (t) => t.replace(/ ([:!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
/** Texte lu à voix haute : sans espaces insécables, et quelques syllabes écrites comme elles se prononcent. */
const PRONONCE = [[/\u00a0/g, ' '], [/\bllon\b/g, 'yon']];
export const parle = (t) => PRONONCE.reduce((s, [a, b]) => s.replace(a, b), t);
/** Majuscule au début. */
export const majuscule = (t) => t.charAt(0).toUpperCase() + t.slice(1);
/** Temps laissé à la voix pour lire une phrase (en secondes de jeu). */
const duree = (t) => 0.8 + t.length * 0.055;

const police = (px) => `800 ${px}px Baloo2, system-ui, sans-serif`;

/** Découpe des segments [{ t, fond?, encre? }] en mots qui gardent leur style. */
function mots(segments) {
  const liste = [];
  (typeof segments === 'string' ? [{ t: segments }] : segments).forEach((s, k) => {
    // une ponctuation qui suit un complément surligné (« demain. ») se colle au mot d'avant, sans espace
    for (const m of s.t.split(/ +/).filter(Boolean)) liste.push({ m, s, k, colle: liste.length > 0 && /^[.,]/.test(m) });
  });
  return liste;
}
/** Range les mots en lignes ; la police rétrécit (nombre d'essais borné) jusqu'à tout faire tenir. */
function mettreEnPage(g, liste, l, h, px, interligne) {
  let taille = px, lignes = [];
  for (let essai = 0; essai < 40; essai++) {
    g.font = police(taille);
    const espace = g.measureText(' ').width;
    lignes = [[]];
    let large = 0;
    for (const w of liste) {
      w.l = g.measureText(w.m).width;
      const ligne = lignes[lignes.length - 1];
      const sep = ligne.length && !w.colle ? espace : 0;
      if (ligne.length && !w.colle && large + sep + w.l > l) { lignes.push([w]); large = w.l; } else { large += sep + w.l; ligne.push(w); }
    }
    const tropLarge = lignes.some((ln) => ln.length === 1 && ln[0].l > l);
    if ((!tropLarge && lignes.length * taille * interligne <= h) || taille <= 18) break;
    taille -= 4;
  }
  return { lignes, taille };
}

/** Écrit des segments centrés dans le rectangle (x, y, l, h) ; un segment avec `fond` est surligné. */
function ecrire(g, segments, { x, y, l, h, px, encre, interligne = 1.12 }) {
  const liste = mots(segments);
  const { lignes, taille } = mettreEnPage(g, liste, l, h, px, interligne);
  g.font = police(taille);
  g.textBaseline = 'middle';
  g.textAlign = 'left';
  const espace = g.measureText(' ').width;
  lignes.forEach((ln, i) => {
    const total = ln.reduce((s, w, j) => s + w.l + (j && !w.colle ? espace : 0), 0);
    let cx = x + (l - total) / 2;
    const cy = y + h / 2 + (i - (lignes.length - 1) / 2) * taille * interligne;
    ln.forEach((w, j) => {
      if (w.colle && j) cx -= espace;
      const suivant = ln[j + 1];
      if (w.s.fond) {
        g.fillStyle = w.s.fond;
        const relie = suivant && suivant.k === w.k && !suivant.colle ? espace : 0;
        g.beginPath();
        g.roundRect(cx - 6, cy - taille * 0.55, w.l + relie + 12, taille * 1.1, taille * 0.2);
        g.fill();
      }
      g.fillStyle = w.s.encre || encre;
      g.fillText(w.m, cx, cy + taille * 0.04);
      cx += w.l + espace;
    });
  });
}

/** Prépare les outils d'un jeu de français : à appeler au début de `creer`. */
export async function outils(api) {
  const { THREE, camera } = api;
  await Promise.race([
    document.fonts && document.fonts.load ? document.fonts.load('800 64px Baloo2').catch(() => {}) : Promise.resolve(),
    new Promise((ok) => setTimeout(ok, 1500)),
  ]);

  /**
   * Panneau plat (face à la caméra) avec du texte écrit en code. `segments` : texte simple, ou [{ t, fond, encre }].
   * Options : l, h (mètres), fond (couleur ou null), bord, encre, px (taille de police de départ), rayon.
   * `panneau.userData.ecrire(segments, options)` le réécrit.
   */
  function panneau(segments, options = {}) {
    const PPM = 220; // pixels de texture par mètre
    let o = { l: 2, h: 0.6, fond: CHARTE.creme, bord: null, encre: CHARTE.encre, px: 120, rayon: 0.18, marge: 0.08, ...options };
    const c = document.createElement('canvas');
    c.width = Math.min(1600, Math.round(o.l * PPM));
    c.height = Math.min(1000, Math.round(o.h * PPM));
    const g = c.getContext('2d');
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(o.l, o.h), new THREE.MeshBasicMaterial({ map: t, transparent: true }));
    const dessiner = (s, plus = {}) => {
      o = { ...o, ...plus };
      const k = c.width / o.l, r = o.rayon * k, b = o.bord ? 0.05 * k : 0;
      g.clearRect(0, 0, c.width, c.height);
      if (o.bord) { g.fillStyle = o.bord; g.beginPath(); g.roundRect(0, 0, c.width, c.height, r); g.fill(); }
      if (o.fond) { g.fillStyle = o.fond; g.beginPath(); g.roundRect(b, b, c.width - 2 * b, c.height - 2 * b, Math.max(0, r - b)); g.fill(); }
      const mg = o.marge * k + b;
      if (s) ecrire(g, s, { x: mg, y: mg, l: c.width - 2 * mg, h: c.height - 2 * mg, px: o.px, encre: o.encre });
      t.needsUpdate = true;
    };
    dessiner(segments);
    m.userData.ecrire = dessiner;
    return m;
  }

  /** Boîte en couleur unie qui porte et reçoit les ombres. */
  const boite = (l, h, p, couleur) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(l, h, p), new THREE.MeshLambertMaterial({ color: couleur }));
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  };
  /** Cylindre en couleur unie (rayon haut, rayon bas, hauteur). */
  const cylindre = (rh, rb, h, couleur, faces = 18) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rh, rb, h, faces), new THREE.MeshLambertMaterial({ color: couleur }));
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  };
  /** Grand plan horizontal (sol, eau). */
  const sol = (l, p, couleur, y = 0) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(l, p), new THREE.MeshLambertMaterial({ color: couleur }));
    m.rotation.x = -Math.PI / 2;
    m.position.y = y;
    m.receiveShadow = true;
    api.scene.add(m);
    return m;
  };

  /** Images de l'application (/images/fr-<nom>.webp, carrées) → matériaux ; couleur crème si une image manque. */
  async function images(noms) {
    const materiaux = {};
    await Promise.all(noms.map((n) => new Promise((ok) => {
      const m = new THREE.MeshBasicMaterial({ color: '#EFE6D4' });
      materiaux[n] = m;
      new THREE.TextureLoader().load(`/images/fr-${n}.webp`, (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 4;
        m.map = t;
        m.color.set('#ffffff');
        m.needsUpdate = true;
        ok();
      }, undefined, () => ok());
    })));
    return materiaux;
  }

  /** Position à l'écran (pixels CSS) d'un point 3D : pour les scénarios de test. */
  const ecran = (v) => {
    camera.updateMatrixWorld();
    const p = v.clone().project(camera);
    return [Math.round(((p.x + 1) / 2) * innerWidth), Math.round(((1 - p.y) / 2) * innerHeight)];
  };

  return { panneau, boite, cylindre, sol, images, ecran };
}

/**
 * Déroulé commun d'une partie : intro, questions à gros boutons, réactions de Renardeau, score et fin.
 *   const p = partie(api, { total: 10, seuils: [8, 5] });
 *   await p.intro('Idée du jeu. Consigne.');           // la première phrase dite : la consigne enregistrée
 *   const erreurs = await p.demander({ choix, bon, quandBon, quandFaux });
 *   p.compter(erreurs);  …  p.finir((juste) => 'phrase de fin');
 * L'état est exposé dans window.__fr pour le scénario de test (francais-scenario.cjs).
 */
export function partie(api, { total, seuils }) {
  const { hud } = api;
  const e = { manche: 0, juste: 0, coup: 0, ouvert: false, bon: -1, n: 0, points: null };
  const exposer = () => { window.__fr = { ...e }; };
  let repondre = null;

  /** Renardeau dit une phrase (affichée dans le cartouche si `afficher`) ; attend le temps de la lire. */
  async function dire(texte, { afficher = true, attendre = true } = {}) {
    if (afficher) hud.question(nb(texte));
    api.dire(parle(texte));
    if (attendre) await api.attendre(duree(texte));
  }

  async function intro(texte) {
    api.jouer('Talk_with_Hands_Open');
    await dire(texte);
    api.jouer('Idle_11');
  }

  /**
   * Pose une question. choix : [{ texte, classe? }] (au plus 4 avec `extra`) ; bon : indice ou (i) => vrai/faux.
   * points : positions à l'écran des objets 3D qu'on peut toucher à la place des boutons (pour le test).
   * quandBon(i) / quandFaux(i) : animations et explications (async). Résout avec le nombre d'erreurs.
   */
  function demander({ choix, bon, points = null, extra = [], quandBon, quandFaux }) {
    const juste = typeof bon === 'function' ? bon : (i) => i === bon;
    return new Promise((fini) => {
      let erreurs = 0;
      repondre = async (i) => {
        if (!e.ouvert || i < 0 || i >= choix.length) return;
        e.ouvert = false;
        exposer();
        if (juste(i)) {
          repondre = null;
          api.jouer('Hop_with_Arms_Raised', { boucle: false, puis: 'Idle_11' });
          hud.bandeau(erreurs ? 'Voilà !' : 'Bravo !', CHARTE.vert, 900);
          if (quandBon) await quandBon(i, erreurs);
          fini(erreurs);
        } else {
          erreurs++;
          api.jouer('Confused_Scratch', { boucle: false, puis: 'Talk_with_Hands_Open' });
          hud.bandeau('Presque !', CHARTE.orange, 900);
          if (quandFaux) await quandFaux(i, erreurs);
          api.jouer('Idle_11');
          e.ouvert = true;
          e.coup++;
          exposer();
        }
      };
      // taille du texte des boutons : le mot le plus long (ou la moitié du texte le plus long) tient sur la largeur
      const n = choix.length + extra.length;
      const largeur = (innerWidth - 28 - (n - 1) * (n > 3 ? 8 : 14)) / n - 10;
      const lettres = Math.max(...choix.map((c) => Math.max(c.texte.length / 2, ...nb(c.texte).split(' ').map((m) => m.length))));
      const px = Math.max(15, Math.min(n > 3 ? 22 : 34, Math.floor(largeur / (0.56 * lettres))));
      api.boutons([
        ...choix.map((c, i) => ({
          html: `<span style="font-size:${px}px;line-height:1.05">${nb(c.texte)}</span>`,
          classe: `texte ${c.classe || ''}`, action: () => repondre && repondre(i), touche: String(i + 1),
        })),
        ...extra,
      ]);
      e.bon = choix.findIndex((_, i) => juste(i));
      e.n = choix.length;
      e.points = points;
      e.ouvert = true;
      e.coup++;
      exposer();
    });
  }

  /** Toucher un objet 3D au lieu d'un bouton. */
  const choisir = (i) => { if (repondre) repondre(i); };

  /** Fin d'une manche : une réponse juste du premier coup rapporte une étoile au score. */
  function compter(erreurs) {
    if (erreurs === 0) hud.score(++e.juste);
    e.manche++;
    hud.temps(1 - e.manche / total);
    exposer();
  }

  function finir(phrase) {
    hud.question(null);
    hud.consigne('');
    api.boutons([]);
    const [trois, deux] = seuils;
    const etoiles = e.juste >= trois ? 3 : e.juste >= deux ? 2 : 1;
    api.jouer(etoiles > 1 ? 'Victory_Cheer' : 'Motivational_Cheer');
    const texte = phrase(e.juste);
    api.dire(parle(texte));
    api.terminer(etoiles, texte);
  }

  hud.temps(1);
  exposer();
  return { dire, intro, demander, choisir, compter, finir, exposer, etat: e };
}

/** Petit saut sur place (erreur : l'objet rebondit) ; `objet.userData.y` = hauteur de repos. */
export async function rebondir(api, objet, haut = 0.35) {
  const y = objet.userData.y ?? objet.position.y;
  await api.tween(objet.position, { y: y + haut }, 0.18, 'sortie');
  await api.tween(objet.position, { y }, 0.3, 'rebond');
}

/** Tremblement de gauche à droite (la phrase « boite »). */
export async function trembler(api, objets) {
  const x = objets.map((o) => o.position.x);
  for (const d of [0.08, -0.08, 0.06, -0.04, 0]) {
    await Promise.all(objets.map((o, i) => api.tween(o.position, { x: x[i] + d }, 0.07, 'lineaire')));
  }
}
