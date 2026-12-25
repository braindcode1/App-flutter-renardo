/*
 * Pizza Creator — FoodEatUp Game
 * Deux façons de jouer, choisies après « Jouer » (ou par ?mode=service / ?mode=creation dans l'adresse) :
 *  - Le service (1 min 30) : un client commande une pizza (pâte, taille, base, 3 à 5 garnitures en quantité).
 *    On choisit la pâte et la taille, on étale la sauce, on pose les garnitures au doigt, on enfourne et on sort
 *    la pizza quand elle est dorée. Note sur 100 : commande 35, quantités 35, répartition 15, cuisson 15,
 *    multipliée par la rapidité (×0,6 à ×1,2). Jamais d'échec : une pizza ratée rapporte seulement moins.
 *  - Création libre (sans chrono, sans points) : on compose sa pizza parmi 50 garnitures végétariennes.
 *    À la fin, la composition peut être envoyée à l'hôte (sauvegarder, commander, partager) par message :
 *    window.parent.postMessage et window.FeuGameHost.postMessage, au même format que le socle
 *    ({source:'feu-game', type:'creation', action, slug, creation}). Aucun appel réseau dans le jeu.
 *    « Sauvegarder » garde aussi la pizza dans localStorage (clé feu_creations, 20 dernières).
 */
