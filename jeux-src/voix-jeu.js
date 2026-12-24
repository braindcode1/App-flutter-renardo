// La voix des jeux du monde : chaque phrase fixe écrite à l'écran est aussi envoyée à la voix (`api.dire`).
// L'application la dit si elle est enregistrée (assets/voix) ; sinon elle reste écrite, en silence.
/** `question(texte)` et `verdict(juste, texte, dit)` : écrire et dire. `dit` : la phrase fixe à dire, si l'écran en montre une plus longue. */
export function avecVoix(api, m) {
  const ecrire = m.verdict;
  m.verdict = (juste, texte, dit = texte) => { ecrire(juste, texte); if (dit) api.dire(dit); };
  return { question(texte, dit = texte) { api.hud.question(texte); if (dit) api.dire(dit); } };
}
