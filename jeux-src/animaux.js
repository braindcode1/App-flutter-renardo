// Compagnons 3D des jeux : les 10 animaux officiels du propriétaire de l'application
// (assets/3d/animaux/<nom>.glb, produits par outils/animaux-3d.mjs) et ses 36 objets animés
// (assets/3d/objets-anim/<nom>.glb, produits par outils/objets-3d.mjs). Renardeau reste le personnage principal.
// Chaque animal ou objet a 10 animations intégrées : Repos (par défaut, en boucle) et Coucou, Saut, Danse, Bravo, Oups,
// Roulade, Gigote, ClinOeil, FouRire, toujours jouées UNE seule fois puis retour en douceur à Repos
// (pas de récompense qui tourne sans fin).
export const ANIMAUX = ['souris', 'poule', 'poussin', 'mouton', 'cochon', 'canard', 'tortue', 'loup', 'lion', 'vache'];
export const OBJETS_ANIMES = [
  'pain', 'banane', 'orange', 'citron', 'fraise', 'melon', 'chocolat',
  'lit', 'tasse', 'table', 'cle', 'sac-a-dos', 'cartable', 'ciseaux', 'lampe', 'regle', 'coffre',
  'nuage', 'fleur', 'arbre', 'feuille', 'plume', 'nid',
  'train', 'avion', 'fusee',
  'robot', 'poupee', 'tambour', 'panier', 'parapluie', 'montre',
  'chapeau', 'chaussure', 'pantalon', 'bonnet',
];
const FONDU = 0.3;
const SURPRISES = ['Coucou', 'Danse', 'ClinOeil', 'FouRire'];
/** Animations jouées en boucle (Repos pour tous ; Marche, Assis pour les élèves et salles de la carte de l'école). */
const EN_BOUCLE = new Set(['Repos', 'Marche', 'Assis']);

/**
 * Prépare le chargement des compagnons pour le moteur. `charger(url)` → gltf, `normaliser(objet, hauteur)` → groupe
 * posé sur y = 0. Renvoie `animal(nom, options)`, `objet(nom, options)` et `maj(dt)` (à appeler à chaque image, sur le
 * temps du jeu).
 */
export function creerCompagnons({ THREE, scene, charger, normaliser, touchable }) {
  const melangeurs = [];

  /**
   * Ajoute un compagnon (fichier /3d/<dossier>/<nom>.glb) à la scène. options : taille (hauteur en m), position
   * [x, y, z], tourne (rotation autour de y, en radians ; il regarde vers +z), toucher (true : l'enfant peut le
   * toucher pour revoir Coucou, Danse, ClinOeil ou FouRire).
   * Renvoie `null` si le modèle ne se charge pas : le jeu continue simplement sans compagnon.
   */
  async function compagnon(dossier, nom, { taille, position = [0, 0, 0], tourne = 0, toucher = false }) {
    let gltf;
    try {
      gltf = await charger(`/3d/${dossier}/${nom}.glb`);
    } catch (e) {
      console.warn(`compagnon ${dossier}/${nom} non chargé`, e);
      return null;
    }
    const groupe = normaliser(gltf.scene, taille);
    groupe.position.set(...position);
    groupe.rotation.y = tourne;
    scene.add(groupe);
    const mixer = new THREE.AnimationMixer(gltf.scene);
    const actions = Object.fromEntries(gltf.animations.map((c) => [c.name, mixer.clipAction(c)]));
    let courante = null;
    let surprise = 0;
    const ami = {
      nom, groupe,
      /** Noms des animations du modèle. */
      anims: Object.keys(actions),
      /** Joue une animation ; tout sauf Repos est joué une fois, puis le compagnon revient à Repos. */
      jouer(anim) {
        const a = actions[anim];
        if (!a) return;
        const boucle = EN_BOUCLE.has(anim);
        if (a === courante) { if (!boucle) a.reset(); return; }
        a.reset();
        a.setLoop(boucle ? THREE.LoopRepeat : THREE.LoopOnce, Infinity);
        a.clampWhenFinished = true;
        a.play();
        if (courante) courante.crossFadeTo(a, FONDU, false);
        courante = a;
      },
      /** Réaction à une réponse : Bravo après une réussite, Oups pour encourager à réessayer. */
      reagir(juste) { ami.jouer(juste ? 'Bravo' : 'Oups'); },
    };
    mixer.addEventListener('finished', (e) => { if (e.action === courante) ami.jouer('Repos'); });
    ami.jouer('Repos');
    if (toucher) touchable(groupe, () => ami.jouer(SURPRISES[surprise++ % SURPRISES.length]));
    melangeurs.push(mixer);
    return ami;
  }

  return {
    /** Animal compagnon (0,9 m de haut par défaut). */
    animal: (nom, options = {}) => compagnon('animaux', nom, { taille: 0.9, ...options }),
    /** Objet animé compagnon (0,7 m de haut par défaut), même comportement que les animaux. */
    objet: (nom, options = {}) => compagnon('objets-anim', nom, { taille: 0.7, ...options }),
    /** Modèle animé de la carte de l'école (assets/3d/carte/<nom>.glb : élèves, salles), même comportement. */
    modele: (nom, options = {}) => compagnon('carte', nom, { taille: 1.1, ...options }),
    maj: (dt) => { for (const m of melangeurs) m.update(dt); },
  };
}
