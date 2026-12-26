// Dessine dans Figma le cahier de vacances d'une classe, puis le cahier de ses parents (pages A4, 595 × 842).
// Lancé par l'outil Figma avec : figma, C (une classe de cahiers.json), IMG (nom → imageHash). Les 24 illustrations d'une
// classe sont sur une planche 4 × 6 (IMG['planche-' + classe]). Rend les pages créées et ce qui déborde.
const W = 595, H = 842, M = 34, L = W - 2 * M, BAS = 798, cle = C.cle;
const ACCENT = { cp: '#C97A00', ce1: '#DE5F0B', ce2: '#CF3535', cm1: '#1279B8', cm2: '#2B4BC0', sixieme: '#1F7A4D' }[cle];
const MAT = { francais: ['#7A4BD0', 'Français'], maths: ['#1769C2', 'Maths'], monde: ['#23804A', 'Découvrir le monde'] };
const LIEU = { 'À la mer': '#0C7F9E', 'Dans l\'eau': '#1769C2', 'Au bord de l\'eau': '#0F7D74', 'À la montagne': '#5B5BB8', 'En forêt': '#3F7D3A', 'La nuit': '#3B3A86', 'À la maison': '#C2417A', 'Au jardin': '#6B7F12' };
const BASE = { cp: 21, ce1: 20, ce2: 18, cm1: 17, cm2: 17, sixieme: 17 }[cle];
let T = BASE;
const ENCRE = '#26324A', DOUX = '#56627C', LIGNE = '#A5B0C6';
const feminin = C.vers === '6e' || C.vers === '5e', AU = feminin ? 'à la' : 'au', MON = feminin ? 'ma' : 'mon', MONDE = C.de === '6e' ? 'ma' : 'mon';
const rgb = (h) => ({ r: parseInt(h.slice(1, 3), 16) / 255, g: parseInt(h.slice(3, 5), 16) / 255, b: parseInt(h.slice(5, 7), 16) / 255 });
const plein = (h, o = 1) => [{ type: 'SOLID', color: rgb(h), opacity: o }];
const clair = (h, k) => { const c = rgb(h), f = (x) => Math.round((x * k + 1 - k) * 255).toString(16).padStart(2, '0'); return '#' + f(c.r) + f(c.g) + f(c.b); };
const debords = [];

