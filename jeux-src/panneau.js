// Outils des jeux à panneau : un dessin (SVG) et de gros boutons, sur la petite scène de musique.js.
import { creerMusique } from './musique.js';

export const TEINTES = ['#2864B7', '#2E8B57', '#7754BC', '#D2600F', '#0E7490', '#C0392B'];
/** Un dessin dans une carte crème ; `vue` : la viewBox. */
export const dessin = (vue, corps) => `<div class="carte" style="flex:1;padding:4px"><svg viewBox="${vue}" style="width:100%;height:100%;display:block" font-family="inherit" text-anchor="middle">${corps}</svg></div>`;
/** Une rangée (ou une grille) de boutons : [[clé, texte, couleur], …]. */
export const boutons = (liste, { colonnes = liste.length, hauteur = 70, taille = 21 } = {}) => {
  const lignes = Math.ceil(liste.length / colonnes);
  const cases = liste.map(([k, texte, couleur], i) => `<button class="mb" style="--c:${couleur || TEINTES[i % TEINTES.length]};font-size:${taille}px" data-k="${k}">${texte}</button>`);
  return `<div style="flex:none;height:${lignes * hauteur + (lignes - 1) * 8}px;display:grid;grid-template-columns:repeat(${colonnes},1fr);grid-auto-rows:1fr;gap:8px">${cases.join('')}</div>`;
};

export async function creerPanneau(api, options = {}) {
  const m = await creerMusique(api, { haut: 55, ...options });
  const { hud } = api;
  let points = 0, faits = 0;
  return Object.assign(m, {
    /** Compte une manche : `juste` si elle est réussie du premier coup. */
    manche(juste, total) {
      faits++;
      if (juste) hud.score(++points);
      hud.temps(Math.min(1, faits / total));
    },
    points: () => points,
    etoiles: (total) => { if (points >= total * 0.8) return 3; return points >= total * 0.5 ? 2 : 1; },
    /** Attend la bonne réponse. `erreur(k)` : l'explication. Renvoie true si elle est donnée du premier coup. */
    async reponse(bon, erreur) {
      let premier = true;
      for (;;) {
        const k = await m.clic(null, bon);
        if (k === bon) break;
        premier = false;
        if (m.bouton(k)) m.bouton(k).disabled = true;
        m.verdict(false, erreur(k));
      }
      m.bouton(bon)?.classList.add('juste');
      return premier;
    },
  });
}
