// Les vitrines de cartes sur l'île utilisent le panneau 3D et les illustrations
// officielles déjà embarqués. Aucun nouveau modèle/image téléchargé.
import * as THREE from 'three';
import { cartesExposees, imageCarte } from './aventure-cartes.js';

export async function poserVitrine(S, plan, p, id) {
  const a = cartesExposees(S.donnees).find((x) => x.id === id);
  if (!a) return;
  const t = await new THREE.TextureLoader().loadAsync(imageCarte(a.carte)).catch(() => null);
  if (S.monde.plan !== plan) { t?.dispose(); return; }
  if (t) t.colorSpace = THREE.SRGBColorSpace;
  const g = S.panneau(t);
  // Les cartes portrait ne sont pas étirées pour remplir un panneau paysage.
  if (t?.image?.width && t.image.height) {
    const ratio = (t.image.width / t.image.height) / (2.7 / 2.35);
    const face = g.children.at(-1);
    if (face) { if (ratio < 1) face.scale.x = ratio; else face.scale.y = 1 / ratio; }
  }
  S.poser(g, p.x, p.z, p.cap);
  S.mur(p.x, p.z, 1.6);
  S.objet(p.x + Math.sin(p.cap) * 1.6, p.z + Math.cos(p.cap) * 1.6, 3,
    ['Admirer', 'Vitrine ' + a.nom], () => S.menus.cartesAventure(id), { icone: 'livre', type: 'carte' });
}
