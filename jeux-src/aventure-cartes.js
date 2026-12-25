// Affinités calculées par Flutter à partir du jeu de cartes. Aucun tirage,
// aucun achat, aucune modification du duel ou de la collection officielle.
export const AFFINITES_CARTES = [
  { id: 'terre', nom: 'Terre', artefact: 'maison-citrouille', recompense: 'Maison citrouille', mot: 'Un jardin pour mes familles de la Terre.' },
  { id: 'feu', nom: 'Feu', artefact: 'dragon-bois', recompense: 'Dragon de bois', mot: 'Un gardien pour mes familles du Feu.' },
  { id: 'eau', nom: 'Eau', artefact: 'fontaine', recompense: 'Fontaine à l’étoile', mot: 'Une source pour mes familles de l’Eau.' },
  { id: 'vent', nom: 'Air', artefact: 'arc-ballons', recompense: 'Arc de ballons', mot: 'Un décor pour mes familles de l’Air.' },
  { id: 'air', nom: 'Éther', artefact: 'fusee-jeu', recompense: 'Fusée de jeu', mot: 'Un observatoire pour mes familles de l’Éther.' },
  { id: 'harmonie', nom: 'Amour', artefact: 'carrousel', recompense: 'Grand manège', mot: 'Un lieu de fête pour mes familles du Jardin.' },
];
const NIVEAUX = ['À éveiller', 'Éveil', 'Énergie', 'Super'];
export const rangCarte = (donnees, id) => Math.max(0, Math.min(3, Math.trunc(Number(donnees?.cartesAventure?.affinites?.[id]?.rang) || 0)));
export function palierCartes(donnees, id) {
  const a = donnees?.cartesAventure?.affinites?.[id] || {}, rang = rangCarte(donnees, id);
  return { rang, titre: NIVEAUX[rang], cartes: a.cartes || 0, familles: a.familles || 0, magies: a.magies || 0, total: a.total || 0,
    prochain: rang === 0 ? 'Gagne ta première carte Élément : joue au jeu d’une leçon.' : rang === 1 ? 'Réunis trois familles complètes.' : rang === 2 ? 'Réunis dix familles ou gagne une carte magique.' : 'Tu maîtrises cette affinité !' };
}
export function cadeauxIle(donnees) {
  const possedes = new Set(donnees?.artefacts || []);
  return AFFINITES_CARTES.map((a) => ({ ...a, gagne: rangCarte(donnees, a.id) >= 2, possede: possedes.has(a.artefact) }));
}
/** Ajout idempotent : pas de pièces/étoiles dépensées, aucune carte consommée. */
export function reclamerCadeauIle(donnees, id) {
  const c = cadeauxIle(donnees).find((a) => a.id === id);
  if (!c?.gagne || c.possede || !Array.isArray(donnees.artefacts)) return false;
  donnees.artefacts.push(c.artefact);
  return true;
}
export function imageCarte(c) {
  const chemin = String(c?.image || '');
  return /^assets\/cartes\/(?:(?:carte|vege)-\d+|ultra\/(?:eleve|magie)-[a-z0-9-]+|devoirs\/[a-z0-9-]+)\.webp$/.test(chemin) ? chemin.substring('assets'.length) : '';
}
/** Une vitrine stable par élément, affichant automatiquement la carte la plus avancée. */
export function cartesExposees(donnees) {
  const galerie = donnees?.cartesAventure?.galerie || [];
  return AFFINITES_CARTES.flatMap((a) => {
    const carte = galerie.find((c) => c.monde === a.id && imageCarte(c));
    return carte ? [{ ...a, carte }] : [];
  });
}
