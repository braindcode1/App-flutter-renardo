// Les gestes d'une partie de l'auto-école : la bonne réponse (window.__aide), et une erreur exprès par phase. Rien ne doit dépasser.
const A = require('node:assert/strict'), fs = require('fs'), path = require('path');
module.exports = (id, { erreurs = true, phases = 2 } = {}) => async (page) => {
  const vues = new Set(), fautes = new Set(), dossier = path.join(__dirname, 'captures-test'); fs.mkdirSync(dossier, { recursive: true });
  const photo = (n) => page.screenshot({ path: path.join(dossier, `${id}-${n}.png`) });
  for (let vide = 0; vide < 60;) {
    const e = await page.evaluate(() => { const s = window.__ecole, z = document.querySelector('#mus'), q = document.querySelector('#question'); return { k: window.__aide?.(), phase: s?.phase, i: s?.i, L: [...z.querySelectorAll('button[data-k]')].filter((b) => !b.disabled).map((b) => b.dataset.k), deborde: [...z.querySelectorAll('button, .fiche, .carte-permis')].filter((x) => x.scrollHeight > x.clientHeight + 4 || x.scrollWidth > x.clientWidth + 4).map((x) => `${x.className} ${x.scrollHeight}/${x.clientHeight} ${x.textContent.slice(0, 50)}`), bas: Math.max(0, ...[...z.children].map((x) => x.getBoundingClientRect().bottom - innerHeight)), images: [...z.querySelectorAll('img')].filter((x) => x.complete && !x.naturalWidth).map((x) => x.src), couvre: !q.hidden && z.firstElementChild ? q.getBoundingClientRect().bottom - z.getBoundingClientRect().top : 0 }; });
    if (!e.k || !e.L.includes(e.k)) { vide++; await page.waitForTimeout(110); continue; }
    vide = 0; A.deepEqual(e.deborde, [], `${id} : ça dépasse (${e.phase} ${e.i})`); A.ok(e.bas <= 0, `${id} : sous l'écran`); A.deepEqual(e.images, [], `${id} : image absente`); A.ok(e.couvre <= 0, `${id} : la question couvre le panneau de ${e.couvre}px (${e.phase} ${e.i})`);
    if (!vues.has(e.phase)) { vues.add(e.phase); await page.waitForTimeout(260); await photo(e.phase || 'debut'); }
    const faux = e.L.find((k) => k !== e.k); let k = e.k; if (erreurs && e.phase && faux && !fautes.has(e.phase)) { fautes.add(e.phase); k = faux; }
    await page.locator(`#mus [data-k="${k}"]`).first().dispatchEvent('pointerdown'); await page.waitForTimeout(150); if (k === faux) { await page.waitForTimeout(200); await photo('erreur'); }
    else if (e.k === 'suite' && !vues.has('explication')) vues.add('explication');
  }
  if (erreurs) A.ok(fautes.size >= phases, `${id} : phases jouées ${[...vues]}`);
};
