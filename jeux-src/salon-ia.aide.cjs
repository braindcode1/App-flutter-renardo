// Les gestes d'une partie de la salle IA : la bonne réponse (window.__aide), et une erreur exprès par phase.
const A = require('node:assert/strict'), fs = require('fs'), path = require('path');
module.exports = (id) => async (page) => {
  const vues = new Set(), fautes = new Set(), dossier = path.join(__dirname, 'captures-test'); fs.mkdirSync(dossier, { recursive: true });
  const photo = (n) => page.screenshot({ path: path.join(dossier, `${id}-${n}.png`) });
  for (let n = 0, vide = 0; vide < 90; n++) {
    const e = await page.evaluate(() => { const k = window.__aide?.(), s = window.__salon; return { k, phase: s?.phase, i: s?.i, fini: !document.querySelector('#mus')?.innerHTML, L: [...document.querySelectorAll('#mus button[data-k]')].filter((b) => !b.disabled).map((b) => b.dataset.k), deborde: [...document.querySelectorAll('#mus .fil, #mus .rep, #mus button')].filter((x) => x.scrollHeight > x.clientHeight + 3 || x.scrollWidth > x.clientWidth + 3).map((x) => `${x.className} ${x.scrollHeight}/${x.clientHeight} ${x.textContent.slice(0, 40)}`), bas: Math.max(0, ...[...document.querySelectorAll('#mus > *')].map((x) => x.getBoundingClientRect().bottom - innerHeight)) }; });
    if (!e.k || !e.L.includes(e.k)) { vide++; if (!vues.has('dessin') && await page.evaluate(() => !!document.querySelector('.bul.libre svg') && !document.querySelector('#mus button'))) { vues.add('dessin'); await photo('dessin'); } await page.waitForTimeout(110); continue; }
    vide = 0; A.deepEqual(e.deborde, [], `${id} : ça dépasse (${e.phase} ${e.i})`); A.ok(e.bas <= 0, `${id} : sous l'écran`);
    if (!vues.has(e.phase)) { vues.add(e.phase); await page.waitForTimeout(260); await photo(e.phase || 'debut'); }
    const faux = e.L.find((k) => k !== e.k); let k = e.k; if (e.phase && faux && !fautes.has(e.phase)) { fautes.add(e.phase); k = faux; }
    await page.locator(`#mus [data-k="${k}"]`).first().dispatchEvent('pointerdown'); await page.waitForTimeout(150); if (k === faux) { await page.waitForTimeout(200); await photo('erreur'); } else if (n % 4 === 2) { await page.waitForTimeout(500); await photo(`reponse-${n}`); }
  }
  A.ok(fautes.size >= 2, `${id} : phases jouées ${[...vues]}`);
};
