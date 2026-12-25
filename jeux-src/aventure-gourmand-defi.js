// Le parcours culinaire lit les récompenses déjà enregistrées par Flutter.
// Ni pièce ni étoile supplémentaire : ouvrir une activité ne la valide pas.
export function defiGourmand(G) {
  if (!G) return { titre: 'Bienvenue à table', detail: 'Le marché se prépare…', etapes: [], faites: 0 };
  const recette = (G.recettes || []).find(r => r.id === G.defi?.recette) || (G.recettes || [])[0];
  const jeu = (G.minijeux || []).find(j => j.id === G.defi?.jeu) || (G.minijeux || [])[0];
  const etapes = [
    ...(recette ? [{ ou: 'recette', id: recette.id, nom: recette.nom, texte: 'Gagne une carte-recette', fait: ['argent', 'or'].includes(recette.metal) }] : []),
    ...(jeu ? [{ ou: 'minijeu', id: jeu.id, nom: jeu.nom, texte: 'Gagne une étoile au jeu', fait: Number(jeu.etoiles) > 0 }] : []),
  ];
  const faites = etapes.filter(e => e.fait).length, suite = etapes.find(e => !e.fait);
  return { titre: suite ? suite.texte : etapes.length ? 'Parcours gourmand réussi !' : 'Explore le Pays Gourmand',
    detail: suite ? suite.nom : etapes.length ? 'Bravo, retrouve tes activités préférées !' : 'Choisis une activité',
    etapes, faites, suite };
}
