// Compagnons 3D des jeux : les 10 animaux officiels du propriétaire de l'application
// (assets/3d/animaux/<nom>.glb, produits par outils/animaux-3d.mjs). Renardeau reste le personnage principal.
// Chaque animal a 10 animations intégrées : Repos (par défaut, en boucle) et Coucou, Saut, Danse, Bravo, Oups,
// Roulade, Gigote, ClinOeil, FouRire, toujours jouées UNE seule fois puis retour en douceur à Repos
// (pas de récompense qui tourne sans fin).
export const ANIMAUX = ['souris', 'poule', 'poussin', 'mouton', 'cochon', 'canard', 'tortue', 'loup', 'lion', 'vache'];
const FONDU = 0.3;
const SURPRISES = ['Coucou', 'Danse', 'ClinOeil', 'FouRire'];

/**
 * Prépare le chargement des animaux pour le moteur. `charger(url)` → gltf, `normaliser(objet, hauteur)` → groupe posé
 * sur y = 0. Renvoie `animal(nom, options)` et `maj(dt)` (à appeler à chaque image, sur le temps du jeu).
 */
export function creerAnimaux({ THREE, scene, charger, normaliser, touchable }) {
  const melangeurs = [];

  /**
   * Ajoute un animal à la scène. options : taille (hauteur en m, 0,9 par défaut), position [x, y, z],
   * tourne (rotation autour de y, en radians ; l'animal regarde vers +z), toucher (true : l'enfant peut le toucher
   * pour revoir Coucou, Danse, ClinOeil ou FouRire).
   * Renvoie `null` si le modèle ne se charge pas : le jeu continue simplement sans compagnon.
   */
  async function animal(nom, { taille = 0.9, position = [0, 0, 0], tourne = 0, toucher = false } = {}) {
    let gltf;
    try {
      gltf = await charger(`/3d/animaux/${nom}.glb`);
    } catch (e) {
      console.warn(`animal ${nom} non chargé`, e);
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
      /** Joue une animation ; tout sauf Repos est joué une fois, puis l'animal revient à Repos. */
      jouer(anim) {
        const a = actions[anim];
        if (!a) return;
        if (a === courante) { if (anim !== 'Repos') a.reset(); return; }
        a.reset();
        a.setLoop(anim === 'Repos' ? THREE.LoopRepeat : THREE.LoopOnce, Infinity);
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

  return { animal, maj: (dt) => { for (const m of melangeurs) m.update(dt); } };
}
