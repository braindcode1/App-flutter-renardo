/*
 * Devine le Végé-fruité — jeu de déduction pour les enfants (dès 5 ans).
 *
 * L'ordinateur cache un Végé-fruité dans la grille. L'enfant touche une question
 * (« Rouge ? », « Un chapeau ? »…), les portraits qui ne correspondent pas se retournent
 * tout seuls, puis il touche celui qu'il pense. Moins de questions = plus de points.
 * On enchaîne les manches pendant 90 secondes.
 *
 * Règles importantes :
 *   - chaque Végé-fruité a des réponses toutes différentes : on peut toujours le trouver ;
 *   - un mauvais portrait compte comme deux questions et se retourne (jamais bloquant) ;
 *   - un petit verrou (0,55 s) après chaque geste : le temps de voir la réponse, et taper
 *     au hasard ne rapporte presque rien ;
 *   - manches 1 et 2 sur 12 portraits, ensuite 16.
 *
 * Sommaire : 1. données  2. décor (toile hors écran)  3. règles  4. dessin  5. déclaration
 */
(function () {
  'use strict';

  /* ================================================================== */
  /* 1. DONNÉES                                                          */
  /* ================================================================== */
  var W = 390, H = 760, PI2 = Math.PI * 2;
  var O = FeuGame.outils, clamp = O.clamp, ease = O.ease, rrect = O.rrect;

  // Portraits (noms réels du fichier personnages.json). f = fruit ; tete = chapeau ou couronne ;
  // cape ; habit = vêtements bien visibles (costume, salopette, robe…).
  var P = [
    { k: 'tommy-tomate', nom: 'Tommy Tomate', f: 0, coul: 'rouge', tete: 0, cape: 0, habit: 0, c: '#E23B2E' },
    { k: 'pablo-poivron', nom: 'Pablo Poivron', f: 0, coul: 'rouge', tete: 0, cape: 1, habit: 0, c: '#C7271F' },
    { k: 'framboise', nom: 'Framboise', f: 1, coul: 'rouge', tete: 0, cape: 0, habit: 0, c: '#D9265D' },
    { k: 'fraicha', nom: 'Fraîcha', f: 1, coul: 'rouge', tete: 1, cape: 0, habit: 0, c: '#E8343B' },
    { k: 'capitaine-carotte', nom: 'Capitaine Carotte', f: 0, coul: 'orange', tete: 1, cape: 1, habit: 0, c: '#F2801E' },
    { k: 'mango-queen', nom: 'Mango Queen', f: 1, coul: 'orange', tete: 0, cape: 0, habit: 1, c: '#F59A2C' },
    { k: 'leo-citron', nom: 'Léo Citron', f: 1, coul: 'jaune', tete: 0, cape: 0, habit: 1, c: '#F2CD1F' },
    { k: 'sunny-poivron', nom: 'Sunny Poivron', f: 0, coul: 'jaune', tete: 1, cape: 0, habit: 0, c: '#F5C21B' },
    { k: 'brocolina', nom: 'Brocolina', f: 0, coul: 'vert', tete: 0, cape: 0, habit: 0, c: '#4FA43A' },
    { k: 'wanda-pasteque', nom: 'Wanda Pastèque', f: 1, coul: 'vert', tete: 0, cape: 0, habit: 1, c: '#2E8B3E' },
    { k: 'cucumberto', nom: 'Cucumberto', f: 0, coul: 'vert', tete: 0, cape: 0, habit: 1, c: '#3E9B4A' },
    { k: 'aurelia-aubergine', nom: 'Aurélia Aubergine', f: 0, coul: 'violet', tete: 0, cape: 0, habit: 0, c: '#6B2C8F' },
    { k: 'remi-raisin', nom: 'Rémi Raisin', f: 1, coul: 'violet', tete: 1, cape: 0, habit: 1, c: '#6A3AA0' },
    { k: 'myrtille', nom: 'Myrtille', f: 1, coul: 'violet', tete: 0, cape: 1, habit: 0, c: '#3B3FA3' },
    { k: 'kevin-kiwi', nom: 'Kevin Kiwi', f: 1, coul: 'marron', tete: 1, cape: 0, habit: 1, c: '#8A5A2E' },
    { k: 'patata', nom: 'Patata', f: 0, coul: 'marron', tete: 0, cape: 0, habit: 0, c: '#C08A4E' }
  ];
  var COUL = { rouge: '#E8322B', orange: '#F58A1F', jaune: '#F7CF1E', vert: '#3FA34D', violet: '#7B3FB8', marron: '#8B5A2B' };
  // Les 10 questions (ordre = place sur le plateau). lib : mot sur le bouton ; phrase : dite dans la bulle.
  var Q = [
    { k: 'rouge', lib: 'Rouge', phrase: "C'est rouge ?", t: function (p) { return p.coul === 'rouge'; } },
    { k: 'orange', lib: 'Orange', phrase: "C'est orange ?", t: function (p) { return p.coul === 'orange'; } },
    { k: 'jaune', lib: 'Jaune', phrase: "C'est jaune ?", t: function (p) { return p.coul === 'jaune'; } },
    { k: 'vert', lib: 'Vert', phrase: "C'est vert ?", t: function (p) { return p.coul === 'vert'; } },
    { k: 'violet', lib: 'Violet', phrase: 'Violet ou bleu ?', t: function (p) { return p.coul === 'violet'; } },
    { k: 'marron', lib: 'Marron', phrase: "C'est marron ?", t: function (p) { return p.coul === 'marron'; } },
    { k: 'fruit', lib: 'Fruit', phrase: "C'est un fruit ?", t: function (p) { return !!p.f; } },
    { k: 'tete', lib: 'Chapeau', phrase: 'Un chapeau sur la tête ?', t: function (p) { return !!p.tete; } },
    { k: 'cape', lib: 'Cape', phrase: 'Une cape ?', t: function (p) { return !!p.cape; } },
    { k: 'habit', lib: 'Habits', phrase: 'Des habits ?', t: function (p) { return !!p.habit; } }
  ];
  // Barème : points selon le nombre de questions (un mauvais portrait compte comme une question).
  var BAREME = [320, 320, 280, 250, 210, 160, 110, 70, 40, 20, 10, 0];
  var VERROU = 0.55;          // pause après chaque geste, le temps de lire la réponse
  var CW = 84, CH = 94;       // taille d'une carte portrait
  var GRILLE = { x: 18, y: 150, w: 354, h: 392 };
  var BTN = { x: 13, y: 562, w: 68, h: 88, gx: 6, gy: 8 };
  var BOUTONS = Q.map(function (q, i) {
    return { q: i, x: BTN.x + (i % 5) * (BTN.w + BTN.gx), y: BTN.y + Math.floor(i / 5) * (BTN.h + BTN.gy), w: BTN.w, h: BTN.h };
  });
  var CONF = ['#FF5E5B', '#FFD23F', '#3BCEAC', '#4D9DE0', '#FF9F1C', '#B388EB', '#FFFFFF'];

  /* ================================================================== */
  /* 2. DÉCOR : dessiné UNE fois sur une toile hors écran                */
  /* ================================================================== */
  var FOND = null, DOS = null;
  function toile(w, h, k) { var t = document.createElement('canvas'); t.width = w * k; t.height = h * k; var c = t.getContext('2d'); c.scale(k, k); return { t: t, c: c }; }
  function fabriqueFond() {
    var o = toile(W, H, 2), c = o.c, i, j;
    var gr = c.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, '#FFF4D8'); gr.addColorStop(.25, '#FFE3AE'); gr.addColorStop(1, '#FFD08A');
    c.fillStyle = gr; c.fillRect(0, 0, W, H);
    // pois doux
    c.fillStyle = 'rgba(255,255,255,.35)';
    for (i = 0; i < 14; i++) for (j = 0; j < 30; j++) { c.beginPath(); c.arc(14 + i * 28 + (j % 2) * 14, 8 + j * 26, 3, 0, PI2); c.fill(); }
    // guirlande de fanions (sous le HUD, décorative)
    c.strokeStyle = '#B5651D'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 46); c.quadraticCurveTo(W / 2, 70, W, 46); c.stroke();
    for (i = 0; i < 13; i++) {
      var x = 8 + i * 30, y = 46 + Math.sin(i / 12 * Math.PI) * 11;
      c.fillStyle = CONF[i % 6]; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 20, y + 1); c.lineTo(x + 10, y + 17); c.closePath(); c.fill();
    }
    // plateau de bois de la grille
    c.save(); c.shadowColor = 'rgba(90,50,10,.35)'; c.shadowBlur = 14; c.shadowOffsetY = 6;
    var bois = c.createLinearGradient(0, 144, 0, 552); bois.addColorStop(0, '#B97A45'); bois.addColorStop(1, '#8A5229');
    c.fillStyle = bois; rrect(c, 6, 142, 378, 408, 22); c.fill(); c.restore();
    c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 2; rrect(c, 8, 144, 374, 404, 20); c.stroke();
    // tapis vert menthe à petits carreaux
    c.fillStyle = '#D6F2DD'; rrect(c, 14, 150, 362, 392, 16); c.fill();
    c.save(); rrect(c, 14, 150, 362, 392, 16); c.clip(); c.fillStyle = 'rgba(80,170,110,.10)';
    for (i = 0; i < 24; i++) { c.fillRect(14 + i * 16, 150, 8, 392); c.fillRect(14, 150 + i * 16, 362, 8); }
    c.restore();
    // plateau des questions
    c.save(); c.shadowColor = 'rgba(10,50,50,.35)'; c.shadowBlur = 14; c.shadowOffsetY = -2;
    var pl = c.createLinearGradient(0, 554, 0, 760); pl.addColorStop(0, '#2FA597'); pl.addColorStop(1, '#1B6A61');
    c.fillStyle = pl; rrect(c, 4, 554, 382, 210, 22); c.fill(); c.restore();
    c.fillStyle = 'rgba(255,255,255,.14)'; rrect(c, 8, 557, 374, 6, 3); c.fill();
    FOND = o.t;
    // dos de carte (motif FoodEatUp : pastille orange, point d'interrogation, petites feuilles)
    var d = toile(CW, CH, 2), e = d.c;
    var gd = e.createLinearGradient(0, 0, CW, CH); gd.addColorStop(0, '#2E9C8E'); gd.addColorStop(1, '#1E6E66');
    e.fillStyle = gd; rrect(e, 0, 0, CW, CH, 12); e.fill();
    e.strokeStyle = 'rgba(255,255,255,.55)'; e.lineWidth = 2; rrect(e, 5, 5, CW - 10, CH - 10, 8); e.stroke();
    e.fillStyle = 'rgba(255,255,255,.10)';
    for (i = 0; i < 6; i++) for (j = 0; j < 7; j++) { e.beginPath(); e.arc(10 + i * 13 + (j % 2) * 6, 10 + j * 13, 2.2, 0, PI2); e.fill(); }
    e.fillStyle = '#FFA500'; e.beginPath(); e.arc(CW / 2, CH / 2, 21, 0, PI2); e.fill();
    e.fillStyle = 'rgba(255,255,255,.3)'; e.beginPath(); e.arc(CW / 2 - 6, CH / 2 - 7, 7, 0, PI2); e.fill();
    O.texte(e, '?', CW / 2, CH / 2 + 2, { taille: 30, couleur: '#fff', contour: '#C26A00', epaisseur: 3 });
    DOS = d.t;
  }

  /* ================================================================== */
  /* 3. RÈGLES                                                           */
  /* ================================================================== */
  function nbCartes(manche) { return manche <= 2 ? 12 : 16; }

  // Place n cartes en grille 4 colonnes, centrée dans le tapis.
  function placeCartes(g, ids) {
    var s = g.s, n = ids.length, rangs = Math.ceil(n / 4), gx = 6, gy = n > 12 ? 4 : 18;
    var hTot = rangs * CH + (rangs - 1) * gy, y0 = GRILLE.y + (GRILLE.h - hTot) / 2, x0 = GRILLE.x + (GRILLE.w - (4 * CW + 3 * gx)) / 2;
    s.cartes = ids.map(function (p, i) {
      return { p: p, x: x0 + (i % 4) * (CW + gx), y: y0 + Math.floor(i / 4) * (CH + gy), f: 1, cible: 0, retard: .1 + i * .035, sec: 0, croix: 0, out: false, presse: 0 };
    });
  }

  function nouvelleManche(g) {
    var s = g.s; s.manche++; g.niveau = s.manche;
    var n = nbCartes(s.manche), ids = g.melange(P.map(function (p, i) { return i; })).slice(0, n);
    // le secret n'est jamais le même deux fois de suite
    var choix = ids.filter(function (i) { return i !== s.dernier; });
    s.secret = g.pick(choix); s.dernier = s.secret;
    placeCartes(g, ids);
    s.q = 0; s.poses = {}; s.phase = 'entree'; s.tPhase = 0; s.tManche = 0; s.repos = 0;
    s.bulle = { txt: s.manche === 1 ? "J'ai choisi un Végé-fruité. Qui est-ce ?" : 'Manche ' + s.manche + ' : qui est-ce ?', oui: null, t: 0 };
    s.verrou = .9; s.mystere = 0;
    if (s.manche === 3) { g.flotte('16 portraits !', W / 2, 360, '#FFE066', 28); g.son('niveau'); }
  }

  function restants(g) { return g.s.cartes.filter(function (c) { return !c.out; }); }

  // Question qui coupe le mieux les portraits restants (pour la main d'aide).
  function meilleureQuestion(g) {
    var r = restants(g), best = -1, bv = 1e9;
    Q.forEach(function (q, i) {
      if (g.s.poses[q.k]) return;
      var oui = r.filter(function (c) { return q.t(P[c.p]); }).length;
      if (oui === 0 || oui === r.length) return;
      var v = Math.abs(r.length / 2 - oui); if (v < bv) { bv = v; best = i; }
    });
    return best;
  }

  function poseQuestion(g, i) {
    var s = g.s, q = Q[i]; if (s.poses[q.k]) { g.son('tic'); return; }
    var oui = q.t(P[s.secret]);
    s.poses[q.k] = oui ? 'oui' : 'non'; s.q++; s.verrou = VERROU; s.repos = 0;
    s.bulle = { txt: q.phrase, oui: oui, t: 0 };
    s.presseB = { i: i, t: 0 };
    g.son('tap'); setTimeout(function () { g.son(oui ? 'bien' : 'pop'); }, 150);
    // les portraits qui ne correspondent pas se retournent, un par un
    var k = 0;
    s.cartes.forEach(function (c) {
      if (c.out) return;
      if (q.t(P[c.p]) !== oui) { c.out = true; c.cible = 1; c.retard = .22 + k * .035; k++; }
    });
    s.aRetourner = k;
    if (k === 0) g.flotte('Aucun portrait retourné', W / 2, 350, '#FFFFFF', 18);
  }

  function devine(g, carte) {
    var s = g.s; s.verrou = VERROU; s.repos = 0;
    if (carte.p === s.secret) { gagneManche(g, carte); return; }
    // mauvais portrait : il tremble, une croix, il se retourne ; ça compte comme deux questions
    s.q += 2; s.verrou = 1.3; carte.sec = .45; carte.croix = 1; carte.out = true; carte.cible = 1; carte.retard = .5;
    s.bulle = { txt: "Ce n'est pas " + P[carte.p].nom + ' !', oui: false, t: 0 };
    g.son('mal'); g.vibre(30); g.secoue(4);
  }

  function gagneManche(g, carte) {
    var s = g.s, q = s.q, pts = BAREME[Math.min(q, BAREME.length - 1)];
    s.trouves++; s.phase = 'gagne'; s.tPhase = 0; s.trouve = carte; s.mystere = 0;
    s.serie = q <= 3 ? s.serie + 1 : 0;
    var titre = q === 0 ? 'DU PREMIER COUP !' : 'TROUVÉ EN ' + q + ' QUESTION' + (q > 1 ? 'S' : '') + ' !';
    s.banniere = { txt: titre, sous: P[carte.p].nom };
    g.gagne(pts, W / 2, 470, '#FFE066');
    if (s.tManche < 10 && q <= 3) setTimeout(function () { if (g.s === s && g.etat === 'jeu') { g.gagne(40); g.flotte('Rapide ! +40', W / 2, 520, '#7CFFB2', 22); } }, 500);
    if (s.serie >= 2) setTimeout(function () { if (g.s === s && g.etat === 'jeu') { g.gagne(25 * (s.serie - 1)); g.flotte('Série x' + s.serie + ' !', W / 2, 560, '#FFB3E6', 22); } }, 900);
    g.son(q <= 3 ? 'super' : 'bien'); g.vibre(40); g.secoue(6);
    // confettis (le moment à filmer)
    for (var i = 0; i < 110; i++) {
      var a = g.rnd(-Math.PI, 0), v = g.rnd(180, 520);
      s.conf.push({ x: W / 2 + g.rnd(-40, 40), y: 360, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, r: g.rnd(0, PI2), rv: g.rnd(-9, 9), w: g.rnd(6, 11), h: g.rnd(3, 6), c: CONF[i % CONF.length], vie: g.rnd(1.6, 2.6) });
    }
    g.eclats(carte.x + CW / 2, carte.y + CH / 2, CONF, 24, 260);
    g.centre('Trouvé : ' + s.trouves);
  }

  // Ce qu'il y a sous le doigt : un bouton de question ou une carte.
  function cible(g, x, y) {
    var s = g.s, i;
    for (i = 0; i < BOUTONS.length; i++) { var b = BOUTONS[i]; if (x >= b.x - 3 && x <= b.x + b.w + 3 && y >= b.y - 3 && y <= b.y + b.h + 3) return { type: 'q', i: i }; }
    for (i = 0; i < s.cartes.length; i++) { var c = s.cartes[i]; if (x >= c.x - 2 && x <= c.x + CW + 2 && y >= c.y - 2 && y <= c.y + CH + 2) return { type: 'c', i: i }; }
    return null;
  }

  /* ================================================================== */
  /* 4. DESSIN                                                           */
  /* ================================================================== */
  function portrait(g, c, p, x, y, w, h) {
    var im = g.images[P[p].k];
    c.save(); rrect(c, x, y, w, h, 9); c.clip();
    c.fillStyle = '#FFFFFF'; c.fillRect(x, y, w, h);
    if (im && im.complete && im.naturalWidth) {
      var r = im.naturalWidth / im.naturalHeight, ih = h * 1.22, iw = ih * r;
      if (iw < w) { iw = w; ih = w / r; }
      c.drawImage(im, x + (w - iw) / 2, y + (h - ih) / 2 + h * .03, iw, ih);
    } else {
      // repli dessiné : un fruit rond avec un visage
      var cx = x + w / 2, cy = y + h / 2 + 3, R = Math.min(w, h) * .34;
      c.fillStyle = P[p].c; c.beginPath(); c.arc(cx, cy, R, 0, PI2); c.fill();
      c.fillStyle = '#3FA34D'; c.beginPath(); c.ellipse(cx + 4, cy - R - 2, 9, 4, -.4, 0, PI2); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(cx - 7, cy - 4, 5, 0, PI2); c.arc(cx + 7, cy - 4, 5, 0, PI2); c.fill();
      c.fillStyle = '#222'; c.beginPath(); c.arc(cx - 6, cy - 3, 2.4, 0, PI2); c.arc(cx + 8, cy - 3, 2.4, 0, PI2); c.fill();
      c.strokeStyle = '#222'; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy + 4, 7, .2, Math.PI - .2); c.stroke();
    }
    c.restore();
  }

  function nomAjuste(c, txt, x, y, wmax, taille, coul) {
    var t = taille;
    c.save(); c.font = '800 ' + t + 'px "Baloo 2", "Nunito", system-ui, sans-serif';
    while (t > 8 && c.measureText(txt).width > wmax) { t -= .5; c.font = '800 ' + t + 'px "Baloo 2", "Nunito", system-ui, sans-serif'; }
    c.restore();
    O.texte(c, txt, x, y, { taille: t, couleur: coul, contour: 'rgba(0,0,0,.35)', epaisseur: 2.5 });
  }

  function dessineCarte(g, c, k, surbrillance) {
    var s = g.s, f = clamp(k.f, 0, 1), sx = Math.abs(Math.cos(f * Math.PI)), dos = f > .5;
    var cx = k.x + CW / 2, cy = k.y + CH / 2, dx = k.sec > 0 ? Math.sin(k.sec * 60) * 5 * (k.sec / .45) : 0;
    var press = k.presse > 0 ? .93 : 1, lev = surbrillance ? 1 + .05 * Math.sin(g.t * 8) : 1;
    O.ombre(c, cx, k.y + CH + 2, CW * .42 * sx + 4, 5, dos ? .12 : .2);
    c.save(); c.translate(cx + dx, cy); c.scale(Math.max(.02, sx) * press * lev, press * lev);
    if (dos) {
      c.globalAlpha = k.out && f >= 1 ? .82 : 1;
      c.drawImage(DOS, -CW / 2, -CH / 2, CW, CH);
    } else {
      if (surbrillance) { c.shadowColor = '#FFD23F'; c.shadowBlur = 18; }
      c.fillStyle = '#FFFFFF'; rrect(c, -CW / 2, -CH / 2, CW, CH, 12); c.fill(); c.shadowBlur = 0;
      c.strokeStyle = surbrillance ? '#FFB000' : P[k.p].c; c.lineWidth = surbrillance ? 4 : 3; rrect(c, -CW / 2 + 1.5, -CH / 2 + 1.5, CW - 3, CH - 3, 11); c.stroke();
      portrait(g, c, k.p, -CW / 2 + 5, -CH / 2 + 5, CW - 10, CH - 27);
      c.fillStyle = P[k.p].c; rrect(c, -CW / 2 + 4, CH / 2 - 21, CW - 8, 17, 7); c.fill();
      nomAjuste(c, P[k.p].nom, 0, CH / 2 - 12, CW - 14, 12, '#FFFFFF');
      if (k.croix > 0) {
        c.globalAlpha = Math.min(1, k.croix); c.strokeStyle = '#E8322B'; c.lineWidth = 8; c.lineCap = 'round';
        c.beginPath(); c.moveTo(-22, -26); c.lineTo(22, 18); c.moveTo(22, -26); c.lineTo(-22, 18); c.stroke();
      }
    }
    c.restore();
  }

  // Petites icônes dessinées des boutons.
  function icone(c, q, x, y, coupe) {
    c.save(); c.translate(x, y); if (coupe) c.globalAlpha = .45;
    if (COUL[q.k]) {
      var col = COUL[q.k];
      c.fillStyle = col; c.beginPath(); c.moveTo(0, -17); c.bezierCurveTo(16, -17, 19, 0, 15, 9); c.bezierCurveTo(10, 19, -10, 19, -15, 9); c.bezierCurveTo(-19, 0, -16, -17, 0, -17); c.fill();
      if (q.k === 'violet') { c.fillStyle = '#3B4FC4'; c.beginPath(); c.moveTo(0, -17); c.bezierCurveTo(16, -17, 19, 0, 15, 9); c.bezierCurveTo(10, 19, 0, 19, 0, 19); c.closePath(); c.fill(); }
      c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(-6, -7, 5, 3.5, -.6, 0, PI2); c.fill();
    } else if (q.k === 'fruit') {
      c.fillStyle = '#E8322B'; c.beginPath(); c.arc(-6, 3, 12, 0, PI2); c.arc(6, 3, 12, 0, PI2); c.fill();
      c.strokeStyle = '#6B3E1A'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -6); c.quadraticCurveTo(2, -14, 5, -17); c.stroke();
      c.fillStyle = '#3FA34D'; c.beginPath(); c.ellipse(9, -14, 7, 3.5, -.4, 0, PI2); c.fill();
      c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(-9, -2, 4, 2.5, -.6, 0, PI2); c.fill();
    } else if (q.k === 'tete') {
      c.fillStyle = '#2B2B3A'; rrect(c, -10, -18, 20, 22, 3); c.fill();
      c.fillStyle = '#E8322B'; c.fillRect(-10, -2, 20, 5);
      c.fillStyle = '#2B2B3A'; c.beginPath(); c.ellipse(0, 5, 19, 5, 0, 0, PI2); c.fill();
      c.fillStyle = '#FFD23F'; c.beginPath(); c.moveTo(-8, 13); c.lineTo(-4, 18); c.lineTo(0, 13); c.lineTo(4, 18); c.lineTo(8, 13); c.lineTo(8, 19); c.lineTo(-8, 19); c.fill();
    } else if (q.k === 'cape') {
      c.fillStyle = '#C7271F'; c.beginPath(); c.moveTo(-8, -16); c.lineTo(8, -16); c.quadraticCurveTo(14, 4, 18, 18); c.quadraticCurveTo(0, 13, -18, 18); c.quadraticCurveTo(-14, 4, -8, -16); c.fill();
      c.fillStyle = '#FFD23F'; c.beginPath(); c.arc(0, -15, 4, 0, PI2); c.fill();
      c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-4, -10); c.lineTo(-8, 14); c.moveTo(4, -10); c.lineTo(8, 14); c.stroke();
    } else if (q.k === 'habit') {
      c.fillStyle = '#4D9DE0'; c.beginPath(); c.moveTo(-7, -16); c.lineTo(-18, -9); c.lineTo(-13, 0); c.lineTo(-10, -3); c.lineTo(-10, 17); c.lineTo(10, 17); c.lineTo(10, -3); c.lineTo(13, 0); c.lineTo(18, -9); c.lineTo(7, -16); c.quadraticCurveTo(0, -9, -7, -16); c.fill();
      c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(0, -2, 2, 0, PI2); c.arc(0, 6, 2, 0, PI2); c.fill();
    }
    c.restore();
  }

  function dessineBouton(g, c, b) {
    var s = g.s, q = Q[b.q], rep = s.poses[q.k], pr = s.presseB && s.presseB.i === b.q ? 1 - Math.min(1, s.presseB.t / .25) : 0;
    var conseil = s.conseil === b.q, k = 1 - .08 * pr + (conseil ? .04 * Math.sin(g.t * 9) : 0);
    c.save(); c.translate(b.x + b.w / 2, b.y + b.h / 2); c.scale(k, k);
    if (!rep) { c.fillStyle = 'rgba(0,0,0,.25)'; rrect(c, -b.w / 2, -b.h / 2 + 4, b.w, b.h, 14); c.fill(); }
    c.fillStyle = rep ? '#9BC9C2' : '#FFFFFF'; rrect(c, -b.w / 2, -b.h / 2, b.w, b.h, 14); c.fill();
    if (!rep) { c.fillStyle = '#EAF6F4'; rrect(c, -b.w / 2 + 4, b.h / 2 - 30, b.w - 8, 26, 9); c.fill(); }
    if (conseil) { c.strokeStyle = '#FFB000'; c.lineWidth = 4; rrect(c, -b.w / 2, -b.h / 2, b.w, b.h, 14); c.stroke(); }
    icone(c, q, 0, -14, !!rep);
    O.texte(c, q.lib, 0, b.h / 2 - 17, { taille: 15, couleur: rep ? '#3E6E68' : '#1B4F49' });
    if (rep) {
      // réponse déjà donnée : coche verte ou croix rouge dessinée
      c.save(); c.translate(b.w / 2 - 15, -b.h / 2 + 15);
      c.fillStyle = rep === 'oui' ? '#2EB872' : '#E8322B'; c.beginPath(); c.arc(0, 0, 12, 0, PI2); c.fill();
      c.strokeStyle = '#fff'; c.lineWidth = 3.5; c.lineCap = 'round'; c.beginPath();
      if (rep === 'oui') { c.moveTo(-5, 0); c.lineTo(-1, 4); c.lineTo(6, -4); } else { c.moveTo(-4.5, -4.5); c.lineTo(4.5, 4.5); c.moveTo(4.5, -4.5); c.lineTo(-4.5, 4.5); }
      c.stroke(); c.restore();
    }
    c.restore();
  }

  function main(g, c, x, y) {
    var b = Math.sin(g.t * 6) * 6;
    c.save(); c.translate(x + 18, y + 4 + b); c.rotate(-.35);
    c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(4, 26, 16, 5, 0, 0, PI2); c.fill();
    c.fillStyle = '#FFFFFF'; c.strokeStyle = '#1B4F49'; c.lineWidth = 3;
    rrect(c, -6, -26, 12, 30, 6); c.fill(); c.stroke();
    rrect(c, -14, -2, 32, 26, 10); c.fill(); c.stroke();
    c.restore();
  }

  function dessineMystere(g, c) {
    var s = g.s, x = 16, y = 64, w = 66, h = 76;
    c.save(); c.translate(x + w / 2, y + h / 2);
    var f = s.mystere, sx = Math.abs(Math.cos(f * Math.PI)), b = 1 + .04 * Math.sin(g.t * 3);
    c.scale(Math.max(.02, sx) * b, b);
    if (f < .5) { c.drawImage(DOS, -w / 2, -h / 2, w, h); }
    else {
      c.fillStyle = '#fff'; rrect(c, -w / 2, -h / 2, w, h, 10); c.fill();
      portrait(g, c, s.secret, -w / 2 + 4, -h / 2 + 4, w - 8, h - 8);
      c.strokeStyle = '#FFB000'; c.lineWidth = 3; rrect(c, -w / 2 + 1.5, -h / 2 + 1.5, w - 3, h - 3, 9); c.stroke();
    }
    c.restore();
  }

  function dessineBulle(g, c) {
    var s = g.s, b = s.bulle, x = 92, y = 66, w = 286, h = 72, ap = ease.back(Math.min(1, b.t * 4));
    c.save(); c.translate(x, y + h / 2); c.scale(.85 + .15 * ap, .85 + .15 * ap); c.translate(-x, -(y + h / 2));
    c.fillStyle = 'rgba(120,70,20,.18)'; rrect(c, x, y + 4, w, h, 18); c.fill();
    c.fillStyle = '#FFFFFF'; rrect(c, x, y, w, h, 18); c.fill();
    c.beginPath(); c.moveTo(x + 2, y + 30); c.lineTo(x - 10, y + 40); c.lineTo(x + 2, y + 48); c.fill();
    if (b.oui == null) {
      O.texte(c, b.txt, x + w / 2, y + 26, { taille: b.txt.length > 30 ? 16 : 19, couleur: '#1B4F49' });
      O.texte(c, s.q === 0 ? 'Touche une question en bas' : s.q + (s.q > 1 ? ' questions posées' : ' question posée'), x + w / 2, y + 52, { taille: 14, couleur: '#7A8B88', gras: false });
    } else {
      O.texte(c, b.txt, x + w / 2, y + 22, { taille: b.txt.length > 26 ? 14 : 16, couleur: '#1B4F49' });
      var rep = b.oui ? 'OUI !' : 'NON !', z = 1 + .2 * (1 - ease.out(Math.min(1, b.t * 3)));
      c.save(); c.translate(x + w / 2, y + 50); c.scale(z, z);
      c.fillStyle = b.oui ? '#2EB872' : '#E8322B'; rrect(c, -48, -15, 96, 30, 15); c.fill();
      O.texte(c, rep, 0, 1, { taille: 22, couleur: '#fff' });
      c.restore();
    }
    c.restore();
  }

  function dessineVictoire(g, c) {
    var s = g.s, t = s.tPhase, a = Math.min(1, t * 3), k = s.trouve;
    // voile + rayons qui tournent derrière le portrait géant
    c.save(); c.globalAlpha = .55 * a; c.fillStyle = '#1B2530'; c.fillRect(0, 140, W, 420); c.restore();
    c.save(); c.translate(W / 2, 340); c.rotate(g.t * .8); c.globalAlpha = .35 * a;
    for (var i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#FFE066' : '#FFB000'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 260, i * PI2 / 12, (i + .5) * PI2 / 12); c.fill(); }
    c.restore();
    var z = ease.back(Math.min(1, t * 2.2)), w = 150 * z, h = 168 * z;
    c.save(); c.translate(W / 2, 330); c.rotate(Math.sin(g.t * 4) * .04);
    c.shadowColor = 'rgba(255,200,0,.9)'; c.shadowBlur = 30;
    c.fillStyle = '#fff'; rrect(c, -w / 2, -h / 2, w, h, 18); c.fill(); c.shadowBlur = 0;
    if (z > .2) {
      portrait(g, c, k.p, -w / 2 + 8, -h / 2 + 8, w - 16, h - 46);
      c.fillStyle = P[k.p].c; rrect(c, -w / 2 + 7, h / 2 - 36, w - 14, 28, 10); c.fill();
      nomAjuste(c, P[k.p].nom, 0, h / 2 - 22, w - 24, 19, '#fff');
    }
    c.restore();
    // la grande bannière « TROUVÉ EN 3 QUESTIONS ! »
    var zb = ease.back(clamp((t - .15) * 3, 0, 1));
    if (zb > 0) {
      c.save(); c.translate(W / 2, 462); c.scale(zb, zb); c.rotate(-.04);
      c.fillStyle = '#C2410C'; rrect(c, -176, -30, 352, 66, 20); c.fill();
      c.fillStyle = '#FF7A1A'; rrect(c, -176, -34, 352, 62, 20); c.fill();
      c.fillStyle = 'rgba(255,255,255,.25)'; rrect(c, -168, -30, 336, 14, 7); c.fill();
      O.texte(c, s.banniere.txt, 0, -2, { taille: s.banniere.txt.length > 22 ? 25 : 30, couleur: '#fff', contour: '#7A2E05', epaisseur: 5 });
      c.restore();
    }
  }

  function dessine(g, c) {
    var s = g.s; if (!FOND) fabriqueFond();
    c.drawImage(FOND, 0, 0, W, H);
    if (!s.cartes) return;
    dessineMystere(g, c); dessineBulle(g, c);
    var r = restants(g), seul = (s.phase === 'jeu' && r.length === 1) ? r[0] : null, i;
    for (i = 0; i < s.cartes.length; i++) dessineCarte(g, c, s.cartes[i], s.cartes[i] === seul);
    for (i = 0; i < BOUTONS.length; i++) dessineBouton(g, c, BOUTONS[i]);
    if (s.phase === 'gagne') dessineVictoire(g, c);
    // main d'aide : au tout début, quand il ne reste qu'un portrait, ou après 5 s sans geste
    if (s.phase === 'jeu' && g.etat === 'jeu') {
      if (seul) main(g, c, seul.x + CW / 2, seul.y + CH / 2);
      else if (s.conseil >= 0 && (s.manche === 1 && s.q === 0 || s.repos > 5)) { var b = BOUTONS[s.conseil]; main(g, c, b.x + b.w / 2, b.y + b.h / 2); }
    }
    // confettis
    for (i = 0; i < s.conf.length; i++) {
      var p = s.conf[i]; c.save(); c.globalAlpha = clamp(p.vie, 0, 1); c.translate(p.x, p.y); c.rotate(p.r); c.fillStyle = p.c; c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); c.restore();
    }
  }

  /* ================================================================== */
  /* 5. DÉCLARATION                                                      */
  /* ================================================================== */
  var images = {}; P.forEach(function (p) { images[p.k] = 'img/' + p.k + '.webp'; });

  FeuGame.define('devine-le-vegefruit', {
  musique: true,
    titre: 'Devine le Végé-fruité',
    genre: 'Enfants · Déduction',
    accroche: 'Pose les bonnes questions et trouve le Végé-fruité caché !',
    regles: [
      'Touche une question en bas : les portraits qui ne vont pas se retournent.',
      'Touche le Végé-fruité que tu penses avoir trouvé.',
      'Moins de questions = plus de points. Le plus de manches en 90 secondes !'
    ],
    duree: 90,
    vies: 0,
    paliers: [350, 1100, 2000],
    images: images,

    debut: function (g) {
      g.s = { manche: 0, trouves: 0, serie: 0, dernier: -1, conf: [], cartes: null, phase: 'entree', tPhase: 0, verrou: 1, q: 0, poses: {}, conseil: -1, repos: 0, presseB: null, appui: null, cles: Q.map(function (q) { return q.k; }) };
      nouvelleManche(g);
      // l'écran d'accueil montre déjà la grille posée
      if (g.etat !== 'jeu') g.s.cartes.forEach(function (k) { k.f = 0; k.retard = 0; });
    },

    avance: function (g, dt) {
      var s = g.s, i;
      s.tPhase += dt; s.tManche += dt; s.repos += dt; s.verrou = Math.max(0, s.verrou - dt); s.bulle.t += dt;
      if (s.presseB) s.presseB.t += dt;
      // animation des retournements (f va vers la cible, après un petit retard)
      var tic = 0;
      for (i = 0; i < s.cartes.length; i++) {
        var k = s.cartes[i];
        if (k.sec > 0) k.sec = Math.max(0, k.sec - dt);
        if (k.presse > 0) k.presse -= dt;
        if (k.croix > 0 && k.f > .5) k.croix = 0;
        if (k.retard > 0) { k.retard -= dt; continue; }
        var avant = k.f;
        if (k.f < k.cible) k.f = Math.min(k.cible, k.f + dt * 4.5); else if (k.f > k.cible) k.f = Math.max(k.cible, k.f - dt * 4.5);
        if (avant < .5 && k.f >= .5 && s.phase === 'jeu') tic++;
      }
      if (tic) g.son('tic');
      if (s.phase === 'entree') {
        if (s.tPhase < .05) s.cartes.forEach(function (k) { k.cible = 0; });
        if (s.tPhase > .1 + s.cartes.length * .035 + .3) { s.phase = 'jeu'; s.tPhase = 0; s.tManche = 0; }
      } else if (s.phase === 'gagne') {
        s.mystere = Math.min(1, s.mystere + dt * 3);
        if (s.tPhase > 2) {
          s.phase = 'sortie'; s.tPhase = 0; g.centre('');
          s.cartes.forEach(function (k, j) { k.cible = 1; k.retard = j * .02; });
        }
      } else if (s.phase === 'sortie') {
        s.mystere = Math.max(0, s.mystere - dt * 3);
        if (s.tPhase > .55) nouvelleManche(g);
      }
      s.conseil = s.phase === 'jeu' ? meilleureQuestion(g) : -1;
      for (i = s.conf.length - 1; i >= 0; i--) {
        var p = s.conf[i]; p.vy += 520 * dt; p.vx *= .99; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.rv * dt; p.vie -= dt;
        if (p.vie <= 0 || p.y > H + 20) s.conf.splice(i, 1);
      }
    },

    dessine: dessine,

    appui: function (g, x, y) {
      var s = g.s; s.appui = cible(g, x, y);
      if (s.appui && s.appui.type === 'c' && s.phase === 'jeu' && !s.cartes[s.appui.i].out) s.cartes[s.appui.i].presse = .12;
    },
    relache: function (g, x, y) {
      var s = g.s, a = s.appui, b = cible(g, x, y); s.appui = null;
      // le geste compte si le doigt est relâché sur le même bouton ou la même carte
      if (!a || !b || a.type !== b.type || a.i !== b.i) return;
      if (s.phase !== 'jeu' || s.verrou > 0) return;
      if (b.type === 'q') poseQuestion(g, b.i);
      else { var k = s.cartes[b.i]; if (!k.out && k.f < .5) devine(g, k); }
    }
  });
})();
