// Scénario commun aux jeux de musique (voir musique.js : window.__aide). Touche le bouton attendu jusqu'à la fin de la
// partie ; aux appuis de `rates`, touche un autre bouton pour voir l'explication. `photos` : appuis à capturer.
const path = require('path');
module.exports = (id, { rates = [], photos = [2, 5, 8, 11, 14] } = {}) => async (page) => {
  const debut = Date.now();
  for (let n = 0; Date.now() - debut < 150000;) {
    const e = await page.evaluate(() => {
      if ((window.__messages || []).some((m) => m.includes('"type":"fin"'))) return { fin: true };
      const k = window.__aide?.();
      if (!k) return {};
      const autres = [...document.querySelectorAll('#mus [data-k]:not(:disabled)')].map((b) => b.dataset.k).filter((x) => x !== k);
      return { k, autres };
    });
    if (e.fin) return;
    if (!e.k) { await page.waitForTimeout(25); continue; }
    n++;
    if (photos.includes(n)) await page.screenshot({ path: path.join(__dirname, 'captures-test', `${id}-${n}.png`) });
    const cle = rates.includes(n) && e.autres.length ? e.autres[0] : e.k;
    await page.evaluate((k) => {
      const b = document.querySelector(`#mus [data-k="${k}"]`);
      if (!b) return;
      const r = b.getBoundingClientRect();
      if (r.bottom > innerHeight + 1 || r.right > innerWidth + 1 || r.left < -1) throw new Error(`bouton hors écran : ${k}`);
      b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }));
    }, cle);
    if (rates.includes(n)) { await page.waitForTimeout(250); await page.screenshot({ path: path.join(__dirname, 'captures-test', `${id}-erreur.png`) }); }
    await page.waitForTimeout(40);
  }
};
