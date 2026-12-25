/*
 * La Recette Secrète — FoodEatUp Game
 * Deux façons de jouer, choisies après « Jouer » (ou par ?mode=service / ?mode=creation dans l'adresse) :
 *  - Le service (1 min 30) : un client demande une recette dont les étapes ont été mélangées. On remet les
 *    cartes dans l'ordre (toucher pour poser dans la première case libre, ou glisser vers une case), puis on
 *    exécute chaque étape par un petit geste : taper vite, glisser, ou maintenir puis relâcher dans le vert.
 *    Note sur 100 : ordre 60 (bonnes places et bons enchaînements), gestes 40, multipliée par la rapidité
 *    du rangement (×0,6 à ×1,2). Jamais d'échec : une recette mal rangée rapporte seulement moins.
 *  - Création libre (sans chrono, sans points) : on écrit sa propre recette en ordonnant des étapes types
 *    (30 étapes en 5 familles). À la fin, elle peut être envoyée à l'hôte (sauvegarder, commander, partager)
 *    par message : window.parent.postMessage et window.FeuGameHost.postMessage ({source:'feu-game',
 *    type:'creation', action, slug, creation}). « Sauvegarder » la garde aussi dans localStorage
 *    (clé feu_creations, 20 dernières).
 */
(function () {
  'use strict';

  var SLUG = 'recette-secrete', CX = 195, DUREE = 90, MAX_ETAPES = 8;
  var P = { creme: '#FFF8EE', brun: '#3A2418', bois: '#E9B77C', boisF: '#C68A4F', orange: '#FF8A3D', orangeF: '#D9631C', jaune: '#FFC94A',
    vert: '#3FAF6B', vertF: '#2A8650', rouge: '#E2462F', bleu: '#3D7BF0', encre: '#5A3A28', doux: '#8A6A55', violet: '#7A4FD0', violetF: '#5A33A8' };
  var CATS = [{ id: 'prep', nom: 'Préparer', coul: '#3D9DE0' }, { id: 'coupe', nom: 'Couper', coul: '#E2462F' }, { id: 'cuis', nom: 'Cuire', coul: '#FF8A1E' }, { id: 'mel', nom: 'Mélanger', coul: '#3FAF6B' }, { id: 'fin', nom: 'Finir', coul: '#9B5DE5' }];
  var COUL_CAT = {}; CATS.forEach(function (k) { COUL_CAT[k.id] = k.coul; });
  var GESTES = { tape: 'Tape vite !', glisse: 'Frotte en glissant !', tiens: 'Maintiens… relâche dans le vert !' };

  /* ---------- Les 30 étapes types (pictogramme dessiné + geste à faire en service) ---------- */
  function E(id, nom, court, cat, geste) { return { id: id, nom: nom, court: court, cat: cat, geste: geste }; }
  var ETAPES = [
    E('laver', 'Laver les légumes', 'Laver', 'prep', 'glisse'), E('eplucher', 'Éplucher', 'Éplucher', 'prep', 'glisse'),
    E('peser', 'Peser les ingrédients', 'Peser', 'prep', 'tape'), E('prechauffer', 'Préchauffer le four', 'Préchauffer', 'prep', 'tiens'),
    E('beurrer', 'Beurrer le moule', 'Beurrer', 'prep', 'glisse'), E('oeufs', 'Casser les œufs', 'Casser les œufs', 'prep', 'tape'),
    E('des', 'Couper en dés', 'Dés', 'coupe', 'tape'), E('rondelles', 'Couper en rondelles', 'Rondelles', 'coupe', 'tape'),
    E('emincer', 'Émincer', 'Émincer', 'coupe', 'glisse'), E('hacher', 'Hacher les herbes', 'Hacher', 'coupe', 'tape'),
    E('raper', 'Râper le fromage', 'Râper', 'coupe', 'glisse'), E('zester', 'Zester le citron', 'Zester', 'coupe', 'glisse'),
    E('revenir', 'Faire revenir', 'Faire revenir', 'cuis', 'glisse'), E('bouillir', 'Faire bouillir', 'Bouillir', 'cuis', 'tiens'),
    E('enfourner', 'Enfourner', 'Enfourner', 'cuis', 'tiens'), E('poeler', 'Cuire à la poêle', 'Poêler', 'cuis', 'tiens'),
    E('mijoter', 'Laisser mijoter', 'Mijoter', 'cuis', 'tiens'), E('griller', 'Griller', 'Griller', 'cuis', 'tiens'),
    E('melanger', 'Mélanger', 'Mélanger', 'mel', 'glisse'), E('fouetter', 'Fouetter', 'Fouetter', 'mel', 'tape'),
    E('petrir', 'Pétrir la pâte', 'Pétrir', 'mel', 'tape'), E('verser', 'Verser', 'Verser', 'mel', 'tiens'),
    E('incorporer', 'Incorporer doucement', 'Incorporer', 'mel', 'glisse'), E('mixer', 'Mixer', 'Mixer', 'mel', 'tiens'),
    E('assaisonner', 'Assaisonner', 'Assaisonner', 'fin', 'tape'), E('dresser', 'Dresser l\'assiette', 'Dresser', 'fin', 'tape'),
    E('decorer', 'Décorer', 'Décorer', 'fin', 'tape'), E('reposer', 'Laisser reposer', 'Reposer', 'fin', 'tiens'),
    E('refroidir', 'Mettre au frais', 'Au frais', 'fin', 'tiens'), E('servir', 'Servir', 'Servir', 'fin', 'tape')
  ];
  var PAR_ID = {}; ETAPES.forEach(function (x) { PAR_ID[x.id] = x; });
  var PAR_CAT = {}; CATS.forEach(function (k) { PAR_CAT[k.id] = ETAPES.filter(function (x) { return x.cat === k.id; }); });

  /* ---------- Les recettes du service (ordre juste, une seule façon logique de les ranger) ---------- */
  var RECETTES = [
    { nom: 'Omelette aux herbes', plat: 'poele', e: ['oeufs', 'fouetter', 'poeler', 'servir'] },
    { nom: 'Salade composée', plat: 'salade', e: ['laver', 'rondelles', 'assaisonner', 'dresser'] },
    { nom: 'Pain maison', plat: 'pain', e: ['peser', 'petrir', 'reposer', 'enfourner'] },
    { nom: 'Brochettes grillées', plat: 'poele', e: ['laver', 'des', 'griller', 'dresser'] },
    { nom: 'Ratatouille', plat: 'soupe', e: ['laver', 'des', 'revenir', 'mijoter', 'dresser'] },
    { nom: 'Mousse au chocolat', plat: 'dessert', e: ['oeufs', 'fouetter', 'incorporer', 'refroidir', 'decorer'] },
    { nom: 'Purée maison', plat: 'soupe', e: ['eplucher', 'des', 'bouillir', 'incorporer', 'servir'] },
    { nom: 'Gâteau au yaourt', plat: 'gateau', e: ['prechauffer', 'oeufs', 'melanger', 'verser', 'enfourner'] },
    { nom: 'Soupe de légumes', plat: 'soupe', e: ['laver', 'eplucher', 'des', 'bouillir', 'mixer', 'servir'] },
    { nom: 'Crêpes', plat: 'crepes', e: ['oeufs', 'melanger', 'fouetter', 'reposer', 'poeler', 'servir'] },
    { nom: 'Gâteau au chocolat', plat: 'gateau', e: ['prechauffer', 'beurrer', 'oeufs', 'melanger', 'enfourner', 'refroidir'] },
    { nom: 'Gratin de légumes', plat: 'tarte', e: ['eplucher', 'rondelles', 'beurrer', 'raper', 'enfourner', 'servir'] },
    { nom: 'Tarte au citron', plat: 'tarte', e: ['prechauffer', 'zester', 'oeufs', 'fouetter', 'enfourner', 'refroidir'] }
  ];
  var PLATS = [
    { id: 'soupe', nom: 'Soupe' }, { id: 'gateau', nom: 'Gâteau' }, { id: 'salade', nom: 'Salade' }, { id: 'tarte', nom: 'Tarte' },
    { id: 'crepes', nom: 'Crêpes' }, { id: 'poele', nom: 'Poêlée' }, { id: 'pain', nom: 'Pain' }, { id: 'dessert', nom: 'Dessert' }
  ];
  var NOM_SECRET = { soupe: 'Ma soupe secrète', gateau: 'Mon gâteau secret', salade: 'Ma salade secrète', tarte: 'Ma tarte secrète', crepes: 'Mes crêpes secrètes', poele: 'Ma poêlée secrète', pain: 'Mon pain secret', dessert: 'Mon dessert secret' };
  var CLIENTS = [
    { peau: '#F6C9A0', cheveux: '#5A3522', style: 'chapeau', habit: '#4FA3E8' },
    { peau: '#C98E62', cheveux: '#2B1B14', style: 'nattes', habit: '#F27A8A' },
    { peau: '#F2D3B3', cheveux: '#E59A3B', style: 'casquette', habit: '#3FAF6B' },
    { peau: '#8C5A3C', cheveux: '#1E1410', style: 'boucles', habit: '#9B7BE0' },
    { peau: '#E8B48A', cheveux: '#B8B2AA', style: 'chignon', habit: '#FF8A3D' }
  ];

  /* ---------- Rectangles touchables (≥ 54 px) ---------- */
  function R(x, y, w, h, v) { return { x: x, y: y, w: w, h: h, v: v }; }
  var B_GAUCHE = R(18, 470, 150, 56), B_DROITE = R(180, 470, 192, 56);
  var B_SERVICE = R(25, 440, 340, 112), B_CREA = R(25, 566, 340, 112);
  var B_SAUVE = R(24, 480, 166, 56), B_CMD = R(200, 480, 166, 56), B_PART = R(24, 546, 342, 56), B_NOUV = R(24, 612, 166, 56), B_MODE = R(200, 612, 166, 56);
  var B_PLAT = R(16, 68, 70, 92);
  var ZONE = R(14, 172, 362, 290);                                     // zone de travail des gestes
  function caseOrdre(i, n) { var h = n >= 6 ? 44 : 50; return R(24, 176 + i * (h + 4), 342, h); }
  function carteTas(i) { return R(16 + (i % 2) * 182, 556 + Math.floor(i / 2) * 64, 176, 58); }
  function onglet(i) { return R(16 + i * 72, 548, 70, 42); }
  function cellule(i) { return R(16 + (i % 3) * 120, 598 + Math.floor(i / 3) * 76, 116, 70); }
  function ligne(i) { return R(24, 174 + i * 36, 342, 33); }
  function dans(x, y, b) { return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h; }

  /* ---------- Petits outils ---------- */
  var cacheHex = {};
  function rvb(h) { if (!cacheHex[h]) { var n = parseInt(h.slice(1), 16); cacheHex[h] = [n >> 16, (n >> 8) & 255, n & 255]; } return cacheHex[h]; }
  function mix(a, b, t) { var x = rvb(a), y = rvb(b); t = t < 0 ? 0 : (t > 1 ? 1 : t); return 'rgb(' + Math.round(x[0] + (y[0] - x[0]) * t) + ',' + Math.round(x[1] + (y[1] - x[1]) * t) + ',' + Math.round(x[2] + (y[2] - x[2]) * t) + ')'; }
  function etoile(c, x, y, r, rot) { c.beginPath(); for (var i = 0; i < 10; i++) { var a = (rot || 0) - Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .48 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); }
  function rond(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); }
  function ell(c, x, y, rx, ry, rot, col) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 6.2832); c.fill(); }
  function rr(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function remp(c, x, y, w, h, r, col) { c.fillStyle = col; rr(c, x, y, w, h, r); c.fill(); }
  function trait(c, x1, y1, x2, y2, w, col) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
  function feuille(c, x, y, L, rot, col) { c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = col; c.beginPath(); c.moveTo(0, -L); c.quadraticCurveTo(L * .6, 0, 0, L); c.quadraticCurveTo(-L * .6, 0, 0, -L); c.fill(); c.restore(); }
  function aHote() { try { return (window.parent && window.parent !== window) || !!(window.FeuGameHost && window.FeuGameHost.postMessage); } catch (e) { return false; } }
  var MODE_URL = (function () { try { var m = new URLSearchParams(location.search).get('mode'); return m === 'creation' || m === 'service' ? m : ''; } catch (e) { return ''; } })();

  /* ---------- Ustensiles communs ---------- */
  function couteau(c, x, y, rot) { c.save(); c.translate(x, y); c.rotate(rot); remp(c, -2, -3, 18, 6, 3, '#6B4A2A'); c.fillStyle = '#C9D0D8'; c.beginPath(); c.moveTo(-2, -3); c.lineTo(-24, -3); c.quadraticCurveTo(-24, 4, -2, 4); c.closePath(); c.fill(); trait(c, -22, -2, -4, -2, 1, '#fff'); c.restore(); }
  function casserole(c, x, y, col) { remp(c, x - 16, y - 6, 32, 18, 5, '#9AA3AE'); trait(c, x + 16, y - 2, x + 26, y - 4, 4, '#6B4A2A'); ell(c, x, y - 6, 16, 4, 0, col || '#6FA9E0'); }
  function bol(c, x, y, col) { c.fillStyle = '#F2EDE6'; c.beginPath(); c.moveTo(x - 18, y - 4); c.quadraticCurveTo(x - 17, y + 14, x, y + 14); c.quadraticCurveTo(x + 17, y + 14, x + 18, y - 4); c.closePath(); c.fill(); ell(c, x, y - 4, 18, 5, 0, '#fff'); ell(c, x, y - 4, 15, 3.6, 0, col || '#F7E3B0'); trait(c, x - 16, y + 3, x + 16, y + 3, 2, '#3D7BF0'); }
  function four(c, x, y, chaud) { remp(c, x - 20, y - 16, 40, 32, 6, '#4A4F57'); remp(c, x - 15, y - 9, 30, 20, 4, chaud ? '#FF8A2A' : '#23272E'); if (chaud) { for (var i = 0; i < 3; i++) trait(c, x - 8 + i * 8, y + 6, x - 8 + i * 8 + 2, y - 4, 2, '#FFE07A'); } rond(c, x - 12, y - 13, 1.6, '#C9D0D8'); rond(c, x - 6, y - 13, 1.6, '#C9D0D8'); }
  function vapeur(c, x, y) { c.strokeStyle = 'rgba(160,170,180,.8)'; c.lineWidth = 2; c.lineCap = 'round'; for (var i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(x + i * 7, y); c.quadraticCurveTo(x + i * 7 + 4, y - 6, x + i * 7, y - 12); c.stroke(); } }

  /* ---------- Pictogramme d'une étape (centré, ≈ 48 px) ---------- */
  function picto(c, id) {
    var i;
    switch (id) {
      case 'laver': for (i = 0; i < 3; i++) { c.fillStyle = '#5FB5F0'; c.beginPath(); c.moveTo(-10 + i * 10, -18); c.quadraticCurveTo(-5 + i * 10, -8, -10 + i * 10, -6); c.quadraticCurveTo(-15 + i * 10, -8, -10 + i * 10, -18); c.fill(); } ell(c, 0, 10, 14, 8, -.3, '#3E9E3A'); ell(c, -4, 8, 6, 3, -.3, '#7CC46A'); break;
      case 'eplucher': c.fillStyle = '#FF8A1E'; c.beginPath(); c.moveTo(-14, -6); c.lineTo(10, -14); c.lineTo(14, 14); c.closePath(); c.fill(); c.strokeStyle = '#FFB35A'; c.lineWidth = 3; c.beginPath(); c.moveTo(-12, 4); c.quadraticCurveTo(-20, 14, -12, 20); c.stroke(); remp(c, 6, -20, 14, 6, 3, '#3D7BF0'); break;
      case 'peser': remp(c, -18, 4, 36, 14, 4, '#E6EBF0'); remp(c, -8, 8, 16, 7, 2, '#3A2418'); ell(c, 0, 0, 18, 4, 0, '#C9D0D8'); rond(c, -4, -6, 6, '#F5D27A'); rond(c, 6, -6, 5, '#E5412C'); break;
      case 'prechauffer': four(c, 0, 2, true); g0therm(c, 16, -14); break;
      case 'beurrer': ell(c, 0, 8, 20, 8, 0, '#9AA3AE'); ell(c, 0, 6, 16, 5, 0, '#C9D0D8'); remp(c, -6, -14, 16, 10, 2, '#FFE48A'); trait(c, -10, -2, 8, 2, 4, '#FFE48A'); break;
      case 'oeufs': ell(c, -6, 4, 9, 11, 0, '#F7E3C4'); c.strokeStyle = '#C9A57A'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-14, 2); c.lineTo(-10, -1); c.lineTo(-6, 3); c.lineTo(-2, -1); c.stroke(); ell(c, 10, 12, 9, 5, 0, '#fff'); rond(c, 10, 12, 4, '#FFB51E'); break;
      case 'des': remp(c, -18, 6, 36, 10, 3, '#E9B77C'); for (i = 0; i < 4; i++) remp(c, -14 + i * 8, -2 + (i % 2) * 2, 6, 6, 1.5, ['#E5412C', '#3E9E3A', '#FF8A1E', '#FFD23E'][i]); couteau(c, 10, -12, -.5); break;
      case 'rondelles': remp(c, -18, 6, 36, 10, 3, '#E9B77C'); for (i = 0; i < 3; i++) { rond(c, -10 + i * 10, 2, 5, '#3E8E3A'); rond(c, -10 + i * 10, 2, 3.6, '#E5F0BE'); } couteau(c, 12, -12, -.5); break;
      case 'emincer': remp(c, -18, 6, 36, 10, 3, '#E9B77C'); for (i = 0; i < 5; i++) trait(c, -14 + i * 6, -2, -12 + i * 6, 6, 2.4, '#A43C86'); couteau(c, 12, -12, -.5); break;
      case 'hacher': remp(c, -18, 6, 36, 10, 3, '#E9B77C'); for (i = 0; i < 9; i++) rond(c, -14 + (i * 7) % 28, 2 + (i % 3) * 1.5, 1.8, '#3E9E3A'); couteau(c, 8, -12, -.2); trait(c, 18, -16, 22, -20, 2, '#FFA500'); trait(c, 18, -10, 23, -11, 2, '#FFA500'); break;
      case 'raper': c.fillStyle = '#C9D0D8'; c.beginPath(); c.moveTo(-6, -18); c.lineTo(6, -18); c.lineTo(12, 14); c.lineTo(-12, 14); c.closePath(); c.fill(); for (i = 0; i < 4; i++) trait(c, -6, -10 + i * 6, 6, -10 + i * 6, 1.4, '#6B7480'); remp(c, -4, -24, 8, 7, 2, '#3A2418'); for (i = 0; i < 4; i++) trait(c, 12 + i * 3, 14, 14 + i * 3, 20, 2, '#FFD86B'); break;
      case 'zester': rond(c, -4, 4, 13, '#FFE36A'); ell(c, -8, 0, 4, 2.6, -.6, 'rgba(255,255,255,.5)'); remp(c, 4, -20, 6, 16, 2, '#3A2418'); trait(c, 7, -4, 9, 4, 3, '#C9D0D8'); for (i = 0; i < 3; i++) trait(c, 12 + i * 4, 6 + i * 2, 15 + i * 4, 10 + i * 2, 1.6, '#F5C821'); break;
      case 'revenir': c.fillStyle = '#3A3F47'; c.beginPath(); c.ellipse(0, 6, 20, 8, 0, 0, Math.PI); c.fill(); ell(c, 0, 6, 20, 6, 0, '#5A6068'); for (i = 0; i < 4; i++) rond(c, -10 + i * 7, 5, 3, ['#E9B66A', '#A43C86', '#E9B66A', '#3E9E3A'][i]); trait(c, 20, 6, 30, 4, 4, '#6B4A2A'); trait(c, -2, 2, 8, -18, 3, '#C68A4F'); break;
      case 'bouillir': casserole(c, 0, 6); for (i = 0; i < 4; i++) rond(c, -8 + i * 6, 0 - (i % 2) * 2, 2.4, '#fff'); vapeur(c, 0, -6); break;
      case 'enfourner': four(c, 0, 2, true); remp(c, -8, -2, 16, 6, 2, '#E3A452'); break;
      case 'poeler': c.fillStyle = '#3A3F47'; c.beginPath(); c.ellipse(-2, 6, 18, 8, 0, 0, Math.PI); c.fill(); ell(c, -2, 6, 18, 6, 0, '#5A6068'); ell(c, -2, 5, 11, 4, 0, '#F2C680'); trait(c, 16, 6, 28, 4, 4, '#6B4A2A'); vapeur(c, -2, -4); break;
      case 'mijoter': casserole(c, 0, 8, '#D9532C'); ell(c, 0, 2, 17, 4, 0, '#C9D0D8'); rond(c, 0, -2, 3, '#6B7480'); vapeur(c, 0, -8); break;
      case 'griller': for (i = 0; i < 5; i++) trait(c, -18 + i * 9, 14, -18 + i * 9, -2, 2.4, '#3A3F47'); trait(c, -20, 14, 20, 14, 3, '#3A3F47'); remp(c, -12, -6, 24, 10, 4, '#B8432A'); for (i = 0; i < 3; i++) trait(c, -8 + i * 8, -6, -4 + i * 8, 4, 2, '#5A2416'); for (i = 0; i < 3; i++) { c.fillStyle = '#FF8A2A'; c.beginPath(); c.moveTo(-10 + i * 10, 22); c.quadraticCurveTo(-6 + i * 10, 14, -10 + i * 10, 16); c.quadraticCurveTo(-14 + i * 10, 18, -10 + i * 10, 22); c.fill(); } break;
      case 'melanger': bol(c, 0, 8); trait(c, -4, 4, 10, -18, 3.4, '#C68A4F'); c.strokeStyle = '#D9A050'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(0, 4, 8, 2, 0, .3, 2.6); c.stroke(); break;
      case 'fouetter': bol(c, 0, 8, '#FFF1C8'); c.strokeStyle = '#9AA3AE'; c.lineWidth = 1.6; for (i = -1; i <= 1; i++) { c.beginPath(); c.ellipse(4 + i * 2, -6, 4 + Math.abs(i), 10, .4, 0, 6.28); c.stroke(); } trait(c, 10, -16, 16, -24, 3.4, '#3A2418'); break;
      case 'petrir': ell(c, 0, 6, 18, 11, 0, '#F3DCAB'); ell(c, -5, 2, 6, 3, -.3, 'rgba(255,255,255,.45)'); ell(c, -10, -8, 7, 5, .3, '#F6C9A0'); ell(c, 10, -8, 7, 5, -.3, '#F6C9A0'); break;
      case 'verser': c.save(); c.rotate(.6); remp(c, -8, -18, 16, 22, 4, '#E6EBF0'); remp(c, -6, -10, 12, 12, 2, '#F7EDD6'); c.restore(); trait(c, 8, -4, 8, 12, 3, '#F7EDD6'); ell(c, 4, 16, 12, 4, 0, '#9AA3AE'); break;
      case 'incorporer': bol(c, 0, 8, '#FFF6E8'); c.save(); c.translate(6, -6); c.rotate(.7); remp(c, -2, -14, 4, 16, 2, '#3A2418'); remp(c, -5, 0, 10, 10, 3, '#E2462F'); c.restore(); c.strokeStyle = '#E9C9A0'; c.lineWidth = 1.6; c.beginPath(); c.arc(-4, 4, 5, .3, 3.6); c.stroke(); break;
      case 'mixer': remp(c, -10, -6, 20, 26, 4, 'rgba(220,235,245,.9)'); remp(c, -9, 4, 18, 15, 3, '#9CC452'); remp(c, -12, 18, 24, 8, 3, '#3A3F47'); remp(c, -7, -12, 14, 7, 2, '#3A3F47'); trait(c, -4, 10, 4, 12, 1.6, '#fff'); break;
      case 'assaisonner': c.save(); c.rotate(-.5); remp(c, -6, -14, 12, 20, 4, '#fff'); c.strokeStyle = '#CCD3DA'; c.lineWidth = 1; rr(c, -6, -14, 12, 20, 4); c.stroke(); ell(c, 0, -14, 6, 5, 0, '#9AA3AE'); c.restore(); for (i = 0; i < 6; i++) rond(c, 2 + (i % 3) * 5, 8 + Math.floor(i / 3) * 6, 1.4, i % 2 ? '#3A2418' : '#E6E3DA'); break;
      case 'dresser': ell(c, 0, 8, 22, 9, 0, '#fff'); ell(c, 0, 8, 16, 6, 0, '#F6F0E8'); ell(c, -4, 4, 8, 5, 0, '#D98A3A'); rond(c, 6, 5, 3.4, '#3FAF6B'); rond(c, 8, 9, 2.6, '#E5412C'); feuille(c, -6, 0, 4, .4, '#3E9E3A'); break;
      case 'decorer': ell(c, 0, 10, 18, 7, 0, '#fff'); remp(c, -12, -6, 24, 16, 5, '#6B3A22'); remp(c, -12, -6, 24, 5, 3, '#FFFFFF'); rond(c, 0, -10, 4, '#E8375E'); feuille(c, 5, -12, 4, .9, '#3E9E3A'); for (i = 0; i < 3; i++) { c.fillStyle = '#FFD23F'; etoile(c, -18 + i * 18, -20 + (i % 2) * 4, 3.4, 0); c.fill(); } break;
      case 'reposer': c.fillStyle = '#E2A666'; c.beginPath(); c.moveTo(-12, -16); c.lineTo(12, -16); c.lineTo(2, 0); c.lineTo(12, 16); c.lineTo(-12, 16); c.lineTo(-2, 0); c.closePath(); c.fill(); c.fillStyle = '#FFE59A'; c.beginPath(); c.moveTo(-5, 12); c.lineTo(5, 12); c.lineTo(0, 4); c.fill(); trait(c, -14, -17, 14, -17, 3, '#8A5A35'); trait(c, -14, 17, 14, 17, 3, '#8A5A35'); break;
      case 'refroidir': remp(c, -14, -20, 28, 40, 5, '#E6F1FA'); trait(c, -14, -4, 14, -4, 2, '#A9C8E2'); trait(c, 8, -14, 8, -8, 2.4, '#A9C8E2'); trait(c, 8, 2, 8, 10, 2.4, '#A9C8E2'); c.strokeStyle = '#4D9DF0'; c.lineWidth = 2; for (i = 0; i < 3; i++) { var a = i * 1.047; c.beginPath(); c.moveTo(-4 + Math.cos(a) * 6, 8 + Math.sin(a) * 6); c.lineTo(-4 - Math.cos(a) * 6, 8 - Math.sin(a) * 6); c.stroke(); } break;
      case 'servir': ell(c, 0, 12, 22, 5, 0, '#C9D0D8'); c.fillStyle = '#E6EBF0'; c.beginPath(); c.moveTo(-18, 12); c.quadraticCurveTo(-18, -12, 0, -12); c.quadraticCurveTo(18, -12, 18, 12); c.closePath(); c.fill(); ell(c, -6, -2, 4, 8, .3, 'rgba(255,255,255,.7)'); rond(c, 0, -14, 3, '#9AA3AE'); break;
    }
  }
  function g0therm(c, x, y) { remp(c, x - 3, y - 10, 6, 18, 3, '#fff'); rond(c, x, y + 8, 5, '#E2462F'); trait(c, x, y + 4, x, y - 6, 2.4, '#E2462F'); }
  function icone(c, id, x, y, k) { c.save(); c.translate(x, y); c.scale(k, k); picto(c, id); c.restore(); }
  /* Petit dessin d'un plat terminé (création libre et résultat). */
  function platFini(c, id, x, y, k) {
    c.save(); c.translate(x, y); c.scale(k, k);
    ell(c, 0, 14, 34, 9, 0, 'rgba(60,30,10,.15)');
    switch (id) {
      case 'soupe': c.fillStyle = '#F3E9DC'; c.beginPath(); c.moveTo(-30, -2); c.quadraticCurveTo(-28, 20, 0, 20); c.quadraticCurveTo(28, 20, 30, -2); c.closePath(); c.fill(); ell(c, 0, -2, 30, 9, 0, '#fff'); ell(c, 0, -2, 26, 7, 0, '#F08A3A'); rond(c, -6, -3, 2.6, '#3FAF6B'); rond(c, 8, -1, 2.4, '#fff'); break;
      case 'gateau': remp(c, -26, -14, 52, 28, 6, '#6B3A22'); remp(c, -26, -14, 52, 8, 4, '#FFFFFF'); for (var i = 0; i < 4; i++) rond(c, -18 + i * 12, -16, 3.4, '#E8375E'); break;
      case 'salade': ell(c, 0, 4, 30, 14, 0, '#fff'); for (i = 0; i < 6; i++) feuille(c, -16 + i * 6, 0 + (i % 2) * 4, 9, i * .9, i % 2 ? '#4FAF46' : '#7FD36A'); rond(c, 10, 2, 4, '#E2462F'); rond(c, -8, 6, 3.6, '#E2462F'); break;
      case 'tarte': ell(c, 0, 4, 30, 13, 0, '#D9A050'); ell(c, 0, 2, 25, 10, 0, '#FFE36A'); for (i = 0; i < 5; i++) ell(c, -14 + i * 7, 2, 4, 2, .4, '#FFF3B0'); break;
      case 'crepes': for (i = 0; i < 4; i++) ell(c, 0, 10 - i * 5, 28 - i, 8, 0, i % 2 ? '#F2C680' : '#E8B26A'); remp(c, -6, -14, 12, 6, 2, '#FFE48A'); break;
      case 'poele': c.fillStyle = '#3A3F47'; c.beginPath(); c.ellipse(0, 4, 30, 12, 0, 0, Math.PI); c.fill(); ell(c, 0, 4, 30, 10, 0, '#5A6068'); for (i = 0; i < 6; i++) rond(c, -18 + i * 7, 3 + (i % 2) * 2, 4, ['#E5412C', '#3E9E3A', '#FFD23E', '#FF8A1E', '#A43C86', '#3E9E3A'][i]); trait(c, 30, 4, 44, 0, 5, '#6B4A2A'); break;
      case 'pain': ell(c, 0, 2, 30, 14, 0, '#C98A44'); ell(c, 0, -1, 28, 11, 0, '#E3A452'); for (i = 0; i < 3; i++) trait(c, -14 + i * 12, -6, -8 + i * 12, 4, 2.4, '#F6D2A0'); break;
      case 'dessert': c.fillStyle = 'rgba(225,238,246,.95)'; c.beginPath(); c.moveTo(-22, -6); c.quadraticCurveTo(-20, 12, 0, 12); c.quadraticCurveTo(20, 12, 22, -6); c.closePath(); c.fill(); rond(c, -8, -8, 9, '#F7C1D0'); rond(c, 8, -8, 9, '#FFF1C8'); rond(c, 0, -16, 9, '#C79BE6'); rond(c, 2, -26, 3.4, '#E8375E'); remp(c, -3, 12, 6, 8, 2, '#D9E6EE'); break;
    }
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
    if (cl.style === 'chapeau') { remp(c, -r * .62, -r * 1.55, r * 1.24, r * .7, r * .3, '#fff'); rond(c, -r * .35, -r * 1.55, r * .38, '#fff'); rond(c, r * .3, -r * 1.6, r * .42, '#fff'); c.fillStyle = '#E9E2D6'; c.fillRect(-r * .62, -r * .95, r * 1.24, r * .14); }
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
    d.mur = c.createLinearGradient(0, 0, 0, 560); d.mur.addColorStop(0, '#F4ECFF'); d.mur.addColorStop(1, '#F9DEC6');
    d.plan = c.createLinearGradient(0, 530, 0, 760); d.plan.addColorStop(0, '#6E4A9E'); d.plan.addColorStop(1, '#4E3278');
    d.orange = c.createLinearGradient(0, 0, 0, 56); d.orange.addColorStop(0, '#FFB24A'); d.orange.addColorStop(1, '#FF8A1E');
    d.vert = c.createLinearGradient(0, 0, 0, 56); d.vert.addColorStop(0, '#55C985'); d.vert.addColorStop(1, '#2FA35E');
    d.parchemin = c.createLinearGradient(0, 160, 0, 470); d.parchemin.addColorStop(0, '#FFF6E2'); d.parchemin.addColorStop(1, '#F7E6C4');
    g.s.gr = d;
  }
  function fond(g, c) {
    var s = g.s, i;
    c.fillStyle = s.gr.mur; c.fillRect(0, 0, 390, 560);
    c.fillStyle = 'rgba(255,255,255,.4)';                                        // carreaux en losange
    for (var j = 0; j < 14; j++) for (i = 0; i < 9; i++) if ((i + j) % 2) { c.save(); c.translate(i * 46 + (j % 2) * 23, j * 40); c.rotate(.785); c.fillRect(-12, -12, 24, 24); c.restore(); }
    // étagère d'ustensiles suspendus
    trait(c, 20, 136, 370, 136, 4, '#8A5A35');
    if (s.phase === 'mode' || s.phase === 'commande') {
      for (i = 0; i < 5; i++) { var ux = 50 + i * 72, osc = Math.sin(s.horloge * 1.5 + i) * .06; c.save(); c.translate(ux, 136); c.rotate(osc); trait(c, 0, 0, 0, 14, 2, '#8A5A35'); c.translate(0, 34); c.scale(.8, .8); picto(c, ['fouetter', 'melanger', 'poeler', 'raper', 'servir'][i]); c.restore(); }
    }
    c.fillStyle = s.gr.plan; c.fillRect(0, 540, 390, 220);
    c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(0, 540, 390, 5);
  }
  function carte(g, c, x, y, w, h, r, col) {
    c.save(); c.shadowColor = 'rgba(40,20,60,.24)'; c.shadowBlur = 14; c.shadowOffsetY = 5;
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
  /* Une carte d'étape : liseré de sa famille, pictogramme, nom (numéro facultatif). */
  function carteEtape(g, c, b, id, o) {
    o = o || {}; var e = PAR_ID[id], col = COUL_CAT[e.cat];
    c.save();
    if (o.ombre !== false) { c.shadowColor = 'rgba(40,20,60,.22)'; c.shadowBlur = o.leve ? 18 : 6; c.shadowOffsetY = o.leve ? 8 : 3; }
    remp(c, b.x, b.y, b.w, b.h, 14, o.fond || '#FFFFFF'); c.restore();
    remp(c, b.x, b.y, 8, b.h, 4, col);
    if (o.etat) { c.strokeStyle = o.etat === 'ok' ? P.vert : P.rouge; c.lineWidth = 3; rr(c, b.x + 1, b.y + 1, b.w - 2, b.h - 2, 13); c.stroke(); }
    var k = Math.min(.8, b.h / 60), px = b.x + 16 + 22 * k;
    if (o.num) { rond(c, b.x + 26, b.y + b.h / 2, 13, col); g.texte(c, String(o.num), b.x + 26, b.y + b.h / 2 + 1, { taille: 14, couleur: '#fff' }); px = b.x + 58 + 6 * k; }
    rond(c, px, b.y + b.h / 2, 22 * k, mix(col, '#FFFFFF', .85)); icone(c, id, px, b.y + b.h / 2, .95 * k);
    g.texte(c, o.long ? e.nom : e.court, px + 26 * k + 6, b.y + b.h / 2 + 1, { taille: o.taille || 14, couleur: P.brun, align: 'left' });
  }

  /* ---------- Commande, notation, création ---------- */
  function ticket(g) {
    var s = g.s, pool = RECETTES.filter(function (r) { return r.nom !== s.derniere && (s.n <= 2 ? r.e.length === 4 : (s.n <= 4 ? r.e.length <= 5 : true)); });
    var r = g.pick(pool); s.derniere = r.nom;
    var ordre = r.e.slice(), tas = g.melange(ordre); var essais = 0;
    while (tas.join() === ordre.join() && essais++ < 10) tas = g.melange(ordre);       // jamais déjà rangé
    return { nom: r.nom, plat: r.plat, ordre: ordre, tas: tas };
  }
  /* Note de l'ordre (0→1) : moitié bonnes places, moitié bons enchaînements (A puis B). */
  function noteOrdre(t, cases) {
    var n = t.ordre.length, places = 0, liens = 0, i;
    for (i = 0; i < n; i++) if (cases[i] != null && t.tas[cases[i]] === t.ordre[i]) places++;
    for (i = 0; i < n - 1; i++) { var a = cases[i] != null ? t.tas[cases[i]] : null, b = cases[i + 1] != null ? t.tas[cases[i + 1]] : null; if (a && b && t.ordre.indexOf(b) === t.ordre.indexOf(a) + 1) liens++; }
    return { places: places, n: n, v: .5 * places / n + .5 * liens / (n - 1) };
  }
  function noter(g) {
    var s = g.s, t = s.ticket, o = s.ordreNote, ge = 0;
    s.notesGestes.forEach(function (v) { ge += v; }); ge = s.notesGestes.length ? ge / s.notesGestes.length : 0;
    var q = Math.round(60 * o.v + 40 * ge);
    var rap = g.clamp(1 - (s.dureeRangement - 3) / 12, 0, 1), mult = .6 + .6 * rap;
    return { q: q, places: o.places, n: o.n, gestes: Math.round(ge * 100), mult: mult, pts: Math.round(q * mult), et: q >= 90 ? 3 : (q >= 65 ? 2 : (q > 0 ? 1 : 0)), donne: false };
  }
  function composition(g) {
    var s = g.s, pl = PLATS[s.platLibre];
    return { type: 'recette', nom: NOM_SECRET[pl.id], plat: pl.nom.toLowerCase(), etapes: s.libre.map(function (id, i) { return { ordre: i + 1, id: id, nom: PAR_ID[id].nom, famille: PAR_ID[id].cat }; }), nb_etapes: s.libre.length, cree_le: new Date().toISOString() };
  }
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
  function nouvelleRecette(g) {
    var s = g.s; s.n++; g.niveau = Math.min(8, s.n); s.res = null; s.drag = null;
    if (s.mode === 'service') {
      s.ticket = ticket(g); s.client = CLIENTS[(s.n - 1 + s.decal) % CLIENTS.length];
      s.cases = s.ticket.ordre.map(function () { return null; }); s.anim = {}; s.notesGestes = []; va(g, 'commande');
    } else { s.ticket = null; s.libre = []; s.onglet = 0; va(g, 'atelier'); }
  }
  function va(g, phase) { var s = g.s; s.phase = phase; s.tp = 0; if (phase === 'ordre') s.debutRangement = s.horloge; }
  function choisirMode(g, m) { var s = g.s; s.mode = m; s.n = 0; s.chrono = DUREE; s.affiche = ''; g.son('niveau'); nouvelleRecette(g); if (m === 'creation') g.centre('Création libre'); }
  function placer(g, i, k) {                    // carte i du tas → case k (échange si occupée)
    var s = g.s, avant = s.cases.indexOf(i);
    if (avant >= 0) s.cases[avant] = null;
    if (s.cases[k] != null && avant >= 0) s.cases[avant] = s.cases[k];
    s.cases[k] = i; s.anim[k] = s.horloge; s.aide.ordre = false;
    g.son('pop'); var b = caseOrdre(k, s.cases.length); g.eclats(b.x + 30, b.y + b.h / 2, ['#FFE066', '#fff'], 5, 90); g.vibre(6);
  }
  function verifier(g) {
    var s = g.s; if (s.cases.indexOf(null) >= 0) { g.flotte('Range toutes les étapes !', CX, 300, '#fff', 19); g.son('mal'); return; }
    s.dureeRangement = s.horloge - s.debutRangement; s.ordreNote = noteOrdre(s.ticket, s.cases);
    var o = s.ordreNote; g.son(o.places === o.n ? 'super' : (o.places >= o.n / 2 ? 'bien' : 'mal'));
    if (o.places === o.n) { g.eclats(CX, 300, ['#FFE066', '#55C985', '#fff'], 24, 240); g.flotte('Ordre parfait !', CX, 250, '#FFE066', 26); }
    else g.flotte(o.places + ' / ' + o.n + ' bien placées', CX, 250, '#fff', 22);
    va(g, 'verif');
  }
  function lanceGeste(g, k) {
    var s = g.s, id = s.ticket.ordre[k], e = PAR_ID[id];
    s.geste = { k: k, id: id, type: e.geste, t0: s.horloge, taps: 0, dist: 0, jauge: 0, tient: false, fini: false, note: 0, vz: g.rnd(.58, .7), vw: Math.max(.08, .14 - .008 * g.niveau) };
    va(g, 'geste');
  }
  function finGeste(g, note) {
    var s = g.s, G = s.geste; if (G.fini) return; G.fini = true; G.note = g.clamp(note, 0, 1); G.tFin = s.horloge; s.notesGestes.push(G.note);
    var mot = G.note >= .9 ? 'Parfait !' : (G.note >= .6 ? 'Bien !' : (G.note > .2 ? 'Bof…' : 'Raté'));
    g.flotte(mot, CX, 300, G.note >= .6 ? '#FFE066' : '#FFB0A0', 28); g.son(G.note >= .9 ? 'super' : (G.note >= .6 ? 'bien' : 'mal'));
    if (G.note >= .6) g.eclats(CX, 320, ['#FFE066', '#FF8A3D', '#fff'], 14, 200);
    s.aide.geste = false;
  }
  function valideAtelier(g) {
    var s = g.s; if (s.libre.length < 2) { g.flotte('Ajoute au moins 2 étapes', CX, 300, '#fff', 19); g.son('mal'); return; }
    va(g, 'creation-fin'); g.son('super'); g.eclats(CX, 300, ['#55C985', '#FFE066', '#fff'], 26, 260);
  }

  /* ---------- Scènes ---------- */
  function rayons(g, c, x, y, col, n) { c.save(); c.translate(x, y); c.rotate(g.s.horloge * .3); c.fillStyle = col; for (var i = 0; i < n; i++) { c.rotate(Math.PI * 2 / n); c.beginPath(); c.moveTo(0, 0); c.lineTo(-20, -230); c.lineTo(20, -230); c.closePath(); c.fill(); } c.restore(); }
  function livre(g, c, x, y, k) {                 // le carnet de recettes fermé par un cadenas en forme de cœur
    c.save(); c.translate(x, y); c.scale(k, k); c.rotate(Math.sin(g.s.horloge * 1.2) * .04);
    remp(c, -80, -100, 160, 200, 14, P.violetF); remp(c, -76, -104, 152, 200, 14, P.violet);
    remp(c, 64, -100, 16, 200, 6, '#F7E6C4'); for (var i = 0; i < 6; i++) trait(c, 66, -88 + i * 34, 78, -88 + i * 34, 1.4, '#D9C29A');
    c.strokeStyle = '#FFD23F'; c.lineWidth = 3; rr(c, -64, -92, 124, 176, 10); c.stroke();
    g.texte(c, 'Recettes', -2, -60, { taille: 22, couleur: '#FFE59A' });
    g.texte(c, 'secrètes', -2, -36, { taille: 18, couleur: '#FFE59A', gras: false });
    remp(c, 50, -18, 34, 40, 8, '#FFD23F'); c.strokeStyle = '#E2A516'; c.lineWidth = 5; c.beginPath(); c.arc(67, -18, 10, Math.PI, 0); c.stroke();
    c.fillStyle = '#B07A0A'; c.beginPath(); c.moveTo(67, 8); c.bezierCurveTo(57, 0, 60, -10, 67, -4); c.bezierCurveTo(74, -10, 77, 0, 67, 8); c.fill();
    icone(c, 'fouetter', -10, 30, 1.3);
    c.restore();
  }
  function sceneMode(g, c) {
    var s = g.s, a = g.ease.back(Math.min(1, s.tp / .5));
    rayons(g, c, CX, 270, 'rgba(155,93,229,.18)', 12);
    livre(g, c, CX, 290, .95 * a);
    g.texte(c, 'La Recette Secrète', CX, 100, { taille: 36, couleur: '#fff', contour: P.violetF, epaisseur: 8 });
    carte(g, c, 30, 402, 330, 32, 16, 'rgba(255,255,255,.9)');
    g.texte(c, 'Que veux-tu faire ?', CX, 418, { taille: 18, couleur: P.brun });
    cartMode(g, c, B_SERVICE, 'Le service', 'Retrouve l\'ordre des recettes · 1 min 30', '#FF8A3D', 0);
    cartMode(g, c, B_CREA, 'Création libre', 'Écris ta propre recette', '#3FAF6B', 1);
    if (s.aide.mode && s.tp > 1.2) main(g, c, B_SERVICE.x + 290, B_SERVICE.y + 70, (s.horloge * 1.3) % 1);
  }
  function cartMode(g, c, b, titre, sous, coul, k) {
    var s = g.s, ab = g.ease.back(g.clamp((s.tp - .15 - k * .12) / .4, 0, 1)), pr = s.presse === b && s.horloge - s.presseT < .15;
    c.save(); c.translate(b.x + b.w / 2, b.y + b.h / 2 + (pr ? 3 : 0)); c.scale(ab, ab); c.translate(-(b.x + b.w / 2), -(b.y + b.h / 2));
    c.fillStyle = mix(coul, '#000000', .25); rr(c, b.x, b.y + 6, b.w, b.h, 24); c.fill();
    carte(g, c, b.x, b.y, b.w, b.h, 24);
    c.fillStyle = coul; rr(c, b.x, b.y, 12, b.h, 6); c.fill();
    rond(c, b.x + 64, b.y + b.h / 2, 40, mix(coul, '#FFFFFF', .75));
    if (k === 0) client(g, c, b.x + 64, b.y + b.h / 2 + 4, 26, CLIENTS[4], 1, s.horloge); else icone(c, 'decorer', b.x + 64, b.y + b.h / 2 + 2, 1.3);
    g.texte(c, titre, b.x + 118, b.y + 42, { taille: 24, couleur: P.brun, align: 'left' });
    g.texte(c, sous, b.x + 118, b.y + 72, { taille: 13, couleur: P.doux, align: 'left', gras: false });
    c.fillStyle = coul; c.beginPath(); c.moveTo(b.x + b.w - 30, b.y + b.h / 2 - 10); c.lineTo(b.x + b.w - 18, b.y + b.h / 2); c.lineTo(b.x + b.w - 30, b.y + b.h / 2 + 10); c.closePath(); c.fill();
    c.restore();
  }
  function sceneCommande(g, c) {
    var s = g.s, a = g.ease.out(Math.min(1, s.tp / .45)), ab = g.ease.back(Math.min(1, s.tp / .5)), t = s.ticket;
    var cy = 480 + (1 - a) * 120;
    c.fillStyle = s.client.habit; c.beginPath(); c.ellipse(CX, cy + 150, 100, 96, 0, 0, 6.28); c.fill();
    client(g, c, CX, cy, 78, s.client, 1, s.horloge);
    c.save(); c.translate(CX, 270); c.scale(.6 + .4 * ab, .6 + .4 * ab); c.globalAlpha = Math.min(1, .3 + a);
    carte(g, c, -165, -110, 330, 200, 28);
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-16, 88); c.lineTo(0, 112); c.lineTo(16, 88); c.closePath(); c.fill();
    g.texte(c, 'Oh non ! Ma recette est toute mélangée…', 0, -84, { taille: 15, couleur: P.doux, gras: false });
    g.texte(c, t.nom, 0, -54, { taille: 24, couleur: P.brun });
    platFini(c, t.plat, -80, 18, 1);
    g.texte(c, t.ordre.length + ' étapes', 40, 2, { taille: 20, couleur: P.violet });
    g.texte(c, 'à remettre dans l\'ordre', 40, 26, { taille: 14, couleur: P.doux, gras: false });
    c.restore();
  }
  function sceneOrdre(g, c) {
    var s = g.s, t = s.ticket, n = t.ordre.length, i, verif = s.phase === 'verif';
    remp(c, 14, 168, 362, 296, 22, 'rgba(255,255,255,.5)');
    for (i = 0; i < n; i++) {
      var b = caseOrdre(i, n), ci = s.cases[i];
      if (ci == null) {
        remp(c, b.x, b.y, b.w, b.h, 14, 'rgba(122,79,208,.08)'); c.setLineDash([6, 5]); c.strokeStyle = 'rgba(122,79,208,.45)'; c.lineWidth = 2; rr(c, b.x + 2, b.y + 2, b.w - 4, b.h - 4, 12); c.stroke(); c.setLineDash([]);
        rond(c, b.x + 26, b.y + b.h / 2, 13, 'rgba(122,79,208,.25)'); g.texte(c, String(i + 1), b.x + 26, b.y + b.h / 2 + 1, { taille: 14, couleur: P.violet });
        if (s.drag && s.drag.bouge && dans(s.drag.x, s.drag.y, b)) { c.strokeStyle = P.orange; c.lineWidth = 3; rr(c, b.x, b.y, b.w, b.h, 14); c.stroke(); }
      } else {
        var ap = s.anim[i] != null ? Math.min(1, (s.horloge - s.anim[i]) / .25) : 1, et = null, dx = 0;
        if (verif) { et = t.tas[ci] === t.ordre[i] ? 'ok' : 'ko'; if (et === 'ko' && s.tp < .6) dx = Math.sin(s.tp * 40) * 4; }
        c.save(); c.translate(b.x + b.w / 2 + dx, b.y + b.h / 2); c.scale(.9 + .1 * g.ease.back(ap), .9 + .1 * g.ease.back(ap)); c.translate(-(b.x + b.w / 2), -(b.y + b.h / 2));
        carteEtape(g, c, b, t.tas[ci], { num: i + 1, etat: et, long: true, taille: 15 }); c.restore();
        if (et) { rond(c, b.x + b.w - 22, b.y + b.h / 2, 11, et === 'ok' ? P.vert : P.rouge); g.texte(c, et === 'ok' ? '✓' : '✗', b.x + b.w - 22, b.y + b.h / 2 + 1, { taille: 13, couleur: '#fff' }); }
      }
    }
    if (s.aide.ordre && s.tp > .8 && s.phase === 'ordre') {                // la main montre la première étape
      var k = t.tas.indexOf(t.ordre[0]), cb = carteTas(k); if (s.cases.indexOf(k) < 0) main(g, c, cb.x + 120, cb.y + 34, (s.horloge * 1.4) % 1);
    }
  }
  function sceneGeste(g, c) {
    var s = g.s, G = s.geste, e = PAR_ID[G.id], col = COUL_CAT[e.cat], h = s.horloge, age = h - G.t0, ab = g.ease.back(Math.min(1, age / .35));
    remp(c, 14, 168, 362, 296, 24, s.gr.parchemin);
    c.strokeStyle = mix(col, '#FFFFFF', .4); c.lineWidth = 3; rr(c, 14, 168, 362, 296, 24); c.stroke();
    g.texte(c, 'Étape ' + (G.k + 1) + ' / ' + s.ticket.ordre.length + ' · ' + e.nom, CX, 192, { taille: 17, couleur: P.brun });
    var sc = 2.6 * ab, wob = 0;
    if (G.type === 'tape') sc *= 1 + .12 * Math.max(0, 1 - (h - (G.dernierTap || -9)) / .15);
    if (G.type === 'glisse') wob = Math.sin(G.dist * .05) * .15;
    if (G.type === 'tiens' && G.tient) wob = Math.sin(h * 30) * .03;
    c.save(); c.translate(CX, 312); c.rotate(wob); rond(c, 0, 0, 72 * ab, mix(col, '#FFFFFF', .82)); c.scale(sc, sc); picto(c, G.id); c.restore();
    if (G.fini) return;
    g.texte(c, GESTES[G.type], CX, 424, { taille: 18, couleur: col, contour: '#fff', epaisseur: 4 });
    var lim = 3.6, reste = g.clamp(1 - age / lim, 0, 1);
    remp(c, 44, 442, 302, 8, 4, 'rgba(0,0,0,.08)'); remp(c, 44, 442, 302 * reste, 8, 4, reste < .3 ? P.rouge : col);
    if (G.type === 'tape') { for (var i = 0; i < 6; i++) rond(c, CX - 75 + i * 30, 392, 9, i < G.taps ? P.vert : 'rgba(0,0,0,.1)'); }
    if (G.type === 'glisse') { var pr = g.clamp(G.dist / 500, 0, 1); remp(c, 70, 386, 250, 12, 6, 'rgba(0,0,0,.08)'); remp(c, 70, 386, 250 * pr, 12, 6, P.vert);
      if (s.aide.geste) { var hx = CX + Math.sin(h * 5) * 90; main(g, c, hx, 330, 0); } }
    if (G.type === 'tiens') {                                                // jauge verticale à droite
      var jx = 330, jy = 230, jh = 160;
      remp(c, jx - 12, jy, 24, jh, 12, 'rgba(0,0,0,.1)');
      remp(c, jx - 12, jy + jh * (1 - G.vz - G.vw), 24, jh * 2 * G.vw, 6, 'rgba(63,175,107,.55)');
      remp(c, jx - 9, jy + jh * (1 - G.jauge), 18, jh * G.jauge, 9, G.jauge > G.vz + G.vw ? P.rouge : P.orange);
      if (s.aide.geste && !G.tient) main(g, c, CX, 330, (h * 1.2) % 1);
    }
    if (G.type === 'tape' && s.aide.geste && G.taps < 2) main(g, c, CX + 40, 340, (h * 3) % 1);
  }
  function sceneResultat(g, c) {
    var s = g.s, r = s.res, i, a = g.ease.back(Math.min(1, s.tp / .45));
    rayons(g, c, CX, 320, 'rgba(255,224,102,' + (r.et >= 2 ? .45 : .2) + ')', 12);
    platFini(c, s.ticket.plat, CX, 340, 2.6 * (.85 + .15 * a));
    for (i = 0; i < 3; i++) {
      var te = g.clamp((s.tp - .25 - i * .2) / .3, 0, 1), ex = CX + (i - 1) * 66, ey = 220 - (i === 1 ? 10 : 0);
      c.fillStyle = 'rgba(90,40,10,.15)'; etoile(c, ex, ey + 4, 28, (i - 1) * .2); c.fill(); c.fillStyle = '#F1E4D6'; etoile(c, ex, ey, 28, (i - 1) * .2); c.fill();
      if (i < r.et && te > 0) { var ke = g.ease.back(te); c.fillStyle = '#F2A516'; etoile(c, ex, ey + 3, 28 * ke, (i - 1) * .2); c.fill(); c.fillStyle = '#FFD23F'; etoile(c, ex, ey, 28 * ke, (i - 1) * .2); c.fill(); }
    }
  }
  function sceneAtelier(g, c) {
    var s = g.s, i;
    remp(c, 14, 168, 362, 296, 22, s.gr.parchemin);
    if (!s.libre.length) { g.texte(c, 'Touche les étapes en bas', CX, 290, { taille: 18, couleur: P.doux }); g.texte(c, 'pour écrire ta recette, dans l\'ordre.', CX, 316, { taille: 14, couleur: P.doux, gras: false }); if (s.aide.atelier) { var cb = cellule(0); main(g, c, cb.x + 80, cb.y + 44, (s.horloge * 1.4) % 1); } }
    for (i = 0; i < s.libre.length; i++) {
      var b = ligne(i), ap = s.animL[i] != null ? Math.min(1, (s.horloge - s.animL[i]) / .25) : 1;
      c.save(); c.globalAlpha = .4 + .6 * ap; carteEtape(g, c, R(b.x, b.y, b.w - 84, b.h), s.libre[i], { num: i + 1, long: true, taille: 13, ombre: false }); c.restore();
      if (i > 0) { remp(c, b.x + b.w - 78, b.y + 1, 36, b.h - 2, 10, '#EDE3FF'); g.texte(c, '▲', b.x + b.w - 60, b.y + b.h / 2 + 1, { taille: 14, couleur: P.violet }); }
      remp(c, b.x + b.w - 38, b.y + 1, 36, b.h - 2, 10, '#FFE4DE'); g.texte(c, '✕', b.x + b.w - 20, b.y + b.h / 2 + 1, { taille: 14, couleur: P.rouge });
    }
  }
  function sceneCreationFin(g, c) {
    var s = g.s, a = g.ease.back(Math.min(1, s.tp / .45)), i, n = s.libre.length;
    rayons(g, c, CX, 300, 'rgba(85,201,133,.22)', 12);
    remp(c, 30, 172, 330, 296, 22, s.gr.parchemin);
    platFini(c, PLATS[s.platLibre].id, CX, 222, 1.4 * a);
    var h = Math.min(30, 210 / n);
    for (i = 0; i < n; i++) { var y = 264 + i * h; rond(c, 58, y, 10, COUL_CAT[PAR_ID[s.libre[i]].cat]); g.texte(c, String(i + 1), 58, y + 1, { taille: 11, couleur: '#fff' }); icone(c, s.libre[i], 86, y, .5); g.texte(c, PAR_ID[s.libre[i]].nom, 106, y + 1, { taille: 14, couleur: P.brun, align: 'left' }); }
  }

  /* ---------- Bandeau du haut ---------- */
  function carteHaut(g, c) {
    var s = g.s, t = s.ticket;
    carte(g, c, 12, 64, 366, 100, 24);
    if (!t) {
      var pl = PLATS[s.platLibre];
      remp(c, B_PLAT.x + 4, 72, 62, 84, 16, '#F2EAFF'); platFini(c, pl.id, B_PLAT.x + 35, 106, .8);
      g.texte(c, s.phase === 'atelier' ? 'changer ▾' : pl.nom, B_PLAT.x + 35, 142, { taille: 11, couleur: P.violet });
      g.texte(c, NOM_SECRET[pl.id], 100, 94, { taille: 19, couleur: P.brun, align: 'left' });
      g.texte(c, s.libre.length ? s.libre.length + ' étape' + (s.libre.length > 1 ? 's' : '') + ' sur ' + MAX_ETAPES + ' au plus' : 'Aucune étape pour l\'instant', 100, 120, { taille: 14, couleur: '#3FAF6B', align: 'left' });
      g.texte(c, 'Touche le plat pour en changer', 100, 142, { taille: 12, couleur: P.doux, align: 'left', gras: false });
      return;
    }
    rond(c, 44, 114, 28, '#F2EAFF'); client(g, c, 44, 118, 20, s.client, s.phase === 'resultat' ? (s.res.et >= 2 ? 2 : (s.res.et === 1 ? 0 : 1)) : 1, s.horloge);
    g.texte(c, t.nom, 84, 92, { taille: 19, couleur: P.brun, align: 'left' });
    var ph = s.phase, sous = ph === 'ordre' ? 'Remets les étapes dans l\'ordre' : (ph === 'verif' ? 'Vérification…' : (ph === 'geste' ? 'Prépare chaque étape' : 'Recette terminée'));
    g.texte(c, sous, 84, 118, { taille: 14, couleur: P.doux, align: 'left', gras: false });
    var n = t.ordre.length; for (var i = 0; i < n; i++) { var fait = ph === 'resultat' || (ph === 'geste' && i < s.geste.k + (s.geste.fini ? 1 : 0)); rond(c, 92 + i * 22, 144, 7, fait ? P.vert : (ph === 'geste' && i === s.geste.k ? P.orange : '#E6DEF2')); }
    if (s.mode === 'service') {
      var fr = s.chrono / DUREE; c.strokeStyle = '#F1E4D6'; c.lineWidth = 5; c.beginPath(); c.arc(354, 88, 13, 0, 6.28); c.stroke();
      c.strokeStyle = s.chrono <= 10 ? P.rouge : P.orange; c.beginPath(); c.arc(354, 88, 13, -1.571, -1.571 + fr * 6.283); c.stroke();
    }
  }

  /* ---------- Panneau du bas ---------- */
  function panneau(g, c) {
    var s = g.s, t = s.ticket, i, ph = s.phase;
    if (ph === 'ordre' || ph === 'verif') {
      var plein = s.cases.indexOf(null) < 0, vide = s.cases.every(function (x) { return x == null; });
      bouton(g, c, B_GAUCHE, '↶ Défaire', { coul: 'blanc', inactif: vide, taille: 18 });
      bouton(g, c, B_DROITE, 'Vérifier ▸', { coul: plein ? 'orange' : 'blanc', inactif: !plein });
      carte(g, c, 8, 540, 374, 214, 24);
      for (i = 0; i < t.tas.length; i++) {
        var b = carteTas(i), pose = s.cases.indexOf(i) >= 0;
        if (pose || (s.drag && s.drag.i === i && s.drag.bouge)) { remp(c, b.x, b.y, b.w, b.h, 14, '#F2ECF8'); c.setLineDash([5, 5]); c.strokeStyle = '#D6C8EC'; c.lineWidth = 2; rr(c, b.x + 2, b.y + 2, b.w - 4, b.h - 4, 12); c.stroke(); c.setLineDash([]); continue; }
        var ap = g.ease.back(g.clamp(s.tp * 3 - i * .15, 0, 1));
        c.save(); c.translate(b.x + b.w / 2, b.y + b.h / 2); c.scale(ap, ap); c.translate(-(b.x + b.w / 2), -(b.y + b.h / 2));
        carteEtape(g, c, b, t.tas[i], { taille: 14 }); c.restore();
      }
      if (plein && ph === 'ordre') { g.texte(c, 'Toutes les étapes sont rangées.', CX, 630, { taille: 17, couleur: P.violet }); g.texte(c, 'Touche une case pour la changer, ou vérifie !', CX, 656, { taille: 13, couleur: P.doux, gras: false }); }
      if (s.drag && s.drag.bouge) { var d = s.drag; carteEtape(g, c, R(d.x - 88, d.y - 29, 176, 58), t.tas[d.i], { taille: 14, leve: true }); }
    } else if (ph === 'geste') {
      carte(g, c, 8, 540, 374, 214, 24);
      g.texte(c, 'Recette : ' + t.nom, CX, 566, { taille: 15, couleur: P.doux });
      for (i = 0; i < t.ordre.length; i++) {
        var lb = R(24 + (i % 2) * 176, 586 + Math.floor(i / 2) * 52, 166, 46), k2 = s.geste.k, fait = i < k2 || (i === k2 && s.geste.fini);
        c.save(); c.globalAlpha = i > k2 ? .5 : 1; carteEtape(g, c, lb, t.ordre[i], { num: i + 1, taille: 13, ombre: false, fond: i === k2 && !s.geste.fini ? '#FFF1DE' : '#FFFFFF' }); c.restore();
        if (fait) { var nt = s.notesGestes[i]; rond(c, lb.x + lb.w - 16, lb.y + lb.h / 2, 10, nt >= .6 ? P.vert : (nt > .2 ? P.orange : P.rouge)); g.texte(c, nt >= .6 ? '✓' : '~', lb.x + lb.w - 16, lb.y + lb.h / 2 + 1, { taille: 12, couleur: '#fff' }); }
      }
    } else if (ph === 'resultat') {
      var r = s.res; carte(g, c, 12, 544, 366, 204, 26);
      var dit = r.et === 3 ? 'C\'est exactement ma recette, merci !' : (r.et === 2 ? 'Merci, c\'est presque ça !' : 'Merci… ce n\'était pas tout à fait ça.');
      g.texte(c, dit, CX, 568, { taille: 15, couleur: P.brun });
      var lignes = [['Bien placées', r.places + ' / ' + r.n], ['Gestes', r.gestes + ' %'], ['Rapidité', '× ' + r.mult.toFixed(1).replace('.', ',')]];
      for (i = 0; i < lignes.length; i++) { g.texte(c, lignes[i][0], 40, 610 + i * 30, { taille: 15, couleur: P.doux, align: 'left', gras: false }); g.texte(c, lignes[i][1], 220, 610 + i * 30, { taille: 15, couleur: P.brun, align: 'right' }); }
      c.fillStyle = '#FFE9B0'; rr(c, 240, 620, 120, 68, 24); c.fill(); g.texte(c, '+' + r.pts, 300, 648, { taille: 32, couleur: P.orangeF }); g.texte(c, 'points', 300, 674, { taille: 12, couleur: P.doux, gras: false });
    } else if (ph === 'atelier') {
      bouton(g, c, B_GAUCHE, '↶ Retirer', { coul: 'blanc', inactif: !s.libre.length, taille: 18 });
      bouton(g, c, B_DROITE, 'Terminer ▸', { coul: s.libre.length >= 2 ? 'orange' : 'blanc', inactif: s.libre.length < 2 });
      carte(g, c, 8, 540, 374, 214, 24);
      for (i = 0; i < CATS.length; i++) {
        var o = onglet(i), act = s.onglet === i;
        remp(c, o.x, o.y, o.w, o.h, 14, act ? CATS[i].coul : '#F3EDF7');
        g.texte(c, CATS[i].nom, o.x + o.w / 2, o.y + o.h / 2 + 1, { taille: 12.5, couleur: act ? '#fff' : P.brun });
      }
      var liste = PAR_CAT[CATS[s.onglet].id];
      for (i = 0; i < liste.length; i++) {
        var ce = cellule(i), et = liste[i], deja = s.libre.indexOf(et.id) >= 0;
        remp(c, ce.x + 2, ce.y + 2, ce.w - 4, ce.h - 4, 14, deja ? '#EAF7EF' : '#FBF8FD');
        rond(c, ce.x + ce.w / 2, ce.y + 26, 22, mix(CATS[s.onglet].coul, '#FFFFFF', .85)); icone(c, et.id, ce.x + ce.w / 2, ce.y + 26, .78);
        g.texte(c, et.court, ce.x + ce.w / 2, ce.y + 58, { taille: 12, couleur: P.brun, gras: false });
        if (deja) { rond(c, ce.x + ce.w - 14, ce.y + 14, 8, P.vert); g.texte(c, '✓', ce.x + ce.w - 14, ce.y + 14.5, { taille: 10, couleur: '#fff' }); }
      }
    } else if (ph === 'creation-fin') {
      bouton(g, c, B_SAUVE, 'Sauvegarder', { coul: 'vert', taille: 18 });
      bouton(g, c, B_CMD, 'Commander', { coul: 'orange', taille: 18 });
      bouton(g, c, B_PART, 'Partager sur Cocuisinage', { coul: 'bleu', taille: 18 });
      bouton(g, c, B_NOUV, '↻ Rejouer', { coul: 'blanc', taille: 18 });
      bouton(g, c, B_MODE, 'Changer de mode', { coul: 'blanc', taille: 16 });
      carte(g, c, 12, 684, 366, 64, 20, 'rgba(255,255,255,.92)');
      g.texte(c, NOM_SECRET[PLATS[s.platLibre].id] + ' · ' + s.libre.length + ' étapes', CX, 716, { taille: 15, couleur: P.brun });
    }
  }
  function toast(g, c) {
    var s = g.s, t = s.toast; if (!t) return; var age = s.horloge - t.t0; if (age > 2.4) { s.toast = null; return; }
    var a = age < .2 ? age / .2 : (age > 2 ? 1 - (age - 2) / .4 : 1);
    c.save(); c.globalAlpha = a; c.font = '800 15px "Baloo 2", system-ui, sans-serif'; var w = Math.min(360, c.measureText(t.txt).width + 36);
    c.fillStyle = 'rgba(15,26,35,.88)'; rr(c, CX - w / 2, 178 - (1 - a) * 10, w, 40, 20); c.fill();
    g.texte(c, t.txt, CX, 198 - (1 - a) * 10, { taille: 15 }); c.restore();
  }

  /* ---------- Définition du jeu ---------- */
  FeuGame.define(SLUG, {
    titre: 'La Recette Secrète',
    genre: 'Réflexion',
    accroche: 'Remets les étapes dans l\'ordre, cuisine d\'un geste… ou écris ta propre recette !',
    regles: [
      'Touche ou glisse les cartes pour remettre les étapes de la recette dans l\'ordre.',
      'Vérifie, puis fais chaque étape : tape, glisse ou maintiens selon la consigne.',
      'Plus l\'ordre est juste et les gestes précis, plus le client est content.'
    ],
    duree: 0,                 // le chrono du service (1 min 30) est géré par le jeu : la création libre n'en a pas
    vies: 0,
    paliers: [250, 450, 850],

    debut: function (g) {
      g.s = {
        mode: null, phase: 'mode', tp: 0, horloge: 0, n: 0, decal: g.irnd(0, 4), chrono: DUREE, affiche: '',
        ticket: null, client: CLIENTS[0], res: null, cases: [], anim: {}, drag: null, geste: null, notesGestes: [], ordreNote: null, derniere: '',
        dureeRangement: 0, debutRangement: 0, libre: [], animL: {}, platLibre: 0, onglet: 0,
        presse: null, presseT: -9, toast: null, envoyes: [],
        aide: { mode: true, ordre: true, geste: true, atelier: true }, gr: g.s && g.s.gr || null
      };
      g.centre('');
      if (g.etat === 'jeu') { if (MODE_URL) choisirMode(g, MODE_URL); }
      else g.s.tp = 2;
    },

    avance: function (g, dt) {
      var s = g.s; s.tp += dt;
      if (s.mode === 'service' && s.phase !== 'mode') {
        s.chrono -= dt;
        var sec = Math.max(0, Math.ceil(s.chrono)), aff = 'Recette ' + s.n + ' · ' + Math.floor(sec / 60) + ':' + (sec % 60 < 10 ? '0' : '') + (sec % 60);
        if (aff !== s.affiche) { s.affiche = aff; g.centre(aff); if (sec <= 5 && sec > 0) g.son('tic'); }
        if (s.chrono <= 0) { g.centre(''); g.termine(true); return; }
      }
      if (s.phase === 'commande' && s.tp > (s.n === 1 ? 2.4 : 1.8)) va(g, 'ordre');
      else if (s.phase === 'verif' && s.tp > 1.3) lanceGeste(g, 0);
      else if (s.phase === 'geste') {
        var G = s.geste, age = s.horloge - G.t0;
        if (!G.fini) {
          if (G.type === 'tiens' && G.tient) { G.jauge += dt / 1.5; if (G.jauge >= 1) { G.jauge = 1; G.tient = false; finGeste(g, .15); } else if (Math.floor(G.jauge * 10) !== Math.floor((G.jauge - dt / 1.5) * 10)) g.son('tic'); }
          if (!G.fini && age > 3.6) {                                    // temps écoulé : on garde ce qui a été fait
            if (G.type === 'tape') finGeste(g, G.taps / 6 * .7);
            else if (G.type === 'glisse') finGeste(g, G.dist / 500 * .7);
            else finGeste(g, 0);
          }
        } else if (s.horloge - G.tFin > .55) {
          if (G.k + 1 < s.ticket.ordre.length) lanceGeste(g, G.k + 1);
          else { s.res = noter(g); va(g, 'resultat'); g.son(s.res.et >= 3 ? 'super' : 'bien'); if (s.res.et >= 2) g.eclats(CX, 300, ['#FFE066', '#FF8A3D', '#55C985', '#fff'], 30, 280); }
        }
      } else if (s.phase === 'resultat') {
        if (!s.res.donne && s.tp > .55) { s.res.donne = true; if (s.res.pts > 0) { g.gagne(s.res.pts); g.son('piece'); g.eclats(300, 650, ['#FFE066', '#FF8A3D'], 10, 150); } }
        if (s.tp > 2.4) nouvelleRecette(g);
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
      if (ph === 'ordre' || ph === 'verif') sceneOrdre(g, c);
      else if (ph === 'geste') sceneGeste(g, c);
      else if (ph === 'resultat') sceneResultat(g, c);
      else if (ph === 'atelier') sceneAtelier(g, c);
      else if (ph === 'creation-fin') sceneCreationFin(g, c);
      panneau(g, c); carteHaut(g, c); toast(g, c);
    },

    appui: function (g, x, y) {
      var s = g.s, ph = s.phase, i, n;
      if (ph === 'mode') {
        if (s.tp < .3) return;
        if (dans(x, y, B_SERVICE)) { appuie(g, B_SERVICE); s.aide.mode = false; choisirMode(g, 'service'); }
        else if (dans(x, y, B_CREA)) { appuie(g, B_CREA); s.aide.mode = false; choisirMode(g, 'creation'); }
        return;
      }
      if (ph === 'commande') { if (s.tp > .6) va(g, 'ordre'); return; }
      if (ph === 'ordre') {
        n = s.cases.length;
        for (i = 0; i < s.ticket.tas.length; i++) if (s.cases.indexOf(i) < 0 && dans(x, y, carteTas(i))) { s.drag = { i: i, x: x, y: y, x0: x, y0: y, bouge: false }; g.son('tap'); return; }
        for (i = 0; i < n; i++) if (s.cases[i] != null && dans(x, y, caseOrdre(i, n))) { s.cases[i] = null; g.son('tap'); return; }     // toucher une case : la carte retourne au tas
        if (dans(x, y, B_GAUCHE)) { for (i = n - 1; i >= 0; i--) if (s.cases[i] != null) { appuie(g, B_GAUCHE); s.cases[i] = null; return; } return; }
        if (dans(x, y, B_DROITE)) { appuie(g, B_DROITE); verifier(g); return; }
        return;
      }
      if (ph === 'geste') {
        var G = s.geste; if (G.fini || !dans(x, y, R(0, 160, 390, 380))) return;
        if (G.type === 'tape') { G.taps++; G.dernierTap = s.horloge; g.son('pop'); g.eclats(x, y, [COUL_CAT[PAR_ID[G.id].cat], '#fff'], 4, 90); if (G.taps >= 6) finGeste(g, (s.horloge - G.t0) < 2.2 ? 1 : .85); }
        else if (G.type === 'tiens') { G.tient = true; G.jauge = 0; g.son('souffle'); }
        else if (G.type === 'glisse') { G.px = x; G.py = y; }
        return;
      }
      if (ph === 'atelier') {
        if (dans(x, y, B_PLAT)) { s.platLibre = (s.platLibre + 1) % PLATS.length; g.son('pop'); g.eclats(51, 110, '#C79BE6', 6, 100); return; }
        if (y >= 548 && y <= 590) { for (i = 0; i < CATS.length; i++) if (dans(x, y, onglet(i))) { s.onglet = i; g.son('tap'); return; } }
        if (y >= 596) {
          var liste = PAR_CAT[CATS[s.onglet].id];
          for (i = 0; i < liste.length; i++) if (dans(x, y, cellule(i))) {
            if (s.libre.length >= MAX_ETAPES) { g.flotte('8 étapes au plus', CX, 300, '#fff', 19); g.son('mal'); return; }
            s.libre.push(liste[i].id); s.animL[s.libre.length - 1] = s.horloge; s.aide.atelier = false; g.son('pop'); var ce = cellule(i); g.eclats(ce.x + ce.w / 2, ce.y + 26, CATS[s.onglet].coul, 6, 100); return;
          }
          return;
        }
        if (dans(x, y, B_GAUCHE)) { if (s.libre.length) { appuie(g, B_GAUCHE); s.libre.pop(); } return; }
        if (dans(x, y, B_DROITE)) { appuie(g, B_DROITE); valideAtelier(g); return; }
        for (i = 0; i < s.libre.length; i++) {
          var b = ligne(i);
          if (dans(x, y, R(b.x + b.w - 40, b.y, 40, b.h))) { s.libre.splice(i, 1); s.animL = {}; g.son('tap'); return; }
          if (i > 0 && dans(x, y, R(b.x + b.w - 80, b.y, 40, b.h))) { var tmp = s.libre[i - 1]; s.libre[i - 1] = s.libre[i]; s.libre[i] = tmp; s.animL[i - 1] = s.horloge; g.son('pop'); return; }
        }
        return;
      }
      if (ph === 'creation-fin') {
        if (s.tp < .4) return;
        var act = dans(x, y, B_SAUVE) ? ['sauvegarder', B_SAUVE] : dans(x, y, B_CMD) ? ['commander', B_CMD] : dans(x, y, B_PART) ? ['partager-cocuisinage', B_PART] : null;
        if (act) {
          appuie(g, act[1]); envoie(g, act[0]); s.envoyes.push(act[0]); g.son('caisse'); g.eclats(act[1].x + act[1].w / 2, act[1].y, ['#FFE066', '#fff', '#55C985'], 12, 160);
          var relie = aHote();
          s.toast = { t0: s.horloge, txt: act[0] === 'sauvegarder' ? 'Recette sauvegardée !' : (act[0] === 'commander' ? (relie ? 'Recette envoyée au restaurant !' : 'Pas d\'application reliée : recette gardée ici') : (relie ? 'Recette prête à partager sur Cocuisinage !' : 'Pas d\'application reliée : recette gardée ici')) };
          if (!relie && act[0] !== 'sauvegarder') envoie(g, 'sauvegarder');
          return;
        }
        if (dans(x, y, B_NOUV)) { appuie(g, B_NOUV); nouvelleRecette(g); g.son('niveau'); return; }
        if (dans(x, y, B_MODE)) { appuie(g, B_MODE); s.mode = null; s.phase = 'mode'; s.tp = 0; g.centre(''); return; }
      }
    },
    glisse: function (g, x, y) {
      var s = g.s;
      if (s.phase === 'ordre' && s.drag) { s.drag.x = x; s.drag.y = y; if (g.dist(x, y, s.drag.x0, s.drag.y0) > 14) s.drag.bouge = true; return; }
      if (s.phase === 'geste' && s.geste.type === 'glisse' && !s.geste.fini && s.geste.px != null) {
        var G = s.geste, d = g.dist(x, y, G.px, G.py); G.dist += d; G.px = x; G.py = y;
        if (Math.floor(G.dist / 80) !== Math.floor((G.dist - d) / 80)) { g.son('souffle'); g.eclats(x, y, [COUL_CAT[PAR_ID[G.id].cat], '#fff'], 3, 70); }
        if (G.dist >= 500) finGeste(g, (s.horloge - G.t0) < 2.6 ? 1 : .85);
      }
    },
    relache: function (g, x, y) {
      var s = g.s, i;
      if (s.phase === 'ordre' && s.drag) {
        var d = s.drag, n = s.cases.length; s.drag = null;
        if (d.bouge) { for (i = 0; i < n; i++) if (dans(x, y, caseOrdre(i, n))) { placer(g, d.i, i); return; } return; }
        var libre = s.cases.indexOf(null); if (libre >= 0) placer(g, d.i, libre);           // simple toucher : première case libre
        return;
      }
      if (s.phase === 'geste') {
        var G = s.geste;
        if (G.type === 'tiens' && G.tient && !G.fini) { G.tient = false; var ec = Math.abs(G.jauge - G.vz); finGeste(g, ec <= G.vw ? 1 : Math.max(0, 1 - (ec - G.vw) * 4)); }
        if (G.type === 'glisse') G.px = null;
      }
    },
    touche: function (g, x, y) {               // clavier (espace / entrée) : vérifier
      var s = g.s; if (s.phase === 'ordre' && x === g.W / 2 && y === g.H / 2) verifier(g);
    }
  });
})();
