/*
 * Poké Bowl Art — FoodEatUp Game
 * Deux façons de jouer, choisies après « Jouer » (ou par ?mode=service / ?mode=creation dans l'adresse) :
 *  - Le service (1 min 30) : un client commande un bol (base, cinq garnitures, toppings, sauce).
 *    On choisit la base, puis on remplit chaque part du bol au doigt (3 portions = une part pleine), on parsème
 *    les toppings et on verse la sauce. Note sur 100 : base 15, garnitures 35, présentation 25 (parts pleines et
 *    sans mélange), toppings 10, sauce 15, multipliée par la rapidité (×0,6 à ×1,2). Jamais d'échec bloquant.
 *  - Création libre (sans chrono, sans points) : on dresse son bol parmi 6 bases et 32 garnitures.
 *    À la fin, la composition peut être envoyée à l'hôte (sauvegarder, commander, partager) par message :
 *    window.parent.postMessage et window.FeuGameHost.postMessage ({source:'feu-game', type:'creation', action, slug, creation}).
 *    « Sauvegarder » la garde aussi dans localStorage (clé feu_creations, 20 dernières). Aucun appel réseau.
 */
(function () {
  'use strict';

  var SLUG = 'poke-bowl-art', TITRE = 'Poké Bowl Art', UNITE = 'Bol';
  var SOUS_SERVICE = 'Dresse les commandes · 1 min 30', SOUS_CREA = 'Compose ton bol, sans chrono';
  var NOM_OBJET = 'Bol', ACCORD = '', NOM_VIDE = 'Bol nature';
  var MUR = ['#EAF7F2', '#BFE6D8'], COMPTOIR = ['#E9B77C', '#C68A4F'];
  var NS = 5, RC = 30, RS = 112, RB = 132, PLEIN = 3;
  var CATS = [{ id: 'proteine', nom: 'Protéines' }, { id: 'crudite', nom: 'Crudités' }, { id: 'topping', nom: 'Toppings' }, { id: 'sauce', nom: 'Sauces' }];
  var BASES = [
    { id: 'riz-blanc', nom: 'Riz blanc', c: '#FFFFFF', f: '#E6E2D8', t: 'grain' },
    { id: 'riz-complet', nom: 'Riz complet', c: '#E9D3A8', f: '#C9AE7C', t: 'grain' },
    { id: 'riz-rouge', nom: 'Riz rouge', c: '#B9625A', f: '#8E3E38', t: 'grain' },
    { id: 'quinoa', nom: 'Quinoa', c: '#F2DFAE', f: '#D2B87A', t: 'perle' },
    { id: 'salade', nom: 'Salade', c: '#7CC95A', f: '#4E9E36', t: 'feuille' },
    { id: 'nouilles', nom: 'Nouilles', c: '#F2D488', f: '#D9B456', t: 'nouille' }
  ];
  var BASE_ID = {}; BASES.forEach(function (b) { BASE_ID[b.id] = b; });
  var B_BASE = BASES.map(function (b, i) { return R(26 + (i % 3) * 114, 568 + Math.floor(i / 3) * 90, 108, 84, b.id); });
  var B_RETIRER = R(18, 470, 150, 56), B_SERVIR = R(180, 470, 192, 56);

  /* ---------- Les 32 garnitures ---------- */
  function I(id, nom, cat, f, c, d) { return { id: id, nom: nom, cat: cat, f: f, c: c, d: d || '' }; }
  var ING = [
    I('saumon', 'Saumon', 'proteine', 'cube', ['#FF8A5B', '#FFC0A0']),
    I('thon', 'Thon', 'proteine', 'cube', ['#C8283E', '#E8707E']),
    I('crevette', 'Crevettes', 'proteine', 'crevette', ['#FF9C78', '#E66A44']),
    I('tofu', 'Tofu', 'proteine', 'cube', ['#FBF5E4', '#E3D6B4']),
    I('poulet', 'Poulet laqué', 'proteine', 'laniere', ['#B5703A', '#E2A86A']),
    I('oeuf', 'Œuf mollet', 'proteine', 'demi', ['#FFFFFF', '#FFB51E', '#FFD27A']),
    I('falafel', 'Falafel', 'proteine', 'boule', ['#9A6A30', '#6E4818']),
    I('pois-chiche', 'Pois chiches', 'proteine', 'grains', ['#E5C68A', '#F6E2B4']),
    I('avocat', 'Avocat', 'crudite', 'tranche', ['#D9EC9A', '#4E8A22']),
    I('concombre', 'Concombre', 'crudite', 'rondelle', ['#3E8E3A', '#E5F0BE', '#C9DE95'], 'coeur'),
    I('mangue', 'Mangue', 'crudite', 'cube', ['#FFAA2B', '#FFD07A']),
    I('edamame', 'Edamame', 'crudite', 'grains', ['#6FB03A', '#B6E07A'], 'gros'),
    I('carotte', 'Carotte', 'crudite', 'julienne', ['#F07A1E', '#FFB060']),
    I('chou', 'Chou violet', 'crudite', 'julienne', ['#7A3E9A', '#B98AD6']),
    I('radis', 'Radis', 'crudite', 'rondelle', ['#E8577A', '#FFFFFF', '#FFD6E0'], 'coeur'),
    I('mais', 'Maïs', 'crudite', 'grains', ['#FFD23E', '#FFF0A0']),
    I('algue', 'Salade d\'algues', 'crudite', 'algue', ['#2E8B3A', '#7CC85A']),
    I('ananas', 'Ananas', 'crudite', 'cube', ['#FFD34E', '#F0A92B']),
    I('sesame', 'Sésame doré', 'topping', 'grains', ['#F3E6C4', '#FFFFFF'], 'mini'),
    I('sesame-noir', 'Sésame noir', 'topping', 'grains', ['#2B2730', '#5A5560'], 'mini'),
    I('oignon-frit', 'Oignons frits', 'topping', 'paillettes', ['#D99A3C', '#A86A1E']),
    I('nori', 'Algue nori', 'topping', 'nori', ['#1E2A22', '#3E5A44']),
    I('cajou', 'Noix de cajou', 'topping', 'cajou', ['#EBC98E', '#C79A5A']),
    I('ciboulette', 'Ciboulette', 'topping', 'brins', ['#3F9E4A', '#86D58A']),
    I('coriandre', 'Coriandre', 'topping', 'roquette', ['#63B84C', '#B6E79C'], 'rond'),
    I('gingembre', 'Gingembre', 'topping', 'petale', ['#F7B8C4', '#FFDDE4']),
    I('soja', 'Soja sucré', 'sauce', 'bouteille', ['#5A2E16', '#8A5A3A']),
    I('sauce-sesame', 'Sésame grillé', 'sauce', 'bouteille', ['#D9B57A', '#A8854A']),
    I('mayo-epicee', 'Mayo épicée', 'sauce', 'bouteille', ['#F28A3A', '#C8601A']),
    I('mangue-citron', 'Mangue-citron', 'sauce', 'bouteille', ['#FFC83A', '#D9A01A']),
    I('yaourt', 'Yaourt-herbes', 'sauce', 'bouteille', ['#F4F7EE', '#7CB85A']),
    I('agrumes', 'Agrumes', 'sauce', 'bouteille', ['#E8A23A', '#C07A1A'])
  ];
  var PAR_ID = {}; ING.forEach(function (x) { PAR_ID[x.id] = x; });
  var COURT = { 'pois-chiche': 'Pois chiches', poulet: 'Poulet', oeuf: 'Œuf', algue: 'Algues', 'sesame-noir': 'Sésame n.', sesame: 'Sésame', 'oignon-frit': 'Oig. frits', nori: 'Nori', cajou: 'Cajou', 'sauce-sesame': 'Sésame', 'mayo-epicee': 'Mayo ép.', 'mangue-citron': 'Mangue-cit.', yaourt: 'Yaourt', soja: 'Soja', chou: 'Chou' };
  function court(ing) { return COURT[ing.id] || ing.nom; }

  /* ---------- Petits outils ---------- */
  var cacheHex = {};
  function rvb(h) { if (!cacheHex[h]) { var n = parseInt(h.slice(1), 16); cacheHex[h] = [n >> 16, (n >> 8) & 255, n & 255]; } return cacheHex[h]; }
  function mix(a, b, t) { var x = rvb(a), y = rvb(b); t = t < 0 ? 0 : (t > 1 ? 1 : t); return 'rgb(' + Math.round(x[0] + (y[0] - x[0]) * t) + ',' + Math.round(x[1] + (y[1] - x[1]) * t) + ',' + Math.round(x[2] + (y[2] - x[2]) * t) + ')'; }
  function etoile(c, x, y, r, rot) { c.beginPath(); for (var i = 0; i < 10; i++) { var a = (rot || 0) - Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .48 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); }
  function rond(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); }
  function aHote() { try { return (window.parent && window.parent !== window) || !!(window.FeuGameHost && window.FeuGameHost.postMessage); } catch (e) { return false; } }
  var MODE_URL = (function () { try { var m = new URLSearchParams(location.search).get('mode'); return m === 'creation' || m === 'service' ? m : ''; } catch (e) { return ''; } })();
  // Bord de sauce irrégulier, calculé une seule fois.

  /* ---------- Dessin d'une garniture (centrée, taille ≈ 26 px à l'échelle 1) ---------- */
  function piece(c, ing) {
    if (pieceExtra(c, ing)) return;
    var a = ing.c[0], b = ing.c[1], d = ing.d, i;
    switch (ing.f) {
      case 'disque': c.fillStyle = b; c.beginPath(); c.ellipse(1, 2, 13, 12, 0, 0, 6.28); c.fill(); c.fillStyle = a; c.beginPath(); c.ellipse(0, 0, 13, 12, 0, 0, 6.28); c.fill(); rond(c, -4, -4, 3.5, 'rgba(255,255,255,.8)'); break;
      case 'boule': rond(c, 1.5, 2, 15, b); rond(c, 0, 0, 15, a); c.fillStyle = 'rgba(200,190,170,.35)'; c.beginPath(); c.arc(0, 0, 15, .2, 1.9); c.lineTo(0, 0); c.fill(); rond(c, -5, -6, 4.5, '#fff'); break;
      case 'chevre': rond(c, 0, 0, 12.5, b); rond(c, 0, 0, 10, a); rond(c, -3, -3, 2.5, '#fff'); c.fillStyle = 'rgba(160,150,130,.25)'; rond(c, 3, 3, 1.4, 'rgba(160,150,130,.4)'); break;
      case 'triangle':
        c.fillStyle = b; c.beginPath(); c.moveTo(0, -13); c.lineTo(13, 10); c.lineTo(-13, 10); c.closePath(); c.fill();
        c.fillStyle = a; c.beginPath(); c.moveTo(0, -11); c.lineTo(11, 8); c.lineTo(-11, 8); c.closePath(); c.fill();
        if (d === 'trous') { rond(c, -3, 3, 2.6, b); rond(c, 4, 4, 1.8, b); rond(c, 0, -4, 1.6, b); }
        else { c.strokeStyle = b; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-5, 7); c.lineTo(0, -6); c.moveTo(5, 7); c.lineTo(0, -6); c.stroke(); }
        break;
      case 'rape': c.lineCap = 'round'; c.lineWidth = 3.4; var Rp = [[-9, -6, 3, -9], [-4, 2, 9, -3], [-10, 6, 0, 8], [2, 3, 6, 11], [5, -10, 10, 1]];
        for (i = 0; i < Rp.length; i++) { c.strokeStyle = i % 2 ? b : a; c.beginPath(); c.moveTo(Rp[i][0], Rp[i][1]); c.lineTo(Rp[i][2], Rp[i][3]); c.stroke(); } break;
      case 'copeau': c.fillStyle = b; c.beginPath(); c.ellipse(1, 1, 14, 6, -.3, 0, 6.28); c.fill(); c.fillStyle = a; c.beginPath(); c.ellipse(0, 0, 13, 5, -.3, 0, 6.28); c.fill(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(-1, -1, 9, 2.4, -.3, 3.4, 5.6); c.stroke(); break;
      case 'cube':
        c.fillStyle = b; g0rr(c, -9, -8, 19, 19, 4); c.fill(); c.fillStyle = a; g0rr(c, -10, -10, 18, 18, 4); c.fill();
        if (d === 'veines') { c.strokeStyle = '#5E7FB0'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-7, -5); c.lineTo(-2, -2); c.lineTo(1, -6); c.moveTo(-4, 4); c.lineTo(3, 2); c.lineTo(5, 6); c.stroke(); }
        else rond(c, -5, -5, 2.4, 'rgba(255,255,255,.75)');
        break;
      case 'flocon': c.fillStyle = b; [[-5, 2, 8], [5, 3, 7], [0, -5, 8], [6, -4, 5]].forEach(function (p) { c.beginPath(); c.arc(p[0] + 1, p[1] + 1.5, p[2], 0, 6.28); c.fill(); });
        c.fillStyle = a; [[-5, 2, 8], [5, 3, 7], [0, -5, 8], [6, -4, 5]].forEach(function (p) { c.beginPath(); c.arc(p[0], p[1], p[2], 0, 6.28); c.fill(); }); break;
      case 'carre': c.fillStyle = b; g0rr(c, -12, -11, 25, 23, 5); c.fill(); c.fillStyle = a; g0rr(c, -13, -13, 24, 23, 5); c.fill(); c.fillStyle = b; c.beginPath(); c.ellipse(6, 9, 6, 3, 0, 0, 6.28); c.fill(); rond(c, -6, -7, 2.4, 'rgba(255,255,255,.6)'); break;
      case 'rondelle':
        rond(c, 0, 0, 13, a); rond(c, 0, 0, 10.4, b);
        if (d === 'pepins') { c.fillStyle = a; for (i = 0; i < 3; i++) { c.save(); c.rotate(i * 2.094); c.beginPath(); c.moveTo(0, 0); c.lineTo(-1.6, -9); c.lineTo(1.6, -9); c.closePath(); c.fill(); c.restore(); } c.fillStyle = ing.c[2]; for (i = 0; i < 6; i++) { var aa = i * 1.047 + .5; rond(c, Math.cos(aa) * 6, Math.sin(aa) * 6, 1.5, ing.c[2]); } }
        else { c.fillStyle = ing.c[2]; for (i = 0; i < 6; i++) { var ab = i * 1.047; rond(c, Math.cos(ab) * 4.5, Math.sin(ab) * 4.5, 1.3, ing.c[2]); } }
        break;
      case 'demi': c.fillStyle = a; c.beginPath(); c.arc(0, 3, 13, Math.PI, 0); c.closePath(); c.fill(); c.fillStyle = b; c.beginPath(); c.arc(0, 3, 10, Math.PI, 0); c.closePath(); c.fill();
        c.fillStyle = ing.c[2]; for (i = 0; i < 5; i++) { var ac = Math.PI + .4 + i * .58; rond(c, Math.cos(ac) * 6, 3 + Math.sin(ac) * 6, 1.4, ing.c[2]); } break;
      case 'champi':
        c.fillStyle = b; c.beginPath(); c.moveTo(-14, 1); c.bezierCurveTo(-14, -16, 14, -16, 14, 1); c.closePath(); c.fill();
        c.fillStyle = a; c.beginPath(); c.moveTo(-12, 0); c.bezierCurveTo(-12, -13, 12, -13, 12, 0); c.closePath(); c.fill();
        c.fillStyle = a; c.beginPath(); c.moveTo(-5, 0); c.lineTo(-4, 12); c.quadraticCurveTo(0, 14, 4, 12); c.lineTo(5, 0); c.fill();
        c.strokeStyle = b; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-8, -1); c.lineTo(-3, -6); c.moveTo(8, -1); c.lineTo(3, -6); c.stroke(); break;
      case 'laniere': c.lineCap = 'round'; c.strokeStyle = a; c.lineWidth = 7; c.beginPath(); c.arc(0, 8, 13, 3.6, 5.8); c.stroke(); c.strokeStyle = b; c.lineWidth = 2; c.beginPath(); c.arc(0, 8, 14.6, 3.9, 5.2); c.stroke(); break;
      case 'anneau': c.strokeStyle = a; c.lineWidth = 3.4; c.beginPath(); c.ellipse(0, 0, 12, 11, 0, 0, 6.28); c.stroke(); c.strokeStyle = b; c.lineWidth = 2; c.beginPath(); c.ellipse(0, 0, 8, 7.4, 0, 0, 6.28); c.stroke(); break;
      case 'olive': c.strokeStyle = a; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, 6.8, 0, 6.28); c.stroke(); c.strokeStyle = b; c.lineWidth = 1.6; c.beginPath(); c.arc(0, 0, 8.6, 3.6, 4.6); c.stroke(); break;
      case 'grains':
        var G = d === 'mini' ? [[-6, -4, 2], [2, -7, 2], [7, 0, 2], [-2, 3, 2], [-8, 5, 2], [4, 7, 2], [0, -1, 2]] :
          d === 'gros' ? [[-6, 2, 7], [6, 3, 7], [0, -7, 7]] : [[-6, -3, 4.4], [3, -6, 4.4], [6, 3, 4.4], [-3, 5, 4.4], [0, -1, 4.4]];
        for (i = 0; i < G.length; i++) {
          if (d === 'long' || d === 'mini') { c.fillStyle = a; c.beginPath(); c.ellipse(G[i][0], G[i][1], G[i][2] * (d === 'long' ? .7 : 1.6), G[i][2] * (d === 'long' ? 1.4 : .9), i, 0, 6.28); c.fill(); }
          else { rond(c, G[i][0], G[i][1], G[i][2], a); rond(c, G[i][0] - G[i][2] * .35, G[i][1] - G[i][2] * .35, G[i][2] * .35, b); }
        } break;
      case 'tranche':
        if (d === 'croissant') { c.fillStyle = b; c.beginPath(); c.arc(0, 0, 13, 0, 6.28); c.arc(5, -3, 11, 0, 6.28, true); c.fill(); c.fillStyle = a; c.beginPath(); c.arc(0, 0, 11, 0, 6.28); c.arc(5, -3, 11, 0, 6.28, true); c.fill(); }
        else { c.fillStyle = b; c.beginPath(); c.moveTo(0, -14); c.bezierCurveTo(9, -10, 13, 10, 0, 13); c.bezierCurveTo(-13, 10, -9, -10, 0, -14); c.fill(); c.fillStyle = a; c.beginPath(); c.moveTo(0, -11); c.bezierCurveTo(7, -8, 10, 9, 0, 10); c.bezierCurveTo(-10, 9, -7, -8, 0, -11); c.fill(); rond(c, 0, 3, 1.8, '#7A5230'); }
        break;
      case 'baie': rond(c, 0, 0, 10, a); c.fillStyle = b; for (i = 0; i < 7; i++) { var ad = i * .9; rond(c, Math.cos(ad) * 5.5, Math.sin(ad) * 5.5, 2.2, b); } rond(c, -3, -4, 2, 'rgba(255,255,255,.6)'); break;
      case 'feuille':
        var L = d === 'grand' ? 17 : 14, W = d === 'grand' ? 10 : 8;
        c.fillStyle = a; c.beginPath(); c.moveTo(0, -L); c.bezierCurveTo(W, -L * .5, W, L * .6, 0, L); c.bezierCurveTo(-W, L * .6, -W, -L * .5, 0, -L); c.fill(); c.strokeStyle = 'rgba(20,60,25,.55)'; c.lineWidth = 1.2; c.stroke();
        if (d === 'dent') { c.strokeStyle = b; c.lineWidth = 1; c.beginPath(); for (i = -3; i <= 3; i++) { c.moveTo(-W * .75, i * 3.5); c.lineTo(-W * .95, i * 3.5 - 1.5); c.moveTo(W * .75, i * 3.5); c.lineTo(W * .95, i * 3.5 - 1.5); } c.stroke(); }
        c.strokeStyle = b; c.lineWidth = 1.3; c.beginPath(); c.moveTo(0, -L + 3); c.lineTo(0, L - 1); c.moveTo(0, -2); c.lineTo(-4, -6); c.moveTo(0, 3); c.lineTo(4, -1); c.stroke();
        break;
      case 'roquette':
        c.fillStyle = a; c.strokeStyle = a; c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, 14); c.lineTo(0, -14); c.stroke();
        var lo = d === 'rond' ? 5 : 4;
        for (i = 0; i < 3; i++) { var yy = -9 + i * 7; c.beginPath(); c.ellipse(-lo, yy, lo + 1, lo - 1, -.5, 0, 6.28); c.ellipse(lo, yy + 2, lo + 1, lo - 1, .5, 0, 6.28); c.fill(); }
        rond(c, 0, -14, lo, a); c.strokeStyle = 'rgba(20,60,25,.5)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, 15); c.lineTo(0, -10); c.stroke(); c.strokeStyle = b; c.lineWidth = 1; c.beginPath(); c.moveTo(0, 12); c.lineTo(0, -12); c.stroke(); break;
      case 'paillettes': var Pp = [[-7, -5], [3, -8], [8, 1], [-2, 2], [-8, 6], [4, 8], [0, -2], [7, -6]];
        for (i = 0; i < Pp.length; i++) { c.fillStyle = i % 2 ? b : a; c.beginPath(); c.ellipse(Pp[i][0], Pp[i][1], 2.6, 1.6, i * .8, 0, 6.28); c.fill(); } break;
      case 'persil': c.strokeStyle = b; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, 13); c.lineTo(0, 0); c.stroke();
        [[0, -6, 6], [-6, -1, 5], [6, -1, 5], [-4, -10, 4], [4, -10, 4]].forEach(function (p) { rond(c, p[0], p[1], p[2], a); rond(c, p[0] - 1.5, p[1] - 1.5, p[2] * .4, b); }); break;
      case 'brins': c.lineCap = 'round'; c.lineWidth = 2.6; [[-10, -6, 9, 4], [-8, 4, 10, -5], [-4, -11, 2, 11], [-11, 1, 11, 1]].forEach(function (p, k) { c.strokeStyle = k % 2 ? b : a; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[2], p[3]); c.stroke(); }); break;
      case 'brindille':
        c.strokeStyle = '#6B5A3A'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-2, 14); c.quadraticCurveTo(3, 0, -1, -14); c.stroke();
        for (i = 0; i < 6; i++) { var ty = -11 + i * 4.4; c.fillStyle = i % 2 ? b : a;
          if (d === 'aiguille') { c.strokeStyle = a; c.lineWidth = 1.8; c.beginPath(); c.moveTo(0, ty); c.lineTo(-7, ty - 3); c.moveTo(0, ty); c.lineTo(7, ty - 3); c.stroke(); }
          else { c.beginPath(); c.ellipse(-3.4, ty, 3, 1.8, -.5, 0, 6.28); c.ellipse(3.4, ty + 1, 3, 1.8, .5, 0, 6.28); c.fill(); } }
        break;
      case 'filet': c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = a; c.lineWidth = 4.5; c.beginPath(); c.moveTo(-16, 4); c.bezierCurveTo(-10, -12, -4, 12, 2, -2); c.bezierCurveTo(6, -12, 12, 8, 16, -4); c.stroke();
        c.strokeStyle = b; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-14, 1); c.bezierCurveTo(-10, -9, -5, 6, 0, -2); c.stroke(); break;
      case 'noix': c.fillStyle = b; c.beginPath(); c.ellipse(-4, 0, 7, 10, -.2, 0, 6.28); c.ellipse(4, 0, 7, 10, .2, 0, 6.28); c.fill(); c.fillStyle = a; c.beginPath(); c.ellipse(-4, -1, 5.5, 8.5, -.2, 0, 6.28); c.ellipse(4, -1, 5.5, 8.5, .2, 0, 6.28); c.fill();
        c.strokeStyle = b; c.lineWidth = 1.3; c.beginPath(); c.moveTo(0, -9); c.lineTo(0, 8); c.moveTo(-7, -2); c.quadraticCurveTo(-4, 1, -7, 4); c.moveTo(7, -2); c.quadraticCurveTo(4, 1, 7, 4); c.stroke(); break;
      case 'ail': c.fillStyle = b; c.beginPath(); c.ellipse(0, 0, 8, 10, 0, 0, 6.28); c.fill(); c.fillStyle = a; c.beginPath(); c.ellipse(0, -.5, 6.5, 8.5, 0, 0, 6.28); c.fill(); c.strokeStyle = b; c.lineWidth = 1; c.beginPath(); c.ellipse(0, 0, 3, 4.5, 0, 0, 6.28); c.stroke(); break;
      case 'oeuf': c.fillStyle = 'rgba(0,0,0,.08)'; [[-5, 2, 10], [6, 4, 9], [1, -6, 9], [-7, -5, 6]].forEach(function (p) { c.beginPath(); c.arc(p[0] + 1, p[1] + 2, p[2], 0, 6.28); c.fill(); });
        c.fillStyle = a; [[-5, 2, 10], [6, 4, 9], [1, -6, 9], [-7, -5, 6]].forEach(function (p) { c.beginPath(); c.arc(p[0], p[1], p[2], 0, 6.28); c.fill(); });
        rond(c, 1, 0, 6.5, '#F09A0C'); rond(c, 0, -1, 6, b); rond(c, -2, -3, 2, 'rgba(255,255,255,.75)'); break;
    }
  }
  function g0rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function icone(c, ing, x, y, k, rot) { c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(k, k); piece(c, ing); c.restore(); }
  /* ---------- Personnages ---------- */
  function client(g, c, x, y, r, cl, humeur, t) {
    c.save(); c.translate(x, y + Math.sin(t * 2.3) * r * .03);
    if (humeur >= 2) c.rotate(Math.sin(t * 8) * .05);
    if (cl.style === 'nattes') { rond(c, -r * .95, r * .2, r * .3, cl.cheveux); rond(c, r * .95, r * .2, r * .3, cl.cheveux); }
    if (cl.style === 'boucles') for (var b = 0; b < 9; b++) { var ab = Math.PI + b * .39; rond(c, Math.cos(ab) * r * .92, Math.sin(ab) * r * .82 - r * .1, r * .3, cl.cheveux); }
    rond(c, 0, 0, r, cl.peau);
    c.fillStyle = cl.cheveux; c.beginPath(); c.arc(0, -r * .05, r * 1.01, Math.PI * 1.08, Math.PI * 1.92); c.quadraticCurveTo(0, -r * .45, -r * .99, -r * .3); c.fill();
    if (cl.style === 'chapeau') { c.fillStyle = '#FFFFFF'; g.rrect(c, -r * .62, -r * 1.55, r * 1.24, r * .7, r * .3); c.fill(); rond(c, -r * .35, -r * 1.55, r * .38, '#fff'); rond(c, r * .3, -r * 1.6, r * .42, '#fff'); c.fillStyle = '#E9E2D6'; c.fillRect(-r * .62, -r * .95, r * 1.24, r * .14); }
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
  function main(g, c, x, y, p) {                          // main d'aide animée
    if (p > 0) { c.strokeStyle = 'rgba(217,99,28,' + (1 - p) + ')'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 10 + p * 18, 0, 6.28); c.stroke(); }
    c.save(); c.translate(x, y + (p > 0 && p < .35 ? 3 : 0)); c.rotate(-.35);
    c.fillStyle = '#fff'; c.strokeStyle = P.encre; c.lineWidth = 2.5; c.lineJoin = 'round';
    g.rrect(c, -13, 22, 32, 28, 11); c.fill(); c.stroke(); g.rrect(c, -7, -2, 14, 36, 7); c.fill(); c.stroke(); c.fillRect(-5.6, 23, 11.2, 12);
    c.restore();
  }
  function carte(g, c, x, y, w, h, r, col) {
    c.save(); c.shadowColor = 'rgba(90,40,10,.22)'; c.shadowBlur = 14; c.shadowOffsetY = 5;
    c.fillStyle = col || '#fff'; g.rrect(c, x, y, w, h, r); c.fill(); c.restore();
  }
  function bouton(g, c, b, txt, o) {
    o = o || {}; var s = g.s, appuye = s.presse === b && s.horloge - s.presseT < .15, dy = appuye ? 4 : 0;
    var coul = o.coul || 'orange', inactif = o.inactif;
    var dessus = inactif ? '#E6DCD2' : (coul === 'vert' ? s.gr.vert : (coul === 'blanc' ? '#FFFFFF' : (coul === 'bleu' ? '#4D8DF5' : s.gr.orange)));
    var dessous = inactif ? '#CBBDB0' : (coul === 'vert' ? '#1F7A45' : (coul === 'blanc' ? '#D9C9B8' : (coul === 'bleu' ? '#2A5FC0' : P.orangeF)));
    if (o.choisi) { c.save(); c.shadowColor = '#FFB24A'; c.shadowBlur = 16; c.fillStyle = '#FFF3D6'; g.rrect(c, b.x - 4, b.y - 4, b.w + 8, b.h + 10, 18); c.fill(); c.restore(); }
    c.fillStyle = dessous; g.rrect(c, b.x, b.y + 5, b.w, b.h, 16); c.fill();
    c.save(); c.translate(0, dy); c.fillStyle = dessus; if (dessus.addColorStop) { c.translate(b.x, b.y); g.rrect(c, 0, 0, b.w, b.h, 16); c.fill(); c.translate(-b.x, -b.y); } else { g.rrect(c, b.x, b.y, b.w, b.h, 16); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,.25)'; g.rrect(c, b.x + 8, b.y + 4, b.w - 16, 10, 5); c.fill();
    if (o.choisi) { c.strokeStyle = P.orangeF; c.lineWidth = 3; g.rrect(c, b.x, b.y, b.w, b.h, 16); c.stroke(); }
    g.texte(c, txt, b.x + b.w / 2 + (o.decal || 0), b.y + b.h / 2 + 1, { taille: o.taille || 19, couleur: coul === 'blanc' || inactif ? P.brun : '#fff', contour: coul === 'blanc' || inactif ? null : 'rgba(120,50,0,.35)', epaisseur: 3 });
    c.restore();
  }
  function appuie(g, b) { g.s.presse = b; g.s.presseT = g.s.horloge; g.son('tap'); g.vibre(8); }
  function decoupe(g, c, txt, x, y, larg, taille, maxL) {
    c.save(); c.font = '600 ' + taille + 'px "Baloo 2", system-ui, sans-serif'; var mots = txt.split(' '), l = '', n = 0;
    for (var i = 0; i < mots.length; i++) { var essai = l ? l + ' ' + mots[i] : mots[i]; if (c.measureText(essai).width > larg && l) { if (n === maxL - 1) { l += '…'; break; } g.texte(c, l, x, y + n * (taille + 6), { taille: taille, couleur: P.brun, gras: false }); n++; l = mots[i]; } else l = essai; }
    if (l) g.texte(c, l, x, y + n * (taille + 6), { taille: taille, couleur: P.brun, gras: false });
    c.restore();
  }
  function bandeauVerdict(g, c) {
    var s = g.s, v = s.verdict; if (!v) return;
    var age = s.horloge - v.t0; if (age > 1.1) { s.verdict = null; return; }
    var k = g.ease.back(Math.min(1, age / .25)), w = v.mot.length > 8 ? 210 : 160;
    var clair = v.note >= 85 ? '#5FD3A6' : (v.note >= 55 ? '#FBBF24' : '#F27A8A'), fonce = v.note >= 85 ? '#2F9E74' : (v.note >= 55 ? '#C9850A' : '#B8475A');
    c.save(); c.translate(CX, 150 - age * 12); c.rotate(-.05); c.scale(k, k); c.globalAlpha = age > .85 ? Math.max(0, 1 - (age - .85) / .25) : 1;
    c.fillStyle = fonce; g.rrect(c, -w / 2, -22, w, 52, 26); c.fill(); c.fillStyle = clair; g.rrect(c, -w / 2, -26, w, 50, 25); c.fill();
    g.texte(c, v.mot, 0, 0, { taille: 26, contour: fonce, epaisseur: 4 }); c.restore();
  }
  function toast(g, c) {
    var s = g.s, t = s.toast; if (!t) return; var age = s.horloge - t.t0; if (age > 2.4) { s.toast = null; return; }
    var a = age < .2 ? age / .2 : (age > 2 ? 1 - (age - 2) / .4 : 1);
    c.save(); c.globalAlpha = a; c.font = '800 15px "Baloo 2", system-ui, sans-serif'; var w = Math.min(360, c.measureText(t.txt).width + 36);
    c.fillStyle = 'rgba(15,26,35,.88)'; g.rrect(c, CX - w / 2, 172 - (1 - a) * 10, w, 40, 20); c.fill();
    g.texte(c, t.txt, CX, 192 - (1 - a) * 10, { taille: 15 }); c.restore();
  }

  /* ================== Socle commun des jeux de composition (FoodEatUp Game) ================== */
  var CX = 195, PY = 318, DUREE = 90;
  var P = { creme: '#FFF8EE', brun: '#3A2418', bois: '#E9B77C', boisF: '#C68A4F', orange: '#FF8A3D', orangeF: '#D9631C', jaune: '#FFC94A',
    vert: '#3FAF6B', vertF: '#2A8650', rouge: '#E2462F', bleu: '#3D7BF0', gris: '#B9AFA5', encre: '#5A3A28', doux: '#8A6A55' };
  var CLIENTS = [
    { peau: '#F6C9A0', cheveux: '#5A3522', style: 'chapeau', habit: '#4FA3E8' },
    { peau: '#C98E62', cheveux: '#2B1B14', style: 'nattes', habit: '#F27A8A' },
    { peau: '#F2D3B3', cheveux: '#E59A3B', style: 'casquette', habit: '#3FAF6B' },
    { peau: '#8C5A3C', cheveux: '#1E1410', style: 'boucles', habit: '#9B7BE0' },
    { peau: '#FFDDBE', cheveux: '#9A6B3E', style: 'chapeau', habit: '#FFB24A' }
  ];
  var B_SERVICE = R(25, 440, 340, 112), B_CREA = R(25, 566, 340, 112);
  var B_SAUVE = R(24, 480, 166, 56), B_CMD = R(200, 480, 166, 56), B_PART = R(24, 546, 342, 56), B_NOUV = R(24, 612, 166, 56), B_MODE = R(200, 612, 166, 56);
  function R(x, y, w, h, v) { return { x: x, y: y, w: w, h: h, v: v }; }
  function dans(x, y, b) { return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h; }
  function onglet(i) { var n = CATS.length, w = Math.floor((358 - (n - 1) * 4) / n); return R(16 + i * (w + 4), 548, w, 42); }
  function cellule(i) { return R(16 + (i % 5) * 72, 598 + Math.floor(i / 5) * 74, 70, 68); }

  /* ---------- Formes ajoutées (vues de dessus, ≈ 26 px) ---------- */
  function pieceExtra(c, ing) {
    var a = ing.c[0], b = ing.c[1], i;
    switch (ing.f) {
      case 'hache': var H = [[-7, -4, 4.5], [2, -7, 4], [7, -1, 4.6], [-2, 3, 5], [-8, 5, 3.6], [5, 7, 4], [0, -1, 3]];
        for (i = 0; i < H.length; i++) { rond(c, H[i][0] + .8, H[i][1] + 1, H[i][2], b); rond(c, H[i][0], H[i][1], H[i][2] * .86, i % 2 ? a : mix(a, '#000000', .15)); } return true;
      case 'effiloche': c.lineCap = 'round'; for (i = 0; i < 6; i++) { c.strokeStyle = i % 2 ? a : b; c.lineWidth = 3.4 - (i % 3) * .6; c.beginPath(); c.moveTo(-12 + i * 2, -9 + i * 3); c.quadraticCurveTo(0, -12 + i * 4, 12 - i, -4 + i * 3); c.stroke(); } return true;
      case 'crevette': c.lineCap = 'round'; c.strokeStyle = b; c.lineWidth = 8; c.beginPath(); c.arc(0, 0, 8, -2.6, 1.6); c.stroke(); c.strokeStyle = a; c.lineWidth = 5.6; c.beginPath(); c.arc(0, 0, 8, -2.6, 1.6); c.stroke();
        c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.2; for (i = 0; i < 4; i++) { var ac = -2.2 + i * .9; c.beginPath(); c.moveTo(Math.cos(ac) * 5, Math.sin(ac) * 5); c.lineTo(Math.cos(ac) * 11, Math.sin(ac) * 11); c.stroke(); }
        c.fillStyle = '#E2462F'; c.beginPath(); c.moveTo(-1, 8); c.lineTo(-7, 13); c.lineTo(2, 12); c.closePath(); c.fill(); return true;
      case 'puree': c.fillStyle = b; c.beginPath(); for (i = 0; i <= 12; i++) { var ap = i / 12 * 6.283, rp = 12 + 2.4 * Math.sin(i * 2.3); c.lineTo(Math.cos(ap) * rp + 1, Math.sin(ap) * rp * .9 + 2); } c.fill();
        c.fillStyle = a; c.beginPath(); for (i = 0; i <= 12; i++) { var aq = i / 12 * 6.283, rq = 11 + 2.2 * Math.sin(i * 2.3); c.lineTo(Math.cos(aq) * rq, Math.sin(aq) * rq * .9); } c.fill();
        c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 2; c.beginPath(); c.arc(-2, -2, 5, 3.4, 5.2); c.stroke(); return true;
      case 'emiette': var E = [[-7, -3, 4], [3, -6, 3.4], [7, 3, 4], [-3, 5, 3.6], [0, -1, 2.6], [-9, 6, 2.4], [8, -6, 2.2]];
        for (i = 0; i < E.length; i++) { c.fillStyle = b; g0rr(c, E[i][0] - E[i][2] + .7, E[i][1] - E[i][2] + 1, E[i][2] * 2, E[i][2] * 1.8, 1.4); c.fill(); c.fillStyle = a; g0rr(c, E[i][0] - E[i][2], E[i][1] - E[i][2], E[i][2] * 2, E[i][2] * 1.8, 1.4); c.fill(); } return true;
      case 'julienne': c.lineCap = 'round'; for (i = 0; i < 6; i++) { c.strokeStyle = i % 2 ? a : b; c.lineWidth = 2.6; var jy = -9 + i * 3.6; c.beginPath(); c.moveTo(-12 + (i % 3) * 2, jy); c.lineTo(11 - (i % 2) * 3, jy + 3 - i); c.stroke(); } return true;
      case 'quartier': c.fillStyle = b; c.beginPath(); c.moveTo(0, 6); c.arc(0, 6, 15, 3.6, 5.82); c.closePath(); c.fill(); c.fillStyle = a; c.beginPath(); c.moveTo(0, 6); c.arc(0, 6, 12.6, 3.62, 5.8); c.closePath(); c.fill();
        c.strokeStyle = b; c.lineWidth = 1; for (i = 0; i < 4; i++) { var aw = 3.75 + i * .6; c.beginPath(); c.moveTo(0, 6); c.lineTo(Math.cos(aw) * 12, 6 + Math.sin(aw) * 12); c.stroke(); } return true;
      case 'nori': for (i = 0; i < 5; i++) { c.save(); c.translate([-7, 4, 7, -3, 1][i], [-5, -7, 4, 6, -1][i]); c.rotate(i * .9); c.fillStyle = a; c.fillRect(-4, -3, 8, 6); c.fillStyle = b; c.fillRect(-4, -3, 8, 1.4); c.restore(); } return true;
      case 'algue': c.lineCap = 'round'; c.lineJoin = 'round'; for (i = 0; i < 3; i++) { c.strokeStyle = i === 1 ? b : a; c.lineWidth = 4; c.beginPath(); c.moveTo(-12, -6 + i * 6); c.bezierCurveTo(-5, -12 + i * 6, 2, 0 + i * 6, 12, -7 + i * 6); c.stroke(); } return true;
      case 'cajou': for (i = 0; i < 3; i++) { c.save(); c.translate([-5, 6, 0][i], [-3, 1, 7][i]); c.rotate(i * 2.1); c.strokeStyle = b; c.lineWidth = 6.4; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, 5, 3.6, 6.6); c.stroke(); c.strokeStyle = a; c.lineWidth = 4.6; c.beginPath(); c.arc(0, -.6, 5, 3.6, 6.6); c.stroke(); c.restore(); } return true;
      case 'petale': for (i = 0; i < 3; i++) { c.save(); c.rotate(i * 2.09); c.fillStyle = i % 2 ? b : a; c.beginPath(); c.ellipse(0, -6, 5.5, 8, 0, 0, 6.28); c.fill(); c.restore(); } rond(c, 0, 0, 2, 'rgba(255,255,255,.6)'); return true;
      case 'disqueF': c.fillStyle = b; c.beginPath(); c.ellipse(1, 2, 13, 11, 0, 0, 6.28); c.fill(); c.fillStyle = a; c.beginPath(); c.ellipse(0, 0, 13, 11, 0, 0, 6.28); c.fill();
        c.strokeStyle = 'rgba(60,20,5,.55)'; c.lineWidth = 2.2; for (i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(-9, i * 5 - 3); c.lineTo(9, i * 5 + 1); c.stroke(); } return true;
      case 'bouteille': c.fillStyle = 'rgba(0,0,0,.12)'; g0rr(c, -8, -9, 18, 24, 6); c.fill(); c.fillStyle = a; g0rr(c, -9, -11, 18, 24, 6); c.fill(); c.fillStyle = b; c.fillRect(-4, -16, 8, 6); c.fillStyle = '#fff'; g0rr(c, -6, -4, 12, 9, 3); c.fill();
        c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-7, -9, 3, 18); return true;
    }
    return false;
  }

  /* ---------- Décor ---------- */
  function degrades(g, c) {
    var d = {};
    d.mur = c.createLinearGradient(0, 0, 0, 560); d.mur.addColorStop(0, MUR[0]); d.mur.addColorStop(1, MUR[1]);
    d.comptoir = c.createLinearGradient(0, 530, 0, 760); d.comptoir.addColorStop(0, COMPTOIR[0]); d.comptoir.addColorStop(1, COMPTOIR[1]);
    d.bois = c.createRadialGradient(-30, -40, 10, 0, 0, 160); d.bois.addColorStop(0, '#F6D2A0'); d.bois.addColorStop(1, '#E2A666');
    d.orange = c.createLinearGradient(0, 0, 0, 56); d.orange.addColorStop(0, '#FFB24A'); d.orange.addColorStop(1, '#FF8A1E');
    d.vert = c.createLinearGradient(0, 0, 0, 56); d.vert.addColorStop(0, '#55C985'); d.vert.addColorStop(1, '#2FA35E');
    degradesJeu(g, c, d);
    g.s.gr = d;
  }
  function fond(g, c) {
    var s = g.s, i, j;
    c.fillStyle = s.gr.mur; c.fillRect(0, 0, 390, 560);
    c.fillStyle = 'rgba(255,255,255,.3)';
    for (j = 0; j < 12; j++) for (i = 0; i < 9; i++) if ((i + j) % 2 === 0) c.fillRect(i * 44 - 2, j * 44 + 4, 42, 42);
    decorJeu(g, c);
    c.fillStyle = s.gr.comptoir; c.fillRect(0, 540, 390, 220);
    c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(0, 540, 390, 5);
  }

  /* ---------- Choix du mode ---------- */
  function sceneMode(g, c) {
    var s = g.s, a = g.ease.back(Math.min(1, s.tp / .5));
    c.save(); c.translate(CX, 270); c.rotate(Math.sin(s.horloge * .6) * .08);
    c.fillStyle = 'rgba(255,201,74,.35)'; for (var i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(-18, -190); c.lineTo(18, -190); c.closePath(); c.fill(); }
    c.restore();
    vitrine(g, c, CX, 270, a);
    g.texte(c, TITRE, CX, 104, { taille: 38, couleur: '#fff', contour: P.orangeF, epaisseur: 8 });
    carte(g, c, 30, 402, 330, 32, 16, 'rgba(255,255,255,.88)');
    g.texte(c, 'Que veux-tu préparer ?', CX, 418, { taille: 18, couleur: P.brun });
    cartMode(g, c, B_SERVICE, 'Le service', SOUS_SERVICE, '#FF8A3D', 0);
    cartMode(g, c, B_CREA, 'Création libre', SOUS_CREA, '#3FAF6B', 1);
    if (s.aide.mode && s.tp > 1.2) main(g, c, B_SERVICE.x + 290, B_SERVICE.y + 70, (s.horloge * 1.3) % 1);
  }
  function cartMode(g, c, b, titre, sous, coul, k) {
    var s = g.s, ab = g.ease.back(g.clamp((s.tp - .15 - k * .12) / .4, 0, 1)), pr = s.presse === b && s.horloge - s.presseT < .15;
    c.save(); c.translate(b.x + b.w / 2, b.y + b.h / 2 + (pr ? 3 : 0)); c.scale(ab, ab); c.translate(-(b.x + b.w / 2), -(b.y + b.h / 2));
    c.fillStyle = mix(coul, '#000000', .25); g.rrect(c, b.x, b.y + 6, b.w, b.h, 24); c.fill();
    carte(g, c, b.x, b.y, b.w, b.h, 24);
    c.fillStyle = coul; g.rrect(c, b.x, b.y, 12, b.h, 6); c.fill();
    rond(c, b.x + 64, b.y + b.h / 2, 40, mix(coul, '#FFFFFF', .75));
    if (k === 0) { c.save(); c.translate(b.x + 64, b.y + b.h / 2); c.fillStyle = '#fff'; g.rrect(c, -22, -26, 44, 52, 6); c.fill(); c.strokeStyle = coul; c.lineWidth = 2.5; for (var i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-13, -14 + i * 10); c.lineTo(13 - (i % 2) * 8, -14 + i * 10); c.stroke(); } c.restore(); }
    else vignetteCrea(g, c, b.x + 64, b.y + b.h / 2);
    g.texte(c, titre, b.x + 118, b.y + 42, { taille: 24, couleur: P.brun, align: 'left' });
    g.texte(c, sous, b.x + 118, b.y + 72, { taille: 14, couleur: P.doux, align: 'left', gras: false });
    c.fillStyle = coul; c.beginPath(); c.moveTo(b.x + b.w - 30, b.y + b.h / 2 - 10); c.lineTo(b.x + b.w - 18, b.y + b.h / 2); c.lineTo(b.x + b.w - 30, b.y + b.h / 2 + 10); c.closePath(); c.fill();
    c.restore();
  }
  function choisirMode(g, m) {
    var s = g.s; s.mode = m; s.n = 0; s.chrono = DUREE; s.affiche = '';
    g.son('niveau'); nouvelle(g);
    if (m === 'creation') g.centre('Création libre');
  }
  function modeAppui(g, x, y) {
    var s = g.s; if (s.tp < .3) return;
    if (dans(x, y, B_SERVICE)) { appuie(g, B_SERVICE); s.aide.mode = false; choisirMode(g, 'service'); }
    else if (dans(x, y, B_CREA)) { appuie(g, B_CREA); s.aide.mode = false; choisirMode(g, 'creation'); }
  }
  /* Chrono du service, affiché au centre du bandeau. Renvoie vrai quand la partie est finie. */
  function chrono(g, dt) {
    var s = g.s; if (s.mode !== 'service' || s.phase === 'mode') return false;
    s.chrono -= dt;
    var sec = Math.max(0, Math.ceil(s.chrono)), aff = UNITE + ' ' + s.n + ' · ' + Math.floor(sec / 60) + ':' + (sec % 60 < 10 ? '0' : '') + (sec % 60);
    if (aff !== s.affiche) { s.affiche = aff; g.centre(aff); if (sec <= 5 && sec > 0) g.son('tic'); }
    if (s.chrono <= 0) { g.centre(''); g.termine(true); return true; }
    return false;
  }
  function rapidite(g, secondes) { var d = g.s.horloge - g.s.debut; return .6 + .6 * g.clamp(1 - (d - secondes) / (secondes * 1.3), 0, 1); }

  /* ---------- Bulle de commande ---------- */
  function sceneCommande(g, c) {
    var s = g.s, a = g.ease.out(Math.min(1, s.tp / .45)), ab = g.ease.back(Math.min(1, s.tp / .5));
    var cy = 470 + (1 - a) * 120;
    c.fillStyle = s.client.habit; c.beginPath(); c.ellipse(CX, cy + 150, 100, 96, 0, 0, 6.28); c.fill();
    c.fillStyle = '#fff'; g.rrect(c, CX - 36, cy + 80, 72, 40, 12); c.fill();
    client(g, c, CX, cy, 78, s.client, 1, s.horloge);
    c.save(); c.translate(CX, 290); c.scale(.6 + .4 * ab, .6 + .4 * ab); c.globalAlpha = Math.min(1, .3 + a);
    carte(g, c, -170, -120, 340, 220, 28);
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-16, 98); c.lineTo(0, 122); c.lineTo(16, 98); c.closePath(); c.fill();
    bulleCommande(g, c);
    c.restore();
    if (s.tp > 1) g.texte(c, 'Touche pour commencer', CX, 532, { taille: 14, couleur: '#fff', contour: 'rgba(90,40,10,.5)', epaisseur: 4 });
  }

  /* ---------- Palette d'ingrédients (onglets + cases) ---------- */
  function paletteDessin(g, c, demandes) {
    var s = g.s, i;
    carte(g, c, 8, 540, 374, 212, 24);
    for (i = 0; i < CATS.length; i++) {
      var o = onglet(i), act = s.onglet === i;
      c.fillStyle = act ? P.orange : '#F6EDE3'; g.rrect(c, o.x, o.y, o.w, o.h, 14); c.fill();
      var aDemande = demandes.some(function (id) { return PAR_ID[id] && PAR_ID[id].cat === CATS[i].id; });
      g.texte(c, CATS[i].nom, o.x + o.w / 2, o.y + o.h / 2 + 1, { taille: CATS[i].nom.length > 9 ? 11.5 : 13, couleur: act ? '#fff' : P.brun });
      if (aDemande) rond(c, o.x + o.w - 7, o.y + 7, 5, act ? '#fff' : P.orange);
    }
    var liste = ING.filter(function (x) { return x.cat === CATS[s.onglet].id; });
    for (i = 0; i < liste.length; i++) {
      var ce = cellule(i), ing = liste[i], sel = s.sel === ing.id, dem = demandes.indexOf(ing.id) >= 0;
      c.fillStyle = sel ? '#FFE2B8' : (dem ? '#FFF4E2' : '#FBF6F0'); g.rrect(c, ce.x + 2, ce.y + 2, ce.w - 4, ce.h - 4, 14); c.fill();
      if (sel) { c.strokeStyle = P.orange; c.lineWidth = 3; g.rrect(c, ce.x + 2, ce.y + 2, ce.w - 4, ce.h - 4, 14); c.stroke(); }
      else if (dem) { c.strokeStyle = 'rgba(255,138,61,.55)'; c.lineWidth = 2; c.setLineDash([4, 4]); g.rrect(c, ce.x + 2, ce.y + 2, ce.w - 4, ce.h - 4, 14); c.stroke(); c.setLineDash([]); }
      vignette(g, c, ing, ce.x + ce.w / 2, ce.y + 26 + (sel ? Math.sin(s.horloge * 6) * 1.5 : 0), sel ? 1.05 : .95);
      g.texte(c, court(ing), ce.x + ce.w / 2, ce.y + 55, { taille: 10.5, couleur: P.brun, gras: false });
    }
  }
  function paletteAppui(g, x, y) {
    var s = g.s, i;
    if (y >= 548 && y <= 590) { for (i = 0; i < CATS.length; i++) if (dans(x, y, onglet(i))) { s.onglet = i; g.son('tap'); return true; } return true; }
    if (y >= 596) {
      var liste = ING.filter(function (k) { return k.cat === CATS[s.onglet].id; });
      for (i = 0; i < liste.length; i++) if (dans(x, y, cellule(i))) { choisirIng(g, liste[i].id); g.son('tap'); g.eclats(cellule(i).x + 35, cellule(i).y + 26, liste[i].c[0], 5, 80); return true; }
      return true;
    }
    return false;
  }
  function choisirIng(g, id) { var s = g.s; s.sel = id; s.onglet = CATS.map(function (k) { return k.id; }).indexOf(PAR_ID[id].cat); }

  /* ---------- Résultat ---------- */
  function sceneResultat(g, c) {
    var s = g.s, r = s.res, i, a = g.ease.back(Math.min(1, s.tp / .45));
    c.save(); c.translate(CX, PY); c.rotate(s.horloge * .4); c.fillStyle = 'rgba(255,224,102,' + (r.et >= 2 ? .45 : .2) + ')';
    for (i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(-22, -230); c.lineTo(22, -230); c.closePath(); c.fill(); }
    c.restore();
    produitFini(g, c, CX, PY + 30, .85 + .15 * a);
    for (i = 0; i < 3; i++) {
      var te = g.clamp((s.tp - .25 - i * .2) / .3, 0, 1), ex = CX + (i - 1) * 66, ey = 196 - (i === 1 ? 14 : 0);
      c.fillStyle = 'rgba(90,40,10,.15)'; etoile(c, ex, ey + 4, 30, (i - 1) * .2); c.fill(); c.fillStyle = '#F1E4D6'; etoile(c, ex, ey, 30, (i - 1) * .2); c.fill();
      if (i < r.et && te > 0) { var ke = g.ease.back(te); c.fillStyle = '#F2A516'; etoile(c, ex, ey + 3, 30 * ke, (i - 1) * .2); c.fill(); c.fillStyle = '#FFD23F'; etoile(c, ex, ey, 30 * ke, (i - 1) * .2); c.fill(); }
    }
  }
  function panneauResultat(g, c, lignes) {
    var s = g.s, r = s.res, i; carte(g, c, 12, 544, 366, 204, 26);
    var dit = r.et === 3 ? 'Miam ! Exactement ce que je voulais !' : (r.et === 2 ? 'Merci, ça a l\'air délicieux !' : 'Merci ! La prochaine fois sera parfaite.');
    g.texte(c, dit, CX, 568, { taille: 16, couleur: P.brun });
    for (i = 0; i < lignes.length; i++) { g.texte(c, lignes[i][0], 40, 600 + i * 26, { taille: 15, couleur: P.doux, align: 'left', gras: false }); g.texte(c, lignes[i][1], 210, 600 + i * 26, { taille: 15, couleur: P.brun, align: 'right' }); }
    c.fillStyle = '#FFE9B0'; g.rrect(c, 240, 620, 120, 68, 24); c.fill(); g.texte(c, '+' + r.pts, 300, 648, { taille: 32, couleur: P.orangeF }); g.texte(c, 'points', 300, 674, { taille: 12, couleur: P.doux, gras: false });
  }
  function pct(v) { return Math.round(v * 100) + ' %'; }
  function avanceResultat(g) {
    var s = g.s;
    if (!s.res.donne && s.tp > .55) { s.res.donne = true; if (s.res.pts > 0) { g.gagne(s.res.pts); g.son('piece'); g.eclats(300, 650, ['#FFE066', '#FF8A3D'], 10, 150); } }
    if (s.tp > 2.6) nouvelle(g);
  }
  function finirService(g, res) {
    var s = g.s; s.res = res; s.phase = 'resultat'; s.tp = 0;
    g.son(res.et >= 3 ? 'super' : 'bien'); if (res.et >= 2) g.eclats(CX, 260, ['#FFE066', '#FF8A3D', '#55C985', '#fff'], 30, 280);
    s.verdict = { mot: res.et >= 3 ? 'Parfait !' : (res.et >= 2 ? 'Bien !' : 'Servi'), note: res.et >= 3 ? 90 : (res.et >= 2 ? 60 : 30), t0: s.horloge };
  }
  function etoilesDe(q) { return q >= 85 ? 3 : (q >= 60 ? 2 : (q > 0 ? 1 : 0)); }

  /* ---------- Fin de création libre ---------- */
  function finirCreation(g) { var s = g.s; s.phase = 'creation-fin'; s.tp = 0; g.son('super'); g.eclats(CX, 300, ['#55C985', '#FFE066', '#fff'], 26, 260); }
  function sceneCreationFin(g, c) {
    var s = g.s, a = g.ease.back(Math.min(1, s.tp / .45));
    c.save(); c.translate(CX, 300); c.rotate(s.horloge * .3); c.fillStyle = 'rgba(85,201,133,.25)';
    for (var i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(-20, -200); c.lineTo(20, -200); c.closePath(); c.fill(); }
    c.restore();
    produitFini(g, c, CX, 320, .85 + .15 * a);
  }
  function panneauCreationFin(g, c) {
    bouton(g, c, B_SAUVE, 'Sauvegarder', { coul: 'vert', taille: 18 });
    bouton(g, c, B_CMD, 'Commander', { coul: 'orange', taille: 18 });
    bouton(g, c, B_PART, 'Partager sur Cocuisinage', { coul: 'bleu', taille: 18 });
    bouton(g, c, B_NOUV, '↻ Rejouer', { coul: 'blanc', taille: 18 });
    bouton(g, c, B_MODE, 'Changer de mode', { coul: 'blanc', taille: 16 });
    carte(g, c, 12, 684, 366, 64, 20, 'rgba(255,255,255,.92)');
    decoupe(g, c, resumeCreation(g) || NOM_VIDE, CX, 704, 340, 13, 2);
  }
  /* Envoi à l'hôte : mêmes canaux et même enveloppe que le socle. */
  function envoie(g, action) {
    var m = { source: 'feu-game', type: 'creation', action: action, slug: SLUG, creation: composition(g) };
    try { if (window.parent && window.parent !== window) window.parent.postMessage(m, '*'); } catch (e) {}
    try { if (window.FeuGameHost && window.FeuGameHost.postMessage) window.FeuGameHost.postMessage(JSON.stringify(m)); } catch (e) {}
    if (action === 'sauvegarder') {
      try { var l = JSON.parse(localStorage.getItem('feu_creations') || '[]'); if (!Array.isArray(l)) l = []; l.unshift(m.creation); localStorage.setItem('feu_creations', JSON.stringify(l.slice(0, 20))); } catch (e) {}
    }
    return m;
  }
  function creationFinAppui(g, x, y) {
    var s = g.s; if (s.tp < .4) return;
    var act = dans(x, y, B_SAUVE) ? ['sauvegarder', B_SAUVE] : dans(x, y, B_CMD) ? ['commander', B_CMD] : dans(x, y, B_PART) ? ['partager-cocuisinage', B_PART] : null;
    if (act) {
      appuie(g, act[1]); envoie(g, act[0]); s.envoyes.push(act[0]); g.son('caisse'); g.eclats(act[1].x + act[1].w / 2, act[1].y, ['#FFE066', '#fff', '#55C985'], 12, 160);
      var relie = aHote();
      s.toast = { t0: s.horloge, txt: act[0] === 'sauvegarder' ? NOM_OBJET + ' sauvegardé' + ACCORD + ' !' : (act[0] === 'commander' ? (relie ? 'Demande envoyée au restaurant !' : 'Pas d\'application reliée : ' + NOM_OBJET.toLowerCase() + ' gardé' + ACCORD + ' ici') : (relie ? 'Prêt' + ACCORD + ' à partager sur Cocuisinage !' : 'Pas d\'application reliée : ' + NOM_OBJET.toLowerCase() + ' gardé' + ACCORD + ' ici')) };
      if (!relie && act[0] !== 'sauvegarder') envoie(g, 'sauvegarder');
      return;
    }
    if (dans(x, y, B_NOUV)) { appuie(g, B_NOUV); nouvelle(g); g.son('niveau'); return; }
    if (dans(x, y, B_MODE)) { appuie(g, B_MODE); s.mode = null; s.phase = 'mode'; s.tp = 0; g.centre(''); }
  }
  function etatCommun(g) {
    return { mode: null, phase: 'mode', tp: 0, horloge: 0, n: 0, decal: g.irnd(0, 4), chrono: DUREE, affiche: '', ticket: null, client: CLIENTS[0], res: null,
      sel: ING[0].id, onglet: 0, presse: null, presseT: -9, verdict: null, toast: null, envoyes: [], debut: 0, gr: g.s && g.s.gr || null };
  }
  function avanceCommune(g, dt) {
    var s = g.s; s.tp += dt;
    if (chrono(g, dt)) return true;
    if (s.phase === 'commande' && s.tp > (s.n === 1 ? 2.4 : 1.8)) { apresCommande(g); return true; }
    if (s.phase === 'resultat') { avanceResultat(g); return true; }
    return false;
  }


  function vignette(g, c, ing, x, y, k) { icone(c, ing, x, y, k); }
  /* 9 emplacements par part : les portions 1, 2, 3 en occupent chacune trois. */
  var SPOTS = []; (function () { for (var s = 0; s < NS; s++) { var l = [], a0 = -Math.PI / 2 + s * 2 * Math.PI / NS; for (var j = 0; j < 9; j++) { var rr = [50, 74, 96][Math.floor(j / 3)], fa = [.2, .5, .8][(j + Math.floor(j / 3)) % 3]; l.push([Math.cos(a0 + fa * 2 * Math.PI / NS) * rr, Math.sin(a0 + fa * 2 * Math.PI / NS) * rr]); } var o = [0, 4, 8, 1, 5, 6, 2, 3, 7]; SPOTS.push(o.map(function (k) { return l[k]; })); } })();
  function partDe(dx, dy) { var r = Math.sqrt(dx * dx + dy * dy); if (r < RC || r > RS + 8) return -1; var a = Math.atan2(dy, dx) + Math.PI / 2; if (a < 0) a += 2 * Math.PI; return Math.floor(a / (2 * Math.PI / NS)) % NS; }
  function centrePart(k) { var a = -Math.PI / 2 + (k + .5) * 2 * Math.PI / NS; return [Math.cos(a) * 74, Math.sin(a) * 74]; }

  /* ---------- Le bol ----------
     o = { base, parts: [[id…]×5], toppings: [{id,x,y}], sauces: [{id,graine}], h } */
  var TEX = []; for (var ti = 0; ti < 90; ti++) { var ta = ti * 2.39996, td = Math.sqrt((ti + .5) / 90) * (RS - 4); TEX.push([Math.cos(ta) * td, Math.sin(ta) * td, ti]); }
  function baseDessin(c, b, r) {
    rond(c, 0, 0, r, b.f); rond(c, 0, 0, r - 3, b.c);
    for (var i = 0; i < TEX.length; i++) { var x = TEX[i][0] * r / RS, y = TEX[i][1] * r / RS, k = TEX[i][2];
      if (b.t === 'grain') { c.fillStyle = k % 3 ? b.f : mix(b.c, '#FFFFFF', .5); c.beginPath(); c.ellipse(x, y, 3.6 * r / RS, 1.8 * r / RS, k, 0, 6.28); c.fill(); }
      else if (b.t === 'perle') { rond(c, x, y, 2 * r / RS, k % 2 ? b.f : '#FFF6DC'); }
      else if (b.t === 'feuille') { c.fillStyle = k % 2 ? b.f : '#A8E08A'; c.beginPath(); c.ellipse(x, y, 8 * r / RS, 4 * r / RS, k, 0, 6.28); c.fill(); }
      else if (k % 2) { c.strokeStyle = k % 4 ? b.f : '#FFF0B8'; c.lineWidth = 2.4 * r / RS; c.beginPath(); c.arc(x, y, 9 * r / RS, k, k + 2.4); c.stroke(); } }
  }
  function bol(g, c, x, y, k, o) {
    var i, j;
    c.save(); c.translate(x, y); c.scale(k, k);
    rond(c, 4, 10, RB, 'rgba(40,60,50,.22)');
    var gr = c.createRadialGradient(-30, -40, 20, 0, 0, RB); gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(1, '#D8E4EE'); c.fillStyle = gr; c.beginPath(); c.arc(0, 0, RB, 0, 6.28); c.fill();
    c.strokeStyle = '#2F6FB0'; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, RB - 6, 0, 6.28); c.stroke();
    c.strokeStyle = 'rgba(47,111,176,.45)'; c.lineWidth = 2; for (i = 0; i < 24; i++) { var aw = i * .2618; c.beginPath(); c.arc(Math.cos(aw) * (RB - 6), Math.sin(aw) * (RB - 6), 4, 0, 6.28); c.stroke(); }
    rond(c, 0, 0, RS + 4, '#E8EEF4');
    if (o.base) baseDessin(c, BASE_ID[o.base], RS);
    else { c.fillStyle = 'rgba(160,180,200,.25)'; c.beginPath(); c.arc(0, 0, RS, 0, 6.28); c.fill(); }
    // séparations des parts (pointillés discrets)
    if (o.base && o.guides) { c.strokeStyle = 'rgba(58,36,24,.18)'; c.lineWidth = 1.6; c.setLineDash([5, 6]); for (i = 0; i < NS; i++) { var as = -Math.PI / 2 + i * 2 * Math.PI / NS; c.beginPath(); c.moveTo(Math.cos(as) * RC, Math.sin(as) * RC); c.lineTo(Math.cos(as) * RS, Math.sin(as) * RS); c.stroke(); } c.beginPath(); c.arc(0, 0, RC, 0, 6.28); c.stroke(); c.setLineDash([]); }
    var parts = o.parts || [];
    for (i = 0; i < parts.length; i++) for (j = 0; j < parts[i].length; j++) {
      var it = parts[i][j], ing = PAR_ID[it.id], ap = o.h != null ? Math.min(1, (o.h - it.t0) / .22) : 1; if (ap <= 0) continue;
      for (var m = 0; m < 3; m++) { var sp = SPOTS[i][j * 3 + m]; c.save(); c.translate(sp[0], sp[1] - (1 - ap) * 12); c.rotate((i * 7 + j * 3 + m) * .9); var sc = 1.05 * g.ease.back(ap); c.scale(sc, sc); piece(c, ing); c.restore(); }
    }
    var tp = o.toppings || [];
    for (i = 0; i < tp.length; i++) { var t = tp[i], ti = PAR_ID[t.id]; for (m = 0; m < 4; m++) { c.save(); c.translate(t.x + Math.cos(m * 1.7 + i) * 9, t.y + Math.sin(m * 1.7 + i) * 9); c.rotate(m + i); c.scale(.62, .62); piece(c, ti); c.restore(); } }
    var sa = o.sauces || [];
    for (i = 0; i < sa.length; i++) { var si = PAR_ID[sa[i].id], gq = sa[i].graine, av = o.h != null ? Math.min(1, (o.h - sa[i].t0) / .5) : 1;
      c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); var n = Math.max(2, Math.round(16 * av));
      for (j = 0; j < n; j++) { var yy = -84 + j * 11, xx = (j % 2 ? 1 : -1) * (40 + 16 * Math.sin(gq + j)) * Math.sqrt(Math.max(0, 1 - yy * yy / 10000)); if (j) c.quadraticCurveTo((xx + (j % 2 ? -1 : 1) * 30) / 2, yy - 5, xx, yy); else c.moveTo(xx, yy); }
      c.strokeStyle = si.c[1]; c.lineWidth = 4.4; c.stroke(); c.strokeStyle = si.c[0]; c.lineWidth = 2.6; c.stroke(); c.restore(); }
    c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-RB * .5, -RB * .62, 30, 9, -.6, 0, 6.28); c.fill();
    c.restore();
  }
  function exemple(l) { var p = [[], [], [], [], []]; l.forEach(function (v) { p[v[0]].push({ id: v[1], t0: -9 }); }); return p; }
  function vitrine(g, c, x, y, k) { var v = g.s.vit; bol(g, c, x, y, .98 * k, { base: 'riz-blanc', parts: v.parts, toppings: v.toppings, sauces: v.sauces }); }
  function vignetteCrea(g, c, x, y) { var v = g.s.vit2; bol(g, c, x, y, .28, { base: 'quinoa', parts: v.parts, toppings: [], sauces: v.sauces }); }
  function produitFini(g, c, x, y, k) { var b = g.s.bo; bol(g, c, x, y + 4, .8 * k, { base: b.base, parts: b.parts, toppings: b.toppings, sauces: b.sauces }); }

  /* ---------- Décor ---------- */
  function degradesJeu(g, c, d) { d.natte = c.createLinearGradient(0, 180, 0, 460); d.natte.addColorStop(0, '#E8D3A8'); d.natte.addColorStop(1, '#D2B680'); }
  function decorJeu(g, c) {
    var s = g.s, i;
    c.strokeStyle = 'rgba(47,111,176,.12)'; c.lineWidth = 3;
    for (i = 0; i < 8; i++) { c.beginPath(); c.arc(i * 56, 540, 40, Math.PI, 0); c.stroke(); c.beginPath(); c.arc(i * 56 + 28, 520, 40, Math.PI, 0); c.stroke(); }
    if (s.phase !== 'mode' && s.phase !== 'commande') { c.fillStyle = s.gr.natte; g.rrect(c, 34, 176, 322, 286, 30); c.fill(); c.strokeStyle = 'rgba(140,100,50,.25)'; c.lineWidth = 2; for (i = 0; i < 14; i++) { c.beginPath(); c.moveTo(34, 186 + i * 20); c.lineTo(356, 186 + i * 20); c.stroke(); } }
  }

  /* ---------- Commande ---------- */
  function ticket(g) {
    var n = g.s.n, prot = ING.filter(function (x) { return x.cat === 'proteine'; }), cru = ING.filter(function (x) { return x.cat === 'crudite'; }),
      top = ING.filter(function (x) { return x.cat === 'topping'; }), sau = ING.filter(function (x) { return x.cat === 'sauce'; });
    var np = n >= 4 && Math.random() < .5 ? 2 : 1;
    var parts = g.melange(prot.slice()).slice(0, np).concat(g.melange(cru.slice()).slice(0, NS - np)).map(function (x) { return x.id; });
    return { base: g.pick(BASES).id, parts: parts, toppings: g.melange(top.slice()).slice(0, n <= 2 ? 1 : 2).map(function (x) { return x.id; }), sauce: g.pick(sau).id };
  }
  function iconesTicket(t) { return t.parts.concat(t.toppings).concat([t.sauce]); }
  function presentDansPart(b, id) { for (var i = 0; i < NS; i++) for (var j = 0; j < b.parts[i].length; j++) if (b.parts[i][j].id === id) return true; return false; }
  function partPure(p) { if (!p.length) return 0; for (var j = 1; j < p.length; j++) if (p[j].id !== p[0].id) return .4; return 1; }
  function fait(s, id) {
    var b = s.bo, ing = PAR_ID[id];
    if (ing.cat === 'sauce') return b.sauces.some(function (x) { return x.id === id; });
    if (ing.cat === 'topping') return b.toppings.some(function (x) { return x.id === id; });
    for (var i = 0; i < NS; i++) if (b.parts[i].length >= PLEIN && b.parts[i].every(function (x) { return x.id === id; })) return true;
    return false;
  }
  function noter(g) {
    var s = g.s, t = s.ticket, b = s.bo, i;
    var base = b.base === t.base ? 1 : 0, gar = 0, pres = 0;
    for (i = 0; i < t.parts.length; i++) if (presentDansPart(b, t.parts[i])) gar++;
    gar /= t.parts.length;
    for (i = 0; i < NS; i++) pres += Math.min(PLEIN, b.parts[i].length) / PLEIN * partPure(b.parts[i]);
    pres /= NS;
    var top = 0; t.toppings.forEach(function (id) { if (b.toppings.some(function (x) { return x.id === id; })) top++; }); top /= t.toppings.length;
    var bon = b.sauces.some(function (x) { return x.id === t.sauce; }), autre = b.sauces.some(function (x) { return x.id !== t.sauce; });
    var sauce = bon ? (autre ? .7 : 1) : (autre ? .3 : 0);
    var dem = iconesTicket(t), ex = {};
    b.parts.forEach(function (p) { p.forEach(function (x) { if (dem.indexOf(x.id) < 0) ex[x.id] = 1; }); }); b.toppings.forEach(function (x) { if (dem.indexOf(x.id) < 0) ex[x.id] = 1; });
    var q = Math.max(0, Math.round(base * 15 + gar * 35 + pres * 25 + top * 10 + sauce * 15 - Math.min(12, Object.keys(ex).length * 4)));
    if (!s.histoire.length) q = Math.min(q, 15);
    var mult = rapidite(g, 16);
    return { q: q, base: base, gar: gar, pres: pres, top: top, sauce: sauce, mult: mult, pts: q > 0 ? Math.round(q * mult) : 0, et: etoilesDe(q), donne: false };
  }

  /* ---------- Composition envoyée à l'hôte ---------- */
  function nomCreation(g) {
    var b = g.s.bo, best = null, par = {};
    b.parts.forEach(function (p) { p.forEach(function (x) { if (PAR_ID[x.id].cat === 'proteine') { par[x.id] = (par[x.id] || 0) + 1; if (!best || par[x.id] > par[best]) best = x.id; } }); });
    if (!best) return b.base ? 'Le bol ' + BASE_ID[b.base].nom.toLowerCase() : NOM_VIDE;
    return 'Le poké ' + PAR_ID[best].nom.toLowerCase();
  }
  function composition(g) {
    var b = g.s.bo;
    return {
      type: 'poke-bowl', nom: nomCreation(g), base: b.base, base_nom: b.base ? BASE_ID[b.base].nom : null,
      parts: b.parts.map(function (p, i) { var par = {}, l = []; p.forEach(function (x) { if (!par[x.id]) { par[x.id] = 0; l.push(x.id); } par[x.id]++; }); return { part: i + 1, garnitures: l.map(function (id) { return { id: id, nom: PAR_ID[id].nom, portions: par[id] }; }) }; }),
      toppings: b.toppings.map(function (x) { return x.id; }).filter(function (v, i, a) { return a.indexOf(v) === i; }).map(function (id) { return { id: id, nom: PAR_ID[id].nom }; }),
      sauces: b.sauces.map(function (x) { return { id: x.id, nom: PAR_ID[x.id].nom }; }),
      presentation: Math.round(b.parts.reduce(function (a, p) { return a + Math.min(PLEIN, p.length) / PLEIN * partPure(p); }, 0) / NS * 100) / 100,
      cree_le: new Date().toISOString()
    };
  }
  function resumeCreation(g) {
    var cp = composition(g), l = [cp.base_nom || 'Sans base'];
    cp.parts.forEach(function (p) { if (p.garnitures.length) l.push(p.garnitures.map(function (x) { return x.nom; }).join('+')); });
    if (cp.toppings.length) l.push(cp.toppings.map(function (x) { return x.nom; }).join(', '));
    if (cp.sauces.length) l.push('sauce ' + cp.sauces.map(function (x) { return x.nom.toLowerCase(); }).join(' et '));
    return l.join(' · ');
  }

  /* ---------- Déroulé ---------- */
  function nouvelle(g) {
    var s = g.s; s.n++; g.niveau = Math.min(8, s.n);
    s.bo = { base: null, parts: [[], [], [], [], []], toppings: [], sauces: [] }; s.histoire = []; s.res = null; s.debut = s.horloge;
    if (s.mode === 'service') { s.ticket = ticket(g); s.client = CLIENTS[(s.n - 1 + s.decal) % CLIENTS.length]; s.phase = 'commande'; s.tp = 0; }
    else { s.ticket = null; s.phase = 'base'; s.tp = 0; }
  }
  function apresCommande(g) { var s = g.s; s.phase = 'base'; s.tp = 0; s.debut = s.horloge; }
  function suivant(g) { var s = g.s; if (!s.ticket) return; var l = iconesTicket(s.ticket); for (var i = 0; i < l.length; i++) if (!fait(s, l[i])) { choisirIng(g, l[i]); return; } }
  function poser(g, x, y) {
    var s = g.s, b = s.bo, dx = x - CX, dy = y - PY, ing = PAR_ID[s.sel];
    if (dx * dx + dy * dy > (RS + 8) * (RS + 8)) return false;
    if (ing.cat === 'sauce') {
      if (b.sauces.length >= 2) { g.flotte('Deux sauces au plus', CX, PY - 40, '#fff', 18); g.son('mal'); return false; }
      b.sauces.push({ id: s.sel, graine: g.rnd(0, 6), t0: s.horloge }); s.histoire.push('sauce'); g.son('eau'); g.eclats(x, y, ing.c[0], 8, 90);
    } else if (ing.cat === 'topping') {
      if (b.toppings.length >= 12) { g.flotte('Assez de toppings !', CX, PY - 40, '#fff', 18); return false; }
      b.toppings.push({ id: s.sel, x: dx, y: dy }); s.histoire.push('topping'); g.son('pop'); g.eclats(x, y, [ing.c[0], ing.c[1]], 5, 70);
    } else {
      var k = partDe(dx, dy); if (k < 0) { g.flotte('Touche une part du bol', x, y - 20, '#fff', 16); return false; }
      if (b.parts[k].length >= PLEIN) { g.flotte('Cette part est pleine', x, y - 20, '#fff', 16); g.son('mal'); return false; }
      b.parts[k].push({ id: s.sel, t0: s.horloge }); s.histoire.push(k); g.son('pop'); g.vibre(6);
      var cp = centrePart(k); g.eclats(CX + cp[0], PY + cp[1], [ing.c[0], ing.c[1]], 5, 70);
      if (b.parts[k].length === PLEIN && partPure(b.parts[k]) === 1) { g.son('bien'); g.flotte('Part pleine !', CX + cp[0], PY + cp[1] - 20, '#FFE066', 17); }
    }
    s.aidePose = false;
    if (s.ticket && fait(s, s.sel)) suivant(g);
    return true;
  }
  function retirer(g) {
    var s = g.s, b = s.bo, h = s.histoire.pop(); if (h == null) return;
    if (h === 'sauce') b.sauces.pop(); else if (h === 'topping') b.toppings.pop(); else b.parts[h].pop();
  }
  function servir(g) {
    var s = g.s; if (!s.histoire.length) { g.flotte('Garnis le bol !', CX, PY, '#fff', 20); g.son('mal'); return; }
    if (s.mode === 'service') finirService(g, noter(g)); else finirCreation(g);
  }

  /* ---------- Scènes ---------- */
  function sceneBol(g, c) {
    var s = g.s, b = s.bo, i;
    bol(g, c, CX, PY, 1, { base: b.base, parts: b.parts, toppings: b.toppings, sauces: b.sauces, h: s.horloge, guides: s.phase === 'garniture' });
    if (s.phase === 'base') g.texte(c, 'Choisis la base', CX, PY, { taille: 20, couleur: P.brun, contour: 'rgba(255,255,255,.8)', epaisseur: 5 });
    if (s.phase === 'garniture') {
      var ing = PAR_ID[s.sel];
      if (ing.cat !== 'sauce' && ing.cat !== 'topping') for (i = 0; i < NS; i++) {
        var cp = centrePart(i), n = b.parts[i].length;
        c.fillStyle = n >= PLEIN ? 'rgba(63,175,107,.9)' : 'rgba(255,255,255,.85)'; g.rrect(c, CX + cp[0] - 14, PY + cp[1] + 22, 28, 15, 7); c.fill();
        g.texte(c, n + '/3', CX + cp[0], PY + cp[1] + 30, { taille: 10.5, couleur: n >= PLEIN ? '#fff' : P.brun });
      }
      if (s.aidePose && s.tp > .6) { var c0 = centrePart(0); main(g, c, CX + c0[0] + 10, PY + c0[1] + 10, (s.horloge * 1.4) % 1); }
    }
  }
  function bulleCommande(g, c) {
    var s = g.s, t = s.ticket, i;
    g.texte(c, 'Bonjour ! Un bol avec :', 0, -100, { taille: 15, couleur: P.doux, gras: false });
    g.texte(c, 'Base ' + BASE_ID[t.base].nom.toLowerCase(), 0, -74, { taille: 20, couleur: P.brun });
    for (i = 0; i < NS; i++) { var x = -128 + i * 64, ing = PAR_ID[t.parts[i]]; rond(c, x, -26, 24, '#FFF3E4'); icone(c, ing, x, -28, .95); g.texte(c, court(ing), x, 8, { taille: 10.5, couleur: P.doux, gras: false }); }
    var ex = t.toppings.concat([t.sauce]); for (i = 0; i < ex.length; i++) { var xx = (i - (ex.length - 1) / 2) * 96, it = PAR_ID[ex[i]]; icone(c, it, xx - 26, 52, .8); g.texte(c, court(it), xx - 10, 52, { taille: 13, couleur: it.cat === 'sauce' ? P.orangeF : P.brun, align: 'left' }); }
  }
  function carteHaut(g, c) {
    var s = g.s, t = s.ticket, b = s.bo, i;
    carte(g, c, 12, 64, 366, 92, 24);
    if (!t) {
      rond(c, 50, 110, 30, '#E8F7EE'); var v = s.vit2; bol(g, c, 50, 110, .2, { base: 'quinoa', parts: v.parts, sauces: v.sauces });
      g.texte(c, s.phase === 'creation-fin' ? nomCreation(g) : 'Création libre', 92, 92, { taille: 18, couleur: P.brun, align: 'left' });
      g.texte(c, b.base ? BASE_ID[b.base].nom : 'Choisis la base', 92, 116, { taille: 14, couleur: P.doux, align: 'left', gras: false });
      var np = b.parts.filter(function (p) { return p.length; }).length;
      g.texte(c, np + ' part' + (np > 1 ? 's' : '') + ' garnie' + (np > 1 ? 's' : '') + ' · ' + b.toppings.length + ' topping' + (b.toppings.length > 1 ? 's' : '') + ' · ' + b.sauces.length + ' sauce' + (b.sauces.length > 1 ? 's' : ''), 92, 138, { taille: 13, couleur: '#3FAF6B', align: 'left' });
      return;
    }
    rond(c, 40, 110, 26, '#FFF0DE'); client(g, c, 40, 114, 19, s.client, s.phase === 'resultat' ? (s.res.et >= 2 ? 2 : 1) : 1, s.horloge);
    var okB = b.base == null ? '#B0998A' : (b.base === t.base ? P.vertF : P.rouge), nomB = BASE_ID[t.base].nom;
    c.save(); c.font = '800 12px "Baloo 2", system-ui, sans-serif'; var lw = c.measureText(nomB).width + 16; c.restore();
    c.fillStyle = mix(okB, '#FFFFFF', .82); g.rrect(c, 74, 72, lw, 22, 11); c.fill(); g.texte(c, nomB, 82, 83.5, { taille: 12, couleur: okB, align: 'left' });
    var l = iconesTicket(t);
    for (i = 0; i < l.length; i++) {
      var ix = 92 + i * 38, ing = PAR_ID[l[i]], ok = fait(s, l[i]), sel = s.sel === l[i] && s.phase === 'garniture';
      rond(c, ix, 120, sel ? 18 : 16, ok ? '#D9F5E3' : (sel ? '#FFE2B8' : '#FBE6CC'));
      if (sel) { c.strokeStyle = P.orange; c.lineWidth = 2.5; c.beginPath(); c.arc(ix, 120, 18, 0, 6.28); c.stroke(); }
      icone(c, ing, ix, 119, .64);
      if (ok) g.texte(c, '✓', ix + 12, 136, { taille: 12, couleur: P.vertF });
      if (i === NS || i === l.length - 1) { c.fillStyle = 'rgba(58,36,24,.15)'; c.fillRect(ix - 20, 104, 1.5, 32); }
    }
    g.texte(c, 'parts', 92 + 2 * 38, 146, { taille: 10, couleur: P.doux, gras: false });
  }
  function panneau(g, c) {
    var s = g.s, b = s.bo, t = s.ticket, ph = s.phase, i;
    if (ph === 'base') {
      carte(g, c, 12, 544, 366, 204, 26);
      g.texte(c, 'Choisis la base du bol', CX, 556, { taille: 15, couleur: P.doux });
      for (i = 0; i < BASES.length; i++) {
        var bb = B_BASE[i], ba = BASES[i], pr = s.presse === bb && s.horloge - s.presseT < .15;
        c.fillStyle = '#EFE3D6'; g.rrect(c, bb.x, bb.y + 4, bb.w, bb.h, 16); c.fill(); c.fillStyle = '#FFF9F1'; g.rrect(c, bb.x, bb.y + (pr ? 3 : 0), bb.w, bb.h, 16); c.fill();
        c.save(); c.translate(bb.x + bb.w / 2, bb.y + 32 + (pr ? 3 : 0)); rond(c, 0, 0, 24, '#2F6FB0'); rond(c, 0, 0, 21, '#E8EEF4'); c.scale(.18, .18); baseDessin(c, ba, RS); c.restore();
        g.texte(c, ba.nom, bb.x + bb.w / 2, bb.y + 70, { taille: 14, couleur: P.brun });
      }
      if (s.aideBase && t) { var cb = B_BASE[BASES.map(function (x) { return x.id; }).indexOf(t.base)]; main(g, c, cb.x + 74, cb.y + 56, (s.horloge * 1.4) % 1); }
    } else if (ph === 'garniture') {
      bouton(g, c, B_RETIRER, '↶ Retirer', { coul: 'blanc', inactif: !s.histoire.length, taille: 18 });
      bouton(g, c, B_SERVIR, s.mode === 'service' ? 'Servir ▸' : 'Terminer ▸', { coul: s.histoire.length ? 'orange' : 'blanc', inactif: !s.histoire.length });
      paletteDessin(g, c, t ? iconesTicket(t) : []);
    } else if (ph === 'resultat') {
      var r = s.res;
      panneauResultat(g, c, [['Base', pct(r.base)], ['Garnitures', pct(r.gar)], ['Présentation', pct(r.pres)], ['Toppings et sauce', pct((r.top * 10 + r.sauce * 15) / 25)], ['Rapidité', '× ' + r.mult.toFixed(1).replace('.', ',')]]);
    } else if (ph === 'creation-fin') panneauCreationFin(g, c);
  }

  /* ---------- Définition du jeu ---------- */
  FeuGame.define(SLUG, {
    titre: TITRE,
    genre: 'Cuisine',
    accroche: 'Dresse de beaux bols colorés, part par part… ou compose le tien !',
    regles: [
      'Choisis la base, puis touche une part du bol pour y poser la garniture.',
      'Trois portions du même ingrédient : la part est pleine et bien rangée.',
      'Finis par les toppings et la sauce, puis sers.'
    ],
    duree: 0,
    vies: 0,
    paliers: [300, 750, 1500],

    debut: function (g) {
      g.s = etatCommun(g);
      var s = g.s; s.aide = { mode: true }; s.aideBase = true; s.aidePose = true; s.histoire = [];
      s.bo = { base: null, parts: [[], [], [], [], []], toppings: [], sauces: [] };
      var p1 = exemple([[0, 'saumon'], [0, 'saumon'], [0, 'saumon'], [1, 'avocat'], [1, 'avocat'], [1, 'avocat'], [2, 'mangue'], [2, 'mangue'], [2, 'mangue'], [3, 'edamame'], [3, 'edamame'], [3, 'edamame'], [4, 'chou'], [4, 'chou'], [4, 'chou']]);
      s.vit = { parts: p1, toppings: [{ id: 'sesame', x: 0, y: 0 }, { id: 'oignon-frit', x: 20, y: 40 }], sauces: [{ id: 'mayo-epicee', graine: 1 }] };
      s.vit2 = { parts: exemple([[0, 'tofu'], [0, 'tofu'], [0, 'tofu'], [1, 'concombre'], [1, 'concombre'], [1, 'concombre'], [2, 'carotte'], [2, 'carotte'], [2, 'carotte'], [3, 'radis'], [3, 'radis'], [3, 'radis'], [4, 'algue'], [4, 'algue'], [4, 'algue']]), sauces: [{ id: 'soja', graine: 3 }] };
      g.centre('');
      if (g.etat === 'jeu') { if (MODE_URL) choisirMode(g, MODE_URL); } else s.tp = 2;
    },

    avance: function (g, dt) { avanceCommune(g, dt); },

    dessine: function (g, c, dt) {
      var s = g.s; if (!s) return;
      s.horloge += dt || 0;
      if (!s.gr) degrades(g, c);
      fond(g, c);
      var ph = s.phase;
      if (ph === 'mode') { sceneMode(g, c); return; }
      if (ph === 'commande') sceneCommande(g, c);
      else if (ph === 'resultat') sceneResultat(g, c);
      else if (ph === 'creation-fin') sceneCreationFin(g, c);
      else sceneBol(g, c);
      if (ph !== 'commande') { panneau(g, c); carteHaut(g, c); }
      bandeauVerdict(g, c); toast(g, c);
    },

    appui: function (g, x, y) {
      var s = g.s, ph = s.phase, i;
      if (ph === 'mode') { modeAppui(g, x, y); return; }
      if (ph === 'commande') { if (s.tp > .6) apresCommande(g); return; }
      if (ph === 'base') {
        for (i = 0; i < BASES.length; i++) if (dans(x, y, B_BASE[i])) {
          appuie(g, B_BASE[i]); s.bo.base = BASES[i].id; s.aideBase = false; s.phase = 'garniture'; s.tp = 0; g.son('eau'); g.eclats(CX, PY, [BASES[i].c, BASES[i].f], 14, 140);
          if (s.ticket) choisirIng(g, s.ticket.parts[0]); else choisirIng(g, 'saumon'); return;
        }
        return;
      }
      if (ph === 'garniture') {
        if (s.ticket && y >= 100 && y <= 142) { var l = iconesTicket(s.ticket); for (i = 0; i < l.length; i++) if (Math.abs(x - (92 + i * 38)) < 19) { choisirIng(g, l[i]); g.son('tap'); return; } }
        if (paletteAppui(g, x, y)) return;
        if (dans(x, y, B_RETIRER)) { if (s.histoire.length) { appuie(g, B_RETIRER); retirer(g); } return; }
        if (dans(x, y, B_SERVIR)) { appuie(g, B_SERVIR); servir(g); return; }
        if (y > 160 && y < 466) poser(g, x, y);
        return;
      }
      if (ph === 'creation-fin') creationFinAppui(g, x, y);
    }
  });
})();