// ———————————————————————————————————————————————— Les briques
function texte(s, { t = T, f = 'Nunito', g = 'SemiBold', c = ENCRE, l = null, a = 'LEFT', h = 1.3 } = {}) {
  const x = figma.createText();
  x.fontName = { family: f, style: g };
  x.characters = String(s).replace(/\u202f/g, '\u00a0').replace(/ → /g, ' : ').replace(/ ([?!:;»€%°])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
  x.fontSize = t; x.fills = plein(c); x.lineHeight = { unit: 'PERCENT', value: h * 100 }; x.textAlignHorizontal = a;
  if (l) { x.textAutoResize = 'HEIGHT'; x.resize(l, x.height); }
  return x;
}
const titre = (s, o = {}) => texte(s, { f: 'Baloo 2', g: 'Bold', h: 1.1, ...o });
const largeur = (x) => { const l = x.width; x.remove(); return l; };
function boite(sens, { ecart = 8, p = 0, px = p, py = p, fond, rayon = 0, l, nom = 'Bloc', trait, centre } = {}) {
  const b = figma.createFrame();
  b.name = nom; b.layoutMode = sens; b.itemSpacing = ecart; b.fills = fond ? plein(fond) : [];
  b.paddingLeft = b.paddingRight = px; b.paddingTop = b.paddingBottom = py; b.cornerRadius = rayon;
  b.primaryAxisSizingMode = 'AUTO'; b.counterAxisSizingMode = 'AUTO'; b.clipsContent = false;
  if (centre) b.counterAxisAlignItems = 'CENTER';
  if (trait) { b.strokes = plein(trait); b.strokeWeight = 1.8; }
  if (l) { b.resize(l, 10); if (sens === 'VERTICAL') { b.counterAxisSizingMode = 'FIXED'; b.primaryAxisSizingMode = 'AUTO'; } else { b.primaryAxisSizingMode = 'FIXED'; b.counterAxisSizingMode = 'AUTO'; } }
  return b;
}
const met = (p, ...e) => { for (const x of e) if (x) p.appendChild(x); return p; };
const pose = (f, x, a, b) => { f.appendChild(x); x.x = a; x.y = b; return x; };
function rect(l, h, { fond, trait, ep = 1.5, rayon = 0, tirets, nom = 'Forme' } = {}) {
  const r = figma.createRectangle(); r.name = nom; r.resize(l, h); r.cornerRadius = rayon; r.fills = fond ? plein(fond) : [];
  if (trait) { r.strokes = plein(trait); r.strokeWeight = ep; } if (tirets) r.dashPattern = tirets; return r;
}
function trace(d, { fond, trait, ep = 2, nom = 'Tracé' } = {}) {
  const v = figma.createVector(); v.name = nom; v.vectorPaths = [{ windingRule: 'NONZERO', data: d }];
  v.fills = fond ? plein(fond) : []; v.strokes = trait ? plein(trait) : []; v.strokeWeight = ep; v.strokeJoin = 'ROUND'; v.strokeCap = 'ROUND'; return v;
}
function plan(l, h, nom) { const f = figma.createFrame(); f.name = nom; f.resize(l, h); f.fills = []; f.clipsContent = false; return f; }
// Une illustration de la planche, recadrée à la bonne forme.
function scene(i, l, h, rayon = 0) {
  const r = figma.createRectangle(), a = l / h; r.name = 'Illustration ' + (i + 1); r.resize(l, h); r.cornerRadius = rayon;
  const fx = a < 1.5 ? a / 1.5 : 1, fy = a > 1.5 ? 1.5 / a : 1, e = .004;
  r.fills = [{ type: 'IMAGE', imageHash: IMG['planche-' + cle], scaleMode: 'CROP', imageTransform: [[(fx - e) / 4, 0, (i % 4 + (1 - fx) / 2 + e / 2) / 4], [0, (fy - e) / 6, (Math.floor(i / 4) + (1 - fy) * .38 + e / 2) / 6]] }];
  return r;
}
const RATIO = { riko: 560 / 240, francais: 560 / 356, maths: 560 / 281, monde: 560 / 271, coeur: 760 / 320, diplome: 760 / 478 };
function portrait(nom, d, trait) {
  const r = figma.createFrame(), l = d * .82; r.name = 'Portrait'; r.resize(d, d); r.cornerRadius = d / 2; r.clipsContent = true; r.fills = plein('#FFFFFF');
  if (trait) { r.strokes = plein(trait); r.strokeWeight = 3; }
  const im = rect(l, l * RATIO[nom], { nom: 'Image ' + nom }); im.fills = [{ type: 'IMAGE', imageHash: IMG[nom], scaleMode: 'FILL' }];
  pose(r, im, (d - l) / 2, d * .07); return r;
}
function ligne(l, h) { const b = plan(l, h, 'Ligne'), r = figma.createLine(); r.name = 'Pour écrire'; r.resize(l, 0); r.strokes = plein(LIGNE); r.strokeWeight = 1.4; r.dashPattern = [2, 3]; pose(b, r, 0, h - 2); return b; }
function pastille(s, c, d, foncee) {
  const b = boite('HORIZONTAL', { nom: 'Pastille', fond: foncee ? c : clair(c, .17), rayon: 99 });
  b.primaryAxisSizingMode = b.counterAxisSizingMode = 'FIXED'; b.resize(d, d); b.primaryAxisAlignItems = b.counterAxisAlignItems = 'CENTER';
  return met(b, titre(s, { t: d * .58, c: foncee ? '#FFFFFF' : c }));
}
const etiquette = (s, c, t = 13) => met(boite('HORIZONTAL', { px: t, py: t * .38, fond: c, rayon: 99, nom: s }), titre(s, { t, c: '#FFFFFF' }));

// ———————————————————————————————————————————————— Les schémas des exemples
function horloge(h, m, d, c) {
  const f = plan(d, d, `Horloge ${h} h ${m}`), r = d / 2, o = figma.createEllipse(); o.resize(d, d); o.fills = plein('#FFFFFF'); o.strokes = plein(c); o.strokeWeight = 3.5; o.strokeAlign = 'INSIDE'; pose(f, o, 0, 0);
  for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6, x = titre(i, { t: d * .115 }); pose(f, x, r + Math.sin(a) * r * .77 - x.width / 2, r - Math.cos(a) * r * .77 - x.height / 2); }
  const aig = (a, l, e, k) => pose(f, trace(`M 0 0 L ${Math.sin(a) * l} ${-Math.cos(a) * l}`, { trait: k, ep: e, nom: 'Aiguille' }), r + Math.min(0, Math.sin(a) * l), r + Math.min(0, -Math.cos(a) * l));
  aig((h % 12 + m / 60) * Math.PI / 6, r * .42, d * .05, ENCRE); aig(m * Math.PI / 30, r * .62, d * .032, c); return f;
}
function part(n, d, t, c) {
  const f = plan(t, t + 24, `${n}/${d}`), o = figma.createEllipse(); o.resize(t, t); o.fills = plein('#FFFFFF'); o.strokes = plein(c); o.strokeWeight = 2; pose(f, o, 0, 0);
  const p = figma.createEllipse(); p.resize(t, t); p.fills = plein(c, .55); if (n < d) p.arcData = { startingAngle: -Math.PI / 2, endingAngle: -Math.PI / 2 + 2 * Math.PI * n / d, innerRadius: 0 }; pose(f, p, 0, 0);
  for (let i = 0; i < d && d > 1; i++) { const a = i * 2 * Math.PI / d, x = Math.sin(a) * t / 2, y = -Math.cos(a) * t / 2; pose(f, trace(`M 0 0 L ${x} ${y}`, { trait: c, ep: 1.6 }), t / 2 + Math.min(0, x), t / 2 + Math.min(0, y)); }
  const e = titre(`${n}/${d}`, { t: 17, c }); pose(f, e, t / 2 - e.width / 2, t + 3); return f;
}
function figure(nom, t, c) {
  const f = plan(t + 26, t + 22, nom), D = {
    triangle: `M ${t / 2} 0 L ${t} ${t} L 0 ${t} Z`, 'triangle rectangle': `M 0 0 L ${t * 1.2} ${t} L 0 ${t} Z`, 'carré': `M 0 0 L ${t} 0 L ${t} ${t} L 0 ${t} Z`, rectangle: `M 0 0 L ${t * 1.45} 0 L ${t * 1.45} ${t * .8} L 0 ${t * .8} Z`,
    losange: `M ${t * .4} 0 L ${t * .8} ${t / 2} L ${t * .4} ${t} L 0 ${t / 2} Z`, 'parallélogramme': `M ${t * .35} 0 L ${t * 1.45} 0 L ${t * 1.1} ${t * .8} L 0 ${t * .8} Z` }[nom];
  let v; if (D) v = trace(D, { fond: clair(c, .25), trait: c, ep: 2.5 }); else { v = figma.createEllipse(); v.resize(t, t); v.fills = plein(clair(c, .25)); v.strokes = plein(c); v.strokeWeight = 2.5; }
  const e = titre(nom, { t: 13.5, c: ENCRE }), l = Math.max(v.width, e.width); f.resize(l, t + 24); pose(f, v, (l - v.width) / 2, t - v.height); pose(f, e, (l - e.width) / 2, t + 7); return f;
}
function schema(s, c, l) {
  const [k, ...a] = s, rang = (...e) => { const r = boite('HORIZONTAL', { ecart: 14, nom: 'Schéma', l, centre: true }); r.primaryAxisAlignItems = 'SPACE_EVENLY' in r ? 'CENTER' : 'CENTER'; r.itemSpacing = Math.max(10, Math.min(46, (l - e.reduce((x, y) => x + y.width, 0)) / (e.length + 1))); return met(r, ...e); };
  if (k === 'horloges') { const d = Math.min(118, (l - 12 * (a.length - 1)) / a.length); return rang(...a.map(([h, m]) => horloge(h, m, d, c))); }
  if (k === 'fractions') return rang(...a.map(([n, d]) => part(n, d, 82, c)));
  if (k === 'figures') return rang(...a.map((x) => figure(x, a.length > 3 ? 62 : 70, c)));
  if (k === 'points') { const [h, w] = a, f = plan(w * 34, h * 32, `${h} rangées de ${w}`); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const e = figma.createEllipse(); e.resize(25, 25); e.fills = plein(c, .6); e.strokes = plein(c); e.strokeWeight = 2; pose(f, e, x * 34 + 4, y * 32 + 3); } return rang(f); }
  if (k === 'carreaux') { const [w, h] = a, f = plan(w * 30, h * 30, 'Carreaux'); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) pose(f, rect(30, 30, { fond: clair(c, .22), trait: c, ep: 1.4 }), x * 30, y * 30); return rang(f); }
  if (k === 'blocs') {
    const [ce, di, un] = a, u = 9, out = [];
    for (let i = 0; i < ce; i++) { const f = plan(u * 10, u * 10, 'Centaine'); pose(f, rect(u * 10, u * 10, { fond: clair(c, .3), trait: c }), 0, 0); let d = ''; for (let j = 1; j < 10; j++) d += `M ${j * u} 0 L ${j * u} ${u * 10} M 0 ${j * u} L ${u * 10} ${j * u} `; pose(f, trace(d.trim(), { trait: c, ep: .8 }), 0, 0); out.push(f); }
    const b = plan(di * (u + 6), u * 10, 'Dizaines'); for (let i = 0; i < di; i++) { pose(b, rect(u, u * 10, { fond: clair(c, .3), trait: c }), i * (u + 6), 0); let d = ''; for (let j = 1; j < 10; j++) d += `M 0 ${j * u} L ${u} ${j * u} `; pose(b, trace(d.trim(), { trait: c, ep: .8 }), i * (u + 6), 0); } if (di) out.push(b);
    const e = plan(un * (u + 7), u * 10, 'Unités'); for (let i = 0; i < un; i++) pose(e, rect(u + 1, u + 1, { fond: clair(c, .3), trait: c }), i * (u + 7), u * 9 - 1); out.push(e); return rang(...out);
  }
  if (k === 'posee') {
    const [x, y, op, r] = a, f = plan(130, 112, 'Opération posée'), t = 25, chiffres = (n, yy) => String(n).split('').reverse().forEach((z, i) => { const e = titre(z, { t }); pose(f, e, 96 - i * 26 - e.width / 2, yy); });
    chiffres(x, 0); chiffres(y, 32); pose(f, titre(op, { t, c }), 14, 32); pose(f, rect(104, 2.5, { fond: ENCRE }), 14, 66); chiffres(r, 74);
    const m = x % 10, ret = op === '+' ? m + y % 10 : m * y; if (ret > 9) { const e = pastille(Math.floor(ret / 10), c, 19, true); pose(f, e, 46, -12); } return met(boite('VERTICAL', { l, centre: true, nom: 'Schéma', py: 9 }), f);
  }
  if (k === 'angles') return rang(...a.map((g) => {
    const f = plan(118, 98, `${g}°`), R = 74, ox = g > 90 ? 48 : 12, oy = 72, r = g * Math.PI / 180, x = Math.cos(r) * R, y = -Math.sin(r) * R;
    const arc = figma.createEllipse(); arc.resize(46, 46); arc.arcData = { startingAngle: -r, endingAngle: 0, innerRadius: 0 }; arc.fills = plein(c, .35); pose(f, arc, ox - 23, oy - 23);
    pose(f, trace(`M 0 0 L ${R * .85} 0`, { trait: ENCRE, ep: 2.6 }), ox, oy); pose(f, trace(`M ${x < 0 ? -x : 0} ${-y} L ${x < 0 ? 0 : x} 0`, { trait: ENCRE, ep: 2.6 }), ox + Math.min(0, x), oy + y);
    const e = titre(`${g}° · ${g < 90 ? 'aigu' : g > 90 ? 'obtus' : 'droit'}`, { t: 14 }); pose(f, e, 59 - e.width / 2, 80); return f;
  }));
  if (k === 'droite') {
    const [mi, ma, n, pts] = a, w = l - 50, f = plan(w, 62, 'Droite graduée'), X = (v) => (v - mi) / (ma - mi) * w, ec = (v) => String(v).replace('-', '−').replace('.', ',').replace(/(\d)(\d{3})$/, '$1\u00a0$2');
    pose(f, rect(w, 2.5, { fond: ENCRE }), 0, 32); for (let i = 0; i <= n; i++) pose(f, rect(2, i % n ? 10 : 18, { fond: ENCRE }), i * w / n - 1, i % n ? 28 : 24);
    for (const v of [mi, ma].concat(mi < 0 ? [0] : [])) { const e = titre(ec(v), { t: 14 }); pose(f, e, X(v) - e.width / 2, 45); }
    for (const v of pts) { const o = figma.createEllipse(); o.resize(13, 13); o.fills = plein(c); pose(f, o, X(v) - 6.5, 27); const e = titre(ec(v), { t: 15, c }); pose(f, e, X(v) - e.width / 2, 4); } return rang(f);
  }
  if (k === 'frise') { const r = boite('HORIZONTAL', { ecart: 5, l, nom: 'Frise' }), lc = (l - 5 * (a.length - 1)) / a.length; a.forEach((x, i) => { const b = boite('VERTICAL', { l: lc, px: 5, py: 9, fond: clair(c, .28 + .5 * i / a.length), rayon: 10, centre: true, nom: x }); met(b, titre(x, { t: 13, l: lc - 10, a: 'CENTER', c: i / a.length > .55 ? '#FFFFFF' : ENCRE })); if (i / a.length > .55) b.fills = plein(c); met(r, b); }); return r; }
  if (k === 'tableau') { const t = boite('VERTICAL', { ecart: 0, nom: 'Tableau' }); a.forEach((g, y) => { const r = boite('HORIZONTAL', { ecart: 0, nom: 'Ligne' }); g.forEach((x, i) => { const b = boite('HORIZONTAL', { fond: y === 0 || i === 0 ? clair(c, .25) : '#FFFFFF', trait: c, nom: x }); b.primaryAxisSizingMode = b.counterAxisSizingMode = 'FIXED'; b.resize((l - 20) / g.length, 32); b.primaryAxisAlignItems = b.counterAxisAlignItems = 'CENTER'; met(r, met(b, titre(x, { t: 15 }))); }); met(t, r); }); return rang(t); }
  return null;
}

