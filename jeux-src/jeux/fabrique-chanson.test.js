// CHOIX=histoire,espace,pluie,machine,dodo : les choix de la partie (une chanson sans rien préciser).
const choix = (process.env.CHOIX || 'chanson').split(',');
const quoi = choix[0];
const jouer = require('../test-musique.js')('fabrique-chanson', quoi === 'chanson' ? { rates: [5] } : { photos: [] });
module.exports = async (page) => {
  await page.evaluate((c) => { window.__choix = c; }, choix);
  let fini = false;
  const photos = (async () => {
    for (let i = 0; !fini && i < 40; i++) {
      await page.screenshot({ path: require('path').join(__dirname, '..', 'captures-test', `fabrique-${choix.join('_')}-${String(i).padStart(2, '0')}.png`) });
      await page.waitForTimeout(700);
    }
  })();
  await jouer(page);
  fini = true;
  await photos;
};
