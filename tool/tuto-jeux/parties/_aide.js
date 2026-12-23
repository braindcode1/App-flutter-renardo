// Les jeux faits avec musique.js ou panneau.js disent quel bouton toucher (window.__aide) : la main le suit.
// Le même bouton plusieurs fois de suite (chanter en rythme) est touché tout de suite, sans temps de lecture.
module.exports = async function suivre(page) {
  await page.evaluate(() => { window.__choix = ['histoire', 'foret', 'pluie']; }); // la fabrique à chansons montre une histoire animée
  let avant = null;
  for (;;) {
    await page.waitForFunction(() => { const k = window.__aide?.(); return k && document.querySelector(`#mus [data-k="${k}"]:not(:disabled)`); });
    const b = await page.evaluate(() => {
      const k = window.__aide?.(), el = k && document.querySelector(`#mus [data-k="${k}"]`);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { k, x: r.x + r.width / 2, y: r.y + r.height / 2 };
    });
    if (!b) continue;
    if (b.k === 'tap' || b.k === avant) await page.viteToucheEn(b.x, b.y);
    else await page.mouse.click(b.x, b.y);
    avant = b.k;
    await page.waitForTimeout(120);
  }
};
