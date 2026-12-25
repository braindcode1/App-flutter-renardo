// jeux/labyrinthe-minotaure.test.js
// Une partie complète : six labyrinthes. On suit le bon chemin ; au 2e labyrinthe, on essaie une fois de quitter
// le fil en sortant (explication), et au 3e on se trompe de héros (explication).
const path = require('path');
module.exports = async (page) => {
  const lire = () => page.evaluate(() => window['__labyrinthe-minotaure']);
  const pret = () => page.waitForFunction(() => {
    const e = window['__labyrinthe-minotaure'];
    return e && (e.fini || (!e.bouge && ['entree', 'sortie', 'question'].includes(e.phase)));
  }, null, { timeout: 90000 });
  const suite = (tic) => page.waitForFunction((t) => {
    const e = window['__labyrinthe-minotaure'];
    return e.fini || e.tic !== t;
  }, tic, { timeout: 10000 });
  let erreurFil = false, quizRate = false, capture = false,indice=false;
  for (let i = 0; i < 400; i++) {
    await pret();
    const d = await lire();
    if (d.fini) return;
    if (d.phase === 'question') {
      const rate = d.manche === 2 && !quizRate;
      if (rate) quizRate = true;
      await page.keyboard.press(String((rate ? 1 - d.bon : d.bon) + 1));
      await suite(d.tic);
      if (rate) {
        await page.waitForTimeout(300);
        await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'labyrinthe-minotaure-question.png') });
      }
      continue;
    }
    if (d.phase === 'sortie' && d.manche === 1 && !erreurFil && d.mauvaise) {
      erreurFil = true;
      await page.keyboard.press(d.mauvaise);
      await suite(d.tic);
      await page.waitForTimeout(300);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'labyrinthe-minotaure-erreur.png') });
      continue;
    }
    if (!capture && d.manche === 3 && d.phase === 'sortie') {
      capture = true;
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'labyrinthe-minotaure-fil.png') });
    }
    if(!indice&&d.phase==='entree'&&d.prochain){await page.locator('#bas button',{hasText:'Indice'}).click();await page.waitForFunction(()=>window['__labyrinthe-minotaure'].indices===1);if(d.piliers!==2)throw Error('entrée');indice=true;await page.screenshot({path:path.join(__dirname,'..','captures-test','labyrinthe-minotaure-indice.png')});}
    if (!d.prochain) { await page.waitForTimeout(150); continue; }
    await page.keyboard.press(d.prochain);
    await suite(d.tic);
  }
};
