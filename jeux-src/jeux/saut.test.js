// Une partie complète. Le jeu tourne en accéléré (×4) : pour appuyer au bon moment, le test installe dans la page
// une petite boucle qui appuie sur « Saute ! » (un coup le bouton, un coup la touche espace) un peu avant chaque
// champignon et chaque étoile seule. window.__saut.dans = secondes de jeu avant le prochain rendez-vous.
module.exports = async (page) => {
  // L'automate doit être installé avant le premier obstacle, même sous ?pas-test.
  await page.evaluate(() => {
    let n = 0;
    const boucle = () => {
      const a = window.__saut;
      if (a && !a.enLair && a.dans < 0.36) {
        if (n++ % 2) window.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
        else document.querySelector('#bas button').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
      }
      if((window.__messages||[]).some(m=>m.includes('"type":"fin"')))clearInterval(timer);
    };
    const timer=setInterval(boucle,20);
  });
  const loin=await page.evaluate(()=>window.__saut?.dans>1.2&&!window.__saut?.enLair);
  if(loin)await page.click('#bas button'); // un vrai appui Playwright, hors danger immédiat
  await page.waitForTimeout(7000); // la capture « partie » est prise au milieu de la course
};
