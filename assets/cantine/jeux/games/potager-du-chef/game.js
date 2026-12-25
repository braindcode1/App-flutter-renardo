/*
 * Le Potager du Chef — puzzle d'alignement (FoodEatUp Game).
 * Grille 7 × 8 de légumes dessinés. On glisse un légume vers un voisin : 3 alignés ou plus
 * disparaissent, les autres tombent, de nouveaux arrivent, et les cascades multiplient les points.
 * 4 alignés = légume « rôti » (vide une ligne ou une colonne) ; 5 = « marmite » (retire une sorte).
 * Une commande de client, en haut, donne un gros bonus quand elle est remplie. Chrono : 90 s.
 */
(function () {
  'use strict';

  var NC = 7, NR = 8, T = 52, X0 = 13, Y0 = 186;      // colonnes, rangées, taille d'une case, coin du plateau
  var D_ECH = .16, D_EFF = .27, D_MEL = .85, GRAV = 2600;
  var NOMS = ['Tomates', 'Carottes', 'Aubergines', 'Poivrons', 'Brocolis', 'Champignons'];
  var COUL = ['#E23B2E', '#FF9A2E', '#7B3FC0', '#FFC81F', '#2F9E44', '#B9794A'];
  var PASTEL = ['#FFD3CC', '#FFE2BF', '#E4D6F8', '#FFF0AE', '#D3F0C2', '#EFE0CC'];
  var BRUN = '#482818', ROUGE = '#B91F25', VERT = '#0B6F24', ORANGE = '#FFA83F';
  var art = null;                                      // images pré-calculées (immuables, hors état de partie)

  function cx(c) { return X0 + c * T + T / 2; }
  function cy(r) { return Y0 + r * T + T / 2; }
  function cle(r, c) { return r * NC + c; }
  function toile(w, h) { var k = document.createElement('canvas'); k.width = w; k.height = h; return k; }

  /* ================= Dessin des légumes (repère −50…50) ================= */
  function trait(c, coul, ep) { c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = ep || 3; c.strokeStyle = coul; c.stroke(); }
  function degrade(c, y1, y2, a, b) { var d = c.createLinearGradient(0, y1, 0, y2); d.addColorStop(0, a); d.addColorStop(1, b); return d; }
  function reflet(c, x, y, rx, ry, rot, a) { c.save(); c.globalAlpha = a || .45; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, 6.3); c.fill(); c.restore(); }
  function feuille(c, x, y, l, rot, coul) { c.save(); c.translate(x, y); c.rotate(rot); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * .35, -l * .55, 0, -l); c.quadraticCurveTo(-l * .35, -l * .55, 0, 0); c.fillStyle = coul; c.fill(); trait(c, '#14602A', 2.2); c.restore(); }

  var LEG = [
    function tomate(c) {
      c.beginPath(); c.ellipse(0, 5, 28, 25, 0, 0, 6.3); c.fillStyle = degrade(c, -20, 30, '#FF6A4D', '#D42A1E'); c.fill(); trait(c, '#8F1710');
      reflet(c, -11, -4, 8, 5, -.5);
      c.beginPath();                                                       // calice en étoile
      for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 5 : 15; c.lineTo(Math.cos(a) * r, -15 + Math.sin(a) * r * .7); }
      c.closePath(); c.fillStyle = '#3FAE4B'; c.fill(); trait(c, '#14602A', 2.2);
      c.beginPath(); c.moveTo(0, -17); c.lineTo(3, -27); trait(c, '#14602A', 4);
    },
    function carotte(c) {
      c.save(); c.rotate(.62);
      feuille(c, -5, -22, 17, -.5, '#49B657'); feuille(c, 5, -22, 17, .5, '#49B657'); feuille(c, 0, -23, 21, 0, '#5CC96A');
      c.beginPath(); c.moveTo(-14, -20); c.quadraticCurveTo(0, -29, 14, -20); c.quadraticCurveTo(11, 12, 0, 37); c.quadraticCurveTo(-11, 12, -14, -20);
      c.fillStyle = degrade(c, -25, 36, '#FFB14A', '#F0730E'); c.fill(); trait(c, '#A84F06');
      c.beginPath(); c.moveTo(-9, -8); c.lineTo(-1, -6); c.moveTo(9, 2); c.lineTo(2, 4); c.moveTo(-6, 13); c.lineTo(0, 14.5); trait(c, '#C5620A', 2.2);
      reflet(c, -6, -14, 3, 7, .1, .4);
      c.restore();
    },
    function aubergine(c) {
      c.save(); c.rotate(-.5);
      c.beginPath(); c.moveTo(0, -20); c.bezierCurveTo(-13, -17, -27, 6, -20, 23); c.bezierCurveTo(-13, 39, 13, 39, 20, 23); c.bezierCurveTo(27, 6, 13, -17, 0, -20);
      c.fillStyle = degrade(c, -20, 36, '#9A57D6', '#4B1E7C'); c.fill(); trait(c, '#2C104E');
      reflet(c, -10, 8, 4, 12, .25, .35);
      c.beginPath(); c.moveTo(-13, -13); c.quadraticCurveTo(-6, -9, -4, -3); c.quadraticCurveTo(0, -11, 4, -3); c.quadraticCurveTo(6, -9, 13, -13); c.quadraticCurveTo(0, -30, -13, -13);
      c.fillStyle = '#3FAE4B'; c.fill(); trait(c, '#14602A', 2.2);
      c.beginPath(); c.moveTo(0, -22); c.quadraticCurveTo(1, -30, 7, -33); trait(c, '#14602A', 5);
      c.restore();
    },
    function poivron(c) {
      var lobes = [[-13, 7, 14, 23], [13, 7, 14, 23], [0, 9, 14, 24]], i;
      for (i = 0; i < 3; i++) { c.beginPath(); c.ellipse(lobes[i][0], lobes[i][1], lobes[i][2], lobes[i][3], 0, 0, 6.3); trait(c, '#9A6400', 6); }
      c.fillStyle = degrade(c, -16, 34, '#FFE04A', '#F2A400');
      for (i = 0; i < 3; i++) { c.beginPath(); c.ellipse(lobes[i][0], lobes[i][1], lobes[i][2], lobes[i][3], 0, 0, 6.3); c.fill(); }
      c.beginPath(); c.moveTo(-7, -8); c.quadraticCurveTo(-10, 10, -6, 28); c.moveTo(7, -8); c.quadraticCurveTo(10, 10, 6, 28); trait(c, 'rgba(180,110,0,.55)', 2);
      reflet(c, -17, -1, 3.5, 9, .1, .55);
      c.beginPath(); c.moveTo(-9, -13); c.quadraticCurveTo(0, -19, 9, -13); c.quadraticCurveTo(0, -9, -9, -13); c.fillStyle = '#3FAE4B'; c.fill(); trait(c, '#14602A', 2.2);
      c.beginPath(); c.moveTo(0, -15); c.quadraticCurveTo(0, -24, 6, -29); trait(c, '#14602A', 5.5);
    },
    function brocoli(c) {
      c.beginPath(); c.moveTo(-9, 0); c.lineTo(9, 0); c.quadraticCurveTo(9, 20, 13, 31); c.quadraticCurveTo(0, 36, -13, 31); c.quadraticCurveTo(-9, 20, -9, 0);
      c.fillStyle = degrade(c, 0, 34, '#B5DE7E', '#86BC55'); c.fill(); trait(c, '#3F7A22');
      var b = [[-18, -3, 13], [18, -3, 13], [0, -15, 17], [-9, 5, 11], [9, 5, 11]], i;
      for (i = 0; i < 5; i++) { c.beginPath(); c.arc(b[i][0], b[i][1], b[i][2], 0, 6.3); trait(c, '#14602A', 6); }
      c.fillStyle = degrade(c, -32, 16, '#45B85A', '#23873A');
      for (i = 0; i < 5; i++) { c.beginPath(); c.arc(b[i][0], b[i][1], b[i][2], 0, 6.3); c.fill(); }
      c.fillStyle = 'rgba(190,240,170,.55)';
      [[-21, -8, 4], [-4, -22, 5], [14, -9, 4], [4, -6, 3.5], [-10, 1, 3]].forEach(function (p) { c.beginPath(); c.arc(p[0], p[1], p[2], 0, 6.3); c.fill(); });
    },
    function champignon(c) {
      c.beginPath(); c.moveTo(-10, 0); c.lineTo(10, 0); c.quadraticCurveTo(10, 18, 14, 28); c.quadraticCurveTo(0, 35, -14, 28); c.quadraticCurveTo(-10, 18, -10, 0);
      c.fillStyle = degrade(c, 0, 32, '#FFFBF0', '#EAD9BC'); c.fill(); trait(c, '#8C6A44');
      c.beginPath(); c.moveTo(-32, 5); c.bezierCurveTo(-32, -38, 32, -38, 32, 5); c.quadraticCurveTo(0, 15, -32, 5);
      c.fillStyle = degrade(c, -30, 10, '#D79A66', '#A3643A'); c.fill(); trait(c, '#633617');
      c.fillStyle = '#FFF1DC';
      [[-15, -10, 6], [6, -18, 7], [18, -3, 4.5], [-4, 0, 3.5]].forEach(function (p) { c.beginPath(); c.arc(p[0], p[1], p[2], 0, 6.3); c.fill(); });
      reflet(c, -18, -16, 6, 3, -.7, .3);
    }
  ];

  function disque(c, coul) {                             // pastille pastel sous chaque légume
    c.beginPath(); c.arc(0, 4, 44, 0, 6.3); c.fillStyle = coul; c.fill(); c.fillStyle = 'rgba(72,40,24,.22)'; c.fill();
    var d = c.createRadialGradient(-12, -16, 4, 0, 0, 46); d.addColorStop(0, '#fff'); d.addColorStop(.55, coul); d.addColorStop(1, coul);
    c.beginPath(); c.arc(0, 0, 44, 0, 6.3); c.fillStyle = d; c.fill();
  }
  function marmite(c) {                                  // tuile spéciale « marmite »
    disque(c, '#FFE9B8');
    c.beginPath(); c.moveTo(-34, -4); c.lineTo(-41, -4); c.moveTo(34, -4); c.lineTo(41, -4); trait(c, '#2A2F3A', 9);
    c.beginPath(); c.moveTo(-30, -10); c.lineTo(30, -10); c.quadraticCurveTo(31, 30, 0, 31); c.quadraticCurveTo(-31, 30, -30, -10);
    c.fillStyle = degrade(c, -10, 31, '#5B6477', '#2A2F3A'); c.fill(); trait(c, '#161A22');
    c.beginPath(); c.ellipse(0, -10, 30, 9, 0, 0, 6.3); c.fillStyle = '#FF8A2A'; c.fill(); trait(c, '#161A22');
    COUL.forEach(function (k, i) { c.beginPath(); c.arc(-20 + i * 8, -10 + (i % 2 ? 2 : -2), 4.2, 0, 6.3); c.fillStyle = k; c.fill(); });
    reflet(c, -18, 8, 3, 10, .15, .25);
    c.beginPath(); for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 5 : 11; c.lineTo(Math.cos(a) * r, 11 + Math.sin(a) * r); }
    c.closePath(); c.fillStyle = '#FFD84A'; c.fill(); trait(c, '#9A6400', 2);
  }

  /* ================= Images pré-calculées : légumes et décor ================= */
  function fabrique() {
    var S = 156, a = { leg: [], nu: [] }, i, k, c;
    for (i = 0; i < 6; i++) {
      k = toile(S, S); c = k.getContext('2d'); c.translate(S / 2, S / 2); c.scale(S / 100, S / 100); disque(c, PASTEL[i]); LEG[i](c); a.leg.push(k);
      k = toile(S, S); c = k.getContext('2d'); c.translate(S / 2, S / 2); c.scale(S / 100, S / 100); LEG[i](c); a.nu.push(k);   // sans pastille (ticket)
    }
    k = toile(S, S); c = k.getContext('2d'); c.translate(S / 2, S / 2); c.scale(S / 100, S / 100); marmite(c); a.marmite = k;
    a.fond = decor();
    return a;
  }
  function decor() {
    var k = toile(780, 1520), c = k.getContext('2d'), r, col, i; c.scale(2, 2);
    c.fillStyle = degrade(c, 0, 760, '#FFF9EA', '#FBEBC8'); c.fillRect(0, 0, 390, 760);
    c.fillStyle = 'rgba(232,214,170,.35)';                                // semis de losanges
    for (r = 0; r < 26; r++) for (col = 0; col < 10; col++) { var x = col * 42 + (r % 2 ? 21 : 0), y = r * 30 + 8; c.beginPath(); c.moveTo(x, y - 5); c.lineTo(x + 5, y); c.lineTo(x, y + 5); c.lineTo(x - 5, y); c.fill(); }
    // plateau
    var px = 5, py = Y0 - 10, pw = 380, ph = NR * T + 20;
    FeuGame.outils.rrect(c, px, py + 7, pw, ph, 24); c.fillStyle = '#CFC29A'; c.fill();
    FeuGame.outils.rrect(c, px, py, pw, ph, 24); c.fillStyle = '#EFE8D2'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#E2D7B6'; c.stroke();
    FeuGame.outils.rrect(c, X0 - 3, Y0 - 3, NC * T + 6, NR * T + 6, 16); c.fillStyle = '#E3D9BA'; c.fill();
    for (r = 0; r < NR; r++) for (col = 0; col < NC; col++) { FeuGame.outils.rrect(c, X0 + col * T + 2, Y0 + r * T + 2, T - 4, T - 4, 12); c.fillStyle = (r + col) % 2 ? '#F8F2E0' : '#F3EBD3'; c.fill(); }
    // frise de carreaux puis comptoir en bois
    var cz = [ROUGE, ORANGE, VERT, '#2E7FB8'];
    for (i = 0; i < 28; i++) { FeuGame.outils.rrect(c, 3 + i * 14, 620, 12, 12, 3); c.fillStyle = cz[i % 4]; c.globalAlpha = .55; c.fill(); }
    c.globalAlpha = 1;
    c.fillStyle = degrade(c, 712, 760, '#C98A52', '#9C5F30'); c.fillRect(0, 712, 390, 48);
    c.fillStyle = '#E0A56B'; c.fillRect(0, 712, 390, 5); c.fillStyle = 'rgba(72,40,24,.25)'; c.fillRect(0, 717, 390, 2);
    c.strokeStyle = 'rgba(72,40,24,.22)'; c.lineWidth = 1.5;
    for (i = 0; i < 5; i++) { c.beginPath(); c.moveTo(40 + i * 82, 720); c.lineTo(34 + i * 82, 760); c.stroke(); }
    return k;
  }

  /* ================= Règles : grille, alignements, coups possibles ================= */
  function neuve(t, sp) { return { t: t, sp: sp || 0, oy: 0, vy: 0, att: 0, ecr: 0, mort: -1, nait: -1, mx: 0, my: 0, vise: false }; }
  function typeDe(tu) { return tu ? tu.t : -9; }

  /* Distribution initiale : aucun alignement, et au moins un coup possible. */
  function remplit(g) {
    var gr, r, c, t, essais = 0;
    do {
      gr = [];
      for (r = 0; r < NR; r++) {
        gr.push([]);
        for (c = 0; c < NC; c++) {
          do { t = g.irnd(0, 5); } while ((c >= 2 && gr[r][c - 1].t === t && gr[r][c - 2].t === t) || (r >= 2 && gr[r - 1][c].t === t && gr[r - 2][c].t === t));
          gr[r].push(neuve(t));
        }
      }
    } while (!coups(gr).length && ++essais < 50);
    return gr;
  }
  /* Toutes les suites de 3 légumes identiques ou plus (la marmite, t = −1, ne s'aligne pas). */
  function alignements(gr) {
    var res = [], r, c, n, t, i, cases;
    for (r = 0; r < NR; r++) for (c = 0; c < NC; c += n) {
      t = typeDe(gr[r][c]); n = 1; while (t >= 0 && c + n < NC && typeDe(gr[r][c + n]) === t) n++;
      if (n >= 3) { cases = []; for (i = 0; i < n; i++) cases.push(cle(r, c + i)); res.push({ dir: 'h', cases: cases, t: t }); }
    }
    for (c = 0; c < NC; c++) for (r = 0; r < NR; r += n) {
      t = typeDe(gr[r][c]); n = 1; while (t >= 0 && r + n < NR && typeDe(gr[r + n][c]) === t) n++;
      if (n >= 3) { cases = []; for (i = 0; i < n; i++) cases.push(cle(r + i, c)); res.push({ dir: 'v', cases: cases, t: t }); }
    }
    return res;
  }
  function aligneEn(gr, r, c) {
    var t = typeDe(gr[r][c]), n, i; if (t < 0) return false;
    n = 1; for (i = c - 1; i >= 0 && typeDe(gr[r][i]) === t; i--) n++; for (i = c + 1; i < NC && typeDe(gr[r][i]) === t; i++) n++; if (n >= 3) return true;
    n = 1; for (i = r - 1; i >= 0 && typeDe(gr[i][c]) === t; i--) n++; for (i = r + 1; i < NR && typeDe(gr[i][c]) === t; i++) n++; return n >= 3;
  }
  /* Liste des échanges valides : sert à l'indice et à décider d'un mélange. */
  function coups(gr) {
    var l = [], r, c, d, r2, c2, a, b, ok;
    for (r = 0; r < NR; r++) for (c = 0; c < NC; c++) for (d = 0; d < 2; d++) {
      r2 = r + d; c2 = c + 1 - d; if (r2 >= NR || c2 >= NC) continue;
      a = gr[r][c]; b = gr[r2][c2]; if (!a || !b) continue;
      if (a.sp === 3 || b.sp === 3) { l.push([{ r: r, c: c }, { r: r2, c: c2 }]); continue; }
      if (a.t === b.t) continue;
      gr[r][c] = b; gr[r2][c2] = a; ok = aligneEn(gr, r, c) || aligneEn(gr, r2, c2); gr[r][c] = a; gr[r2][c2] = b;
      if (ok) l.push([{ r: r, c: c }, { r: r2, c: c2 }]);
    }
    return l;
  }

  /* ================= Commandes du client ================= */
  function commande(g, no) {
    var types = g.melange([0, 1, 2, 3, 4, 5]).slice(0, no < 3 ? 2 : 3), q = [Math.min(22, 10 + 2 * no), Math.min(18, 6 + 2 * no), Math.min(14, 5 + no)];
    return { no: no, bonus: 200 + 100 * no, age: 0, fini: -1, items: types.map(function (t, i) { return { t: t, total: q[i], reste: q[i], bat: 0 }; }) };
  }
  function avancement(cmd) { var a = 0, b = 0; cmd.items.forEach(function (i) { a += i.total - i.reste; b += i.total; }); return a / b; }
  function dit(s, txt, d) { s.bulle = { txt: txt, t: d || 2.2 }; }

  /* ================= Résolution d'un coup ================= */
  function echange(g, a, b) {
    var s = g.s; if (s.phase !== 'repos' || !s.grille[a.r][a.c] || !s.grille[b.r][b.c]) return;
    s.ech = { a: a, b: b, retour: false }; s.phase = 'echange'; s.tp = 0; s.choix = null; s.indice = null; s.repos = 0; g.son('tap');
  }
  /* Suites trouvées → cases à retirer + tuiles spéciales à créer (4 = rôti, 5 = marmite). */
  function resout(g, suites, pref) {
    var set = {}, crea = {}, i;
    suites.forEach(function (su) {
      su.cases.forEach(function (k) { set[k] = 1; });
      if (su.cases.length < 4) return;
      var ou = su.cases[su.cases.length >> 1];
      if (pref) for (i = 0; i < su.cases.length; i++) if (su.cases[i] === pref[0] || su.cases[i] === pref[1]) ou = su.cases[i];
      var sp = su.cases.length >= 5 ? 3 : (su.dir === 'h' ? 1 : 2);
      if (!crea[ou] || sp === 3) crea[ou] = { k: ou, t: sp === 3 ? -1 : su.t, sp: sp };
    });
    retire(g, set, Object.keys(crea).map(function (k) { return crea[k]; }));
  }
  /* Retire les cases de `set` ; un rôti touché vide sa ligne ou sa colonne, une marmite touchée retire une sorte (réactions en chaîne). */
  function retire(g, set, creations) {
    var s = g.s, gr = s.grille, file = Object.keys(set).map(Number), vu = {}, k, r, c, tu, i, n = 0, speciaux = 0, sx = 0, sy = 0;
    function ajoute(q) { if (!set[q]) { set[q] = 1; file.push(q); } }
    while (file.length) {
      k = file.pop(); if (vu[k]) continue; vu[k] = 1; r = (k / NC) | 0; c = k % NC; tu = gr[r][c]; if (!tu) continue;
      if (tu.sp === 1) { for (i = 0; i < NC; i++) ajoute(cle(r, i)); s.fx.push({ k: 'ligne', r: r, age: 0 }); speciaux++; }
      else if (tu.sp === 2) { for (i = 0; i < NR; i++) ajoute(cle(i, c)); s.fx.push({ k: 'col', c: c, age: 0 }); speciaux++; }
      else if (tu.sp === 3) { if (!tu.vise) toutLeType(gr, plusPresent(gr), ajoute); s.fx.push({ k: 'onde', x: cx(c), y: cy(r), age: 0 }); speciaux++; }
    }
    Object.keys(set).forEach(function (q) {
      r = (q / NC) | 0; c = q % NC; tu = gr[r][c]; if (!tu || tu.mort >= 0) return;
      tu.mort = 0; n++; sx += cx(c); sy += cy(r);
      g.eclats(cx(c), cy(r), tu.t >= 0 ? [COUL[tu.t], '#fff'] : ['#FFD84A', '#FF8A2A'], 5, 150);
      if (s.cmd.fini < 0) s.cmd.items.forEach(function (it) { if (it.t === tu.t && it.reste > 0) { it.reste--; it.bat = 1; } });
    });
    if (!n) { s.phase = 'repos'; return; }
    var pts = (10 * n + 40 * speciaux) * s.cascade;      // les cascades multiplient les points
    g.gagne(pts, sx / n, sy / n);
    if (speciaux) { g.son('coupe'); g.secoue(6); g.vibre(25); }
    g.son(s.cascade >= 3 ? 'super' : s.cascade === 2 ? 'bien' : 'pop');
    creations.forEach(function (cr) { dit(s, cr.sp === 3 ? 'Une marmite !\nÉchange-la.' : 'Légume rôti !\nIl vide une rangée.'); });
    s.creations = creations; s.phase = 'efface'; s.tp = 0; s.joie = 1.2;
    // commande remplie : gros bonus, puis une nouvelle arrive
    if (s.cmd.fini < 0 && s.cmd.items.every(function (it) { return it.reste === 0; })) {
      s.cmd.fini = 0; g.gagne(s.cmd.bonus, 195, 150, '#7CFF9B'); g.son('caisse'); g.vibre(40);
      g.eclats(195, 118, [ROUGE, ORANGE, '#3FAE4B', '#FFD84A'], 34, 260); dit(s, 'Commande servie !\nBravo !', 2.6);
    }
  }
  function plusPresent(gr) { var n = [0, 0, 0, 0, 0, 0], m = 0, r, c, t; for (r = 0; r < NR; r++) for (c = 0; c < NC; c++) { t = typeDe(gr[r][c]); if (t >= 0) n[t]++; } for (t = 1; t < 6; t++) if (n[t] > n[m]) m = t; return m; }
  function toutLeType(gr, t, ajoute) { for (var r = 0; r < NR; r++) for (var c = 0; c < NC; c++) if (typeDe(gr[r][c]) === t) ajoute(cle(r, c)); }

  /* Les légumes tombent dans les trous, de nouveaux arrivent par le haut. */
  function gravite(g) {
    var gr = g.s.grille, c, r, w, tu, manque;
    for (c = 0; c < NC; c++) {
      w = NR - 1;
      for (r = NR - 1; r >= 0; r--) { tu = gr[r][c]; if (!tu) continue; if (r !== w) { gr[w][c] = tu; gr[r][c] = null; tu.oy += (r - w) * T; tu.att = (NR - 1 - w) * .012; } w--; }
      manque = w + 1;
      for (r = w; r >= 0; r--) { tu = neuve(g.irnd(0, 5)); tu.oy = -manque * T - 6; tu.att = (NR - 1 - r) * .012 + .03; gr[r][c] = tu; }
    }
  }
  /* Plus aucun coup : on remélange (avec animation) jusqu'à obtenir un plateau jouable sans alignement. */
  function remelange(g) {
    var s = g.s, gr = s.grille, tous = [], pos = [], r, c, i, essais = 0, ordre;
    for (r = 0; r < NR; r++) for (c = 0; c < NC; c++) { tous.push(gr[r][c]); pos.push({ x: cx(c), y: cy(r) }); }
    do { ordre = g.melange(tous.map(function (_, j) { return j; })); for (i = 0; i < ordre.length; i++) gr[(i / NC) | 0][i % NC] = tous[ordre[i]]; }
    while ((alignements(gr).length || !coups(gr).length) && ++essais < 200);
    if (essais >= 200) { s.grille = gr = remplit(g); for (i = 0; i < NR * NC; i++) { gr[(i / NC) | 0][i % NC].mx = 195 - pos[i].x; gr[(i / NC) | 0][i % NC].my = 394 - pos[i].y; } }
    else for (i = 0; i < ordre.length; i++) { tous[ordre[i]].mx = pos[ordre[i]].x - pos[i].x; tous[ordre[i]].my = pos[ordre[i]].y - pos[i].y; }
    s.phase = 'melange'; s.tp = 0; g.son('souffle'); dit(s, 'Plus de coup :\non remélange !', 2.4); g.flotte('On remélange !', 195, 380, '#fff', 26);
  }
  function auRepos(g) {
    var s = g.s; s.cascade = 0; s.repos = 0; s.indice = null;
    if (!coups(s.grille).length) remelange(g); else s.phase = 'repos';
  }

  /* ================= Dessin ================= */
  function dessineTuile(g, c, tu, x, y, h, luit) {
    var e = 1, rot = 0, alpha = 1, k;
    if (tu.mort >= 0) { k = Math.min(1, tu.mort / D_EFF); e = k < .3 ? 1 + .5 * k : 1.15 * (1 - (k - .3) / .7); rot = k * 1.2; alpha = 1 - k * k; }
    else if (tu.nait >= 0) e = Math.max(.01, g.ease.back(Math.min(1, tu.nait / .3)));
    if (luit) e *= 1 + .07 * Math.sin(h * 7);
    c.save(); c.translate(x, y);
    if (tu.ecr > 0) { c.translate(0, T / 2); c.scale(1 + .2 * tu.ecr, 1 - .22 * tu.ecr); c.translate(0, -T / 2); }   // écrasement à l'atterrissage
    c.scale(e, e); if (rot) c.rotate(rot); c.globalAlpha = alpha;
    var d = T - 4;
    c.drawImage(tu.sp === 3 ? art.marmite : art.leg[tu.t], -d / 2, -d / 2, d, d);
    if (tu.sp === 1 || tu.sp === 2) {                                      // rôti : anneau doré + flèches du sens
      c.lineWidth = 3.5; c.strokeStyle = '#FF7A1A'; c.beginPath(); c.arc(0, 0, d * .44, 0, 6.3); c.stroke();
      c.lineWidth = 1.5; c.strokeStyle = '#FFE27A'; c.beginPath(); c.arc(0, 0, d * .44, 0, 6.3); c.stroke();
      if (tu.sp === 2) c.rotate(Math.PI / 2);
      var o = 17 + 2.5 * Math.sin(h * 6);
      for (k = -1; k <= 1; k += 2) { c.beginPath(); c.moveTo(k * (o - 6), -7); c.lineTo(k * o + k * 3, 0); c.lineTo(k * (o - 6), 7); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#B83A00'; c.lineJoin = 'round'; c.stroke(); }
    } else if (tu.sp === 3) { c.globalAlpha = alpha * (.35 + .25 * Math.sin(h * 5)); c.lineWidth = 3; c.strokeStyle = '#FFB300'; c.beginPath(); c.arc(0, 0, d * .47, 0, 6.3); c.stroke(); }
    if (tu.mort >= 0 && tu.mort < .09) { c.globalAlpha = .7; c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, d * .44, 0, 6.3); c.fill(); }
    c.restore();
  }
  function dessinePlateau(g, c) {
    var s = g.s, gr = s.grille, h = s.horloge, r, c2, tu, x, y, k, dessus = null, e = s.ech, m = s.phase === 'melange' ? 1 - g.ease.inOut(Math.min(1, s.tp / D_MEL)) : 0;
    c.save(); c.beginPath(); c.rect(0, Y0 - 5, 390, NR * T + 10); c.clip();
    for (r = 0; r < NR; r++) for (c2 = 0; c2 < NC; c2++) {
      tu = gr[r][c2]; if (!tu) continue;
      x = cx(c2); y = cy(r) + tu.oy;
      if (m) { x += tu.mx * m + Math.sin(m * Math.PI) * 26 * Math.cos(r + c2); y += tu.my * m + Math.sin(m * Math.PI) * 26 * Math.sin(r * 2 + c2); }
      if (s.phase === 'echange') {
        k = g.ease.inOut(Math.min(1, s.tp / D_ECH));
        if (r === e.a.r && c2 === e.a.c) { dessus = { tu: tu, x: x + (cx(e.b.c) - x) * k, y: y + (cy(e.b.r) - y) * k }; continue; }
        if (r === e.b.r && c2 === e.b.c) { x += (cx(e.a.c) - x) * k; y += (cy(e.a.r) - y) * k; }
      }
      var luit = false;
      if (s.indice && g.etat === 'jeu') {                                  // indice : les deux légumes se penchent l'un vers l'autre
        var ia = s.indice[0], ib = s.indice[1], p = .5 + .5 * Math.sin(h * 5);
        if (r === ia.r && c2 === ia.c) { x += (ib.c - ia.c) * 7 * p; y += (ib.r - ia.r) * 7 * p; luit = true; }
        else if (r === ib.r && c2 === ib.c) { x -= (ib.c - ia.c) * 7 * p; y -= (ib.r - ia.r) * 7 * p; luit = true; }
      }
      if (luit) { c.save(); c.globalAlpha = .55 + .35 * Math.sin(h * 5); c.lineWidth = 4; c.strokeStyle = '#fff'; c.shadowColor = '#FFB300'; c.shadowBlur = 12; c.beginPath(); c.arc(x, y, T * .47, 0, 6.3); c.stroke(); c.restore(); }
      dessineTuile(g, c, tu, x, y, h + r * .7 + c2 * .4, luit);
    }
    if (dessus) dessineTuile(g, c, dessus.tu, dessus.x, dessus.y, h, false);
    if (s.choix) { c.lineWidth = 4; c.strokeStyle = ROUGE; c.setLineDash([9, 6]); c.lineDashOffset = -h * 30; g.rrect(c, X0 + s.choix.c * T + 2, Y0 + s.choix.r * T + 2, T - 4, T - 4, 12); c.stroke(); c.setLineDash([]); }
    // effets : rayons du rôti, onde de la marmite
    s.fx.forEach(function (f) {
      var a = 1 - f.age / .38, ep = T * (.25 + .75 * a);
      c.globalAlpha = Math.max(0, a);
      if (f.k === 'ligne') { c.fillStyle = '#FFE27A'; g.rrect(c, X0 - 3, cy(f.r) - ep / 2, NC * T + 6, ep, ep / 2); c.fill(); c.fillStyle = '#fff'; g.rrect(c, X0 - 3, cy(f.r) - ep / 5, NC * T + 6, ep / 2.5, ep / 5); c.fill(); }
      else if (f.k === 'col') { c.fillStyle = '#FFE27A'; g.rrect(c, cx(f.c) - ep / 2, Y0 - 3, ep, NR * T + 6, ep / 2); c.fill(); c.fillStyle = '#fff'; g.rrect(c, cx(f.c) - ep / 5, Y0 - 3, ep / 2.5, NR * T + 6, ep / 5); c.fill(); }
      else { c.lineWidth = 10 * a + 2; c.strokeStyle = '#FFB300'; c.beginPath(); c.arc(f.x, f.y, 20 + 260 * (1 - a), 0, 6.3); c.stroke(); }
    });
    c.globalAlpha = 1; c.restore();
  }
  function dessineMain(g, c, a, b, h) {                  // geste d'aide : une main glisse d'un légume vers son voisin
    var k = (h % 1.5) / 1.5, p = g.ease.inOut(g.clamp((k - .2) / .45, 0, 1)), x = g.lerp(cx(a.c), cx(b.c), p) + 10, y = g.lerp(cy(a.r), cy(b.r), p) + 16;
    c.save(); c.globalAlpha = k > .82 ? (1 - k) / .18 : Math.min(1, k / .12); c.translate(x, y); c.rotate(-.35); if (k < .2) c.scale(.9, .9);
    c.fillStyle = '#fff'; c.strokeStyle = BRUN; c.lineWidth = 3; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(-6, -26); c.quadraticCurveTo(0, -32, 6, -26); c.lineTo(6, -6); c.quadraticCurveTo(22, -8, 22, 6); c.lineTo(20, 22); c.quadraticCurveTo(4, 32, -10, 22); c.lineTo(-18, 4); c.quadraticCurveTo(-14, -2, -6, 6); c.closePath(); c.fill(); c.stroke();
    c.restore();
  }
  function dessineTicket(g, c) {
    var s = g.s, cmd = s.cmd, dx = 0, i, n = cmd.items.length;
    if (cmd.age < .45) dx = (1 - g.ease.back(cmd.age / .45)) * 400;
    if (cmd.fini > .55) dx = -g.ease.inOut(Math.min(1, (cmd.fini - .55) / .3)) * 420;
    c.save(); c.translate(dx, 0);
    g.rrect(c, 8, 70, 374, 100, 20); c.fillStyle = '#D9CDA6'; c.fill();
    g.rrect(c, 8, 64, 374, 100, 20); c.fillStyle = '#FFFDF6'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#EADFC0'; c.stroke();
    g.texte(c, 'COMMANDE N°' + cmd.no, 24, 82, { taille: 15, couleur: ROUGE, align: 'left' });
    g.rrect(c, 268, 71, 102, 22, 11); c.fillStyle = ORANGE; c.fill();
    g.texte(c, 'Bonus +' + cmd.bonus, 319, 83, { taille: 13, couleur: BRUN });
    var w = (354 - (n - 1) * 8) / n;
    for (i = 0; i < n; i++) {
      var it = cmd.items[i], x = 18 + i * (w + 8), y = 98, fait = it.reste === 0, e = 1 + .12 * it.bat;
      c.save(); c.translate(x + w / 2, y + 29); c.scale(e, e); c.translate(-w / 2, -29);
      g.rrect(c, 0, 0, w, 58, 16); c.fillStyle = fait ? VERT : PASTEL[it.t]; c.fill();
      c.drawImage(art.nu[it.t], 2, 5, 48, 48);
      if (fait) {
        g.texte(c, n > 2 ? 'Servi' : 'Servi !', (w + 46) / 2, 24, { taille: n > 2 ? 15 : 17, couleur: '#fff' });
        c.strokeStyle = '#B9F5C6'; c.lineWidth = 4; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo((w + 46) / 2 - 9, 42); c.lineTo((w + 46) / 2 - 2, 48); c.lineTo((w + 46) / 2 + 10, 36); c.stroke();
      } else {
        g.texte(c, String(it.reste), 54, 22, { taille: 25, couleur: BRUN, align: 'left' });
        if (n < 3) g.texte(c, NOMS[it.t].toLowerCase(), 86, 24, { taille: 12, couleur: BRUN, align: 'left', gras: false });
        g.rrect(c, 52, 40, w - 62, 9, 4.5); c.fillStyle = 'rgba(72,40,24,.16)'; c.fill();
        var p = (it.total - it.reste) / it.total; if (p > 0) { g.rrect(c, 52, 40, Math.max(9, (w - 62) * p), 9, 4.5); c.fillStyle = COUL[it.t]; c.fill(); }
      }
      c.restore();
    }
    c.restore();
  }
  function dessineCuisine(g, c) {
    var s = g.s, h = s.horloge, i, p = s.jauge, joie = s.joie > 0, by = Math.sin(h * 3) * 1.5 - (joie ? Math.abs(Math.sin(h * 11)) * 5 : 0);
    // marmite qui mijote : son niveau suit l'avancement de la commande
    c.save(); c.translate(64, 690);
    for (i = 0; i < 3; i++) { var k = (h * .5 + i / 3) % 1; c.globalAlpha = (1 - k) * .5 * (.4 + p); c.fillStyle = '#fff'; c.beginPath(); c.arc(-14 + i * 14 + Math.sin(k * 6 + i) * 5, -34 - k * 34, 5 + k * 7, 0, 6.3); c.fill(); }
    c.globalAlpha = 1; g.ombre(c, 0, 24, 46, 6, .2);
    c.beginPath(); c.moveTo(-44, -14); c.lineTo(-54, -14); c.moveTo(44, -14); c.lineTo(54, -14); trait(c, '#2A2F3A', 9);
    c.beginPath(); c.moveTo(-42, -24); c.lineTo(42, -24); c.quadraticCurveTo(44, 24, 0, 24); c.quadraticCurveTo(-44, 24, -42, -24); c.fillStyle = degrade(c, -24, 24, '#C2462C', '#8E2414'); c.fill(); trait(c, '#5A130A');
    c.beginPath(); c.ellipse(0, -24, 42, 10, 0, 0, 6.3); c.fillStyle = '#6E1B0E'; c.fill(); trait(c, '#5A130A');
    c.save(); c.beginPath(); c.ellipse(0, -24, 39, 8, 0, 0, 6.3); c.clip(); c.fillStyle = '#FFA83F'; c.fillRect(-40, -18 - 14 * p, 80, 30);
    c.fillStyle = '#FFD08A'; for (i = 0; i < 4; i++) { c.beginPath(); c.arc(-24 + i * 16, -22 - 10 * p + Math.sin(h * 4 + i * 2) * 2, 3 + (i % 2), 0, 6.3); c.fill(); } c.restore();
    reflet(c, -28, 0, 4, 13, .15, .22);
    g.texte(c, Math.round(p * 100) + ' %', 0, 3, { taille: 17, couleur: '#fff', contour: '#5A130A' });
    c.restore();
    // le chef (personnage original) : toque, moustache, foulard
    c.save(); c.translate(332, 668 + by);
    c.beginPath(); c.moveTo(-40, 48); c.quadraticCurveTo(-38, 18, 0, 18); c.quadraticCurveTo(38, 18, 40, 48); c.closePath(); c.fillStyle = '#fff'; c.fill(); trait(c, '#B8AE98');
    c.beginPath(); c.moveTo(-15, 20); c.lineTo(0, 34); c.lineTo(15, 20); c.closePath(); c.fillStyle = ROUGE; c.fill(); trait(c, '#7A1015', 2.5);
    c.beginPath(); c.arc(0, 0, 25, 0, 6.3); c.fillStyle = '#F2B98A'; c.fill(); trait(c, '#9A5F35');
    [[-17, -34, 13], [17, -34, 13], [0, -42, 17]].forEach(function (b) { c.beginPath(); c.arc(b[0], b[1], b[2], 0, 6.3); trait(c, '#B8AE98', 5); });
    c.fillStyle = '#fff'; [[-17, -34, 13], [17, -34, 13], [0, -42, 17]].forEach(function (b) { c.beginPath(); c.arc(b[0], b[1], b[2], 0, 6.3); c.fill(); });
    g.rrect(c, -24, -30, 48, 14, 5); c.fillStyle = '#fff'; c.fill(); trait(c, '#B8AE98', 2.5);
    c.fillStyle = 'rgba(226,59,46,.35)'; c.beginPath(); c.arc(-15, 7, 5, 0, 6.3); c.arc(15, 7, 5, 0, 6.3); c.fill();
    if (joie) { c.beginPath(); c.arc(-9, -2, 4.5, Math.PI, 0); c.moveTo(13.5, -2); c.arc(9, -2, 4.5, 0, Math.PI, true); trait(c, BRUN, 3); }
    else { var cl = (h % 3.4) < .12 ? .15 : 1; c.fillStyle = BRUN; c.beginPath(); c.ellipse(-9, -3, 3, 4 * cl, 0, 0, 6.3); c.ellipse(9, -3, 3, 4 * cl, 0, 0, 6.3); c.fill(); }
    c.beginPath(); c.moveTo(0, 7); c.quadraticCurveTo(-8, 3, -15, 9); c.quadraticCurveTo(-7, 14, 0, 9); c.quadraticCurveTo(7, 14, 15, 9); c.quadraticCurveTo(8, 3, 0, 7); c.fillStyle = '#5A3418'; c.fill();
    if (joie) { c.beginPath(); c.arc(0, 12, 6, .15, Math.PI - .15); c.closePath(); c.fillStyle = '#7A1015'; c.fill(); }
    c.restore();
    // bulle du chef
    if (s.bulle && g.etat === 'jeu') {
      var a = Math.min(1, s.bulle.t * 4, (s.bulle.age || 0) * 8), l = s.bulle.txt.split('\n');
      c.save(); c.globalAlpha = a; c.translate(205, 668); c.scale(.9 + .1 * a, .9 + .1 * a);
      g.rrect(c, -84, -27, 168, 54, 18); c.fillStyle = 'rgba(72,40,24,.18)'; c.translate(0, 4); c.fill(); c.translate(0, -4);
      c.beginPath(); c.moveTo(80, -8); c.lineTo(98, 0); c.lineTo(80, 10); c.closePath(); c.fillStyle = '#fff'; c.fill();
      g.rrect(c, -84, -27, 168, 54, 18); c.fill();
      for (i = 0; i < l.length; i++) g.texte(c, l[i], 0, (i - (l.length - 1) / 2) * 18 + 1, { taille: 15, couleur: BRUN });
      c.restore();
    }
  }

  /* ================= Le jeu ================= */
  FeuGame.define('potager-du-chef', {
    titre: 'Le Potager du Chef',
    genre: 'Puzzle',
    accroche: 'Aligne les légumes du potager et sers les commandes avant la fin du service.',
    regles: [
      'Glisse un légume vers son voisin pour en aligner 3 ou plus.',
      '4 alignés donnent un légume rôti, 5 une marmite : ils vident le plateau.',
      'Remplis la commande du client pour un gros bonus. Tu as 90 secondes.'
    ],
    duree: 90,
    vies: 0,
    paliers: [900, 2600, 5500],

    debut: function (g) {
      if (!art) art = fabrique();
      g.s = {
        grille: remplit(g), phase: 'repos', tp: 0, ech: null, cascade: 0, repos: 0, indice: null, aide: true,
        prise: null, choix: null, creations: [], fx: [], horloge: 0, joie: 0, jauge: 0, bulle: null, cmd: commande(g, 1)
      };
      // les légumes arrivent en pluie au début de la partie
      for (var r = 0; r < NR; r++) for (var c = 0; c < NC; c++) { var tu = g.s.grille[r][c]; if (g.etat === 'jeu') { tu.oy = -(NR * T) - 20; tu.att = (NR - 1 - r) * .045 + c * .02; } }
      if (g.etat === 'jeu') { g.s.phase = 'chute'; g.s.muet = true; dit(g.s, 'Glisse un légume\nvers son voisin.', 4); }
      g.centre('Commande 1');
    },

    avance: function (g, dt) {
      var s = g.s, gr = s.grille, r, c, tu, i, bouge;
      if (s.joie > 0) s.joie -= dt;
      if (s.bulle) { s.bulle.age = (s.bulle.age || 0) + dt; s.bulle.t -= dt; if (s.bulle.t <= 0) s.bulle = null; }
      s.jauge += (avancement(s.cmd) - s.jauge) * Math.min(1, dt * 6);
      for (i = s.fx.length - 1; i >= 0; i--) { s.fx[i].age += dt; if (s.fx[i].age >= .38) s.fx.splice(i, 1); }
      for (r = 0; r < NR; r++) for (c = 0; c < NC; c++) { tu = gr[r][c]; if (!tu) continue; if (tu.ecr > 0) tu.ecr = Math.max(0, tu.ecr - dt * 6); if (tu.nait >= 0) { tu.nait += dt; if (tu.nait > .3) tu.nait = -1; } if (tu.mort >= 0) tu.mort += dt; }

      // commande : animation d'entrée, puis remplacement quand elle est servie
      s.cmd.age += dt; s.cmd.items.forEach(function (it) { if (it.bat > 0) it.bat = Math.max(0, it.bat - dt * 5); });
      if (s.cmd.fini >= 0) { s.cmd.fini += dt; if (s.cmd.fini > .9) { s.cmd = commande(g, s.cmd.no + 1); g.niveau = s.cmd.no; g.centre('Commande ' + s.cmd.no); g.son('niveau'); } }

      if (s.phase === 'repos') {
        // après 5 s sans jouer (1 s au tout début), un coup possible se met à briller
        s.repos += dt;
        if (!s.indice && s.repos > (s.aide ? 1 : 5)) s.indice = g.pick(coups(gr)) || null;
      } else if (s.phase === 'echange') {
        s.tp += dt;
        if (s.tp >= D_ECH) {
          var a = s.ech.a, b = s.ech.b, ta = gr[a.r][a.c], tb = gr[b.r][b.c];
          gr[a.r][a.c] = tb; gr[b.r][b.c] = ta;
          if (s.ech.retour) { s.phase = 'repos'; s.repos = Math.min(s.repos, 3); }
          else if (ta.sp === 3 || tb.sp === 3) {
            // marmite échangée : elle retire tous les légumes de la sorte voisine (deux marmites : tout le plateau)
            var set = {}; s.cascade = 1; s.aide = false; ta.vise = ta.sp === 3; tb.vise = tb.sp === 3;
            set[cle(a.r, a.c)] = 1; set[cle(b.r, b.c)] = 1;
            if (ta.sp === 3 && tb.sp === 3) { for (i = 0; i < NR * NC; i++) set[i] = 1; }
            else toutLeType(gr, ta.sp === 3 ? tb.t : ta.t, function (q) { set[q] = 1; });
            g.secoue(8); retire(g, set, []);
          } else {
            var su = alignements(gr);
            if (su.length) { s.cascade = 1; s.aide = false; resout(g, su, [cle(a.r, a.c), cle(b.r, b.c)]); }
            else { s.ech.retour = true; s.tp = 0; g.son('mal'); g.vibre(20); }   // échange annulé : pas d'alignement
          }
        }
      } else if (s.phase === 'efface') {
        s.tp += dt;
        if (s.tp >= D_EFF) {
          for (r = 0; r < NR; r++) for (c = 0; c < NC; c++) if (gr[r][c] && gr[r][c].mort >= 0) gr[r][c] = null;
          s.creations.forEach(function (cr) { var n = neuve(cr.t, cr.sp); n.nait = 0; gr[(cr.k / NC) | 0][cr.k % NC] = n; g.eclats(cx(cr.k % NC), cy((cr.k / NC) | 0), ['#FFD84A', '#fff'], 8, 120); });
          if (s.creations.length) g.son('piece');
          s.creations = []; gravite(g); s.phase = 'chute';
        }
      } else if (s.phase === 'chute') {
        bouge = false; var choc = false;
        for (r = 0; r < NR; r++) for (c = 0; c < NC; c++) {
          tu = gr[r][c]; if (!tu || (tu.oy === 0 && tu.vy === 0)) continue;
          bouge = true;
          if (tu.att > 0) { tu.att -= dt; continue; }
          tu.vy += GRAV * dt; tu.oy += tu.vy * dt;
          if (tu.oy >= 0) {                                                 // atterrissage : petit rebond puis écrasement
            if (tu.vy > 330) { tu.ecr = Math.min(1, tu.vy / 1100); tu.vy = -tu.vy * .2; tu.oy = 0; choc = true; }
            else { tu.oy = 0; tu.vy = 0; }
          }
        }
        if (choc && !s.tic) { g.son('tap'); s.tic = .08; }
        if (s.tic) s.tic = Math.max(0, s.tic - dt);
        if (!bouge) {
          var suites = alignements(gr);
          if (suites.length) {
            s.cascade++;
            if (s.cascade >= 2) { g.flotte('Cascade ×' + s.cascade, 195, Y0 + 30, '#fff', 24 + Math.min(10, s.cascade * 2)); dit(s, s.cascade >= 3 ? 'Quel festival !\nPoints ×' + s.cascade : 'Belle cascade !\nPoints ×2'); }
            resout(g, suites, null);
          } else auRepos(g);
        }
      } else if (s.phase === 'melange') {
        s.tp += dt; if (s.tp >= D_MEL) { for (r = 0; r < NR; r++) for (c = 0; c < NC; c++) { gr[r][c].mx = 0; gr[r][c].my = 0; } auRepos(g); }
      }
    },

    dessine: function (g, c, dt) {
      var s = g.s; s.horloge += dt;
      c.drawImage(art.fond, 0, 0, 390, 760);
      dessineTicket(g, c);
      dessinePlateau(g, c);
      dessineCuisine(g, c);
      if (s.aide && s.indice && s.phase === 'repos' && g.etat === 'jeu') dessineMain(g, c, s.indice[0], s.indice[1], s.horloge);
    },

    /* Contrôles : glisser un légume vers un voisin, ou toucher deux légumes voisins l'un après l'autre. */
    appui: function (g, x, y) {
      var c = Math.floor((x - X0) / T), r = Math.floor((y - Y0) / T);
      g.s.prise = (c >= 0 && c < NC && r >= 0 && r < NR) ? { r: r, c: c } : null;
    },
    glisse: function (g, x, y, dx, dy) {
      var s = g.s, p = s.prise; if (!p || s.phase !== 'repos') return;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 16) return;
      var b = Math.abs(dx) > Math.abs(dy) ? { r: p.r, c: p.c + (dx > 0 ? 1 : -1) } : { r: p.r + (dy > 0 ? 1 : -1), c: p.c };
      s.prise = null;
      if (b.c >= 0 && b.c < NC && b.r >= 0 && b.r < NR) echange(g, p, b);
    },
    relache: function (g) { g.s.prise = null; },
    touche: function (g, x, y) {
      var s = g.s, c = Math.floor((x - X0) / T), r = Math.floor((y - Y0) / T);
      if (s.phase !== 'repos' || c < 0 || c >= NC || r < 0 || r >= NR) { s.choix = null; return; }
      if (s.choix && Math.abs(s.choix.r - r) + Math.abs(s.choix.c - c) === 1) echange(g, s.choix, { r: r, c: c });
      else if (s.choix && s.choix.r === r && s.choix.c === c) s.choix = null;
      else { s.choix = { r: r, c: c }; g.son('tic'); }
    }
  });
})();
