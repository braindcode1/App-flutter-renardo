/*
 * L'Atelier Pâtisserie — FoodEatUp Game
 * Un gâteau = 3 mini-étapes notées sur 100 : Mélange (tourner en rond à la bonne vitesse),
 * Four (toucher quand l'aiguille est dans le doré), Décoration (toucher l'emplacement qui s'allume).
 * Jamais d'échec : un gâteau rate rapporte seulement moins de points.
 * Points d'un gâteau = qualité moyenne × rapidité (de ×0,6 à ×1,5).
 */
(function () {
  'use strict';

  var CX = 195, BOL_Y = 368, BOL_R = 118, GAT_Y = 496, HG = 120, PAS = 56, VMAX = 13;
  var P = {
    creme: '#FFF5F2', peche: '#FDE8DF', rose: '#F9A8C9', roseF: '#F472B6', framb: '#8E3A59',
    menthe: '#A7F3D0', mentheF: '#6EC6A8', lilas: '#DDD0FB', lilasF: '#C4B5FD',
    beurre: '#FDE68A', beurreF: '#FBBF24', blanc: '#FFFFFF', brun: '#3B1F1A'
  };
  var RECETTES = [
    { nom: 'Fraisier nuage', glace: '#F9A8C9', fonce: '#F472B6', fruit: 'fraise' },
    { nom: 'Douceur menthe', glace: '#A7F3D0', fonce: '#6EC6A8', fruit: 'myrtille' },
    { nom: 'Rêve lilas', glace: '#DDD0FB', fonce: '#B9A5F5', fruit: 'cerise' },
    { nom: 'Soleil citron', glace: '#FDE68A', fonce: '#F7C948', fruit: 'fraise' }
  ];
  var CLIENTS = [
    { type: 'ours', poil: '#D2A679', clair: '#F8E6CF', fonce: '#A9794B' },
    { type: 'chat', poil: '#C3B4F0', clair: '#F3EEFF', fonce: '#9A86D8' },
    { type: 'renard', poil: '#F5A963', clair: '#FFF3E4', fonce: '#D9803A' },
    { type: 'panda', poil: '#FFFFFF', clair: '#FFFFFF', fonce: '#5B4A58' }
  ];
  var CUISSON = { pale: '#F9E8C2', dore: '#EDBE7A', brule: '#8A5A3A' };

  /* ---------- Petits outils ---------- */
  var cacheHex = {};
  function rvb(h) { if (!cacheHex[h]) { var n = parseInt(h.slice(1), 16); cacheHex[h] = [n >> 16, (n >> 8) & 255, n & 255]; } return cacheHex[h]; }
  function mix(a, b, t) { var x = rvb(a), y = rvb(b); t = t < 0 ? 0 : (t > 1 ? 1 : t); return 'rgb(' + Math.round(x[0] + (y[0] - x[0]) * t) + ',' + Math.round(x[1] + (y[1] - x[1]) * t) + ',' + Math.round(x[2] + (y[2] - x[2]) * t) + ')'; }
  function couleurNote(n) { return n >= 85 ? P.mentheF : (n >= 55 ? P.beurreF : P.roseF); }
  function motNote(n) { return n >= 85 ? 'Parfait !' : (n >= 55 ? 'Bien !' : (n > 0 ? 'Pas mal !' : 'Oups !')); }
  function etoile(c, x, y, r, rot) {
    c.beginPath();
    for (var i = 0; i < 10; i++) { var a = (rot || 0) - Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .48 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
    c.closePath();
  }
  function emplacement(i) { return { x: CX + (i - 2) * PAS, y: GAT_Y - HG - 6 }; }

  /* ---------- Déroulé d'une commande ---------- */
  function nouvelleCommande(g) {
    var s = g.s; s.n++; g.niveau = Math.min(8, s.n);
    var r; do { r = g.pick(RECETTES); } while (r === s.recette); s.recette = r;
    s.client = CLIENTS[(s.n - 1 + s.decalClient) % CLIENTS.length];
    s.notes = [null, null, null]; s.cuisson = 'dore'; s.decors = [null, null, null, null, null]; s.humeur = 0;
    va(g, 'commande');
    if (g.etat === 'jeu') { g.centre('Gâteau ' + s.n); if (s.n > 1) g.son('pop'); }
  }
  function va(g, phase) {
    var s = g.s, niv = g.niveau; s.phase = phase; s.tp = 0; s.fini = false; s.attente = 0;
    if (phase === 'melange') {
      s.debutGateau = g.t;
      var l = Math.max(1.7, 2.7 - .14 * niv);               // la zone verte rétrécit avec le niveau
      s.mel = { prog: 0, vit: 0, acc: 0, ang: -1.1, rot: 0, qIn: 0, qAll: 0, dernier: null, tRemue: 0, sonT: 0, etT: 0, t: 0, zmin: 6.4 - l, zmax: 6.4 + l, limite: 10 };
    } else if (phase === 'four') {
      s.four = { p: 0, v: Math.min(.85, .4 + .055 * niv), zc: g.rnd(.56, .78), hw: Math.max(.05, .105 - .008 * niv), arret: false };
    } else if (phase === 'decor') {
      s.dec = { ordre: g.melange([0, 1, 2, 3, 4]), k: 0, t: 0, T: Math.max(.75, 1.2 - .055 * niv), pause: .35, notes: [], presse: 0, rate: -1 };
    } else if (phase === 'resultat') {
      var n = Math.round((s.notes[0] + s.notes[1] + s.notes[2]) / 3);
      var d = g.t - s.debutGateau, rap = g.clamp(1 - (d - 10) / 14, 0, 1);
      // Score = qualité × rapidité. Un gâteau sans aucune note (joueur inactif) ne rapporte rien.
      var pts = n > 0 ? Math.round(n * (.6 + .9 * rap)) : 0;
      s.res = { note: n, et: n >= 85 ? 3 : (n >= 55 ? 2 : (n > 0 ? 1 : 0)), pts: pts, mult: .6 + .9 * rap, donne: false };
      s.humeur = n >= 85 ? 2 : (n >= 55 ? 1 : 0);
      g.son(n >= 85 ? 'super' : (n >= 55 ? 'bien' : 'pop'));
      if (n >= 55) g.eclats(CX, 300, [P.rose, P.menthe, P.lilas, P.beurre], n >= 85 ? 34 : 16, 260);
    }
  }
  function finEtape(g, i, note, x, y) {
    var s = g.s; s.notes[i] = note; s.fini = true; s.attente = .7;
    s.verdict = { mot: motNote(note), note: note, x: x, y: y, t0: s.horloge };      // bandeau de note de l'étape
    g.son(note >= 85 ? 'super' : (note >= 55 ? 'bien' : 'pop'));
    if (note >= 55) g.eclats(x, y, [P.beurre, P.rose, P.menthe, '#fff'], note >= 85 ? 22 : 10, 200);
    g.vibre(note >= 85 ? 25 : 10);
  }

  /* ---------- Logique des 3 étapes ---------- */
  function avanceMelange(g, dt) {
    var s = g.s, m = s.mel; if (s.fini) { m.vit *= Math.max(0, 1 - dt * 5); m.rot += m.vit * dt * .5; return; }
    m.t += dt;
    var inst = Math.min(22, m.acc / Math.max(dt, .008)); m.acc = 0;
    m.vit += (inst - m.vit) * Math.min(1, dt * 3.8);          // vitesse lissée (le doigt n'est jamais régulier)
    m.rot += m.vit * dt * .5;
    var remue = m.vit > 1.4, zone = m.vit >= m.zmin && m.vit <= m.zmax;
    var presque = m.vit >= m.zmin - .7 && m.vit <= m.zmax + .7;      // petite tolérance pour la note
    m.tRemue = remue ? m.tRemue + dt : 0;
    // La pâte monte vite dans la zone verte, très lentement sinon (trop lent ou trop vite = grumeaux).
    if (zone) m.prog += dt / 2.4; else if (remue) m.prog += dt / 8;
    if (remue && m.tRemue > .45) { m.qAll += dt; if (presque) m.qIn += dt; }   // la mise en route ne compte pas
    if (remue) { m.sonT -= dt; if (m.sonT <= 0) { m.sonT = .32; g.son(zone ? 'tic' : 'souffle'); } }
    m.etT -= dt;
    if (m.etT <= 0 && remue) {
      m.etT = .22; var a = g.rnd(0, 6.28);
      if (zone) g.eclats(CX + Math.cos(a) * 60, BOL_Y + Math.sin(a) * 60, ['#fff', P.beurre, P.menthe], 2, 70);
      else if (m.vit > m.zmax) g.eclats(CX + Math.cos(a) * 100, BOL_Y + Math.sin(a) * 100, '#F7D98B', 3, 150);
    }
    if (m.prog >= 1) { m.prog = 1; finEtape(g, 0, Math.round(45 + 55 * m.qIn / Math.max(.01, m.qAll)), CX, BOL_Y - 10); }
    else if (m.t > m.limite) finEtape(g, 0, m.prog < .03 ? 0 : Math.round(m.prog * 50), CX, BOL_Y - 10);
  }
  function noteFour(f, p) {
    var d = Math.abs(p - f.zc);
    if (d <= f.hw * .4) return 100;
    if (d <= f.hw) return Math.round(100 - 30 * (d - f.hw * .4) / (f.hw * .6));
    return Math.max(15, Math.round(65 - (d - f.hw) * 200));
  }
  function avanceFour(g, dt) {
    var s = g.s, f = s.four; if (s.fini || s.tp < .5) return;
    f.p += f.v * dt;
    s.cuisson = f.p < f.zc - f.hw ? 'pale' : (f.p > f.zc + f.hw ? 'brule' : 'dore');
    if (f.p >= 1) { f.p = 1; s.cuisson = 'brule'; f.arret = true; finEtape(g, 1, 0, CX, 330); g.son('souffle'); }  // sans toucher : trop cuit, 0 point, on continue
  }
  function sortDuFour(g) {
    var s = g.s, f = s.four; if (s.fini || s.tp < .5 || f.arret) return;
    f.arret = true; g.son('caisse');
    finEtape(g, 1, noteFour(f, f.p), CX, 330);
  }
  function avanceDecor(g, dt) {
    var s = g.s, d = s.dec; if (s.fini) return;
    if (d.presse > 0) d.presse -= dt;
    if (d.pause > 0) { d.pause -= dt; return; }
    d.t += dt;
    if (d.t >= d.T) { d.notes.push(0); d.rate = d.ordre[d.k]; suivantDecor(g); }   // emplacement manqué : pas de décor, 0 pour celui-ci
  }
  function suivantDecor(g) {
    var s = g.s, d = s.dec; d.k++; d.t = 0; d.pause = .16;
    if (d.k >= 5) { var tot = 0; for (var i = 0; i < 5; i++) tot += d.notes[i]; finEtape(g, 2, Math.round(tot / 5), CX, GAT_Y - 150); }
  }
  function toucheDecor(g, x, y) {
    var s = g.s, d = s.dec; if (s.fini || d.pause > 0) return;
    var e0 = emplacement(0); if (Math.abs(y - e0.y) > 95) return;
    var i = Math.round((x - CX) / PAS) + 2; if (i < 0 || i > 4 || Math.abs(x - emplacement(i).x) > 36) return;
    var cible = d.ordre[d.k];
    if (i !== cible) { g.son('tap'); return; }
    var f = d.t / d.T, n = f < .5 ? Math.round(55 + 45 * f / .5) : 100;   // juste quand le cercle se referme = 100
    d.notes.push(n); d.presse = .18;
    s.decors[i] = { type: i % 2 === 0 ? 'creme' : s.recette.fruit, t0: s.horloge };
    var e = emplacement(i);
    g.son(n >= 95 ? 'piece' : 'pop'); g.vibre(10);
    g.eclats(e.x, e.y - 10, n >= 95 ? ['#fff', P.beurre, s.recette.glace] : ['#fff'], n >= 95 ? 10 : 5, 130);
    g.flotte(n >= 95 ? 'Top !' : 'Joli', e.x, e.y - 44, n >= 95 ? '#FFE9A8' : '#fff', 18);
    suivantDecor(g);
  }

  /* ---------- Dessin : décor ---------- */
  function degrades(g, c) {
    var s = g.s, d = {};
    d.mur = c.createLinearGradient(0, 0, 0, 600); d.mur.addColorStop(0, '#FFF7F4'); d.mur.addColorStop(1, '#FBDDD6');
    d.plan = c.createLinearGradient(0, 596, 0, 760); d.plan.addColorStop(0, '#E7DDFD'); d.plan.addColorStop(.12, '#D3C4FA'); d.plan.addColorStop(1, '#B9A5F0');
    d.pate = c.createRadialGradient(CX - 30, BOL_Y - 40, 10, CX, BOL_Y, 104); d.pate.addColorStop(0, '#FFF6CF'); d.pate.addColorStop(1, '#F8DE8E');
    d.bol = c.createRadialGradient(CX, BOL_Y, 96, CX, BOL_Y, BOL_R + 4); d.bol.addColorStop(0, '#F3E3EA'); d.bol.addColorStop(.5, '#FFFFFF'); d.bol.addColorStop(1, '#F6D5E0');
    d.four = c.createLinearGradient(0, 176, 0, 548); d.four.addColorStop(0, '#BFF5DC'); d.four.addColorStop(1, '#8FD9BD');
    d.vitre = c.createLinearGradient(0, 266, 0, 470); d.vitre.addColorStop(0, '#5E3350'); d.vitre.addColorStop(.6, '#9A4B55'); d.vitre.addColorStop(1, '#F59E6C');
    d.bouton = c.createLinearGradient(0, 0, 0, 40); d.bouton.addColorStop(0, '#F9A8C9'); d.bouton.addColorStop(1, '#F472B6');
    s.gr = d;
  }
  function fond(g, c) {
    var s = g.s, i;
    c.fillStyle = s.gr.mur; c.fillRect(0, 0, 390, 610);
    c.fillStyle = 'rgba(249,168,201,.16)';                      // pois du papier peint
    for (i = 0; i < 60; i++) { var px = (i % 6) * 70 + ((i / 6 | 0) % 2 ? 35 : 0), py = 20 + (i / 6 | 0) * 60; c.beginPath(); c.arc(px, py, 5, 0, 6.28); c.fill(); }
    // guirlande de fanions
    c.strokeStyle = 'rgba(142,58,89,.35)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-5, 152); c.quadraticCurveTo(195, 178, 395, 152); c.stroke();
    var cols = [P.rose, P.menthe, P.lilasF, P.beurre];
    for (i = 0; i < 9; i++) {
      var fx = 18 + i * 44, t = fx / 390, fy = 152 + 26 * 2 * t * (1 - t) + 1, bal = Math.sin(s.horloge * 2 + i) * 2;
      c.fillStyle = cols[i % 4]; c.beginPath(); c.moveTo(fx - 11, fy); c.lineTo(fx + 11, fy); c.lineTo(fx + bal, fy + 22); c.closePath(); c.fill();
    }
    // soubassement à festons, pour donner de la profondeur au mur
    c.fillStyle = 'rgba(249,168,201,.2)'; c.fillRect(0, 548, 390, 50);
    for (i = 0; i < 10; i++) { c.beginPath(); c.arc(19.5 + i * 39, 548, 19.5, Math.PI, 0); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,.5)'; for (i = 0; i < 10; i++) { c.beginPath(); c.arc(19.5 + i * 39, 540, 2.5, 0, 6.28); c.fill(); }
    // plan de travail
    g.ombre(c, CX, 600, 220, 10, .08);
    c.fillStyle = s.gr.plan; c.fillRect(0, 596, 390, 164);
    c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(0, 596, 390, 5);
  }
  function carte(g, c, x, y, w, h, r) {
    c.save(); c.shadowColor = 'rgba(142,58,89,.18)'; c.shadowBlur = 14; c.shadowOffsetY = 5;
    c.fillStyle = '#fff'; g.rrect(c, x, y, w, h, r); c.fill(); c.restore();
  }

  /* ---------- Dessin : client (animal rond, 4 espèces) ---------- */
  function client(g, c, x, y, r, cl, humeur, t) {
    c.save(); c.translate(x, y + Math.sin(t * 2.4) * r * .03);
    if (humeur >= 2) c.rotate(Math.sin(t * 9) * .06);
    var oy = -r * .72, ox = r * .68;
    // oreilles
    for (var k = -1; k <= 1; k += 2) {
      if (cl.type === 'chat' || cl.type === 'renard') {
        var gh = cl.type === 'renard' ? 1.25 : 1;
        c.fillStyle = cl.type === 'renard' ? cl.poil : cl.poil; c.beginPath(); c.moveTo(k * r * .28, -r * .78); c.lineTo(k * r * .86, -r * (.95 + .25 * gh)); c.lineTo(k * r * .95, -r * .3); c.closePath(); c.fill();
        c.fillStyle = cl.type === 'renard' ? '#5B3A2E' : '#F9C6DA'; c.beginPath(); c.moveTo(k * r * .5, -r * .76); c.lineTo(k * r * .8, -r * (.82 + .2 * gh)); c.lineTo(k * r * .84, -r * .5); c.closePath(); c.fill();
      } else {
        c.fillStyle = cl.type === 'panda' ? cl.fonce : cl.poil; c.beginPath(); c.arc(k * ox, oy, r * .32, 0, 6.28); c.fill();
        c.fillStyle = cl.type === 'panda' ? '#7A6676' : cl.clair; c.beginPath(); c.arc(k * ox, oy, r * .17, 0, 6.28); c.fill();
      }
    }
    // tête
    c.fillStyle = cl.poil; c.beginPath(); c.ellipse(0, 0, r, r * .92, 0, 0, 6.28); c.fill();
    if (cl.type === 'panda') { c.strokeStyle = '#E9DDE4'; c.lineWidth = Math.max(1.5, r * .04); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.ellipse(-r * .3, -r * .52, r * .42, r * .2, -.4, 0, 6.28); c.fill();
    // museau / joues
    if (cl.type === 'renard') { c.fillStyle = cl.clair; c.beginPath(); c.ellipse(-r * .45, r * .32, r * .5, r * .42, .3, 0, 6.28); c.ellipse(r * .45, r * .32, r * .5, r * .42, -.3, 0, 6.28); c.fill(); }
    else if (cl.type !== 'panda') { c.fillStyle = cl.clair; c.beginPath(); c.ellipse(0, r * .34, r * .46, r * .36, 0, 0, 6.28); c.fill(); }
    if (cl.type === 'panda') { c.fillStyle = cl.fonce; c.beginPath(); c.ellipse(-r * .36, -r * .06, r * .21, r * .27, .35, 0, 6.28); c.ellipse(r * .36, -r * .06, r * .21, r * .27, -.35, 0, 6.28); c.fill(); }
    c.fillStyle = 'rgba(249,130,170,.5)'; c.beginPath(); c.ellipse(-r * .62, r * .26, r * .17, r * .11, 0, 0, 6.28); c.ellipse(r * .62, r * .26, r * .17, r * .11, 0, 0, 6.28); c.fill();
    // yeux
    var clign = (t % 3.4) > 3.25;
    c.strokeStyle = cl.type === 'panda' ? '#fff' : P.brun; c.fillStyle = cl.type === 'panda' ? '#fff' : P.brun; c.lineWidth = Math.max(2, r * .07); c.lineCap = 'round';
    for (k = -1; k <= 1; k += 2) {
      if (humeur >= 2 || clign) { c.beginPath(); c.arc(k * r * .36, -r * .02, r * .12, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
      else { c.beginPath(); c.arc(k * r * .36, -r * .06, r * .09, 0, 6.28); c.fill(); c.save(); c.fillStyle = cl.type === 'panda' ? P.brun : '#fff'; c.beginPath(); c.arc(k * r * .36 + r * .03, -r * .09, r * .035, 0, 6.28); c.fill(); c.restore(); }
    }
    // truffe + bouche
    c.fillStyle = cl.type === 'chat' ? '#F28BB0' : P.brun; c.beginPath(); c.ellipse(0, r * .2, r * .1, r * .07, 0, 0, 6.28); c.fill();
    c.strokeStyle = P.brun; c.lineWidth = Math.max(1.8, r * .055);
    if (humeur >= 2) { c.fillStyle = '#B84A62'; c.beginPath(); c.arc(0, r * .36, r * .2, 0, Math.PI); c.closePath(); c.fill(); c.fillStyle = '#F7A1B5'; c.beginPath(); c.ellipse(0, r * .5, r * .1, r * .05, 0, 0, 6.28); c.fill(); }
    else { c.beginPath(); c.arc(0, r * .3, r * (humeur >= 1 ? .2 : .13), .15 * Math.PI, .85 * Math.PI); c.stroke(); }
    c.restore();
  }

  /* ---------- Dessin : décors et gâteau ---------- */
  function decor(c, type, x, y, k) {
    c.save(); c.translate(x, y); c.scale(k, k);
    if (type === 'creme') {
      c.fillStyle = '#fff'; c.strokeStyle = '#F3C9D8'; c.lineWidth = 1.5;
      var e = [[0, -6, 16, 8], [0, -15, 12, 7], [0, -23, 7, 5.5]];
      for (var i = 0; i < 3; i++) { c.beginPath(); c.ellipse(e[i][0], e[i][1], e[i][2], e[i][3], 0, 0, 6.28); c.fill(); c.stroke(); }
      c.beginPath(); c.moveTo(-3, -27); c.quadraticCurveTo(0, -37, 4, -27); c.fill(); c.stroke();
    } else if (type === 'fraise') {
      c.fillStyle = '#F0506E'; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-20, -8, -17, -31, 0, -27); c.bezierCurveTo(17, -31, 20, -8, 0, 0); c.fill();
      c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(-6, -19, 3, 5, .4, 0, 6.28); c.fill();
      c.fillStyle = '#FFE38A'; [[-5, -10], [4, -13], [0, -6], [7, -20], [-2, -21]].forEach(function (p) { c.beginPath(); c.arc(p[0], p[1], 1.1, 0, 6.28); c.fill(); });
      c.fillStyle = '#5DBB8A'; c.beginPath(); c.moveTo(0, -25); c.lineTo(-10, -33); c.lineTo(-2, -30); c.lineTo(0, -37); c.lineTo(2, -30); c.lineTo(10, -33); c.closePath(); c.fill();
    } else if (type === 'myrtille') {
      [[-8, -9, 9], [8, -8, 8.5], [0, -19, 8.5]].forEach(function (p) {
        c.fillStyle = '#6676D8'; c.beginPath(); c.arc(p[0], p[1], p[2], 0, 6.28); c.fill();
        c.fillStyle = '#3F4CA8'; c.beginPath(); c.arc(p[0] + 1, p[1] - 2, 2.2, 0, 6.28); c.fill();
        c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.arc(p[0] - 3, p[1] - 3, 2, 0, 6.28); c.fill();
      });
    } else {
      c.strokeStyle = '#5DBB8A'; c.lineWidth = 2.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -20); c.quadraticCurveTo(2, -34, 11, -37); c.stroke();
      c.fillStyle = '#E23E57'; c.beginPath(); c.arc(0, -12, 12.5, 0, 6.28); c.fill();
      c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(-5, -17, 3, 4.5, .5, 0, 6.28); c.fill();
    }
    c.restore();
  }
  /* Gâteau vu de face, base au point (x, y). Largeur 300 à l'échelle 1 ; les 5 emplacements sont sur le dessus. */
  function gateau(g, c, x, y, k, o) {
    var s = g.s, rec = o.rec, i;
    c.save(); c.translate(x, y); c.scale(k, k);
    // présentoir
    g.ombre(c, 0, 30, 130, 8, .12);
    c.fillStyle = '#F3E6EE'; g.rrect(c, -26, 4, 52, 20, 6); c.fill();
    c.fillStyle = '#E8D5E2'; g.rrect(c, -52, 18, 104, 9, 4); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, 3, 176, 13, 0, 0, 6.28); c.fill();
    c.strokeStyle = '#EAD7E3'; c.lineWidth = 2; c.stroke();
    // génoise
    var ge = CUISSON[o.cuisson];
    c.fillStyle = ge; g.rrect(c, -150, -HG, 300, HG, 22); c.fill();
    c.fillStyle = 'rgba(0,0,0,.07)'; g.rrect(c, -150, -22, 300, 22, 14); c.fill();
    c.fillStyle = '#FFFDF8'; c.fillRect(-150, -HG * .42, 300, 10);
    c.fillStyle = rec.fonce; c.fillRect(-150, -HG * .42 + 10, 300, 3);                              // couche de crème
    c.fillStyle = 'rgba(255,255,255,.22)'; g.rrect(c, -142, -HG + 8, 26, HG - 18, 12); c.fill();
    if (o.cuisson === 'brule') { c.fillStyle = 'rgba(40,20,10,.25)'; for (i = 0; i < 7; i++) { c.beginPath(); c.arc(-120 + i * 40, -26 + (i % 2) * 10, 5, 0, 6.28); c.fill(); } }
    // glaçage avec coulures
    c.fillStyle = rec.glace; c.beginPath(); var gy = -HG + 30, gt = -HG - 6;
    c.moveTo(-150, gy); c.lineTo(-150, gt + 24); c.quadraticCurveTo(-150, gt, -126, gt); c.lineTo(126, gt); c.quadraticCurveTo(150, gt, 150, gt + 24); c.lineTo(150, gy);
    var co = [20, 34, 14, 40, 22, 30, 12, 26];
    for (i = 0; i < 8; i++) { var x1 = 150 - i * 37.5, x2 = x1 - 37.5, h = gy + co[i] * .7; c.bezierCurveTo(x1 - 4, h + 14, x2 + 4, h + 14, x2, gy); }
    c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-124, gt + 9); c.lineTo(-60, gt + 9); c.moveTo(-44, gt + 9); c.lineTo(-30, gt + 9); c.stroke();
    c.fillStyle = rec.fonce; for (i = 0; i < 9; i++) { c.beginPath(); c.arc(-128 + i * 32, gt + 20 + (i % 3) * 5, 2.4, 0, 6.28); c.fill(); }   // vermicelles
    // décors posés
    for (i = 0; i < 5; i++) {
      var d = o.decors && o.decors[i]; if (!d) continue;
      var a = Math.min(1, (s.horloge - d.t0) / .3);
      decor(c, d.type, (i - 2) * PAS, gt + 2, g.ease.back(a));
    }
    c.restore();
  }

  /* ---------- Dessin : main d'aide ---------- */
  function main(g, c, x, y, p) {
    if (p > 0) { c.strokeStyle = 'rgba(142,58,89,' + (1 - p) + ')'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 10 + p * 16, 0, 6.28); c.stroke(); }
    c.save(); c.translate(x, y + (p > 0 && p < .4 ? 3 : 0)); c.rotate(-.35);
    c.fillStyle = '#fff'; c.strokeStyle = P.framb; c.lineWidth = 2.5; c.lineJoin = 'round';
    g.rrect(c, -13, 22, 32, 28, 11); c.fill(); c.stroke();
    g.rrect(c, -7, -2, 14, 36, 7); c.fill(); c.stroke();
    c.fillRect(-5.6, 23, 11.2, 12);
    c.restore();
  }

  /* ---------- Scènes ---------- */
  function sceneCommande(g, c) {
    var s = g.s, a = g.ease.out(Math.min(1, s.tp / .45)), ab = g.ease.back(Math.min(1, s.tp / .5));
    // client derrière le plan de travail
    var cy = 470 + (1 - a) * 90;
    c.fillStyle = s.recette.glace; c.beginPath(); c.ellipse(CX, cy + 150, 96, 100, 0, 0, 6.28); c.fill();          // corps
    c.fillStyle = '#fff'; g.rrect(c, CX - 40, cy + 86, 80, 60, 14); c.fill();                                          // serviette
    c.fillStyle = s.recette.fonce; c.beginPath(); c.moveTo(CX, cy + 122); c.bezierCurveTo(CX - 18, cy + 108, CX - 8, cy + 96, CX, cy + 106); c.bezierCurveTo(CX + 8, cy + 96, CX + 18, cy + 108, CX, cy + 122); c.fill();
    client(g, c, CX, cy, 82, s.client, 1, s.horloge);
    // bulle
    c.save(); c.translate(CX, 268); c.scale(.6 + .4 * ab, .6 + .4 * ab); c.globalAlpha = Math.min(1, .3 + a);
    carte(g, c, -150, -74, 300, 132, 26);
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-16, 54); c.lineTo(0, 78); c.lineTo(16, 54); c.closePath(); c.fill();
    gateau(g, c, -84, 30, .34, { cuisson: 'dore', rec: s.recette, decors: s.modele });
    g.texte(c, 'Je voudrais un', 52, -36, { taille: 14, couleur: P.framb, gras: false });
    var mots = s.recette.nom.split(' ');
    g.texte(c, mots[0], 52, -10, { taille: 23, couleur: P.brun });
    g.texte(c, mots.slice(1).join(' '), 52, 16, { taille: 23, couleur: s.recette.fonce, contour: '#fff', epaisseur: 3 });
    g.texte(c, 's\'il te plaît !', 52, 40, { taille: 13, couleur: P.framb, gras: false });
    c.restore();
  }
  function sceneMelange(g, c) {
    var s = g.s, m = s.mel, i, zone = m.vit >= m.zmin && m.vit <= m.zmax && !s.fini;
    var k = .7 + .3 * g.ease.back(Math.min(1, s.tp / .4));
    c.save(); c.translate(CX, BOL_Y); c.scale(k, k); c.translate(-CX, -BOL_Y);
    // anneau de progression
    c.lineCap = 'round'; c.lineWidth = 12; c.strokeStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(CX, BOL_Y, BOL_R + 24, 0, 6.28); c.stroke();
    if (m.prog > 0) {
      var fin = -Math.PI / 2 + m.prog * 6.283;
      c.strokeStyle = P.roseF; c.beginPath(); c.arc(CX, BOL_Y, BOL_R + 24, -Math.PI / 2, fin); c.stroke();
      if (m.prog > .34) { c.strokeStyle = P.lilasF; c.beginPath(); c.arc(CX, BOL_Y, BOL_R + 24, -Math.PI / 2 + 2.1, fin); c.stroke(); }
      if (m.prog > .67) { c.strokeStyle = P.mentheF; c.beginPath(); c.arc(CX, BOL_Y, BOL_R + 24, -Math.PI / 2 + 4.2, fin); c.stroke(); }
    }
    // bol
    g.ombre(c, CX, BOL_Y + 14, BOL_R + 6, BOL_R + 2, .1);
    if (zone) { c.save(); c.shadowColor = P.mentheF; c.shadowBlur = 26; c.fillStyle = '#fff'; c.beginPath(); c.arc(CX, BOL_Y, BOL_R, 0, 6.28); c.fill(); c.restore(); }
    c.fillStyle = s.gr.bol; c.beginPath(); c.arc(CX, BOL_Y, BOL_R + 2, 0, 6.28); c.fill();
    c.fillStyle = s.gr.pate; c.beginPath(); c.arc(CX, BOL_Y, 102, 0, 6.28); c.fill();
    // tourbillon de pâte
    c.save(); c.beginPath(); c.arc(CX, BOL_Y, 102, 0, 6.28); c.clip();
    c.translate(CX, BOL_Y); c.rotate(m.rot);
    c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 7; c.lineCap = 'round';
    for (i = 0; i < 3; i++) { c.rotate(2.094); c.beginPath(); for (var a = 0; a <= 3.4; a += .2) { var rr = 14 + a * 24; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.stroke(); }
    c.fillStyle = 'rgba(233,178,74,' + (.75 * (1 - m.prog)) + ')';                                 // grumeaux qui disparaissent
    for (i = 0; i < 9; i++) { var la = i * .7, lr = 26 + (i * 37) % 60; c.beginPath(); c.arc(Math.cos(la) * lr, Math.sin(la) * lr, 5 + (i % 3) * 2.5, 0, 6.28); c.fill(); }
    c.restore();
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 5; c.beginPath(); c.arc(CX, BOL_Y, BOL_R - 6, 3.6, 4.6); c.stroke();
    // fouet (suit le doigt)
    var fx = CX + Math.cos(m.ang) * 60, fy = BOL_Y + Math.sin(m.ang) * 60;
    c.save(); c.translate(fx, fy); c.rotate(m.ang + .9);
    c.strokeStyle = '#fff'; c.lineWidth = 3; for (i = -1; i <= 1; i++) { c.beginPath(); c.ellipse(0, 0, 9 + Math.abs(i) * 5, 20, i * .35, 0, 6.28); c.stroke(); }
    c.strokeStyle = 'rgba(142,58,89,.25)'; c.lineWidth = 1; c.beginPath(); c.ellipse(0, 0, 14, 20, 0, 0, 6.28); c.stroke();
    c.lineCap = 'round'; c.strokeStyle = P.framb; c.lineWidth = 15; c.beginPath(); c.moveTo(0, -22); c.lineTo(0, -84); c.stroke();
    c.strokeStyle = P.roseF; c.lineWidth = 11; c.beginPath(); c.moveTo(0, -22); c.lineTo(0, -84); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-3, -30); c.lineTo(-3, -76); c.stroke();
    c.restore();
    // pastille du pourcentage
    c.fillStyle = P.framb; g.rrect(c, CX - 52, BOL_Y + BOL_R + 12, 104, 40, 20); c.fill();
    c.fillStyle = s.gr.bouton; c.save(); c.translate(0, BOL_Y + BOL_R + 8); g.rrect(c, CX - 52, 0, 104, 38, 19); c.fill(); c.restore();
    c.fillStyle = '#fff'; etoile(c, CX - 30, BOL_Y + BOL_R + 27, 9, 0); c.fill();
    g.texte(c, Math.round(m.prog * 100) + ' %', CX + 10, BOL_Y + BOL_R + 28, { taille: 21 });
    c.restore();
    // aide : main qui tourne
    if (s.aide.mel && m.qAll < .5 && !s.fini) {
      var ha = s.horloge * 5;
      c.setLineDash([7, 8]); c.strokeStyle = 'rgba(142,58,89,.45)'; c.lineWidth = 3; c.beginPath(); c.arc(CX, BOL_Y, 74, 0, 6.28); c.stroke(); c.setLineDash([]);
      main(g, c, CX + Math.cos(ha) * 74, BOL_Y + Math.sin(ha) * 74, 0);
    }
  }
  function sceneFour(g, c) {
    var s = g.s, f = s.four, i, k = .75 + .25 * g.ease.back(Math.min(1, s.tp / .4));
    c.save(); c.translate(CX, 360); c.scale(k, k); c.translate(-CX, -360);
    g.ombre(c, CX, 552, 150, 10, .12);
    c.fillStyle = '#7CC7AB'; g.rrect(c, 72, 536, 30, 18, 6); c.fill(); g.rrect(c, 288, 536, 30, 18, 6); c.fill();
    c.fillStyle = '#7CC7AB'; g.rrect(c, 52, 180, 286, 366, 34); c.fill();
    c.fillStyle = s.gr.four; g.rrect(c, 52, 174, 286, 366, 34); c.fill();
    c.fillStyle = 'rgba(255,255,255,.35)'; g.rrect(c, 62, 182, 14, 340, 7); c.fill();
    // bandeau de commandes
    c.fillStyle = '#fff'; g.rrect(c, 70, 190, 250, 50, 20); c.fill();
    for (i = 0; i < 3; i++) {
      var bx = 100 + i * 46, br = s.horloge * (i + 1) * .6;
      c.fillStyle = [P.rose, P.lilasF, P.beurre][i]; c.beginPath(); c.arc(bx, 215, 15, 0, 6.28); c.fill();
      c.strokeStyle = '#fff'; c.lineWidth = 3.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(bx, 215); c.lineTo(bx + Math.cos(br) * 10, 215 + Math.sin(br) * 10); c.stroke();
    }
    var chaud = !f.arret && s.tp > .5;
    c.fillStyle = chaud ? (Math.sin(s.horloge * 10) > 0 ? '#FF8C6B' : '#FFC2A8') : '#D8EDE4'; c.beginPath(); c.arc(280, 215, 9, 0, 6.28); c.fill();
    g.texte(c, 'CHAUD', 246, 216, { taille: 10, couleur: P.framb });
    // porte vitrée
    c.fillStyle = '#EFFFF8'; g.rrect(c, 78, 254, 234, 232, 26); c.fill();
    c.save(); g.rrect(c, 90, 266, 210, 208, 20); c.clip();
    c.fillStyle = s.gr.vitre; c.fillRect(90, 266, 210, 208);
    c.fillStyle = 'rgba(255,190,120,' + (.25 + .12 * Math.sin(s.horloge * 6)) + ')'; c.beginPath(); c.ellipse(CX, 474, 120, 46, 0, 0, 6.28); c.fill();   // lueur
    // grille + moule + gâteau qui gonfle et dore
    c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 3; c.beginPath(); c.moveTo(90, 440); c.lineTo(300, 440); c.stroke();
    var p = f.p, hh = 22 + 44 * Math.min(1, p * 1.5), col = p < f.zc ? mix(CUISSON.pale, CUISSON.dore, p / f.zc) : mix(CUISSON.dore, '#5E3A22', (p - f.zc - f.hw) / Math.max(.05, 1 - f.zc - f.hw));
    c.fillStyle = col; c.beginPath(); c.moveTo(130, 428); c.quadraticCurveTo(128, 428 - hh, CX, 426 - hh - 6); c.quadraticCurveTo(262, 428 - hh, 260, 428); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.ellipse(CX - 26, 428 - hh * .7, 26, 6, -.15, 0, 6.28); c.fill();
    c.fillStyle = '#D9DDEA'; c.beginPath(); c.moveTo(120, 410); c.lineTo(270, 410); c.lineTo(260, 440); c.lineTo(130, 440); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(120, 410, 150, 4);
    if (chaud) { c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3; for (i = 0; i < 3; i++) { var wx = 150 + i * 45, wy = 392 - hh - ((s.horloge * 30 + i * 17) % 40); c.beginPath(); c.moveTo(wx, wy); c.quadraticCurveTo(wx + 7, wy - 8, wx, wy - 16); c.stroke(); } }
    if (s.cuisson === 'brule' && p > f.zc + f.hw + .06) { c.fillStyle = 'rgba(90,80,90,.4)'; for (i = 0; i < 4; i++) { var sy = 380 - hh - ((s.horloge * 40 + i * 25) % 90); c.beginPath(); c.arc(160 + i * 26 + Math.sin(s.horloge * 3 + i) * 6, sy, 12, 0, 6.28); c.fill(); } }
    c.fillStyle = 'rgba(255,255,255,.1)'; c.beginPath(); c.moveTo(110, 266); c.lineTo(160, 266); c.lineTo(100, 474); c.lineTo(90, 474); c.lineTo(90, 330); c.closePath(); c.fill();   // reflet
    c.restore();
    c.fillStyle = '#fff'; g.rrect(c, 110, 496, 170, 16, 8); c.fill(); c.fillStyle = '#CFEFE2'; g.rrect(c, 110, 506, 170, 6, 3); c.fill();   // poignée
    c.restore();
    // aide : « Touche ! » quand l'aiguille est dans le doré (premier gâteau)
    if (!s.fini && s.tp > .5) {
      var dans = Math.abs(f.p - f.zc) <= f.hw;
      if (dans) g.texte(c, 'Maintenant !', CX, 566, { taille: 22 + 3 * Math.sin(s.horloge * 20), couleur: P.beurreF, contour: P.framb, epaisseur: 5 });
      if (s.aide.four) main(g, c, 300, 452, dans ? (s.horloge * 4) % 1 : 0);
    }
  }
  function sceneDecor(g, c) {
    var s = g.s, d = s.dec, i, k = .75 + .25 * g.ease.back(Math.min(1, s.tp / .4));
    c.save(); c.translate(CX, GAT_Y - 40); c.scale(k, k); c.translate(-CX, -(GAT_Y - 40));
    gateau(g, c, CX, GAT_Y, 1, { cuisson: s.cuisson, rec: s.recette, decors: s.decors });
    var actif = (!s.fini && d.pause <= 0 && d.k < 5) ? d.ordre[d.k] : -1;
    for (i = 0; i < 5; i++) {
      var e = emplacement(i); if (s.decors[i]) continue;
      if (i === actif) {
        var f = d.t / d.T, pul = 1 + .08 * Math.sin(s.horloge * 16);
        c.save(); c.shadowColor = P.beurreF; c.shadowBlur = 22; c.fillStyle = 'rgba(255,240,170,.95)'; c.beginPath(); c.arc(e.x, e.y - 12, 22 * pul, 0, 6.28); c.fill(); c.restore();
        c.fillStyle = '#fff'; etoile(c, e.x, e.y - 12, 10, s.horloge * 2); c.fill();
        c.strokeStyle = f > .5 ? P.mentheF : P.framb; c.lineWidth = 5; c.beginPath(); c.arc(e.x, e.y - 12, g.lerp(58, 22, f), 0, 6.28); c.stroke();   // cercle qui se referme
      } else {
        c.setLineDash([5, 6]); c.strokeStyle = 'rgba(142,58,89,.3)'; c.lineWidth = 2.5; c.beginPath(); c.arc(e.x, e.y - 12, 17, 0, 6.28); c.stroke(); c.setLineDash([]);
      }
    }
    // poche à douille au-dessus de l'emplacement actif
    var cible = actif >= 0 ? emplacement(actif).x : (s.px || CX); s.px = (s.px || CX) + (cible - (s.px || CX)) * .25;
    var py = GAT_Y - 190 + Math.sin(s.horloge * 5) * 4 + (d.presse > 0 ? 26 : 0);
    c.save(); c.translate(s.px, py); c.rotate(.12);
    c.fillStyle = '#C9CEDD'; c.beginPath(); c.moveTo(-7, 40); c.lineTo(7, 40); c.lineTo(3, 56); c.lineTo(-3, 56); c.closePath(); c.fill();
    c.fillStyle = s.recette.glace; c.beginPath(); c.moveTo(-9, 42); c.lineTo(-34, -30); c.quadraticCurveTo(0, -46, 34, -30); c.lineTo(9, 42); c.closePath(); c.fill();
    c.fillStyle = s.recette.fonce; c.beginPath(); c.moveTo(-34, -30); c.quadraticCurveTo(0, -46, 34, -30); c.quadraticCurveTo(26, -52, 8, -50); c.quadraticCurveTo(0, -62, -8, -50); c.quadraticCurveTo(-26, -52, -34, -30); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-18, -20); c.lineTo(-8, 22); c.stroke();
    c.restore();
    c.restore();
    if (s.aide.dec && actif >= 0 && d.k < 2) { var ea = emplacement(actif), ph = d.t / d.T; main(g, c, ea.x + 8, ea.y + 14, ph > .5 ? (ph - .5) * 2 : 0); }
  }
  function sceneResultat(g, c) {
    var s = g.s, r = s.res, i, a = g.ease.back(Math.min(1, s.tp / .45));
    // rayons
    c.save(); c.translate(CX, 400); c.rotate(s.horloge * .5); c.fillStyle = 'rgba(253,230,138,' + (r.et >= 2 ? .5 : .22) + ')';
    for (i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(-22, -230); c.lineTo(22, -230); c.closePath(); c.fill(); }
    c.restore();
    gateau(g, c, CX, 500, .84 * (.8 + .2 * a) * (1 + .015 * Math.sin(s.horloge * 6)), { cuisson: s.cuisson, rec: s.recette, decors: s.decors });
    // étoiles
    for (i = 0; i < 3; i++) {
      var te = g.clamp((s.tp - .25 - i * .22) / .3, 0, 1), ex = CX + (i - 1) * 66, ey = 222 - (i === 1 ? 16 : 0), on = i < r.et;
      c.fillStyle = 'rgba(142,58,89,.14)'; etoile(c, ex, ey + 4, 30, (i - 1) * .2); c.fill();
      c.fillStyle = '#F3E3E8'; etoile(c, ex, ey, 30, (i - 1) * .2); c.fill();
      if (on && te > 0) {
        var ke = g.ease.back(te);
        c.fillStyle = '#F2A516'; etoile(c, ex, ey + 3, 30 * ke, (i - 1) * .2); c.fill();
        c.fillStyle = '#FFD23F'; etoile(c, ex, ey, 30 * ke, (i - 1) * .2); c.fill();
        c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(ex - 7 * ke, ey - 8 * ke, 5 * ke, 0, 6.28); c.fill();
      }
    }
    // ruban du verdict
    var mot = r.et === 3 ? 'Parfait !' : (r.et === 2 ? 'Très bon !' : (r.et === 1 ? 'À refaire… joli essai !' : 'On réessaie !')), lw = r.et === 1 ? 250 : 180;
    c.save(); c.translate(CX, 286); c.scale(a, a);
    c.fillStyle = P.framb; g.rrect(c, -lw / 2, -19, lw, 44, 22); c.fill();
    c.fillStyle = s.gr.bouton; c.save(); c.translate(0, -22); g.rrect(c, -lw / 2, 0, lw, 40, 20); c.fill(); c.restore();
    g.texte(c, mot, 0, -1, { taille: r.et === 1 ? 19 : 24 });
    c.restore();
  }

  /* Bandeau « Parfait ! / Bien ! / Pas mal ! » qui surgit à la fin de chaque étape */
  function bandeauVerdict(g, c) {
    var s = g.s, v = s.verdict; if (!v) return;
    var age = s.horloge - v.t0; if (age > .95 || s.phase === 'resultat' || s.phase === 'commande') { s.verdict = null; return; }
    var k = g.ease.back(Math.min(1, age / .25)), w = v.mot.length > 7 ? 190 : 150;
    var clair = v.note >= 85 ? '#5FD3A6' : (v.note >= 55 ? '#FBBF24' : P.roseF), fonce = v.note >= 85 ? '#3A9E7A' : (v.note >= 55 ? '#D08C0A' : P.framb);
    c.save(); c.translate(v.x, v.y - age * 16); c.rotate(-.05); c.scale(k, k); c.globalAlpha = age > .75 ? Math.max(0, 1 - (age - .75) / .2) : 1;
    c.fillStyle = fonce; g.rrect(c, -w / 2, -22, w, 52, 26); c.fill();
    c.fillStyle = clair; g.rrect(c, -w / 2, -26, w, 50, 25); c.fill();
    c.fillStyle = 'rgba(255,255,255,.3)'; g.rrect(c, -w / 2 + 10, -22, w - 20, 14, 7); c.fill();
    g.texte(c, v.mot, 0, 0, { taille: 28, contour: fonce, epaisseur: 4 });
    c.restore();
  }

  /* ---------- Cartes fixes : commande (haut) et consigne (bas) ---------- */
  function carteCommande(g, c) {
    var s = g.s, i, ph = { melange: 0, four: 1, decor: 2, resultat: 3, commande: -1 }[s.phase];
    carte(g, c, 12, 66, 366, 76, 24);
    c.fillStyle = P.peche; c.beginPath(); c.arc(50, 104, 30, 0, 6.28); c.fill();
    client(g, c, 50, 107, 22, s.client, s.phase === 'resultat' ? s.humeur : 1, s.horloge);
    g.texte(c, 'Commande n° ' + s.n, 90, 92, { taille: 12, couleur: '#9A86D8', align: 'left' });
    g.texte(c, s.recette.nom, 90, 114, { taille: 18, couleur: P.brun, align: 'left' });
    var noms = ['Mélange', 'Four', 'Décor'];
    for (i = 0; i < 3; i++) {
      var x = 256 + i * 44, n = s.notes[i], fait = n != null;
      if (i === ph && !fait) { c.fillStyle = 'rgba(244,114,182,' + (.25 + .2 * Math.sin(s.horloge * 6)) + ')'; c.beginPath(); c.arc(x, 98, 19, 0, 6.28); c.fill(); }
      c.fillStyle = fait ? (n > 0 ? couleurNote(n) : '#DCC7D0') : (i === ph ? P.roseF : '#F3E3E8'); c.beginPath(); c.arc(x, 98, 14, 0, 6.28); c.fill();
      if (fait && n > 0) { c.fillStyle = '#fff'; etoile(c, x, 98, 8, 0); c.fill(); }
      else if (fait) { c.fillStyle = '#fff'; g.rrect(c, x - 6, 96, 12, 4, 2); c.fill(); }
      else g.texte(c, String(i + 1), x, 99, { taille: 15, couleur: i === ph ? '#fff' : '#B79AA8' });
      g.texte(c, noms[i], x, 124, { taille: 10, couleur: i === ph ? P.framb : '#B79AA8' });
      if (i < 2) { c.fillStyle = '#F3E3E8'; c.fillRect(x + 17, 96, 10, 4); }
    }
  }
  function jauge(g, c, zones) {      // barre arrondie 322 × 24 en (34, 694)
    c.save(); g.rrect(c, 34, 694, 322, 24, 12); c.clip();
    for (var i = 0; i < zones.length; i++) { c.fillStyle = zones[i][2]; c.fillRect(34 + 322 * zones[i][0], 694, 322 * (zones[i][1] - zones[i][0]) + 1, 24); }
    c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(34, 694, 322, 8);
    c.restore();
    c.strokeStyle = '#fff'; c.lineWidth = 3; g.rrect(c, 34, 694, 322, 24, 12); c.stroke();
  }
  function curseur(g, c, t, coul) {
    var x = 34 + 322 * g.clamp(t, 0, 1);
    c.fillStyle = coul; c.beginPath(); c.moveTo(x, 700); c.lineTo(x - 10, 682); c.lineTo(x + 10, 682); c.closePath(); c.fill();
    c.strokeStyle = coul; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, 698); c.lineTo(x, 722); c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x, 688, 3, 0, 6.28); c.fill();
  }
  function carteConsigne(g, c) {
    var s = g.s, titre = '', sous = '', i;
    carte(g, c, 12, 616, 366, 128, 26);
    if (s.phase === 'commande') { titre = 'Nouvelle commande !'; sous = 'Trois étapes : mélange, four, décoration.'; }
    else if (s.phase === 'melange') {
      var m = s.mel, lent = m.vit < m.zmin, vite = m.vit > m.zmax;
      titre = '1 · Mélange la pâte';
      sous = s.fini ? 'Pâte bien lisse !' : (m.vit < 1.2 ? 'Tourne le doigt en rond dans le bol.' : (lent ? 'Un peu plus vite !' : (vite ? 'Doucement, ça éclabousse !' : 'Parfait, continue ainsi !')));
      jauge(g, c, [[0, m.zmin / VMAX, P.lilas], [m.zmin / VMAX, m.zmax / VMAX, P.mentheF], [m.zmax / VMAX, 1, P.rose]]);
      g.texte(c, 'lent', 34 + 161 * m.zmin / VMAX, 707, { taille: 11, couleur: '#8E7BC9' });
      g.texte(c, 'parfait', 34 + 322 * 6.4 / VMAX, 707, { taille: 12, couleur: '#fff' });
      g.texte(c, 'trop vite', 34 + 322 * (m.zmax / VMAX + 1) / 2, 707, { taille: 11, couleur: P.framb });
      curseur(g, c, m.vit / VMAX, P.framb);
    } else if (s.phase === 'four') {
      var f = s.four; titre = '2 · Surveille le four';
      sous = s.fini ? (s.cuisson === 'dore' ? 'Bien doré !' : (s.cuisson === 'pale' ? 'Un peu pâle, mais moelleux.' : 'Un peu trop cuit…')) : 'Touche quand l\'aiguille est dans le doré.';
      jauge(g, c, [[0, f.zc - f.hw, '#FBEBC8'], [f.zc - f.hw, f.zc + f.hw, '#F7B733'], [f.zc + f.hw, 1, '#9B6A4A']]);
      g.texte(c, 'pâle', 34 + 161 * (f.zc - f.hw), 707, { taille: 11, couleur: '#B58A4A' });
      g.texte(c, 'trop cuit', 34 + 322 * (f.zc + f.hw + 1) / 2, 707, { taille: 11, couleur: '#fff' });
      c.fillStyle = '#fff'; etoile(c, 34 + 322 * f.zc, 706, 8, s.horloge * 2); c.fill();
      curseur(g, c, f.p, P.framb);
    } else if (s.phase === 'decor') {
      var d = s.dec; titre = '3 · Décore le gâteau';
      sous = s.fini ? 'Magnifique !' : 'Touche l\'emplacement qui s\'allume.';
      for (i = 0; i < 5; i++) {
        var x = CX + (i - 2) * 44, n = d.notes[i];
        c.fillStyle = n == null ? '#F3E3E8' : (n > 0 ? couleurNote(n) : '#E7D3DB'); c.beginPath(); c.arc(x, 706, 15, 0, 6.28); c.fill();
        if (n > 0) { c.fillStyle = '#fff'; etoile(c, x, 706, 8, 0); c.fill(); }
        else if (i === d.k && !s.fini) { c.strokeStyle = P.roseF; c.lineWidth = 3; c.beginPath(); c.arc(x, 706, 15 + 2 * Math.sin(s.horloge * 8), 0, 6.28); c.stroke(); }
      }
    } else {
      var r = s.res;
      c.fillStyle = P.peche; c.beginPath(); c.arc(64, 680, 40, 0, 6.28); c.fill();
      client(g, c, 64, 684, 31, s.client, s.humeur, s.horloge);
      var dit = r.et === 3 ? 'Miam ! Il est parfait !' : (r.et === 2 ? 'Merci, il est très bon !' : (r.et === 1 ? (r.note >= 40 ? 'Merci ! Presque parfait.' : 'Merci ! On fera mieux.') : 'Oh… on recommence ?'));
      g.texte(c, dit, 116, 652, { taille: 17, couleur: P.brun, align: 'left' });
      g.texte(c, 'Qualité ' + r.note + ' / 100', 116, 680, { taille: 14, couleur: P.framb, align: 'left', gras: false });
      g.texte(c, 'Rapidité × ' + r.mult.toFixed(1).replace('.', ','), 116, 702, { taille: 14, couleur: '#7C68C4', align: 'left', gras: false });
      if (r.pts > 0) {
        c.fillStyle = P.beurre; g.rrect(c, 282, 664, 82, 44, 22); c.fill();
        g.texte(c, '+' + r.pts, 323, 687, { taille: 22, couleur: P.framb });
      }
      if (r.et >= 3) for (i = 0; i < 3; i++) {          // petits cœurs qui montent
        var hy = 640 - ((s.horloge * 40 + i * 30) % 60), hx = 40 + i * 22;
        c.fillStyle = 'rgba(244,114,182,' + g.clamp((hy - 580) / 60, 0, 1) + ')'; c.beginPath(); c.moveTo(hx, hy + 5); c.bezierCurveTo(hx - 9, hy - 3, hx - 4, hy - 9, hx, hy - 3); c.bezierCurveTo(hx + 4, hy - 9, hx + 9, hy - 3, hx, hy + 5); c.fill();
      }
      return;
    }
    g.texte(c, titre, CX, 640, { taille: 19, couleur: P.framb });
    g.texte(c, sous, CX, 664, { taille: 14, couleur: P.brun, gras: false });
  }

  /* ---------- Définition du jeu ---------- */
  FeuGame.define('atelier-patisserie', {
    titre: 'L\'Atelier Pâtisserie',
    genre: 'Pâtisserie',
    accroche: 'Mélange, enfourne, décore : régale tes clients gourmands !',
    regles: [
      'Tourne le doigt en rond dans le bol, à la bonne vitesse.',
      'Touche l\'écran quand l\'aiguille du four est dans le doré.',
      'Touche les emplacements qui s\'allument pour poser les décors.'
    ],
    duree: 90,
    vies: 0,
    paliers: [150, 380, 640],

    debut: function (g) {
      g.s = {
        n: 0, decalClient: g.irnd(0, 3), recette: null, client: null, notes: [], decors: [], cuisson: 'dore', humeur: 0,
        phase: 'commande', tp: 0, fini: false, attente: 0, horloge: 0, verdict: null, debutGateau: 0, px: CX,
        aide: { mel: true, four: true, dec: true }, gr: g.s && g.s.gr || null,
        modele: [{ type: 'creme', t0: -9 }, { type: 'fraise', t0: -9 }, { type: 'creme', t0: -9 }, { type: 'fraise', t0: -9 }, { type: 'creme', t0: -9 }],
        mel: null, four: null, dec: null, res: null
      };
      nouvelleCommande(g);
      if (g.etat !== 'jeu') g.s.tp = 1;      // derrière l'écran d'accueil : scène déjà en place
    },

    avance: function (g, dt) {
      var s = g.s; s.tp += dt;
      if (s.phase === 'commande') { if (s.tp > (s.n === 1 ? 1.5 : 1.05)) va(g, 'melange'); return; }
      if (s.phase === 'resultat') {
        if (!s.res.donne && s.tp > .55) { s.res.donne = true; if (s.res.pts > 0) { g.gagne(s.res.pts, 323, 650); g.son('piece'); } }
        if (s.tp > 2.05) nouvelleCommande(g);
        return;
      }
      if (s.phase === 'melange') avanceMelange(g, dt);
      else if (s.phase === 'four') avanceFour(g, dt);
      else if (s.phase === 'decor') avanceDecor(g, dt);
      if (s.fini) {
        s.attente -= dt;
        if (s.attente <= 0) {
          // l'aide (main animée) disparaît dès qu'une étape a été réussie une fois
          if (s.phase === 'melange') { if (s.notes[0] >= 55) s.aide.mel = false; va(g, 'four'); }
          else if (s.phase === 'four') { if (s.notes[1] >= 55) s.aide.four = false; va(g, 'decor'); }
          else { if (s.notes[2] >= 55) s.aide.dec = false; va(g, 'resultat'); }
        }
      }
    },

    dessine: function (g, c, dt) {
      var s = g.s; if (!s) return;
      s.horloge += dt || 0;
      if (!s.gr) degrades(g, c);
      fond(g, c);
      if (s.phase === 'commande') sceneCommande(g, c);
      else if (s.phase === 'melange') sceneMelange(g, c);
      else if (s.phase === 'four') sceneFour(g, c);
      else if (s.phase === 'decor') sceneDecor(g, c);
      else sceneResultat(g, c);
      bandeauVerdict(g, c);
      carteCommande(g, c);
      carteConsigne(g, c);
    },

    appui: function (g, x, y) {
      var s = g.s;
      if (s.phase === 'four') sortDuFour(g);
      else if (s.phase === 'decor') toucheDecor(g, x, y);
      else if (s.phase === 'melange' && !s.fini) { s.mel.dernier = Math.atan2(y - BOL_Y, x - CX); if (g.dist(x, y, CX, BOL_Y) < 200) s.mel.ang = s.mel.dernier; }
    },
    glisse: function (g, x, y) {
      var s = g.s; if (s.phase !== 'melange' || s.fini) return;
      var m = s.mel, r = g.dist(x, y, CX, BOL_Y); if (r < 16 || r > 210) { m.dernier = null; return; }
      var a = Math.atan2(y - BOL_Y, x - CX);
      if (m.dernier != null) { var d = a - m.dernier; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; m.acc += Math.abs(d); }
      m.dernier = a; m.ang = a;
    },
    relache: function (g) { var s = g.s; if (s.mel) s.mel.dernier = null; },
    touche: function (g, x, y) {      // clavier (espace / entrée) : utile pour le four
      var s = g.s; if (s.phase === 'four' && x === g.W / 2 && y === g.H / 2) sortDuFour(g);
    }
  });
})();
