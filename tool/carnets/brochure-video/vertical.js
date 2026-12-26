// La vidéo verticale 1080×1920 : une idée visuelle par scène, calée sur les mots.
const N = '#101A3C', OR = '#F2B32C', OG = '#EA5B1F', CR = '#FFF8EC', VE = '#1F6B4A', R = window.RACINES, K = {};
const carte = (p, id, x, y, w, r = 0) => { const e = el(p, 'carte', `left:${x}px;top:${y}px;width:${w}px;height:${w * 572 / 410}px;border-radius:${w * .07}px`); img(e, R.cartes + id + '.jpg', '', 'plein'); gsap.set(e, { rotation: r }); return e; };
const tel = (p, src, x, y, w, r = 0, q = 2) => { const e = el(p, 'tel', `left:${x}px;top:${y}px;width:${w}px;height:${w * q}px;border-radius:${w * .11}px`); img(e, src, '', 'plein'); gsap.set(e, { rotation: r }); return e; };
const perso = (p, id, x, y, h) => img(p, R.perso + 'perso-' + id + '.png', `left:${x}px;top:${y}px;height:${h}px`);
// Titres de la famille : blanc ou or, contour bleu nuit
const T = (p, s, y, t, c = '#fff', st = '') => { const fond = /background/.test(st), k = fond ? c : c === '#fff' ? '#fff' : '#FFC83D'; return el(p, 't', `top:${y}px;font-size:${t}px;color:${k};${fond ? '' : `-webkit-text-stroke:${Math.min(30, t * .17)}px ${N};`}${st}`, s); };
const rond = (p, src, x, y, w, bord = '#fff') => { const e = el(p, 'rond', `left:${x}px;top:${y}px;width:${w}px;height:${w}px;border-color:${bord}`); img(e, src, '', 'plein'); return e; };
const pop = (e, t, o = {}) => tl.fromTo(e, { scale: 0, opacity: 0, ...o.de }, { scale: 1, opacity: 1, duration: .5, ease: 'back.out(1.9)', stagger: o.st || 0, ...o.a }, t);
const monte = (e, t, d = 700, o = {}) => tl.from(e, { y: '+=' + d, duration: .7, ease: 'back.out(1.2)', ...o }, t);
const tape = (e, t) => tl.to(e, { scale: 1.12, duration: .12, yoyo: true, repeat: 1, ease: 'power1.inOut' }, t);
const frappe = (e, t) => tl.fromTo(e, { scale: 2.6, opacity: 0 }, { scale: 1, opacity: 1, duration: .28, ease: 'power4.in' }, t);
const compte = (e, n, t, d = .9) => { const o = { v: 0 }; tl.set(e, { opacity: 1 }, t).fromTo(e, { scale: .5, opacity: 0 }, { scale: 1, opacity: 1, duration: .35, ease: 'back.out(2)' }, t).to(o, { v: n, duration: d, ease: 'power2.out', onUpdate: () => { e.textContent = Math.round(o.v); } }, t); };
// Fonds illustrés, préparés par preparer.py
const FD = Object.fromEntries('bref classes profs quiz devoirs ia jeux manuels famille eleves duel rituel parents carnets'.split(' ').map((k) => [k, 1]));
const TR = ['cercle', 'haut', 'gauche', 'volet'], TOUT = {};
const fais = (id, fond, f, tr, ciel = 0) => { const i = SC.findIndex((x) => x.id.endsWith('-' + id)), s = SC[i]; const e = el(scene, 's', `background:${fond};z-index:${i + 1}`); const F = FD[id]; if (F) { const g = img(e, FONDS + id + '.jpg', 'left:0;top:0;width:1080px;height:1920px'); tl.fromTo(g, { scale: 1 }, { scale: 1.1, duration: s.f - s.d + .5, ease: 'none' }, s.d); } const d = el(e, 'd'); s.ciel = ciel || (F ? .5 : 0); TOUT[id] = 1;
  tl.set(e, { visibility: 'visible' }, s.d); if (i < SC.length - 1) tl.set(e, { visibility: 'hidden' }, s.f + .55);
  const q = tr || TR[i % 4]; if (i) { const c = { cercle: ['circle(0% at 50% 45%)', 'circle(110% at 50% 45%)'], haut: ['inset(100% 0 0 0)', 'inset(0% 0 0 0)'], gauche: ['inset(0 0 0 100%)', 'inset(0 0 0 0%)'], volet: ['polygon(0 0,0 0,-40% 100%,-40% 100%)', 'polygon(0 0,140% 0,100% 100%,-40% 100%)'] }[q]; tl.fromTo(e, { clipPath: c[0] }, { clipPath: c[1], duration: .5, ease: 'power2.inOut' }, s.d).set(e, { clipPath: 'none' }, s.d + .51); }
  f(d, s, (m, n) => mot(s, m, n)); tl.fromTo(d, { scale: 1 }, { scale: 1.035, duration: s.f - s.d + .5, ease: 'none' }, s.d); };

fais('couverture', '#7FA6E8', (p, s, w) => {
  img(p, R.ultra + 'fin-ciel.webp', 'left:-560px;top:0;height:1920px'); const L = T(p, 'Chaque leçon<br>cache 5 cartes', 170, 118); tl.from(L, { scale: .7, opacity: 0, duration: .25 }, 0);
  const C = ['animal-12-r', 'vege-12-r', 'nature-12-r', 'pays-cn-r', 'element-feu-r'].map((id, i) => carte(p, id, 345, 560, 390));
  C.forEach((c, i) => tl.fromTo(c, { rotation: 0, y: 900 }, { y: 0, duration: .45, ease: 'back.out(1.4)' }, .1 + i * .05).to(c, { x: (i - 2) * 150, y: Math.abs(i - 2) * 45, rotation: (i - 2) * 12, duration: .55, ease: 'back.out(1.8)' }, w('5') - .1));
  const b = w('Bienvenue'); tl.to(L, { opacity: 0, y: -200, duration: .25 }, b - .15).to(C, { y: '-=120', scale: .82, duration: .5 }, b);
  frappe(T(p, "L'école<br>de Riko", 130, 190), b); const r = perso(p, 'riko', 160, 800, 880); monte(r, b, 1100); tl.to(r, { rotation: 4, duration: .3, yoyo: true, repeat: 3, ease: 'sine.inOut' }, b + .6);
}, 0, 1);

