// Pièces communes aux jeux à portes « vrai / faux » (jeu « portes » et atelier).

/** Deux boutons Vrai (couloir 0) et Faux (couloir 2) ; `choisir(couloir)` reçoit le couloir. */
export function boutonsVraiFaux(api, choisir) {
  api.boutons([
    { html: '<b>Vrai</b>', classe: 'texte vert', action: () => choisir(0), touche: 'ArrowLeft' },
    { html: '<b>Faux</b>', classe: 'texte rouge', action: () => choisir(2), touche: 'ArrowRight' },
  ]);
}

function porte(api, x, z, couleur, mot) {
  const { THREE, scene } = api;
  const g = new THREE.Group();
  const mat = new THREE.MeshLambertMaterial({ color: couleur });
  for (const dx of [-0.6, 0.6]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.9, 0.18), mat);
    p.position.set(dx, 1.45, 0);
    p.castShadow = true;
    g.add(p);
  }
  const toile = document.createElement('canvas');
  toile.width = 256; toile.height = 112;
  const c = toile.getContext('2d');
  c.fillStyle = couleur; c.fillRect(0, 0, 256, 112);
  c.fillStyle = '#fff'; c.font = '800 72px Baloo2, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(mot, 128, 60);
  const haut = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.62, 0.2), [mat, mat, mat, mat, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(toile) }), mat]);
  haut.position.y = 3.1;
  g.add(haut);
  g.position.set(x, 0, z);
  scene.add(g);
  return g;
}

/** Les deux portes, posées à la profondeur `z`. */
export function portesVraiFaux(api, z = 0) {
  return {
    vrai: porte(api, api.COULOIRS[0], z, '#2E8B57', 'VRAI'),
    faux: porte(api, api.COULOIRS[2], z, '#C0392B', 'FAUX'),
  };
}

/**
 * Le renard passe la porte : compare le couloir choisi à la réponse attendue,
 * montre le verdict et renvoie true si c'est juste. Couloir du milieu = pas de choix = faux.
 */
export function passerPorte(api, couloir, attendu, surJuste) {
  const { hud, renard } = api;
  const rep = couloir === 0 ? true : couloir === 2 ? false : null;
  const ok = rep === attendu;
  if (ok) {
    surJuste();
    api.etinceler(renard.groupe.position.clone().setY(1.4));
    hud.bandeau('Bravo !', '#2E8B57');
    api.jouer('Hop_with_Arms_Raised');
  } else {
    hud.bandeau(`La bonne réponse : ${attendu ? 'vrai' : 'faux'}`, '#C0392B', 1700);
    api.jouer('Confused_Scratch');
  }
  return ok;
}
