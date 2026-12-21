// Une vraie partie jusqu'au message « fin ». Le jeu tourne en accéléré (×4) : après quelques vrais appuis Playwright
// sur les quatre gros boutons, une petite boucle installée dans la page joue à la place de l'enfant. Elle lit l'état
// publié par le jeu (window.__blocs), choisit où poser la pièce (le plus de lignes, le moins de trous), puis appuie
// sur les mêmes boutons, un appui à la fois.
module.exports = async (page) => {
  for (const n of [1, 3, 2, 4]) { await page.click(`#bas button:nth-child(${n})`); await page.waitForTimeout(80); }
  await page.evaluate(() => {
    const appuyer = (n) => document.querySelector(`#bas button:nth-child(${n})`).dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    const note = (g, cs, x, a) => {
      const libre = (y) => cs.every(([cx, cy]) => y + cy >= 0 && y + cy < a.rangs && !g[y + cy][x + cx]);
      let y = a.rangs - 1 - Math.max(...cs.map((c) => c[1]));
      if (!libre(y)) return -1e9;
      while (libre(y - 1)) y--;
      const h = g.map((r) => r.slice());
      for (const [cx, cy] of cs) h[y + cy][x + cx] = 1;
      const reste = h.filter((r) => !r.every(Boolean));
      const pleines = a.rangs - reste.length;
      let trous = 0, hauteur = 0, bosses = 0, avant = null;
      for (let c = 0; c < a.cols; c++) {
        let haut = 0;
        for (let r = reste.length - 1; r >= 0; r--) if (reste[r][c]) { haut = r + 1; break; }
        for (let r = 0; r < haut; r++) if (!reste[r][c]) trous++;
        hauteur += haut;
        if (avant !== null) bosses += Math.abs(haut - avant);
        avant = haut;
      }
      return pleines * 100 - trous * 12 - hauteur * 1.5 - bosses * 2;
    };
    let numero = -1, but = null, essais = 0;
    setInterval(() => {
      const a = window.__blocs;
      if (!a || !a.libre) return;
      if (a.numero !== numero) {
        numero = a.numero; essais = 0; but = null;
        let mieux = -Infinity;
        a.rots.forEach((cs, rot) => {
          const l = Math.max(...cs.map((c) => c[0])) + 1;
          for (let x = 0; x + l <= a.cols; x++) { const n = note(a.grille, cs, x, a); if (n > mieux) { mieux = n; but = { rot, x }; } }
        });
      }
      if (!but || essais++ > 14) return appuyer(4);
      if (a.rot !== but.rot) return appuyer(2);
      if (a.x < but.x) return appuyer(3);
      if (a.x > but.x) return appuyer(1);
      appuyer(4);
    }, 45);
  });
  await page.waitForTimeout(9000); // la capture « partie » est prise au milieu de la partie
};
