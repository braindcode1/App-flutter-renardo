// jeux/sudoku-fruits.js
// Jeu — Le sudoku des fruits (logique, après la leçon 350 « Le sudoku des images »).
// Une grille 4 × 4 avec quatre fruits (pomme, banane, orange, fraise), dessinés en code sur des tuiles.
// Chaque fruit va une seule fois par ligne, par colonne et par carré de 4 cases.
// À chaque manche, le code crée une grille complète, enlève des cases tant que la solution reste unique
// (vérifiée par un solveur qui compte les solutions), et garde une case « ? » qui se déduit.
// L'enfant choisit le fruit avec les 4 gros boutons. Une erreur est expliquée en montrant la ligne,
// la colonne ou le carré qui contient déjà ce fruit. Pas de chrono, pas de vies.
const FRUITS = [
  { id: 'pomme', mot: 'Pomme', le: 'la pomme', un: 'une pomme' },
  { id: 'banane', mot: 'Banane', le: 'la banane', un: 'une banane' },
  { id: 'orange', mot: 'Orange', le: "l'orange", un: 'une orange' },
  { id: 'fraise', mot: 'Fraise', le: 'la fraise', un: 'une fraise' },
];
const MANCHES = 8;
// l'unité qui permet de déduire la case (celle où il ne manque qu'un fruit) et le nombre de cases vides
const TYPES = ['ligne', 'ligne', 'colonne', 'carre', 'ligne', 'colonne', 'carre', null];
const VIDES = [1, 2, 3, 4, 5, 6, 7, 8];
const NOM = { ligne: 'cette ligne', colonne: 'cette colonne', carre: 'ce carré' };
const IDEE = 'Chaque fruit va une seule fois par ligne, par colonne et par carré.';

// ---------- logique du sudoku 4 × 4 (valeurs 0 à 3, case vide = -1)
function possible(g, r, c, v) {
  for (let k = 0; k < 4; k++) if (g[r][k] === v || g[k][c] === v) return false;
  const r0 = r & 2, c0 = c & 2;
  for (let a = r0; a < r0 + 2; a++) for (let b = c0; b < c0 + 2; b++) if (g[a][b] === v) return false;
  return true;
}
/** Nombre de solutions (arrêt dès `max`). */
function compter(g, max = 2) {
  let i = 0;
  while (i < 16 && g[i >> 2][i & 3] !== -1) i++;
  if (i === 16) return 1;
  const r = i >> 2, c = i & 3;
  let n = 0;
  for (let v = 0; v < 4 && n < max; v++) {
    if (possible(g, r, c, v)) { g[r][c] = v; n += compter(g, max - n); g[r][c] = -1; }
  }
  return n;
}
/** Les 4 cases d'une ligne, d'une colonne ou d'un carré passant par (r, c). */
function cellules(type, r, c) {
  const l = [];
  if (type === 'ligne') for (let k = 0; k < 4; k++) l.push([r, k]);
  else if (type === 'colonne') for (let k = 0; k < 4; k++) l.push([k, c]);
  else { const r0 = r & 2, c0 = c & 2; for (let a = r0; a < r0 + 2; a++) for (let b = c0; b < c0 + 2; b++) l.push([a, b]); }
  return l;
}

