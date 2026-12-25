// Point de reprise du Grand Monde (36 km de routes). On ne sauvegarde que sur le sol réel d'une route :
// ni en vol, ni sur une passerelle temporaire, ni pendant une course ou un film. Pas de nouvelle donnée personnelle.
export function positionGrand(plan, joueur, monde = 'grand') {
  if (!plan?.grand || monde !== 'grand' || !joueur || joueur.saut || joueur.vehicule || (joueur.air || 0) > 0.1) return null;
  const { x, z, cap } = joueur;
  if (![x, z, cap].every(Number.isFinite) || Math.abs(x) > 2200 || Math.abs(z) > 2200) return null;
  if (plan.hauteur(x, z) <= plan.mer + 0.75 || plan.proche(x, z).d >= 2.8) return null;
  return { monde, x: Math.round(x * 10) / 10, z: Math.round(z * 10) / 10, cap: Math.atan2(Math.sin(cap), Math.cos(cap)) };
}

export function repriseGrand(plan, position, monde = 'grand') {
  if (position?.monde !== monde) return null;
  return positionGrand(plan, position, monde);
}
