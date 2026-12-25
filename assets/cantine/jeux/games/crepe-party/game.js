/*
 * Crêpe Party — FoodEatUp Game
 * Deux façons de jouer, choisies après « Jouer » (ou par ?mode=service / ?mode=creation dans l'adresse) :
 *  - Le service (1 min 30) : un client commande une crêpe sucrée ou une galette salée (taille, garnitures, pliage).
 *    On choisit la pâte, on la verse en maintenant, on l'étale au doigt sur la crêpière, on la retourne quand elle
 *    est dorée, on pose les garnitures et on la plie. Note sur 100 multipliée par la rapidité.
 *    Jamais d'échec : une crêpe ratée rapporte seulement moins.
 *  - Création libre (sans chrono, sans points) : on compose sa crêpe parmi 35 garnitures.
 *    À la fin : Sauvegarder / Commander / Partager sur Cocuisinage, envoyés à l'hôte par message
 *    ({source:'feu-game', type:'creation', action, slug, creation}) ; « Sauvegarder » garde aussi
 *    la crêpe dans localStorage (clé feu_creations, 20 dernières). Aucun appel réseau.
 */
(function () {
  'use strict';

  /* ======================================================================
   *  Boîte à outils commune des jeux de composition (même socle que Pizza Creator).
   *  Rien ici ne touche au réseau : seuls des messages sont envoyés à l'hôte.
   * ====================================================================== */
  var P = { creme: '#FFF8EE', brun: '#3A2418', orange: '#FF8A3D', orangeF: '#D9631C', jaune: '#FFC94A',
    vert: '#3FAF6B', vertF: '#2A8650', rouge: '#E2462F', bleu: '#3D7BF0', gris: '#B9AFA5', encre: '#5A3A28', doux: '#8A6A55' };
  var CX = 195;

  function R(x, y, w, h, v) { return { x: x, y: y, w: w, h: h, v: v }; }
  function dans(x, y, b) { return !!b && x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h; }
  var cacheHex = {};
  function rvb(h) { if (!cacheHex[h]) { var n = parseInt(h.slice(1), 16); cacheHex[h] = [n >> 16, (n >> 8) & 255, n & 255]; } return cacheHex[h]; }
  function mix(a, b, t) { var x = rvb(a), y = rvb(b); t = t < 0 ? 0 : (t > 1 ? 1 : t); return 'rgb(' + Math.round(x[0] + (y[0] - x[0]) * t) + ',' + Math.round(x[1] + (y[1] - x[1]) * t) + ',' + Math.round(x[2] + (y[2] - x[2]) * t) + ')'; }
  function mixHex(a, b, t) { var x = rvb(a), y = rvb(b); t = t < 0 ? 0 : (t > 1 ? 1 : t); var v = [0, 1, 2].map(function (i) { var n = Math.round(x[i] + (y[i] - x[i]) * t).toString(16); return n.length < 2 ? '0' + n : n; }); return '#' + v.join(''); }
  function rgba(h, a) { var x = rvb(h); return 'rgba(' + x[0] + ',' + x[1] + ',' + x[2] + ',' + a + ')'; }
  function etoile(c, x, y, r, rot) { c.beginPath(); for (var i = 0; i < 10; i++) { var a = (rot || 0) - Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .48 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); }
  function rond(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, Math.max(.1, r), 0, 6.2832); c.fill(); }
  function rr(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function coeur(c, x, y, r) { c.beginPath(); c.moveTo(x, y + r * .9); c.bezierCurveTo(x - r * 1.4, y - r * .1, x - r * .7, y - r * 1.1, x, y - r * .45); c.bezierCurveTo(x + r * .7, y - r * 1.1, x + r * 1.4, y - r * .1, x, y + r * .9); c.closePath(); }
  function aHote() { try { return (window.parent && window.parent !== window) || !!(window.FeuGameHost && window.FeuGameHost.postMessage); } catch (e) { return false; } }
  var MODE_URL = (function () { try { var m = new URLSearchParams(location.search).get('mode'); return m === 'creation' || m === 'service' ? m : ''; } catch (e) { return ''; } })();

  /* ---------- Dégradés communs (créés une fois) ---------- */
  function degradesKit(g, c, d) {
    d.orange = c.createLinearGradient(0, 0, 0, 56); d.orange.addColorStop(0, '#FFB24A'); d.orange.addColorStop(1, '#FF8A1E');
    d.vert = c.createLinearGradient(0, 0, 0, 56); d.vert.addColorStop(0, '#55C985'); d.vert.addColorStop(1, '#2FA35E');
    return d;
  }

  /* ---------- Cartes, boutons, aide ---------- */
  function carte(g, c, x, y, w, h, r, col) {
    c.save(); c.shadowColor = 'rgba(90,40,10,.22)'; c.shadowBlur = 14; c.shadowOffsetY = 5;
    c.fillStyle = col || '#fff'; rr(c, x, y, w, h, r); c.fill(); c.restore();
  }
  function bouton(g, c, b, txt, o) {
    o = o || {}; var s = g.s, appuye = (s.presse === b && s.horloge - s.presseT < .15) || o.enfonce, dy = appuye ? 4 : 0;
    var coul = o.coul || 'orange', inactif = o.inactif;
    var dessus = inactif ? '#E6DCD2' : (coul === 'vert' ? s.gr.vert : (coul === 'blanc' ? '#FFFFFF' : (coul === 'bleu' ? '#4D8DF5' : (coul === 'rose' ? '#F06A9B' : s.gr.orange))));
    var dessous = inactif ? '#CBBDB0' : (coul === 'vert' ? '#1F7A45' : (coul === 'blanc' ? '#D9C9B8' : (coul === 'bleu' ? '#2A5FC0' : (coul === 'rose' ? '#B8406D' : P.orangeF))));
    if (o.choisi) { c.save(); c.shadowColor = '#FFB24A'; c.shadowBlur = 16; c.fillStyle = '#FFF3D6'; rr(c, b.x - 4, b.y - 4, b.w + 8, b.h + 10, 18); c.fill(); c.restore(); }
    c.fillStyle = dessous; rr(c, b.x, b.y + 5, b.w, b.h, 16); c.fill();
    c.save(); c.translate(0, dy);
    c.fillStyle = dessus;
    if (dessus.addColorStop) { c.translate(b.x, b.y); rr(c, 0, 0, b.w, b.h, 16); c.fill(); c.translate(-b.x, -b.y); } else { rr(c, b.x, b.y, b.w, b.h, 16); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,.25)'; rr(c, b.x + 8, b.y + 4, b.w - 16, 10, 5); c.fill();
    if (o.choisi) { c.strokeStyle = P.orangeF; c.lineWidth = 3; rr(c, b.x, b.y, b.w, b.h, 16); c.stroke(); }
    if (o.icone) o.icone(c, b.x + 30, b.y + b.h / 2);
    g.texte(c, txt, b.x + b.w / 2 + (o.decal || 0), b.y + b.h / 2 + 1, { taille: o.taille || 19, couleur: coul === 'blanc' || inactif ? P.brun : '#fff', contour: coul === 'blanc' || inactif ? null : 'rgba(120,50,0,.35)', epaisseur: 3 });
    c.restore();
  }
  function appuie(g, b) { g.s.presse = b; g.s.presseT = g.s.horloge; g.son('tap'); g.vibre(8); }
  function main(g, c, x, y, p) {
    if (p > 0) { c.strokeStyle = 'rgba(217,99,28,' + (1 - p) + ')'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 10 + p * 18, 0, 6.28); c.stroke(); }
    c.save(); c.translate(x, y + (p > 0 && p < .35 ? 3 : 0)); c.rotate(-.35);
    c.fillStyle = '#fff'; c.strokeStyle = P.encre; c.lineWidth = 2.5; c.lineJoin = 'round';
    rr(c, -13, 22, 32, 28, 11); c.fill(); c.stroke(); rr(c, -7, -2, 14, 36, 7); c.fill(); c.stroke(); c.fillRect(-5.6, 23, 11.2, 12);
    c.restore();
  }
  function decoupe(g, c, txt, x, y, larg, taille, maxL, coul) {
    c.save(); c.font = '600 ' + taille + 'px "Baloo 2", system-ui, sans-serif'; var mots = txt.split(' '), l = '', n = 0;
    for (var i = 0; i < mots.length; i++) { var essai = l ? l + ' ' + mots[i] : mots[i]; if (c.measureText(essai).width > larg && l) { if (n === maxL - 1) { l += '…'; break; } g.texte(c, l, x, y + n * (taille + 6), { taille: taille, couleur: coul || P.brun, gras: false }); n++; l = mots[i]; } else l = essai; }
    if (l) g.texte(c, l, x, y + n * (taille + 6), { taille: taille, couleur: coul || P.brun, gras: false });
    c.restore();
  }
  function rayons(g, c, x, y, coul, rot, long) {
    c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = coul;
    for (var i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(-20, -(long || 200)); c.lineTo(20, -(long || 200)); c.closePath(); c.fill(); }
    c.restore();
  }

  /* ---------- Personnages (clients) ---------- */
  var CLIENTS = [
    { peau: '#F6C9A0', cheveux: '#5A3522', style: 'chapeau', habit: '#4FA3E8' },
    { peau: '#C98E62', cheveux: '#2B1B14', style: 'nattes', habit: '#F27A8A' },
    { peau: '#F2D3B3', cheveux: '#E59A3B', style: 'casquette', habit: '#3FAF6B' },
    { peau: '#8C5A3C', cheveux: '#1E1410', style: 'boucles', habit: '#9B7BE0' },
    { peau: '#FADCC2', cheveux: '#B33A2A', style: 'chignon', habit: '#FFB23A' }
  ];
  function client(g, c, x, y, r, cl, humeur, t) {
    c.save(); c.translate(x, y + Math.sin(t * 2.3) * r * .03);
    if (humeur >= 2) c.rotate(Math.sin(t * 8) * .05);
    if (cl.style === 'nattes') { rond(c, -r * .95, r * .2, r * .3, cl.cheveux); rond(c, r * .95, r * .2, r * .3, cl.cheveux); }
    if (cl.style === 'boucles') for (var b = 0; b < 9; b++) { var ab = Math.PI + b * .39; rond(c, Math.cos(ab) * r * .92, Math.sin(ab) * r * .82 - r * .1, r * .3, cl.cheveux); }
    if (cl.style === 'chignon') rond(c, 0, -r * 1.05, r * .35, cl.cheveux);
    rond(c, 0, 0, r, cl.peau);
    c.fillStyle = cl.cheveux; c.beginPath(); c.arc(0, -r * .05, r * 1.01, Math.PI * 1.08, Math.PI * 1.92); c.quadraticCurveTo(0, -r * .45, -r * .99, -r * .3); c.fill();
    if (cl.style === 'chapeau') { c.fillStyle = '#FFFFFF'; rr(c, -r * .62, -r * 1.55, r * 1.24, r * .7, r * .3); c.fill(); rond(c, -r * .35, -r * 1.55, r * .38, '#fff'); rond(c, r * .3, -r * 1.6, r * .42, '#fff'); c.fillStyle = '#E9E2D6'; c.fillRect(-r * .62, -r * .95, r * 1.24, r * .14); }
    if (cl.style === 'casquette') { c.fillStyle = cl.habit; c.beginPath(); c.arc(0, -r * .32, r * .9, Math.PI, 0); c.fill(); c.fillRect(-r * .1, -r * .42, r * 1.25, r * .18); rond(c, 0, -r * 1.2, r * .12, '#fff'); }
    rond(c, -r * .58, r * .3, r * .17, 'rgba(242,122,138,.45)'); rond(c, r * .58, r * .3, r * .17, 'rgba(242,122,138,.45)');
    var clign = (t % 3.6) > 3.45; c.strokeStyle = P.brun; c.lineWidth = Math.max(2, r * .08); c.lineCap = 'round';
    for (var k = -1; k <= 1; k += 2) {
      if (humeur >= 2 || clign) { c.beginPath(); c.arc(k * r * .34, r * .05, r * .12, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
      else { rond(c, k * r * .34, r * .02, r * .1, P.brun); rond(c, k * r * .34 + r * .03, -r * .02, r * .035, '#fff'); }
    }
    if (humeur >= 2) { c.fillStyle = '#B84A3A'; c.beginPath(); c.arc(0, r * .36, r * .22, 0, Math.PI); c.closePath(); c.fill(); }
    else { c.beginPath(); c.arc(0, r * .3, r * (humeur >= 1 ? .2 : .12), .15 * Math.PI, .85 * Math.PI); c.stroke(); }
    c.restore();
  }

  /* ---------- Grille d'éléments rangés en catégories ---------- */
  var GRILLE_Y = 548;
  function onglet(i, n) { var w = (358 - (n - 1) * 4) / n; return R(16 + i * (w + 4), GRILLE_Y, w, 42); }
  function cellule(i) { return R(16 + (i % 5) * 72, GRILLE_Y + 50 + Math.floor(i / 5) * 74, 70, 68); }
  function grille(g, c, CATS, ING, opts) {
    var s = g.s, t = opts.demandes || [], i;
    carte(g, c, 8, GRILLE_Y - 8, 374, 760 - GRILLE_Y, 24);
    for (i = 0; i < CATS.length; i++) {
      var o = onglet(i, CATS.length), act = s.onglet === i;
      c.fillStyle = act ? P.orange : '#F6EDE3'; rr(c, o.x, o.y, o.w, o.h, 14); c.fill();
      g.texte(c, CATS[i].nom, o.x + o.w / 2, o.y + o.h / 2 + 1, { taille: CATS.length > 4 ? 12.5 : 14, couleur: act ? '#fff' : P.brun });
      var aDem = t.some(function (id) { return PAR_ID_K[id] && PAR_ID_K[id].cat === CATS[i].id; });
      if (aDem) rond(c, o.x + o.w - 7, o.y + 7, 5, act ? '#fff' : P.orange);
    }
    var liste = ING.filter(function (x) { return x.cat === CATS[s.onglet].id; });
    for (i = 0; i < liste.length && i < 10; i++) {
      var ce = cellule(i), ing = liste[i], sel = s.sel === ing.id, dem = t.indexOf(ing.id) >= 0;
      c.fillStyle = sel ? '#FFE2B8' : (dem ? '#FFF4E2' : '#FBF6F0'); rr(c, ce.x + 2, ce.y + 2, ce.w - 4, ce.h - 4, 14); c.fill();
      if (sel) { c.strokeStyle = P.orange; c.lineWidth = 3; rr(c, ce.x + 2, ce.y + 2, ce.w - 4, ce.h - 4, 14); c.stroke(); }
      else if (dem) { c.strokeStyle = 'rgba(255,138,61,.55)'; c.lineWidth = 2; c.setLineDash([4, 4]); rr(c, ce.x + 2, ce.y + 2, ce.w - 4, ce.h - 4, 14); c.stroke(); c.setLineDash([]); }
      c.save(); c.translate(ce.x + ce.w / 2, ce.y + 27 + (sel ? Math.sin(s.horloge * 6) * 1.5 : 0)); var k = sel ? 1.05 : .95; c.scale(k, k); opts.icone(c, ing); c.restore();
      g.texte(c, ing.court || ing.nom, ce.x + ce.w / 2, ce.y + 56, { taille: 10.5, couleur: P.brun, gras: false });
    }
  }
  /* Renvoie l'élément touché dans la grille (ou change d'onglet). */
  function grilleAppui(g, x, y, CATS, ING) {
    var s = g.s, i;
    if (y >= GRILLE_Y && y <= GRILLE_Y + 42) { for (i = 0; i < CATS.length; i++) if (dans(x, y, onglet(i, CATS.length))) { s.onglet = i; g.son('tap'); return { onglet: i }; } return { rien: 1 }; }
    if (y >= GRILLE_Y + 48) {
      var liste = ING.filter(function (k) { return k.cat === CATS[s.onglet].id; });
      for (i = 0; i < liste.length; i++) if (dans(x, y, cellule(i))) { s.sel = liste[i].id; g.son('tap'); g.eclats(cellule(i).x + 35, cellule(i).y + 26, liste[i].c[0], 5, 80); return { ing: liste[i] }; }
      return { rien: 1 };
    }
    return null;
  }
  var PAR_ID_K = {};
  function indexer(ING, CATS) {           // position de chaque élément dans la grille : { id: [onglet, case] }
    var pos = {}; CATS.forEach(function (cat, k) { ING.filter(function (x) { return x.cat === cat.id; }).forEach(function (x, i) { pos[x.id] = [k, i]; PAR_ID_K[x.id] = x; }); });
    return pos;
  }

  /* ---------- Jauge à remplir (appui long) ---------- */
  function jauge(g, c, x, y, w, h, val, zc, hw, coulFond, etiquettes) {
    var zs = [[0, Math.max(0, zc - hw), '#F1E6DA'], [Math.max(0, zc - hw), Math.min(1, zc + hw), '#7DD3A0'], [Math.min(1, zc + hw), 1, '#F6C2B8']];
    c.save(); rr(c, x, y, w, h, h / 2); c.clip();
    for (var i = 0; i < 3; i++) { c.fillStyle = zs[i][2]; c.fillRect(x + w * zs[i][0], y, w * (zs[i][1] - zs[i][0]) + 1, h); }
    c.fillStyle = coulFond || P.orange; c.globalAlpha = .55; c.fillRect(x, y, w * g.clamp(val, 0, 1), h); c.globalAlpha = 1;
    c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(x, y, w, h * .3); c.restore();
    c.strokeStyle = '#fff'; c.lineWidth = 3; rr(c, x, y, w, h, h / 2); c.stroke();
    var cx = x + w * g.clamp(val, 0, 1); c.fillStyle = P.brun; c.beginPath(); c.moveTo(cx, y + 4); c.lineTo(cx - 9, y - 14); c.lineTo(cx + 9, y - 14); c.closePath(); c.fill();
    if (etiquettes) for (var k = 0; k < etiquettes.length; k++) g.texte(c, etiquettes[k][1], x + w * etiquettes[k][0], y + h + 13, { taille: 11, couleur: P.doux, gras: false });
  }
  function noteJauge(v, zc, hw) { var d = Math.abs(v - zc); if (d <= hw * .5) return 1; if (d <= hw) return 1 - .3 * (d - hw * .5) / (hw * .5); return Math.max(0, .7 - (d - hw) * 3); }

  /* ---------- Bandeaux : verdict et message ---------- */
  function verdict(g, mot, note) { g.s.verdict = { mot: mot, note: note, t0: g.s.horloge }; }
  function bandeauVerdict(g, c, y) {
    var s = g.s, v = s.verdict; if (!v) return;
    var age = s.horloge - v.t0; if (age > 1.1) { s.verdict = null; return; }
    var k = g.ease.back(Math.min(1, age / .25)), w = v.mot.length > 8 ? 220 : 170;
    var clair = v.note >= 85 ? '#5FD3A6' : (v.note >= 55 ? '#FBBF24' : '#F27A8A'), fonce = v.note >= 85 ? '#2F9E74' : (v.note >= 55 ? '#C9850A' : '#B8475A');
    c.save(); c.translate(CX, (y || 200) - age * 12); c.rotate(-.05); c.scale(k, k); c.globalAlpha = age > .85 ? Math.max(0, 1 - (age - .85) / .25) : 1;
    c.fillStyle = fonce; rr(c, -w / 2, -22, w, 52, 26); c.fill(); c.fillStyle = clair; rr(c, -w / 2, -26, w, 50, 25); c.fill();
    g.texte(c, v.mot, 0, 0, { taille: 25, contour: fonce, epaisseur: 4 }); c.restore();
  }
  function toast(g, c) {
    var s = g.s, t = s.toast; if (!t) return; var age = s.horloge - t.t0; if (age > 2.4) { s.toast = null; return; }
    var a = age < .2 ? age / .2 : (age > 2 ? 1 - (age - 2) / .4 : 1);
    c.save(); c.globalAlpha = a; c.font = '800 15px "Baloo 2", system-ui, sans-serif'; var w = Math.min(360, c.measureText(t.txt).width + 36);
    c.fillStyle = 'rgba(15,26,35,.88)'; rr(c, CX - w / 2, 172 - (1 - a) * 10, w, 40, 20); c.fill();
    g.texte(c, t.txt, CX, 192 - (1 - a) * 10, { taille: 15 }); c.restore();
  }

  /* ---------- Choix du mode ---------- */
  var B_SERVICE = R(25, 440, 340, 112), B_CREA = R(25, 566, 340, 112);
  function cartMode(g, c, b, titre, sous, coul, k, dessinIcone) {
    var s = g.s, ab = g.ease.back(g.clamp((s.tp - .15 - k * .12) / .4, 0, 1)), pr = s.presse === b && s.horloge - s.presseT < .15;
    c.save(); c.translate(b.x + b.w / 2, b.y + b.h / 2 + (pr ? 3 : 0)); c.scale(ab, ab); c.translate(-(b.x + b.w / 2), -(b.y + b.h / 2));
    c.fillStyle = mix(coul, '#000000', .25); rr(c, b.x, b.y + 6, b.w, b.h, 24); c.fill();
    carte(g, c, b.x, b.y, b.w, b.h, 24);
    c.fillStyle = coul; rr(c, b.x, b.y, 12, b.h, 6); c.fill();
    rond(c, b.x + 64, b.y + b.h / 2, 40, mix(coul, '#FFFFFF', .75));
    if (k === 0) { c.save(); c.translate(b.x + 64, b.y + b.h / 2); c.fillStyle = '#fff'; rr(c, -22, -26, 44, 52, 6); c.fill(); c.strokeStyle = coul; c.lineWidth = 2.5; for (var i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-13, -14 + i * 10); c.lineTo(13 - (i % 2) * 8, -14 + i * 10); c.stroke(); } c.restore(); }
    else if (dessinIcone) dessinIcone(c, b.x + 64, b.y + b.h / 2);
    g.texte(c, titre, b.x + 118, b.y + 42, { taille: 24, couleur: P.brun, align: 'left' });
    g.texte(c, sous, b.x + 118, b.y + 72, { taille: 14, couleur: P.doux, align: 'left', gras: false });
    c.fillStyle = coul; c.beginPath(); c.moveTo(b.x + b.w - 30, b.y + b.h / 2 - 10); c.lineTo(b.x + b.w - 18, b.y + b.h / 2); c.lineTo(b.x + b.w - 30, b.y + b.h / 2 + 10); c.closePath(); c.fill();
    c.restore();
  }

  /* ---------- Fin d'une création libre ---------- */
  var B_SAUVE = R(24, 480, 166, 56), B_CMD = R(200, 480, 166, 56), B_PART = R(24, 546, 342, 56), B_NOUV = R(24, 612, 166, 56), B_MODE = R(200, 612, 166, 56);
  function panneauCreationFin(g, c, resume) {
    bouton(g, c, B_SAUVE, 'Sauvegarder', { coul: 'vert', taille: 18 });
    bouton(g, c, B_CMD, 'Commander', { coul: 'orange', taille: 18 });
    bouton(g, c, B_PART, 'Partager sur Cocuisinage', { coul: 'bleu', taille: 18 });
    bouton(g, c, B_NOUV, '↻ Rejouer', { coul: 'blanc', taille: 18 });
    bouton(g, c, B_MODE, 'Changer de mode', { coul: 'blanc', taille: 16 });
    carte(g, c, 12, 684, 366, 64, 20, 'rgba(255,255,255,.92)');
    decoupe(g, c, resume, CX, 704, 340, 13, 2);
  }
  /* Envoi à l'hôte : mêmes canaux et même enveloppe que le socle. */
  function envoie(slug, action, creation) {
    var m = { source: 'feu-game', type: 'creation', action: action, slug: slug, creation: creation };
    try { if (window.parent && window.parent !== window) window.parent.postMessage(m, '*'); } catch (e) {}
    try { if (window.FeuGameHost && window.FeuGameHost.postMessage) window.FeuGameHost.postMessage(JSON.stringify(m)); } catch (e) {}
    if (action === 'sauvegarder') {
      try { var l = JSON.parse(localStorage.getItem('feu_creations') || '[]'); if (!Array.isArray(l)) l = []; l.unshift(creation); localStorage.setItem('feu_creations', JSON.stringify(l.slice(0, 20))); } catch (e) {}
    }
    return m;
  }
  /* Gère les 5 boutons de fin ; renvoie vrai si l'appui a servi. */
  function appuiCreationFin(g, x, y, slug, mot, composer, nouvelle) {
    var s = g.s; if (s.tp < .4) return true;
    var act = dans(x, y, B_SAUVE) ? ['sauvegarder', B_SAUVE] : dans(x, y, B_CMD) ? ['commander', B_CMD] : dans(x, y, B_PART) ? ['partager-cocuisinage', B_PART] : null;
    if (act) {
      appuie(g, act[1]); var cr = composer(); envoie(slug, act[0], cr); s.envoyes.push(act[0]); g.son('caisse'); g.eclats(act[1].x + act[1].w / 2, act[1].y, ['#FFE066', '#fff', '#55C985'], 12, 160);
      var relie = aHote();
      s.toast = { t0: s.horloge, txt: act[0] === 'sauvegarder' ? mot + ' sauvegardé !' : (act[0] === 'commander' ? (relie ? 'Demande envoyée au restaurant !' : 'Pas d\'application reliée : création gardée ici') : (relie ? 'Prête à partager sur Cocuisinage !' : 'Pas d\'application reliée : création gardée ici')) };
      if (!relie && act[0] !== 'sauvegarder') envoie(slug, 'sauvegarder', cr);
      return true;
    }
    if (dans(x, y, B_NOUV)) { appuie(g, B_NOUV); nouvelle(); g.son('niveau'); return true; }
    if (dans(x, y, B_MODE)) { appuie(g, B_MODE); s.mode = null; s.phase = 'mode'; s.tp = 0; g.centre(''); return true; }
    return false;
  }

  /* ---------- Résultat d'une commande ---------- */
  function etoilesResultat(g, c, cy, et) {
    var s = g.s;
    for (var i = 0; i < 3; i++) {
      var te = g.clamp((s.tp - .25 - i * .2) / .3, 0, 1), ex = CX + (i - 1) * 66, ey = cy - (i === 1 ? 14 : 0);
      c.fillStyle = 'rgba(90,40,10,.15)'; etoile(c, ex, ey + 4, 30, (i - 1) * .2); c.fill(); c.fillStyle = '#F1E4D6'; etoile(c, ex, ey, 30, (i - 1) * .2); c.fill();
      if (i < et && te > 0) { var ke = g.ease.back(te); c.fillStyle = '#F2A516'; etoile(c, ex, ey + 3, 30 * ke, (i - 1) * .2); c.fill(); c.fillStyle = '#FFD23F'; etoile(c, ex, ey, 30 * ke, (i - 1) * .2); c.fill(); }
    }
  }
  function panneauResultat(g, c, r, lignes) {
    carte(g, c, 12, 544, 366, 204, 26);
    var dit = r.et === 3 ? 'Parfait, exactement ce que je voulais !' : (r.et === 2 ? 'Merci, ça a l\'air délicieux !' : 'Merci ! La prochaine sera parfaite.');
    g.texte(c, dit, CX, 568, { taille: 16, couleur: P.brun });
    for (var i = 0; i < lignes.length; i++) { g.texte(c, lignes[i][0], 40, 598 + i * 25, { taille: 15, couleur: P.doux, align: 'left', gras: false }); g.texte(c, lignes[i][1], 214, 598 + i * 25, { taille: 15, couleur: P.brun, align: 'right' }); }
    c.fillStyle = '#FFE9B0'; rr(c, 240, 620, 120, 68, 24); c.fill(); g.texte(c, '+' + r.pts, 300, 648, { taille: 32, couleur: P.orangeF }); g.texte(c, 'points', 300, 674, { taille: 12, couleur: P.doux, gras: false });
  }
  function pc(v) { return Math.round(v * 100) + ' %'; }
  /* Note finale : q sur 100, multipliée par la rapidité (×0,6 à ×1,2). */
  function finaliser(g, q, duree, rapide, lent) {
    var rap = g.clamp(1 - (duree - rapide) / (lent - rapide), 0, 1), mult = .6 + .6 * rap;
    q = Math.max(0, Math.min(100, Math.round(q)));
    return { q: q, mult: mult, pts: q > 0 ? Math.round(q * mult) : 0, et: q >= 85 ? 3 : (q >= 60 ? 2 : (q > 0 ? 1 : 0)), donne: false };
  }

  /* ---------- Chrono du service ---------- */
  function chrono(g, dt, DUREE, nom) {
    var s = g.s; if (s.mode !== 'service' || s.phase === 'mode') return false;
    s.chrono -= dt;
    var sec = Math.max(0, Math.ceil(s.chrono)), aff = nom + ' ' + s.n + ' · ' + Math.floor(sec / 60) + ':' + (sec % 60 < 10 ? '0' : '') + (sec % 60);
    if (aff !== s.affiche) { s.affiche = aff; g.centre(aff); if (sec <= 5 && sec > 0) g.son('tic'); }
    if (s.chrono <= 0) { g.centre(''); g.termine(true); return true; }
    return false;
  }
  function anneauChrono(g, c, x, y, DUREE) {
    var s = g.s; if (s.mode !== 'service') return; var fr = s.chrono / DUREE;
    c.strokeStyle = '#F1E4D6'; c.lineWidth = 5; c.beginPath(); c.arc(x, y, 14, 0, 6.28); c.stroke();
    c.strokeStyle = s.chrono <= 10 ? P.rouge : P.orange; c.beginPath(); c.arc(x, y, 14, -1.571, -1.571 + fr * 6.283); c.stroke();
  }
  /* Petite pastille « 2/3 » sous une icône de commande. */
  function compteur(g, c, x, y, k, q) {
    var juste = k === q, coul = juste ? P.vertF : (k > q ? P.rouge : P.brun);
    c.fillStyle = juste ? '#D9F5E3' : '#fff'; rr(c, x, y, 26, 16, 8); c.fill(); c.strokeStyle = coul; c.lineWidth = 1.5; rr(c, x, y, 26, 16, 8); c.stroke();
    g.texte(c, k + '/' + q, x + 13, y + 8.5, { taille: 11, couleur: coul });
  }
  function puce(g, c, x, y, txt, coul) {
    c.save(); c.font = '800 13px "Baloo 2", system-ui, sans-serif'; var lw = c.measureText(txt).width + 16;
    c.fillStyle = mix(coul, '#FFFFFF', .82); rr(c, x, y, lw, 22, 11); c.fill(); c.fillStyle = coul; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillText(txt, x + 8, y + 11.5); c.restore();
    return lw + 5;
  }
  function etatPuce(v, w) { return v === null || v === undefined ? '#B0998A' : (v === w ? P.vertF : P.rouge); }

  /* ======================================================================
   *  Crêpe Party
   * ====================================================================== */
  var SLUG = 'crepe-party', DUREE = 90, PY = 318, MAX_PIECES = 70;
  var CEL = 14, NC = 19, X0 = CX - NC * CEL / 2, Y0 = PY - NC * CEL / 2;      // grille d'étalement
  var PATES = { froment: { nom: 'Froment', type: 'Sucrée', cru: '#F7E7B8', dore: '#EBB35A', brule: '#7A4320' },
    sarrasin: { nom: 'Sarrasin', type: 'Salée', cru: '#D8C3A0', dore: '#A9774A', brule: '#4A2E1C' } };
  var TAILLES = { N: { nom: 'Normale', v: .55 }, G: { nom: 'Grande', v: .82 } };
  var PLIS = { quatre: 'En quatre', rouleau: 'En rouleau', carre: 'En carré' };
  var CATS = [{ id: 'sucre', nom: 'Sucré' }, { id: 'fruit', nom: 'Fruits' }, { id: 'sale', nom: 'Salé' }, { id: 'fromage', nom: 'Fromages' }, { id: 'finition', nom: 'Finitions' }];

  function I(id, nom, cat, f, c, q, d, court) { return { id: id, nom: nom, cat: cat, f: f, c: c, q: q || [2, 5], d: d || '', court: court }; }
  var ING = [
    I('sucre', 'Sucre', 'sucre', 'sucre', ['#FFFFFF', '#E9E4DA'], [1, 2]),
    I('beurre', 'Beurre', 'sucre', 'beurre', ['#FFE48A', '#E9C255'], [1, 2]),
    I('chocolat', 'Chocolat fondu', 'sucre', 'filet', ['#5A3020', '#8A5238'], [1, 2], '', 'Chocolat'),
    I('choco-noisette', 'Crème chocolat-noisette', 'sucre', 'filet', ['#7A4A2A', '#A8744A'], [1, 2], 'epais', 'Choco-noisette'),
    I('caramel', 'Caramel au beurre salé', 'sucre', 'filet', ['#C46A1E', '#F0A55A'], [1, 2], '', 'Caramel'),
    I('confiture', 'Confiture de fraise', 'sucre', 'confiture', ['#D7263D', '#F26A7A'], [1, 2], '', 'Confiture'),
    I('miel', 'Miel', 'sucre', 'filet', ['#E99A1B', '#FFD27A'], [1, 2]),
    I('erable', 'Sirop d\'érable', 'sucre', 'filet', ['#A85A1E', '#E0954A'], [1, 2], '', 'Érable'),
    I('chantilly', 'Chantilly', 'sucre', 'chantilly', ['#FFFFFF', '#EDE6DA'], [2, 4]),
    I('citron', 'Citron', 'sucre', 'rondelle', ['#FFE14A', '#FFF6C4', '#FFE14A'], [1, 3], 'agrume'),
    I('banane', 'Banane', 'fruit', 'rondelle', ['#F7E07A', '#FFF6D4', '#C9A84A'], [3, 6], 'banane'),
    I('fraise', 'Fraise', 'fruit', 'demi', ['#E8352A', '#FF7A63', '#FFE38A']),
    I('framboise', 'Framboise', 'fruit', 'baie', ['#E8375E', '#FF8BA5']),
    I('myrtille', 'Myrtille', 'fruit', 'grains', ['#3D4FB5', '#8C9BEA'], [3, 5], 'gros'),
    I('pomme', 'Pomme', 'fruit', 'tranche', ['#FFF4D6', '#D8323A'], [3, 5], 'croissant'),
    I('poire', 'Poire', 'fruit', 'tranche', ['#F7EFC4', '#B8C94A']),
    I('kiwi', 'Kiwi', 'fruit', 'rondelle', ['#7A9A2A', '#9FD04A', '#2A1A10'], [2, 4], 'kiwi'),
    I('mangue', 'Mangue', 'fruit', 'cube', ['#FFAA2B', '#FFD07A']),
    I('oeuf', 'Œuf', 'sale', 'oeuf', ['#FFFFFF', '#FFB51E'], [1, 1]),
    I('jambon', 'Jambon', 'sale', 'jambon', ['#F2A3A8', '#E07A84'], [1, 3]),
    I('champignon', 'Champignon', 'sale', 'champi', ['#EBD8BF', '#BD9A74']),
    I('tomate', 'Tomate', 'sale', 'rondelle', ['#E5412C', '#F26A52', '#FFE07A'], [2, 5], 'pepins'),
    I('epinard', 'Épinards', 'sale', 'feuille', ['#1F6B36', '#5FA872'], [2, 4], 'grand'),
    I('oignon', 'Oignon', 'sale', 'anneau', ['#E9D29A', '#FFF4D6']),
    I('poivron', 'Poivron', 'sale', 'laniere', ['#E0322B', '#FF8A80']),
    I('pomme-de-terre', 'Pomme de terre', 'sale', 'cube', ['#F2DCA0', '#D9B86A'], [3, 5], '', 'P. de terre'),
    I('emmental', 'Emmental râpé', 'fromage', 'rape', ['#FFE48A', '#E9C255'], [2, 4], '', 'Emmental'),
    I('chevre', 'Chèvre', 'fromage', 'chevre', ['#FBF8F1', '#D7D0C2']),
    I('mozzarella', 'Mozzarella', 'fromage', 'disque', ['#FFFDF6', '#EFE6D2']),
    I('bleu', 'Fromage bleu', 'fromage', 'cube', ['#F4F1E8', '#DCD6C6'], [2, 4], 'veines', 'Bleu'),
    I('noix', 'Noix', 'finition', 'noix', ['#B8834D', '#8A5A2E']),
    I('amandes', 'Amandes effilées', 'finition', 'copeau', ['#F6E3C0', '#D9B98A'], [3, 5], '', 'Amandes'),
    I('ciboulette', 'Ciboulette', 'finition', 'brins', ['#3F9E4A', '#86D58A'], [2, 4]),
    I('poivre', 'Poivre', 'finition', 'paillettes', ['#3A2E28', '#6A5A4E'], [1, 2]),
    I('sesame', 'Sésame', 'finition', 'grains', ['#F3E6C4', '#FFFFFF'], [2, 4], 'mini')
  ];
  var PAR_ID = {}; ING.forEach(function (x) { PAR_ID[x.id] = x; });
  var SUCREES = ['sucre', 'fruit'], SALEES = ['sale', 'fromage'];

  var B_PATE = [R(30, 578, 160, 54, 'froment'), R(200, 578, 160, 54, 'sarrasin')], B_VERSER = R(30, 680, 330, 60);
  var B_CUIRE = R(115, 476, 160, 52), B_RETOURNER = R(60, 650, 270, 66), B_RETIRER = R(18, 476, 150, 52), B_PLIER = R(180, 476, 192, 52);
  var B_PLI = [R(20, 586, 110, 150, 'quatre'), R(140, 586, 110, 150, 'rouleau'), R(260, 586, 110, 150, 'carre')];

  /* ---------- Garnitures (≈ 26 px) ---------- */
  function piece(c, ing) {
    var a = ing.c[0], b = ing.c[1], d = ing.d, i;
    switch (ing.f) {
      case 'disque': c.fillStyle = b; c.beginPath(); c.ellipse(1, 2, 13, 12, 0, 0, 6.28); c.fill(); c.fillStyle = a; c.beginPath(); c.ellipse(0, 0, 13, 12, 0, 0, 6.28); c.fill(); rond(c, -4, -4, 3.5, 'rgba(255,255,255,.8)'); break;
      case 'chevre': rond(c, 0, 0, 12.5, b); rond(c, 0, 0, 10, a); rond(c, -3, -3, 2.5, '#fff'); break;
      case 'rape': c.lineCap = 'round'; c.lineWidth = 3.4; [[-9, -6, 3, -9], [-4, 2, 9, -3], [-10, 6, 0, 8], [2, 3, 6, 11], [5, -10, 10, 1]].forEach(function (r, k) { c.strokeStyle = k % 2 ? b : a; c.beginPath(); c.moveTo(r[0], r[1]); c.lineTo(r[2], r[3]); c.stroke(); }); break;
      case 'copeau': [[-5, -4, -.4], [5, 3, .5], [0, 8, -.1]].forEach(function (p) { c.save(); c.translate(p[0], p[1]); c.rotate(p[2]); c.fillStyle = b; c.beginPath(); c.ellipse(1, 1, 9, 4, 0, 0, 6.28); c.fill(); c.fillStyle = a; c.beginPath(); c.ellipse(0, 0, 8.5, 3.4, 0, 0, 6.28); c.fill(); c.restore(); }); break;
      case 'cube':
        c.fillStyle = b; rr(c, -9, -8, 19, 19, 4); c.fill(); c.fillStyle = a; rr(c, -10, -10, 18, 18, 4); c.fill();
        if (d === 'veines') { c.strokeStyle = '#5E7FB0'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-7, -5); c.lineTo(-2, -2); c.lineTo(1, -6); c.moveTo(-4, 4); c.lineTo(3, 2); c.lineTo(5, 6); c.stroke(); }
        else rond(c, -5, -5, 2.4, 'rgba(255,255,255,.75)');
        break;
      case 'rondelle':
        rond(c, 0, 0, 13, a); rond(c, 0, 0, 10.4, b);
        if (d === 'pepins') { c.fillStyle = a; for (i = 0; i < 3; i++) { c.save(); c.rotate(i * 2.094); c.beginPath(); c.moveTo(0, 0); c.lineTo(-1.6, -9); c.lineTo(1.6, -9); c.closePath(); c.fill(); c.restore(); } for (i = 0; i < 6; i++) rond(c, Math.cos(i * 1.047 + .5) * 6, Math.sin(i * 1.047 + .5) * 6, 1.5, ing.c[2]); }
        else if (d === 'kiwi') { rond(c, 0, 0, 4, '#F2F6D8'); for (i = 0; i < 10; i++) rond(c, Math.cos(i * .628) * 6.5, Math.sin(i * .628) * 6.5, 1.1, ing.c[2]); }
        else if (d === 'agrume') { c.strokeStyle = a; c.lineWidth = 1.5; for (i = 0; i < 8; i++) { c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(i * .785) * 10, Math.sin(i * .785) * 10); c.stroke(); } }
        else { for (i = 0; i < 3; i++) rond(c, Math.cos(i * 2.09) * 3.5, Math.sin(i * 2.09) * 3.5, 1.3, ing.c[2]); }
        break;
      case 'demi': c.fillStyle = a; c.beginPath(); c.arc(0, 3, 13, Math.PI, 0); c.closePath(); c.fill(); c.fillStyle = b; c.beginPath(); c.arc(0, 3, 10, Math.PI, 0); c.closePath(); c.fill();
        for (i = 0; i < 5; i++) { var ac = Math.PI + .4 + i * .58; rond(c, Math.cos(ac) * 6, 3 + Math.sin(ac) * 6, 1.4, ing.c[2]); } break;
      case 'champi':
        c.fillStyle = b; c.beginPath(); c.moveTo(-14, 1); c.bezierCurveTo(-14, -16, 14, -16, 14, 1); c.closePath(); c.fill();
        c.fillStyle = a; c.beginPath(); c.moveTo(-12, 0); c.bezierCurveTo(-12, -13, 12, -13, 12, 0); c.closePath(); c.fill();
        c.beginPath(); c.moveTo(-5, 0); c.lineTo(-4, 12); c.quadraticCurveTo(0, 14, 4, 12); c.lineTo(5, 0); c.fill();
        c.strokeStyle = b; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-8, -1); c.lineTo(-3, -6); c.moveTo(8, -1); c.lineTo(3, -6); c.stroke(); break;
      case 'laniere': c.lineCap = 'round'; c.strokeStyle = a; c.lineWidth = 7; c.beginPath(); c.arc(0, 8, 13, 3.6, 5.8); c.stroke(); c.strokeStyle = b; c.lineWidth = 2; c.beginPath(); c.arc(0, 8, 14.6, 3.9, 5.2); c.stroke(); break;
      case 'anneau': c.strokeStyle = a; c.lineWidth = 3.4; c.beginPath(); c.ellipse(0, 0, 12, 11, 0, 0, 6.28); c.stroke(); c.strokeStyle = b; c.lineWidth = 2; c.beginPath(); c.ellipse(0, 0, 8, 7.4, 0, 0, 6.28); c.stroke(); break;
      case 'grains':
        var G = d === 'mini' ? [[-6, -4, 2], [2, -7, 2], [7, 0, 2], [-2, 3, 2], [-8, 5, 2], [4, 7, 2], [0, -1, 2]] : [[-6, 2, 7], [6, 3, 7], [0, -7, 7]];
        for (i = 0; i < G.length; i++) { if (d === 'mini') { c.fillStyle = a; c.beginPath(); c.ellipse(G[i][0], G[i][1], 3.2, 1.8, i, 0, 6.28); c.fill(); } else { rond(c, G[i][0], G[i][1], G[i][2], a); rond(c, G[i][0] - 2.4, G[i][1] - 2.4, 2.4, b); } } break;
      case 'tranche':
        if (d === 'croissant') { c.fillStyle = b; c.beginPath(); c.arc(0, 0, 13, 0, 6.28); c.arc(5, -3, 11, 0, 6.28, true); c.fill(); c.fillStyle = a; c.beginPath(); c.arc(0, 0, 11, 0, 6.28); c.arc(5, -3, 11, 0, 6.28, true); c.fill(); }
        else { c.fillStyle = b; c.beginPath(); c.moveTo(0, -14); c.bezierCurveTo(9, -10, 13, 10, 0, 13); c.bezierCurveTo(-13, 10, -9, -10, 0, -14); c.fill(); c.fillStyle = a; c.beginPath(); c.moveTo(0, -11); c.bezierCurveTo(7, -8, 10, 9, 0, 10); c.bezierCurveTo(-10, 9, -7, -8, 0, -11); c.fill(); rond(c, 0, 3, 1.8, '#7A5230'); }
        break;
      case 'baie': rond(c, 0, 0, 10, a); for (i = 0; i < 7; i++) rond(c, Math.cos(i * .9) * 5.5, Math.sin(i * .9) * 5.5, 2.2, b); rond(c, -3, -4, 2, 'rgba(255,255,255,.6)'); break;
      case 'feuille': c.fillStyle = a; c.beginPath(); c.moveTo(0, -17); c.bezierCurveTo(10, -8, 10, 10, 0, 17); c.bezierCurveTo(-10, 10, -10, -8, 0, -17); c.fill();
        c.strokeStyle = b; c.lineWidth = 1.3; c.beginPath(); c.moveTo(0, -14); c.lineTo(0, 16); c.moveTo(0, -2); c.lineTo(-4, -6); c.moveTo(0, 3); c.lineTo(4, -1); c.stroke(); break;
      case 'brins': c.lineCap = 'round'; c.lineWidth = 2.6; [[-10, -6, 9, 4], [-8, 4, 10, -5], [-4, -11, 2, 11], [-11, 1, 11, 1]].forEach(function (p, k) { c.strokeStyle = k % 2 ? b : a; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[2], p[3]); c.stroke(); }); break;
      case 'paillettes': [[-7, -5], [3, -8], [8, 1], [-2, 2], [-8, 6], [4, 8], [0, -2], [7, -6]].forEach(function (p, k) { rond(c, p[0], p[1], 1.6, k % 2 ? b : a); }); break;
      case 'filet': c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = a; c.lineWidth = d === 'epais' ? 6.5 : 4.5; c.beginPath(); c.moveTo(-16, 4); c.bezierCurveTo(-10, -12, -4, 12, 2, -2); c.bezierCurveTo(6, -12, 12, 8, 16, -4); c.stroke();
        c.strokeStyle = b; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-14, 1); c.bezierCurveTo(-10, -9, -5, 6, 0, -2); c.stroke(); break;
      case 'noix': c.fillStyle = b; c.beginPath(); c.ellipse(-4, 0, 7, 10, -.2, 0, 6.28); c.ellipse(4, 0, 7, 10, .2, 0, 6.28); c.fill(); c.fillStyle = a; c.beginPath(); c.ellipse(-4, -1, 5.5, 8.5, -.2, 0, 6.28); c.ellipse(4, -1, 5.5, 8.5, .2, 0, 6.28); c.fill();
        c.strokeStyle = b; c.lineWidth = 1.3; c.beginPath(); c.moveTo(0, -9); c.lineTo(0, 8); c.stroke(); break;
      case 'oeuf': c.fillStyle = 'rgba(0,0,0,.08)'; [[-5, 2, 11], [6, 4, 10], [1, -6, 10], [-7, -5, 7]].forEach(function (p) { c.beginPath(); c.arc(p[0] + 1, p[1] + 2, p[2], 0, 6.28); c.fill(); });
        c.fillStyle = a; [[-5, 2, 11], [6, 4, 10], [1, -6, 10], [-7, -5, 7]].forEach(function (p) { c.beginPath(); c.arc(p[0], p[1], p[2], 0, 6.28); c.fill(); });
        rond(c, 1, 0, 7, '#F09A0C'); rond(c, 0, -1, 6.5, b); rond(c, -2, -3, 2, 'rgba(255,255,255,.75)'); break;
      case 'sucre': for (i = 0; i < 14; i++) { var sx = Math.cos(i * 2.4) * (2 + i * .8), sy = Math.sin(i * 2.4) * (2 + i * .8); c.fillStyle = i % 3 ? a : b; c.fillRect(sx - 1.3, sy - 1.3, 2.6, 2.6); } break;
      case 'beurre': c.fillStyle = b; rr(c, -11, -7, 23, 16, 4); c.fill(); c.fillStyle = a; rr(c, -12, -9, 22, 15, 4); c.fill(); c.fillStyle = 'rgba(255,255,255,.55)'; rr(c, -9, -7, 9, 3, 1.5); c.fill(); break;
      case 'confiture': c.fillStyle = b; c.beginPath(); c.moveTo(-12, 2); c.bezierCurveTo(-14, -10, 2, -14, 8, -8); c.bezierCurveTo(16, -2, 10, 12, 0, 10); c.bezierCurveTo(-8, 10, -10, 8, -12, 2); c.fill();
        c.fillStyle = a; c.beginPath(); c.moveTo(-10, 1); c.bezierCurveTo(-12, -8, 1, -11, 6, -7); c.bezierCurveTo(13, -2, 8, 9, 0, 8); c.bezierCurveTo(-7, 8, -9, 6, -10, 1); c.fill(); rond(c, -3, -4, 2.4, 'rgba(255,255,255,.6)'); break;
      case 'chantilly': for (i = 0; i < 4; i++) { c.fillStyle = i % 2 ? b : a; c.beginPath(); c.ellipse(0, 8 - i * 6, 13 - i * 3, 5, 0, 0, 6.28); c.fill(); } c.fillStyle = a; c.beginPath(); c.moveTo(-3, -12); c.quadraticCurveTo(0, -18, 3, -12); c.fill(); break;
      case 'jambon': c.fillStyle = b; c.beginPath(); for (i = 0; i < 16; i++) { var ja = i / 16 * 6.283, jr = 14 + (i % 2) * 1.6; c.lineTo(Math.cos(ja) * jr, Math.sin(ja) * jr * .8); } c.closePath(); c.fill();
        c.fillStyle = a; c.beginPath(); c.ellipse(0, 0, 12, 9.5, 0, 0, 6.28); c.fill(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1.4; c.beginPath(); c.arc(-2, -1, 6, 3.4, 5.6); c.stroke(); break;
    }
  }
  function icone(c, ing) { piece(c, ing); }

  /* ---------- La crêpe ----------
     o = { pate, cel (cases couvertes), cuit (0→1), pieces, h, pli, pliT } */
  function couleurCrepe(pate, cuit) {
    var p = PATES[pate || 'froment'];
    if (cuit < .62) return mixHex(p.cru, p.dore, cuit / .62);
    return mixHex(p.dore, p.brule, (cuit - .78) / .22);
  }
  function crepeAPlat(g, c, o, k) {
    var i, col = couleurCrepe(o.pate, o.cuit || 0), cel = o.cel;
    c.fillStyle = mix(col, '#000000', .12);
    for (i = 0; i < cel.length; i++) if (cel[i]) { var cx = X0 + (i % NC) * CEL + CEL / 2, cy = Y0 + Math.floor(i / NC) * CEL + CEL / 2; c.beginPath(); c.arc(cx, cy + 1.5, 10.5, 0, 6.28); c.fill(); }
    c.fillStyle = col;
    for (i = 0; i < cel.length; i++) if (cel[i]) { var cx2 = X0 + (i % NC) * CEL + CEL / 2, cy2 = Y0 + Math.floor(i / NC) * CEL + CEL / 2; c.beginPath(); c.arc(cx2, cy2, 10, 0, 6.28); c.fill(); }
    if ((o.cuit || 0) > .25) {                                        // taches de cuisson
      c.fillStyle = 'rgba(120,60,20,' + Math.min(.22, (o.cuit - .25) * .45) + ')';
      for (i = 0; i < TACHES.length; i++) { var t = TACHES[i], ix = Math.floor((t[0] - X0) / CEL), iy = Math.floor((t[1] - Y0) / CEL); if (cel[iy * NC + ix]) { c.beginPath(); c.ellipse(t[0], t[1], t[2], t[2] * .7, t[3], 0, 6.28); c.fill(); } }
    }
    var ps = o.pieces || [];
    for (i = 0; i < ps.length; i++) {
      var p = ps[i], ing = PAR_ID[p.id], ap = o.h != null ? Math.min(1, (o.h - p.t0) / .22) : 1; if (ap <= 0) continue;
      c.save(); c.translate(CX + p.x, PY + p.y - (1 - ap) * 14); c.rotate(p.rot); var sc = 1.05 * g.ease.back(ap) * (k || 1); c.scale(sc, sc); piece(c, ing); c.restore();
    }
  }
  var TACHES = []; (function () { var r = 1; function rn() { r = (r * 9301 + 49297) % 233280; return r / 233280; } for (var i = 0; i < 70; i++) { var a = rn() * 6.283, d = Math.sqrt(rn()) * 120; TACHES.push([CX + Math.cos(a) * d, PY + Math.sin(a) * d, 1.5 + rn() * 3.5, rn() * 3]); } })();
  function rayonCrepe(s) { return 52 + 72 * (s.cr.vol || .5); }
  /* Crêpe pliée, dessinée centrée sur (0,0), rayon r. */
  function crepePliee(g, c, pate, cuit, pieces, pli, r, h) {
    var col = couleurCrepe(pate, cuit), fo = mixHex(col, '#000000', .18), cl = mixHex(col, '#FFFFFF', .22), i;
    var garn = pieces.slice(0, 18);
    function petits(k, dx, dy, sp) { for (i = 0; i < garn.length && i < k; i++) { c.save(); c.translate(dx + ((i * 37) % sp) - sp / 2, dy + ((i * 13) % 10) - 5); c.rotate(garn[i].rot); c.scale(.8, .8); piece(c, PAR_ID[garn[i].id]); c.restore(); } }
    if (pli === 'rouleau') {
      petits(5, -r * .95, 0, 20); petits(5, r * .95, 0, 20);
      c.fillStyle = fo; rr(c, -r * .95, -r * .3, r * 1.9, r * .62, r * .3); c.fill();
      c.fillStyle = col; rr(c, -r * .95, -r * .34, r * 1.9, r * .6, r * .3); c.fill();
      c.fillStyle = cl; rr(c, -r * .8, -r * .28, r * 1.6, r * .14, r * .07); c.fill();
      c.strokeStyle = fo; c.lineWidth = 3; c.beginPath(); c.moveTo(-r * .5, r * .2); c.quadraticCurveTo(0, r * .32, r * .5, r * .2); c.stroke();
      for (i = 0; i < garn.length && i < 6; i++) { c.save(); c.translate(-r * .6 + i * r * .26, -r * .12 + (i % 2) * r * .14); c.rotate(garn[i].rot); c.scale(.75, .75); piece(c, PAR_ID[garn[i].id]); c.restore(); }
      rond(c, -r * .95, -r * .04, r * .3, fo); rond(c, -r * .95, -r * .04, r * .22, col); c.strokeStyle = fo; c.lineWidth = 2; c.beginPath(); c.arc(-r * .95, -r * .04, r * .12, 0, 5); c.stroke();
    } else if (pli === 'carre') {
      var q = r * .7, w = Math.sqrt(r * r - q * q), pk = 2 * q - r;
      c.fillStyle = fo; rr(c, -q, -q + 4, q * 2, q * 2, 10); c.fill();
      c.fillStyle = col; rr(c, -q, -q, q * 2, q * 2, 10); c.fill();
      c.save(); rr(c, -q, -q, q * 2, q * 2, 10); c.clip();
      for (i = 0; i < garn.length; i++) { c.save(); c.translate(garn[i].x * .3, garn[i].y * .3); c.rotate(garn[i].rot); c.scale(.8, .8); piece(c, PAR_ID[garn[i].id]); c.restore(); }
      for (i = 0; i < 4; i++) {                                      // les quatre rabats repliés sur la garniture
        c.save(); c.rotate(i * Math.PI / 2);
        c.fillStyle = 'rgba(60,30,10,.18)'; c.beginPath(); c.moveTo(-w, -q); c.quadraticCurveTo(0, -pk * 2 + q + 6, w, -q); c.closePath(); c.fill();
        c.fillStyle = col; c.beginPath(); c.moveTo(-w, -q); c.quadraticCurveTo(0, -pk * 2 + q, w, -q); c.closePath(); c.fill();
        c.strokeStyle = cl; c.lineWidth = 3; c.beginPath(); c.moveTo(-w * .8, -q + (q - pk) * .3); c.quadraticCurveTo(0, -pk * 2 + q + 2, w * .8, -q + (q - pk) * .3); c.stroke();
        c.restore();
      }
      c.restore();
      c.strokeStyle = fo; c.lineWidth = 2; rr(c, -q, -q, q * 2, q * 2, 10); c.stroke();
    } else {                                                          // en quatre : un quart de disque
      petits(3, r * .2, r * .56, 40);
      c.save(); c.translate(-r * .48, -r * .48);
      c.fillStyle = fo; c.beginPath(); c.moveTo(0, 4); c.arc(0, 4, r * 1.05, 0, Math.PI / 2); c.closePath(); c.fill();
      c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r * 1.05, 0, Math.PI / 2); c.closePath(); c.fill();
      c.strokeStyle = fo; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r * .8, .15, Math.PI / 2 - .15); c.stroke();
      c.strokeStyle = cl; c.lineWidth = 3; c.beginPath(); c.moveTo(4, 4); c.lineTo(r * .7, r * .7); c.stroke();
      for (i = 0; i < garn.length && i < 7; i++) { var ga = .25 + ((i * .61) % 1.05), gr = r * (.36 + ((i * .37) % .5)); c.save(); c.translate(Math.cos(ga) * gr, Math.sin(ga) * gr); c.rotate(garn[i].rot); c.scale(.82, .82); piece(c, PAR_ID[garn[i].id]); c.restore(); }
      c.restore();
    }
  }
  function crepiere(g, c, x, y) {
    g.ombre(c, x, y + 14, 150, 22, .22);
    c.fillStyle = '#2A2C33'; c.beginPath(); c.arc(x, y + 6, 140, 0, 6.28); c.fill();
    c.fillStyle = g.s.gr.fonte; c.beginPath(); c.arc(x, y, 136, 0, 6.28); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.08)'; c.lineWidth = 2; for (var i = 1; i < 5; i++) { c.beginPath(); c.arc(x, y, i * 27, 0, 6.28); c.stroke(); }
    c.fillStyle = '#C9302C'; rr(c, x - 140, y + 100, 26, 30, 8); c.fill();
  }

  /* ---------- Décor ---------- */
  function degrades(g, c) {
    var d = degradesKit(g, c, {});
    d.mur = c.createLinearGradient(0, 0, 0, 560); d.mur.addColorStop(0, '#E9F1FF'); d.mur.addColorStop(1, '#FFE6D0');
    d.comptoir = c.createLinearGradient(0, 530, 0, 760); d.comptoir.addColorStop(0, '#5B7FC7'); d.comptoir.addColorStop(1, '#3E5FA5');
    d.fonte = c.createRadialGradient(CX - 40, PY - 50, 10, CX, PY, 150); d.fonte.addColorStop(0, '#5A5E6A'); d.fonte.addColorStop(1, '#2E3038');
    d.assiette = c.createRadialGradient(CX - 30, 300, 10, CX, 320, 170); d.assiette.addColorStop(0, '#FFFFFF'); d.assiette.addColorStop(1, '#E3E7EF');
    g.s.gr = d;
  }
  function fond(g, c) {
    var s = g.s, i;
    c.fillStyle = s.gr.mur; c.fillRect(0, 0, 390, 560);
    for (i = 0; i < 10; i++) { c.fillStyle = i % 2 ? 'rgba(61,123,240,.08)' : 'rgba(255,255,255,.4)'; c.fillRect(0, i * 56, 390, 28); }
    // guirlande de fanions
    c.strokeStyle = 'rgba(90,60,40,.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 168); c.quadraticCurveTo(195, 196, 390, 168); c.stroke();
    var cols = ['#3D7BF0', '#FFFFFF', '#E2462F', '#FFC94A', '#3FAF6B'];
    for (i = 0; i < 9; i++) { var fx = 22 + i * 44, fy = 170 + Math.sin(i / 8 * Math.PI) * 18; c.fillStyle = cols[i % 5]; c.beginPath(); c.moveTo(fx - 12, fy); c.lineTo(fx + 12, fy); c.lineTo(fx, fy + 22 + Math.sin(s.horloge * 2 + i) * 2); c.closePath(); c.fill(); }
    c.fillStyle = s.gr.comptoir; c.fillRect(0, 534, 390, 226);
    c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(0, 534, 390, 5);
  }

  /* ---------- Commande et note ---------- */
  function ticket(g) {
    var s = g.s, n = s.n, nb = n <= 2 ? 2 : (n <= 4 ? 3 : 4), pate = g.pick(['froment', 'sarrasin']);
    var cats = pate === 'froment' ? SUCREES : SALEES, fins = pate === 'froment' ? ['noix', 'amandes'] : ['ciboulette', 'poivre', 'sesame'];
    var pool = g.melange(ING.filter(function (x) { return cats.indexOf(x.cat) >= 0; }));
    var choix = pool.slice(0, nb - (Math.random() < .5 ? 1 : 0));
    while (choix.length < nb) { var f = PAR_ID[g.pick(fins)]; if (choix.indexOf(f) < 0) choix.push(f); }
    return { pate: pate, taille: g.pick(['N', 'G']), pli: pate === 'froment' ? g.pick(['quatre', 'rouleau']) : g.pick(['carre', 'quatre']),
      items: choix.map(function (x) { return { id: x.id, q: g.irnd(x.q[0], x.q[1]) }; }) };
  }
  function compte(s, id) { var n = 0; s.cr.pieces.forEach(function (p) { if (p.id === id) n++; }); return n; }
  function couverture(s) { var r = rayonCrepe(s), n = 0, ok = 0; for (var i = 0; i < NC * NC; i++) { var cx = X0 + (i % NC) * CEL + CEL / 2 - CX, cy = Y0 + Math.floor(i / NC) * CEL + CEL / 2 - PY; if (cx * cx + cy * cy <= r * r) { n++; if (s.cr.cel[i]) ok++; } } return n ? ok / n : 0; }
  function noter(g) {
    var s = g.s, t = s.ticket, cr = s.cr, i, dos = 0;
    for (i = 0; i < t.items.length; i++) { var k = compte(s, t.items[i].id); dos += g.clamp(1 - Math.abs(k - t.items[i].q) / t.items[i].q, 0, 1); }
    var dem = t.items.map(function (x) { return x.id; }), extras = {}; cr.pieces.forEach(function (p) { if (dem.indexOf(p.id) < 0) extras[p.id] = 1; });
    var nT = noteJauge(cr.vol, TAILLES[t.taille].v, .1), cov = g.clamp((s.couv - .4) / .5, 0, 1);
    var q = (cr.pate === t.pate ? 15 : 0) + nT * 10 + cov * 10 + s.noteCuisson * 15 + dos / t.items.length * 30 + (cr.pli === t.pli ? 20 : 0) - Math.min(12, Object.keys(extras).length * 4);
    if (!cr.pieces.length) q = Math.min(q, 40);
    var r = finaliser(g, q, s.horloge - s.debut, 18, 40);
    r.lignes = [['Pâte et taille', pc(((cr.pate === t.pate ? 1 : 0) + nT) / 2)], ['Étalage', pc(cov)], ['Cuisson', pc(s.noteCuisson)], ['Garnitures', pc(dos / t.items.length)], ['Pliage · rapidité', (cr.pli === t.pli ? 'oui' : 'non') + ' · × ' + r.mult.toFixed(1).replace('.', ',')]];
    return r;
  }
  function nomCrepe(s) {
    var par = {}, best = null; s.cr.pieces.forEach(function (p) { par[p.id] = (par[p.id] || 0) + 1; if (!best || par[p.id] > par[best]) best = p.id; });
    var mot = s.cr.pate === 'sarrasin' ? 'La galette' : 'La crêpe';
    return best ? mot + ' ' + PAR_ID[best].nom.toLowerCase() : mot + ' nature';
  }
  function composition(g) {
    var s = g.s, cr = s.cr, par = {}, ordre = [];
    cr.pieces.forEach(function (p) { if (!par[p.id]) { par[p.id] = 0; ordre.push(p.id); } par[p.id]++; });
    return {
      type: 'crepe', nom: nomCrepe(s), pate: cr.pate, sorte: cr.pate === 'sarrasin' ? 'salee' : 'sucree', taille: cr.vol >= .7 ? 'grande' : 'normale',
      etalage_pourcent: Math.round((s.couv || 0) * 100), cuisson: s.noteCuisson >= .85 ? 'dorée' : (s.cuitFinal < (s.zone || .6) ? 'légère' : 'bien cuite'),
      garnitures: ordre.map(function (id) { return { id: id, nom: PAR_ID[id].nom, quantite: par[id] }; }),
      pliage: cr.pli, pliage_nom: PLIS[cr.pli] || null, cree_le: new Date().toISOString()
    };
  }

  /* ---------- Déroulé ---------- */
  function nouvelle(g) {
    var s = g.s; s.n++; g.niveau = Math.min(8, s.n);
    s.cr = { pate: null, vol: 0, cel: [], pieces: [], cuit: 0, face: 1, pli: null };
    for (var i = 0; i < NC * NC; i++) s.cr.cel.push(0);
    s.debut = s.horloge; s.res = null; s.tient = null; s.noteCuisson = 0; s.couv = 0; s.flip = 0; s.pose = null; s.rateau = null;
    if (s.mode === 'service') { s.ticket = ticket(g); s.client = CLIENTS[(s.n - 1 + s.decal) % CLIENTS.length]; va(g, 'commande'); }
    else { s.ticket = null; va(g, 'pate'); }
  }
  function va(g, ph) {
    var s = g.s; s.phase = ph; s.tp = 0; s.attente = 0;
    if (ph === 'cuisson') { s.zone = s.mode === 'creation' ? .62 : g.rnd(.52, .7); s.cuitFin = false; s.flip = 0; s.cr.cuit = 0; }
    if (ph === 'garniture') { var prem = s.ticket ? PAR_ID[s.ticket.items[0].id] : PAR_ID[s.cr.pate === 'sarrasin' ? 'oeuf' : 'banane']; s.sel = prem.id; s.onglet = CATS.map(function (x) { return x.id; }).indexOf(prem.cat); }
  }
  function choisirMode(g, m) { var s = g.s; s.mode = m; s.n = 0; s.chrono = DUREE; s.affiche = ''; g.son('niveau'); nouvelle(g); if (m === 'creation') g.centre('Création libre'); }
  function peindre(g, x, y, r) {                      // la pâte s'étale sous le râteau
    var s = g.s, rc = rayonCrepe(s), n = 0;
    for (var i = 0; i < NC * NC; i++) {
      if (s.cr.cel[i]) continue;
      var cx = X0 + (i % NC) * CEL + CEL / 2, cy = Y0 + Math.floor(i / NC) * CEL + CEL / 2, dx = cx - CX, dy = cy - PY;
      if (dx * dx + dy * dy > rc * rc) continue;
      var ex = cx - x, ey = cy - y; if (ex * ex + ey * ey <= r * r) { s.cr.cel[i] = 1; n++; }
    }
    return n;
  }
  function poser(g, x, y) {
    var s = g.s, cr = s.cr, rc = rayonCrepe(s) - 14, dx = x - CX, dy = y - PY;
    if (dx * dx + dy * dy > rc * rc) return false;
    if (cr.pieces.length >= MAX_PIECES) { g.flotte('La crêpe est pleine !', CX, PY - 40, '#fff', 18); return false; }
    var ing = PAR_ID[s.sel];
    cr.pieces.push({ id: s.sel, x: dx, y: dy, rot: ing.f === 'filet' || ing.f === 'laniere' || ing.f === 'feuille' ? g.rnd(-3.1, 3.1) : g.rnd(-.6, .6), t0: s.horloge });
    s.pose = { x: x, y: y }; s.aide.pose = false; g.son('pop'); g.eclats(x, y, [ing.c[0], ing.c[1]], 4, 70); g.vibre(6);
    if (s.ticket) s.ticket.items.forEach(function (it) {
      if (it.id !== s.sel) return; var k = compte(s, s.sel);
      if (k === it.q) { g.son('bien'); g.flotte('Juste !', x, y - 26, '#FFE066', 20); g.eclats(x, y, ['#FFE066', '#fff'], 8, 140); }
      else if (k === it.q + 1) g.flotte('Un de trop', x, y - 26, '#fff', 16);
    });
    return true;
  }
  function retourner(g) {
    var s = g.s; if (s.phase !== 'cuisson' || s.cuitFin) return;
    s.cuitFin = true; var n = noteJauge(s.cr.cuit, s.zone, .1); s.noteCuisson = n; s.cuitFinal = s.cr.cuit;
    g.son(n >= .85 ? 'super' : (n >= .55 ? 'bien' : 'pop')); g.secoue(4); g.son('souffle');
    if (n >= .55) g.eclats(CX, PY - 40, ['#FFE066', '#FF8A3D', '#fff'], n >= .85 ? 24 : 12, 220);
    verdict(g, n >= .85 ? 'Parfait !' : (n >= .55 ? 'Bien !' : (s.cr.cuit < s.zone ? 'Un peu pâle' : 'Bien grillée')), Math.round(n * 100));
    if (n >= .55) s.aide.cuisson = false;
  }
  function plier(g, pli) {
    var s = g.s; s.cr.pli = pli; s.pliT = s.horloge; g.son('souffle'); g.eclats(CX, PY, ['#FFE066', '#fff'], 10, 160); s.aide.pli = false;
    if (s.ticket && pli === s.ticket.pli) { g.flotte('Bien plié !', CX, PY - 80, '#FFE066', 22); g.son('bien'); }
  }

  /* ---------- Scènes ---------- */
  function sceneMode(g, c) {
    var s = g.s, a = g.ease.back(Math.min(1, s.tp / .5));
    rayons(g, c, CX, 270, 'rgba(255,201,74,.3)', Math.sin(s.horloge * .6) * .08, 200);
    c.save(); c.translate(CX, 270); c.scale(.82 * a, .82 * a);
    c.fillStyle = s.gr.assiette; c.beginPath(); c.arc(0, 0, 130, 0, 6.28); c.fill(); c.strokeStyle = '#D6DCE6'; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 104, 0, 6.28); c.stroke();
    c.rotate(Math.sin(s.horloge * .8) * .05); crepePliee(g, c, 'froment', .6, s.vitrine, 'quatre', 110, s.horloge); c.restore();
    g.texte(c, 'Crêpe Party', CX, 104, { taille: 42, couleur: '#fff', contour: '#3D5FB0', epaisseur: 8 });
    carte(g, c, 30, 402, 330, 32, 16, 'rgba(255,255,255,.85)');
    g.texte(c, 'Que veux-tu préparer ?', CX, 418, { taille: 18, couleur: P.brun });
    cartMode(g, c, B_SERVICE, 'Le service', 'Sers les clients · 1 min 30', '#3D7BF0', 0);
    cartMode(g, c, B_CREA, 'Création libre', 'Invente ta crêpe, sans chrono', '#3FAF6B', 1, function (c2, x, y) { c2.save(); c2.translate(x, y); crepePliee(g, c2, 'sarrasin', .6, s.vitrine2, 'carre', 30, 0); c2.restore(); });
    if (s.aide.mode && s.tp > 1.2) main(g, c, B_SERVICE.x + 290, B_SERVICE.y + 70, (s.horloge * 1.3) % 1);
  }
  function sceneCommande(g, c) {
    var s = g.s, a = g.ease.out(Math.min(1, s.tp / .45)), ab = g.ease.back(Math.min(1, s.tp / .5)), t = s.ticket, i;
    var cy = 470 + (1 - a) * 120;
    c.fillStyle = s.client.habit; c.beginPath(); c.ellipse(CX, cy + 150, 100, 96, 0, 0, 6.28); c.fill();
    client(g, c, CX, cy, 78, s.client, 1, s.horloge);
    c.save(); c.translate(CX, 290); c.scale(.6 + .4 * ab, .6 + .4 * ab); c.globalAlpha = Math.min(1, .3 + a);
    carte(g, c, -165, -114, 330, 204, 28);
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-16, 88); c.lineTo(0, 112); c.lineTo(16, 88); c.closePath(); c.fill();
    g.texte(c, 'Bonjour ! Je voudrais :', 0, -90, { taille: 15, couleur: P.doux, gras: false });
    g.texte(c, (t.pate === 'froment' ? 'Une crêpe sucrée' : 'Une galette salée') + ' · ' + TAILLES[t.taille].nom.toLowerCase(), 0, -62, { taille: 19, couleur: P.brun });
    g.texte(c, 'Pliée ' + PLIS[t.pli].toLowerCase(), 0, -36, { taille: 17, couleur: '#3D5FB0' });
    var w = t.items.length * 64, x0 = -w / 2 + 32;
    for (i = 0; i < t.items.length; i++) {
      var ing = PAR_ID[t.items[i].id]; rond(c, x0 + i * 64, 6, 24, '#EEF3FF'); c.save(); c.translate(x0 + i * 64, 4); c.scale(.95, .95); piece(c, ing); c.restore();
      g.texte(c, '×' + t.items[i].q, x0 + i * 64, 42, { taille: 17, couleur: P.orangeF });
      g.texte(c, ing.court || ing.nom, x0 + i * 64, 62, { taille: 10.5, couleur: P.doux, gras: false });
    }
    c.restore();
  }
  function vueCrepe(s) { return { pate: s.cr.pate || 'froment', cel: s.cr.cel, cuit: s.cr.cuit, pieces: s.cr.pieces, h: s.horloge }; }
  function scenePlan(g, c) {
    var s = g.s, cr = s.cr, ph = s.phase;
    crepiere(g, c, CX, PY);
    if (ph === 'pate' && cr.vol > 0) {                                // la louche verse la pâte au centre
      var col = PATES[cr.pate || 'froment'].cru, rr2 = 18 + cr.vol * 34;
      rond(c, CX, PY + 2, rr2, mix(col, '#000000', .1)); rond(c, CX, PY, rr2, col);
      if (s.tient === 'verse') {
        c.strokeStyle = col; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(CX + 10, PY - 120); c.lineTo(CX + 2, PY - 6); c.stroke();
        c.save(); c.translate(CX + 30, PY - 140); c.rotate(-.7); c.fillStyle = '#C9D0D8'; c.beginPath(); c.arc(0, 0, 26, 0, Math.PI); c.fill(); c.fillStyle = '#9AA3AE'; c.fillRect(20, -4, 60, 8); c.restore();
      }
    }
    if (ph !== 'pate') {
      if (ph === 'cuisson' && s.cuitFin) {                            // retournement de la crêpe
        var f = g.clamp(s.flip, 0, 1), sy = Math.cos(f * Math.PI);
        c.save(); c.translate(CX, PY - Math.sin(f * Math.PI) * 60); c.scale(1, Math.max(.06, Math.abs(sy))); c.translate(-CX, -PY);
        crepeAPlat(g, c, { pate: cr.pate, cel: cr.cel, cuit: f < .5 ? cr.cuit : Math.max(.15, s.cuit2), pieces: [] });
        c.restore();
      } else crepeAPlat(g, c, vueCrepe(s));
    }
    if (ph === 'etaler') {
      var pt = s.rateau;
      if (pt) { c.save(); c.translate(pt.x, pt.y); c.rotate(.3); c.fillStyle = '#C68A4F'; rr(c, -34, -5, 68, 10, 5); c.fill(); c.fillStyle = '#E9B77C'; rr(c, -4, -54, 8, 52, 4); c.fill(); c.restore(); }
      else if (s.aide.etaler && s.tp > .5) { var ha = s.horloge * 2.2, rc = rayonCrepe(s) * .6; main(g, c, CX + Math.cos(ha) * rc, PY + Math.sin(ha) * rc, 0); }
      c.strokeStyle = 'rgba(255,255,255,.35)'; c.setLineDash([6, 8]); c.lineWidth = 2; c.beginPath(); c.arc(CX, PY, rayonCrepe(s), 0, 6.28); c.stroke(); c.setLineDash([]);
    }
    if (ph === 'cuisson' && !s.cuitFin) {                              // vapeur
      for (var i = 0; i < 3; i++) { var vy = PY - 40 - ((s.horloge * 40 + i * 25) % 80); rond(c, CX - 40 + i * 40 + Math.sin(s.horloge * 3 + i) * 6, vy, 12, 'rgba(255,255,255,' + (.35 * (1 - (PY - 40 - vy) / 80)) + ')'); }
      if (s.cr.cuit > s.zone - .1 && s.cr.cuit < s.zone + .1) g.texte(c, 'Maintenant !', CX, PY - 160, { taille: 28 + 3 * Math.sin(s.horloge * 20), couleur: '#FFE066', contour: '#8A2E08', epaisseur: 6 });
    }
    if (ph === 'garniture' && s.aide.pose && s.tp > .6) main(g, c, CX + Math.cos(s.horloge * 1.6) * 50, PY + Math.sin(s.horloge * 1.6) * 40, (s.horloge * 1.6) % 1);
  }
  function scenePliage(g, c) {
    var s = g.s, cr = s.cr;
    c.fillStyle = s.gr.assiette; c.beginPath(); c.arc(CX, PY, 150, 0, 6.28); c.fill(); c.strokeStyle = '#D6DCE6'; c.lineWidth = 4; c.beginPath(); c.arc(CX, PY, 122, 0, 6.28); c.stroke();
    var r = rayonCrepe(s) * .95;
    if (!cr.pli) crepeAPlat(g, c, vueCrepe(s));
    else {
      var a = g.ease.back(g.clamp((s.horloge - s.pliT) / .45, 0, 1));
      if (a < .5) { c.save(); c.globalAlpha = 1 - a * 2; crepeAPlat(g, c, vueCrepe(s)); c.restore(); }
      c.save(); c.translate(CX, PY); c.scale(.5 + .5 * a, .5 + .5 * a); c.globalAlpha = Math.min(1, a * 2); crepePliee(g, c, cr.pate, cr.cuit, cr.pieces, cr.pli, r, s.horloge); c.restore();
    }
  }
  function sceneFin(g, c, cy) {
    var s = g.s, a = g.ease.back(Math.min(1, s.tp / .45)), r = s.res, cr = s.cr;
    rayons(g, c, CX, cy, r ? 'rgba(255,224,102,' + (r.et >= 2 ? .45 : .2) + ')' : 'rgba(85,201,133,.25)', s.horloge * .35, 230);
    c.save(); c.translate(CX, cy); c.scale(.85 + .15 * a, .85 + .15 * a);
    c.fillStyle = s.gr.assiette; c.beginPath(); c.arc(0, 0, 140, 0, 6.28); c.fill(); c.strokeStyle = '#D6DCE6'; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 112, 0, 6.28); c.stroke();
    crepePliee(g, c, cr.pate, cr.cuit, cr.pieces, cr.pli || 'quatre', rayonCrepe(s) * .9, s.horloge); c.restore();
  }

  /* ---------- Bandeau du haut ---------- */
  function carteHaut(g, c) {
    var s = g.s, cr = s.cr, t = s.ticket, i;
    carte(g, c, 12, 64, 366, 92, 24);
    if (!t) {
      rond(c, 50, 110, 30, '#EEF3FF'); c.save(); c.translate(50, 110); crepePliee(g, c, 'froment', .6, [], 'quatre', 26, 0); c.restore();
      g.texte(c, s.phase === 'creation-fin' ? nomCrepe(s) : 'Création libre', 92, 90, { taille: 18, couleur: P.brun, align: 'left' });
      g.texte(c, (cr.pate ? (cr.pate === 'froment' ? 'Crêpe de froment' : 'Galette de sarrasin') : 'Choisis la pâte') + (cr.pli ? ' · ' + PLIS[cr.pli].toLowerCase() : ''), 92, 114, { taille: 14, couleur: P.doux, align: 'left', gras: false });
      var nG = {}; cr.pieces.forEach(function (p) { nG[p.id] = 1; }); var ng = Object.keys(nG).length;
      g.texte(c, ng ? ng + ' garniture' + (ng > 1 ? 's' : '') + ' · ' + cr.pieces.length + ' morceau' + (cr.pieces.length > 1 ? 'x' : '') : 'Aucune garniture pour l\'instant', 92, 138, { taille: 13, couleur: '#3D5FB0', align: 'left' });
      return;
    }
    rond(c, 44, 110, 28, '#EEF3FF'); client(g, c, 44, 114, 20, s.client, s.phase === 'resultat' ? (s.res.et >= 2 ? 2 : 1) : 1, s.horloge);
    var x = 80;
    x += puce(g, c, x, 74, t.pate === 'froment' ? 'Sucrée' : 'Salée', etatPuce(cr.pate, t.pate));
    x += puce(g, c, x, 74, TAILLES[t.taille].nom, s.phase === 'pate' && !cr.vol ? '#B0998A' : (Math.abs(cr.vol - TAILLES[t.taille].v) <= .1 ? P.vertF : (cr.vol ? P.rouge : '#B0998A')));
    x += puce(g, c, x, 74, PLIS[t.pli], etatPuce(cr.pli, t.pli));
    for (i = 0; i < t.items.length; i++) {
      var it = t.items[i], ix = 104 + i * 56, sel = s.sel === it.id && s.phase === 'garniture';
      rond(c, ix, 124, sel ? 22 : 20, sel ? '#FFE2B8' : '#EEF3FF'); if (sel) { c.strokeStyle = P.orange; c.lineWidth = 2.5; c.beginPath(); c.arc(ix, 124, 22, 0, 6.28); c.stroke(); }
      c.save(); c.translate(ix, 122); c.scale(.78, .78); piece(c, PAR_ID[it.id]); c.restore();
      compteur(g, c, ix + 4, 130, compte(s, it.id), it.q);
    }
    anneauChrono(g, c, 354, 88, DUREE);
  }

  /* ---------- Panneau du bas ---------- */
  function panneau(g, c) {
    var s = g.s, cr = s.cr, t = s.ticket, ph = s.phase, i;
    if (ph === 'pate') {
      carte(g, c, 12, 544, 366, 204, 26);
      g.texte(c, '1. La pâte', 30, 562, { taille: 15, couleur: P.doux, align: 'left' });
      bouton(g, c, B_PATE[0], 'Froment (sucrée)', { coul: 'blanc', choisi: cr.pate === 'froment', taille: 15 });
      bouton(g, c, B_PATE[1], 'Sarrasin (salée)', { coul: 'blanc', choisi: cr.pate === 'sarrasin', taille: 15 });
      g.texte(c, '2. Verse : ' + (cr.vol >= .7 ? 'grande' : (cr.vol >= .4 ? 'normale' : 'petite')), 30, 650, { taille: 14, couleur: P.doux, align: 'left' });
      jauge(g, c, 160, 642, 196, 16, cr.vol, t ? TAILLES[t.taille].v : -1, t ? .1 : 0, '#E9C255', null);
      bouton(g, c, B_VERSER, cr.pate ? 'Verser la pâte (maintenir)' : 'Choisis d\'abord la pâte', { coul: cr.pate ? 'orange' : 'blanc', inactif: !cr.pate, taille: 17, enfonce: s.tient === 'verse' });
      if (t && s.aide.pate) { var cb = !cr.pate ? B_PATE[t.pate === 'froment' ? 0 : 1] : B_VERSER; main(g, c, cb.x + cb.w * .7, cb.y + cb.h * .7, s.tient ? 0 : (s.horloge * 1.4) % 1); }
    } else if (ph === 'etaler') {
      carte(g, c, 12, 544, 366, 204, 26);
      g.texte(c, '3. Étale la pâte en tournant', CX, 572, { taille: 18, couleur: P.brun });
      jauge(g, c, 34, 604, 322, 22, s.couv, .95, .05, '#7DD3A0', null);
      g.texte(c, 'Crêpe étalée : ' + Math.round(s.couv * 100) + ' %', CX, 650, { taille: 16, couleur: '#3D5FB0' });
      decoupe(g, c, 'Glisse le doigt sur la crêpière pour couvrir tout le cercle, puis lance la cuisson.', CX, 690, 320, 13, 2, P.doux);
      bouton(g, c, B_CUIRE, 'Cuire ▸', { coul: s.couv > .5 ? 'vert' : 'blanc', taille: 18 });
    } else if (ph === 'cuisson') {
      carte(g, c, 12, 544, 366, 204, 26);
      g.texte(c, s.cuitFin ? 'Crêpe retournée !' : '4. Retourne quand elle est dorée', CX, 566, { taille: 16, couleur: P.brun });
      jauge(g, c, 34, 594, 322, 24, s.cr.cuit, s.zone, .1, '#E9B25A', [[.12, 'pâle'], [s.zone, 'dorée'], [.94, 'grillée']]);
      if (!s.cuitFin) { bouton(g, c, B_RETOURNER, 'Retourner !', { coul: 'orange', taille: 21 }); if (s.aide.cuisson) main(g, c, B_RETOURNER.x + 210, B_RETOURNER.y + 48, Math.abs(s.cr.cuit - s.zone) <= .1 ? (s.horloge * 3) % 1 : 0); }
    } else if (ph === 'garniture') {
      bouton(g, c, B_RETIRER, '↶ Retirer', { coul: 'blanc', inactif: !cr.pieces.length, taille: 18 });
      bouton(g, c, B_PLIER, 'Plier ▸', { coul: cr.pieces.length ? 'orange' : 'blanc', inactif: !cr.pieces.length });
      grille(g, c, CATS, ING, { demandes: t ? t.items.map(function (x) { return x.id; }) : [], icone: icone });
    } else if (ph === 'pliage') {
      carte(g, c, 12, 544, 366, 204, 26);
      g.texte(c, cr.pli ? 'Joli pliage !' : '5. Comment la plier ?', CX, 566, { taille: 17, couleur: P.brun });
      for (i = 0; i < 3; i++) {
        var b = B_PLI[i], ch = cr.pli === b.v, pr = s.presse === b && s.horloge - s.presseT < .15;
        if (ch) { c.save(); c.shadowColor = '#FFB24A'; c.shadowBlur = 18; c.fillStyle = '#FFF3D6'; rr(c, b.x - 3, b.y - 3, b.w + 6, b.h + 6, 20); c.fill(); c.restore(); }
        c.fillStyle = '#E2E7F0'; rr(c, b.x, b.y + 4, b.w, b.h, 18); c.fill(); c.fillStyle = '#FBFCFF'; rr(c, b.x, b.y + (pr ? 3 : 0), b.w, b.h, 18); c.fill();
        c.save(); c.translate(b.x + b.w / 2, b.y + 62 + (pr ? 3 : 0)); crepePliee(g, c, cr.pate, .6, [], b.v, 40, s.horloge); c.restore();
        g.texte(c, PLIS[b.v], b.x + b.w / 2, b.y + b.h - 22, { taille: 15, couleur: P.brun });
      }
      if (t && s.aide.pli && !cr.pli) { var bp = B_PLI[['quatre', 'rouleau', 'carre'].indexOf(t.pli)]; main(g, c, bp.x + 70, bp.y + 100, (s.horloge * 1.4) % 1); }
    } else if (ph === 'resultat') {
      panneauResultat(g, c, s.res, s.res.lignes);
    } else if (ph === 'creation-fin') {
      var co = composition(g);
      panneauCreationFin(g, c, [co.pate === 'sarrasin' ? 'Galette de sarrasin' : 'Crêpe de froment', co.pliage_nom].concat(co.garnitures.map(function (x) { return x.nom + ' ×' + x.quantite; })).filter(Boolean).join(', '));
    }
  }

  /* ---------- Définition du jeu ---------- */
  FeuGame.define(SLUG, {
    titre: 'Crêpe Party',
    genre: 'Cuisine',
    accroche: 'Verse, étale, retourne et garnis la crêpe de chaque client… ou invente la tienne !',
    regles: [
      'Choisis la pâte, verse-la en maintenant puis étale-la en tournant le doigt.',
      'Retourne la crêpe quand le curseur est dans la zone dorée.',
      'Pose les garnitures demandées, puis plie la crêpe comme le client le veut.'
    ],
    duree: 0, vies: 0,
    paliers: [160, 400, 640],

    debut: function (g) {
      var vit = [['chantilly', -30, -20], ['fraise', 20, -30], ['banane', 0, 0], ['chocolat', -10, 30], ['framboise', 30, 20], ['fraise', -40, 10], ['myrtille', 10, 10]];
      var vit2 = [['oeuf', 0, 0], ['emmental', -30, -20], ['jambon', 26, 22], ['ciboulette', -20, 30]];
      g.s = {
        mode: null, phase: 'mode', tp: 0, horloge: 0, n: 0, decal: g.irnd(0, 4), chrono: DUREE, affiche: '',
        cr: { pate: 'froment', vol: .6, cel: [], pieces: [], cuit: .6, face: 1, pli: null },
        ticket: null, client: CLIENTS[0], res: null, sel: 'banane', onglet: 0, presse: null, presseT: -9, verdict: null, toast: null, envoyes: [],
        tient: null, noteCuisson: 0, couv: 0, zone: .6, cuitFin: false, flip: 0, cuit2: 0, cuitFinal: 0, debut: 0, attente: 0, pose: null, rateau: null, pliT: 0,
        aide: { mode: true, pate: true, etaler: true, cuisson: true, pose: true, pli: true }, gr: g.s && g.s.gr || null,
        pos: indexer(ING, CATS),
        vitrine: vit.map(function (v, i) { return { id: v[0], x: v[1], y: v[2], rot: i * .7, t0: -9 }; }),
        vitrine2: vit2.map(function (v, i) { return { id: v[0], x: v[1], y: v[2], rot: i, t0: -9 }; })
      };
      g.centre('');
      if (g.etat === 'jeu') { if (MODE_URL) choisirMode(g, MODE_URL); }
      else g.s.tp = 2;
    },

    avance: function (g, dt) {
      var s = g.s, cr = s.cr; s.tp += dt;
      if (chrono(g, dt, DUREE, 'Crêpe')) return;
      var ph = s.phase;
      if (ph === 'commande' && s.tp > (s.n === 1 ? 2.2 : 1.6)) va(g, 'pate');
      else if (ph === 'pate' && s.tient === 'verse') { cr.vol = Math.min(1, cr.vol + dt * .45); if (Math.floor(s.horloge * 6) !== Math.floor((s.horloge - dt) * 6)) g.son('eau'); if (cr.vol >= 1) this.relache(g); }
      else if (ph === 'cuisson') {
        if (!s.cuitFin) { cr.cuit = Math.min(1, cr.cuit + dt * (s.mode === 'creation' ? .22 : Math.min(.36, .22 + .02 * g.niveau))); if (Math.floor(s.horloge * 3) !== Math.floor((s.horloge - dt) * 3)) g.son('souffle'); if (cr.cuit >= 1) retourner(g); }
        else {
          s.flip = Math.min(1, s.flip + dt / .55); s.cuit2 = Math.min(cr.cuit, (s.cuit2 || 0) + dt * .5);
          if (s.flip >= 1 && (s.attente += dt) > .6) va(g, 'garniture');
        }
      } else if (ph === 'pliage' && cr.pli && s.horloge - s.pliT > 1) {
        if (s.mode === 'service') { s.res = noter(g); va(g, 'resultat'); g.son(s.res.et >= 3 ? 'super' : 'bien'); if (s.res.et >= 2) g.eclats(CX, 260, ['#FFE066', '#3D7BF0', '#55C985', '#fff'], 30, 280); }
        else { va(g, 'creation-fin'); g.son('super'); g.eclats(CX, 300, ['#55C985', '#FFE066', '#fff'], 26, 260); }
      } else if (ph === 'resultat') {
        if (!s.res.donne && s.tp > .55) { s.res.donne = true; if (s.res.pts > 0) { g.gagne(s.res.pts); g.son('piece'); g.eclats(300, 650, ['#FFE066', '#FF8A3D'], 10, 150); } }
        if (s.tp > 2.6) nouvelle(g);
      }
    },

    dessine: function (g, c, dt) {
      var s = g.s; if (!s) return;
      s.horloge += dt || 0;
      if (!s.gr) degrades(g, c);
      fond(g, c);
      var ph = s.phase;
      if (ph === 'mode') { sceneMode(g, c); return; }
      if (ph === 'commande') sceneCommande(g, c);
      else if (ph === 'pliage') scenePliage(g, c);
      else if (ph === 'resultat') { sceneFin(g, c, 340); etoilesResultat(g, c, 200, s.res.et); }
      else if (ph === 'creation-fin') sceneFin(g, c, 320);
      else scenePlan(g, c);
      if (ph !== 'commande') { panneau(g, c); carteHaut(g, c); }
      bandeauVerdict(g, c, 210); toast(g, c);
    },

    appui: function (g, x, y) {
      var s = g.s, cr = s.cr, ph = s.phase, i;
      if (ph === 'mode') {
        if (s.tp < .3) return;
        if (dans(x, y, B_SERVICE)) { appuie(g, B_SERVICE); s.aide.mode = false; choisirMode(g, 'service'); }
        else if (dans(x, y, B_CREA)) { appuie(g, B_CREA); s.aide.mode = false; choisirMode(g, 'creation'); }
        return;
      }
      if (ph === 'commande') { if (s.tp > .6) va(g, 'pate'); return; }
      if (ph === 'pate') {
        for (i = 0; i < 2; i++) if (dans(x, y, B_PATE[i]) && !cr.vol) { appuie(g, B_PATE[i]); cr.pate = B_PATE[i].v; g.eclats(CX, PY, ['#F3DCAB', '#fff'], 8, 120); return; }
        if (cr.pate && dans(x, y, B_VERSER)) { s.presse = B_VERSER; s.presseT = s.horloge; s.tient = 'verse'; g.son('eau'); }
        return;
      }
      if (ph === 'etaler') {
        if (dans(x, y, B_CUIRE)) { appuie(g, B_CUIRE); s.aide.etaler = false; s.rateau = null; g.son('souffle'); va(g, 'cuisson'); return; }
        if (y < 470) { s.rateau = { x: x, y: y }; var n = peindre(g, x, y, 24); if (n) { s.couv = couverture(s); g.son('tap'); } }
        return;
      }
      if (ph === 'cuisson') { if (dans(x, y, B_RETOURNER) || y < 470) retourner(g); return; }
      if (ph === 'garniture') {
        var r = grilleAppui(g, x, y, CATS, ING); if (r) return;
        if (s.ticket && y >= 100 && y <= 152) for (i = 0; i < s.ticket.items.length; i++) if (Math.abs(x - (104 + i * 56)) < 27) { s.sel = s.ticket.items[i].id; s.onglet = CATS.map(function (k) { return k.id; }).indexOf(PAR_ID[s.sel].cat); g.son('tap'); return; }
        if (dans(x, y, B_RETIRER)) { if (cr.pieces.length) { appuie(g, B_RETIRER); var p = cr.pieces.pop(); g.eclats(CX + p.x, PY + p.y, '#fff', 5, 90); } return; }
        if (dans(x, y, B_PLIER)) { if (cr.pieces.length) { appuie(g, B_PLIER); va(g, 'pliage'); } else { g.flotte('Ajoute des garnitures !', CX, PY, '#fff', 20); g.son('mal'); } return; }
        s.pose = null; poser(g, x, y); return;
      }
      if (ph === 'pliage') { if (cr.pli) return; for (i = 0; i < 3; i++) if (dans(x, y, B_PLI[i])) { appuie(g, B_PLI[i]); plier(g, B_PLI[i].v); } return; }
      if (ph === 'creation-fin') appuiCreationFin(g, x, y, SLUG, 'Crêpe', function () { return composition(g); }, function () { nouvelle(g); });
    },
    glisse: function (g, x, y) {
      var s = g.s;
      if (s.phase === 'etaler' && s.rateau) { s.rateau = { x: x, y: y }; var n = peindre(g, x, y, 24); if (n) { s.couv = couverture(s); if (Math.random() < .3) g.son('tap'); if (s.couv >= .95 && !s.bravo) { s.bravo = true; g.son('bien'); g.flotte('Bien étalée !', CX, PY - 60, '#FFE066', 22); } } return; }
      if (s.phase === 'garniture' && s.pose && g.dist(x, y, s.pose.x, s.pose.y) >= 26) poser(g, x, y);
    },
    relache: function (g) {
      var s = g.s;
      if (s.tient === 'verse') {
        s.tient = null; var cr = s.cr;
        if (cr.vol > .02) {
          s.aide.pate = false; s.bravo = false; peindre(g, CX, PY, 30); s.couv = couverture(s); g.son('pop');
          if (s.ticket) { var ok = Math.abs(cr.vol - TAILLES[s.ticket.taille].v) <= .1; g.flotte(ok ? 'Juste !' : 'Hum…', CX, PY - 60, ok ? '#FFE066' : '#fff', 20); if (ok) g.son('bien'); }
          va(g, 'etaler');
        }
      }
      s.tient = null; s.pose = null; if (s.phase === 'etaler') s.rateau = null;
    },
    touche: function (g, x, y) { var s = g.s; if (s.phase === 'cuisson' && x === g.W / 2 && y === g.H / 2) retourner(g); }
  });
})();
