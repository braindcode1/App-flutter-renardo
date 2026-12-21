// Outils partagés par le moteur des jeux (moteur.js) et la scène de Renardeau (scene-renardeau.js).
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

/** Met un modèle à la hauteur voulue, posé sur le sol (y = 0) et centré, dans un groupe neuf. */
export function normaliser(objet, hauteur) {
  const t = new THREE.Box3().setFromObject(objet).getSize(new THREE.Vector3());
  objet.scale.multiplyScalar(hauteur / Math.max(t.y, 0.001));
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
