// Outils partagés par le moteur des jeux (moteur.js), la scène de Renardeau (scene-renardeau.js) et le circuit des
// jeux (scene-circuit.js).
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

/** Message vers l'application Flutter (canal « Renardeau ») ; gardé aussi dans window.__messages pour les tests. */
export const envoyer = (type, data = {}) => {
  const msg = JSON.stringify({ type, ...data });
  if (window.Renardeau) window.Renardeau.postMessage(msg);
  (window.__messages ||= []).push(msg);
};

const chargeur = new GLTFLoader();
/** Charge un modèle .glb servi par l'application (aucune requête hors du téléphone). */
export const charger = (url) => new Promise((ok, ko) => chargeur.load(url, ok, undefined, ko));

/**
 * Met un modèle à la hauteur voulue, posé sur le sol (y = 0) et centré, dans un groupe neuf. `emprise` vrai : `hauteur`
 * est alors la plus grande largeur au sol (cases de piste, îles, stands).
 */
export function normaliser(objet, hauteur, emprise = false) {
  const t = new THREE.Box3().setFromObject(objet).getSize(new THREE.Vector3());
  objet.scale.multiplyScalar(hauteur / Math.max(emprise ? Math.max(t.x, t.z) : t.y, 0.001));
  const b = new THREE.Box3().setFromObject(objet);
  const c = b.getCenter(new THREE.Vector3());
  objet.position.x -= c.x;
  objet.position.z -= c.z;
  objet.position.y -= b.min.y;
  const groupe = new THREE.Group();
  groupe.add(objet);
  objet.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.frustumCulled = false; } });
  return groupe;
}

/**
 * Animations intégrées d'un modèle : `repos` en boucle, toutes les autres une fois puis retour en fondu à `repos`.
 * Renvoie { mixer, actions, jouer(nom, boucle?) } ; un nom inconnu est ignoré.
 */
export function animateur(racine, clips, repos = 'Repos', fondu = 0.3) {
  const mixer = new THREE.AnimationMixer(racine);
  const actions = Object.fromEntries(clips.map((c) => [c.name, mixer.clipAction(c)]));
  let courante = null;
  const jouer = (nom, boucle = nom === repos) => {
    const a = actions[nom];
    if (!a) return false;
    if (a === courante) { if (!boucle) a.reset(); return true; }
    a.reset();
    a.setLoop(boucle ? THREE.LoopRepeat : THREE.LoopOnce, Infinity);
    a.clampWhenFinished = true;
    a.play();
    if (courante) courante.crossFadeTo(a, fondu, false);
    courante = a;
    return true;
  };
  mixer.addEventListener('finished', (e) => { if (e.action === courante) jouer(repos); });
  jouer(repos);
  return { mixer, actions, jouer };
}