// ———————————————————————————————————————————————— Les pages
let y0 = 0, col = 0, pages = [], numero = 0, pied = '';
function nouvelle(nom, fond = '#FFFFFF') {
  const f = figma.createFrame(); f.name = nom; f.resize(W, H); f.fills = plein(fond); f.clipsContent = true; f.x = col % 10 * (W + 40); f.y = y0 + Math.floor(col++ / 10) * (H + 40);
  figma.currentPage.appendChild(f); pages.push(f); return f;
}
function bas(f, no, c) { const p = pastille(String(no), c, 27, true); pose(f, p, W / 2 - 13.5, H - 36); pose(f, texte(pied, { t: 9, c: DOUX }), M, H - 29); }
// L'en-tête illustré (hauteur ajustable) ou, pour la suite d'une leçon, un simple bandeau.
function enTete(f, { t, sur, c, img, i, h = 215 }) {
  f.fills = plein(clair(c, .07));
  if (i == null) {
    pose(f, rect(W, 70, { fond: c, nom: 'Bandeau' }), 0, 0); pose(f, titre(sur, { t: 12.5, c: '#FFFFFF' }), M, 13); const n = titre(t, { t: 25, c: '#FFFFFF' }); while (n.width > L - 84) n.fontSize -= 1; pose(f, n, M, 29); pose(f, portrait(img, 66), W - M - 66, 12); return 90;
  }
  pose(f, scene(i, W, h), 0, 0);
  const b = boite('VERTICAL', { ecart: 0, px: 22, py: 9, fond: c, rayon: 22, nom: 'Titre' }); b.strokes = plein('#FFFFFF'); b.strokeWeight = 5; b.strokeAlign = 'OUTSIDE';
  const n = titre(t, { t: 28, c: '#FFFFFF' }); while (n.width > L - 134) n.fontSize -= 1;
  met(b, titre(sur, { t: 13.5, c: '#FFFFFF' }), n); pose(f, b, M, h - b.height * .55); const p = portrait(img, 82, c); pose(f, p, W - M - 82, h - 46);
  return h + b.height * .45 + 16;
}
const zoneDe = (f, y, e = 15) => { const z = boite('VERTICAL', { l: L, ecart: e, nom: 'Contenu' }); pose(f, z, M, y); return z; };
const etale = (z, max) => { const r = BAS - z.y - z.height, n = z.children.length - 1; if (r < -1) debords.push([z.parent.name, Math.round(r)]); else if (n > 0) z.itemSpacing += Math.min(max, r / n); };
const carte = (c, nom, o = {}) => boite('VERTICAL', { l: L, ecart: 7, px: 16, py: 13, fond: '#FFFFFF', rayon: 20, trait: clair(c, .35), nom, ...o });
const LC = L - 32;

