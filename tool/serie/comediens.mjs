// Les comédiens de la série : un personnage = son 3D, son surnom et son entrée dans le générique. Pour un nouvel épisode, on ajoute seulement les nouveaux venus.
import { decor, eleve, prof, carte, chose, objet, bete } from './commun.mjs'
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
  Bruno: { surnom: 'Le professeur qui finit les restes', id: 'bruno', fait: p => prof('ours', p), geste: 'Fort', decor: ['village-champignons', .6] },
  Pixel: { surnom: 'Le chat qui sait d\'où il vient', id: 'pixel', fait: p => prof('chat', p), geste: 'Saluer', decor: ['bibliotheque', .6] },
  Filoche: { surnom: 'L\'araignée qui a huit pattes, et c\'est très bien', id: 'filoche', fait: p => objet('bete5', p, { bete: 'araignee', h: .7, borne: 50, humeur: 'joie' }), decor: ['jardin-fleurs', .6], saute: .14 },
  'Juge Fourmi': { surnom: 'Il compte vite, il réfléchit après', id: 'juge', fait: p => objet('bete5', p, { bete: 'fourmi', h: .75, juge: true, borne: 50 }), decor: ['village-champignons', .6], saute: .16 },
  'La Brume': { surnom: 'Le petit nuage qui fait des bêtises', id: 'nuage', fait: forme('vilain-nuage', .7), decor: ['marche', .56], saute: .2 },
  Pause: { surnom: 'L\'escargot qui n\'arrive jamais en retard, juste après', id: 'pause', fait: p => objet('escargot7', p, { h: .95, cadre: .7, borne: 95, ry: 25, tetu: false, dodo: 1.2 }), geste: 'Coucou', decor: ['foret-printemps', .61] },
  Vitesso: { surnom: 'Le lièvre qui n\'aime pas l\'eau', id: 'vitesso', fait: p => carte('vitesso', .95, p), geste: 'Saut_De_Joie', decor: ['foret-printemps', .61] },
  Colvert: { surnom: 'Il marche, il nage, il vole, il s\'en vante', id: 'colvert', fait: p => carte('savoirnager', .95, p), geste: 'Fier', decor: ['montagne', .6] },
  Chevalier: { surnom: 'L\'armure qui rêvait de dire coucou', id: 'chevalier', fait: p => objet('chevalier11', p, { etape: 2, geste: 'coucou', h: 1.35, borne: 40, tetu: false }), decor: ['musee', .56], saute: .15 },
  Dragon: { surnom: 'L\'allumeur d\'étoiles', id: 'dragon', fait: forme('dragon-bois', 1.05, { dodo: 1.4 }), decor: ['montagne', .53], saute: .12 },
  Croco: { surnom: 'Le crocodile le plus élégant de la neige', id: 'croco', fait: p => objet('croco10', p, { h: 1.05, borne: 50, humeur: 'doudoune' }), decor: ['foret-hiver', .6], saute: .12 },
  Harfang: { surnom: 'Dans la neige, personne ne le voit', id: 'harfang', fait: p => bete('harfang-des-neiges', .9, p, { humeur: 'joie' }), geste: 'Coucou_Deux_Mains', decor: ['foret-hiver', .6] },
  Citronella: { surnom: 'La scientifique qui pétille', id: 'citronella', fait: p => prof('citron', p), geste: 'Idee', decor: ['laboratoire', .6] },
  Bourdon: { surnom: 'Le numéro un, un facteur très poilu', id: 'bourdon', fait: p => objet('bourdon18', p, { h: .8, n: 1, borne: 40, dodo: 3, tetu: false }), decor: ['jardin-fleurs', .6], saute: .3 },
  Cannelle: { surnom: 'La professeure qui défend les bourdons', id: 'cannelle', fait: p => prof('ecureuil', p), geste: 'Saluer', decor: ['potager', .6] },
  'Roi Caillasse': { surnom: 'Le roi qui range les prairies', id: 'roi-caillasse', fait: forme('vilain-caillou', 1), decor: ['foret-printemps', .6], saute: .2 },
  Virgule: { surnom: 'Quarante ans de rangement, une fenêtre ouverte', id: 'virgule', fait: p => carte('bedeo', .95, p), geste: 'Coucou', decor: ['bibliotheque', .6] },
  'Zéphirine': { surnom: 'Ni chauve, ni souris, mais vexée', id: 'zeph', fait: p => carte('quiceca', .95, p), geste: 'Fier', decor: ['foret-automne', .6] },
  Perle: { surnom: 'Une goutte, trois habits', id: 'perle', fait: p => objet('perle_s05', p, { h: .75, humeur: 'joie', borne: 50, tetu: false }), decor: ['riviere', .56], saute: .2 },
  'Dame Tempête': { surnom: 'Elle mélange tout, même ses chagrins', id: 'tempete', fait: p => objet('tempete_s05', p, { borne: 50, tetu: false }), decor: ['mer', .62], saute: .1 },
  Bouteille: { surnom: 'Elle est pleine depuis toujours', id: 'bouteille', fait: p => objet('bouteille_s05', p, { h: 1, etat: 'air', humeur: 'joie', borne: 50, tetu: false }), decor: ['laboratoire', .57], saute: .12 },
  'Solène': { surnom: 'La princesse du château des Brumes', id: 'solene', decor: ['chateau-brumes', .6], ton: 'nuit', voix: true, fait: p => chose('lanterne', .8, p) },
}
export const decorDe = c => ({ decor: decor(c.decor[0], c.decor[1]), ton: c.ton })
