// CHANSON=meunier-tu-dors : la chanson à jouer (la première sans rien préciser).
const jouer = require('../test-musique.js')('karaoke', { rates: [] });
module.exports = async (page) => {
  if (process.env.CHANSON) await page.evaluate((c) => { window.__chanson = c; }, process.env.CHANSON);
  await jouer(page);
};