fais('bref', OG, (p, s, w) => {
  const t = tel(p, R.play + '08-accueil.png', 290, 620, 500, 0); monte(t, s.d + .1, 1300); tl.fromTo(t, { rotation: -8 }, { rotation: 5, duration: s.duree, ease: 'none' }, s.d);
  [['On apprend.', 'apprend'], ['On joue.', 'joue'], ['On collectionne.', 'collectionne']].forEach(([x, m], i, a) => { const e = T(p, x, 260, i === 2 ? 122 : 150); frappe(e, w(m) - .1); tl.to(e, { opacity: 0, y: -80, duration: .15 }, i < 2 ? w(a[i + 1][1]) - .15 : w('765') - .15); });
  const voile = el(p, 'plein', `background:${OG};opacity:0`); tl.to(voile, { opacity: .93, duration: .25 }, w('765') - .1);
  [[765, '765', 'leçons', 170, OR], [27, '27', 'matières', 540, '#fff'], [220, '220', 'jeux', 910, OR]].forEach(([n, m, l, y, c], i) => { const g = el(p, 'plein'), a = T(g, n, y, 260, c), b = T(g, l, y + 262, 76); compte(a, n, w(m) - .1, .7); pop(b, w(m) + .15); tl.to(g, { x: -1300, duration: .35, ease: 'power3.in' }, w('la') - .1 + i * .04); });
  // l'aventure des six éléments, puis les livres
  const V = el(p, 'plein'), h = w('grande'), fv = w('1 500') - .85; img(V, R.jeux + 'aventure/carte.webp', 'left:0;top:0;width:1080px;height:1920px;object-fit:cover'); el(V, 'plein', 'background:linear-gradient(#07203acc,#07203a66 50%,#07203acc)'); tl.fromTo(V, { x: 1080 }, { x: 0, duration: .35, ease: 'power3.out' }, h - .1); frappe(T(V, "L'aventure<br>des 6 éléments", 120, 126, OR), w('aventure') - .15);
  ['terre', 'feu', 'eau', 'air', 'ether', 'amour'].forEach((k, i) => { const a = -Math.PI / 2 + i * Math.PI / 3; pop(rond(V, k === 'amour' ? AMOUR : R.ultra + `element-${k}.webp`, 540 + Math.cos(a) * 330 - 125, 890 + Math.sin(a) * 320 - 125, 250, OR), h + .15 + i * .13); }); pop(perso(V, 'riko', 425, 720, 340), h + .25);
  const B2 = el(p, 'plein', 'background:#4A2A86'); tl.fromTo(B2, { y: 1920 }, { y: 0, duration: .35, ease: 'power3.out' }, fv); frappe(T(B2, 'Plus de', 130, 130), w('1 500') - .6); const nl = T(B2, '1 500', 290, 280, OR); frappe(nl, w('1 500') - .1); pop(T(B2, 'livres à lire<br>ou à télécharger', 565, 84), w('livres') - .1);
  LIVRES.forEach((f, i) => { const e = el(B2, 'vig', `left:${70 + (i % 3) * 325}px;top:${740 + Math.floor(i / 3) * 370}px;width:290px;height:350px;border-radius:18px`); img(e, f, '', 'plein'); tl.from(e, { y: 1300, rotation: i % 2 ? 25 : -25, duration: .45, ease: 'back.out(1.2)' }, w('1 500') - .4 + i * .09); gsap.set(e, { rotation: 0 }); }); tl.to(B2, { y: -1920, duration: .35, ease: 'power3.in' }, w('sans') - .5); tl.set(V, { visibility: 'hidden' }, w('livres'));
  tl.to(voile, { opacity: .55, duration: .3 }, w('sans') - .2);
  const A = T(p, 'Sans publicité', 480, 120, N, 'background:#fff;left:70px;right:70px;border-radius:60px;padding:28px 0'), B = T(p, 'Sans compte', 800, 120, N, `background:${OR};left:70px;right:70px;border-radius:60px;padding:28px 0`); frappe(A, w('sans') - .1); gsap.set(A, { rotation: -4 }); frappe(B, w('sans', 1) - .1); gsap.set(B, { rotation: 3 });
});

fais('classes', '#BFE3F5', (p, s, w) => {
  el(p, '', 'position:absolute;left:0;right:0;top:1330px;height:700px;background:#5DA84E'); const t = T(p, 'Du CP au CM2', 170, 130, N); pop(t, s.d + .1); const X = [];
  const C = [['CP', '#D5452F'], ['CE1', OG], ['CE2', '#D9960F'], ['CM1', '#2C8A4B'], ['CM2', '#2456B8'], ['6e', '#6B45C6']]; const d0 = s.d + .35, pas = .3;
  C.forEach(([n, c], i) => { const h = 170 + i * 108, e = el(p, 'livre', `left:${50 + i * 164}px;top:${1330 - h}px;width:160px;height:${h}px;background:${c}`, n); const q = i < 5 ? d0 + i * pas : w('sixième') - .1; tl.fromTo(e, { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: .4, ease: 'back.out(1.6)' }, q); X.push([50 + i * 164, 1330 - h, q]); });
  const r = img(p, R.renard + 'eleve-marche.webp', 'left:-20px;top:0;height:300px'); gsap.set(r, { x: 0, y: 1040 }); X.forEach(([x, y, q], i) => tl.to(r, { x: x - 20, duration: .3, ease: 'none' }, q + .08).to(r, { y: y - 330, duration: .17, ease: 'power2.out' }, q + .08).to(r, { y: y - 278, duration: .13, ease: 'power2.in' }, q + .25));
  tl.to(t, { opacity: 0, duration: .2 }, w('bonus') - .15); const b = T(p, 'En bonus : la 6e !', 170, 118, '#6B45C6'); frappe(b, w('bonus') - .1); const z = T(p, 'Le collège, sans en avoir peur', 320, 58, N, 'font-family:Nunito;right:200px;left:60px'); tl.from(z, { opacity: 0, y: 30 }, w('collège')); tl.to(r, { rotation: 360, y: '-=150', duration: .35, ease: 'power1.out' }, w('peur') - .1).to(r, { y: '+=150', duration: .25, ease: 'bounce.out' }, w('peur') + .25);
});

