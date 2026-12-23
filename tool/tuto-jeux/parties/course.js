// La course : on va vers le couloir de l'étoile la plus proche, en évitant les champignons.
module.exports = async function course(page) {
  for (;;) {
    await page.waitForFunction(() => {
      const d = window.__course;
      if (!d) return false;
      const but = d.choses.filter((c) => c[1] > -13 && c[1] < -3).sort((a, b) => b[1] - a[1]);
      if (!but.length) return false;
      const rang = but.filter((c) => Math.abs(c[1] - but[0][1]) < 1);
      const bons = rang.filter((c) => c[2]).map((c) => c[0]).sort((a, b) => Math.abs(a - d.couloir) - Math.abs(b - d.couloir));
      window.__sens = !bons.length || bons.includes(d.couloir) ? 0 : Math.sign(bons[0] - d.couloir);
      return window.__sens !== 0;
    });
    const s = await page.evaluate(() => window.__sens);
    await page.viteTouche(s < 0 ? 0 : 1);
  }
};
