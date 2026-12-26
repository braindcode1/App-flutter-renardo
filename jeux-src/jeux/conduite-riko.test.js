// Une leçon entière au volant : une faute volontaire (le feu rouge brûlé), puis une conduite prudente jusqu'au parking.
const A = require('node:assert/strict'), path = require('path');
module.exports = async (page) => {
  await page.waitForFunction(() => window.__conduite, null, { timeout: 60000 });
  await page.evaluate(() => {
    const [f, a] = document.querySelectorAll('#bas button'), t = (el, on) => { if (el.tenu === on) return; el.tenu = on; el.dispatchEvent(new PointerEvent(on ? 'pointerdown' : 'pointerup', { bubbles: true })); }; window.__faute = false; window.__vues = {};
    const tour = () => { const c = window.__conduite; if (c.fini) return; if (c.etape === 'faute') window.__faute = true; if (c.etape === 'jeu') window.__vues[c.id] = true;
      let vise = 9; const attend = ['pieton', 'feu', 'stop', 'droite', 'rond'].includes(c.id) && !c.libre && !(c.id === 'feu' && !window.__faute);
      if (attend && c.d < 28) vise = c.d < 2.2 ? 0 : Math.min(9, Math.sqrt(2 * 5 * Math.max(0, c.d - 2)));
      if (c.id === 'zone' && c.d < 8) vise = 5.4; if (c.id === 'parking' && c.d < 26) vise = c.d < -1 ? 0 : Math.max(1.5, Math.sqrt(2 * 5 * Math.max(0, c.d)));
      t(a, c.v < vise - 0.2); t(f, c.v > vise + 0.3 || vise === 0); setTimeout(tour, 12); }; tour();
  });
  const photo = async (id) => { await page.waitForFunction((x) => window.__conduite.fini || (window.__conduite.id === x && window.__conduite.etape === 'jeu' && window.__conduite.d < (x === 'zone' ? -4 : 12)), id, { timeout: 90000 }); await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', `conduite-riko-${id}.png`) }); };
  for (const id of ['pieton', 'stop', 'zone', 'droite', 'rond', 'parking']) await photo(id);
  await page.waitForFunction(() => window.__conduite.fini, null, { timeout: 120000 });
  const r = await page.evaluate(() => ({ ...window.__conduite, faute: window.__faute, vues: Object.keys(window.__vues) }));
  A.ok(r.faute, 'la faute du feu rouge est expliquée'); A.equal(r.vues.length, 7, `les sept situations sont jouées : ${r.vues}`); A.equal(r.points, 6, 'six réussites du premier coup'); A.ok(r.pieton && r.enfants === 2, 'les amis sont là');
};
