// Les petits vilains de brume : ils se promènent, boudent, et courent après Renardeau. On saute dessus, et ils retrouvent
// le sourire. Aucun dessin ici : seulement leurs déplacements et ce qui se passe quand on les touche. Testé par aventure-course.test.mjs.
export const VILAINS = {
  nuage: { nom: 'Le Boudeur', haut: 1.15, r: 0.62, v: 1.5, pieces: 3 },
  caillou: { nom: 'Le Caillou grognon', haut: 1.2, r: 0.7, v: 1, pieces: 4 },
  chataigne: { nom: 'La Piquante', haut: 1.1, r: 0.65, v: 1.3, pieces: 5, pique: true },
  roi: { nom: 'Le Grand Brumeux', haut: 3.4, r: 1.7, v: 1.7, pieces: 40, vies: 3 },
};
/** Le chef des vilains de chaque monde, puis le Grand Brumeux au jardin de l'Harmonie. `charge` : secondes entre deux élans. */
export const CHEFS = {
  terre: { nom: 'Le Roi Caillasse', modele: 'vilain-caillou', haut: 3.3, r: 1.6, v: 1.5, vies: 3, pieces: 40, charge: 6 },
  feu: { nom: 'Grogne-Braise', modele: 'grand-brumeux', teinte: '#ff6a2a', haut: 3.4, r: 1.7, v: 1.7, vies: 3, pieces: 45, charge: 5 },
  eau: { nom: 'Dame Tempête', modele: 'grand-brumeux', teinte: '#39a8ee', haut: 3.4, r: 1.7, v: 1.7, vies: 4, pieces: 50, charge: 4.6 },
  vent: { nom: 'Le Baron Bourrasque', modele: 'vilain-nuage', teinte: '#e8c46a', haut: 3.4, r: 1.6, v: 2, vies: 4, pieces: 55, charge: 4 },
  air: { nom: 'Le Comte Éclipse', modele: 'grand-brumeux', teinte: '#5b57e0', haut: 3.6, r: 1.8, v: 1.9, vies: 4, pieces: 60, charge: 4 },
  harmonie: { nom: 'Le Grand Brumeux', modele: 'grand-brumeux', haut: 5, r: 2.4, v: 2.1, vies: 5, pieces: 150, charge: 3.4 },
};
export const PAR_MONDE = { terre: ['caillou', 'chataigne', 'nuage'], feu: ['caillou', 'nuage', 'caillou'], eau: ['nuage', 'caillou', 'chataigne'], vent: ['chataigne', 'nuage', 'nuage'], air: ['nuage', 'nuage', 'chataigne'], ile: ['nuage'] };

/** `de` et `vers` : sa promenade. `maj(dt, j)` ; j = { x, z, air (hauteur du saut), vy, invincible, kart, vitesse }. */
export function creerVilain(type, de, vers, chef = null) {
  const T = chef ? { ...VILAINS.roi, ...chef } : VILAINS[type], l = Math.hypot(vers[0] - de[0], vers[1] - de[1]) || 1;
  const v = { type, x: de[0], z: de[1], cap: 0, vies: T.vies || 1, parti: 0, calme: 0, avance: 0, sens: 1, elan: 0, attente: T.charge || 0 };
  /** Il s'en va, content ; il reviendra dans un moment (le Grand Brumeux, non). */
  v.vaincre = () => { v.vies--; if (v.vies > 0) { v.calme = 1.6; return 'touche'; } v.parti = type === 'roi' ? Infinity : 50; return 'vaincu'; };
  v.maj = (dt, j) => {
    if (v.parti > 0) { v.parti -= dt; if (v.parti <= 0) { v.vies = T.vies || 1; [v.x, v.z] = de; v.avance = 0; } return null; }
    const dx = j.x - v.x, dz = j.z - v.z, d = Math.hypot(dx, dz) || 0.001;
    if (v.calme > 0) { v.calme -= dt; return null; }
    let bx, bz; const loin = Math.hypot(v.x - de[0], v.z - de[1]) > l + 6;
    if (d < (type === 'roi' ? 13 : 6.5) && !j.kart && !loin && !j.invincible) { bx = dx / d; bz = dz / d; } else {
      v.avance += v.sens * T.v * 0.7 * dt; if (v.avance > l) v.sens = -1; if (v.avance < 0) v.sens = 1;
      const cx = de[0] + (vers[0] - de[0]) * v.avance / l - v.x, cz = de[1] + (vers[1] - de[1]) * v.avance / l - v.z, c = Math.hypot(cx, cz); if (c > 0.05) { bx = cx / c; bz = cz / c; }
    }
    // un chef prend son élan : il fonce tout droit un court instant, puis il souffle
    if (T.charge && d < 13 && !j.kart) { v.attente -= dt; if (v.attente < 0) { v.attente = T.charge; v.elan = 0.75; } } v.elan = Math.max(0, v.elan - dt); const vite = T.v * (v.elan > 0 ? 3.2 : 1);
    if (bx !== undefined) { v.x += bx * vite * dt; v.z += bz * vite * dt; const but = Math.atan2(bx, bz); v.cap += Math.atan2(Math.sin(but - v.cap), Math.cos(but - v.cap)) * Math.min(1, dt * 6); }
    if (d > T.r + (j.kart ? 1.3 : 0.45)) return null;
    if (j.invincible || (j.kart && j.vitesse > 4)) return v.vaincre();
    if (j.kart) return null;
    if (j.air > Math.min(0.75, T.haut * 0.45) && j.vy < 0) { if (T.pique) { v.calme = 1.2; return 'pique'; } return v.vaincre(); }
    if (j.air > Math.min(1.2, T.haut * 0.8)) return null;
    v.calme = 1.8; return 'choc';
  };
  return v;
}