fais('profs', VE, (p, s, w) => {
  const O = 'francais maths histoire geographie biologie techno logique ia monde temps emc securite cuisine chimie anglais espagnol contes argent art sport apprendre citoyennete musique terre'.split(' '), OM = 'border-radius:26px;border:6px solid #FFC83D;object-fit:cover;box-shadow:0 14px 30px #0008';
  const t = T(p, 'Qui fait<br>la classe ?', 170, 160); frappe(t, s.d + .15); tl.to(t, { opacity: 0, duration: .2 }, w('Riko') - .15);
  const solo = (id, n, m, q, a, b, c) => { const g = el(p, 'plein'), h = el(g, 'halo', `background:${c}`), i = perso(g, id, 80, 430, 1010), x = T(g, n, 150, 170), y = T(g, m, 335, 76, OR); gsap.set(g, { visibility: 'hidden' }); tl.set(g, { visibility: 'visible' }, a - .12); pop(h, a - .12, { a: { duration: .35 } }); tl.fromTo(i, { x: q * 900, rotation: q * 20 }, { x: 0, rotation: 0, duration: .45, ease: 'back.out(1.3)' }, a - .12).to(i, { rotation: 3 * q, duration: .35, yoyo: true, repeat: Math.max(1, Math.floor((b - a - .5) / .35)), ease: 'sine.inOut' }, a + .35); frappe(x, a - .05); pop(y, a + .2); tl.set(g, { visibility: 'hidden' }, b - .12); };
  solo('riko', 'Riko', 'le lapin', -1, w('Riko'), w('Carotin'), '#2C8A4B'); solo('carotte', 'Carotin', 'la carotte', 1, w('Carotin'), w('et'), OG);
  const g = el(p, 'plein'), a = w('et'), n = T(g, '24 professeurs', 150, 132, OR); gsap.set(g, { visibility: 'hidden' }); tl.set(g, { visibility: 'visible' }, a - .1).set(g, { visibility: 'hidden' }, w('Bruno') - .12); frappe(n, w('24') - .1);
  O.forEach((id, i) => { const e = img(g, PROFS + id + '.jpg', `left:${50 + (i % 4) * 247}px;top:${335 + Math.floor(i / 4) * 178}px;width:238px;height:168px;${OM}`); tl.fromTo(e, { y: 260, scale: 0 }, { y: 0, scale: 1, duration: .35, ease: 'back.out(1.8)' }, a - .05 + i * .035).to(e, { scale: 1.07, duration: .16, yoyo: true, repeat: 1, ease: 'sine.inOut' }, w('professeurs') + (i % 4) * .06 + Math.floor(i / 4) * .06); });
  // Trois professeurs en pleine action
  [['maths', 'Bruno', 'Maths', -1, w('Bruno'), w('Plume')], ['francais', 'Plume', 'Français', 1, w('Plume'), w('Lupo') - .1], ['histoire', 'Lupo', 'Histoire', -1, w('Lupo') - .1, s.f + .9]].forEach(([id, n, m, q, a, b]) => { const h = el(p, 'plein'); gsap.set(h, { visibility: 'hidden' }); tl.set(h, { visibility: 'visible' }, a - .12).set(h, { visibility: 'hidden' }, b - .12);
    const c = el(h, 'cahier', `left:50px;top:470px;width:980px;height:900px;border:10px solid #FFC83D;border-radius:44px;overflow:hidden`), i = img(c, PROFS + id + '.jpg', 'left:-120px;top:0;width:1200px;height:900px'), x = T(h, n, 130, 170), y = T(h, m, 318, 84, OR); tl.fromTo(c, { x: q * 1150, rotation: q * 16 }, { x: 0, rotation: q * 1.5, duration: .42, ease: 'back.out(1.2)' }, a - .12).fromTo(i, { scale: 1 }, { scale: 1.12, duration: b - a, ease: 'none' }, a - .12); frappe(x, a - .05); pop(y, a + .2); });
});

fais('lecons', N, (p, s, w) => {
  img(p, R.jeux + 'affiches/affiche-voyage-planetes.webp', 'left:0;top:0;width:1080px;height:1920px;object-fit:cover'); el(p, 'plein', 'background:linear-gradient(#0c1436cc,#0c143666 40%,#0c1436cc)');
  const n = T(p, '0', 130, 290, OR); compte(n, 760, s.d + .2, 1); pop(T(p, 'leçons en vidéo', 420, 92), w('vidéo') - .1);
  const t = tel(p, R.play + '04-lecon.png', 270, 560, 540); monte(t, s.d + .3, 1400); tl.fromTo(t, { rotation: 6 }, { rotation: -5, duration: s.duree, ease: 'none' }, s.d);
  [['Il parle', 'parle', 40, 700, OG], ['Il montre', 'montre', 640, 860, '#2C8A4B'], ['Il explique', 'explique', 30, 1040, '#6B45C6']].forEach(([x, m, X, y, c], i) => { const e = el(p, 'bulle', `left:${X}px;top:${y}px;background:${c}`, x); pop(e, w(m) - .08); gsap.set(e, { rotation: i % 2 ? 5 : -5 }); tl.to(e, { opacity: 0, duration: .2 }, w('pause') - .3); });
  const a = el(p, 'touche', `background:#fff;color:${N}`, '<i></i><i></i>'); pop(a, w('pause') - .1); tl.to(a, { rotation: -360, duration: .6 }, w('recommence') - .1); tape(a, w('fois'));
});

fais('quiz', '#D5452F', (p, s, w) => {
  const t = T(p, 'Place au quiz !', 170, 140); frappe(t, w('quiz') - .15); const e = tel(p, R.ecrans + 'quiz.png', 270, 400, 540); monte(e, s.d + .15, 1400); tl.fromTo(e, { rotation: -5 }, { rotation: 3, duration: 3, ease: 'none' }, s.d);
  const q = w('Une'); tl.to(e, { y: 1500, duration: .45, ease: 'power3.in' }, q - .3).to(t, { opacity: 0, duration: .2 }, q - .3);
  const c = el(p, 'carton', 'left:110px;top:300px;width:860px;height:400px', `<span>Question ratée ?</span><small>Pas grave !</small>`); tl.fromTo(c, { rotationY: 90 }, { rotationY: 0, duration: .4 }, q); tl.from(c.lastChild, { scale: 0, duration: .35, ease: 'back.out(2)' }, w('grave') - .2);
  const L = el(p, '', 'position:absolute;left:180px;top:960px;width:720px;height:14px;border-radius:9px;background:#fff'); tl.from(L, { scaleX: 0, transformOrigin: '0 50%', duration: 2.6, ease: 'none' }, w('Elle'));
  [['Ratée', s.v + 2.6, '#7A1D12'], ['Demain', w('lendemain'), OR], ['3 jours', w('quelques'), OR], ['Acquise !', w('acquise') - .3, '#2C8A4B']].forEach(([x, q2, col], i) => { const a = el(p, 'jour', `left:${90 + i * 240}px;top:877px;background:${col}`, i === 3 ? '✓' : i ? '↻' : '✕'), b = el(p, 't', `left:${40 + i * 240}px;width:280px;top:1080px;font-size:54px;color:#fff`, x); pop([a, b], Math.max(q2, w('Elle'))); if (i === 3) tape(a, w('acquise') + .3); });
}, 0, 0);

