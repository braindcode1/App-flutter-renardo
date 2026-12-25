// Les comédiens de la série : un personnage = son 3D, son surnom et son entrée dans le générique. Pour un nouvel épisode, on ajoute seulement les nouveaux venus.
import { decor, eleve, prof, carte, chose } from './commun.mjs'
const forme = (n, h, o = {}) => p => ({ ...chose(n, h, p), borne: 60, dodo: 2.4, tetu: false, ...o })
/** nom : { surnom, fait(place), geste, decor, ton, corps rigide ? (saute au lieu de danser) } */
export const COMEDIENS = {
  Lina: { surnom: 'Celle qui pose les questions', id: 'lina', fait: p => eleve('lina', p, { humeur: 'joie' }), geste: 'Hourra', decor: ['foret-printemps', .61] },
  'Noé': { surnom: 'Celui qui a toujours faim', id: 'noe', fait: p => eleve('noe', p, { humeur: 'joie' }), geste: 'SuperHeros', decor: ['potager', .6] },
  Riko: { surnom: 'Le professeur le plus rapide', id: 'riko', fait: p => prof('riko', p), geste: 'Hourra', decor: ['ecole-foret', .6] },
  Flore: { surnom: 'La professeure de géographie', id: 'flore', fait: p => prof('faon', p), geste: 'Saluer', decor: ['jardin-fleurs', .6] },
  'Papi Hulot': { surnom: 'La vieille chouette', id: 'hulot', fait: p => carte('hulotte', .95, p), geste: 'Danse_Twist', decor: ['foret-automne', .6] },
  Fraisie: { surnom: 'La fraise du chemin', id: 'fraisie', fait: p => carte('fraisie', .95, p), geste: 'Danse_Bras_En_Lair', decor: ['jardin-fleurs', .6] },
  'Grand Brumeux': { surnom: 'Le voleur de noms', id: 'brumeux', fait: forme('grand-brumeux', 1.5), decor: ['foret-nuit', .63], ton: 'nuit', saute: .12, fx: 'brume' },
  Caillou: { surnom: 'Le rocher qui fête ses deux mille ans', id: 'caillou', fait: forme('vilain-caillou', .75), decor: ['riviere', .56], saute: .35, chapeau: true },
  Tournesol: { surnom: 'Celui qui dit bonjour à tout le monde', id: 'fleur', fait: p => carte('soleillade', 1, p, { humeur: 'joie' }), geste: 'Coucou_Deux_Mains', decor: ['jardin-fleurs', .6] },
  'Le Boudeur': { surnom: 'Il boude, mais il écoute', id: 'boudeur', fait: forme('vilain-chataigne', .75), decor: ['terrier', .6], saute: .2 },
  'Solène': { surnom: 'La princesse du château des Brumes', id: 'solene', decor: ['chateau-brumes', .6], ton: 'nuit', voix: true, fait: p => chose('lanterne', .8, p) },
}
export const decorDe = c => ({ decor: decor(c.decor[0], c.decor[1]), ton: c.ton })