// Un blanc à la fin devient une ligne pour écrire ; un blanc au milieu est élargi pour la main.
const milieu = (s) => s.replace(/\s*→?\s*……$/, (x) => (x.includes('→') ? ' :' : '')).replace(/……/g, '…………');
function exercice(b, no, c) {
  const e = carte(c, 'Exercice ' + no), h = boite('HORIZONTAL', { ecart: 9, nom: 'Titre', centre: true });
  met(e, met(h, pastille(String(no), c, 29, true), titre(b.t, { t: T + 3, c })), texte(b.c, { t: T - 2, c: DOUX, g: 'Bold', l: LC })); if (b.s) met(e, schema(b.s, c, LC));
  const d = T * 1.22, marge = d + 7, ec = 14, quiz = b.i.some((q) => q[0].includes('\n')), large = (q) => largeur(texte(milieu(q[0]))) + (/……$|=$/.test(q[0]) || !q[0].includes('……') ? 54 : 0) + marge;
  let n = b.n; if (!quiz) { const m = Math.max(...b.i.map(large)); while (n > 1 && m > (LC - ec * (n - 1)) / n) n = { 4: 2, 3: 2, 2: 1 }[n]; }
  const lc = (LC - ec * (n - 1)) / n, dedans = lc - marge, corps = boite('VERTICAL', { l: LC, ecart: 9, nom: 'Questions' });
  for (let i = 0; i < b.i.length; i += n) {
    const r = boite('HORIZONTAL', { ecart: ec, nom: 'Rangée' });
    b.i.slice(i, i + n).forEach((q, k) => {
      const cel = boite('HORIZONTAL', { ecart: 7, l: lc, nom: 'Question' }), co = boite('VERTICAL', { l: dedans, ecart: 5, nom: 'Texte' }), s = milieu(q[0]); met(cel, pastille('abcdefghijkl'[i + k], c, d));
      if (quiz) {
        const [qu, ch] = s.split('\n'); met(co, texte(qu, { l: dedans, g: 'Bold' })); const g = boite('HORIZONTAL', { ecart: 8, l: dedans, nom: 'Choix' }); g.layoutWrap = 'WRAP'; g.counterAxisSpacing = 6;
        for (const x of ch.split('·')) met(g, met(boite('HORIZONTAL', { px: 12, py: 4, rayon: 99, trait: clair(c, .5), nom: 'Choix' }), texte(x.trim(), { t: T - 1.5 }))); met(co, g);
      } else {
        const larg = largeur(texte(s)), aLaLigne = b.l > 1 || (!/……$|=$/.test(q[0]) && n === 1 && larg > dedans * .55);
        if (s.includes('…………') && !/……$/.test(q[0])) met(co, texte(s, { l: dedans }));
        else if (!aLaLigne && larg < dedans - 44) met(co, met(boite('HORIZONTAL', { ecart: 7, nom: 'Réponse' }), texte(s), ligne(Math.min(300, dedans - larg - 8), T * 1.3)));
        else { met(co, texte(s, { l: dedans })); for (let j = 0; j < Math.max(1, b.l); j++) met(co, ligne(dedans, T + 9)); }
      }
      met(r, met(cel, co));
    });
    met(corps, r);
  }
  return met(e, corps);
}
function cours(b, c) {
  const e = boite('VERTICAL', { l: L, ecart: 7, px: 16, py: 14, fond: clair(c, .17), rayon: 20, nom: 'Mini-cours' });
  met(e, met(boite('HORIZONTAL', { ecart: 10, centre: true, nom: 'Titre' }), etiquette('Je retiens', c, 13)), titre(b.t, { t: T + 5, l: LC }));
  for (const s of b.l) { const p = figma.createEllipse(); p.resize(8, 8); p.fills = plein(c); const k = boite('VERTICAL', { nom: 'Point' }); k.paddingTop = T * .42; met(e, met(boite('HORIZONTAL', { ecart: 9, nom: 'Idée' }), met(k, p), texte(s, { l: LC - 17 }))); }
  return e;
}
function exemple(b, c) {
  const e = carte(c, 'Exemple', { trait: c, ecart: 9 }); e.dashPattern = [7, 5]; met(e, etiquette('Exemple', c, 13), texte(b.e, { l: LC })); if (b.s) met(e, schema(b.s, c, LC)); return e;
}
function pourEcrire(b, no, c) {
  const e = carte(c, 'J\'écris'); met(e, met(boite('HORIZONTAL', { ecart: 9, nom: 'Titre', centre: true }), pastille(String(no), c, 29, true), titre(b.t, { t: T + 3, c })), texte(b.c, { t: T - 1, l: LC })); for (let k = 0; k < b.l + 1; k++) met(e, ligne(LC, 27)); return e;
}
function visages(c) {
  const e = boite('HORIZONTAL', { l: L, ecart: 13, px: 16, py: 8, rayon: 18, fond: clair(c, .17), centre: true, nom: 'Mon avis' }); met(e, titre('Pour moi, c\'était :', { t: 15 }));
  [['facile', 'M 0 0 C 3 5 11 5 14 0'], ['moyen', 'M 0 2 L 14 2'], ['difficile', 'M 0 4 C 3 -1 11 -1 14 4']].forEach(([m, d]) => {
    const f = plan(30, 30, m), o = figma.createEllipse(); o.resize(30, 30); o.fills = plein('#FFFFFF'); o.strokes = plein(c); o.strokeWeight = 2; pose(f, o, 0, 0); for (const x of [9, 18]) { const y = figma.createEllipse(); y.resize(3.6, 3.6); y.fills = plein(ENCRE); pose(f, y, x, 10); } pose(f, trace(d, { trait: ENCRE }), 8, m === 'facile' ? 18 : 19); met(e, f, texte(m, { t: 14 }));
  }); return e;
}
function brouillon(z, c, t = 'Ma place pour chercher, calculer ou dessiner') {
  const r = BAS - z.y - z.height - z.itemSpacing; if (r < 105) return false;
  met(z, met(boite('VERTICAL', { l: L, ecart: 6, nom: 'Brouillon' }), titre(t, { t: 15, c }), rect(L, r - 26, { fond: '#FFFFFF', trait: LIGNE, rayon: 18, tirets: [7, 6], nom: 'Pour dessiner' }))); return true;
}
// Une leçon coule sur autant de pages qu'il faut. La première image grandit pour remplir la page.
const ou = {};
function lecon(p, sur) {
  const [c, nom] = MAT[p.m], blocs = []; let no = 0;
  for (const b of p.b) { if (b.k === 'regle') { blocs.push(() => cours(b, c), () => exemple(b, c)); } else { const k = ++no; blocs.push(() => (b.k === 'libre' ? pourEcrire(b, k, c) : exercice(b, k, c))); } }
  blocs.push(() => visages(c));
  const cartes = blocs.map((f) => f()), h = cartes.map((x) => x.height), E = 15, haut1 = 215 + 16 + 28, groupes = [[]]; let reste = BAS - haut1 - 10;
  cartes.forEach((x, i) => { const g = groupes[groupes.length - 1]; if (g.length && h[i] + E > reste) { groupes.push([i]); reste = BAS - 90 - h[i]; } else { g.push(i); reste -= h[i] + (g.length > 1 ? E : 0); } });
  // Le petit avis ne reste pas seul sur une page.
  const der = groupes[groupes.length - 1]; if (groupes.length > 1 && der.length === 1 && der[0] === cartes.length - 1) { groupes.pop(); cartes.pop().remove(); }
  ou[p.i] = numero + 1;
  groupes.forEach((g, k) => {
    const tete = { t: p.t, sur: `${sur} · ${nom}`, c, img: p.m }, f = nouvelle(`${++numero} – ${p.t}`), plein_ = g.reduce((a, i) => a + h[i], 0) + E * (g.length - 1);
    if (k === 0) { const libre = BAS - plein_ - haut1 - 18; Object.assign(tete, { i: p.i, h: Math.round(Math.max(170, Math.min(385, 215 + libre))) }); } else tete.sur += ' · la suite';
    const z = zoneDe(f, enTete(f, tete), E); met(z, ...g.map((i) => cartes[i])); bas(f, numero, c); brouillon(z, c); etale(z, 24);
  });
}

