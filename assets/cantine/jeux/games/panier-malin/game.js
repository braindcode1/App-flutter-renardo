/*
 * Le Panier Malin — FoodEatUp Game
 * Deux façons de jouer, choisies après « Jouer » (ou par ?mode=service / ?mode=creation dans l'adresse) :
 *  - Le service (1 min 30) : au marché, un client donne sa recette. On remplit le panier avec les bons
 *    ingrédients, en bonne quantité, sans rien prendre de trop. Certaines recettes demandent « un fruit
 *    (ou un légume) de saison au choix » : il faut alors prendre un produit de la saison du jour.
 *    Note sur 100 : ingrédients justes 55, choix de saison 20, rien de trop 25 (sans choix de saison :
 *    ingrédients 75), multipliée par la rapidité (×0,6 à ×1,2). Jamais d'échec : un panier imparfait
 *    rapporte seulement moins.
 *  - Création libre (sans chrono, sans points) : on remplit son propre panier parmi 40 produits ; la liste
 *    de courses est envoyée à l'hôte (sauvegarder, commander, partager) par message :
 *    window.parent.postMessage et window.FeuGameHost.postMessage ({source:'feu-game', type:'creation',
 *    action, slug, creation}). « Sauvegarder » la garde aussi dans localStorage (clé feu_creations, 20 dernières).
 */
