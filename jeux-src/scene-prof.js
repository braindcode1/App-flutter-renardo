// Remplace le personnage d'une vidéo de cours par un prof (tool/riko/refaire.mjs) : la même scène que scene-lecon-hf.js,
// dessinée seule sur le fond de la vidéo, pour la bande de droite (520 × 720 sur 1280 × 720).
const L = 1280, H = 720, X = 760;
const toile2d = (l, h) => Object.assign(document.createElement('canvas'), { width: l, height: h });

/** Le fond des vidéos de cours : mêmes couleurs, mêmes taches, mêmes mouvements que tool/lecon-video/hf/generer.mjs. */
function fond() {
  let graine = 7;
  const hasard = () => { graine = (graine * 16807) % 2147483647; return graine / 2147483647; };
  const couleurs = ['#FFD9A0', '#FFC6B4', '#BFE3D0', '#C9D9F7'];
  const taches = [];
  for (let i = 0; i < 9; i++) {
    const d = Math.round(120 + hasard() * 260), x = Math.round(hasard() * 1280), y = Math.round(hasard() * 720), v = 0.2 + hasard() * 0.5;
    const c = toile2d(d + 320, d + 320), g = c.getContext('2d');
    g.filter = 'blur(50px)'; g.fillStyle = couleurs[i % 4];
    g.beginPath(); g.arc(d / 2 + 160, d / 2 + 160, d / 2, 0, 7); g.fill();
    taches.push({ c, x: x - 160, y: y - 160, periode: Math.PI / v });
  }
  const a = (160 * Math.PI) / 180, long = Math.abs(L * Math.sin(a)) + Math.abs(H * Math.cos(a)), dx = (Math.sin(a) * long) / 2, dy = (-Math.cos(a) * long) / 2;
  const base = toile2d(L, H), g = base.getContext('2d'), deg = g.createLinearGradient(L / 2 - dx, H / 2 - dy, L / 2 + dx, H / 2 + dy);
  deg.addColorStop(0, '#FFF6E6'); deg.addColorStop(0.55, '#FDEBD2'); deg.addColorStop(1, '#F9DDC0');
  g.fillStyle = deg; g.fillRect(0, 0, L, H);
  const devant = toile2d(L, H), s = devant.getContext('2d');
  s.save(); s.translate(1020, 659); s.scale(220, 35);
  const halo = s.createRadialGradient(0, 0, 0, 0, 0, 1); halo.addColorStop(0, 'rgba(255,255,255,.75)'); halo.addColorStop(1, 'rgba(255,255,255,0)');
  s.fillStyle = halo; s.fillRect(-1, -1, 2, 2); s.restore();
  const ombre = toile2d(L, H), o = ombre.getContext('2d'); // l'ombre de la carte, qui dépasse un peu dans la bande
  o.filter = 'blur(20px)'; o.fillStyle = 'rgba(35,50,74,.22)'; o.beginPath(); o.roundRect(52, 110, 700, 488, 30); o.fill();
  return (ctx, t) => {
    ctx.globalAlpha = 1; ctx.drawImage(base, 0, 0); ctx.globalAlpha = 0.55;
    for (const { c, x, y, periode } of taches) { const p = (1 - Math.cos((Math.PI * t) / periode)) / 2; ctx.drawImage(c, x - 60 + 120 * p, y - 40 + 80 * p); }
    ctx.globalAlpha = 1; ctx.drawImage(devant, 0, 0);
    return () => ctx.drawImage(ombre, 0, 0);
  };
}

window.preparerBande = (hauteur) => {
  const k = hauteur / H, sortie = toile2d(Math.round((L - X) * k), hauteur), ctx = sortie.getContext('2d'), peindre = fond(), scene = document.getElementById('scene3d');
  ctx.imageSmoothingQuality = 'high';
  window.bande = (t) => {
    window.__renardeau.rendre(t);
    ctx.setTransform(k, 0, 0, k, -X * k, 0);
    const ombre = peindre(ctx, t);
    ctx.drawImage(scene, X, 0); ombre();
    return sortie.toDataURL('image/jpeg', 0.96).slice(23);
  };
  return [sortie.width, sortie.height];
};
