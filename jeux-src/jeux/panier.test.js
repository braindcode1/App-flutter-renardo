// Une partie complète jouée au clavier : on va sous ce qui se mange, on s'écarte de ce qui ne se mange pas.
// PANIER_JOUEUR=maladroit : on attrape tout (pour vérifier les cœurs perdus et l'explication).
module.exports = async (page) => {
  await page.evaluate((maladroit) => {
    const appuie = (key) => dispatchEvent(new KeyboardEvent('keydown', { key }));
    setInterval(() => {
      const jeu = window.__panier;
      if (!jeu) return;
      const aVenir = jeu.tombent.filter((o) => !o.passe).sort((a, b) => a.arrivee - b.arrivee);
      if (!aVenir.length) return;
      const ici = jeu.colonne();
      const premier = aVenir[0];
      let but = ici;
      if (premier.bon || maladroit) but = premier.colonne;
      else if (premier.colonne === ici) {
        const bon = aVenir.find((o) => o.bon && o.colonne !== ici);
        but = bon ? bon.colonne : ici === 1 ? 0 : 1;
      }
      if (but < ici) appuie('ArrowLeft');
      if (but > ici) appuie('ArrowRight');
    }, 30);
  }, process.env.PANIER_JOUEUR === 'maladroit');
  await page.waitForTimeout(7600);
};