fais('devoirs', '#FBE3C8', (p, s, w) => {
  const t = T(p, 'Le devoir', 150, 150, '#B8382A'); frappe(t, w('devoir') - .1); const A = tel(p, R.cap + '30-devoir.png', 520, 420, 470, 4, 1830 / 824); tl.from(A, { x: 900, duration: .6 }, s.d + .1);
  const G = [['1', "J'écoute", "J'écoute."], ['2', 'Je lis', 'lis.'], ['3', 'Je présente', 'présente.']].map(([n, x, m], i) => { const e = el(p, 'etape', `top:${470 + i * 270}px`, `<b>${n}</b><span>${x}</span>`); tl.from(e, { x: -800, duration: .45, ease: 'back.out(1.3)' }, w(m) - .15); return e; });
  const q = w('On'); tl.to([...G, t], { x: -1000, duration: .35, stagger: .04, ease: 'power3.in' }, q - .2).to(A, { x: -235, rotation: 0, duration: .5 }, q);
  const u = T(p, 'Bloqué ?', 150, 170, '#B8382A'); frappe(u, w('bloqué') - .1); const B = tel(p, R.cap + '31-aide.png', 285, 420, 470, 0, 1830 / 824), d = el(p, 'doigt'), z = w('demander');
  gsap.set(d, { x: 900, y: 1700, opacity: 0 }); tl.set(d, { opacity: 1 }, w('bouton') - .1).to(d, { x: 480, y: 1370, duration: .5, ease: 'power2.inOut' }, w('bouton') - .1).to(d, { scale: .75, duration: .12, yoyo: true, repeat: 1 }, z).to(d, { opacity: 0, duration: .2 }, z + .5);
  gsap.set(B, { opacity: 0 }); tl.fromTo(B, { rotationY: -90, opacity: 1 }, { rotationY: 0, opacity: 1, duration: .45, immediateRender: false }, z + .45).to(A, { opacity: 0, duration: .1 }, z + .5);
  const v = T(p, 'Le professeur<br>réexplique', 130, 118, VE); tl.to(u, { opacity: 0, duration: .15 }, w('professeur') - .15); pop(v, w('professeur') - .1);
});

fais('ia', '#5B3FA8', (p, s, w) => {
  const t = T(p, "Et l'I.A. ?", 160, 180); frappe(t, w('intelligence') - .2); const r = perso(p, 'chat', 130, 430, 1000); monte(r, s.d + .1, 1200); tl.to(r, { rotation: 3, duration: .4, yoyo: true, repeat: 7, ease: 'sine.inOut' }, s.d + .8);
  const a = el(p, 'bulle', `left:60px;top:440px;background:${OR};color:${N}`, 'La comprendre'), b = el(p, 'bulle', 'left:300px;top:575px;background:#fff;color:#5B3FA8', "S'en méfier un peu"); pop(a, w('comprendre') - .1); pop(b, w('méfier') - .1);
  const q = w('réponses') - .25; tl.to([t, a, b], { opacity: 0, duration: .2 }, q).to(r, { x: -330, y: 330, scale: .6, duration: .5 }, q); const e = tel(p, R.ecrans + 'ia.png', 420, 380, 520, 4); tl.from(e, { x: 900, duration: .55, ease: 'back.out(1.1)' }, q);
  const v = T(p, 'Préparées,<br>et relues', 120, 130, OR); frappe(v, w('préparées') - .1); tl.to(v, { opacity: 0, duration: .15 }, w("l'enfant") - .1); const z = T(p, "Aucune I.A.<br>en direct", 120, 140); frappe(z, w('aucune') - .1);
});

fais('jeux', '#2E8E57', (p, s, w) => {
  const t = T(p, 'On joue !', 150, 190); frappe(t, w('joue') - .1); const J = [R.jeux + 'ecrans/ecran-chateau-3.webp', R.play + '06-jeu-zodiaque.png', R.jeux + 'ecrans/ecran-voyage-planetes-2.webp', R.jeux + 'ecrans/ecran-kart-2.webp', R.jeux + 'ecrans/ecran-xylophone-couleurs-3.webp'];
  const P = J.map((x) => tel(p, x, 270, 420, 540, 0, i2(x))); function i2(x) { return /play/.test(x) ? 2 : 633 / 300; }
  const place = (k, q, d = .45) => P.forEach((e, i) => { const o = i - k; tl.to(e, { x: o * 470, y: Math.abs(o) * 60, rotation: o * 9, scale: o ? .78 : 1, duration: d, ease: 'back.out(1.1)' }, q); });
  P.forEach((e, i) => gsap.set(e, { x: i * 470 + 1100, rotation: 20, scale: .8 })); place(0, s.d + .15, .6); place(1, w('Couper') - .15); place(2, w('ranger') - .15); place(3, w('piloter') - .15); place(4, w('apprend') - .35);
  const q = w('On', 2) - .1; tl.to(t, { opacity: 0, duration: .2 }, q - .2); const a = T(p, "On apprend d'abord,", 130, 96), b = T(p, 'on joue ensuite.', 240, 120, OR); pop(a, q); frappe(b, w('joue', 1) - .15);
});

fais('manuels', CR, (p, s, w) => {
  const G = el(p, 'plein'), L = ['chateau', 'gobelet', 'montgolfiere-anglais', 'maison-dangers', 'dictee-rythmes', 'echec-et-mat', 'metamorphose', 'tri', 'musee-renardeau']; L.forEach((k, i) => { const e = el(G, 'vig', `left:${45 + (i % 3) * 335}px;top:${560 + Math.floor(i / 3) * 335}px;width:320px;height:320px`); img(e, R.kits + 'kit-' + k + '.webp', '', 'plein'); pop(e, s.d + .15 + i * .07, { de: { rotation: -20 }, a: { rotation: 0 } }); tl.to(e, { rotation: i % 2 ? 3 : -3, duration: .5, yoyo: true, repeat: 9, ease: 'sine.inOut' }, s.d + 1.2); });
  const n = T(p, '0', 100, 270, OG); compte(n, 205, w('205') - .1, .8); const l = T(p, 'jeux à fabriquer', 370, 100, N); pop(l, w('fabriquer') - .15);
  const av = el(p, 'plein'), ec = el(av, 'rond', `left:215px;top:620px;width:650px;height:650px;border-color:${OR};background:radial-gradient(circle at 50% 40%,#fff,#fff0 68%),#6B45C6`); img(ec, ELEVE, 'left:75px;top:30px;width:480px'); frappe(ec, w('avatar') - .25); const na = el(av, 'bulle gros', 'left:50%;top:1200px;background:#6B45C6', 'Son avatar en 3D'); gsap.set(na, { xPercent: -50 }); pop(na, w('avatar') - .05); tl.to(av, { x: 1200, duration: .3, ease: 'power3.in' }, w('imprime') - .4);
  [['On imprime', 'imprime', '#2456B8'], ['On découpe', 'découpe', OG], ['On plie', 'plie', VE], ['On joue !', 'famille', '#6B45C6']].forEach(([x, m, c], i) => { const e = el(p, 'bulle gros', `left:${[60, 420, 100, 400][i]}px;top:${610 + i * 170}px;background:${c}`, x); frappe(e, w(m) - .1); gsap.set(e, { rotation: i % 2 ? 4 : -4 }); });
});