(function () {
  'use strict';

  var SLUG = 'pizza-creator', CX = 195, PY = 318, DUREE = 90, MAX_PIECES = 90;
  var RT = { S: 88, M: 106, L: 124 };                                  // rayon de la pizza selon la taille
  var NOM_TAILLE = { S: 'Petite', M: 'Moyenne', L: 'Grande' };
  var NOM_PATE = { fine: 'Pâte fine', epaisse: 'Pâte épaisse' };
  var BASES = {
    tomate: { nom: 'Tomate', c: '#D9432C', f: '#B7321F' },
    creme: { nom: 'Crème', c: '#F7EBD2', f: '#E2CFA8' },
    pesto: { nom: 'Pesto', c: '#9CC452', f: '#7FA83C' }
  };
  var P = { creme: '#FFF8EE', brun: '#3A2418', bois: '#E9B77C', boisF: '#C68A4F', orange: '#FF8A3D', orangeF: '#D9631C', jaune: '#FFC94A',
    vert: '#3FAF6B', vertF: '#2A8650', rouge: '#E2462F', bleu: '#3D7BF0', gris: '#B9AFA5', encre: '#5A3A28' };
  var CATS = [{ id: 'fromage', nom: 'Fromages' }, { id: 'legume', nom: 'Légumes' }, { id: 'fruit', nom: 'Fruits' }, { id: 'herbe', nom: 'Herbes' }, { id: 'finition', nom: 'Finitions' }];

  /* ---------- Les 50 garnitures végétariennes (forme dessinée + couleurs + quantité demandée en commande) ---------- */
  function I(id, nom, cat, f, c, q, d) { return { id: id, nom: nom, cat: cat, f: f, c: c, q: q || [3, 6], d: d || '' }; }
  var ING = [
    I('mozzarella', 'Mozzarella', 'fromage', 'disque', ['#FFFDF6', '#EFE6D2']),
    I('burrata', 'Burrata', 'fromage', 'boule', ['#FFFFFF', '#E8E1D4'], [1, 2]),
    I('chevre', 'Chèvre', 'fromage', 'chevre', ['#FBF8F1', '#D7D0C2']),
    I('emmental', 'Emmental', 'fromage', 'triangle', ['#FFE48A', '#E9C255'], [3, 5], 'trous'),
    I('cheddar', 'Cheddar', 'fromage', 'rape', ['#FFA43A', '#E07F16']),
    I('parmesan', 'Parmesan', 'fromage', 'copeau', ['#F6E3A8', '#D9BF74']),
    I('bleu', 'Fromage bleu', 'fromage', 'cube', ['#F4F1E8', '#DCD6C6'], [3, 5], 'veines'),
    I('feta', 'Feta', 'fromage', 'cube', ['#FFFFFF', '#E6E3DA']),
    I('ricotta', 'Ricotta', 'fromage', 'flocon', ['#FFFFFF', '#EEE8DC'], [2, 4]),
    I('raclette', 'Raclette', 'fromage', 'carre', ['#FFD86B', '#EDB83F'], [2, 4]),
    I('tomate', 'Tomate', 'legume', 'rondelle', ['#E5412C', '#F26A52', '#FFE07A'], [3, 6], 'pepins'),
    I('tomate-cerise', 'Tomate cerise', 'legume', 'demi', ['#E8352A', '#FF7A63', '#FFE38A']),
    I('champignon', 'Champignon', 'legume', 'champi', ['#EBD8BF', '#BD9A74']),
    I('poivron-rouge', 'Poivron rouge', 'legume', 'laniere', ['#E0322B', '#FF8A80']),
    I('poivron-vert', 'Poivron vert', 'legume', 'laniere', ['#3A9D3E', '#8FDB86']),
    I('oignon', 'Oignon rouge', 'legume', 'anneau', ['#A43C86', '#E9B6DA']),
    I('olive-noire', 'Olive noire', 'legume', 'olive', ['#2E2530', '#6A5A6E']),
    I('olive-verte', 'Olive verte', 'legume', 'olive', ['#7FA43A', '#C2DB7E']),
    I('mais', 'Maïs', 'legume', 'grains', ['#FFD23E', '#FFF0A0']),
    I('courgette', 'Courgette', 'legume', 'rondelle', ['#3E8E3A', '#E5F0BE', '#C9DE95'], [3, 6], 'coeur'),
    I('ananas', 'Ananas', 'fruit', 'triangle', ['#FFD34E', '#F0A92B'], [3, 5], 'lignes'),
    I('figue', 'Figue', 'fruit', 'demi', ['#7A3A72', '#E57A8C', '#FFD6A8']),
    I('poire', 'Poire', 'fruit', 'tranche', ['#F7EFC4', '#B8C94A']),
    I('pomme', 'Pomme', 'fruit', 'tranche', ['#FFF4D6', '#D8323A'], [3, 5], 'croissant'),
    I('raisin', 'Raisin', 'fruit', 'grains', ['#8E4BB8', '#C79BE6'], [3, 5], 'gros'),
    I('myrtille', 'Myrtille', 'fruit', 'grains', ['#3D4FB5', '#8C9BEA'], [3, 5], 'gros'),
    I('mangue', 'Mangue', 'fruit', 'cube', ['#FFAA2B', '#FFD07A']),
    I('peche', 'Pêche', 'fruit', 'tranche', ['#FFC47A', '#F07A4A']),
    I('framboise', 'Framboise', 'fruit', 'baie', ['#E8375E', '#FF8BA5']),
    I('abricot', 'Abricot', 'fruit', 'demi', ['#F7941D', '#FFC067', '#FFE1A6']),
    I('basilic', 'Basilic', 'herbe', 'feuille', ['#2F9A47', '#7AD08A']),
    I('roquette', 'Roquette', 'herbe', 'roquette', ['#4F9E2E', '#9BD86E']),
    I('origan', 'Origan', 'herbe', 'paillettes', ['#5E7D2C', '#93B04C'], [2, 4]),
    I('persil', 'Persil', 'herbe', 'persil', ['#2E8B3E', '#6CC66F']),
    I('ciboulette', 'Ciboulette', 'herbe', 'brins', ['#3F9E4A', '#86D58A']),
    I('thym', 'Thym', 'herbe', 'brindille', ['#5F8A4E', '#9BBE84'], [2, 4], 'petit'),
    I('romarin', 'Romarin', 'herbe', 'brindille', ['#3F6B47', '#86A98D'], [2, 4], 'aiguille'),
    I('menthe', 'Menthe', 'herbe', 'feuille', ['#43B86A', '#A6E8B8'], [3, 5], 'dent'),
    I('epinard', 'Épinard', 'herbe', 'feuille', ['#1F6B36', '#5FA872'], [2, 4], 'grand'),
    I('coriandre', 'Coriandre', 'herbe', 'roquette', ['#63B84C', '#B6E79C'], [3, 5], 'rond'),
    I('huile', 'Huile d\'olive', 'finition', 'filet', ['#E5BE2A', '#FFF0A0'], [1, 3]),
    I('miel', 'Miel', 'finition', 'filet', ['#E99A1B', '#FFD27A'], [1, 3]),
    I('balsamique', 'Crème balsamique', 'finition', 'filet', ['#4A2618', '#8A5642'], [1, 3]),
    I('pignons', 'Pignons', 'finition', 'grains', ['#F2DDB0', '#FFF6E0'], [3, 5], 'long'),
    I('noix', 'Noix', 'finition', 'noix', ['#B8834D', '#8A5A2E']),
    I('sesame', 'Sésame', 'finition', 'grains', ['#F3E6C4', '#FFFFFF'], [2, 4], 'mini'),
    I('ail', 'Ail', 'finition', 'ail', ['#FBF5E4', '#E3D6B4']),
    I('capres', 'Câpres', 'finition', 'grains', ['#6E8B35', '#A9C46A'], [3, 5]),
    I('oeuf', 'Œuf', 'finition', 'oeuf', ['#FFFFFF', '#FFB51E'], [1, 2]),
    I('piment', 'Piment doux', 'finition', 'paillettes', ['#E5352B', '#FF8A3D'], [2, 4])
  ];
  var PAR_ID = {}; ING.forEach(function (x) { PAR_ID[x.id] = x; });
  var COURT = { 'tomate-cerise': 'T. cerise', 'poivron-rouge': 'Poivron r.', 'poivron-vert': 'Poivron v.', 'olive-noire': 'Olive n.', 'olive-verte': 'Olive v.', bleu: 'Bleu', huile: 'Huile', balsamique: 'Balsamique', piment: 'Piment', oignon: 'Oignon' };
  function court(ing) { return COURT[ing.id] || ing.nom; }
  var CLIENTS = [
    { peau: '#F6C9A0', cheveux: '#5A3522', style: 'chapeau', habit: '#4FA3E8' },
    { peau: '#C98E62', cheveux: '#2B1B14', style: 'nattes', habit: '#F27A8A' },
    { peau: '#F2D3B3', cheveux: '#E59A3B', style: 'casquette', habit: '#3FAF6B' },
    { peau: '#8C5A3C', cheveux: '#1E1410', style: 'boucles', habit: '#9B7BE0' }
  ];

  /* ---------- Rectangles touchables (≥ 54 px) ---------- */
  function R(x, y, w, h, v) { return { x: x, y: y, w: w, h: h, v: v }; }
  var B_CONT = R(115, 470, 160, 56), B_RETIRER = R(18, 470, 150, 56), B_FOUR = R(180, 470, 192, 56), B_SORTIR = R(60, 650, 270, 66);
  var B_PATE = [R(30, 578, 160, 54, 'fine'), R(200, 578, 160, 54, 'epaisse')];
  var B_TAILLE = [R(30, 664, 106, 54, 'S'), R(142, 664, 106, 54, 'M'), R(254, 664, 106, 54, 'L')];
  var B_SAUCE = [R(30, 584, 102, 126, 'tomate'), R(144, 584, 102, 126, 'creme'), R(258, 584, 102, 126, 'pesto')];
  var B_SERVICE = R(25, 440, 340, 112), B_CREA = R(25, 566, 340, 112);
  var B_SAUVE = R(24, 480, 166, 56), B_CMD = R(200, 480, 166, 56), B_PART = R(24, 546, 342, 56), B_NOUV = R(24, 612, 166, 56), B_MODE = R(200, 612, 166, 56);
  function onglet(i) { return R(16 + i * 72, 548, 70, 42); }
  function cellule(i) { return R(16 + (i % 5) * 72, 598 + Math.floor(i / 5) * 74, 70, 68); }
  function dans(x, y, b) { return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h; }

  /* ---------- Petits outils ---------- */
  var cacheHex = {};
  function rvb(h) { if (!cacheHex[h]) { var n = parseInt(h.slice(1), 16); cacheHex[h] = [n >> 16, (n >> 8) & 255, n & 255]; } return cacheHex[h]; }
  function mix(a, b, t) { var x = rvb(a), y = rvb(b); t = t < 0 ? 0 : (t > 1 ? 1 : t); return 'rgb(' + Math.round(x[0] + (y[0] - x[0]) * t) + ',' + Math.round(x[1] + (y[1] - x[1]) * t) + ',' + Math.round(x[2] + (y[2] - x[2]) * t) + ')'; }
  function etoile(c, x, y, r, rot) { c.beginPath(); for (var i = 0; i < 10; i++) { var a = (rot || 0) - Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .48 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); }
  function rond(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); }
  function aHote() { try { return (window.parent && window.parent !== window) || !!(window.FeuGameHost && window.FeuGameHost.postMessage); } catch (e) { return false; } }
  var MODE_URL = (function () { try { var m = new URLSearchParams(location.search).get('mode'); return m === 'creation' || m === 'service' ? m : ''; } catch (e) { return ''; } })();
  // Bord de sauce irrégulier, calculé une seule fois.
  var BORD = []; for (var bi = 0; bi < 28; bi++) BORD.push(.94 + .06 * Math.sin(bi * 2.7) * Math.cos(bi * 1.3));

  /* ---------- Dessin d'une garniture (centrée, taille ≈ 26 px à l'échelle 1) ---------- */
  function piece(c, ing) {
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

  /* ---------- Dessin de la pizza ----------
     o = { taille, pate, base, sauce (0→1 étalée), pieces, cuit (0→1), h (horloge) } */
  function couleurPate(cuit) {
    if (cuit < .62) return mix('#F3DCAB', '#E3A452', cuit / .62);
    return mix('#E3A452', '#6C3B1E', (cuit - .78) / .22);
  }
  function pizza(g, c, x, y, k, o) {
    var t = o.taille || 'M', R0 = RT[t], cr = o.pate === 'epaisse' ? 18 : 9, sR = R0 - cr, cuit = o.cuit || 0, i;
    c.save(); c.translate(x, y); c.scale(k, k); if (o.rot) c.rotate(o.rot);
    var cp = couleurPate(cuit);
    rond(c, 0, 5, R0, 'rgba(90,50,20,.22)');
    rond(c, 0, 0, R0, cp);
    if (o.pate === 'epaisse') {                                                         // bord gonflé
      c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, R0 - 7, 3.5, 5.6); c.stroke();
      c.strokeStyle = 'rgba(120,60,20,.18)'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, R0 - cr + 1, 0, 6.28); c.stroke();
    } else { c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, R0 - 4, 3.6, 5.4); c.stroke(); }
    if (cuit > .3) { c.fillStyle = 'rgba(110,55,20,' + Math.min(.55, (cuit - .3)) + ')'; for (i = 0; i < 9; i++) { var a = i * .7 + .3; rond(c, Math.cos(a) * (R0 - cr * .5), Math.sin(a) * (R0 - cr * .5), 2.6 + (i % 3), c.fillStyle); } }
    rond(c, 0, 0, sR, mix('#F7E4BC', '#EDC68A', cuit));
    // sauce au bord irrégulier, qui s'étale en spirale
    if (o.base && o.sauce > 0) {
      var bs = BASES[o.base], rs = (sR - 3) * g.ease.out(Math.min(1, o.sauce));
      c.fillStyle = mix(bs.c, bs.f, cuit * .8); c.beginPath();
      for (i = 0; i < BORD.length; i++) { var an = i / BORD.length * 6.2832, rr = rs * BORD[i]; if (i) c.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); else c.moveTo(Math.cos(an) * rr, Math.sin(an) * rr); }
      c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,255,255,.14)'; c.beginPath(); c.ellipse(-rs * .3, -rs * .35, rs * .38, rs * .16, -.5, 0, 6.28); c.fill();
    }
    // garnitures (apparition en rebond)
    var ps = o.pieces || [];
    for (i = 0; i < ps.length; i++) {
      var p = ps[i], ing = PAR_ID[p.id], ap = o.h != null ? Math.min(1, (o.h - p.t0) / .22) : 1;
      if (ap <= 0) continue;
      c.save(); c.translate(p.x, p.y - (1 - ap) * 14); c.rotate(p.rot); var sc = 1.15 * g.ease.back(ap); c.scale(sc, sc);
      piece(c, ing);
      if (cuit > .45 && ing.cat === 'fromage') { c.fillStyle = 'rgba(200,120,30,' + Math.min(.45, cuit - .45) + ')'; c.beginPath(); c.arc(2, 1, 5, 0, 6.28); c.fill(); }
      c.restore();
    }
    c.restore();
  }
  function planche(g, c, x, y, r) {                    // pelle à pizza en bois
    var s = g.s;
    c.save(); c.translate(x, y);
    c.fillStyle = P.boisF; g.rrect(c, -r - 64, -14, 70, 28, 12); c.fill();
    c.fillStyle = P.bois; g.rrect(c, -r - 66, -17, 70, 26, 12); c.fill();
    rond(c, -r - 52, -4, 5, P.boisF);
    rond(c, 0, 8, r, 'rgba(90,50,20,.2)'); rond(c, 0, 4, r, P.boisF); c.fillStyle = s.gr.bois; c.beginPath(); c.arc(0, 0, r, 0, 6.28); c.fill();
    c.strokeStyle = 'rgba(160,100,50,.25)'; c.lineWidth = 2; for (var i = -2; i <= 2; i++) { c.beginPath(); c.arc(0, 0, r * (.35 + .13 * (i + 2)), -2.6 + i * .2, -1.3 + i * .25); c.stroke(); }
    c.restore();
  }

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

  /* ---------- Décor, cartes et boutons ---------- */
  function degrades(g, c) {
    var d = {};
    d.mur = c.createLinearGradient(0, 0, 0, 560); d.mur.addColorStop(0, '#FFF3E2'); d.mur.addColorStop(1, '#FBD9B6');
    d.comptoir = c.createLinearGradient(0, 530, 0, 760); d.comptoir.addColorStop(0, '#B9764A'); d.comptoir.addColorStop(1, '#8E5434');
    d.bois = c.createRadialGradient(-30, -40, 10, 0, 0, 160); d.bois.addColorStop(0, '#F6D2A0'); d.bois.addColorStop(1, '#E2A666');
    d.orange = c.createLinearGradient(0, 0, 0, 56); d.orange.addColorStop(0, '#FFB24A'); d.orange.addColorStop(1, '#FF8A1E');
    d.vert = c.createLinearGradient(0, 0, 0, 56); d.vert.addColorStop(0, '#55C985'); d.vert.addColorStop(1, '#2FA35E');
    d.four = c.createLinearGradient(0, 160, 0, 520); d.four.addColorStop(0, '#E07A45'); d.four.addColorStop(1, '#B9532A');
    d.feu = c.createRadialGradient(195, 430, 10, 195, 420, 120); d.feu.addColorStop(0, '#FFE27A'); d.feu.addColorStop(.45, '#FF8A2A'); d.feu.addColorStop(1, '#3A1508');
    g.s.gr = d;
  }
  function fond(g, c) {
    var s = g.s, i, j;
    c.fillStyle = s.gr.mur; c.fillRect(0, 0, 390, 560);
    c.fillStyle = 'rgba(255,255,255,.35)';                                    // carrelage
    for (j = 0; j < 12; j++) for (i = 0; i < 9; i++) if ((i + j) % 2 === 0) c.fillRect(i * 44 - 2, j * 44 + 4, 42, 42);
    c.strokeStyle = 'rgba(214,150,96,.18)'; c.lineWidth = 2; for (i = 0; i < 10; i++) { c.beginPath(); c.moveTo(i * 44 - 2, 0); c.lineTo(i * 44 - 2, 560); c.stroke(); }
    // étagère avec bocaux qui se balancent un peu
    c.fillStyle = '#C98B57'; c.fillRect(0, 160, 390, 8); c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(0, 168, 390, 6);
    var cols = ['#F27A8A', '#FFC94A', '#55C985', '#4D9DF0', '#B07BE0', '#FF8A3D'];
    if (s.phase === 'mode' || s.phase === 'commande') for (i = 0; i < 6; i++) { var bx = 24 + i * 66, h = 30 + (i % 3) * 8; c.fillStyle = 'rgba(255,255,255,.55)'; g.rrect(c, bx, 160 - h, 34, h, 8); c.fill(); c.fillStyle = cols[i]; g.rrect(c, bx + 4, 160 - h * .6, 26, h * .6 - 3, 6); c.fill(); c.fillStyle = P.boisF; g.rrect(c, bx + 2, 154 - h, 30, 8, 3); c.fill(); }
    c.fillStyle = s.gr.comptoir; c.fillRect(0, 540, 390, 220);
    c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(0, 540, 390, 5);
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

  /* ---------- Commande et composition ---------- */
  function ticket(g) {
    var s = g.s, n = s.n, nb = n <= 2 ? 3 : (n <= 4 ? 4 : 5), t = { pate: g.pick(['fine', 'epaisse']), taille: g.pick(['S', 'M', 'L']), base: g.pick(['tomate', 'creme', 'pesto']), items: [] };
    var fromages = ING.filter(function (x) { return x.cat === 'fromage'; }), autres = ING.filter(function (x) { return x.cat !== 'fromage'; });
    var choix = [g.pick(fromages)], pool = g.melange(autres.concat(ING.filter(function (x) { return x.cat === 'legume'; })));
    for (var i = 0; i < pool.length && choix.length < nb; i++) if (choix.indexOf(pool[i]) < 0) choix.push(pool[i]);
    t.items = choix.map(function (x) { return { id: x.id, q: g.irnd(x.q[0], x.q[1]) }; });
    return t;
  }
  function compte(s, id) { var n = 0; for (var i = 0; i < s.pz.pieces.length; i++) if (s.pz.pieces[i].id === id) n++; return n; }
  function nomCuisson(p) { return p < .48 ? 'legere' : (p <= .74 ? 'doree' : (p < .98 ? 'bien-cuite' : 'tres-cuite')); }
  var MOT_CUISSON = { legere: 'légère', doree: 'dorée', 'bien-cuite': 'bien cuite', 'tres-cuite': 'très cuite' };
  /* Composition envoyée à l'hôte : tout ce qu'il faut pour refaire la pizza en cuisine. */
  function composition(g) {
    var s = g.s, pz = s.pz, par = {}, ordre = [];
    pz.pieces.forEach(function (p) { if (!par[p.id]) { par[p.id] = 0; ordre.push(p.id); } par[p.id]++; });
    var R0 = RT[pz.taille] - (pz.pate === 'epaisse' ? 18 : 9);
    return {
      type: 'pizza', nom: nomPizza(s), pate: pz.pate, taille: pz.taille, base: pz.base,
      garnitures: ordre.map(function (id) { return { id: id, nom: PAR_ID[id].nom, quantite: par[id] }; }),
      cuisson: nomCuisson(pz.cuit), cuisson_niveau: Math.round(pz.cuit * 100) / 100,
      disposition: pz.pieces.map(function (p) { return { id: p.id, x: Math.round(p.x / R0 * 100) / 100, y: Math.round(p.y / R0 * 100) / 100 }; }),
      cree_le: new Date().toISOString()
    };
  }
  function nomPizza(s) {
    var par = {}, best = null; s.pz.pieces.forEach(function (p) { par[p.id] = (par[p.id] || 0) + 1; if (!best || par[p.id] > par[best]) best = p.id; });
    if (!best) return 'Pizza ' + (BASES[s.pz.base] ? BASES[s.pz.base].nom.toLowerCase() : 'nature');
    return 'La pizza ' + PAR_ID[best].nom.toLowerCase();
  }
  /* Envoi à l'hôte : même canaux et même enveloppe que le socle (Hote.dire n'est pas exposé par sdk.js). */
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
  function nouvellePizza(g) {
    var s = g.s; s.n++; g.niveau = Math.min(8, s.n);
    s.pz = { pate: null, taille: null, base: null, sauce: 0, pieces: [], cuit: 0 };
    s.debutPizza = s.horloge; s.res = null;
    if (s.mode === 'service') { s.ticket = ticket(g); s.client = CLIENTS[(s.n - 1 + s.decal) % CLIENTS.length]; va(g, 'commande'); }
    else { s.ticket = null; va(g, 'pate'); }
  }
  function va(g, phase) {
    var s = g.s; s.phase = phase; s.tp = 0;
    if (phase === 'garniture') {
      var prem = s.ticket ? PAR_ID[s.ticket.items[0].id] : ING[0];
      s.sel = prem.id; s.onglet = CATS.map(function (x) { return x.id; }).indexOf(prem.cat);
    } else if (phase === 'four') {
      var niv = g.niveau;
      s.four = { p: 0, v: Math.min(.36, .2 + .02 * niv) * (s.mode === 'creation' ? .8 : 1), zc: s.mode === 'creation' ? .61 : g.rnd(.55, .7), hw: Math.max(.06, .12 - .008 * niv), arret: false, entree: 0 };
    }
  }
  function choisirMode(g, m) {
    var s = g.s; s.mode = m; s.n = 0; s.chrono = DUREE; s.affiche = '';
    g.son('niveau'); nouvellePizza(g);
    if (m === 'creation') g.centre('Création libre');
  }
  function noteFour(f) {
    var d = Math.abs(f.p - f.zc);
    if (d <= f.hw * .45) return 100;
    if (d <= f.hw) return Math.round(100 - 30 * (d - f.hw * .45) / (f.hw * .55));
    return Math.max(10, Math.round(65 - (d - f.hw) * 220));
  }
  /* Note d'une pizza de service (sur 100). Les extras non demandés coûtent un peu, sans jamais rendre négatif. */
  function noter(g) {
    var s = g.s, t = s.ticket, pz = s.pz, i, dos = 0, rep = 0, n = t.items.length;
    for (i = 0; i < n; i++) {
      var it = t.items[i], k = compte(s, it.id);
      dos += g.clamp(1 - Math.abs(k - it.q) / it.q, 0, 1);
      // Répartition : la garniture doit toucher autant de quarts de pizza que possible (au plus 4).
      var quarts = [0, 0, 0, 0], vise = Math.min(4, it.q), touche = 0;
      pz.pieces.forEach(function (p) { if (p.id === it.id) quarts[(p.x >= 0 ? 1 : 0) + (p.y >= 0 ? 2 : 0)] = 1; });
      touche = quarts[0] + quarts[1] + quarts[2] + quarts[3];
      rep += k ? Math.min(1, touche / vise) : 0;
    }
    var demandes = t.items.map(function (x) { return x.id; }), extras = {};
    pz.pieces.forEach(function (p) { if (demandes.indexOf(p.id) < 0) extras[p.id] = 1; });
    var nExtras = Object.keys(extras).length;
    var cmd = (pz.pate === t.pate ? 10 : 0) + (pz.taille === t.taille ? 10 : 0) + (pz.base === t.base ? 15 : 0);
    var cu = Math.round(s.four.note * .15);
    var q = Math.max(0, Math.round(cmd + dos / n * 35 + rep / n * 15 + cu - Math.min(12, nExtras * 4)));
    if (!pz.pieces.length) q = Math.min(q, 15);
    var d = s.horloge - s.debutPizza, rap = g.clamp(1 - (d - 18) / 24, 0, 1), mult = .6 + .6 * rap;
    return { q: q, cmd: cmd, dos: Math.round(dos / n * 100), rep: Math.round(rep / n * 100), cuisson: nomCuisson(pz.cuit), mult: mult, pts: q > 0 ? Math.round(q * mult) : 0, et: q >= 85 ? 3 : (q >= 60 ? 2 : (q > 0 ? 1 : 0)), donne: false };
  }
  function poser(g, x, y) {
    var s = g.s, pz = s.pz, sR = RT[pz.taille] - (pz.pate === 'epaisse' ? 18 : 9) - 6, dx = x - CX, dy = y - PY;
    if (dx * dx + dy * dy > sR * sR) return false;
    if (pz.pieces.length >= MAX_PIECES) { g.flotte('La pizza est pleine !', CX, PY - 40, '#fff', 18); return false; }
    var ing = PAR_ID[s.sel];
    pz.pieces.push({ id: s.sel, x: dx, y: dy, rot: ing.f === 'filet' || ing.f === 'laniere' || ing.f === 'feuille' ? g.rnd(-3.1, 3.1) : g.rnd(-.6, .6), t0: s.horloge });
    s.pose = { x: x, y: y }; s.aide.pose = false;
    g.son('pop'); g.eclats(x, y, [ing.c[0], ing.c[1]], 4, 70); g.vibre(6);
    if (s.ticket) {
      for (var i = 0; i < s.ticket.items.length; i++) if (s.ticket.items[i].id === s.sel) {
        var k = compte(s, s.sel), q = s.ticket.items[i].q;
        if (k === q) { g.son('bien'); g.flotte('Juste !', x, y - 26, '#FFE066', 20); g.eclats(x, y, ['#FFE066', '#fff'], 8, 140); }
        else if (k === q + 1) g.flotte('Un de trop', x, y - 26, '#fff', 16);
      }
    }
    return true;
  }
  function enfourner(g) {
    var s = g.s;
    if (!s.pz.pieces.length) { g.flotte('Ajoute des garnitures !', CX, PY, '#fff', 20); g.son('mal'); return; }
    g.son('souffle'); va(g, 'four');
  }
  function sortir(g) {
    var s = g.s, f = s.four; if (s.phase !== 'four' || f.arret || f.entree < 1) return;
    f.arret = true; f.note = noteFour(f); s.four.note = f.note; s.pz.cuit = f.p;
    g.son(f.note >= 85 ? 'super' : (f.note >= 55 ? 'bien' : 'pop')); g.secoue(4);
    if (f.note >= 55) g.eclats(CX, 360, ['#FFE066', '#FF8A3D', '#fff'], f.note >= 85 ? 26 : 12, 230);
    s.verdict = { mot: f.note >= 85 ? 'Parfait !' : (f.note >= 55 ? 'Bien !' : (f.p < f.zc ? 'Un peu pâle' : 'Bien grillée')), note: f.note, t0: s.horloge };
    if (s.aide.four && f.note >= 55) s.aide.four = false;
  }

  /* ---------- Scènes ---------- */
  function sceneMode(g, c) {
    var s = g.s, a = g.ease.back(Math.min(1, s.tp / .5));
    c.save(); c.translate(CX, 270); c.rotate(Math.sin(s.horloge * .6) * .08);
    c.fillStyle = 'rgba(255,201,74,.35)'; for (var i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(-18, -190); c.lineTo(18, -190); c.closePath(); c.fill(); }
    c.restore();
    planche(g, c, CX, 270, 128);
    pizza(g, c, CX, 270, .95 * a, { taille: 'M', pate: 'epaisse', base: 'tomate', sauce: 1, pieces: s.vitrine, cuit: .64, rot: s.horloge * .15 });
    g.texte(c, 'Pizza Creator', CX, 104, { taille: 40, couleur: '#fff', contour: P.orangeF, epaisseur: 8 });
    carte(g, c, 30, 402, 330, 32, 16, 'rgba(255,255,255,.85)');
    g.texte(c, 'Que veux-tu préparer ?', CX, 418, { taille: 18, couleur: P.brun });
    cartMode(g, c, B_SERVICE, 'Le service', 'Prépare les commandes · 1 min 30', '#FF8A3D', 0);
    cartMode(g, c, B_CREA, 'Création libre', 'Invente ta pizza, sans chrono', '#3FAF6B', 1);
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
    else { pizza(g, c, b.x + 64, b.y + b.h / 2, .3, { taille: 'M', pate: 'fine', base: 'pesto', sauce: 1, pieces: s.vitrine2, cuit: .5 }); }
    g.texte(c, titre, b.x + 118, b.y + 42, { taille: 24, couleur: P.brun, align: 'left' });
    g.texte(c, sous, b.x + 118, b.y + 72, { taille: 14, couleur: '#8A6A55', align: 'left', gras: false });
    c.fillStyle = coul; c.beginPath(); c.moveTo(b.x + b.w - 30, b.y + b.h / 2 - 10); c.lineTo(b.x + b.w - 18, b.y + b.h / 2); c.lineTo(b.x + b.w - 30, b.y + b.h / 2 + 10); c.closePath(); c.fill();
    c.restore();
  }
  function sceneCommande(g, c) {
    var s = g.s, a = g.ease.out(Math.min(1, s.tp / .45)), ab = g.ease.back(Math.min(1, s.tp / .5)), t = s.ticket, i;
    var cy = 470 + (1 - a) * 120;
    c.fillStyle = s.client.habit; c.beginPath(); c.ellipse(CX, cy + 150, 100, 96, 0, 0, 6.28); c.fill();
    c.fillStyle = '#fff'; g.rrect(c, CX - 36, cy + 80, 72, 40, 12); c.fill();
    client(g, c, CX, cy, 78, s.client, 1, s.horloge);
    c.save(); c.translate(CX, 290); c.scale(.6 + .4 * ab, .6 + .4 * ab); c.globalAlpha = Math.min(1, .3 + a);
    carte(g, c, -165, -110, 330, 200, 28);
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-16, 88); c.lineTo(0, 112); c.lineTo(16, 88); c.closePath(); c.fill();
    g.texte(c, 'Bonjour ! Je voudrais une pizza :', 0, -84, { taille: 15, couleur: '#8A6A55', gras: false });
    g.texte(c, NOM_TAILLE[t.taille] + ' · ' + (t.pate === 'fine' ? 'pâte fine' : 'pâte épaisse'), 0, -56, { taille: 20, couleur: P.brun });
    g.texte(c, 'Base ' + BASES[t.base].nom.toLowerCase(), 0, -30, { taille: 18, couleur: BASES[t.base].f });
    var w = t.items.length * 58, x0 = -w / 2 + 29;
    for (i = 0; i < t.items.length; i++) {
      var ing = PAR_ID[t.items[i].id]; rond(c, x0 + i * 58, 10, 24, '#FFF3E4'); icone(c, ing, x0 + i * 58, 8, .95);
      g.texte(c, '×' + t.items[i].q, x0 + i * 58, 46, { taille: 17, couleur: P.orangeF });
      g.texte(c, court(ing), x0 + i * 58, 66, { taille: 10.5, couleur: '#8A6A55', gras: false });
    }
    c.restore();
  }
  function scenePlan(g, c) {                                // pâte, sauce, garnitures : la pizza sur sa pelle
    var s = g.s, pz = s.pz, R0 = RT[pz.taille || 'M'];
    var k = s.phase === 'pate' ? .85 + .15 * g.ease.back(Math.min(1, s.tp / .4)) : 1;
    planche(g, c, CX, PY, R0 + 16);
    c.save(); if (!pz.pate) c.globalAlpha = .55;
    pizza(g, c, CX, PY, k, { taille: pz.taille || 'M', pate: pz.pate || 'fine', base: pz.base, sauce: pz.sauce, pieces: pz.pieces, cuit: 0, h: s.horloge });
    c.restore();
    if (s.phase === 'base' && pz.base && pz.sauce < 1) {   // louche qui tourne pendant que la sauce s'étale
      var la = pz.sauce * 9, lr = (R0 - 20) * pz.sauce;
      c.save(); c.translate(CX + Math.cos(la) * lr, PY + Math.sin(la) * lr);
      c.strokeStyle = '#9AA3AE'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(34, -60); c.stroke();
      rond(c, 0, 0, 14, '#C9D0D8'); rond(c, 0, 0, 10, BASES[pz.base].c); c.restore();
    }
    if (s.phase === 'garniture' && s.aide.pose && s.tp > .6) {
      var ha = s.horloge * 1.6, hx = CX + Math.cos(ha) * 50, hy = PY + Math.sin(ha) * 40;
      main(g, c, hx, hy, (s.horloge * 1.6) % 1);
    }
  }
  function sceneFour(g, c) {
    var s = g.s, f = s.four, pz = s.pz, i, h = s.horloge;
    // four à bois en briques
    g.ombre(c, CX, 530, 170, 14, .18);
    c.fillStyle = '#8F8A86'; g.rrect(c, 34, 440, 322, 96, 14); c.fill(); c.fillStyle = '#A8A29D'; g.rrect(c, 34, 436, 322, 20, 10); c.fill();
    c.fillStyle = s.gr.four; c.beginPath(); c.moveTo(40, 446); c.lineTo(40, 330); c.bezierCurveTo(40, 140, 350, 140, 350, 330); c.lineTo(350, 446); c.closePath(); c.fill();
    c.fillStyle = '#9A4A26'; c.fillRect(250, 150, 40, 70); c.fillStyle = '#B85A2E'; c.fillRect(244, 144, 52, 14);
    for (i = 0; i < 3; i++) { var fy = 130 - ((h * 30 + i * 22) % 66); c.fillStyle = 'rgba(200,190,185,' + (.4 * (fy - 64) / 66 + .1) + ')'; rond(c, 270 + Math.sin(h * 2 + i) * 6, fy, 10 + i * 2, c.fillStyle); }
    c.strokeStyle = 'rgba(120,50,20,.35)'; c.lineWidth = 2;                       // joints des briques
    for (var ry = 0; ry < 7; ry++) { var yy = 200 + ry * 36; c.beginPath(); c.moveTo(48, yy); c.lineTo(342, yy); c.stroke(); for (var rx = 0; rx < 8; rx++) { var xx = 48 + rx * 42 + (ry % 2) * 21; c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx, yy + 36); c.stroke(); } }
    // bouche du four : feu et pizza
    c.fillStyle = '#7A3517'; c.beginPath(); c.moveTo(78, 446); c.lineTo(78, 370); c.bezierCurveTo(78, 260, 312, 260, 312, 370); c.lineTo(312, 446); c.closePath(); c.fill();
    c.save(); c.beginPath(); c.moveTo(92, 444); c.lineTo(92, 372); c.bezierCurveTo(92, 280, 298, 280, 298, 372); c.lineTo(298, 444); c.closePath(); c.clip();
    c.fillStyle = s.gr.feu; c.fillRect(92, 280, 206, 170);
    for (i = 0; i < 7; i++) { var fl = 18 + 10 * Math.sin(h * 9 + i * 1.7); c.fillStyle = i % 2 ? '#FFB43A' : '#FF7A1E'; c.beginPath(); c.moveTo(110 + i * 27, 400); c.quadraticCurveTo(116 + i * 27, 400 - fl * 1.6, 126 + i * 27, 400 - fl * 2.4); c.quadraticCurveTo(136 + i * 27, 400 - fl, 140 + i * 27, 400); c.fill(); }
    var e = g.ease.out(Math.min(1, f.entree)), px = CX, py = 418 + (1 - e) * 70;
    c.save(); c.translate(px, py); c.scale(1, .32); pizza(g, c, 0, 0, .78, { taille: pz.taille, pate: pz.pate, base: pz.base, sauce: 1, pieces: pz.pieces, cuit: f.p }); c.restore();
    c.restore();
    c.fillStyle = '#C9683A'; c.beginPath(); c.moveTo(78, 370); c.bezierCurveTo(78, 260, 312, 260, 312, 370); c.lineTo(298, 372); c.bezierCurveTo(298, 280, 92, 280, 92, 372); c.closePath(); c.fill();
    // pizza en grand dans une bulle, pour bien voir la couleur
    c.save(); c.translate(CX, 230);
    rond(c, 0, 0, 78, 'rgba(255,255,255,.92)'); c.strokeStyle = '#fff'; c.lineWidth = 4; c.stroke();
    pizza(g, c, 0, 0, 66 / RT[pz.taille], { taille: pz.taille, pate: pz.pate, base: pz.base, sauce: 1, pieces: pz.pieces, cuit: f.p });
    if (!f.arret && f.p > f.zc + f.hw + .04) for (i = 0; i < 3; i++) { var sy = -20 - ((h * 40 + i * 25) % 60); rond(c, -24 + i * 24 + Math.sin(h * 3 + i) * 5, sy, 10, 'rgba(110,100,105,.35)'); }
    c.restore();
    if (!f.arret && f.entree >= 1 && Math.abs(f.p - f.zc) <= f.hw) g.texte(c, 'Maintenant !', CX, 336, { taille: 28 + 3 * Math.sin(h * 20), couleur: '#FFE066', contour: '#8A2E08', epaisseur: 6 });
  }
  function sceneResultat(g, c) {
    var s = g.s, r = s.res, pz = s.pz, i, a = g.ease.back(Math.min(1, s.tp / .45));
    c.save(); c.translate(CX, PY); c.rotate(s.horloge * .4); c.fillStyle = 'rgba(255,224,102,' + (r.et >= 2 ? .45 : .2) + ')';
    for (i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(-22, -230); c.lineTo(22, -230); c.closePath(); c.fill(); }
    c.restore();
    planche(g, c, CX, PY + 10, RT[pz.taille] * .9 + 14);
    pizza(g, c, CX, PY + 10, .9 * (.85 + .15 * a), { taille: pz.taille, pate: pz.pate, base: pz.base, sauce: 1, pieces: pz.pieces, cuit: pz.cuit });
    for (i = 0; i < 3; i++) {
      var te = g.clamp((s.tp - .25 - i * .2) / .3, 0, 1), ex = CX + (i - 1) * 66, ey = 196 - (i === 1 ? 14 : 0);
      c.fillStyle = 'rgba(90,40,10,.15)'; etoile(c, ex, ey + 4, 30, (i - 1) * .2); c.fill(); c.fillStyle = '#F1E4D6'; etoile(c, ex, ey, 30, (i - 1) * .2); c.fill();
      if (i < r.et && te > 0) { var ke = g.ease.back(te); c.fillStyle = '#F2A516'; etoile(c, ex, ey + 3, 30 * ke, (i - 1) * .2); c.fill(); c.fillStyle = '#FFD23F'; etoile(c, ex, ey, 30 * ke, (i - 1) * .2); c.fill(); }
    }
  }
  function sceneCreationFin(g, c) {
    var s = g.s, pz = s.pz, a = g.ease.back(Math.min(1, s.tp / .45));
    c.save(); c.translate(CX, 300); c.rotate(s.horloge * .3); c.fillStyle = 'rgba(85,201,133,.25)';
    for (var i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(-20, -200); c.lineTo(20, -200); c.closePath(); c.fill(); }
    c.restore();
    planche(g, c, CX, 300, RT[pz.taille] * .82 + 14);
    pizza(g, c, CX, 300, .82 * (.85 + .15 * a), { taille: pz.taille, pate: pz.pate, base: pz.base, sauce: 1, pieces: pz.pieces, cuit: pz.cuit });
  }

  /* ---------- Bandeau du haut : commande (service) ou résumé (création) ---------- */
  function carteHaut(g, c) {
    var s = g.s, pz = s.pz, t = s.ticket, i;
    carte(g, c, 12, 64, 366, 92, 24);
    if (!t) {
      c.fillStyle = '#E8F7EE'; rond(c, 50, 110, 30, '#E8F7EE'); icone(c, PAR_ID.basilic, 50, 110, 1.5, -.4);
      g.texte(c, s.phase === 'creation-fin' ? nomPizza(s) : 'Création libre', 92, 92, { taille: s.phase === 'creation-fin' ? 18 : 19, couleur: P.brun, align: 'left' });
      var ligne = (pz.pate ? NOM_PATE[pz.pate] : 'Choisis la pâte') + (pz.taille ? ' · ' + NOM_TAILLE[pz.taille] : '') + (pz.base ? ' · ' + BASES[pz.base].nom : '');
      g.texte(c, ligne, 92, 116, { taille: 14, couleur: '#8A6A55', align: 'left', gras: false });
      var nG = 0, vus = {}; pz.pieces.forEach(function (p) { if (!vus[p.id]) { vus[p.id] = 1; nG++; } });
      g.texte(c, nG ? nG + ' garniture' + (nG > 1 ? 's' : '') + ' · ' + pz.pieces.length + ' morceau' + (pz.pieces.length > 1 ? 'x' : '') + (s.phase === 'creation-fin' ? ' · cuisson ' + MOT_CUISSON[nomCuisson(pz.cuit)] : '') : 'Aucune garniture pour l\'instant', 92, 138, { taille: 13, couleur: '#3FAF6B', align: 'left' });
      return;
    }
    rond(c, 44, 110, 28, '#FFF0DE'); client(g, c, 44, 114, 20, s.client, s.phase === 'resultat' ? (s.res.et >= 2 ? 2 : 1) : 1, s.horloge);
    var ok = function (v, w) { return v === null ? '#B0998A' : (v === w ? P.vertF : P.rouge); };
    c.save(); c.font = '800 13px "Baloo 2", system-ui, sans-serif'; c.textBaseline = 'middle'; c.textAlign = 'left';
    var mots = [[NOM_TAILLE[t.taille], ok(pz.taille, t.taille)], [t.pate === 'fine' ? 'Fine' : 'Épaisse', ok(pz.pate, t.pate)], [BASES[t.base].nom, ok(pz.base, t.base)]], x = 80;
    for (i = 0; i < 3; i++) { var lw = c.measureText(mots[i][0]).width + 16; c.fillStyle = mix(mots[i][1], '#FFFFFF', .82); g.rrect(c, x, 74, lw, 22, 11); c.fill(); c.fillStyle = mots[i][1]; c.fillText(mots[i][0], x + 8, 85.5); x += lw + 5; }
    c.restore();
    for (i = 0; i < t.items.length; i++) {
      var it = t.items[i], ing = PAR_ID[it.id], ix = 104 + i * 56, k = compte(s, it.id), sel = s.sel === it.id && s.phase === 'garniture';
      if (sel) { c.fillStyle = '#FFE2B8'; rond(c, ix, 124, 22, '#FFE2B8'); c.strokeStyle = P.orange; c.lineWidth = 2.5; c.beginPath(); c.arc(ix, 124, 22, 0, 6.28); c.stroke(); }
      else rond(c, ix, 124, 20, '#FBE6CC');
      icone(c, ing, ix, 122, .78);
      var juste = k === it.q, coul = juste ? P.vertF : (k > it.q ? P.rouge : P.brun);
      c.fillStyle = juste ? '#D9F5E3' : '#fff'; g.rrect(c, ix + 4, 130, 24, 16, 8); c.fill(); c.strokeStyle = coul; c.lineWidth = 1.5; g.rrect(c, ix + 4, 130, 24, 16, 8); c.stroke();
      g.texte(c, k + '/' + it.q, ix + 16, 138.5, { taille: 11, couleur: coul });
    }
    if (s.mode === 'service') {                                  // chrono discret en haut à droite de la carte
      var fr = s.chrono / DUREE; c.strokeStyle = '#F1E4D6'; c.lineWidth = 5; c.beginPath(); c.arc(354, 88, 14, 0, 6.28); c.stroke();
      c.strokeStyle = s.chrono <= 10 ? P.rouge : P.orange; c.beginPath(); c.arc(354, 88, 14, -1.571, -1.571 + fr * 6.283); c.stroke();
    }
  }

  /* ---------- Panneau du bas selon l'étape ---------- */
  function panneau(g, c) {
    var s = g.s, pz = s.pz, t = s.ticket, i, ph = s.phase;
    if (ph === 'pate') {
      carte(g, c, 12, 544, 366, 204, 26);
      g.texte(c, 'Pâte', 30, 562, { taille: 15, couleur: '#8A6A55', align: 'left' });
      g.texte(c, 'Taille', 30, 650, { taille: 15, couleur: '#8A6A55', align: 'left' });
      for (i = 0; i < 2; i++) bouton(g, c, B_PATE[i], B_PATE[i].v === 'fine' ? 'Fine' : 'Épaisse', { coul: 'blanc', choisi: pz.pate === B_PATE[i].v });
      for (i = 0; i < 3; i++) bouton(g, c, B_TAILLE[i], NOM_TAILLE[B_TAILLE[i].v], { coul: 'blanc', choisi: pz.taille === B_TAILLE[i].v, taille: 17 });
      if (pz.pate && pz.taille) bouton(g, c, B_CONT, 'Continuer ▸', { coul: 'vert' });
      if (s.aide.pate && t) {
        var cible = !pz.pate ? B_PATE[t.pate === 'fine' ? 0 : 1] : (!pz.taille ? B_TAILLE[['S', 'M', 'L'].indexOf(t.taille)] : B_CONT);
        main(g, c, cible.x + cible.w * .7, cible.y + cible.h * .7, (s.horloge * 1.4) % 1);
      }
    } else if (ph === 'base') {
      carte(g, c, 12, 544, 366, 204, 26);
      g.texte(c, pz.base ? 'Étale… ' : 'Choisis la sauce', CX, 564, { taille: 17, couleur: P.brun });
      for (i = 0; i < 3; i++) {
        var b = B_SAUCE[i], bs = BASES[b.v], ch = pz.base === b.v, pr = s.presse === b && s.horloge - s.presseT < .15;
        if (ch) { c.save(); c.shadowColor = '#FFB24A'; c.shadowBlur = 18; c.fillStyle = '#FFF3D6'; g.rrect(c, b.x - 3, b.y - 3, b.w + 6, b.h + 6, 20); c.fill(); c.restore(); }
        c.fillStyle = '#EFE3D6'; g.rrect(c, b.x, b.y + 4, b.w, b.h, 18); c.fill(); c.fillStyle = '#FFF9F1'; g.rrect(c, b.x, b.y + (pr ? 3 : 0), b.w, b.h, 18); c.fill();
        var cx = b.x + b.w / 2, cy = b.y + 52 + (pr ? 3 : 0);                                   // pot de sauce
        c.fillStyle = '#C9D0D8'; c.beginPath(); c.ellipse(cx, cy + 8, 34, 26, 0, 0, 6.28); c.fill();
        c.fillStyle = '#E6EBF0'; c.beginPath(); c.ellipse(cx, cy + 4, 34, 24, 0, 0, 6.28); c.fill();
        c.fillStyle = bs.c; c.beginPath(); c.ellipse(cx, cy - 4, 28, 12, 0, 0, 6.28); c.fill();
        c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(cx - 8, cy - 7, 9, 3, 0, 0, 6.28); c.fill();
        g.texte(c, bs.nom, cx, b.y + b.h - 22, { taille: 17, couleur: P.brun });
      }
      if (s.aide.base && t && !pz.base) { var cb = B_SAUCE[['tomate', 'creme', 'pesto'].indexOf(t.base)]; main(g, c, cb.x + 70, cb.y + 80, (s.horloge * 1.4) % 1); }
    } else if (ph === 'garniture') {
      bouton(g, c, B_RETIRER, '↶ Retirer', { coul: 'blanc', inactif: !pz.pieces.length, taille: 18 });
      bouton(g, c, B_FOUR, 'Au four ▸', { coul: pz.pieces.length ? 'orange' : 'blanc', inactif: !pz.pieces.length });
      carte(g, c, 8, 540, 374, 212, 24);
      for (i = 0; i < 5; i++) {
        var o = onglet(i), act = s.onglet === i;
        c.fillStyle = act ? P.orange : '#F6EDE3'; g.rrect(c, o.x, o.y, o.w, o.h, 14); c.fill();
        var aDemande = t && t.items.some(function (it) { return PAR_ID[it.id].cat === CATS[i].id; });
        g.texte(c, CATS[i].nom, o.x + o.w / 2, o.y + o.h / 2 + 1, { taille: 13, couleur: act ? '#fff' : P.brun });
        if (aDemande) rond(c, o.x + o.w - 7, o.y + 7, 5, act ? '#fff' : P.orange);
      }
      var liste = ING.filter(function (x) { return x.cat === CATS[s.onglet].id; });
      for (i = 0; i < liste.length; i++) {
        var ce = cellule(i), ing = liste[i], sel = s.sel === ing.id, dem = t && t.items.some(function (it) { return it.id === ing.id; });
        c.fillStyle = sel ? '#FFE2B8' : (dem ? '#FFF4E2' : '#FBF6F0'); g.rrect(c, ce.x + 2, ce.y + 2, ce.w - 4, ce.h - 4, 14); c.fill();
        if (sel) { c.strokeStyle = P.orange; c.lineWidth = 3; g.rrect(c, ce.x + 2, ce.y + 2, ce.w - 4, ce.h - 4, 14); c.stroke(); }
        else if (dem) { c.strokeStyle = 'rgba(255,138,61,.55)'; c.lineWidth = 2; c.setLineDash([4, 4]); g.rrect(c, ce.x + 2, ce.y + 2, ce.w - 4, ce.h - 4, 14); c.stroke(); c.setLineDash([]); }
        icone(c, ing, ce.x + ce.w / 2, ce.y + 26 + (sel ? Math.sin(s.horloge * 6) * 1.5 : 0), sel ? 1.05 : .95);
        g.texte(c, court(ing), ce.x + ce.w / 2, ce.y + 55, { taille: 10.5, couleur: P.brun, gras: false });
      }
    } else if (ph === 'four') {
      var f = s.four;
      carte(g, c, 12, 544, 366, 204, 26);
      g.texte(c, f.arret ? 'Pizza ' + (f.note >= 85 ? 'parfaitement dorée !' : (f.note >= 55 ? 'bien cuite !' : (f.p < f.zc ? 'un peu pâle.' : 'bien grillée.'))) : 'Sors la pizza quand elle est dorée', CX, 566, { taille: 16, couleur: P.brun });
      var zs = [[0, f.zc - f.hw, '#F6E2B4'], [f.zc - f.hw, f.zc + f.hw, '#F2A33A'], [f.zc + f.hw, 1, '#8A4A25']];
      c.save(); g.rrect(c, 34, 592, 322, 26, 13); c.clip(); for (i = 0; i < 3; i++) { c.fillStyle = zs[i][2]; c.fillRect(34 + 322 * zs[i][0], 592, 322 * (zs[i][1] - zs[i][0]) + 1, 26); } c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(34, 592, 322, 8); c.restore();
      c.strokeStyle = '#fff'; c.lineWidth = 3; g.rrect(c, 34, 592, 322, 26, 13); c.stroke();
      g.texte(c, 'crue', 34 + 161 * (f.zc - f.hw), 606, { taille: 11, couleur: '#B07A3A' }); g.texte(c, 'dorée', 34 + 322 * f.zc, 606, { taille: 12, couleur: '#fff' });
      g.texte(c, 'grillée', 34 + 322 * (f.zc + f.hw + 1) / 2, 606, { taille: 11, couleur: '#fff' });
      var cxp = 34 + 322 * g.clamp(f.p, 0, 1); c.fillStyle = P.brun; c.beginPath(); c.moveTo(cxp, 598); c.lineTo(cxp - 10, 580); c.lineTo(cxp + 10, 580); c.closePath(); c.fill();
      c.strokeStyle = P.brun; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(cxp, 596); c.lineTo(cxp, 622); c.stroke();
      if (!f.arret) { bouton(g, c, B_SORTIR, 'Sortir la pizza !', { coul: 'orange', taille: 21 }); if (s.aide.four && f.entree >= 1) main(g, c, B_SORTIR.x + 210, B_SORTIR.y + 48, Math.abs(f.p - f.zc) <= f.hw ? (s.horloge * 3) % 1 : 0); }
    } else if (ph === 'resultat') {
      var r = s.res; carte(g, c, 12, 544, 366, 204, 26);
      var dit = r.et === 3 ? 'Miam ! Exactement ce que je voulais !' : (r.et === 2 ? 'Merci, elle a l\'air délicieuse !' : 'Merci ! La prochaine sera parfaite.');
      g.texte(c, dit, CX, 568, { taille: 16, couleur: P.brun });
      var lignes = [['Commande', Math.round(r.cmd / 35 * 100) + ' %'], ['Quantités', r.dos + ' %'], ['Répartition', r.rep + ' %'], ['Cuisson', MOT_CUISSON[r.cuisson]], ['Rapidité', '× ' + r.mult.toFixed(1).replace('.', ',')]];
      for (i = 0; i < lignes.length; i++) { g.texte(c, lignes[i][0], 40, 600 + i * 26, { taille: 15, couleur: '#8A6A55', align: 'left', gras: false }); g.texte(c, lignes[i][1], 210, 600 + i * 26, { taille: 15, couleur: P.brun, align: 'right' }); }
      c.fillStyle = '#FFE9B0'; g.rrect(c, 240, 620, 120, 68, 24); c.fill(); g.texte(c, '+' + r.pts, 300, 648, { taille: 32, couleur: P.orangeF }); g.texte(c, 'points', 300, 674, { taille: 12, couleur: '#8A6A55', gras: false });
    } else if (ph === 'creation-fin') {
      bouton(g, c, B_SAUVE, 'Sauvegarder', { coul: 'vert', taille: 18 });
      bouton(g, c, B_CMD, 'Commander', { coul: 'orange', taille: 18 });
      bouton(g, c, B_PART, 'Partager sur Cocuisinage', { coul: 'bleu', taille: 18 });
      bouton(g, c, B_NOUV, '↻ Rejouer', { coul: 'blanc', taille: 18 });
      bouton(g, c, B_MODE, 'Changer de mode', { coul: 'blanc', taille: 16 });
      carte(g, c, 12, 684, 366, 64, 20, 'rgba(255,255,255,.92)');
      var mots = composition(g).garnitures.map(function (x) { return x.nom + ' ×' + x.quantite; }).join(', ');
      decoupe(g, c, mots || 'Pizza nature', CX, 704, 340, 13, 2);
    }
  }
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

  /* ---------- Définition du jeu ---------- */
  FeuGame.define(SLUG, {
    titre: 'Pizza Creator',
    genre: 'Cuisine',
    accroche: 'Compose la pizza parfaite pour chaque client… ou invente la tienne !',
    regles: [
      'Choisis la pâte, la taille et la sauce demandées par le client.',
      'Touche la pizza pour poser chaque garniture, en la répartissant bien.',
      'Sors la pizza du four quand le curseur est dans la zone dorée.'
    ],
    duree: 0,                 // le chrono du service (1 min 30) est géré par le jeu : la création libre n'en a pas
    vies: 0,
    paliers: [120, 280, 480],

    debut: function (g) {
      var vit = [['mozzarella', -40, -30], ['tomate', 30, -46], ['basilic', 0, 10], ['champignon', -50, 30], ['olive-noire', 44, 20], ['mozzarella', 20, 54], ['poivron-rouge', -14, -60], ['olive-noire', -20, 50], ['basilic', 58, -14], ['tomate', -62, -6]];
      var vit2 = [['burrata', 0, 0], ['tomate-cerise', -40, -24], ['tomate-cerise', 38, 26], ['roquette', 30, -36], ['roquette', -34, 32], ['pignons', 0, 46]];
      g.s = {
        mode: null, phase: 'mode', tp: 0, horloge: 0, n: 0, decal: g.irnd(0, 3), chrono: DUREE, affiche: '',
        pz: { pate: 'fine', taille: 'M', base: null, sauce: 0, pieces: [], cuit: 0 }, ticket: null, client: CLIENTS[0], res: null, four: null,
        sel: 'mozzarella', onglet: 0, pose: null, presse: null, presseT: -9, verdict: null, toast: null, envoyes: [],
        aide: { mode: true, pate: true, base: true, pose: true, four: true }, gr: g.s && g.s.gr || null,
        vitrine: vit.map(function (v, i) { return { id: v[0], x: v[1], y: v[2], rot: i * .7, t0: -9 }; }),
        vitrine2: vit2.map(function (v, i) { return { id: v[0], x: v[1], y: v[2], rot: i, t0: -9 }; })
      };
      g.centre('');
      if (g.etat === 'jeu') { if (MODE_URL) choisirMode(g, MODE_URL); }
      else g.s.tp = 2;                                     // derrière l'écran d'accueil : la scène est déjà en place
    },

    avance: function (g, dt) {
      var s = g.s; s.tp += dt;
      if (s.mode === 'service' && s.phase !== 'mode') {
        s.chrono -= dt;
        var sec = Math.max(0, Math.ceil(s.chrono)), aff = 'Pizza ' + s.n + ' · ' + Math.floor(sec / 60) + ':' + (sec % 60 < 10 ? '0' : '') + (sec % 60);
        if (aff !== s.affiche) { s.affiche = aff; g.centre(aff); if (sec <= 5 && sec > 0) g.son('tic'); }
        if (s.chrono <= 0) { g.centre(''); g.termine(true); return; }
      }
      if (s.phase === 'commande' && s.tp > (s.n === 1 ? 2.2 : 1.6)) va(g, 'pate');
      else if (s.phase === 'base' && s.pz.base) {
        s.pz.sauce = Math.min(1, s.pz.sauce + dt / .8);
        if (s.pz.sauce >= 1) { s.attente = (s.attente || 0) + dt; if (s.attente > .3) { s.attente = 0; va(g, 'garniture'); } }
      } else if (s.phase === 'four') {
        var f = s.four;
        if (f.entree < 1) { f.entree = Math.min(1, f.entree + dt / .6); return; }
        if (!f.arret) {
          f.p += f.v * dt; s.pz.cuit = f.p;
          if (Math.floor(s.horloge * 4) !== Math.floor((s.horloge - dt) * 4)) g.son('souffle');
          if (f.p >= 1) { f.p = 1; sortir(g); }           // jamais d'échec : la pizza sort toute seule, bien grillée
        } else {
          f.apres = (f.apres || 0) + dt;
          if (f.apres > 1) { if (s.mode === 'service') { s.res = noter(g); va(g, 'resultat'); g.son(s.res.et >= 3 ? 'super' : 'bien'); if (s.res.et >= 2) g.eclats(CX, 260, ['#FFE066', '#FF8A3D', '#55C985', '#fff'], 30, 280); } else { va(g, 'creation-fin'); g.son('super'); g.eclats(CX, 300, ['#55C985', '#FFE066', '#fff'], 26, 260); } }
        }
      } else if (s.phase === 'resultat') {
        if (!s.res.donne && s.tp > .55) { s.res.donne = true; if (s.res.pts > 0) { g.gagne(s.res.pts); g.son('piece'); g.eclats(300, 650, ['#FFE066', '#FF8A3D'], 10, 150); } }
        if (s.tp > 2.6) nouvellePizza(g);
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
      else if (ph === 'four') sceneFour(g, c);
      else if (ph === 'resultat') sceneResultat(g, c);
      else if (ph === 'creation-fin') sceneCreationFin(g, c);
      else scenePlan(g, c);
      if (ph !== 'commande') { panneau(g, c); carteHaut(g, c); }
      bandeauVerdict(g, c); toast(g, c);
    },

    appui: function (g, x, y) {
      var s = g.s, pz = s.pz, ph = s.phase, i;
      if (ph === 'mode') {
        if (s.tp < .3) return;
        if (dans(x, y, B_SERVICE)) { appuie(g, B_SERVICE); s.aide.mode = false; choisirMode(g, 'service'); }
        else if (dans(x, y, B_CREA)) { appuie(g, B_CREA); s.aide.mode = false; choisirMode(g, 'creation'); }
        return;
      }
      if (ph === 'commande') { if (s.tp > .6) va(g, 'pate'); return; }     // toucher : on passe la bulle
      if (ph === 'pate') {
        for (i = 0; i < 2; i++) if (dans(x, y, B_PATE[i])) { appuie(g, B_PATE[i]); pz.pate = B_PATE[i].v; g.eclats(CX, PY, ['#F3DCAB', '#fff'], 8, 120); return; }
        for (i = 0; i < 3; i++) if (dans(x, y, B_TAILLE[i])) { appuie(g, B_TAILLE[i]); pz.taille = B_TAILLE[i].v; g.son('pop'); return; }
        if (pz.pate && pz.taille && dans(x, y, B_CONT)) { appuie(g, B_CONT); s.aide.pate = false; va(g, 'base'); }
        return;
      }
      if (ph === 'base') {
        if (pz.base) return;
        for (i = 0; i < 3; i++) if (dans(x, y, B_SAUCE[i])) { appuie(g, B_SAUCE[i]); pz.base = B_SAUCE[i].v; s.aide.base = false; g.son('eau'); s.attente = 0; return; }
        return;
      }
      if (ph === 'garniture') {
        if (s.ticket && y >= 100 && y <= 152) for (i = 0; i < s.ticket.items.length; i++) if (Math.abs(x - (104 + i * 56)) < 27) {
          s.sel = s.ticket.items[i].id; s.onglet = CATS.map(function (k) { return k.id; }).indexOf(PAR_ID[s.sel].cat); g.son('tap'); return;
        }
        if (y >= 548 && y <= 590) { for (i = 0; i < 5; i++) if (dans(x, y, onglet(i))) { s.onglet = i; g.son('tap'); return; } }
        if (y >= 596) {
          var liste = ING.filter(function (k) { return k.cat === CATS[s.onglet].id; });
          for (i = 0; i < liste.length; i++) if (dans(x, y, cellule(i))) { s.sel = liste[i].id; g.son('tap'); g.eclats(cellule(i).x + 35, cellule(i).y + 26, liste[i].c[0], 5, 80); return; }
          return;
        }
        if (dans(x, y, B_RETIRER)) { if (pz.pieces.length) { appuie(g, B_RETIRER); var p = pz.pieces.pop(); g.eclats(CX + p.x, PY + p.y, '#fff', 5, 90); } return; }
        if (dans(x, y, B_FOUR)) { appuie(g, B_FOUR); enfourner(g); return; }
        s.pose = null; poser(g, x, y);
        return;
      }
      if (ph === 'four') { sortir(g); return; }
      if (ph === 'creation-fin') {
        if (s.tp < .4) return;
        var act = dans(x, y, B_SAUVE) ? ['sauvegarder', B_SAUVE] : dans(x, y, B_CMD) ? ['commander', B_CMD] : dans(x, y, B_PART) ? ['partager-cocuisinage', B_PART] : null;
        if (act) {
          appuie(g, act[1]); envoie(g, act[0]); s.envoyes.push(act[0]); g.son('caisse'); g.eclats(act[1].x + act[1].w / 2, act[1].y, ['#FFE066', '#fff', '#55C985'], 12, 160);
          var relie = aHote();
          s.toast = { t0: s.horloge, txt: act[0] === 'sauvegarder' ? 'Pizza sauvegardée !' : (act[0] === 'commander' ? (relie ? 'Demande envoyée au restaurant !' : 'Pas d\'application reliée : pizza gardée ici') : (relie ? 'Pizza prête à partager sur Cocuisinage !' : 'Pas d\'application reliée : pizza gardée ici')) };
          if (!relie && act[0] !== 'sauvegarder') envoie(g, 'sauvegarder');
          return;
        }
        if (dans(x, y, B_NOUV)) { appuie(g, B_NOUV); nouvellePizza(g); g.son('niveau'); return; }
        if (dans(x, y, B_MODE)) { appuie(g, B_MODE); s.mode = null; s.phase = 'mode'; s.tp = 0; g.centre(''); return; }
      }
    },
    glisse: function (g, x, y) {               // en glissant le doigt sur la pizza, on parsème la garniture
      var s = g.s; if (s.phase !== 'garniture' || !s.pose) return;
      if (g.dist(x, y, s.pose.x, s.pose.y) >= 26) poser(g, x, y);
    },
    relache: function (g) { g.s.pose = null; },
    touche: function (g, x, y) {               // clavier (espace / entrée) : sortir la pizza du four
      var s = g.s; if (s.phase === 'four' && x === g.W / 2 && y === g.H / 2) sortir(g);
    }
  });
})();