// Une fiche « comment faire » : deux pages, la recette puis le carnet d'explorateur.
const ouAct = {};
function activite(a) {
  const c = LIEU[a.ou]; ouAct[a.t] = numero + 1;
  const garde = T;
  for (T = Math.min(BASE, 19); ; T -= .5) {
    const f = nouvelle(`${numero + 1} – ${a.t}`), z = zoneDe(f, enTete(f, { t: a.t, sur: `${a.ou} · ${a.d}`, c, img: 'riko', i: a.i, h: 215 }), 13);
    const m = carte(c, 'Il me faut', { ecart: 6 }); met(m, titre('Il me faut', { t: T + 2, c })); const g = boite('HORIZONTAL', { l: LC, ecart: 8, nom: 'Matériel' }); g.layoutWrap = 'WRAP'; g.counterAxisSpacing = 7;
    for (const x of a.m) met(g, met(boite('HORIZONTAL', { ecart: 7, px: 11, py: 5, rayon: 12, fond: clair(c, .12), centre: true, nom: x }), rect(14, 14, { fond: '#FFFFFF', trait: c, ep: 2, rayon: 4, nom: 'Case' }), texte(x, { t: T - 2 }))); met(z, met(m, g));
    const e = carte(c, 'Étapes', { ecart: 10 }); met(e, titre('Comment faire ?', { t: T + 2, c })); a.e.forEach((s, i) => met(e, met(boite('HORIZONTAL', { ecart: 11, nom: 'Étape ' + (i + 1) }), pastille(String(i + 1), c, 31, true), texte(s, { l: LC - 42 })))); met(z, e);
    if (z.y + z.height <= BAS || T < 12) {
      const libre = Math.floor(BAS - z.y - z.height); if (libre > 25) { for (const x of [...f.children]) if (x !== z) x.remove(); z.y = enTete(f, { t: a.t, sur: `${a.ou} · ${a.d}`, c, img: 'riko', i: a.i, h: Math.min(390, 215 + libre - 4) }); }
      bas(f, ++numero, c); etale(z, 18); break;
    }
    f.remove(); pages.pop(); col--;
  }
  T = Math.min(BASE, 19);
  const f = nouvelle(`${numero + 1} – ${a.t} (carnet)`), z = zoneDe(f, enTete(f, { t: a.t, sur: 'Mon carnet d\'explorateur', c, img: 'riko' }), 14);
  for (const [n, s, k] of [['L\'astuce de Riko', a.a, c], ['Je fais attention', a.s, '#C23B22'], ['J\'explore', a.x, '#23804A']]) met(z, met(boite('VERTICAL', { l: L, ecart: 7, px: 16, py: 12, fond: clair(k, .15), rayon: 20, nom: n }), etiquette(n, k, 13.5), texte(s, { l: LC })));
  const r = boite('HORIZONTAL', { l: L, ecart: 12, nom: 'Notes' }); for (const [n, l] of [['Le', 150], ['Avec', L - 162]]) met(r, met(boite('HORIZONTAL', { ecart: 7, nom: n }), titre(n, { t: 17, c }), ligne(l - 48, 25))); met(z, r);
  const v = visages(c); met(z, v); brouillon(z, c, 'Ma photo ou mon dessin'); z.appendChild(v); bas(f, ++numero, c); etale(z, 20); T = garde;
}
function page(t, sur, c, img, fait, { i = null, h, max = 24 } = {}) { const f = nouvelle(`${++numero} – ${t}`), z = zoneDe(f, enTete(f, { t, sur, c, img, i, h })); fait(z, c); bas(f, numero, c); etale(z, max); return f; }

// ———————————————————————————————————————————————— Les jeux, avec ou sans leur solution
function grilleMots(z, c, k, sol) {
  const g = plan(k * 11 + 20, k * 11 + 20, 'Grille'); g.fills = plein('#FFFFFF'); g.cornerRadius = 18; g.strokes = plein(c); g.strokeWeight = 2;
  if (sol) for (const m of C.grille.mots) for (let y = 0; y < 11; y++) for (let x = 0; x < 11; x++) for (const [dy, dx] of [[0, 1], [1, 0]]) if ([...m].every((q, i) => (C.grille.g[y + dy * i] || '')[x + dx * i] === q)) pose(g, rect(dx ? k * m.length - 4 : k - 4, dy ? k * m.length - 4 : k - 4, { fond: clair(c, .35), rayon: k / 2, nom: m }), 12 + x * k, 12 + y * k);
  C.grille.g.forEach((l, y) => [...l].forEach((q, x) => { const e = titre(q, { t: k * .5 }); pose(g, e, 10 + x * k + (k - e.width) / 2, 10 + y * k + (k - e.height) / 2); })); met(z, g);
}
function dessineLaby(z, c, l, sol) {
  const { l: n, h: m, m: murs, c: ch } = C.laby, k = l / n, f = plan(l, k * m, 'Labyrinthe'); let d = `M ${k} 0 L ${l} 0 L ${l} ${k * (m - 1)} M ${l - k} ${k * m} L 0 ${k * m} L 0 0 `;
  murs.forEach((r, y) => r.forEach((v, x) => { if (v & 1 && x < n - 1) d += `M ${(x + 1) * k} ${y * k} L ${(x + 1) * k} ${(y + 1) * k} `; if (v & 2 && y < m - 1) d += `M ${x * k} ${(y + 1) * k} L ${(x + 1) * k} ${(y + 1) * k} `; }));
  if (sol) { const p = ch.map(([y, x]) => [(x + .5) * k, (y + .5) * k]), x0 = Math.min(...p.map((q) => q[0])), yy = Math.min(...p.map((q) => q[1])); pose(f, trace(p.map(([x, y], i) => `${i ? 'L' : 'M'} ${x - x0} ${y - yy}`).join(' '), { trait: '#E0562B', ep: k * .3, nom: 'Chemin' }), x0, yy); }
  pose(f, trace(d.trim(), { trait: c, ep: Math.max(1.4, k * .1), nom: 'Murs' }), 0, 0); met(z, f);
}
function dessineSudoku(z, c, l, sol) {
  const { n, bl, bh, g, s } = C.sudoku, k = l / n, f = plan(l, l, 'Sudoku'); pose(f, rect(l, l, { fond: '#FFFFFF' }), 0, 0); let fin = '', gros = '';
  for (let i = 0; i <= n; i++) { const v = `M ${i * k} 0 L ${i * k} ${l} `, h = `M 0 ${i * k} L ${l} ${i * k} `; if (i % bl) fin += v; else gros += v; if (i % bh) fin += h; else gros += h; }
  pose(f, trace(fin.trim(), { trait: LIGNE, ep: 1.2 }), 0, 0); pose(f, trace(gros.trim(), { trait: c, ep: 3 }), 0, 0);
  g.forEach((r, y) => r.forEach((v, x) => { if (v || sol) { const e = titre(v || s[y][x], { t: k * .56, c: v ? ENCRE : '#E0562B' }); pose(f, e, x * k + (k - e.width) / 2, y * k + (k - e.height) / 2); } })); met(z, f);
}
const centre = (z) => { z.counterAxisAlignItems = 'CENTER'; };
const JEU = '#C2417A';
const jeux = {
  mots: () => page('Les mots cachés de l\'été', 'La pause jeux', JEU, 'coeur', (z, c) => { centre(z); met(z, texte('Trouve les huit mots, à plat ou debout, et colorie-les.', { l: L, a: 'CENTER' })); grilleMots(z, c, 45); const m = boite('HORIZONTAL', { l: L, ecart: 9, nom: 'Mots' }); m.layoutWrap = 'WRAP'; m.counterAxisSpacing = 9; m.primaryAxisAlignItems = 'CENTER'; for (const x of C.grille.mots) met(m, met(boite('HORIZONTAL', { px: 14, py: 5, rayon: 99, fond: '#FFFFFF', trait: c, nom: x }), titre(x, { t: 16, c }))); met(z, m); }),
  laby: () => page('Le grand labyrinthe', 'La pause jeux', JEU, 'coeur', (z, c) => { centre(z); met(z, texte('Aide Riko à rejoindre ses amis. Entre en haut à gauche, sors en bas à droite !', { l: L, a: 'CENTER' })); const { l, h } = C.laby, w = Math.min(L, 530 * l / h), bout = (t, a) => { const b = boite('HORIZONTAL', { l: w, nom: t }); b.primaryAxisAlignItems = a; return met(b, etiquette(t, c, 14)); }; z.itemSpacing = 9; met(z, bout('Départ', 'MIN')); dessineLaby(z, ENCRE, w); met(z, bout('Arrivée', 'MAX')); }),
  sudoku: () => page('Le sudoku de l\'été', 'La pause jeux', JEU, 'coeur', (z, c) => {
    centre(z); const { n, bl, bh } = C.sudoku; met(z, texte(`Écris les nombres de 1 à ${n}. Chaque nombre est une seule fois par ligne, par colonne et par bloc de ${bl * bh} cases.`, { l: L, a: 'CENTER' })); dessineSudoku(z, c, n === 4 ? 380 : 460);
    met(z, met(boite('VERTICAL', { l: L, ecart: 7, px: 16, py: 12, fond: clair(c, .15), rayon: 20, nom: 'Astuce' }), etiquette('L\'astuce de Riko', c, 13.5), texte('Commence par la ligne ou le bloc où il manque le moins de nombres.', { l: LC })));
  }),
  message: () => page('Le message secret', 'La pause jeux', JEU, 'coeur', (z, c) => {
    centre(z); met(z, texte('Chaque lettre est cachée par un nombre. Trouve la phrase de Riko !', { l: L, a: 'CENTER' }));
    const al = boite('HORIZONTAL', { l: L, ecart: 6, nom: 'Code' }); al.layoutWrap = 'WRAP'; al.counterAxisSpacing = 6; al.primaryAxisAlignItems = 'CENTER'; const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', code = (x) => (A.indexOf(x) * 5 + 3) % 26 + 1;
    for (const x of A) { const b = boite('VERTICAL', { l: 52, py: 5, ecart: 0, fond: '#FFFFFF', trait: clair(c, .4), rayon: 10, centre: true, nom: x }); met(al, met(b, titre(x, { t: 19 }), titre(code(x), { t: 15, c }))); } met(z, al);
    const m = boite('HORIZONTAL', { l: L, ecart: 22, nom: 'Message' }); m.layoutWrap = 'WRAP'; m.counterAxisSpacing = 14; m.primaryAxisAlignItems = 'CENTER';
    for (const mot of C.message.split(' ')) { const w = boite('HORIZONTAL', { ecart: 4, nom: 'Mot' }); for (const x of mot) met(w, met(boite('VERTICAL', { ecart: 3, centre: true, nom: 'Lettre' }), rect(31, 34, { fond: '#FFFFFF', trait: c, rayon: 7 }), titre(code(x), { t: 15, c }))); met(m, w); } met(z, m);
    const e = carte(c, 'À toi'); met(e, titre('À toi ! Écris un message secret à ta famille', { t: T - 1, c, l: LC })); for (let i = 0; i < 3; i++) met(e, ligne(LC, 32)); met(z, e);
  }),
  bingo: () => page('Le bingo de l\'explorateur', 'J\'ouvre les yeux', JEU, 'coeur', (z, c) => {
    centre(z); met(z, texte('Pendant les vacances, coche ce que tu vois. Trois cases alignées : bingo !', { l: L, a: 'CENTER' })); const g = boite('HORIZONTAL', { l: L, ecart: 11, nom: 'Bingo' }); g.layoutWrap = 'WRAP'; g.counterAxisSpacing = 11; const l = (L - 22) / 3;
    C.bingo.forEach((x, i) => { const k = [JEU, '#1769C2', '#23804A', '#C97A00'][(i + Math.floor(i / 3)) % 4], b = boite('VERTICAL', { l, ecart: 9, px: 10, py: 14, fond: clair(k, .16), rayon: 18, centre: true, nom: x }); b.primaryAxisSizingMode = 'FIXED'; b.resize(l, 124); b.primaryAxisAlignItems = 'CENTER'; met(g, met(b, rect(30, 30, { fond: '#FFFFFF', trait: k, ep: 2.5, rayon: 9, nom: 'Case' }), titre(x, { t: Math.min(T, 18), l: l - 20, a: 'CENTER' }))); }); met(z, g);
  }),
};

