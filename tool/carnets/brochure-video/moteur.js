// Moteur commun aux deux vidéos : le temps vient de la voix (script.json), mot par mot. window.aller(t) place la page à l'instant t.
const PAUSE = .35, AVANCE = .12, SC = window.SCRIPT; let _t = 0;
SC.forEach((s) => { s.d = _t; s.v = _t + AVANCE; _t += s.duree + PAUSE; s.f = _t; }); SC.at(-1).f += .8; window.DUREE = SC.at(-1).f;
gsap.defaults({ ease: 'power3.out', duration: .5 });
const tl = gsap.timeline({ paused: true }), scene = document.getElementById('scene');
const nu = (x) => x.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
// L'instant où la voix dit ce mot (n-ième fois)
const mot = (s, m, n = 0) => { const l = s.mots.filter((x) => nu(x[0]).endsWith(nu(m))); if (!l[n]) throw Error(s.id + ' : mot absent « ' + m + ' »'); return s.v + l[n][1]; };
const el = (p, cl, st = '', h = '') => { const e = document.createElement('div'); e.className = cl; e.style.cssText = st; e.innerHTML = h; p.append(e); return e; };
const img = (p, src, st = '', cl = 'i') => { const e = document.createElement('img'); e.className = cl; e.style.cssText = st; e.src = src; p.append(e); return e; };
// Sous-titres : groupes courts, le mot dit s'allume
function sousTitres(max) {
  for (const s of SC) {
    const g = [[]]; for (const m of s.mots) { if (/^[?!:;…]+$/.test(m[0]) && g.at(-1).length) { const d = g.at(-1).at(-1); d[0] += '\u00a0' + m[0]; if (/[?!…]/.test(m[0])) g.push([]); continue; } const c = g.at(-1); if (c.length && c.map((x) => x[0]).join(' ').length + m[0].length > max) g.push([]); g.at(-1).push([...m]); if (/[.?!…,]$/.test(m[0]) && !/^I\.A\.$/.test(m[0]) && g.at(-1).map((x) => x[0]).join(' ').length > 9) g.push([]); }
    const G = g.filter((x) => x.length);
    // un mot seul en fin de groupe rejoint le groupe précédent s'il y tient
    for (let i = G.length - 1; i > 0; i--) if (G[i].length === 1 && !/[.?!]$/.test(G[i - 1].at(-1)[0]) && [...G[i - 1], ...G[i]].map((x) => x[0]).join(' ').length <= max + 5) { G[i - 1].push(...G[i]); G.splice(i, 1); }
    G.forEach((c, i) => {
      const a = s.v + c[0][1] - .05, b = i + 1 < G.length ? s.v + G[i + 1][0][1] - .05 : s.f - .1, e = el(document.getElementById('st'), 'st', 'visibility:hidden', c.map((x) => `<b>${x[0]}</b>`).join(' '));
      tl.set(e, { visibility: 'visible' }, a).fromTo(e, { scale: .86 }, { scale: 1, duration: .16, ease: 'back.out(2.5)' }, a).set(e, { visibility: 'hidden' }, b);
      [...e.children].forEach((w, k) => { const d = s.v + c[k][1]; tl.set(w, { className: 'on' }, d); if (k + 1 < c.length) tl.set(w, { className: '' }, s.v + c[k + 1][1]); });
    });
  }
}
window.aller = (t) => { tl.seek(t, false); window.apres?.(t); };
window.pret = async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode().catch(() => { throw Error('image absente ' + i.src); }))); tl.seek(DUREE).seek(0); return DUREE; };