export default {
  id: 'sudoku-fruits',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 3.0, 10], [0, 3.0, 0]], couche: [[0, 3.0, 9], [0, 3.0, 0]] });

    // ---------- grilles
    function remplir() {
      const g = Array.from({ length: 4 }, () => [-1, -1, -1, -1]);
      const rec = (i) => {
        if (i === 16) return true;
        const r = i >> 2, c = i & 3;
        for (const v of api.melanger([0, 1, 2, 3])) {
          if (possible(g, r, c, v)) { g[r][c] = v; if (rec(i + 1)) return true; g[r][c] = -1; }
        }
        return false;
      };
      rec(0);
      return g;
    }
    const vides = (g, l) => l.filter(([a, b]) => g[a][b] === -1).length;
    /** Grille à solution unique, case cible déductible par l'unité `type` (3 fruits déjà posés). */
    function fabriquer(type0, nVides) {
      let secours = null;
      for (let essai = 0; essai < 200; essai++) {
        const type = type0 || ['ligne', 'colonne', 'carre'][api.hasard(3)];
        const sol = remplir();
        const r = api.hasard(4), c = api.hasard(4);
        const garder = new Set(cellules(type, r, c).map(([a, b]) => a * 4 + b));
        const g = sol.map((l) => [...l]);
        g[r][c] = -1;
        let n = 1;
        const toutes = [];
        for (let i = 0; i < 16; i++) toutes.push(i);
        for (const i of api.melanger(toutes)) {
          if (n >= nVides) break;
          if (garder.has(i)) continue;
          const a = i >> 2, b = i & 3;
          const v = g[a][b];
          g[a][b] = -1;
          if (compter(g) === 1) n++; else g[a][b] = v;
        }
        if (n < nVides || compter(g) !== 1) continue;
        // le fruit qui manque dans l'unité est bien la solution (calculé, pas supposé)
        const presents = cellules(type, r, c).map(([a, b]) => g[a][b]).filter((v) => v >= 0);
        const manque = [0, 1, 2, 3].filter((v) => !presents.includes(v));
        if (presents.length !== 3 || manque.length !== 1 || manque[0] !== sol[r][c]) continue;
        const p = { sol, g, r, c, type };
        // pour les grilles plus vides : les deux autres unités de la case ont au moins 2 trous
        const autres = ['ligne', 'colonne', 'carre'].filter((t) => t !== type);
        if (nVides >= 4 && autres.some((t) => vides(g, cellules(t, r, c)) < 2)) { secours ||= p; continue; }
        return p;
      }
      return secours;
    }

    // ---------- dessins des fruits (canvas, formes simples)
    function rond(g, x, y, l, h, rr) {
      g.beginPath();
      g.moveTo(x + rr, y);
      g.lineTo(x + l - rr, y); g.quadraticCurveTo(x + l, y, x + l, y + rr);
      g.lineTo(x + l, y + h - rr); g.quadraticCurveTo(x + l, y + h, x + l - rr, y + h);
      g.lineTo(x + rr, y + h); g.quadraticCurveTo(x, y + h, x, y + h - rr);
      g.lineTo(x, y + rr); g.quadraticCurveTo(x, y, x + rr, y);
      g.closePath();
    }
    const PI2 = Math.PI * 2;
    function dessiner(id) {
      const cv = document.createElement('canvas');
      cv.width = cv.height = 256;
      const g = cv.getContext('2d');
      rond(g, 8, 8, 240, 240, 36);
      g.fillStyle = id === 'q' ? '#FFF4D6' : id === 'vide' ? '#F4EEE3' : '#FFFFFF';
      g.fill();
      g.lineWidth = id === 'q' ? 12 : 6;
      g.strokeStyle = id === 'q' ? '#F2B33D' : '#E3D6C0';
      g.stroke();
      if (id === 'pomme') {
        g.fillStyle = '#C0392B';
        g.beginPath(); g.arc(102, 140, 62, 0, PI2); g.fill();
        g.beginPath(); g.arc(154, 140, 62, 0, PI2); g.fill();
        g.beginPath(); g.ellipse(128, 168, 74, 52, 0, 0, PI2); g.fill();
        g.fillStyle = 'rgba(255,255,255,0.45)';
        g.beginPath(); g.ellipse(90, 122, 13, 24, -0.4, 0, PI2); g.fill();
        g.strokeStyle = '#7A4A22'; g.lineWidth = 10; g.lineCap = 'round';
        g.beginPath(); g.moveTo(128, 92); g.quadraticCurveTo(124, 70, 136, 50); g.stroke();
        g.fillStyle = '#2E8B57';
        g.beginPath(); g.ellipse(164, 64, 28, 12, -0.5, 0, PI2); g.fill();
      } else if (id === 'banane') {
        g.lineCap = 'round';
        const arc = (w, coul, rr = 130) => { g.strokeStyle = coul; g.lineWidth = w; g.beginPath(); g.arc(128, 30, rr, 0.27 * Math.PI, 0.73 * Math.PI); g.stroke(); };
        arc(60, '#C99A1E');
        arc(48, '#F5CF3A');
        arc(10, 'rgba(255,255,255,0.45)', 140);
        g.fillStyle = '#6B4A1E';
        for (const a of [0.27 * Math.PI, 0.73 * Math.PI]) { g.beginPath(); g.arc(128 + 130 * Math.cos(a), 30 + 130 * Math.sin(a), 10, 0, PI2); g.fill(); }
      } else if (id === 'orange') {
        g.fillStyle = '#E8731A';
        g.beginPath(); g.arc(128, 142, 84, 0, PI2); g.fill();
        g.lineWidth = 6; g.strokeStyle = '#C85A0A'; g.stroke();
        g.fillStyle = 'rgba(255,255,255,0.22)';
        for (let k = 0; k < 18; k++) { const a = k * 2.4, d = 20 + (k * 37) % 55; g.beginPath(); g.arc(128 + Math.cos(a) * d, 142 + Math.sin(a) * d, 4, 0, PI2); g.fill(); }
        g.fillStyle = 'rgba(255,255,255,0.4)';
        g.beginPath(); g.ellipse(96, 112, 14, 24, -0.5, 0, PI2); g.fill();
        g.fillStyle = '#7A4A22';
        g.beginPath(); g.arc(128, 60, 7, 0, PI2); g.fill();
        g.fillStyle = '#2E8B57';
        g.beginPath(); g.ellipse(154, 52, 26, 11, -0.4, 0, PI2); g.fill();
      } else if (id === 'fraise') {
        const corps = new Path2D();
        corps.moveTo(128, 226);
        corps.bezierCurveTo(36, 170, 40, 78, 92, 72);
        corps.quadraticCurveTo(128, 64, 164, 72);
        corps.bezierCurveTo(216, 78, 220, 170, 128, 226);
        g.fillStyle = '#D63A3A';
        g.fill(corps);
        g.fillStyle = '#F7DC7A';
        for (let y = 98, ligne = 0; y < 212; y += 24, ligne++) {
          for (let x = 60 + (ligne % 2) * 12; x < 200; x += 24) {
            if (g.isPointInPath(corps, x, y) && g.isPointInPath(corps, x, y + 10)) { g.beginPath(); g.ellipse(x, y, 3.5, 6, 0, 0, PI2); g.fill(); }
          }
        }
        g.fillStyle = '#2E8B57';
        for (let k = 0; k < 5; k++) {
          const a = Math.PI + (k / 4) * Math.PI;
          g.beginPath();
          g.moveTo(128 + Math.cos(a - 0.3) * 14, 74 + Math.sin(a - 0.3) * 8);
          g.lineTo(128 + Math.cos(a) * 48, 74 + Math.sin(a) * 26 + 14);
          g.lineTo(128 + Math.cos(a + 0.3) * 14, 74 + Math.sin(a + 0.3) * 8);
          g.fill();
        }
        g.fillRect(122, 40, 12, 32);
      } else if (id === 'q') {
        g.fillStyle = '#E8731A';
        g.font = 'bold 170px sans-serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText('?', 128, 140);
      }
      return cv;
    }
    const matDe = (cv) => {
      const t = new THREE.CanvasTexture(cv);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      return new THREE.MeshBasicMaterial({ map: t });
    };
    const MATS = FRUITS.map((f) => { const cv = dessiner(f.id); f.url = cv.toDataURL('image/png'); return matDe(cv); });
    const MAT_VIDE = matDe(dessiner('vide'));
    const MAT_Q = matDe(dessiner('q'));

    // ---------- le tableau de la grille (dessiné en code)
    const BY = 3.0;
    const X = (c) => (c - 1.5) * 0.92 + (c < 2 ? -0.06 : 0.06);
    const Y = (r) => BY + (1.5 - r) * 0.92 + (r < 2 ? 0.06 : -0.06);
    const panneau = new THREE.Mesh(new THREE.BoxGeometry(4.15, 4.15, 0.16), new THREE.MeshLambertMaterial({ color: '#23324A' }));
    panneau.position.set(0, BY, -0.08);
    panneau.castShadow = true;
    scene.add(panneau);
    const coins=[];
    for(const x of [-2.02,2.02])for(const y of [-2.02,2.02]){const m=new THREE.Mesh(new THREE.SphereGeometry(.055,10,8),new THREE.MeshBasicMaterial({color:'#F2B33D'}));m.position.set(x,BY+y,.03);m.scale.z=.5;scene.add(m);coins.push(m);}
    for (const x of [-1.6, 1.6]) {
      const h = BY - 2.07 + 0.1;
      const pied = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, h, 12), new THREE.MeshLambertMaterial({ color: '#8a5a33' }));
      pied.position.set(x, h / 2, -0.1);
      pied.castShadow = true;
      scene.add(pied);
    }
    for (let br = 0; br < 2; br++) for (let bc = 0; bc < 2; bc++) {
      const fond = new THREE.Mesh(new THREE.PlaneGeometry(1.86, 1.86), new THREE.MeshBasicMaterial({ color: (br + bc) % 2 ? '#CDEBD8' : '#FBD9B0' }));
      fond.position.set((X(bc * 2) + X(bc * 2 + 1)) / 2, (Y(br * 2) + Y(br * 2 + 1)) / 2, 0.02);
      scene.add(fond);
    }
    const geoCase = new THREE.PlaneGeometry(0.84, 0.84);
    const tuiles = [];
    for (let r = 0; r < 4; r++) {
      tuiles.push([]);
      for (let c = 0; c < 4; c++) {
        const t = new THREE.Mesh(geoCase, MAT_VIDE);
        t.position.set(X(c), Y(r), 0.05);
        scene.add(t);
        tuiles[r].push(t);
      }
    }
    // cadres de surlignage : ligne, colonne, carré, et la case « ? »
    const matUnite = new THREE.MeshBasicMaterial({ color: '#F2B33D' });
    function cadre(l, h, mat, e = 0.09) {
      const g = new THREE.Group();
      const barre = (w, hh, x, y) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, hh, 0.06), mat); m.position.set(x, y, 0); g.add(m); };
      barre(l + e, e, 0, h / 2); barre(l + e, e, 0, -h / 2);
      barre(e, h + e, -l / 2, 0); barre(e, h + e, l / 2, 0);
      g.visible = false;
      scene.add(g);
      return g;
    }
    const cadres = { ligne: cadre(3.82, 0.98, matUnite), colonne: cadre(0.98, 3.82, matUnite), carre: cadre(1.94, 1.94, matUnite) };
    const cadreCase = cadre(0.98, 0.98, new THREE.MeshBasicMaterial({ color: '#E8731A' }), 0.11);
    function montrer(type, r, c, couleur) {
      for (const k in cadres) cadres[k].visible = false;
      if (!type) return;
      matUnite.color.set(couleur);
      const o = cadres[type];
      if (type === 'ligne') o.position.set(0, Y(r), 0.12);
      else if (type === 'colonne') o.position.set(X(c), BY, 0.12);
      else { const r0 = r & 2, c0 = c & 2; o.position.set((X(c0) + X(c0 + 1)) / 2, (Y(r0) + Y(r0 + 1)) / 2, 0.12); }
      o.visible = true;
    }
    const pop = (t) => { t.scale.setScalar(0.3); api.tween(t.scale, { x: 1, y: 1, z: 1 }, 0.4, 'rebond'); };
    function afficher(g, cible) {
      for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
        const t = tuiles[r][c];
        t.material = cible && cible[0] === r && cible[1] === c ? MAT_Q : g[r][c] >= 0 ? MATS[g[r][c]] : MAT_VIDE;
        t.scale.setScalar(0.3);
        api.apres((r * 4 + c) * 0.025, () => pop(t));
      }
    }

    // ---------- Renardeau et la fraise compagnon, devant le tableau, sous la grille
    renard.groupe.position.set(-1.35, 0, 2);
    renard.groupe.scale.setScalar(0.7);
    renard.groupe.rotation.set(0, 0.25, 0);
    let ami = null;
    try { ami = await api.objet('fraise', { taille: 0.7, position: [1.45, 0, 2], tourne: -0.3 }); } catch (e) { ami = null; }

    // ---------- déroulé
    let m = -1, juste = 0, erreurs = 0, ouvert = false, fini = false, cur = null, temps = 0, question = '',indices=0,indiceDonne=false;

    const exposer = () => {
      let point = null;
      if (cur) {
        const v = new THREE.Vector3(X(cur.c), Y(cur.r), 0.05).project(camera);
        point = [Math.round(((v.x + 1) / 2) * innerWidth), Math.round(((1 - v.y) / 2) * innerHeight)];
      }
      window['__sudoku-fruits'] = { ouvert, fini, manche: m, erreurs, bon: cur && !fini ? cur.sol[cur.r][cur.c] : -1, type: cur ? cur.type : null, point,indices,coins:coins.length };
    };

    const choisir = (v) => {
      if (!ouvert || fini || !cur) return;
      ouvert = false;
      exposer();
      const { r, c, sol, g, type } = cur;
      const bonV = sol[r][c];
      const t = tuiles[r][c];
      if (v === bonV) {
        const f = FRUITS[bonV];
        if (erreurs === 0) hud.score(++juste);
        hud.temps((m + 1) / MANCHES);
        t.material = MATS[bonV];
        pop(t);
        cadreCase.visible = false;
        montrer(type, r, c, '#2E8B57');
        api.etinceler(new THREE.Vector3(X(c), Y(r), 0.4));
        hud.bandeau(erreurs === 0 ? 'Bravo !' : 'Bien joué !', '#2E8B57', 1000);
        const phrase = `Dans ${NOM[type]}, il manquait ${f.le}.`;
        hud.question(phrase);
        api.dire(`Bravo ! ${phrase}`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        ami?.reagir(true);
        api.apres(3.6, nouvelle);
        return;
      }
      // erreur : on montre l'unité qui contient déjà ce fruit (d'abord celle qui sert à déduire)
      erreurs++;
      const f = FRUITS[v];
      let u = null, conflit = null;
      for (const ty of [type, ...['ligne', 'colonne', 'carre'].filter((x) => x !== type)]) {
        const cell = cellules(ty, r, c).find(([a, b]) => g[a][b] === v);
        if (cell) { u = ty; conflit = cell; break; }
      }
      const phrase = u
        ? `Il y a déjà ${f.un} dans ${NOM[u]}. Un fruit n'y va qu'une fois.`
        : `${f.mot} ne va pas ici. Regarde ${NOM[type]}.`;
      montrer(u || type, r, c, '#C0392B');
      if (conflit) {
        const tc = tuiles[conflit[0]][conflit[1]];
        api.tween(tc.scale, { x: 1.2, y: 1.2, z: 1.2 }, 0.15, 'sortie').then(() => api.tween(tc.scale, { x: 1, y: 1, z: 1 }, 0.5, 'elastique'));
      }
      api.tween(t.rotation, { z: 0.2 }, 0.1, 'sortie').then(() => api.tween(t.rotation, { z: 0 }, 0.5, 'elastique'));
      hud.bandeau('Regarde bien !', '#C0392B', 1600);
      hud.question(phrase);
      api.dire(`${phrase} Regarde ce qui manque.`);
      api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
      ami?.reagir(false);
      api.apres(3.4, () => {
        if (fini) return;
        montrer(m < 3 ? type : null, r, c, '#F2B33D');
        hud.question(question);
        ouvert = true;
        exposer();
      });
    };

    function nouvelle() {
      m++;indiceDonne=false;
      if (m >= MANCHES) return finir();
      erreurs = 0;
      cur = fabriquer(TYPES[m], VIDES[m]);
      const { r, c, type } = cur;
      afficher(cur.g, [r, c]);
      cadreCase.position.set(X(c), Y(r), 0.13);
      cadreCase.visible = true;
      hud.consigne(`Grille ${m + 1} / ${MANCHES} — quel fruit manque ?`);
      if (m < 3) {
        montrer(type, r, c, '#F2B33D');
        question = `Regarde ${NOM[type]}\u00a0: quel fruit manque\u00a0?`;
        api.dire(`Regarde ${NOM[type]}. Quel fruit manque ?`);
      } else {
        montrer(null);
        question = "Quel fruit cache le point d'interrogation\u00a0?";
        api.dire(m === 3
          ? "Quel fruit cache le point d'interrogation ? Commence par la ligne, la colonne ou le carré où il manque le moins de fruits."
          : "Quel fruit cache le point d'interrogation ?");
      }
      hud.question(question);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.apres(0.6, () => { ouvert = true; exposer(); });
    }

    function finir() {
      fini = true;
      ouvert = false;
      montrer(null);
      cadreCase.visible = false;
      api.boutons([]);
      hud.consigne('');
      hud.temps(1);
      const s = juste > 1 ? 's' : '';
      const phrase = `${juste} case${s} trouvée${s} du premier coup sur ${MANCHES}. Un fruit, une seule fois par ligne, colonne et carré !`;
      hud.question(phrase);
      api.jouer(juste >= 4 ? 'Victory_Cheer' : 'Motivational_Cheer');
      ami?.jouer('Danse');
      exposer();
      api.terminer(juste >= 7 ? 3 : juste >= 4 ? 2 : 1, phrase);
    }

    const indice=()=>{if(!ouvert||indiceDonne||!cur)return;indiceDonne=true;indices++;montrer(cur.type,cur.r,cur.c,'#F2B33D');hud.question(`Regarde ${NOM[cur.type]} : quel fruit manque ?`);api.dire(`Regarde ${NOM[cur.type]}.`);exposer();};
    api.boutons([...FRUITS.map((f, i) => ({
      html: `<span style="display:block;font-size:12px;line-height:1.02"><img src="${f.url}" alt="" style="height:25px;width:25px;border-radius:5px"><br>${f.mot}</span>`,
      classe: 'bleu texte',
      touche: String(i + 1),
      action: () => choisir(i),
    })),{html:'<span style="font-size:12px">Indice</span>',classe:'texte violet',action:indice}]);
    api.touchable(renard.groupe, () => { if (ouvert) { api.dire(question); api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' }); } });

    // présentation : une grille complète, puis une ligne, une colonne et un carré surlignés
    hud.score(0);
    hud.temps(0);
    hud.consigne('Le sudoku des fruits');
    hud.question(IDEE);
    api.dire(`Le sudoku des fruits ! Comme dans la leçon avec le gland et la feuille, mais avec quatre fruits. ${IDEE} On ne devine pas : on regarde ce qui manque.`);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Talk_with_Hands_Open' });
    const exemple = remplir();
    afficher(exemple, null);
    exposer();
    api.apres(1.6, () => montrer('ligne', 0, 0, '#F2B33D'));
    api.apres(3.3, () => montrer('colonne', 0, 2, '#F2B33D'));
    api.apres(5.0, () => montrer('carre', 2, 0, '#F2B33D'));
    api.apres(6.8, () => montrer(null));
    api.apres(7.2, nouvelle);

    return (dt) => {
      temps += dt;
      // la case « ? » est entourée d'un cadre qui respire doucement
      cadreCase.scale.setScalar(1 + 0.04 * Math.sin(temps * 6));
    };
  },
};
