/*
 * FoodEatUp Game — socle commun des mini-jeux (aucune dépendance).
 *
 * Un jeu = un fichier games/<slug>/game.js qui appelle FeuGame.define(slug, {...}).
 * Le socle fournit : la toile mise à l'échelle (390 × 760), la boucle, le tactile,
 * les sons (synthèse WebAudio, rien à télécharger), les particules, les écrans
 * (accueil avec couverture + « Jouer » + règles, pause, fin), le meilleur score,
 * et le pont vers l'hôte (iframe du site, tablette, application) :
 *   - window.parent.postMessage({source:'feu-game', type, slug, ...})
 *   - window.FeuGameHost.postMessage(json)  (canal de l'application Flutter)
 *   - POST <api>/parties  puis  POST <api>/parties/<id>/fin  quand ?api= est donné.
 * Le score n'est jamais une preuve : le serveur le borne et le restaurant décide du lot.
 */
(function () {
  'use strict';

  var W = 390, H = 760;
  var jeux = {};
  var q = new URLSearchParams(location.search);
  var base = (document.currentScript && document.currentScript.src || '').replace(/sdk\.js.*$/, '');

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function irnd(a, b) { return Math.floor(rnd(a, b + 1)); }
  function pick(t) { return t[Math.floor(Math.random() * t.length)]; }
  function melange(t) { var a = t.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function dist(x1, y1, x2, y2) { var dx = x2 - x1, dy = y2 - y1; return Math.sqrt(dx * dx + dy * dy); }
  var ease = {
    out: function (t) { return 1 - Math.pow(1 - t, 3); },
    inOut: function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; },
    back: function (t) { var c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
    rebond: function (t) { var n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375; return n * (t -= 2.625 / d) * t + .984375; }
  };

  /* ---------- Sons : synthèse ; la voix du chef, elle, vient de petits fichiers (voix/*.mp3) ---------- */
  var Son = (function () {
    var ac = null, muet = false, gainMaitre = null;
    try { muet = localStorage.getItem('feu_game_muet') === '1'; } catch (e) {}
    function ctx() {
      if (!ac) {
        var C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
        ac = new C(); gainMaitre = ac.createGain(); gainMaitre.gain.value = .5; gainMaitre.connect(ac.destination);
      }
      if (ac.state === 'suspended') ac.resume();
      return ac;
    }
    function note(freq, duree, type, vol, quand, glisse) {
      var a = ctx(); if (!a || muet) return;
      var t = a.currentTime + (quand || 0), o = a.createOscillator(), g = a.createGain();
      o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
      if (glisse) o.frequency.exponentialRampToValueAtTime(Math.max(30, glisse), t + duree);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || .3, t + .012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
      o.connect(g); g.connect(gainMaitre); o.start(t); o.stop(t + duree + .02);
    }
    function bruit(duree, vol, quand, filtre) {
      var a = ctx(); if (!a || muet) return;
      var t = a.currentTime + (quand || 0), n = Math.floor(a.sampleRate * duree), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
      for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
      var s = a.createBufferSource(), g = a.createGain(), f = a.createBiquadFilter();
      f.type = 'bandpass'; f.frequency.value = filtre || 1800; s.buffer = b; g.gain.value = vol || .25;
      s.connect(f); f.connect(g); g.connect(gainMaitre); s.start(t);
    }
    var banque = {
      tap: function () { note(520, .06, 'triangle', .18); },
      pop: function () { note(700, .09, 'sine', .25, 0, 1200); },
      piece: function () { note(988, .07, 'square', .12); note(1319, .16, 'square', .12, .07); },
      bien: function () { note(660, .08, 'triangle', .22); note(880, .14, 'triangle', .22, .08); },
      super: function () { [523, 659, 784, 1047].forEach(function (f, i) { note(f, .12, 'triangle', .2, i * .07); }); },
      mal: function () { note(220, .22, 'sawtooth', .16, 0, 110); },
      coupe: function () { bruit(.12, .3, 0, 3200); note(900, .08, 'sine', .08, 0, 300); },
      souffle: function () { bruit(.2, .16, 0, 900); },
      eau: function () { bruit(.25, .14, 0, 2400); },
      choc: function () { bruit(.2, .4, 0, 300); note(90, .25, 'sine', .4, 0, 40); },
      tic: function () { note(1200, .03, 'square', .08); },
      moteur: function () { note(110, .12, 'sawtooth', .07, 0, 140); },
      klaxon: function () { note(392, .18, 'square', .12); note(494, .18, 'square', .12); },
      caisse: function () { note(1568, .05, 'square', .1); note(2093, .2, 'sine', .14, .05); },
      gagne: function () { [523, 659, 784, 1047, 1319].forEach(function (f, i) { note(f, .2, 'triangle', .22, i * .11); }); },
      perdu: function () { [392, 330, 262, 196].forEach(function (f, i) { note(f, .24, 'triangle', .2, i * .16); }); },
      niveau: function () { [659, 784, 988].forEach(function (f, i) { note(f, .14, 'square', .1, i * .09); }); }
    };
    /* Voix : une seule phrase à la fois, jamais si le son est coupé ; un fichier absent ne casse rien. */
    var voixEnCours = null, voixCache = {};
    function voix(nom, delai) { return; /* la voix de Riko est donnée par l\'application */
      if (muet) return;
      setTimeout(function () {
        try {
          if (muet) return;
          if (voixEnCours) { voixEnCours.pause(); }
          var a = voixCache[nom] || (voixCache[nom] = new Audio(base + 'voix/' + nom + '.mp3'));
          a.currentTime = 0; a.volume = .9; voixEnCours = a;
          var p = a.play(); if (p && p.catch) p.catch(function () {});
        } catch (e) {}
      }, delai || 0);
    }
    /* Musique d'ambiance : un seul fichier en boucle (games/<slug>/musique.mp3), volume bas, seulement si le jeu le
       déclare (musique: true). Coupée avec le son, en pause et à la fin ; un fichier absent ne casse rien. */
    var musiqueEnCours = null;
    function musique(slug) {
      try {
        if (musiqueEnCours && musiqueEnCours._slug !== slug) { musiqueEnCours.pause(); musiqueEnCours = null; }
        if (muet || !slug) { if (musiqueEnCours) musiqueEnCours.pause(); return; }
        if (!musiqueEnCours) { musiqueEnCours = new Audio(base + 'games/' + slug + '/musique.mp3'); musiqueEnCours._slug = slug; musiqueEnCours.loop = true; musiqueEnCours.volume = .26; }
        var p = musiqueEnCours.play(); if (p && p.catch) p.catch(function () {});
      } catch (e) {}
    }
    function musiqueStop(retour) { try { if (musiqueEnCours) { musiqueEnCours.pause(); if (retour) musiqueEnCours.currentTime = 0; } } catch (e) {} }
    return {
      voix: voix, musique: musique, musiqueStop: musiqueStop,
      taire: function () { try { if (voixEnCours) voixEnCours.pause(); } catch (e) {} },
      jouer: function (nom) { try { (banque[nom] || banque.tap)(); } catch (e) {} },
      note: note, bruit: bruit,
      muet: function () { return muet; },
      basculer: function () { muet = !muet; if (muet) { try { if (voixEnCours) voixEnCours.pause(); } catch (e) {} musiqueStop(); } try { localStorage.setItem('feu_game_muet', muet ? '1' : '0'); } catch (e) {} return muet; },
      reveiller: ctx
    };
  })();

  /* ---------- Pont vers l'hôte ---------- */
  var Hote = {
    dire: function (type, donnees) {
      var m = Object.assign({ source: 'feu-game', type: type }, donnees || {});
      try { if (window.Renardeau) window.Renardeau.postMessage(JSON.stringify(m)); } catch (e) {}
    },
    debut: function () {}, fin: function () { return Promise.resolve(null); } // rien ne quitte le téléphone
  };

  /* ---------- Outils de dessin ---------- */
  function rrect(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function texte(c, t, x, y, o) {
    o = o || {};
    c.save();
    c.font = (o.gras === false ? '600 ' : '800 ') + (o.taille || 18) + 'px "Baloo 2", "Nunito", system-ui, sans-serif';
    c.textAlign = o.align || 'center'; c.textBaseline = o.base || 'middle';
    if (o.contour) { c.lineJoin = 'round'; c.lineWidth = o.epaisseur || 4; c.strokeStyle = o.contour; c.strokeText(t, x, y); }
    c.fillStyle = o.couleur || '#fff'; c.fillText(t, x, y);
    c.restore();
  }
  function ombre(c, x, y, rx, ry, a) { c.save(); c.globalAlpha = a == null ? .22 : a; c.fillStyle = '#000'; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); c.restore(); }

  /* ---------- Le moteur d'une partie ---------- */
  function Partie(slug, def, racine) {
    var moi = this;
    this.slug = slug; this.def = def; this.W = W; this.H = H;
    this.rnd = rnd; this.irnd = irnd; this.pick = pick; this.melange = melange; this.clamp = clamp; this.lerp = lerp; this.dist = dist; this.ease = ease;
    this.rrect = rrect; this.texte = texte; this.ombre = ombre;
    this.images = {};
    this.etat = 'accueil'; this.score = 0; this.t = 0; this.niveau = 1; this.combo = 0;
    this.vies = def.vies || 0; this.temps = def.duree || 0;
    this.particules = []; this.flottants = []; this.secousse = 0;
    this.meilleur = 0; try { this.meilleur = parseInt(localStorage.getItem('feu_game_best_' + slug) || '0', 10) || 0; } catch (e) {}
    this.options = { restaurant: q.get('nom') || '', couleur: q.get('couleur') || '', lot: q.get('lot') || '' };

    racine.innerHTML =
      '<div class="fg-scene"><canvas class="fg-toile" width="' + W + '" height="' + H + '"></canvas>' +
      '<div class="fg-hud" hidden><div class="fg-pastille fg-score"><span class="fg-ico">★</span><b data-score>0</b></div>' +
      '<div class="fg-pastille fg-centre" data-centre hidden></div>' +
      '<div class="fg-droite"><div class="fg-pastille fg-vies" data-vies hidden></div><div class="fg-pastille fg-temps" data-temps hidden></div>' +
      '<button class="fg-rond" data-pause aria-label="Pause">❚❚</button></div></div>' +
      '<div class="fg-voile" data-ecran="accueil"></div><div class="fg-voile" data-ecran="pause" hidden></div><div class="fg-voile" data-ecran="fin" hidden></div></div>';
    this.racine = racine;
    this.toile = racine.querySelector('canvas'); this.c = this.toile.getContext('2d');
    this.hud = racine.querySelector('.fg-hud');
    this.el = { score: racine.querySelector('[data-score]'), vies: racine.querySelector('[data-vies]'), temps: racine.querySelector('[data-temps]'), centre: racine.querySelector('[data-centre]') };
    this.ecrans = { accueil: racine.querySelector('[data-ecran=accueil]'), pause: racine.querySelector('[data-ecran=pause]'), fin: racine.querySelector('[data-ecran=fin]') };

    this._taille = function () {
      var r = Math.min(window.devicePixelRatio || 1, 2.5), s = racine.querySelector('.fg-scene');
      var lw = s.clientWidth, lh = s.clientHeight, k = Math.min(lw / W, lh / H);
      moi.toile.style.width = (W * k) + 'px'; moi.toile.style.height = (H * k) + 'px';
      moi.toile.width = Math.round(W * k * r); moi.toile.height = Math.round(H * k * r);
      moi._k = k * r; moi._css = k;
      moi.hud.style.width = (W * k) + 'px';
    };
    window.addEventListener('resize', this._taille); this._taille();

    /* tactile + souris, en coordonnées du jeu */
    function pos(e) { var b = moi.toile.getBoundingClientRect(); return { x: (e.clientX - b.left) / b.width * W, y: (e.clientY - b.top) / b.height * H }; }
    var appui = null;
    this.pointeur = { x: W / 2, y: H / 2, bas: false };
    this.toile.addEventListener('pointerdown', function (e) {
      if (moi.etat !== 'jeu') return; e.preventDefault(); try { moi.toile.setPointerCapture(e.pointerId); } catch (x) {}
      var p = pos(e); appui = { x: p.x, y: p.y, t: performance.now(), id: e.pointerId }; moi.pointeur = { x: p.x, y: p.y, bas: true };
      if (def.appui) def.appui(moi, p.x, p.y);
    });
    this.toile.addEventListener('pointermove', function (e) {
      if (moi.etat !== 'jeu') return; var p = pos(e); moi.pointeur = { x: p.x, y: p.y, bas: !!appui };
      if (def.glisse && appui) def.glisse(moi, p.x, p.y, p.x - appui.x, p.y - appui.y);
    });
    function fin(e) {
      if (moi.etat !== 'jeu' || !appui) { appui = null; return; }
      var p = pos(e), dx = p.x - appui.x, dy = p.y - appui.y, d = Math.sqrt(dx * dx + dy * dy), dt = performance.now() - appui.t;
      moi.pointeur = { x: p.x, y: p.y, bas: false };
      if (def.relache) def.relache(moi, p.x, p.y, dx, dy);
      if (d > 28 && dt < 600 && def.balayage) def.balayage(moi, Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'droite' : 'gauche') : (dy > 0 ? 'bas' : 'haut'), appui.x, appui.y);
      else if (d <= 14 && def.touche) def.touche(moi, p.x, p.y);
      appui = null;
    }
    this.toile.addEventListener('pointerup', fin); this.toile.addEventListener('pointercancel', fin);
    this.toile.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    window.addEventListener('keydown', function (e) {
      if (moi.etat !== 'jeu') return;
      var d = { ArrowLeft: 'gauche', ArrowRight: 'droite', ArrowUp: 'haut', ArrowDown: 'bas' }[e.key];
      if (d && def.balayage) { e.preventDefault(); def.balayage(moi, d, W / 2, H / 2); }
      if ((e.key === ' ' || e.key === 'Enter') && def.touche) { e.preventDefault(); def.touche(moi, W / 2, H / 2); }
      if (e.key === 'Escape') moi.pause();
    });
    racine.querySelector('[data-pause]').addEventListener('click', function () { moi.pause(); });
    document.addEventListener('visibilitychange', function () { if (document.hidden && moi.etat === 'jeu') moi.pause(); });

    this._boucle = function (h) {
      requestAnimationFrame(moi._boucle);
      var dt = Math.min(.05, ((h - (moi._h || h)) / 1000)); moi._h = h;
      if (moi.etat === 'jeu') moi._avance(dt);
      moi._dessine(dt);
    };
  }

  Partie.prototype.son = function (n) { Son.jouer(n); };
  /* Voix propre au jeu (public/feu-game/voix/<nom>.mp3) : au plus une toutes les 4 s, pour ne jamais saturer. */
  Partie.prototype.voix = function (n, delai) { var t = Date.now(); if (this._voixT && t - this._voixT < 4000) return; this._voixT = t; Son.voix(n, delai); };
  Partie.prototype.vibre = function (ms) { try { if (navigator.vibrate) navigator.vibrate(ms || 15); } catch (e) {} };
  Partie.prototype.image = function (nom) { return this.images[nom] || null; };
  /* Dessine un sprite centré ; sans image, une pastille de repli (le jeu reste jouable). */
  Partie.prototype.sprite = function (nom, x, y, taille, o) {
    var c = this.c, im = this.images[nom]; o = o || {};
    c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); if (o.alpha != null) c.globalAlpha = o.alpha;
    var sx = (o.miroir ? -1 : 1) * (o.ex || 1), sy = o.ey || 1; c.scale(sx, sy);
    if (im && im.complete && im.naturalWidth) {
      var r = im.naturalWidth / im.naturalHeight, w = r >= 1 ? taille : taille * r, h = r >= 1 ? taille / r : taille;
      c.drawImage(im, -w / 2, -h / 2, w, h);
    } else {
      c.fillStyle = o.repli || '#FFA500'; c.beginPath(); c.arc(0, 0, taille * .42, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(-taille * .13, -taille * .15, taille * .13, 0, Math.PI * 2); c.fill();
    }
    c.restore();
  };
  Partie.prototype.eclats = function (x, y, couleur, n, force) {
    n = n || 10; force = force || 160;
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2, v = rnd(force * .3, force);
      this.particules.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - force * .3, vie: rnd(.35, .8), age: 0, r: rnd(2.5, 6), c: Array.isArray(couleur) ? pick(couleur) : couleur });
    }
  };
  Partie.prototype.flotte = function (t, x, y, couleur, taille) { this.flottants.push({ t: t, x: x, y: y, age: 0, c: couleur || '#fff', s: taille || 22 }); };
  Partie.prototype.secoue = function (f) { this.secousse = Math.max(this.secousse, f || 8); };
  Partie.prototype.gagne = function (pts, x, y, couleur) {
    this.score = Math.max(0, this.score + pts); this.el.score.textContent = this.score;
    if (x != null) this.flotte((pts > 0 ? '+' : '') + pts, x, y, couleur || (pts > 0 ? '#FFE066' : '#FF6B6B'));
    var p = this.el.score.parentNode; p.classList.remove('fg-bat'); void p.offsetWidth; p.classList.add('fg-bat');
  };
  Partie.prototype.perdVie = function () {
    if (!this.def.vies) return; this.vies--; this._vies(); this.secoue(10); this.son('mal'); this.vibre(40);
    if (this.vies <= 0) this.termine(false);
  };
  Partie.prototype.centre = function (t) { if (t == null || t === '') { this.el.centre.hidden = true; } else { this.el.centre.hidden = false; this.el.centre.textContent = t; } };
  Partie.prototype._vies = function () { if (!this.def.vies) return; this.el.vies.hidden = false; var s = ''; for (var i = 0; i < this.def.vies; i++) s += '<i class="' + (i < this.vies ? 'on' : '') + '">♥</i>'; this.el.vies.innerHTML = s; };
  Partie.prototype._temps = function () {
    if (!this.def.duree) return; this.el.temps.hidden = false; var s = Math.max(0, Math.ceil(this.temps));
    this.el.temps.textContent = Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + (s % 60);
    this.el.temps.classList.toggle('fg-alerte', s <= 10);
  };

  Partie.prototype._avance = function (dt) {
    this.t += dt;
    if (this.def.duree) {
      var avant = Math.ceil(this.temps); this.temps -= dt; var apres = Math.ceil(this.temps);
      if (apres !== avant) { this._temps(); if (apres <= 5 && apres > 0) this.son('tic'); if (apres === 5 && this.def.duree > 20) Son.voix('cinq-secondes'); }
      if (this.temps <= 0) { this.temps = 0; this.termine(true); return; }
    }
    if (this.def.avance) this.def.avance(this, dt);
    var i;
    for (i = this.particules.length - 1; i >= 0; i--) { var p = this.particules[i]; p.age += dt; p.vy += 520 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.age >= p.vie) this.particules.splice(i, 1); }
    for (i = this.flottants.length - 1; i >= 0; i--) { var f = this.flottants[i]; f.age += dt; f.y -= 46 * dt; if (f.age >= .9) this.flottants.splice(i, 1); }
    if (this.secousse > 0) this.secousse = Math.max(0, this.secousse - 40 * dt);
  };
  Partie.prototype._dessine = function (dt) {
    var c = this.c; c.setTransform(this._k, 0, 0, this._k, 0, 0); c.clearRect(0, 0, W, H);
    c.save();
    if (this.secousse > 0) c.translate(rnd(-1, 1) * this.secousse, rnd(-1, 1) * this.secousse);
    if (this.def.dessine) this.def.dessine(this, c, dt);
    var i;
    for (i = 0; i < this.particules.length; i++) { var p = this.particules[i]; c.globalAlpha = 1 - p.age / p.vie; c.fillStyle = p.c; c.beginPath(); c.arc(p.x, p.y, p.r, 0, Math.PI * 2); c.fill(); }
    c.globalAlpha = 1;
    for (i = 0; i < this.flottants.length; i++) { var f = this.flottants[i]; var a = 1 - f.age / .9; c.globalAlpha = a; texte(c, f.t, f.x, f.y, { taille: f.s * (1 + .25 * ease.back(Math.min(1, f.age * 5))), couleur: f.c, contour: 'rgba(15,26,35,.75)' }); }
    c.globalAlpha = 1; c.restore();
  };

  /* ---------- Écrans ---------- */
  function echappe(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]; }); }
  Partie.prototype.montre = function (nom) { for (var k in this.ecrans) this.ecrans[k].hidden = (k !== nom); };
  Partie.prototype.accueil = function () {
    var moi = this, d = this.def, regles = (d.regles || []).map(function (r, i) { return '<li><span>' + (i + 1) + '</span>' + echappe(r) + '</li>'; }).join('');
    this.ecrans.accueil.innerHTML =
      '<div class="fg-carte fg-carte--accueil"><div class="fg-couv" style="background-image:url(' + base + 'games/' + this.slug + '/cover.webp)"><em>' + echappe(d.genre || 'Mini-jeu') + '</em></div>' +
      '<div class="fg-corps"><h1>' + echappe(d.titre) + '</h1><p class="fg-accroche">' + echappe(d.accroche || '') + '</p>' +
      (this.options.restaurant ? '<p class="fg-resto">Offert par <b>' + echappe(this.options.restaurant) + '</b></p>' : '') +
      '<button class="fg-btn fg-btn--jouer" data-jouer><i>▶</i> Jouer</button>' +
      '<details class="fg-regles"' + (this.meilleur ? '' : ' open') + '><summary>Comment jouer</summary><ol>' + regles + '</ol></details>' +
      (this.meilleur ? '<p class="fg-record">Ton record : <b>' + this.meilleur + '</b></p>' : '') +
      '<button class="fg-lien" data-son>' + (Son.muet() ? 'Son coupé' : 'Son activé') + '</button></div></div>';
    this.ecrans.accueil.querySelector('[data-jouer]').addEventListener('click', function () { Son.reveiller(); moi.demarre(); });
    this.ecrans.accueil.querySelector('[data-son]').addEventListener('click', function (e) { e.target.textContent = Son.basculer() ? 'Son coupé' : 'Son activé'; });
    this.montre('accueil'); this.hud.hidden = true; this.etat = 'accueil';
    if (this.def.debut) { try { this.def.debut(this); } catch (e) {} }
  };
  Partie.prototype.demarre = function () {
    this.score = 0; this.t = 0; this.niveau = 1; this.combo = 0; this.vies = this.def.vies || 0; this.temps = this.def.duree || 0;
    this.particules = []; this.flottants = []; this.secousse = 0; this.el.score.textContent = '0'; this.centre('');
    this._vies(); this._temps(); this.montre(null); this.hud.hidden = false; this.etat = 'jeu'; this._fini = false;
    if (this.def.debut) this.def.debut(this);
    this.son('niveau'); Son.voix('cest-parti', 250); if (this.def.musique) { Son.musiqueStop(true); Son.musique(this.slug); } Hote.debut(this.slug); Hote.dire('debut', { slug: this.slug });
  };
  Partie.prototype.pause = function () {
    if (this.etat !== 'jeu') return; var moi = this; this.etat = 'pause'; Son.musiqueStop();
    this.ecrans.pause.innerHTML = '<div class="fg-carte fg-carte--petite"><h2>Pause</h2><button class="fg-btn" data-reprendre><i>▶</i> Reprendre</button><button class="fg-btn fg-btn--clair" data-recommencer>Recommencer</button><button class="fg-lien" data-son>' + (Son.muet() ? 'Activer le son' : 'Couper le son') + '</button></div>';
    this.ecrans.pause.querySelector('[data-reprendre]').addEventListener('click', function () { moi.montre(null); moi.etat = 'jeu'; if (moi.def.musique) Son.musique(moi.slug); });
    this.ecrans.pause.querySelector('[data-recommencer]').addEventListener('click', function () { moi.demarre(); });
    this.ecrans.pause.querySelector('[data-son]').addEventListener('click', function (e) { e.target.textContent = Son.basculer() ? 'Activer le son' : 'Couper le son'; });
    this.montre('pause');
  };
  Partie.prototype.etoiles = function () { var p = this.def.paliers || [100, 250, 500]; return this.score >= p[2] ? 3 : this.score >= p[1] ? 2 : this.score >= p[0] ? 1 : 0; };
  Partie.prototype.termine = function (reussi) {
    if (this._fini) return; this._fini = true; var moi = this; this.etat = 'fin'; this.hud.hidden = true; Son.musiqueStop();
    var record = this.score > this.meilleur; if (record) { this.meilleur = this.score; try { localStorage.setItem('feu_game_best_' + this.slug, String(this.score)); } catch (e) {} }
    var n = this.etoiles(), bilan = { jeu: this.slug, score: this.score, etoiles: n, duree: Math.round(this.t), niveau: this.niveau, reussi: !!reussi };
    this.son(n > 0 ? 'gagne' : 'perdu'); Son.voix(record && n > 0 ? 'record' : n >= 3 ? 'parfait' : n > 0 ? 'bravo' : 'rate', 700);
    var et = ''; for (var i = 0; i < 3; i++) et += '<i class="' + (i < n ? 'on' : '') + '" style="animation-delay:' + (i * .18) + 's">★</i>';
    var titre = n >= 3 ? 'Service parfait !' : n === 2 ? 'Très beau service !' : n === 1 ? 'Bien joué !' : (reussi ? 'Partie terminée' : 'Raté de peu…');
    this.ecrans.fin.innerHTML = '<div class="fg-carte fg-carte--fin"><p class="fg-etoiles">' + et + '</p><h2>' + titre + '</h2><p class="fg-total">' + this.score + '<small>points</small></p>' +
      (record ? '<p class="fg-record fg-record--neuf">Nouveau record !</p>' : '<p class="fg-record">Record : <b>' + this.meilleur + '</b></p>') +
      '<div class="fg-lot" data-lot hidden></div>' +
      '<button class="fg-btn fg-btn--jouer" data-rejouer><i>↻</i> Rejouer</button><button class="fg-lien" data-quitter>Retour à la cantine</button></div>';
    this.ecrans.fin.querySelector('[data-rejouer]').addEventListener('click', function () { moi.demarre(); });
    this.ecrans.fin.querySelector('[data-quitter]').addEventListener('click', function () { Hote.dire('quitter', { slug: moi.slug });  });
    this.montre('fin');
    Hote.dire('fin', Object.assign({ partie: Hote.partie }, bilan));
    Hote.fin(this.slug, bilan).then(function (d) {
      if (!d) return; var z = moi.ecrans.fin.querySelector('[data-lot]'); if (!z) return;
      var h = '';
      if (d.rang) h += '<p>Tu es <b>' + echappe(d.rang) + '</b> du jour.</p>';
      if (d.message) h += '<p>' + echappe(d.message) + '</p>';
      if (d.lien && d.lien_libelle) h += '<a class="fg-btn fg-btn--clair" target="_top" href="' + echappe(d.lien) + '">' + echappe(d.lien_libelle) + '</a>';
      if (h) { z.innerHTML = h; z.hidden = false; }
      if (d.gagne) Son.voix('lot', 2600);
    });
  };

  /* ---------- Chargement ---------- */
  function charge(src) { return new Promise(function (ok) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = function () { ok(null); }; im.src = src; }); }
  function lance(slug, racine) {
    var def = jeux[slug]; if (!def) { racine.innerHTML = '<p class="fg-erreur">Ce jeu n\'est pas disponible.</p>'; return null; }
    var p = new Partie(slug, def, racine), liste = [], noms = [];
    (def.sprites || []).forEach(function (n) { noms.push(n); liste.push(charge(base + 'sprites/' + n + '.webp')); });
    Object.keys(def.images || {}).forEach(function (n) { noms.push(n); liste.push(charge(base + 'games/' + slug + '/' + def.images[n])); });
    if (def.prepare) def.prepare(p);
    p.accueil(); window.dormir = function (dort) { if (dort) p.pause(); }; requestAnimationFrame(p._boucle);
    Promise.all(liste).then(function (ims) { ims.forEach(function (im, i) { if (im) p.images[noms[i]] = im; }); Hote.dire('pret', { slug: slug, titre: def.titre }); });
    return p;
  }

  window.FeuGame = {
    W: W, H: H, define: function (slug, def) { jeux[slug] = def; }, lance: lance, jeux: jeux, base: base,
    outils: { clamp: clamp, lerp: lerp, rnd: rnd, irnd: irnd, pick: pick, melange: melange, dist: dist, ease: ease, rrect: rrect, texte: texte, ombre: ombre }
  };
})();
