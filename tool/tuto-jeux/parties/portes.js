// Les portes du vrai et du faux : la bonne porte à chaque phrase.
const { questions } = require('../../../jeux-src/config-test.json');

module.exports = async function portes(page) {
  for (let n = 0; n < questions.length; n++) {
    await page.waitForFunction((k) => window.__portes && window.__portes.n === k && window.__portes.z > -34, n);
    const vrai = await page.evaluate(() => window.__portes.vrai);
    await page.locator('#bas button').nth(vrai ? 0 : 1).click();
  }
};
