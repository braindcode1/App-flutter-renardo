// Conduire en penchant le téléphone, comme un volant. Ici, seulement le calcul (essayé par aventure-reglages.test.mjs).
const RAD = Math.PI / 180;

/** De combien le bord droit de l'écran est levé, de -1 à 1. Marche debout, à plat ou de côté. `beta`, `gamma` : deviceorientation ; `ecran` : screen.orientation.angle. */
export function leve(beta, gamma, ecran = 0) {
  const x = -Math.cos(beta * RAD) * Math.sin(gamma * RAD), y = Math.sin(beta * RAD); // le haut du monde, vu du téléphone
  return x * Math.cos(ecran * RAD) - y * Math.sin(ecran * RAD);
}
/** Le braquage, de -1 (à gauche) à 1 (à droite). `droit` : la position tenue en montant dans le kart. `sens` : 0 (doux) à 1 (vif). */
export function braquage(l, droit = 0, sens = 0.5) {
  const angle = (Math.asin(Math.max(-1, Math.min(1, droit))) - Math.asin(Math.max(-1, Math.min(1, l)))) / RAD, plein = 42 - 24 * sens, mort = 2.5, a = Math.abs(angle);
  return a <= mort ? 0 : Math.sign(angle) * Math.min(1, ((a - mort) / (plein - mort)) ** 1.2);
}