fais('aventure', '#0E3A5C', (p, s, w) => {
  img(p, R.jeux + 'aventure/carte.webp', 'left:0;top:0;width:1080px;height:1920px;object-fit:cover'); el(p, 'plein', 'background:linear-gradient(#07203acc,#07203a88 50%,#07203acc)'); const t = T(p, "L'aventure<br>des 6 éléments", 130, 128); frappe(t, w("l'aventure") - .15);
  const E = [['terre', 'La Terre', 'Terre,'], ['feu', 'Le Feu', 'Feu,'], ['eau', "L'Eau", "l'Eau,"], ['air', "L'Air", "l'Air,"], ['ether', "L'Éther", "l'Éther…"], ['amour', "L'Amour", "l'Amour,"]].map(([k, n, m], i) => { const a = -Math.PI / 2 + i * Math.PI * 2 / 6, X = 540 + Math.cos(a) * 330, Y = 890 + Math.sin(a) * 320, g = el(p, 'plein'), r = rond(g, k === 'amour' ? AMOUR : R.ultra + `element-${k}.webp`, X - 125, Y - 125, 250, OR); g.style.transformOrigin = `${X}px ${Y}px`; el(g, 't', `left:${X - 200}px;width:400px;top:${Y + 122}px;font-size:58px`, n); frappe(g, w(m) - .1); return [g, X, Y]; });
  const c = perso(p, 'riko', 400, 720, 340); pop(c, s.d + .5); const q = w('mondes') - .4; tl.to([...E.map((x) => x[0]), c], { scale: 0, opacity: 0, duration: .3, stagger: .03, ease: 'power2.in' }, q);
  const A = tel(p, R.play + '01-aventure.png', 60, 480, 500, -4), B = tel(p, R.play + '02-course.png', 520, 560, 500, 5); tl.from(A, { x: -900, duration: .55, ease: 'back.out(1.2)' }, q + .2).from(B, { x: 1000, duration: .5, ease: 'back.out(1.2)' }, w('courses') - .3).to(A, { rotation: -7, duration: 4, ease: 'none' }, q + .8);
}, 0, 1);

fais('famille', N, (p, s, w) => {
  const t = T(p, 'Une famille<br>de 5 cartes', 150, 140); frappe(t, w('famille') - .2); const D = [['animal-1-r', '★', "L'animal", 'Une'], ['vege-1-r', '★★', 'Le Végéfruité', 'Deux'], ['pays-fr-r', '★★★', 'Le pays', 'Trois'], ['nature-1-r', 'Le devoir', 'La nature', 'Le', 2], ['element-feu-r', 'Le jeu du cours', "L'élément", 'jeu']];
  tl.to(t, { opacity: 0, duration: .2 }, w('étoile') - .5);
  D.forEach(([id, a, b, m, n], i) => { const q = (id[0] === 'n' ? w('devoir') : w(m, 0)) - .15, dos = el(p, 'plein', 'perspective:1800px'), c = carte(dos, id, 260, 420, 560); gsap.set(c, { visibility: 'hidden' }); tl.set(c, { visibility: 'visible' }, q).fromTo(c, { rotationY: 180, scale: .3, y: 500 }, { rotationY: 0, scale: 1, y: 0, duration: .6, ease: 'back.out(1.1)' }, q); const f = i < 4 ? (i === 2 ? w('devoir') : w(['Deux', 'Trois', '', 'jeu'][i])) - .3 : w("l'élément.") + .55;
    const X = [70, 380, 690, 225, 535][i], Y = i < 3 ? 390 : 830; tl.to(c, { x: X + 145 - 540, y: Y + 200 - 812, scale: .55, rotation: [-3, 2, -2, 3, -3][i], duration: .45, ease: 'power2.inOut' }, f); if (i < 4) tl.to(c, { opacity: .14, duration: .2 }, f + .2).to(c, { opacity: 1, duration: .25 }, w("l'élément.") + .5);
    const x = T(p, a, 140, i < 3 ? 130 : 110, OR), y = T(p, b, 280, 92); pop([x, y], q + .1); tl.to([x, y], { opacity: 0, duration: .15 }, f); });
  const z = T(p, '5 sur 5 !', 170, 170, OR); frappe(z, w("l'élément.") + .7);
}, 0, 1);

fais('ultra', '#8A1F08', (p, s, w) => {
  const F = img(p, R.ultra + 'ultra-feu.webp', 'left:-420px;top:0;height:1920px'), C = ['animal-12-r', 'vege-12-r', 'pays-cn-r', 'nature-12-r', 'element-feu-r'].map((id) => carte(p, id, 400, 600, 280)); const o = { a: 0, r: 0 }, maj = () => C.forEach((c, i) => { const a = o.a + i * Math.PI * 2 / 5; gsap.set(c, { x: Math.cos(a) * o.r, y: Math.sin(a) * o.r, rotation: o.a * 25, scale: .4 + o.r / 620 }); });
  tl.to(o, { r: 360, duration: .7, ease: 'back.out(1.3)', onUpdate: maj }, s.d + .15).to(o, { a: 2, duration: w('tournent,') - s.d, ease: 'power1.in', onUpdate: maj }, s.d + .1).to(o, { a: 13, duration: w('apparaît') - w('tournent,'), ease: 'power1.in', onUpdate: maj }, w('tournent,') + .05).to(o, { r: 0, duration: .8, ease: 'power3.in', onUpdate: maj }, w('fusionnent') + .15);
  const P = T(p, 'Perfect !', 150, 210, OR); frappe(P, w('Perfect') - .1); const b = w('plus') + .05, L = el(p, 'plein', 'background:#fff'); gsap.set(L, { opacity: 0 }); tl.to(P, { opacity: 0, duration: .15 }, b - .2).to(L, { opacity: 1, duration: .12 }, b - .12).set(C, { visibility: 'hidden' }, b).to(L, { opacity: 0, duration: .55 }, b + .05);
  const u = carte(p, 'ultra-12-r', 210, 400, 660); gsap.set(u, { visibility: 'hidden' }); tl.set(u, { visibility: 'visible' }, b).fromTo(u, { scale: .2, rotationY: 540 }, { scale: 1, rotationY: 0, duration: .8, ease: 'power3.out' }, b).to(u, { rotationY: -14, duration: .9, yoyo: true, repeat: 1, ease: 'sine.inOut' }, b + .85); frappe(T(p, 'Ultra Instinct', 160, 146), w('Ultra') - .1); tl.to(F, { scale: 1.25, duration: s.f - b, ease: 'none' }, b);
}, 'cercle', 2);