// ———————————————————————————————————————————————— Le cahier de l'enfant
pied = `L'école de Riko · Cahier de vacances ${C.de} vers ${C.vers}`;
{
  const f = nouvelle('1 – Couverture'); numero = 1; f.fills = [{ type: 'IMAGE', imageHash: IMG['livre-' + cle], scaleMode: 'FILL' }];
  const b = boite('VERTICAL', { l: 510, ecart: 2, px: 20, py: 14, fond: '#FFFFFF', rayon: 28, nom: 'Titre', centre: true }); met(b, titre('L\'école de Riko', { t: 17, c: ACCENT }), titre('Mon cahier de vacances', { t: 39 }), titre(`${C.de === '6e' ? 'De la' : 'Du'} ${C.de} ${AU} ${C.vers}`, { t: 27, c: ACCENT })); pose(f, b, 42, 28);
  const p = etiquette('Des leçons, des jeux et 8 aventures', ACCENT, 17); pose(f, p, 0, H - 62); p.x = (W - p.width) / 2;
}
numero = 3; // Les pages 2 (Mon année) et 3 (Mes cartes secrètes) sont faites par l'application.
let sommaire; const cS = ACCENT;
page('Bienvenue !', 'Avant de partir', cS, 'riko', (z, c) => {
  met(z, texte('Bonjour, c\'est Riko ! Dix minutes par jour, et le reste du temps, on joue.', { l: L })); sommaire = boite('VERTICAL', { l: L, ecart: 8, nom: 'Sommaire' }); met(z, sommaire);
  const s = carte(c, 'Suivi'); met(s, titre('Une étoile à colorier pour chaque leçon et chaque aventure', { t: 16, c, l: LC })); for (let k = 0; k < 2; k++) { const r = boite('HORIZONTAL', { ecart: 7.5, nom: 'Étoiles' }); for (let i = 0; i < 11; i++) { const e = figma.createStar(); e.resize(37, 37); e.innerRadius = .5; e.cornerRadius = 2; e.fills = plein('#FFFFFF'); e.strokes = plein(c); e.strokeWeight = 2; met(r, e); } met(s, r); } met(z, s);
}, { max: 0, i: 17, h: 175 });
const pageSommaire = pages[pages.length - 1];
const rev = (i) => lecon(C.pages[i], `Je révise ${MONDE} ${C.de}`), prep = (i) => lecon(C.prep[i], `Je prépare ${MON} ${C.vers}`), aventure = (i) => activite(C.act[i]);
const debutRev = numero + 1;
rev(0); aventure(0); rev(1); jeux.mots(); rev(2); aventure(1); rev(3); aventure(2); rev(4); jeux.laby();
page(`Ce qui m'attend en ${C.vers}`, 'Je découvre la suite', ACCENT, 'riko', (z, c) => {
  met(z, texte('Bravo, tu as tout révisé ! Voici ce que tu vas apprendre bientôt.', { l: L })); C.suite.forEach((s, i) => met(z, met(boite('HORIZONTAL', { l: L, ecart: 12, px: 14, py: 9, fond: '#FFFFFF', rayon: 16, trait: clair(c, .35), centre: true, nom: 'Au programme' }), pastille(String(i + 1), c, 31, true), texte(s, { t: T - 1, l: L - 71 }))));
}, { i: 22, h: 260 });
const debutPrep = numero;
prep(0); prep(1); aventure(3); prep(2); jeux.sudoku(); prep(3); aventure(4); prep(4); jeux.message(); prep(5); aventure(5); prep(6); jeux.bingo(); prep(7); aventure(6); prep(8); aventure(7);
const debutFin = numero + 1;
page('Des jeux sans rien', 'En voiture, à la plage, au camping', JEU, 'coeur', (z, c) => C.jeux.forEach(([t, s], i) => met(z, met(boite('HORIZONTAL', { l: L, ecart: 13, px: 16, py: 12, fond: '#FFFFFF', rayon: 20, trait: clair(c, .35), nom: t }), pastille(String(i + 1), c, 34, true), met(boite('VERTICAL', { l: L - 79, ecart: 3 }), titre(t, { t: T + 2, c }), texte(s, { t: T - 1, l: L - 79 }))))));
page('Les défis de l\'été', 'Je coche chaque défi réussi', JEU, 'coeur', (z, c) => C.defis.forEach((s) => met(z, met(boite('HORIZONTAL', { l: L, ecart: 14, px: 15, py: 11, fond: '#FFFFFF', rayon: 18, trait: clair(c, .35), centre: true, nom: 'Défi' }), rect(27, 27, { fond: '#FFFFFF', trait: c, ep: 2.5, rayon: 8, nom: 'Case' }), texte(s, { l: L - 71 })))));
for (const [t, q] of [['Mon plus beau jour', ['Où étais-tu ?', 'Avec qui ?', 'Qu\'as-tu découvert ?']], ['La carte postale', ['À qui écris-tu ?', 'Raconte ta plus belle aventure.']]]) page(t, 'Mon journal de vacances', '#0C7F9E', 'riko', (z, c) => {
  for (const x of q) { const e = carte(c, x); met(e, titre(x, { t: T, c })); for (let i = 0; i < (q.length > 2 ? 2 : x.startsWith('À') ? 1 : 6); i++) met(e, ligne(LC, 30)); met(z, e); } brouillon(z, c, 'Mon dessin ou ma photo');
});
{
  const f = nouvelle(`${++numero} – Diplôme`, clair(ACCENT, .18)); pose(f, rect(W - 40, H - 40, { fond: '#FFFFFF', trait: ACCENT, ep: 6, rayon: 28, nom: 'Cadre' }), 20, 20);
  const z = boite('VERTICAL', { l: 470, ecart: 13, nom: 'Diplôme', centre: true }), im = rect(180, 180 * RATIO.diplome, { nom: 'Image diplome' }); im.fills = [{ type: 'IMAGE', imageHash: IMG.diplome, scaleMode: 'FILL' }];
  met(z, titre('L\'école de Riko', { t: 19, c: ACCENT }), titre('Diplôme de vacances', { t: 43 }), im, texte('Riko félicite', { t: 19 }), ligne(340, 34), texte(`qui a terminé son cahier et ses aventures, et qui peut entrer en ${C.vers} avec le sourire !`, { t: 19, l: 430, a: 'CENTER' }), titre('Bravo, et belle rentrée !', { t: 28, c: ACCENT }));
  const s = boite('HORIZONTAL', { ecart: 40, nom: 'Signatures' }); for (const x of ['Le', 'Signature d\'un parent']) met(s, met(boite('VERTICAL', { ecart: 6 }), texte(x, { t: 14, c: DOUX }), ligne(205, 30))); met(z, s); pose(f, z, (W - 470) / 2, 0); z.y = (H - z.height) / 2;
}
// Le sommaire, une fois les pages connues.
for (const [t, s, c, l] of [['Je révise', `Ce que tu as appris en ${C.de}`, '#7A4BD0', `page ${debutRev}`], ['Je découvre la suite', `Les mini-cours de ${C.vers}, avec des exemples`, '#1769C2', `page ${debutPrep}`], ['Mes 8 aventures', C.act.map((a) => ouAct[a.t]).join(', '), '#23804A', 'pages'], ['Jeux, défis et diplôme', 'Pour finir en beauté', JEU, `page ${debutFin}`]]) {
  const r = boite('HORIZONTAL', { l: L, ecart: 12, px: 16, py: 11, fond: '#FFFFFF', rayon: 18, trait: clair(c, .4), centre: true, nom: t }); met(r, met(boite('VERTICAL', { l: L - 150, ecart: 1 }), titre(t, { t: T + 2, c }), texte(s, { t: Math.min(16, T - 2), l: L - 150 })), etiquette(l, c, 15)); met(sommaire, r);
}
{ const z = pageSommaire.children.find((x) => x.name === 'Contenu'); etale(z, 30); }
const enfant = pages.map((f) => f.id), numeros = pages.map((f) => parseInt(f.name, 10));