(function () {
  'use strict';

  var SLUG = 'panier-malin', CX = 195, DUREE = 90, MAX_PANIER = 24;
  var P = { creme: '#FFF8EE', brun: '#3A2418', bois: '#E9B77C', boisF: '#C68A4F', orange: '#FF8A3D', orangeF: '#D9631C', jaune: '#FFC94A',
    vert: '#3FAF6B', vertF: '#2A8650', rouge: '#E2462F', bleu: '#3D7BF0', encre: '#5A3A28', doux: '#8A6A55', osier: '#C98A44', osierF: '#9A6230' };
  var CATS = [{ id: 'legume', nom: 'Légumes' }, { id: 'fruit', nom: 'Fruits' }, { id: 'herbe', nom: 'Herbes' }, { id: 'cremerie', nom: 'Crèmerie' }, { id: 'epicerie', nom: 'Épicerie' }];
  var SAISONS = { P: { nom: 'Printemps', coul: '#F27AB0' }, E: { nom: 'Été', coul: '#F5B921' }, A: { nom: 'Automne', coul: '#E0702A' }, H: { nom: 'Hiver', coul: '#4D9DF0' } };
  var ORDRE_S = ['P', 'E', 'A', 'H'];

  /* ---------- Les 40 produits du marché : forme dessinée, couleurs, saisons ('' = toute l'année) ---------- */
  function I(id, nom, cat, f, c, saisons, court) { return { id: id, nom: nom, cat: cat, f: f, c: c, s: saisons, court: court || nom }; }
  var ING = [
    I('tomate', 'Tomate', 'legume', 'tomate', ['#E5412C', '#FF7A63'], 'E'),
    I('courgette', 'Courgette', 'legume', 'long', ['#3E8E3A', '#7CC46A'], 'E'),
    I('aubergine', 'Aubergine', 'legume', 'aubergine', ['#5B2A6E', '#8E5AA6'], 'E'),
    I('poivron', 'Poivron', 'legume', 'poivron', ['#E0322B', '#FF8A80'], 'E'),
    I('carotte', 'Carotte', 'legume', 'carotte', ['#FF8A1E', '#FFB35A'], ''),
    I('poireau', 'Poireau', 'legume', 'poireau', ['#F2F0DA', '#5FA048'], 'AH'),
    I('potiron', 'Potiron', 'legume', 'potiron', ['#F07A1E', '#FFA54A'], 'AH'),
    I('pomme-de-terre', 'Pomme de terre', 'legume', 'patate', ['#D6A866', '#B98944'], '', 'P. de terre'),
    I('asperge', 'Asperge', 'legume', 'asperge', ['#7FAE45', '#B8D67A'], 'P'),
    I('petits-pois', 'Petits pois', 'legume', 'cosse', ['#58A83C', '#8FD06A'], 'P'),
    I('fraise', 'Fraise', 'fruit', 'fraise', ['#E8323C', '#FF7A80'], 'P'),
    I('cerise', 'Cerise', 'fruit', 'cerise', ['#B8142A', '#E8475A'], 'E'),
    I('peche', 'Pêche', 'fruit', 'peche', ['#FFAA5A', '#F0604A'], 'E'),
    I('melon', 'Melon', 'fruit', 'melon', ['#C9C86A', '#9DA046'], 'E'),
    I('pomme', 'Pomme', 'fruit', 'pomme', ['#D8323A', '#8FC24A'], 'AH'),
    I('poire', 'Poire', 'fruit', 'poire', ['#C9CF4A', '#E4E58A'], 'AH'),
    I('raisin', 'Raisin', 'fruit', 'raisin', ['#7E3FA8', '#B07ED4'], 'A'),
    I('orange', 'Orange', 'fruit', 'agrume', ['#FF9A1E', '#FFC060'], 'H'),
    I('clementine', 'Clémentine', 'fruit', 'agrume', ['#FF8418', '#FFB050'], 'H'),
    I('rhubarbe', 'Rhubarbe', 'fruit', 'rhubarbe', ['#D9384A', '#8FBF4A'], 'P'),
    I('basilic', 'Basilic', 'herbe', 'bouquet', ['#2F9A47', '#7AD08A'], 'E'),
    I('persil', 'Persil', 'herbe', 'persil', ['#2E8B3E', '#6CC66F'], ''),
    I('ciboulette', 'Ciboulette', 'herbe', 'brins', ['#3F9E4A', '#86D58A'], 'PE'),
    I('thym', 'Thym', 'herbe', 'thym', ['#5F8A4E', '#9BBE84'], ''),
    I('ail', 'Ail', 'herbe', 'ail', ['#FBF5E4', '#D9CBA8'], ''),
    I('oignon', 'Oignon', 'herbe', 'oignon', ['#C88A3A', '#E9B66A'], ''),
    I('oeufs', 'Œufs', 'cremerie', 'oeufs', ['#F7E3C4', '#C9A57A'], ''),
    I('lait', 'Lait', 'cremerie', 'bouteille', ['#FFFFFF', '#3D7BF0'], ''),
    I('beurre', 'Beurre', 'cremerie', 'beurre', ['#FFE48A', '#FFFFFF'], ''),
    I('creme', 'Crème', 'cremerie', 'pot', ['#FFFFFF', '#F2A33A'], ''),
    I('fromage', 'Fromage', 'cremerie', 'fromage', ['#FFD86B', '#EDB83F'], ''),
    I('yaourt', 'Yaourt', 'cremerie', 'pot', ['#FFFFFF', '#E8375E'], ''),
    I('farine', 'Farine', 'epicerie', 'sac', ['#F6F0E2', '#D9A050'], ''),
    I('sucre', 'Sucre', 'epicerie', 'boite', ['#FFFFFF', '#4D9DF0'], ''),
    I('riz', 'Riz', 'epicerie', 'sac', ['#F2EFE6', '#3FAF6B'], ''),
    I('pates', 'Pâtes', 'epicerie', 'boite', ['#FFD86A', '#E2462F'], ''),
    I('huile', 'Huile d\'olive', 'epicerie', 'bouteille', ['#E5C52A', '#3E8E3A'], '', 'Huile'),
    I('sel', 'Sel', 'epicerie', 'salière', ['#FFFFFF', '#9AA3AE'], ''),
    I('lentilles', 'Lentilles', 'epicerie', 'bocal', ['#B76A3A', '#E2C9A0'], ''),
    I('chocolat', 'Chocolat', 'epicerie', 'tablette', ['#5A2E1A', '#D9432C'], '')
  ];
  var PAR_ID = {}; ING.forEach(function (x) { PAR_ID[x.id] = x; });
  var PAR_CAT = {}; CATS.forEach(function (k) { PAR_CAT[k.id] = ING.filter(function (x) { return x.cat === k.id; }); });
  function deSaison(ing, sai) { return !ing.s || ing.s.indexOf(sai) >= 0; }

  /* ---------- Les recettes (chacune avec sa saison) ; un 'choix' = « N fruits/légumes de saison au choix » ---------- */
  function Rc(nom, s, items, choix) { return { nom: nom, s: s, items: items.map(function (x) { return { id: x[0], q: x[1] }; }), choix: choix ? { cat: choix[0], q: choix[1] } : null }; }
  var RECETTES = [
    Rc('Ratatouille', 'E', [['tomate', 3], ['courgette', 2], ['aubergine', 1], ['poivron', 1], ['oignon', 1]]),
    Rc('Salade de tomates', 'E', [['tomate', 3], ['basilic', 1], ['huile', 1], ['fromage', 1]]),
    Rc('Clafoutis', 'E', [['cerise', 3], ['oeufs', 2], ['farine', 1], ['lait', 1], ['sucre', 1]]),
    Rc('Salade d\'été', 'E', [['huile', 1], ['ciboulette', 1]], ['legume', 3]),
    Rc('Soupe de potiron', 'A', [['potiron', 1], ['pomme-de-terre', 2], ['oignon', 1], ['creme', 1]]),
    Rc('Tarte aux pommes', 'A', [['pomme', 3], ['farine', 1], ['beurre', 1], ['sucre', 1]]),
    Rc('Compote d\'automne', 'A', [['sucre', 1]], ['fruit', 3]),
    Rc('Gratin dauphinois', 'H', [['pomme-de-terre', 3], ['creme', 1], ['lait', 1], ['ail', 1]]),
    Rc('Fondue de poireaux', 'H', [['poireau', 3], ['beurre', 1], ['creme', 1], ['sel', 1]]),
    Rc('Salade d\'agrumes', 'H', [['orange', 2], ['clementine', 2], ['sucre', 1]]),
    Rc('Risotto aux asperges', 'P', [['asperge', 2], ['riz', 1], ['oignon', 1], ['fromage', 1], ['beurre', 1]]),
    Rc('Tarte aux fraises', 'P', [['fraise', 3], ['farine', 1], ['beurre', 1], ['sucre', 1], ['oeufs', 1]]),
    Rc('Omelette printanière', 'P', [['oeufs', 3], ['petits-pois', 2], ['ciboulette', 1]]),
    Rc('Crêpes aux fruits', '', [['farine', 1], ['oeufs', 2], ['lait', 1], ['sucre', 1]], ['fruit', 2]),
    Rc('Soupe de saison', '', [['oignon', 1], ['creme', 1], ['persil', 1]], ['legume', 3]),
    Rc('Pâtes du marché', '', [['pates', 1], ['huile', 1], ['ail', 1]], ['legume', 2])
  ];
  RECETTES.forEach(function (r) { r.items = r.items.filter(function (x) { return x.q > 0; }); });
  var CLIENTS = [
    { peau: '#F6C9A0', cheveux: '#5A3522', style: 'chapeau', habit: '#4FA3E8' },
    { peau: '#C98E62', cheveux: '#2B1B14', style: 'nattes', habit: '#F27A8A' },
    { peau: '#F2D3B3', cheveux: '#E59A3B', style: 'casquette', habit: '#3FAF6B' },
    { peau: '#8C5A3C', cheveux: '#1E1410', style: 'boucles', habit: '#9B7BE0' },
    { peau: '#E8B48A', cheveux: '#B8B2AA', style: 'chignon', habit: '#FF8A3D' }
  ];

  /* ---------- Rectangles touchables (≥ 54 px) ---------- */
  function R(x, y, w, h, v) { return { x: x, y: y, w: w, h: h, v: v }; }
  var B_RETIRER = R(18, 470, 150, 56), B_VALIDER = R(180, 470, 192, 56);
  var B_SERVICE = R(25, 440, 340, 112), B_CREA = R(25, 566, 340, 112);
  var B_SAUVE = R(24, 480, 166, 56), B_CMD = R(200, 480, 166, 56), B_PART = R(24, 546, 342, 56), B_NOUV = R(24, 612, 166, 56), B_MODE = R(200, 612, 166, 56);
  var B_SAISON = R(16, 70, 96, 40);
  var PAN = { x: CX, y: 340, rx: 150, ry: 70 };                       // le panier (ouverture)
  function onglet(i) { return R(16 + i * 72, 548, 70, 42); }
  function cellule(i) { return R(16 + (i % 5) * 72, 596 + Math.floor(i / 5) * 76, 70, 72); }
  function dans(x, y, b) { return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h; }

  /* ---------- Petits outils ---------- */
  var cacheHex = {};
  function rvb(h) { if (!cacheHex[h]) { var n = parseInt(h.slice(1), 16); cacheHex[h] = [n >> 16, (n >> 8) & 255, n & 255]; } return cacheHex[h]; }
  function mix(a, b, t) { var x = rvb(a), y = rvb(b); t = t < 0 ? 0 : (t > 1 ? 1 : t); return 'rgb(' + Math.round(x[0] + (y[0] - x[0]) * t) + ',' + Math.round(x[1] + (y[1] - x[1]) * t) + ',' + Math.round(x[2] + (y[2] - x[2]) * t) + ')'; }
  function etoile(c, x, y, r, rot) { c.beginPath(); for (var i = 0; i < 10; i++) { var a = (rot || 0) - Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .48 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); }
  function rond(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); }
  function ell(c, x, y, rx, ry, rot, col) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 6.2832); c.fill(); }
  function rr(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function trait(c, x1, y1, x2, y2, w, col) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
  function feuille(c, x, y, L, rot, col) { c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = col; c.beginPath(); c.moveTo(0, -L); c.quadraticCurveTo(L * .6, 0, 0, L); c.quadraticCurveTo(-L * .6, 0, 0, -L); c.fill(); c.restore(); }
  function reflet(c, x, y, r) { ell(c, x, y, r, r * .6, -.6, 'rgba(255,255,255,.5)'); }
  function aHote() { try { return (window.parent && window.parent !== window) || !!(window.FeuGameHost && window.FeuGameHost.postMessage); } catch (e) { return false; } }
  var MODE_URL = (function () { try { var m = new URLSearchParams(location.search).get('mode'); return m === 'creation' || m === 'service' ? m : ''; } catch (e) { return ''; } })();
  function saisonDuJour() { var m = new Date().getMonth(); return m >= 2 && m <= 4 ? 'P' : (m >= 5 && m <= 7 ? 'E' : (m >= 8 && m <= 10 ? 'A' : 'H')); }

  /* ---------- Dessin d'un produit (centré, ≈ 52 px à l'échelle 1) ---------- */
  function produit(c, g, ing) {
    var a = ing.c[0], b = ing.c[1], i;
    switch (ing.f) {
      case 'tomate': rond(c, 0, 2, 16, a); ell(c, -6, 2, 5, 12, 0, 'rgba(0,0,0,.06)'); reflet(c, -6, -4, 5); for (i = 0; i < 5; i++) feuille(c, Math.cos(i * 1.26) * 5, -13 + Math.sin(i * 1.26) * 3, 5, i * 1.26 + 1.57, '#3E9E3A'); break;
      case 'long': c.save(); c.rotate(-.5); ell(c, 0, 0, 24, 8, 0, a); ell(c, -4, -3, 16, 2.5, 0, b); rr(c, 20, -3, 8, 6, 2); c.fillStyle = '#6B8A3A'; c.fill(); c.restore(); break;
      case 'aubergine': c.save(); c.rotate(-.6); ell(c, 2, 0, 22, 12, 0, a); ell(c, -2, -5, 12, 3, 0, b); c.fillStyle = '#3E8E3A'; c.beginPath(); c.moveTo(-20, -8); c.lineTo(-12, 0); c.lineTo(-20, 8); c.lineTo(-24, 0); c.fill(); trait(c, -24, 0, -30, 0, 3, '#3E8E3A'); c.restore(); break;
      case 'poivron': rond(c, -7, 4, 11, a); rond(c, 7, 4, 11, a); rond(c, 0, -2, 12, a); reflet(c, -6, -2, 4); rr(c, -3, -18, 6, 9, 2); c.fillStyle = '#3E8E3A'; c.fill(); break;
      case 'carotte': c.fillStyle = a; c.beginPath(); c.moveTo(-8, -10); c.lineTo(8, -10); c.lineTo(0, 22); c.closePath(); c.fill(); for (i = 0; i < 3; i++) trait(c, -5 + i, -3 + i * 7, 3 - i, -2 + i * 7, 1.3, '#D9631C'); feuille(c, -4, -18, 8, -.4, '#3E9E3A'); feuille(c, 3, -19, 9, .3, '#4FAF46'); break;
      case 'poireau': c.save(); c.rotate(-.5); rr(c, -24, -6, 30, 12, 6); c.fillStyle = a; c.fill(); c.fillStyle = b; c.beginPath(); c.moveTo(4, -6); c.lineTo(26, -12); c.lineTo(28, -2); c.lineTo(26, 8); c.lineTo(4, 6); c.fill(); trait(c, -26, -2, -30, 0, 2, '#D9CBA8'); trait(c, -26, 2, -30, 4, 2, '#D9CBA8'); c.restore(); break;
      case 'potiron': for (i = -2; i <= 2; i++) ell(c, i * 7, 3, 9, 14, 0, i % 2 ? b : a); rr(c, -3, -15, 6, 8, 2); c.fillStyle = '#6B5A2A'; c.fill(); reflet(c, -8, -3, 3); break;
      case 'patate': ell(c, 0, 2, 18, 13, .2, a); rond(c, -6, 0, 1.5, b); rond(c, 5, 5, 1.5, b); rond(c, 8, -4, 1.2, b); reflet(c, -6, -5, 4); break;
      case 'asperge': for (i = -1; i <= 1; i++) { trait(c, i * 7, 20, i * 7 + i, -12, 6, i ? a : b); ell(c, i * 7 + i, -14, 4, 7, 0, '#6E9A38'); } rr(c, -12, 4, 24, 6, 3); c.fillStyle = '#E2462F'; c.fill(); break;
      case 'cosse': c.save(); c.rotate(-.4); ell(c, 0, 0, 24, 9, 0, a); for (i = -2; i <= 2; i++) rond(c, i * 8, -1, 4.6, b); trait(c, -22, 4, 22, 4, 2, '#3E7E2A'); c.restore(); break;
      case 'fraise': c.fillStyle = a; c.beginPath(); c.moveTo(0, 20); c.bezierCurveTo(-18, 6, -16, -12, 0, -10); c.bezierCurveTo(16, -12, 18, 6, 0, 20); c.fill(); c.fillStyle = '#FFE36A'; for (i = 0; i < 7; i++) rond(c, Math.cos(i * 2.4) * 7, 4 + Math.sin(i * 2.4) * 7, 1.1, '#FFE36A'); for (i = 0; i < 5; i++) feuille(c, Math.cos(i * 1.26) * 4, -12 + Math.sin(i * 1.26) * 2, 5, i * 1.26 + 1.57, '#3E9E3A'); break;
      case 'cerise': c.strokeStyle = '#5A7A2A'; c.lineWidth = 2; c.beginPath(); c.moveTo(-8, 6); c.quadraticCurveTo(-2, -14, 4, -20); c.moveTo(9, 8); c.quadraticCurveTo(6, -10, 4, -20); c.stroke(); feuille(c, 10, -18, 6, 1.2, '#3E9E3A'); rond(c, -8, 10, 9, a); rond(c, 9, 12, 9, a); reflet(c, -11, 7, 3); reflet(c, 6, 9, 3); break;
      case 'peche': rond(c, 0, 2, 16, a); ell(c, 5, 4, 10, 12, 0, mix(b, a, .4)); c.strokeStyle = 'rgba(160,60,30,.4)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, -13); c.quadraticCurveTo(-4, 2, 0, 17); c.stroke(); feuille(c, 5, -15, 6, .9, '#3E9E3A'); reflet(c, -7, -4, 4); break;
      case 'melon': ell(c, 0, 2, 22, 16, 0, a); c.strokeStyle = b; c.lineWidth = 1.4; for (i = -2; i <= 2; i++) { c.beginPath(); c.ellipse(0, 2, Math.abs(i) * 7 + 2, 16, 0, -1.57, 1.57, i < 0); c.stroke(); } reflet(c, -8, -6, 5); break;
      case 'pomme': c.fillStyle = a; c.beginPath(); c.moveTo(0, -10); c.bezierCurveTo(14, -18, 22, 4, 8, 16); c.quadraticCurveTo(0, 20, -8, 16); c.bezierCurveTo(-22, 4, -14, -18, 0, -10); c.fill(); trait(c, 0, -10, 2, -18, 2, '#6B4A2A'); feuille(c, 6, -16, 6, 1.1, b); reflet(c, -7, -4, 4); break;
      case 'poire': c.fillStyle = a; c.beginPath(); c.moveTo(0, -16); c.bezierCurveTo(8, -16, 6, -4, 13, 6); c.bezierCurveTo(18, 20, -18, 20, -13, 6); c.bezierCurveTo(-6, -4, -8, -16, 0, -16); c.fill(); trait(c, 0, -16, 2, -22, 2, '#6B4A2A'); ell(c, -5, 6, 4, 7, 0, b); break;
      case 'raisin': for (i = 0; i < 10; i++) { var rx = [-8, 0, 8, -12, -4, 4, 12, -6, 2, 0][i], ry = [-8, -9, -8, 0, 0, 0, 0, 8, 8, 15][i]; rond(c, rx, ry, 5.6, a); rond(c, rx - 1.6, ry - 1.6, 1.8, b); } trait(c, 0, -12, 2, -20, 2, '#6B4A2A'); feuille(c, -6, -16, 6, -1.2, '#4FAF46'); break;
      case 'agrume': var r = ing.id === 'clementine' ? 13 : 16; rond(c, 0, 2, r, a); c.fillStyle = 'rgba(200,90,0,.25)'; for (i = 0; i < 9; i++) rond(c, Math.cos(i * 2.1) * r * .55, 2 + Math.sin(i * 2.1) * r * .55, 1, 'rgba(200,90,0,.3)'); reflet(c, -5, -4, r * .3); if (ing.id === 'clementine') { feuille(c, 6, -12, 7, 1.1, '#3E9E3A'); feuille(c, -2, -13, 6, -.6, '#4FAF46'); } else rond(c, 0, -13, 2, '#7A8A2A'); break;
      case 'rhubarbe': for (i = -1; i <= 1; i++) { trait(c, i * 6, 22, i * 6 + i * 3, -8, 5, a); } feuille(c, -6, -16, 10, -.6, b); feuille(c, 6, -15, 10, .6, b); break;
      case 'bouquet': trait(c, 0, 20, 0, 4, 2, '#3E7E2A'); for (i = 0; i < 6; i++) feuille(c, Math.cos(i * 1.05) * 8, -4 + Math.sin(i * 1.05) * 8, 8, i * 1.05 + 1.57, i % 2 ? a : b); rr(c, -4, 6, 8, 5, 2); c.fillStyle = '#E2462F'; c.fill(); break;
      case 'persil': trait(c, -3, 20, 0, 0, 1.6, b); trait(c, 4, 20, 2, 2, 1.6, b); [[0, -8, 7], [-8, -2, 6], [8, -2, 6], [-5, -14, 5], [5, -14, 5]].forEach(function (p) { rond(c, p[0], p[1], p[2], a); rond(c, p[0] - 1.5, p[1] - 1.5, p[2] * .4, b); }); break;
      case 'brins': for (i = -3; i <= 3; i++) trait(c, i * 2, 20, i * 4, -18 + Math.abs(i) * 2, 2.4, i % 2 ? a : b); rr(c, -7, 8, 14, 5, 2); c.fillStyle = '#E2462F'; c.fill(); break;
      case 'thym': for (var k = -1; k <= 1; k++) { trait(c, k * 6, 20, k * 8, -18, 1.6, '#6B5A3A'); for (i = 0; i < 6; i++) { var ty = -14 + i * 5; ell(c, k * 8 - 3 - k * i * .3, ty, 3, 1.8, -.5, i % 2 ? b : a); ell(c, k * 8 + 3 - k * i * .3, ty + 1, 3, 1.8, .5, i % 2 ? a : b); } } break;
      case 'ail': c.fillStyle = a; c.beginPath(); c.moveTo(0, -18); c.bezierCurveTo(4, -10, 20, -4, 14, 10); c.quadraticCurveTo(0, 20, -14, 10); c.bezierCurveTo(-20, -4, -4, -10, 0, -18); c.fill(); c.strokeStyle = b; c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, -12); c.quadraticCurveTo(-8, 2, -6, 14); c.moveTo(0, -12); c.quadraticCurveTo(8, 2, 6, 14); c.stroke(); break;
      case 'oignon': c.fillStyle = a; c.beginPath(); c.moveTo(0, -18); c.bezierCurveTo(6, -8, 18, -6, 16, 6); c.quadraticCurveTo(12, 18, 0, 18); c.quadraticCurveTo(-12, 18, -16, 6); c.bezierCurveTo(-18, -6, -6, -8, 0, -18); c.fill(); c.strokeStyle = b; c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, -14); c.quadraticCurveTo(-10, 0, -4, 17); c.moveTo(0, -14); c.quadraticCurveTo(10, 0, 4, 17); c.stroke(); reflet(c, -7, 0, 3); break;
      case 'oeufs': rr(c, -22, 2, 44, 16, 5); c.fillStyle = '#C9A57A'; c.fill(); for (i = 0; i < 3; i++) { ell(c, -13 + i * 13, -2, 7, 9, 0, a); reflet(c, -15 + i * 13, -6, 2); } rr(c, -22, 6, 44, 12, 4); c.fillStyle = '#D9B68A'; c.fill(); break;
      case 'bouteille': rr(c, -10, -10, 20, 32, 6); c.fillStyle = a; c.fill(); rr(c, -5, -22, 10, 14, 3); c.fill(); rr(c, -6, -24, 12, 5, 2); c.fillStyle = b; c.fill(); rr(c, -10, 2, 20, 11, 2); c.fill(); c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(-7, -6, 3, 24); break;
      case 'beurre': rr(c, -18, -6, 36, 18, 3); c.fillStyle = b; c.fill(); rr(c, -16, -10, 32, 14, 3); c.fillStyle = a; c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(-13, -8, 26, 3); trait(c, -18, 6, 18, 6, 2, '#4D9DF0'); break;
      case 'pot': c.fillStyle = a; c.beginPath(); c.moveTo(-14, -8); c.lineTo(14, -8); c.lineTo(11, 18); c.lineTo(-11, 18); c.closePath(); c.fill(); ell(c, 0, -8, 15, 4, 0, '#E9E2D6'); rr(c, -12, 0, 24, 8, 2); c.fillStyle = b; c.fill(); if (ing.id === 'yaourt') rond(c, 0, 4, 3, '#fff'); break;
      case 'fromage': c.fillStyle = b; c.beginPath(); c.moveTo(-18, 12); c.lineTo(18, 12); c.lineTo(14, -8); c.closePath(); c.fill(); c.fillStyle = a; c.beginPath(); c.moveTo(-18, 9); c.lineTo(18, 9); c.lineTo(14, -10); c.closePath(); c.fill(); rond(c, 4, 2, 3, b); rond(c, 10, -3, 2, b); rond(c, -6, 6, 2, b); break;
      case 'sac': c.fillStyle = a; c.beginPath(); c.moveTo(-14, -14); c.lineTo(14, -14); c.lineTo(16, 20); c.lineTo(-16, 20); c.closePath(); c.fill(); trait(c, -14, -14, 14, -14, 3, '#D9CFC0'); rr(c, -10, 0, 20, 12, 3); c.fillStyle = b; c.fill(); if (ing.id === 'farine') { rond(c, 0, 6, 3, '#fff'); } else { for (i = 0; i < 4; i++) ell(c, -5 + i * 3.4, 6, 1.4, 2.4, .4, '#fff'); } break;
      case 'boite': rr(c, -16, -12, 32, 30, 4); c.fillStyle = a; c.fill(); rr(c, -16, -12, 32, 9, 3); c.fillStyle = b; c.fill(); if (ing.id === 'sucre') { rr(c, -9, 2, 7, 7, 1); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = '#CCD7E2'; c.lineWidth = 1; c.stroke(); rr(c, 2, 2, 7, 7, 1); c.fill(); c.stroke(); } else { trait(c, -10, 6, 10, 2, 3, '#E9C255'); trait(c, -10, 11, 10, 7, 3, '#E9C255'); } break;
      case 'salière': rr(c, -10, -6, 20, 26, 6); c.fillStyle = a; c.fill(); c.strokeStyle = '#D9D9D9'; c.lineWidth = 1; c.stroke(); c.fillStyle = b; c.beginPath(); c.ellipse(0, -6, 10, 10, 0, Math.PI, 0); c.fill(); rond(c, -3, -10, 1.2, '#fff'); rond(c, 3, -10, 1.2, '#fff'); rond(c, 0, -13, 1.2, '#fff'); break;
      case 'bocal': rr(c, -14, -10, 28, 30, 6); c.fillStyle = 'rgba(220,235,245,.9)'; c.fill(); rr(c, -12, -2, 24, 20, 4); c.fillStyle = a; c.fill(); for (i = 0; i < 6; i++) rond(c, -7 + (i % 3) * 7, 4 + Math.floor(i / 3) * 7, 2, b); rr(c, -15, -16, 30, 8, 3); c.fillStyle = '#E2462F'; c.fill(); break;
      case 'tablette': c.save(); c.rotate(-.25); rr(c, -16, -12, 32, 26, 3); c.fillStyle = a; c.fill(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1.2; for (i = 1; i < 3; i++) { c.beginPath(); c.moveTo(-16 + i * 10.6, -12); c.lineTo(-16 + i * 10.6, 14); c.stroke(); } c.beginPath(); c.moveTo(-16, 1); c.lineTo(16, 1); c.stroke(); rr(c, -16, 2, 32, 12, 2); c.fillStyle = b; c.fill(); c.restore(); break;
    }
  }
  function icone(c, g, ing, x, y, k, rot) { c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(k, k); produit(c, g, ing); c.restore(); }
  /* Petit symbole de saison : fleur (printemps), soleil (été), feuille (automne), flocon (hiver). */
  function symbole(c, s, x, y, r, eteint) {
    var col = eteint ? '#D8CDC2' : SAISONS[s].coul, i;
    c.save(); c.translate(x, y);
    if (s === 'P') { for (i = 0; i < 5; i++) rond(c, Math.cos(i * 1.257) * r * .55, Math.sin(i * 1.257) * r * .55, r * .45, col); rond(c, 0, 0, r * .35, eteint ? '#EFE7DE' : '#FFE36A'); }
    else if (s === 'E') { c.strokeStyle = col; c.lineWidth = r * .22; for (i = 0; i < 8; i++) { var a = i * .785; c.beginPath(); c.moveTo(Math.cos(a) * r * .65, Math.sin(a) * r * .65); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); c.stroke(); } rond(c, 0, 0, r * .5, col); }
    else if (s === 'A') { feuille(c, 0, 0, r, .7, col); trait(c, -r * .5, r * .6, r * .4, -r * .4, r * .12, eteint ? '#EFE7DE' : '#9A4A10'); }
    else { c.strokeStyle = col; c.lineWidth = r * .22; c.lineCap = 'round'; for (i = 0; i < 3; i++) { var b = i * 1.047; c.beginPath(); c.moveTo(Math.cos(b) * r, Math.sin(b) * r); c.lineTo(-Math.cos(b) * r, -Math.sin(b) * r); c.stroke(); } }
    c.restore();
  }

  /* ---------- Personnages ---------- */
  function client(g, c, x, y, r, cl, humeur, t) {
    c.save(); c.translate(x, y + Math.sin(t * 2.3) * r * .03);
    if (humeur >= 2) c.rotate(Math.sin(t * 8) * .05);
    if (cl.style === 'nattes') { rond(c, -r * .95, r * .2, r * .3, cl.cheveux); rond(c, r * .95, r * .2, r * .3, cl.cheveux); }
    if (cl.style === 'boucles') for (var b = 0; b < 9; b++) { var ab = Math.PI + b * .39; rond(c, Math.cos(ab) * r * .92, Math.sin(ab) * r * .82 - r * .1, r * .3, cl.cheveux); }
    if (cl.style === 'chignon') rond(c, 0, -r * 1.05, r * .38, cl.cheveux);
    rond(c, 0, 0, r, cl.peau);
    c.fillStyle = cl.cheveux; c.beginPath(); c.arc(0, -r * .05, r * 1.01, Math.PI * 1.08, Math.PI * 1.92); c.quadraticCurveTo(0, -r * .45, -r * .99, -r * .3); c.fill();
    if (cl.style === 'chapeau') { c.fillStyle = '#C98A44'; ell(c, 0, -r * .82, r * 1.15, r * .26, 0, '#C98A44'); rr(c, -r * .55, -r * 1.4, r * 1.1, r * .62, r * .25); c.fill(); c.fillStyle = '#E2462F'; c.fillRect(-r * .55, -r * .98, r * 1.1, r * .12); }
    if (cl.style === 'casquette') { c.fillStyle = cl.habit; c.beginPath(); c.arc(0, -r * .32, r * .9, Math.PI, 0); c.fill(); c.fillRect(-r * .1, -r * .42, r * 1.25, r * .18); rond(c, 0, -r * 1.2, r * .12, '#fff'); }
    rond(c, -r * .58, r * .3, r * .17, 'rgba(242,122,138,.45)'); rond(c, r * .58, r * .3, r * .17, 'rgba(242,122,138,.45)');
    var clign = (t % 3.6) > 3.45; c.strokeStyle = P.brun; c.lineWidth = Math.max(2, r * .08); c.lineCap = 'round';
    for (var k = -1; k <= 1; k += 2) {
      if (humeur >= 2 || clign) { c.beginPath(); c.arc(k * r * .34, r * .05, r * .12, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
      else { rond(c, k * r * .34, r * .02, r * .1, P.brun); rond(c, k * r * .34 + r * .03, -r * .02, r * .035, '#fff'); }
    }
    if (humeur >= 2) { c.fillStyle = '#B84A3A'; c.beginPath(); c.arc(0, r * .36, r * .22, 0, Math.PI); c.closePath(); c.fill(); }
    else if (humeur === 0) { c.beginPath(); c.arc(0, r * .48, r * .14, 1.15 * Math.PI, 1.85 * Math.PI); c.stroke(); }
    else { c.beginPath(); c.arc(0, r * .3, r * .2, .15 * Math.PI, .85 * Math.PI); c.stroke(); }
    c.restore();
  }
  function main(g, c, x, y, p) {
    if (p > 0) { c.strokeStyle = 'rgba(217,99,28,' + (1 - p) + ')'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 10 + p * 18, 0, 6.28); c.stroke(); }
    c.save(); c.translate(x, y + (p > 0 && p < .35 ? 3 : 0)); c.rotate(-.35);
    c.fillStyle = '#fff'; c.strokeStyle = P.encre; c.lineWidth = 2.5; c.lineJoin = 'round';
    rr(c, -13, 22, 32, 28, 11); c.fill(); c.stroke(); rr(c, -7, -2, 14, 36, 7); c.fill(); c.stroke(); c.fillRect(-5.6, 23, 11.2, 12);
    c.restore();
  }

  /* ---------- Décor, cartes et boutons ---------- */
  function degrades(g, c) {
    var d = {};
    d.ciel = c.createLinearGradient(0, 0, 0, 560); d.ciel.addColorStop(0, '#CFEBFA'); d.ciel.addColorStop(1, '#FBEBD3');
    d.sol = c.createLinearGradient(0, 530, 0, 760); d.sol.addColorStop(0, '#B98A5A'); d.sol.addColorStop(1, '#8E6238');
    d.orange = c.createLinearGradient(0, 0, 0, 56); d.orange.addColorStop(0, '#FFB24A'); d.orange.addColorStop(1, '#FF8A1E');
    d.vert = c.createLinearGradient(0, 0, 0, 56); d.vert.addColorStop(0, '#55C985'); d.vert.addColorStop(1, '#2FA35E');
    g.s.gr = d;
  }
  function fond(g, c) {
    var s = g.s, i;
    c.fillStyle = s.gr.ciel; c.fillRect(0, 0, 390, 560);
    // étals du marché au loin avec leurs auvents rayés
    for (i = 0; i < 3; i++) {
      var x0 = -20 + i * 140, coul = ['#E2462F', '#3FAF6B', '#3D7BF0'][i];
      c.fillStyle = '#C9A57A'; c.fillRect(x0 + 10, 205, 6, 120); c.fillRect(x0 + 124, 205, 6, 120);
      for (var k = 0; k < 6; k++) { c.fillStyle = k % 2 ? '#FFFFFF' : coul; c.beginPath(); c.moveTo(x0 + k * 23, 180); c.lineTo(x0 + (k + 1) * 23, 180); c.lineTo(x0 + (k + 1) * 23, 205); c.quadraticCurveTo(x0 + (k + .5) * 23, 214, x0 + k * 23, 205); c.closePath(); c.fill(); }
      c.fillStyle = '#B9875A'; c.fillRect(x0, 300, 140, 28);
      for (k = 0; k < 5; k++) rond(c, x0 + 18 + k * 26, 298, 10, ['#E5412C', '#FF9A1E', '#8FC24A', '#7E3FA8', '#FFD23E'][(k + i) % 5]);
    }
    c.fillStyle = s.gr.sol; c.fillRect(0, 540, 390, 220);
    c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(0, 540, 390, 5);
  }
  function carte(g, c, x, y, w, h, r, col) {
    c.save(); c.shadowColor = 'rgba(60,30,10,.22)'; c.shadowBlur = 14; c.shadowOffsetY = 5;
    c.fillStyle = col || '#fff'; rr(c, x, y, w, h, r); c.fill(); c.restore();
  }
  function bouton(g, c, b, txt, o) {
    o = o || {}; var s = g.s, appuye = s.presse === b && s.horloge - s.presseT < .15, dy = appuye ? 4 : 0;
    var coul = o.coul || 'orange', inactif = o.inactif;
    var dessus = inactif ? '#E6DCD2' : (coul === 'vert' ? s.gr.vert : (coul === 'blanc' ? '#FFFFFF' : (coul === 'bleu' ? '#4D8DF5' : s.gr.orange)));
    var dessous = inactif ? '#CBBDB0' : (coul === 'vert' ? '#1F7A45' : (coul === 'blanc' ? '#D9C9B8' : (coul === 'bleu' ? '#2A5FC0' : P.orangeF)));
    c.fillStyle = dessous; rr(c, b.x, b.y + 5, b.w, b.h, 16); c.fill();
    c.save(); c.translate(0, dy); c.fillStyle = dessus;
    if (dessus.addColorStop) { c.translate(b.x, b.y); rr(c, 0, 0, b.w, b.h, 16); c.fill(); c.translate(-b.x, -b.y); } else { rr(c, b.x, b.y, b.w, b.h, 16); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,.25)'; rr(c, b.x + 8, b.y + 4, b.w - 16, 10, 5); c.fill();
    g.texte(c, txt, b.x + b.w / 2, b.y + b.h / 2 + 1, { taille: o.taille || 19, couleur: coul === 'blanc' || inactif ? P.brun : '#fff', contour: coul === 'blanc' || inactif ? null : 'rgba(120,50,0,.35)', epaisseur: 3 });
    c.restore();
  }
  function appuie(g, b) { g.s.presse = b; g.s.presseT = g.s.horloge; g.son('tap'); g.vibre(8); }

  /* ---------- Le panier ---------- */
  function compte(s, id) { var n = 0; for (var i = 0; i < s.panier.length; i++) if (s.panier[i].id === id) n++; return n; }
  /* Unités prises pour le « choix de saison » : produits de la bonne catégorie, de saison, hors liste de la recette. */
  function compteChoix(s) {
    var t = s.ticket; if (!t || !t.choix) return 0; var n = 0, ids = t.items.map(function (x) { return x.id; });
    s.panier.forEach(function (p) { var ing = PAR_ID[p.id]; if (ing.cat === t.choix.cat && ids.indexOf(p.id) < 0 && deSaison(ing, s.saison)) n++; });
    return n;
  }
  function ticket(g) {
    var s = g.s, pool = RECETTES.filter(function (r) { return r.nom !== s.derniere; });
    if (s.n <= 2) pool = pool.filter(function (r) { return !r.choix; });             // les premières recettes sont simples
    var r = g.pick(pool); s.derniere = r.nom;
    var sai = r.s || g.pick(ORDRE_S);
    return { nom: r.nom, s: sai, items: r.items.map(function (x) { return { id: x.id, q: x.q }; }), choix: r.choix ? { cat: r.choix.cat, q: r.choix.q } : null };
  }
  /* Note d'un panier (sur 100). */
  function noter(g) {
    var s = g.s, t = s.ticket, i, juste = 0, n = t.items.length, ids = t.items.map(function (x) { return x.id; });
    for (i = 0; i < n; i++) { var k = compte(s, t.items[i].id); juste += g.clamp(1 - Math.abs(k - t.items[i].q) / t.items[i].q, 0, 1); }
    juste /= n;
    var ch = 1, kc = 0;
    if (t.choix) { kc = compteChoix(s); ch = g.clamp(1 - Math.abs(kc - t.choix.q) / t.choix.q, 0, 1); }
    var trop = 0, hors = 0;
    s.panier.forEach(function (p) {
      var ing = PAR_ID[p.id];
      if (ids.indexOf(p.id) >= 0) return;
      if (t.choix && ing.cat === t.choix.cat) { if (!deSaison(ing, t.s)) hors++; return; }
      trop++;
    });
    for (i = 0; i < n; i++) { var k2 = compte(s, t.items[i].id); if (k2 > t.items[i].q) trop += k2 - t.items[i].q; }
    if (t.choix && kc > t.choix.q) trop += kc - t.choix.q;
    var propre = Math.max(0, 25 - 6 * trop - 8 * hors);
    var q = Math.round(t.choix ? juste * 55 + ch * 20 + propre : juste * 75 + propre);
    if (!s.panier.length) q = 0;
    var d = s.horloge - s.debut, rap = g.clamp(1 - (d - 8) / 16, 0, 1), mult = .6 + .6 * rap;
    return { q: q, juste: Math.round(juste * 100), choix: t.choix ? Math.round(ch * 100) : null, trop: trop, hors: hors, mult: mult, pts: Math.round(q * mult), et: q >= 92 ? 3 : (q >= 65 ? 2 : (q > 0 ? 1 : 0)), donne: false };
  }
  /* Liste de courses envoyée à l'hôte. */
  function composition(g) {
    var s = g.s, par = {}, ordre = [], n = 0, ns = 0;
    s.panier.forEach(function (p) { if (!par[p.id]) { par[p.id] = 0; ordre.push(p.id); } par[p.id]++; });
    var liste = ordre.map(function (id) { var ing = PAR_ID[id], ok = deSaison(ing, s.saison); n += par[id]; if (ok) ns += par[id]; return { id: id, nom: ing.nom, categorie: ing.cat, quantite: par[id], de_saison: ok, toute_l_annee: !ing.s }; });
    return { type: 'panier', nom: nomPanier(s), saison: SAISONS[s.saison].nom.toLowerCase(), liste: liste, articles: n, part_de_saison: n ? Math.round(ns / n * 100) : 0, cree_le: new Date().toISOString() };
  }
  function nomPanier(s) { return 'Mon panier ' + ({ P: 'de printemps', E: 'd\'été', A: 'd\'automne', H: 'd\'hiver' })[s.saison]; }
  function envoie(g, action) {
    var m = { source: 'feu-game', type: 'creation', action: action, slug: SLUG, creation: composition(g) };
    try { if (window.parent && window.parent !== window) window.parent.postMessage(m, '*'); } catch (e) {}
    try { if (window.FeuGameHost && window.FeuGameHost.postMessage) window.FeuGameHost.postMessage(JSON.stringify(m)); } catch (e) {}
    if (action === 'sauvegarder') {
      try { var l = JSON.parse(localStorage.getItem('feu_creations') || '[]'); if (!Array.isArray(l)) l = []; l.unshift(m.creation); localStorage.setItem('feu_creations', JSON.stringify(l.slice(0, 20))); } catch (e) {}
    }
    return m;
  }

  /* ---------- Déroulé ---------- */
  function nouveauPanier(g) {
    var s = g.s; s.n++; g.niveau = Math.min(8, s.n);
    s.panier = []; s.res = null; s.debut = s.horloge;
    if (s.mode === 'service') { s.ticket = ticket(g); s.saison = s.ticket.s; s.client = CLIENTS[(s.n - 1 + s.decal) % CLIENTS.length]; va(g, 'commande'); }
    else { s.ticket = null; s.saison = s.saisonLibre; va(g, 'marche'); }
    s.onglet = 0;
  }
  function va(g, phase) { var s = g.s; s.phase = phase; s.tp = 0; if (phase === 'marche') { s.debut = s.horloge; if (s.ticket) s.onglet = CATS.map(function (k) { return k.id; }).indexOf(PAR_ID[s.ticket.items[0].id].cat); } }
  function choisirMode(g, m) { var s = g.s; s.mode = m; s.n = 0; s.chrono = DUREE; s.affiche = ''; g.son('niveau'); nouveauPanier(g); if (m === 'creation') g.centre('Création libre'); }
  /* Place libre dans le panier : en tas, du fond vers le dessus. */
  function placeLibre(s, g) {
    var n = s.panier.length, rang = Math.floor(n / 6), col = n % 6;
    return { x: PAN.x - 112 + col * 45 + (rang % 2) * 20 + g.rnd(-4, 4), y: PAN.y - 4 - rang * 24 + g.rnd(-3, 3), rot: g.rnd(-.45, .45) };
  }
  function ajouter(g, ing, cx, cy) {
    var s = g.s;
    if (s.panier.length >= MAX_PANIER) { g.flotte('Le panier est plein !', CX, 300, '#fff', 19); g.son('mal'); return; }
    var pl = placeLibre(s, g);
    s.panier.push({ id: ing.id, x: pl.x, y: pl.y, rot: pl.rot, t0: s.horloge, x0: cx, y0: cy });
    g.son('pop'); g.vibre(6); s.aide.choix = false;
    if (s.ticket) {
      var t = s.ticket, dit = false;
      for (var i = 0; i < t.items.length; i++) if (t.items[i].id === ing.id) {
        var k = compte(s, ing.id); dit = true;
        if (k === t.items[i].q) { g.son('bien'); g.flotte('Juste !', pl.x, pl.y - 40, '#FFE066', 20); g.eclats(pl.x, pl.y, ['#FFE066', '#fff'], 8, 140); }
        else if (k === t.items[i].q + 1) g.flotte('Un de trop', pl.x, pl.y - 40, '#fff', 16);
      }
      if (!dit && t.choix && ing.cat === t.choix.cat) {
        if (!deSaison(ing, t.s)) { g.flotte('Pas de saison !', pl.x, pl.y - 40, '#FF9A8A', 18); g.son('mal'); }
        else if (compteChoix(s) === t.choix.q) { g.son('bien'); g.flotte('De saison !', pl.x, pl.y - 40, '#7DF0A8', 20); g.eclats(pl.x, pl.y, ['#7DF0A8', '#fff'], 8, 140); }
      } else if (!dit) g.flotte('Pas dans la recette', pl.x, pl.y - 40, '#fff', 15);
    } else if (deSaison(ing, s.saison) && ing.s) g.flotte('De saison', pl.x, pl.y - 40, '#7DF0A8', 16);
  }
  function retirer(g, i) { var s = g.s, p = s.panier.splice(i, 1)[0]; g.eclats(p.x, p.y, '#fff', 6, 100); g.son('tap'); for (var k = i; k < s.panier.length; k++) { var pl = placeLibre({ panier: s.panier.slice(0, k) }, g); s.panier[k].x = pl.x; s.panier[k].y = pl.y; } }
  function valider(g) {
    var s = g.s;
    if (!s.panier.length) { g.flotte('Le panier est vide !', CX, 300, '#fff', 20); g.son('mal'); return; }
    if (s.mode === 'service') { s.res = noter(g); va(g, 'resultat'); g.son(s.res.et >= 3 ? 'super' : 'bien'); if (s.res.et >= 2) g.eclats(CX, 300, ['#FFE066', '#FF8A3D', '#55C985', '#fff'], 30, 280); }
    else { va(g, 'creation-fin'); g.son('super'); g.eclats(CX, 300, ['#55C985', '#FFE066', '#fff'], 26, 260); }
  }

  /* ---------- Scènes ---------- */
  function rayons(g, c, x, y, col, n) { c.save(); c.translate(x, y); c.rotate(g.s.horloge * .3); c.fillStyle = col; for (var i = 0; i < n; i++) { c.rotate(Math.PI * 2 / n); c.beginPath(); c.moveTo(0, 0); c.lineTo(-20, -230); c.lineTo(20, -230); c.closePath(); c.fill(); } c.restore(); }
  /* Le panier en osier : fond, produits en tas, bord avant (k = échelle, autour de PAN). */
  function panier(g, c, x, y, k, items, h) {
    var i;
    c.save(); c.translate(x, y); c.scale(k, k); c.translate(-PAN.x, -PAN.y);
    // anse
    c.strokeStyle = P.osierF; c.lineWidth = 14; c.beginPath(); c.ellipse(PAN.x, PAN.y, 120, 120, 0, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
    c.strokeStyle = P.osier; c.lineWidth = 9; c.stroke();
    ell(c, PAN.x, PAN.y, PAN.rx, PAN.ry * .45, 0, '#6E4420');                   // intérieur sombre
    for (i = 0; i < items.length; i++) {
      var p = items[i], ing = PAR_ID[p.id], ap = h != null ? Math.min(1, (h - p.t0) / .35) : 1;
      var px = p.x0 != null ? g.lerp(p.x0, p.x, g.ease.out(ap)) : p.x, py = p.y0 != null ? g.lerp(p.y0, p.y, g.ease.out(ap)) - Math.sin(ap * Math.PI) * 60 : p.y;
      icone(c, g, ing, px, py, 1.25 * (ap < 1 ? .8 + .2 * ap : 1), p.rot);
    }
    // corps du panier, tressé, devant les produits
    c.fillStyle = P.osier; c.beginPath(); c.moveTo(PAN.x - PAN.rx, PAN.y); c.lineTo(PAN.x - PAN.rx + 22, PAN.y + 110); c.quadraticCurveTo(PAN.x, PAN.y + 128, PAN.x + PAN.rx - 22, PAN.y + 110); c.lineTo(PAN.x + PAN.rx, PAN.y); c.quadraticCurveTo(PAN.x, PAN.y + 40, PAN.x - PAN.rx, PAN.y); c.fill();
    c.strokeStyle = P.osierF; c.lineWidth = 3;
    for (i = 0; i < 4; i++) { var yy = PAN.y + 28 + i * 22; c.beginPath(); c.moveTo(PAN.x - PAN.rx + 8 + i * 5, yy); c.quadraticCurveTo(PAN.x, yy + 22, PAN.x + PAN.rx - 8 - i * 5, yy); c.stroke(); }
    for (i = -6; i <= 6; i++) { c.beginPath(); c.moveTo(PAN.x + i * 22, PAN.y + 22); c.lineTo(PAN.x + i * 19, PAN.y + 116); c.stroke(); }
    c.strokeStyle = '#B07434'; c.lineWidth = 12; c.beginPath(); c.moveTo(PAN.x - PAN.rx, PAN.y); c.quadraticCurveTo(PAN.x, PAN.y + 40, PAN.x + PAN.rx, PAN.y); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 3; c.beginPath(); c.moveTo(PAN.x - PAN.rx + 10, PAN.y - 3); c.quadraticCurveTo(PAN.x, PAN.y + 34, PAN.x + PAN.rx - 10, PAN.y - 3); c.stroke();
    // torchon à carreaux qui dépasse
    c.fillStyle = '#E2462F'; c.beginPath(); c.moveTo(PAN.x + PAN.rx - 40, PAN.y + 4); c.lineTo(PAN.x + PAN.rx + 6, PAN.y - 6); c.lineTo(PAN.x + PAN.rx + 2, PAN.y + 40); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; c.beginPath(); c.moveTo(PAN.x + PAN.rx - 26, PAN.y + 1); c.lineTo(PAN.x + PAN.rx + 2, PAN.y + 26); c.stroke();
    c.restore();
  }
  function sceneMode(g, c) {
    var s = g.s, a = g.ease.back(Math.min(1, s.tp / .5));
    rayons(g, c, CX, 300, 'rgba(255,201,74,.28)', 12);
    panier(g, c, CX, 260, .85 * a, s.vitrine, null);
    g.texte(c, 'Le Panier Malin', CX, 100, { taille: 38, couleur: '#fff', contour: P.vertF, epaisseur: 8 });
    carte(g, c, 30, 402, 330, 32, 16, 'rgba(255,255,255,.88)');
    g.texte(c, 'Que veux-tu faire ?', CX, 418, { taille: 18, couleur: P.brun });
    cartMode(g, c, B_SERVICE, 'Le service', 'Les paniers des clients · 1 min 30', '#FF8A3D', 0);
    cartMode(g, c, B_CREA, 'Création libre', 'Fais ta liste de courses', '#3FAF6B', 1);
    if (s.aide.mode && s.tp > 1.2) main(g, c, B_SERVICE.x + 290, B_SERVICE.y + 70, (s.horloge * 1.3) % 1);
  }
  function cartMode(g, c, b, titre, sous, coul, k) {
    var s = g.s, ab = g.ease.back(g.clamp((s.tp - .15 - k * .12) / .4, 0, 1)), pr = s.presse === b && s.horloge - s.presseT < .15;
    c.save(); c.translate(b.x + b.w / 2, b.y + b.h / 2 + (pr ? 3 : 0)); c.scale(ab, ab); c.translate(-(b.x + b.w / 2), -(b.y + b.h / 2));
    c.fillStyle = mix(coul, '#000000', .25); rr(c, b.x, b.y + 6, b.w, b.h, 24); c.fill();
    carte(g, c, b.x, b.y, b.w, b.h, 24);
    c.fillStyle = coul; rr(c, b.x, b.y, 12, b.h, 6); c.fill();
    rond(c, b.x + 64, b.y + b.h / 2, 40, mix(coul, '#FFFFFF', .75));
    if (k === 0) client(g, c, b.x + 64, b.y + b.h / 2 + 4, 26, CLIENTS[0], 1, s.horloge);
    else { icone(c, g, PAR_ID.carotte, b.x + 52, b.y + b.h / 2 + 2, 1, -.3); icone(c, g, PAR_ID.pomme, b.x + 74, b.y + b.h / 2 + 8, .9); }
    g.texte(c, titre, b.x + 118, b.y + 42, { taille: 24, couleur: P.brun, align: 'left' });
    g.texte(c, sous, b.x + 118, b.y + 72, { taille: 14, couleur: P.doux, align: 'left', gras: false });
    c.fillStyle = coul; c.beginPath(); c.moveTo(b.x + b.w - 30, b.y + b.h / 2 - 10); c.lineTo(b.x + b.w - 18, b.y + b.h / 2); c.lineTo(b.x + b.w - 30, b.y + b.h / 2 + 10); c.closePath(); c.fill();
    c.restore();
  }
  function ligneIngredients(g, c, t, x0, y, pas, k, s) {      // icônes de la recette avec les quantités
    for (var i = 0; i < t.items.length; i++) {
      var it = t.items[i], ing = PAR_ID[it.id], ix = x0 + i * pas;
      rond(c, ix, y - 4, 21 * k, '#FFF3E4'); icone(c, g, ing, ix, y - 5, .78 * k);
      if (s) { var n = compte(s, it.id), juste = n === it.q, coul = juste ? P.vertF : (n > it.q ? P.rouge : P.brun);
        c.fillStyle = juste ? '#D9F5E3' : '#fff'; rr(c, ix - 13, y + 12, 26, 16, 8); c.fill(); c.strokeStyle = coul; c.lineWidth = 1.5; rr(c, ix - 13, y + 12, 26, 16, 8); c.stroke(); g.texte(c, n + '/' + it.q, ix, y + 20.5, { taille: 11, couleur: coul }); }
      else g.texte(c, '×' + it.q, ix, y + 30 * k, { taille: 16, couleur: P.orangeF });
    }
    if (t.choix) {
      var cx = x0 + t.items.length * pas, ingx = t.choix.cat === 'fruit' ? PAR_ID.peche : PAR_ID.courgette;
      rond(c, cx, y, 20 * k, mix(SAISONS[t.s].coul, '#FFFFFF', .75)); symbole(c, t.s, cx + 12 * k, y - 12 * k, 7 * k); c.globalAlpha = .9; icone(c, g, ingx, cx - 2, y + 1, .5 * k); c.globalAlpha = 1;
      if (s) { var nc = compteChoix(s), j = nc === t.choix.q, cc = j ? P.vertF : (nc > t.choix.q ? P.rouge : P.brun);
        c.fillStyle = j ? '#D9F5E3' : '#fff'; rr(c, cx - 13, y + 12, 26, 16, 8); c.fill(); c.strokeStyle = cc; c.lineWidth = 1.5; rr(c, cx - 13, y + 12, 26, 16, 8); c.stroke(); g.texte(c, nc + '/' + t.choix.q, cx, y + 20.5, { taille: 11, couleur: cc }); }
      else g.texte(c, '×' + t.choix.q, cx, y + 30 * k, { taille: 16, couleur: P.orangeF });
    }
  }
  function sceneCommande(g, c) {
    var s = g.s, a = g.ease.out(Math.min(1, s.tp / .45)), ab = g.ease.back(Math.min(1, s.tp / .5)), t = s.ticket;
    var cy = 480 + (1 - a) * 120;
    c.fillStyle = s.client.habit; c.beginPath(); c.ellipse(CX, cy + 150, 100, 96, 0, 0, 6.28); c.fill();
    c.fillStyle = '#F7EBD8'; c.beginPath(); c.moveTo(CX + 60, cy + 70); c.lineTo(CX + 110, cy + 60); c.lineTo(CX + 100, cy + 140); c.lineTo(CX + 52, cy + 140); c.fill();
    client(g, c, CX, cy, 78, s.client, 1, s.horloge);
    c.save(); c.translate(CX, 280); c.scale(.6 + .4 * ab, .6 + .4 * ab); c.globalAlpha = Math.min(1, .3 + a);
    carte(g, c, -170, -120, 340, 230, 28);
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-16, 108); c.lineTo(0, 132); c.lineTo(16, 108); c.closePath(); c.fill();
    g.texte(c, 'Bonjour ! Je fais mes courses pour :', 0, -96, { taille: 15, couleur: P.doux, gras: false });
    g.texte(c, t.nom, 0, -68, { taille: 24, couleur: P.brun });
    var phrase = { P: 'C\'est le printemps', E: 'C\'est l\'été', A: 'C\'est l\'automne', H: 'C\'est l\'hiver' }[t.s];
    c.fillStyle = mix(SAISONS[t.s].coul, '#FFFFFF', .82); rr(c, -74, -50, 148, 28, 14); c.fill(); symbole(c, t.s, -54, -36, 9); g.texte(c, phrase, 10, -35, { taille: 13, couleur: P.brun });
    var nb = t.items.length + (t.choix ? 1 : 0), pas = Math.min(56, 300 / nb);
    ligneIngredients(g, c, t, -pas * (nb - 1) / 2, 6, pas, 1, null);
    if (t.choix) g.texte(c, '+ ' + t.choix.q + ' ' + (t.choix.cat === 'fruit' ? 'fruits' : 'légumes') + ' de saison au choix', 0, 78, { taille: 14, couleur: SAISONS[t.s].coul });
    else g.texte(c, 'Rien de plus, merci !', 0, 78, { taille: 14, couleur: P.doux, gras: false });
    c.restore();
  }
  function sceneMarche(g, c) {
    var s = g.s;
    panier(g, c, CX, 320, 1, s.panier, s.horloge);
    if (s.aide.choix && s.tp > .7 && s.ticket) {
      var cible = s.ticket.items[0].id, liste = PAR_CAT[CATS[s.onglet].id];
      for (var i = 0; i < liste.length; i++) if (liste[i].id === cible) { var ce = cellule(i); main(g, c, ce.x + 46, ce.y + 46, (s.horloge * 1.4) % 1); }
    }
  }
  function sceneResultat(g, c) {
    var s = g.s, r = s.res, i, a = g.ease.back(Math.min(1, s.tp / .45));
    rayons(g, c, CX, 330, 'rgba(255,224,102,' + (r.et >= 2 ? .45 : .2) + ')', 12);
    panier(g, c, CX, 330, .92 * (.85 + .15 * a), s.panier, null);
    for (i = 0; i < 3; i++) {
      var te = g.clamp((s.tp - .25 - i * .2) / .3, 0, 1), ex = CX + (i - 1) * 66, ey = 196 - (i === 1 ? 10 : 0);
      c.fillStyle = 'rgba(90,40,10,.15)'; etoile(c, ex, ey + 4, 28, (i - 1) * .2); c.fill(); c.fillStyle = '#F1E4D6'; etoile(c, ex, ey, 28, (i - 1) * .2); c.fill();
      if (i < r.et && te > 0) { var ke = g.ease.back(te); c.fillStyle = '#F2A516'; etoile(c, ex, ey + 3, 28 * ke, (i - 1) * .2); c.fill(); c.fillStyle = '#FFD23F'; etoile(c, ex, ey, 28 * ke, (i - 1) * .2); c.fill(); }
    }
  }
  function sceneCreationFin(g, c) {
    var s = g.s, a = g.ease.back(Math.min(1, s.tp / .45));
    rayons(g, c, CX, 320, 'rgba(85,201,133,.25)', 12);
    panier(g, c, CX, 312, .9 * (.85 + .15 * a), s.panier, null);
  }

  /* ---------- Bandeau du haut ---------- */
  function badgeSaison(g, c, x, y, sai, clic) {
    c.fillStyle = mix(SAISONS[sai].coul, '#FFFFFF', .8); rr(c, x, y, 96, 40, 20); c.fill(); c.strokeStyle = SAISONS[sai].coul; c.lineWidth = 2; rr(c, x, y, 96, 40, 20); c.stroke();
    symbole(c, sai, x + 20, y + 20, 11); g.texte(c, SAISONS[sai].nom, x + 60, y + 20 + (clic ? -6 : 0), { taille: 13, couleur: P.brun });
    if (clic) g.texte(c, 'changer ▾', x + 60, y + 30, { taille: 9, couleur: P.doux, gras: false });
  }
  function carteHaut(g, c) {
    var s = g.s, t = s.ticket;
    carte(g, c, 12, 64, 366, 104, 24);
    if (!t) {
      badgeSaison(g, c, 16 + 4, 72, s.saison, s.phase === 'marche');
      g.texte(c, s.phase === 'creation-fin' ? nomPanier(s) : 'Création libre', 126, 92, { taille: 18, couleur: P.brun, align: 'left' });
      var n = s.panier.length, ns = 0; s.panier.forEach(function (p) { if (deSaison(PAR_ID[p.id], s.saison)) ns++; });
      g.texte(c, n ? n + ' article' + (n > 1 ? 's' : '') + ' · ' + Math.round(ns / n * 100) + ' % de saison' : 'Panier vide pour l\'instant', 126, 116, { taille: 14, couleur: '#3FAF6B', align: 'left' });
      g.texte(c, 'Repère les symboles de saison sur les produits', 195, 148, { taille: 12, couleur: P.doux, gras: false });
      return;
    }
    badgeSaison(g, c, 20, 72, t.s, false);
    g.texte(c, t.nom, 126, 92, { taille: t.nom.length > 18 ? 15 : 17, couleur: P.brun, align: 'left' });
    var nb = t.items.length + (t.choix ? 1 : 0), pas = Math.min(54, 340 / nb);
    ligneIngredients(g, c, t, 40, 134, pas, .85, s);
    if (s.mode === 'service') {
      var fr = s.chrono / DUREE; c.strokeStyle = '#F1E4D6'; c.lineWidth = 5; c.beginPath(); c.arc(354, 88, 13, 0, 6.28); c.stroke();
      c.strokeStyle = s.chrono <= 10 ? P.rouge : P.orange; c.beginPath(); c.arc(354, 88, 13, -1.571, -1.571 + fr * 6.283); c.stroke();
    }
  }

  /* ---------- Panneau du bas ---------- */
  function panneau(g, c) {
    var s = g.s, t = s.ticket, i, ph = s.phase;
    if (ph === 'marche') {
      bouton(g, c, B_RETIRER, '↶ Retirer', { coul: 'blanc', inactif: !s.panier.length, taille: 18 });
      bouton(g, c, B_VALIDER, s.mode === 'service' ? 'Valider ▸' : 'Terminer ▸', { coul: s.panier.length ? 'orange' : 'blanc', inactif: !s.panier.length });
      carte(g, c, 8, 540, 374, 214, 24);
      for (i = 0; i < CATS.length; i++) {
        var o = onglet(i), act = s.onglet === i;
        c.fillStyle = act ? P.vert : '#F6EDE3'; rr(c, o.x, o.y, o.w, o.h, 14); c.fill();
        var dem = t && (t.items.some(function (it) { return PAR_ID[it.id].cat === CATS[i].id; }) || (t.choix && t.choix.cat === CATS[i].id));
        g.texte(c, CATS[i].nom, o.x + o.w / 2, o.y + o.h / 2 + 1, { taille: 12.5, couleur: act ? '#fff' : P.brun });
        if (dem) rond(c, o.x + o.w - 7, o.y + 7, 5, act ? '#fff' : P.orange);
      }
      var liste = PAR_CAT[CATS[s.onglet].id];
      for (i = 0; i < liste.length; i++) {
        var ce = cellule(i), ing = liste[i], demande = t && t.items.some(function (it) { return it.id === ing.id; });
        var ok = deSaison(ing, s.saison);
        c.fillStyle = demande ? '#FFF4E2' : '#FBF6F0'; rr(c, ce.x + 2, ce.y + 2, ce.w - 4, ce.h - 4, 14); c.fill();
        if (demande) { c.strokeStyle = 'rgba(255,138,61,.6)'; c.lineWidth = 2; c.setLineDash([4, 4]); rr(c, ce.x + 2, ce.y + 2, ce.w - 4, ce.h - 4, 14); c.stroke(); c.setLineDash([]); }
        if (ing.s && !ok) c.globalAlpha = .55;
        icone(c, g, ing, ce.x + ce.w / 2, ce.y + 28, .8);
        c.globalAlpha = 1;
        g.texte(c, ing.court, ce.x + ce.w / 2, ce.y + 54, { taille: ing.court.length > 10 ? 9.5 : 10.5, couleur: P.brun, gras: false });
        // symboles des saisons du produit (rien = toute l'année)
        if (ing.s) { for (var k = 0; k < ing.s.length; k++) symbole(c, ing.s.charAt(k), ce.x + 12 + k * 13, ce.y + 12, 5.5); }
        else g.texte(c, 'toute l\'année', ce.x + ce.w / 2, ce.y + 65, { taille: 8, couleur: P.doux, gras: false });
        if (ing.s) { if (ok) { rond(c, ce.x + ce.w - 12, ce.y + 12, 7, P.vert); g.texte(c, '✓', ce.x + ce.w - 12, ce.y + 12.5, { taille: 9, couleur: '#fff' }); } else g.texte(c, 'serre', ce.x + ce.w / 2, ce.y + 65, { taille: 8, couleur: '#B07A6A', gras: false }); }
      }
    } else if (ph === 'resultat') {
      var r = s.res; carte(g, c, 12, 544, 366, 204, 26);
      var dit = r.et === 3 ? 'Parfait, il ne manque rien !' : (r.et === 2 ? 'Merci, c\'est presque parfait !' : 'Merci… il manque des choses.');
      g.texte(c, dit, CX, 568, { taille: 15, couleur: P.brun });
      var lignes = [['Ingrédients', r.juste + ' %']];
      if (r.choix != null) lignes.push(['Choix de saison', r.choix + ' %']);
      lignes.push(['En trop', r.trop ? r.trop + ' article' + (r.trop > 1 ? 's' : '') : 'aucun']);
      if (r.hors) lignes.push(['Hors saison', r.hors + '']);
      lignes.push(['Rapidité', '× ' + r.mult.toFixed(1).replace('.', ',')]);
      for (i = 0; i < lignes.length; i++) { g.texte(c, lignes[i][0], 40, 600 + i * 26, { taille: 15, couleur: P.doux, align: 'left', gras: false }); g.texte(c, lignes[i][1], 220, 600 + i * 26, { taille: 15, couleur: P.brun, align: 'right' }); }
      c.fillStyle = '#FFE9B0'; rr(c, 240, 620, 120, 68, 24); c.fill(); g.texte(c, '+' + r.pts, 300, 648, { taille: 32, couleur: P.orangeF }); g.texte(c, 'points', 300, 674, { taille: 12, couleur: P.doux, gras: false });
    } else if (ph === 'creation-fin') {
      bouton(g, c, B_SAUVE, 'Sauvegarder', { coul: 'vert', taille: 18 });
      bouton(g, c, B_CMD, 'Commander', { coul: 'orange', taille: 18 });
      bouton(g, c, B_PART, 'Partager sur Cocuisinage', { coul: 'bleu', taille: 18 });
      bouton(g, c, B_NOUV, '↻ Rejouer', { coul: 'blanc', taille: 18 });
      bouton(g, c, B_MODE, 'Changer de mode', { coul: 'blanc', taille: 16 });
      carte(g, c, 12, 684, 366, 64, 20, 'rgba(255,255,255,.92)');
      var mots = composition(g).liste.map(function (x) { return x.nom + ' ×' + x.quantite; }).join(', ');
      decoupe(g, c, mots, CX, 704, 340, 13, 2);
    }
  }
  function decoupe(g, c, txt, x, y, larg, taille, maxL) {
    c.save(); c.font = '600 ' + taille + 'px "Baloo 2", system-ui, sans-serif'; var mots = txt.split(' '), l = '', n = 0;
    for (var i = 0; i < mots.length; i++) { var essai = l ? l + ' ' + mots[i] : mots[i]; if (c.measureText(essai).width > larg && l) { if (n === maxL - 1) { l += '…'; break; } g.texte(c, l, x, y + n * (taille + 6), { taille: taille, couleur: P.brun, gras: false }); n++; l = mots[i]; } else l = essai; }
    if (l) g.texte(c, l, x, y + n * (taille + 6), { taille: taille, couleur: P.brun, gras: false });
    c.restore();
  }
  function toast(g, c) {
    var s = g.s, t = s.toast; if (!t) return; var age = s.horloge - t.t0; if (age > 2.4) { s.toast = null; return; }
    var a = age < .2 ? age / .2 : (age > 2 ? 1 - (age - 2) / .4 : 1);
    c.save(); c.globalAlpha = a; c.font = '800 15px "Baloo 2", system-ui, sans-serif'; var w = Math.min(360, c.measureText(t.txt).width + 36);
    c.fillStyle = 'rgba(15,26,35,.88)'; rr(c, CX - w / 2, 180 - (1 - a) * 10, w, 40, 20); c.fill();
    g.texte(c, t.txt, CX, 200 - (1 - a) * 10, { taille: 15 }); c.restore();
  }

  /* ---------- Définition du jeu ---------- */
  FeuGame.define(SLUG, {
    titre: 'Le Panier Malin',
    genre: 'Réflexion',
    accroche: 'Au marché, remplis le panier juste pour la recette… avec des produits de saison !',
    regles: [
      'Lis la recette du client : chaque ingrédient, en bonne quantité.',
      'Touche les produits des étals pour les mettre dans le panier, sans rien de trop.',
      'Quand on te laisse le choix, prends un produit de la saison du jour.'
    ],
    duree: 0,                 // le chrono du service (1 min 30) est géré par le jeu : la création libre n'en a pas
    vies: 0,
    paliers: [650, 1100, 1900],

    debut: function (g) {
      var vit = [['tomate', 105, 350], ['carotte', 150, 345], ['pomme', 195, 352], ['poireau', 240, 346], ['raisin', 285, 350], ['oeufs', 128, 326], ['potiron', 172, 324], ['basilic', 218, 326], ['peche', 262, 326]];
      g.s = {
        mode: null, phase: 'mode', tp: 0, horloge: 0, n: 0, decal: g.irnd(0, 4), chrono: DUREE, affiche: '',
        panier: [], ticket: null, client: CLIENTS[0], res: null, saison: saisonDuJour(), saisonLibre: saisonDuJour(), derniere: '',
        onglet: 0, presse: null, presseT: -9, toast: null, envoyes: [], debut: 0,
        aide: { mode: true, choix: true }, gr: g.s && g.s.gr || null,
        vitrine: vit.map(function (v, i) { return { id: v[0], x: v[1], y: v[2], rot: (i % 3 - 1) * .3, t0: -9 }; })
      };
      g.centre('');
      if (g.etat === 'jeu') { if (MODE_URL) choisirMode(g, MODE_URL); }
      else g.s.tp = 2;
    },

    avance: function (g, dt) {
      var s = g.s; s.tp += dt;
      if (s.mode === 'service' && s.phase !== 'mode') {
        s.chrono -= dt;
        var sec = Math.max(0, Math.ceil(s.chrono)), aff = 'Panier ' + s.n + ' · ' + Math.floor(sec / 60) + ':' + (sec % 60 < 10 ? '0' : '') + (sec % 60);
        if (aff !== s.affiche) { s.affiche = aff; g.centre(aff); if (sec <= 5 && sec > 0) g.son('tic'); }
        if (s.chrono <= 0) { g.centre(''); g.termine(true); return; }
      }
      if (s.phase === 'commande' && s.tp > (s.n === 1 ? 2.8 : 2.2)) va(g, 'marche');
      else if (s.phase === 'resultat') {
        if (!s.res.donne && s.tp > .55) { s.res.donne = true; if (s.res.pts > 0) { g.gagne(s.res.pts); g.son('piece'); g.eclats(300, 650, ['#FFE066', '#FF8A3D'], 10, 150); } }
        if (s.tp > 2.4) nouveauPanier(g);
      }
    },

    dessine: function (g, c, dt) {
      var s = g.s; if (!s) return;
      s.horloge += dt || 0;
      if (!s.gr) degrades(g, c);
      fond(g, c);
      var ph = s.phase;
      if (ph === 'mode') { sceneMode(g, c); return; }
      if (ph === 'commande') { sceneCommande(g, c); return; }
      if (ph === 'resultat') sceneResultat(g, c);
      else if (ph === 'creation-fin') sceneCreationFin(g, c);
      else sceneMarche(g, c);
      panneau(g, c); carteHaut(g, c); toast(g, c);
    },

    appui: function (g, x, y) {
      var s = g.s, ph = s.phase, i;
      if (ph === 'mode') {
        if (s.tp < .3) return;
        if (dans(x, y, B_SERVICE)) { appuie(g, B_SERVICE); s.aide.mode = false; choisirMode(g, 'service'); }
        else if (dans(x, y, B_CREA)) { appuie(g, B_CREA); s.aide.mode = false; choisirMode(g, 'creation'); }
        return;
      }
      if (ph === 'commande') { if (s.tp > .6) va(g, 'marche'); return; }
      if (ph === 'marche') {
        if (!s.ticket && dans(x, y, B_SAISON) && y > 66) { var k = (ORDRE_S.indexOf(s.saison) + 1) % 4; s.saison = s.saisonLibre = ORDRE_S[k]; g.son('pop'); g.eclats(60, 92, SAISONS[s.saison].coul, 8, 120); return; }
        if (y >= 548 && y <= 590) { for (i = 0; i < CATS.length; i++) if (dans(x, y, onglet(i))) { s.onglet = i; g.son('tap'); return; } }
        if (y >= 596) {
          var liste = PAR_CAT[CATS[s.onglet].id];
          for (i = 0; i < liste.length; i++) if (dans(x, y, cellule(i))) { var ce = cellule(i); ajouter(g, liste[i], ce.x + 35, ce.y + 28); return; }
          return;
        }
        if (dans(x, y, B_RETIRER)) { if (s.panier.length) { appuie(g, B_RETIRER); retirer(g, s.panier.length - 1); } return; }
        if (dans(x, y, B_VALIDER)) { appuie(g, B_VALIDER); valider(g); return; }
        for (i = s.panier.length - 1; i >= 0; i--) if (g.dist(x, y, s.panier[i].x, s.panier[i].y) < 20) { retirer(g, i); return; }   // toucher un produit du panier : on le repose
        return;
      }
      if (ph === 'creation-fin') {
        if (s.tp < .4) return;
        var act = dans(x, y, B_SAUVE) ? ['sauvegarder', B_SAUVE] : dans(x, y, B_CMD) ? ['commander', B_CMD] : dans(x, y, B_PART) ? ['partager-cocuisinage', B_PART] : null;
        if (act) {
          appuie(g, act[1]); envoie(g, act[0]); s.envoyes.push(act[0]); g.son('caisse'); g.eclats(act[1].x + act[1].w / 2, act[1].y, ['#FFE066', '#fff', '#55C985'], 12, 160);
          var relie = aHote();
          s.toast = { t0: s.horloge, txt: act[0] === 'sauvegarder' ? 'Liste de courses sauvegardée !' : (act[0] === 'commander' ? (relie ? 'Liste envoyée au restaurant !' : 'Pas d\'application reliée : liste gardée ici') : (relie ? 'Panier prêt à partager sur Cocuisinage !' : 'Pas d\'application reliée : liste gardée ici')) };
          if (!relie && act[0] !== 'sauvegarder') envoie(g, 'sauvegarder');
          return;
        }
        if (dans(x, y, B_NOUV)) { appuie(g, B_NOUV); nouveauPanier(g); g.son('niveau'); return; }
        if (dans(x, y, B_MODE)) { appuie(g, B_MODE); s.mode = null; s.phase = 'mode'; s.tp = 0; g.centre(''); return; }
      }
    },
    touche: function (g, x, y) { var s = g.s; if (s.phase === 'marche' && x === g.W / 2 && y === g.H / 2) valider(g); }
  });
})();
