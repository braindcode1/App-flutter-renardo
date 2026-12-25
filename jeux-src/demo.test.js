// La présentation animée (demo.js) : SCENARIO=demo.test.js ADRESSE='/?cadre=boite' LARGEUR=372 HAUTEUR=480 node tester.js scene
module.exports = async (page) => {
  for (const n of (process.env.DEMOS || 'bonjour,profs,jeux,mondes,cartes,cantine,carnets,parents').split(',')) {
    await page.evaluate((d) => window.renardeau.demo(d), n);
    await page.waitForTimeout(Number(process.env.ATTENTE || 7000));
    const cassees = await page.evaluate(async () => {
      const urls = [...document.querySelectorAll('#demo *')].map((e) => /url\("?([^")]+)/.exec(e.style.background + e.style.backgroundImage)?.[1]).filter(Boolean);
      const r = await Promise.all([...new Set(urls)].map(async (u) => ((await fetch(u)).ok ? null : u)));
      return r.filter(Boolean);
    });
    if (cassees.length) throw new Error(`${n} : images absentes ${cassees}`);
    await page.screenshot({ omitBackground: true, path: `captures-test/demo-${n}-${page.viewportSize().width}.png` });
  }
  await page.evaluate(() => window.renardeau.demo(null));
};