// ———————————————————————————————————————————————— Le cahier des parents
y0 = Math.ceil(col / 10) * (H + 40) + 120; pages = []; col = 0; numero = 1; T = 14.5; pied = `L'école de Riko · Cahier des parents ${C.de} vers ${C.vers}`; const P = '#3E4C6B';
{
  const f = nouvelle('1 – Couverture des parents', clair(ACCENT, .16)); pose(f, scene(23, W, 470), 0, 190);
  const b = boite('VERTICAL', { l: 510, ecart: 3, px: 20, py: 16, fond: '#FFFFFF', rayon: 28, nom: 'Titre', centre: true }); met(b, titre('L\'école de Riko', { t: 17, c: ACCENT }), titre('Le cahier des parents', { t: 41 }), titre(`Vacances · ${C.de === '6e' ? 'de la' : 'du'} ${C.de} ${AU} ${C.vers}`, { t: 24, c: ACCENT })); pose(f, b, 42, 34);
  const p = boite('VERTICAL', { l: 460, ecart: 7, nom: 'Contenu', centre: true }); met(p, titre('Les résultats de votre enfant, toutes les réponses,', { t: 18 }), titre('le programme des 8 semaines et les 8 aventures', { t: 18 })); pose(f, p, (W - 460) / 2, 700);
}
numero = 2; // La page 2 (les résultats de l'enfant) est faite par l'application.
const points = (z, c, t, l) => { const e = carte(c, t, { ecart: 6 }); met(e, titre(t, { t: 19, c })); for (const s of l) { const p = figma.createEllipse(); p.resize(7, 7); p.fills = plein(c); const k = boite('VERTICAL', { nom: 'Point' }); k.paddingTop = 6; met(e, met(boite('HORIZONTAL', { ecart: 9 }), met(k, p), texte(s, { l: LC - 16 }))); } met(z, e); };
page('Accompagner sans stress', 'Pour vous, les parents', P, 'riko', (z, c) => {
  points(z, c, 'Comment utiliser le cahier', ['10 minutes par jour suffisent, au moment calme de la journée. Deux jours sans cahier par semaine, c\'est très bien.', 'Laissez votre enfant lire la consigne seul, puis demandez-lui : « Qu\'est-ce qu\'on te demande ? »', 'Corrigez ensemble, juste après. Une erreur se barre d\'un trait et se refait à côté.', 'Alternez : une leçon, une aventure, un jeu. Le cahier est rangé dans cet ordre.']);
  points(z, '#23804A', 'Quand c\'est difficile', ['Revenez au cadre « Je retiens » et à l\'exemple, puis refaites l\'exemple avec d\'autres nombres ou d\'autres mots.', 'Utilisez de vrais objets : coquillages à compter, gâteau à partager, monnaie à rendre.', 'La partie « Je découvre la suite » est une première rencontre. Tout sera repris en classe : rien n\'est à savoir par cœur.']);
  points(z, '#C23B22', 'Eau, soleil et nature', ['Dans l\'eau et au bord de l\'eau, un adulte surveille sans interruption, à portée de bras pour un enfant qui ne sait pas nager.', 'Les fiches « Nager » sont des jeux pour être à l\'aise. Elles ne remplacent pas les leçons d\'un maître-nageur.', 'Pour pêcher en rivière avec un hameçon, une carte de pêche est obligatoire, même pour un enfant.', 'En cas d\'urgence : 112 (ou 114 par SMS). En mer : 196.']);
});
page('Le programme des 8 semaines', 'À votre rythme', P, 'riko', (z, c) => {
  const R = C.pages.map((p) => [p.t, ou[p.i]]), S = C.prep.map((p) => [p.t, ou[p.i]]), A = C.act.map((a) => [a.t, ouAct[a.t]]), sem = [[R[0], R[1]], [R[2], R[3]], [R[4], S[0]], [S[1], S[2]], [S[3], S[4]], [S[5], S[6]], [S[7]], [S[8]]];
  met(z, texte('Une proposition, à adapter librement à vos vacances.', { l: L })); sem.forEach((l, i) => {
    const r = boite('HORIZONTAL', { l: L, ecart: 13, px: 13, py: 6, fond: '#FFFFFF', rayon: 16, trait: clair(c, .3), centre: true, nom: 'Semaine ' + (i + 1) }), k = boite('VERTICAL', { l: L - 80, ecart: 2 }); for (const [t, n] of l) met(k, texte(`☐ ${t} · page ${n}`.replace('☐ ', ''), { t: 14, l: L - 80 })); met(k, texte(`Aventure : ${A[i][0]} · page ${A[i][1]}`, { t: 14, c: '#23804A', g: 'Bold', l: L - 80 })); met(z, met(r, pastille(String(i + 1), c, 38, true), k));
  }); z.itemSpacing = 10;
});
page('Ce qui est acquis, ce qui est à revoir', 'Le suivi', P, 'riko', (z, c) => {
  const l = [310, 72, 72, 73], rang = (v, tete, fond) => { const r = boite('HORIZONTAL', { ecart: 0, fond, nom: v[0], centre: true }); v.forEach((x, i) => { const b = boite('HORIZONTAL', { nom: 'Case', px: 8 }); b.primaryAxisSizingMode = b.counterAxisSizingMode = 'FIXED'; b.resize(l[i], 36); b.counterAxisAlignItems = 'CENTER'; if (i) b.primaryAxisAlignItems = 'CENTER'; met(b, x === '□' ? rect(17, 17, { fond: '#FFFFFF', trait: c, ep: 1.8, rayon: 5, nom: 'Case' }) : texte(x, { t: tete ? 13 : 13.5, g: tete ? 'ExtraBold' : 'SemiBold', c: tete ? '#FFFFFF' : ENCRE })); met(r, b); }); return r; };
  const t = boite('VERTICAL', { ecart: 0, rayon: 16, nom: 'Tableau' }); t.clipsContent = true; met(t, rang(['La leçon', 'Acquis', 'Presque', 'À revoir'], true, c)); [...C.pages, ...C.prep].forEach((p, i) => met(t, rang([`${p.t} (p. ${ou[p.i]})`, '□', '□', '□'], false, i % 2 ? clair(c, .1) : '#FFFFFF'))); met(z, t);
  const e = carte(c, 'Notes'); met(e, titre('Mes notes pour la rentrée', { t: 16, c })); for (let i = 0; i < 3; i++) met(e, ligne(LC, 25)); met(z, e);
}, { max: 10 });
// Les aventures, préparées d'un coup d'œil : quatre par page.
for (const k of [0, 4]) page('Préparer les 8 aventures', `Aventures ${k + 1} à ${k + 4}`, '#23804A', 'riko', (z, c) => C.act.slice(k, k + 4).forEach((a) => {
  const r = boite('HORIZONTAL', { l: L, ecart: 14, p: 12, fond: '#FFFFFF', rayon: 20, trait: clair(LIEU[a.ou], .4), nom: a.t }), b = boite('VERTICAL', { l: L - 24 - 164, ecart: 4 }); met(b, titre(a.t, { t: 17, c: LIEU[a.ou], l: L - 188 }), texte(`${a.ou} · ${a.d} · page ${ouAct[a.t]}`, { t: 12.5, c: DOUX, g: 'Bold', l: L - 188 }), texte('À préparer : ' + a.m.join(', ') + '.', { t: 13, l: L - 188 }), texte(a.s, { t: 13, c: '#B03318', l: L - 188 })); met(z, met(r, scene(a.i, 150, 112, 14), b));
}), { max: 16 });
// Les réponses coulent sur les pages nécessaires.
{
  const cartes = [...C.pages, ...C.prep].map((p) => { const c = MAT[p.m][0], e = carte(c, p.t, { ecart: 3, py: 9 }); met(e, titre(`Page ${ou[p.i]} · ${p.t}`, { t: 15.5, c })); for (const b of p.b) if (b.k === 'ex') { const s = `${b.t} : ` + b.i.map((q, i) => `${'abcdefghijkl'[i]}.\u00a0${q[1].replace(/ /g, b.i.length > 2 && q[1].length < 22 ? '\u00a0' : ' ')}`).join(' ; '), x = texte(s, { t: 13.5, l: LC }); x.setRangeFontName(0, b.t.length, { family: 'Nunito', style: 'ExtraBold' }); met(e, x); } else if (b.k === 'libre') met(e, texte(`${b.t} : votre enfant écrit librement. Relisez ensemble les majuscules, les points et les accords.`, { t: 13.5, l: LC })); return e; });
  // Les pages sont équilibrées : pas de réponse toute seule à la fin.
  const tout = cartes.reduce((a, x) => a + x.height + 11, 0);
  let nb = Math.ceil(tout / (BAS - 90));
  const compte = (m) => { let n = 1, r = m; for (const x of cartes) { if (x.height > r) { n++; r = m; } r -= x.height + 11; } return n; };
  if (compte(BAS - 90) > nb) nb++;
  let cible = tout / nb; while (compte(cible) > nb && cible < BAS - 90) cible += 8; cible = Math.min(cible, BAS - 90);
  while (cartes.length) { const g = []; let r = cible; while (cartes.length && cartes[0].height + (g.length ? 11 : 0) <= r) { r -= cartes[0].height + (g.length ? 11 : 0); g.push(cartes.shift()); } if (!g.length) { debords.push(['réponse trop longue', cartes[0].name]); g.push(cartes.shift()); } const f = nouvelle(`${++numero} – Toutes les réponses`), z = zoneDe(f, enTete(f, { t: 'Toutes les réponses', sur: 'Les résultats des exercices', c: P, img: 'maths' }), 11); met(z, ...g); bas(f, numero, P); etale(z, 20); }
}
page('Les solutions des jeux', 'Les résultats des jeux', JEU, 'coeur', (z, c) => {
  const a = boite('HORIZONTAL', { l: L, ecart: 22, nom: 'Solutions' }), b1 = boite('VERTICAL', { ecart: 7 }), b2 = boite('VERTICAL', { ecart: 7 }); met(b1, titre('Les mots cachés', { t: 17, c })); grilleMots(b1, c, 21, true); met(b2, titre('Le sudoku', { t: 17, c })); dessineSudoku(b2, c, 246, true); met(z, met(a, b1, b2));
  const { l, h } = C.laby, d = boite('HORIZONTAL', { l: L, ecart: 22, nom: 'Labyrinthe' }), g1 = boite('VERTICAL', { ecart: 7 }), g2 = boite('VERTICAL', { ecart: 7, l: 246 }); met(g1, titre('Le labyrinthe', { t: 17, c })); dessineLaby(g1, ENCRE, Math.min(251, 300 * l / h), true); met(g2, titre('Le message secret', { t: 17, c }), texte(C.message.toLowerCase().replace(/^./, (x) => x.toUpperCase()).replace('tresor', 'trésor').replace('respire a la', 'respire à la').replace('lumiere', 'lumière').replace(' c est', ', c\'est').replace('apprendre a', 'apprendre à') + '.', { t: 17, l: 246 }), texte('Le bingo, les défis et les dessins n\'ont pas de mauvaise réponse : demandez à votre enfant de raconter.', { t: 14, c: DOUX, l: 246 })); met(z, met(d, g1, g2));
});
page('Avant la rentrée', 'Le dernier regard', P, 'riko', (z, c) => {
  points(z, c, `Ce que votre enfant découvrira en ${C.vers}`, C.suite); points(z, '#23804A', 'Une semaine avant', ['Avancez le coucher de 15 minutes chaque soir.', 'Préparez ensemble le cartable et la liste des fournitures.', 'Parlez de ce qui réjouit et de ce qui inquiète : un trajet, un ami, un nouveau professeur.']);
  const e = carte(c, 'Mot'); met(e, titre('Un mot doux à lire le jour de la rentrée', { t: 18, c })); for (let i = 0; i < 5; i++) met(e, ligne(LC, 30)); met(z, e);
});
return { debords, enfant, numeros, parents: pages.map((f) => f.id), numerosParents: pages.map((f) => parseInt(f.name, 10)) };
