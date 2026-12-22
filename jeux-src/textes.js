// Textes écrits dans un canvas (police de l'application) : panneaux, étiquettes, secours des images.
export const POLICE = 'Baloo2, system-ui, sans-serif';

/**
 * Dessine des lignes centrées dans un contexte 2D de L × H pixels, sur un fond arrondi en option.
 * `taille` : hauteur du texte par rapport à une ligne ; `plafond` : hauteur maximale par rapport au canvas.
 */
export function dessiner(x, L, H, lignes, { fond = null, couleur = '#23324A', taille = 0.76, plafond = 1 } = {}) {
  x.clearRect(0, 0, L, H);
  if (fond) {
    const r = Math.min(H, L) * 0.22;
    x.fillStyle = fond;
    x.beginPath();
    x.moveTo(r, 0); x.arcTo(L, 0, L, H, r); x.arcTo(L, H, 0, H, r); x.arcTo(0, H, 0, 0, r); x.arcTo(0, 0, L, 0, r);
    x.fill();
  }
  x.fillStyle = couleur;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  const hl = H / lignes.length;
  lignes.forEach((s, i) => {
    let px = Math.min(hl * taille, H * plafond);
    x.font = `800 ${px}px ${POLICE}`;
    const w = x.measureText(s).width;
    if (w > L * 0.9) { px *= (L * 0.9) / w; x.font = `800 ${px}px ${POLICE}`; }
    x.fillText(s, L / 2, hl * (i + 0.5) + px * 0.06);
  });
}

/** Panneau de texte de l × h mètres ; `panneau.userData.ecrire(lignes)` le réécrit. Options : celles de `dessiner`. */
export function etiquette(THREE, lignes, l, h, options = {}) {
  const L = Math.min(1024, Math.round(l * 220)), H = Math.max(8, Math.round((L * h) / l));
  const c = document.createElement('canvas');
  c.width = L; c.height = H;
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  const ecrire = (ls) => { dessiner(c.getContext('2d'), L, H, [].concat(ls), options); t.needsUpdate = true; };
  ecrire(lignes);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(l, h), new THREE.MeshBasicMaterial({ map: t, transparent: true }));
  m.userData.ecrire = ecrire;
  return m;
}