fais('eleves', '#1B1450', (p, s, w) => {
  const D = [['adam', 'Adam', 'eau', '#1489BF'], ['lina', 'Lina', 'air', '#2A9A8C'], ['mei', 'Mei', 'eau', '#1489BF'], ['noe', 'Noé', 'terre', '#3F9A34'], ['fatou', 'Fatou', 'feu', OG]]; const t = T(p, 'Les élèves<br>se transforment', 140, 120); pop(t, w('élève') - .2); const A = ['kenji', 'awa', 'emma'].map((k, i) => { const e = el(p, 'vig', `left:${[40, 370, 700][i]}px;top:${[620, 520, 620][i]}px;width:340px;height:640px`); img(e, R.ultra + `eleve-${k}.webp`, '', 'plein'); monte(e, w('Ultra') - .9 + i * .2, 1200); return e; }); const n0 = w('Adam,') - .15; tl.set([t, ...A], { visibility: 'hidden' }, n0 + .3);
  D.forEach(([k, n, x, c], i) => { const q = w(n === 'Noé' ? 'Noé,' : n + (i === 4 ? '…' : ',')) - .12, g = el(p, 'plein', `background:${c}`), I = img(g, R.ultra + `eleve-${k}.webp`, 'left:0;top:0;width:1080px;height:1920px;object-fit:cover'), z = T(g, n, 110, 230, '#fff'); gsap.set(g, { visibility: 'hidden' }); tl.set(g, { visibility: 'visible' }, q).fromTo(g, { clipPath: i % 2 ? 'inset(0 0 100% 0)' : 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0% 0)', duration: .22 }, q).fromTo(I, { scale: 1.3 }, { scale: 1, duration: .6 }, q); frappe(z, q); });
  const g = el(p, 'plein', 'background:#1B1450'), q = w('Ils') - .1, L = ['noe', 'hugo', 'aya', 'samuel', 'rayan', 'kenji', 'chloe', 'emma', 'nathan', 'fatou', 'adam', 'lucas', 'malik', 'jade', 'mei', 'awa', 'ines', 'leo', 'zoe', 'priya', 'lina', 'ibrahim', 'lucia', 'tom', 'sofia'], B = ['#3F9A34', OG, '#1489BF', '#8A5BE0', '#2A9A8C']; gsap.set(g, { visibility: 'hidden' }); tl.set(g, { visibility: 'visible' }, q); L.forEach((k, i) => pop(rond(g, R.ultra + `eleve-${k}.webp`, 45 + (i % 5) * 200, 380 + Math.floor(i / 5) * 200, 188, B[Math.floor(i / 5)]), q + i * .03)); frappe(T(g, '25 élèves', 130, 190, OR), w('25') - .1);
  ['terre', 'feu', 'eau', 'ether', 'air'].forEach((k, i) => tl.to([...g.querySelectorAll('.rond')].slice(i * 5, i * 5 + 5), { scale: 1.1, duration: .14, yoyo: true, repeat: 1 }, w('chacun') + i * .16));
}, 'haut', 1);

fais('duel', '#0F2A4A', (p, s, w) => {
  const t = T(p, 'On défie Riko !', 130, 138); frappe(t, w('défie') - .15); const e = tel(p, R.cap + '12-duel-manche.png', 300, 330, 480, 0, 1830 / 824); monte(e, s.d + .1, 1500); const q = w('Savoir,') - .2; tl.to(e, { scale: .8, opacity: .22, duration: .3 }, q);
  const F = [['Savoir', '#2456B8', 'Savoir,'], ['Courage', '#C0342B', 'Courage'], ['Vitesse', '#2C8A4B', 'Vitesse']].map(([x, c, m], i) => { const a = el(p, 'bulle geant', `left:120px;width:840px;top:${430 + i * 260}px;background:${c}`, x); tl.from(a, { x: i % 2 ? 1100 : -1100, duration: .4, ease: 'back.out(1.3)' }, w(m) - .15); return a; }); tape(F[1], w('choisit')); const z = w("L'eau") - .15; tl.to([...F, t, e], { opacity: 0, duration: .2 }, z - .1);
  const lutte = (a, b, x, A, Z) => { const g = el(p, 'plein'), u = rond(g, R.ultra + `element-${a}.webp`, 60, 560, 440), v = rond(g, R.ultra + `element-${b}.webp`, 580, 560, 440), h = T(g, x, 190, 128); gsap.set(g, { visibility: 'hidden' }); tl.set(g, { visibility: 'visible' }, A).set(g, { visibility: 'hidden' }, Z).from(u, { x: -700, duration: .35 }, A).from(v, { x: 700, duration: .35 }, A).to(u, { x: 190, scale: 1.25, duration: .25, ease: 'back.in(2)' }, A + .55).to(v, { scale: .35, x: 60, rotation: 40, opacity: .5, duration: .3 }, A + .78); frappe(h, A + .1); };
  lutte('eau', 'feu', "L'eau éteint<br>le feu", z, w('feu', 1) - .2); lutte('feu', 'air', "Le feu<br>réchauffe l'air", w('feu', 1) - .2, w('premier') - .2);
  const g = el(p, 'plein'), y = w('premier') - .2; gsap.set(g, { visibility: 'hidden' }); tl.set(g, { visibility: 'visible' }, y); const r = perso(g, 'riko', 290, 780, 560); monte(r, y, 900); ['', '', ''].forEach((_, i) => { const a = el(g, 't', `left:${90 + i * 300}px;width:300px;top:${i === 1 ? 430 : 480}px;font-size:290px;line-height:.95;color:${OR}`, '★'); frappe(a, w('3') - .15 + i * .14); }); frappe(T(g, '3 points', 190, 200), w('3') - .1);
});

fais('supreme', '#1A0F45', (p, s, w) => {
  const M = 'ia maths francais histoire geographie biologie chimie terre anglais espagnol art musique sport techno logique securite cuisine argent apprendre citoyennete contes monde temps emc cultures langues evar'.split(' '); const t = T(p, 'Toute une matière ?', 150, 100); pop(t, s.d + .2);
  const m = carte(p, 'magie-maths-r', 240, 400, 600); gsap.set(m, { visibility: 'hidden' }); const a = w('magique') - .35; const d = ['ultra-1-r', 'ultra-12-r', 'ultra-2-r'].map((id, i) => { const c = carte(p, id, 340, 620, 400); tl.from(c, { y: 1300, duration: .4 }, s.d + .2 + i * .12).to(c, { x: (i - 1) * 260, rotation: (i - 1) * 12, duration: .4 }, s.d + .7).to(c, { x: 0, y: -60, scale: .3, opacity: 0, duration: .3, ease: 'power2.in' }, a - .3); return c; });
  tl.set(m, { visibility: 'visible' }, a).fromTo(m, { scale: .2, rotationY: 360 }, { scale: 1, rotationY: 0, duration: .6 }, a).to(t, { opacity: 0, duration: .15 }, a - .1); const u = T(p, 'Une carte magique', 200, 112, OR); frappe(u, a + .1); const q = w('Il') - .1; tl.to([m, u], { opacity: 0, scale: .5, duration: .25 }, q);
  const GX = (i) => (i < 24 ? 55 : 301) + (i % 6) * 164, GY = (i) => 350 + Math.floor(i / 6) * 217; const G = M.map((k, i) => { const c = carte(p, `magie-${k}-r`, GX(i), GY(i), 150); pop(c, q + .05 + i * .03); return c; }); const v = T(p, '27 cartes magiques', 180, 112, OR); frappe(v, w('27.') - .1);
  const z = w('se') - .1, n = w('toutes', 1); G.forEach((c, i) => tl.to(c, { x: 540 - 75 - GX(i), y: 820 - 105 - GY(i), rotation: 360, scale: .2, opacity: 0, duration: .55, ease: 'power3.in' }, z - .75 + (i % 6) * .02)); tl.to(v, { opacity: 0, duration: .2 }, z - .4); const L = el(p, 'plein', 'background:#fff'); gsap.set(L, { opacity: 0 }); tl.to(L, { opacity: 1, duration: .12 }, z - .12).to(L, { opacity: 0, duration: .7 }, z + .05);
  const S0 = img(p, R.ultra + 'supreme-riko.webp', 'left:-60px;top:0;width:1200px;height:1920px;object-fit:cover;opacity:0'); tl.to(S0, { opacity: .35, duration: .1 }, z); const X = carte(p, SUPREME, 190, 390, 700); gsap.set(X, { visibility: 'hidden' }); tl.set(X, { visibility: 'visible' }, z).fromTo(X, { scale: .1, rotationY: 720 }, { scale: 1, rotationY: 0, duration: 1, ease: 'power3.out' }, z).to(X, { rotationY: 12, duration: .8, ease: 'sine.inOut' }, z + 1.05); frappe(T(p, 'La carte suprême', 180, 122, OR), w('suprême') - .15);
}, 'cercle', 2);

fais('rituel', OR, (p, s, w) => {
  const t = T(p, 'Le secret ?', 180, 170, N); frappe(t, s.d + .1); const q = w('jour,') - .3; tl.to(t, { opacity: 0, duration: .15 }, q - .1); [['1 jour', q, N], ['1 cours', w('cours,') - .3, '#B8382A'], ['1 jeu', w('jeu') - .3, VE]].forEach(([x, a, c], i) => frappe(T(p, x, 170 + i * 290, 300, c), a)); const r = img(p, R.renard + 'eleve-marche.webp', 'left:0;top:1010px;height:400px'); tl.fromTo(r, { x: -400 }, { x: 640, duration: s.f - s.d + .3, ease: 'none' }, s.d); tl.to(r, { y: -28, duration: .2, yoyo: true, repeat: 32, ease: 'sine.inOut' }, s.d);
});

fais('parents', VE, (p, s, w) => {
  const t = T(p, "C'est vous<br>qui décidez", 130, 140); frappe(t, w('vous') - .1); const e = tel(p, R.ecrans + 'temps.png', 290, 470, 500, -3); monte(e, s.d + .2, 1400); const B = tel(p, R.ecrans + 'bilan.png', 290, 470, 500, 3); tl.fromTo(B, { x: 1000 }, { x: 0, duration: .5 }, w('bilan') - .3).to(e, { x: -1000, duration: .4 }, w('bilan') - .3).set(B, { visibility: 'visible' }, 0);
  [['Un code à 4 chiffres', 'code', OR, N, 560], ['Une limite par jour', 'limite', OG, '#fff', 860], ['Un bilan chaque semaine', 'bilan', '#fff', VE, 1160]].forEach(([x, m, c, k, y], i) => { const b = el(p, 'bulle gros', `left:50%;top:${y}px;background:${c};color:${k};white-space:nowrap;font-size:74px`, x); gsap.set(b, { xPercent: -50, rotation: i % 2 ? 3 : -3 }); frappe(b, w(m) - .1); tl.to(b, { opacity: 0, duration: .2 }, w('Les') - .1); });
  tl.to([t, B], { opacity: 0, duration: .2 }, w('Les') - .1); const a = carte(p, 'animal-1-r', 270, 520, 540); tl.fromTo(a, { scale: 0, rotation: -200 }, { scale: 1, rotation: -3, duration: .5, ease: 'back.out(1.3)' }, w('Les') - .05); const z = T(p, "Ça ne s'achète pas.", 170, 104), y = T(p, 'Ça se mérite !', 300, 140, OR); pop(z, w("s'achètent") - .15); frappe(y, w('méritent') - .2);
});

fais('carnets', '#BFE3F5', (p, s, w) => {
  const t = T(p, 'Et sans<br>téléphone ?', 140, 160, N); frappe(t, s.d + .15); const e = tel(p, R.play + '08-accueil.png', 300, 520, 480); tl.to(e, { x: 1100, rotation: 50, duration: .5, ease: 'power3.in' }, w('continue') - .3).to(t, { opacity: 0, duration: .2 }, w('continue') - .2);
  const cah = (k, x, y, l) => { const g = el(p, 'cahier', `left:${x}px;top:${y}px;width:${l}px;height:${l * 1.4145}px`); img(g, COUV + k + '.jpg', '', 'plein'); return g; }, CL = ['cp', 'ce1', 'ce2', 'cm1', 'cm2', '6e'];
  const u = T(p, "Les carnets<br>s'impriment", 120, 132, N); pop(u, w('carnets') - .15); const a = w('classe') - .55;
  const G = CL.map((k, i) => { const x = 60 + (i % 3) * 327, y = 440 + Math.floor(i / 3) * 465, g = cah('e-' + k, x, y, 306), q = i - 2.5; tl.fromTo(g, { x: 540 - x - 153, y: 1500 }, { x: 540 - x - 153, y: 760 - y, scale: 1.35, duration: .5, ease: 'back.out(1.2)' }, w('carnets') - .35 + i * .05).to(g, { x: 540 - x - 153 + q * 118, y: 740 - y + q * q * 24, rotation: q * 11, duration: .6, ease: 'back.out(1.5)' }, w('carnets') + .25).to(g, { x: 0, y: 0, rotation: 0, scale: 1, duration: .5, ease: 'power3.inOut' }, a + i * .06); return g; });
  const v0 = T(p, 'Un par classe', 170, 140); tl.to(u, { opacity: 0, duration: .15 }, a - .05); pop(v0, a + .1); tl.to(G, { y: '-=26', duration: .16, stagger: .07, yoyo: true, repeat: 1 }, a + 1);
  const q = w('cartes') - .3; tl.to([...G, v0], { x: -1300, duration: .4, stagger: .02, ease: 'power3.in' }, q); const v = T(p, 'À découper,<br>à coller', 120, 150, OG); pop(v, w('découper') - .15); const Li = cah('livre', 250, 440, 580); tl.from(Li, { x: 1100, rotation: 25, duration: .5, ease: 'back.out(1.1)' }, q + .12);
  const K = ['animal-1-r', 'vege-1-r', 'pays-fr-r', 'ultra-1-r'].map((id, i) => { const c = carte(p, id, [45, 745, 60, 720][i], [560, 520, 1010, 990][i], 300, [-9, 8, -5, 7][i]); c.classList.add('ciseaux'); tl.from(c, { y: -1700, rotation: 60, duration: .5, ease: 'back.out(1.1)' }, q + .45 + i * .16); return c; });
  const z = w('celui', 1) - .15; tl.to([...K, Li, v], { x: 1300, duration: .35, stagger: .02, ease: 'power3.in' }, z - .1); const PA = CL.map((k, i) => { const o = [0, 1, 2, 3, 4, 5][i] - 2.5, g = cah('p-' + k, 310, 560, 460); g.style.transformOrigin = '50% 120%'; tl.fromTo(g, { y: 1500, rotation: 0 }, { y: 0, rotation: o * 9, duration: .55, ease: 'back.out(1.2)' }, z + .15 + i * .05); return g; }); const y = T(p, 'Les carnets<br>des parents', 120, 138, VE); pop(y, w('parents') - .15);
  const gr = cah('p-complet', 230, 430, 620); tl.fromTo(gr, { scale: .4, opacity: 0 }, { scale: 1, opacity: 1, duration: .45, ease: 'back.out(1.3)' }, w('réponses') - .15); tl.to(PA, { opacity: 0, duration: .25 }, w('réponses') + .1);
  const di = img(p, DIPL + '6e-grand-or.jpg', 'left:60px;top:735px;width:960px;height:679px;border-radius:14px;box-shadow:0 20px 40px #0009'); tl.fromTo(di, { y: 1200, rotation: -14 }, { y: 0, rotation: -3, duration: .45, ease: 'back.out(1.2)' }, w('comparer') - .1); const no = el(p, 'note', '', 'Bravo !'); no.style.top = '640px'; frappe(no, w('note') - .15); gsap.set(no, { rotation: 10 });
});

fais('fin', '#7FA6E8', (p, s, w) => {
  img(p, R.ultra + 'fin-ciel.webp', 'left:-700px;top:0;height:1920px'); const A = [['Apprendre.', 0], ['Jouer.', 1], ['Collectionner.', 2]]; A.forEach(([x], i) => { const e = T(p, x, 330 + i * 190, 140, i === 2 ? OR : '#fff', ''); frappe(e, w(x) - .1); tl.to(e, { opacity: 0, y: -200, duration: .2 }, w("L'école") - .2); });
  const t = T(p, "L'école<br>de Riko", 130, 200, '#fff', ''); frappe(t, w("L'école") - .1); const O = ['souris', 'ours', 'loup', 'carotte', 'faon', 'chat', 'fraise', 'mouton', 'citron', 'pomme', 'champignon', 'brocoli']; O.forEach((k, i) => { const l = i < 6 ? 0 : 1, e = perso(p, k, -20 + (i % 6) * 178, 760 + l * 190, 300); monte(e, w("L'école") + i * .05, 1200); tl.to(e, { y: -18, duration: .3, yoyo: true, repeat: 15, ease: 'sine.inOut' }, w("L'école") + 1.3 + (i % 5) * .07); });
  const r = perso(p, 'riko', 270, 950, 640); monte(r, w('Riko'), 1100); tl.to(r, { rotation: 4, duration: .35, yoyo: true, repeat: 11, ease: 'sine.inOut' }, w('Riko') + .8);
  const z = T(p, '1 jour, 1 cours', 540, 92, N, ''); pop(z, w('jour,') - .2); const q = w('commence') - .3; tl.to([z, t], { opacity: 0, duration: .15 }, q); frappe(T(p, 'On commence ?', 170, 132, '#fff', ''), q); pop(T(p, "L'école de Riko", 350, 110, OR, ''), q + .3);
}, 'cercle', 1);

if (Object.keys(TOUT).length !== SC.length) throw Error('scène oubliée'); sousTitres(17);
// Poussière d'étoiles, calculée depuis le temps
const cv = document.getElementById('cv'), g2 = cv.getContext('2d'), al = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
window.apres = (t) => { g2.clearRect(0, 0, 1080, 1920); const s = SC.findLast((x) => t >= x.d); if (!s.ciel) return; const n = s.ciel * 45; for (let i = 0; i < n; i++) { const y = 1920 - ((al(i, 1) * 1920 + t * (40 + al(i, 2) * 130 * s.ciel)) % 1960), x = al(i, 3) * 1080 + Math.sin(t * 1.3 + i) * 26, r = 2 + al(i, 4) * 6, o = .35 + .55 * Math.abs(Math.sin(t * 2.2 + i * 1.7)); g2.fillStyle = i % 3 ? `rgba(255,214,102,${o})` : `rgba(255,255,255,${o})`; g2.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, q = k % 2 ? r * .4 : r * 1.7; g2.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g2.fill(); } };
