// jeux/echec-et-mat.js
// Jeu — Échec et mat ! (logique, leçon 355 « Échec et mat »).
// De petits problèmes de mat en 1 coup sur un échiquier 8 × 8. Les blancs jouent : l'enfant touche une pièce blanche,
// puis sa case. Les coups permis, l'échec, le mat et le pat sont calculés par le code (aucune réponse écrite de mémoire) :
// tout coup qui fait mat est accepté. Une erreur est expliquée (pas d'échec, pat, ou comment le roi noir se sauve).
// Les pièces sont des formes simples three.js (pas de cavalier : aucune tête d'animal dessinée en code). Pas de chrono.
const S = 0.65; // côté d'une case (m)
const H = 0.3; // hauteur du plateau
const MANCHES = 6;
// Positions de départ (les blancs jouent). Le code vérifie chacune et calcule tous les coups qui font mat ;
// une position fausse est simplement écartée. Chaque position peut être retournée gauche-droite.
const PROBLEMES = [
  { b: 'Kg1 Ra1', n: 'Kg8 Pf7 Pg7 Ph7' },
  { b: 'Ke6 Qh7', n: 'Ke8' },
  { b: 'Kf2 Rc7 Rh1', n: 'Ka8' },
  { b: 'Kg6 Qa7', n: 'Kh8' },
  { b: 'Kh1 Bb2 Qg4', n: 'Kg8 Pf7 Pg7 Ph7' },
  { b: 'Ke6 Ra1', n: 'Ke8' },
  { b: 'Kg1 Bd3 Qh5', n: 'Kg8 Rf8 Pf7 Pg7 Ph7' },
  { b: 'Kc2 Rg1 Qd1', n: 'Kh8' },
  { b: 'Kg1 Bc4 Qh5', n: 'Ke8 Qd8 Bf8 Pd7 Pe7 Pf7 Pg7' },
  { b: 'Kb2 Ra7 Rh1', n: 'Ke8' },
  { b: 'Kb6 Qd1', n: 'Ka8' },
  { b: 'Kg1 Qe2 Rd1', n: 'Kh8 Pg7 Ph7' },
];
// nom et genre (1 = féminin)
const NOMS = { K: ['le roi', 0], Q: ['la dame', 1], R: ['la tour', 1], B: ['le fou', 0], P: ['le pion', 0] };
const IDEE = "Quand une pièce menace le roi, il est en échec. S'il ne peut ni fuir, ni prendre l'attaquant, ni se cacher derrière une pièce, c'est échec et mat !";

// ---------- règles des échecs (calculées)
const dans = (f, r) => f >= 0 && f < 8 && r >= 0 && r < 8;
const DIRS = { R: [[1, 0], [-1, 0], [0, 1], [0, -1]], B: [[1, 1], [1, -1], [-1, 1], [-1, -1]] };
DIRS.Q = [...DIRS.R, ...DIRS.B];
DIRS.K = DIRS.Q;

/** Cases où la pièce de la case i peut aller (sans vérifier son propre roi). */
function cibles(pos, i) {
  const p = pos[i];
  const f = i % 8, r = (i - f) / 8;
  const res = [];
  if (p.t === 'P') {
    const d = p.c === 'w' ? 1 : -1;
    if (dans(f, r + d) && !pos[(r + d) * 8 + f]) {
      res.push((r + d) * 8 + f);
      const r0 = p.c === 'w' ? 1 : 6;
      if (r === r0 && !pos[(r + 2 * d) * 8 + f]) res.push((r + 2 * d) * 8 + f);
    }
    for (const df of [-1, 1]) {
      if (!dans(f + df, r + d)) continue;
      const q = pos[(r + d) * 8 + f + df];
      if (q && q.c !== p.c) res.push((r + d) * 8 + f + df);
    }
    return res;
  }
  for (const [df, dr] of DIRS[p.t] || []) {
    let x = f + df, y = r + dr;
    while (dans(x, y)) {
      const q = pos[y * 8 + x];
      if (!q || q.c !== p.c) res.push(y * 8 + x);
      if (q || p.t === 'K') break;
      x += df; y += dr;
    }
  }
  return res;
}

/** La case sq est-elle attaquée par une pièce de couleur c ? */
function attaque(pos, sq, c) {
  const f = sq % 8, r = (sq - f) / 8;
  for (let i = 0; i < 64; i++) {
    const p = pos[i];
    if (!p || p.c !== c || i === sq) continue;
    const pf = i % 8, pr = (i - pf) / 8;
    const adf = Math.abs(f - pf), adr = Math.abs(r - pr);
    if (p.t === 'P') { if (pr + (c === 'w' ? 1 : -1) === r && adf === 1) return true; continue; }
    if (p.t === 'K') { if (Math.max(adf, adr) === 1) return true; continue; }
    const droit = adf === 0 || adr === 0, diag = adf === adr;
    if (!((droit && (p.t === 'R' || p.t === 'Q')) || (diag && (p.t === 'B' || p.t === 'Q')))) continue;
    const df = Math.sign(f - pf), dr = Math.sign(r - pr);
    let x = pf + df, y = pr + dr, libre = true;
    while (x !== f || y !== r) { if (pos[y * 8 + x]) { libre = false; break; } x += df; y += dr; }
    if (libre) return true;
  }
  return false;
}
const jouerSur = (pos, m) => {
  const n = pos.slice();
  const p = n[m.de];
  n[m.vers] = p.t === 'P' && (m.vers < 8 || m.vers >= 56) ? { t: 'Q', c: p.c } : p;
  n[m.de] = null;
  return n;
};
const roiDe = (pos, c) => pos.findIndex((p) => p && p.t === 'K' && p.c === c);
const enEchec = (pos, c) => attaque(pos, roiDe(pos, c), c === 'w' ? 'b' : 'w');
/** Coups permis : on ne prend jamais le roi, et on ne laisse jamais son propre roi en échec. */
function coupsLegaux(pos, c) {
  const res = [];
  for (let i = 0; i < 64; i++) {
    const p = pos[i];
    if (!p || p.c !== c) continue;
    for (const v of cibles(pos, i)) {
      if (pos[v] && pos[v].t === 'K') continue;
      const m = { de: i, vers: v };
      if (!enEchec(jouerSur(pos, m), c)) res.push(m);
    }
  }
  return res;
}
function analyser(pos, m) {
  const apres = jouerSur(pos, m);
  const echec = enEchec(apres, 'b');
  const rep = coupsLegaux(apres, 'b');
  return { apres, echec, rep, mat: echec && !rep.length, pat: !echec && !rep.length };
}
/** Lit une position, la vérifie et calcule tous les coups qui font mat. */
function preparer(pb, miroir) {
  const pos = Array(64).fill(null);
  for (const [c, liste] of [['w', pb.b], ['b', pb.n]]) {
    for (const s of liste.split(' ')) {
      let f = s.charCodeAt(1) - 97;
      const r = Number(s[2]) - 1;
      if (!NOMS[s[0]] || !dans(f, r)) return null;
      if (miroir) f = 7 - f;
      if (pos[r * 8 + f]) return null;
      pos[r * 8 + f] = { t: s[0], c };
    }
  }
  if (roiDe(pos, 'w') < 0 || roiDe(pos, 'b') < 0) return null;
  if (enEchec(pos, 'b') || enEchec(pos, 'w')) return null;
  const legaux = coupsLegaux(pos, 'w');
  const mats = legaux.filter((m) => analyser(pos, m).mat);
  if (!mats.length) return null;
  const nonMats = legaux.filter((m) => !analyser(pos, m).mat);
  const faux = nonMats.find((m) => analyser(pos, m).echec) || nonMats[0] || null;
  return { pos, mats, faux };
}
/** Pourquoi un échec n'est pas mat : la première façon dont les noirs se sauvent. */
function pourquoi(apres, rep) {
  const roi = (r) => apres[r.de].t === 'K';
  let r = rep.find((x) => roi(x) && !apres[x.vers]);
  if (r) return { texte: "Échec, mais pas mat : le roi noir peut s'enfuir sur la case orange.", marque: r.vers };
  r = rep.find(roi);
  if (r) {
    const [nom, f] = NOMS[apres[r.vers].t];
    return { texte: `Échec, mais pas mat : le roi noir peut prendre ${nom}, ${f ? 'elle' : 'il'} n'est pas protégé${f ? 'e' : ''}.`, marque: r.vers };
  }
  r = rep.find((x) => apres[x.vers]);
  if (r) {
    const [nom, f] = NOMS[apres[r.de].t];
    return { texte: `Échec, mais pas mat : ${nom} noir${f ? 'e' : ''} de la case orange peut prendre la pièce qui attaque.`, marque: r.de };
  }
  r = rep[0];
  const [nom, f] = NOMS[apres[r.de].t];
  return { texte: `Échec, mais pas mat : ${nom} noir${f ? 'e' : ''} peut se mettre entre le roi et l'attaquant, sur la case orange.`, marque: r.vers };
}
const xz = (i) => [((i % 8) - 3.5) * S, (3.5 - Math.floor(i / 8)) * S];

export default {
  id: 'echec-et-mat',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 11, 5.6], [0, H, 0.55]], couche: [[0, 9, 7.5], [0, H, 0.2]] });
    api.boutons([]);

    // ---------- plateau dessiné en code
    const bord = 8 * S + 0.32;
    const cadre = new THREE.Mesh(new THREE.BoxGeometry(bord, H - 0.01, bord), new THREE.MeshLambertMaterial({ color: '#8A5A33' }));
    cadre.position.set(0, (H - 0.01) / 2, 0);
    cadre.castShadow = cadre.receiveShadow = true;
    scene.add(cadre);
    const coins=[];
    for(const x of [-1,1])for(const z of [-1,1]){const m=new THREE.Mesh(new THREE.CylinderGeometry(.065,.065,.028,12),new THREE.MeshBasicMaterial({color:'#e4c47f'}));m.position.set(x*(bord/2-.075),H+.016,z*(bord/2-.075));scene.add(m);coins.push(m);}
    const geoCase = new THREE.PlaneGeometry(S, S);
    const geoMarque = new THREE.PlaneGeometry(S * 0.9, S * 0.9);
    const clair = new THREE.MeshLambertMaterial({ color: '#F6E3BF' });
    const fonce = new THREE.MeshLambertMaterial({ color: '#B9825A' });
    const marques = [];
    for (let i = 0; i < 64; i++) {
      const f = i % 8, r = (i - f) / 8;
      const [x, z] = xz(i);
      const c = new THREE.Mesh(geoCase, (f + r) % 2 === 0 ? fonce : clair);
      c.rotation.set(-Math.PI / 2, 0, 0);
      c.position.set(x, H, z);
      c.receiveShadow = true;
      scene.add(c);
      const m = new THREE.Mesh(geoMarque, new THREE.MeshBasicMaterial({ color: '#2E8B57', transparent: true, opacity: 0.6, depthWrite: false }));
      m.rotation.set(-Math.PI / 2, 0, 0);
      m.position.set(x, H + 0.008, z);
      m.visible = false;
      scene.add(m);
      marques.push(m);
    }
    const marquer = (i, couleur, op) => { if (i < 0) return; const o = marques[i]; o.material.color.set(couleur); o.material.opacity = op; o.visible = true; };

    // ---------- pièces (formes simples)
    const cyl = (rh, rb, h) => new THREE.CylinderGeometry(rh, rb, h, 20);
    const G = {
      socle: cyl(0.2, 0.24, 0.08), anneau: cyl(0.205, 0.205, 0.03),
      pionCorps: cyl(0.08, 0.15, 0.22), boule11: new THREE.SphereGeometry(0.11, 16, 12),
      tourCorps: cyl(0.15, 0.17, 0.3), tourHaut: cyl(0.19, 0.18, 0.1), creneau: new THREE.BoxGeometry(0.08, 0.08, 0.08),
      fouCorps: cyl(0.07, 0.15, 0.32), boule12: new THREE.SphereGeometry(0.12, 16, 12), boule4: new THREE.SphereGeometry(0.045, 10, 8),
      dameCorps: cyl(0.08, 0.16, 0.4), col: cyl(0.17, 0.11, 0.08),
      roiCorps: cyl(0.09, 0.17, 0.44), croixV: new THREE.BoxGeometry(0.07, 0.22, 0.07), croixH: new THREE.BoxGeometry(0.2, 0.07, 0.07),
    };
    const MAT = {
      w: new THREE.MeshLambertMaterial({ color: '#FFF8EC' }), b: new THREE.MeshLambertMaterial({ color: '#2B3446' }),
      wa: new THREE.MeshLambertMaterial({ color: '#E8731A' }), ba: new THREE.MeshLambertMaterial({ color: '#7754BC' }),
    };
    function piece(t, c) {
      const g = new THREE.Group();
      const m = MAT[c];
      const mettre = (geo, y, x = 0, z = 0, mat = m) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
      mettre(G.socle, 0.04);
      mettre(G.anneau, 0.095, 0, 0, MAT[c + 'a']);
      if (t === 'P') { mettre(G.pionCorps, 0.21); mettre(G.boule11, 0.38); }
      if (t === 'R') {
        mettre(G.tourCorps, 0.26); mettre(G.tourHaut, 0.46);
        for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; mettre(G.creneau, 0.55, Math.cos(a) * 0.12, Math.sin(a) * 0.12); }
      }
      if (t === 'B') { mettre(G.fouCorps, 0.27); mettre(G.boule12, 0.5).scale.set(1, 1.35, 1); mettre(G.boule4, 0.69); }
      if (t === 'Q') {
        mettre(G.dameCorps, 0.31); mettre(G.col, 0.55);
        for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; mettre(G.boule4, 0.62, Math.cos(a) * 0.13, Math.sin(a) * 0.13); }
        mettre(G.boule4, 0.66).scale.set(1.4, 1.4, 1.4);
      }
      if (t === 'K') { mettre(G.roiCorps, 0.33); mettre(G.col, 0.59); mettre(G.croixV, 0.74); mettre(G.croixH, 0.76); }
      return g;
    }
    const pieces = new Map();
    function afficher(p, anim = false) {
      for (const g of pieces.values()) scene.remove(g);
      pieces.clear();
      p.forEach((q, i) => {
        if (!q) return;
        const g = piece(q.t, q.c);
        const [x, z] = xz(i);
        g.position.set(x, H, z);
        g.userData.case = i;
        scene.add(g);
        pieces.set(i, g);
        if (anim) { g.scale.setScalar(0.01); api.tween(g.scale, { x: 1, y: 1, z: 1 }, 0.45, 'rebond'); }
      });
    }

    // ---------- Renardeau devant l'échiquier
    renard.groupe.position.set(0, 0, 3.75);
    renard.groupe.scale.setScalar(0.95);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });

    // ---------- état
    const tirage = [];
    for (const pb of api.melanger(PROBLEMES)) {
      const p = preparer(pb, Math.random() < 0.5);
      if (p) tirage.push(p);
      if (tirage.length >= MANCHES) break;
    }
    const total = tirage.length;
    let manche = -1, score = 0, ouvert = false, etape = 0, essais = 0, sel = -1, dests = [], indice = -1, fini = false, temps = 0,indices=0,indiceDonne=false;
    let pb = null, pos = null;

    const ecran = (x, y, z) => {
      camera.updateMatrixWorld();
      const v = new THREE.Vector3(x, y, z).project(camera);
      return [Math.round((v.x + 1) / 2 * innerWidth), Math.round((1 - v.y) / 2 * innerHeight)];
    };
    const point = (i) => { const [x, z] = xz(i); return ecran(x, H + (pos && pos[i] ? 0.28 : 0.02), z); };
    const exposer = () => {
      window.__echec = {
        ouvert, manche, etape, score, total, fini,indices,coins:coins.length,
        sol: pb ? [point(pb.mats[0].de), point(pb.mats[0].vers)] : null,
        faux: pb && pb.faux ? [point(pb.faux.de), point(pb.faux.vers)] : null,
      };
    };

    function peindre() {
      for (const o of marques) o.visible = false;
      if (indice >= 0) marquer(indice, '#F2B33D', 0.75);
      if (sel >= 0) marquer(sel, '#F2B33D', 0.85);
      for (const m of dests) marquer(m.vers, '#2E8B57', 0.6);
    }
    function lacher() {
      if (sel >= 0) { const g = pieces.get(sel); if (g) api.tween(g.position, { y: H }, 0.15, 'sortie'); }
      sel = -1;
      dests = [];
      peindre();
    }
    function prendrePiece(c) {
      lacher();
      sel = c;
      dests = coupsLegaux(pos, 'w').filter((m) => m.de === c);
      const g = pieces.get(c);
      if (g) api.tween(g.position, { y: H + 0.15 }, 0.15, 'sortie');
      peindre();
      if (!dests.length) hud.bandeau('Cette pièce ne peut pas bouger', '#2864B7', 1200);
    }

    // ---------- toucher l'échiquier : une pièce, puis sa case
    const rayon = new THREE.Raycaster();
    const plan = new THREE.Plane(new THREE.Vector3(0, 1, 0), -H);
    function casesSous(cx, cy) {
      rayon.setFromCamera(new THREE.Vector2(cx / innerWidth * 2 - 1, -(cy / innerHeight) * 2 + 1), camera);
      let surPiece = -1, auSol = -1;
      const hit = rayon.intersectObjects([...pieces.values()], true)[0];
      if (hit) { let o = hit.object; while (o && o.userData.case === undefined) o = o.parent; if (o) surPiece = o.userData.case; }
      const p = rayon.ray.intersectPlane(plan, new THREE.Vector3());
      if (p) { const f = Math.floor(p.x / S + 4), r = Math.floor(4 - p.z / S); if (dans(f, r)) auSol = r * 8 + f; }
      return { surPiece, auSol };
    }
    function toucher({ surPiece, auSol }) {
      if (!ouvert) return;
      if (sel >= 0) {
        const d = [surPiece, auSol].find((c) => c >= 0 && dests.some((m) => m.vers === c));
        if (d !== undefined) { jouerCoup(dests.find((m) => m.vers === d)); return; }
      }
      const c = surPiece >= 0 ? surPiece : auSol;
      if (c < 0) { lacher(); return; }
      const p = pos[c];
      if (p && p.c === 'w') { if (c === sel) lacher(); else prendrePiece(c); }
      else if (p && p.c === 'b') { lacher(); hud.bandeau(p.t === 'K' ? 'On ne prend jamais le roi !' : 'Tu joues les blancs', '#2864B7', 1300); }
      else lacher();
    }
    const toile = document.getElementById('scene');
    let appui = null;
    toile.addEventListener('pointerdown', (e) => { appui = [e.clientX, e.clientY]; });
    toile.addEventListener('pointerup', (e) => {
      if (!appui || api.etat.enPause || api.etat.fini) return;
      const loin = Math.hypot(e.clientX - appui[0], e.clientY - appui[1]) > 30;
      appui = null;
      if (!loin) toucher(casesSous(e.clientX, e.clientY));
    });

    // ---------- déroulé
    async function deplacer(m) {
      const g = pieces.get(m.de), prise = pieces.get(m.vers);
      const [x, z] = xz(m.vers);
      if (prise) api.tween(prise.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.3, 'sortie');
      if (g) {
        await api.tween(g.position, { y: H + 0.15 }, 0.1, 'sortie');
        await api.tween(g.position, { x, z }, 0.4, 'entreeSortie');
        await api.tween(g.position, { y: H }, 0.12, 'sortie');
      }
    }
    function montrerMat(a) {
      afficher(a.apres);
      for (const o of marques) o.visible = false;
      const roi = roiDe(a.apres, 'b');
      marquer(roi, '#C0392B', 0.75);
      const [x, z] = xz(roi);
      const g = pieces.get(roi);
      if (g) api.tween(g.rotation, { z: 0.5 }, 0.6, 'rebond');
      api.etinceler(new THREE.Vector3(x, H + 0.6, z));
      hud.temps((manche + 1) / total);
    }
    async function jouerCoup(m) {
      ouvert = false;
      exposer();
      sel = -1; dests = [];
      peindre();
      await deplacer(m);
      const a = analyser(pos, m);
      if (a.mat) gagne(a); else rate(a);
    }
    function gagne(a) {
      hud.score(++score);
      montrerMat(a);
      hud.bandeau('Échec et mat !', '#2E8B57', 1400);
      const texte = `${essais ? 'Bien joué' : 'Bravo'} ! Le roi noir est en échec et rien ne peut le sauver : échec et mat !`;
      hud.question(texte);
      api.dire(texte);
      api.jouer('Victory_Cheer', { boucle: false, puis: 'Idle_11' });
      api.apres(5, nouvelle);
    }
    async function rate(a) {
      essais++;
      const roi = roiDe(a.apres, 'b');
      let texte, titre;
      if (a.pat) {
        titre = 'Pat : partie nulle';
        texte = "Pat ! Le roi noir n'est pas en échec, mais les noirs ne peuvent plus jouer. Personne ne gagne.";
        marquer(roi, '#F2B33D', 0.75);
      } else if (!a.echec) {
        titre = 'Pas d\u2019échec';
        texte = "Ce coup ne menace pas le roi noir : il n'est pas en échec. Cherche un coup qui l'attaque.";
      } else {
        titre = 'Échec, mais pas mat';
        const p = pourquoi(a.apres, a.rep);
        texte = p.texte;
        marquer(roi, '#C0392B', 0.7);
        marquer(p.marque, '#E8731A', 0.85);
      }
      hud.bandeau(titre, '#C0392B', 1800);
      hud.question(texte);
      api.dire(texte);
      api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
      await api.attendre(5);
      if (fini) return;
      afficher(pos);
      if (essais >= 2) { solution(); return; }
      indice = pb.mats[0].de;
      peindre();
      const t2 = `Essaie encore ! Indice : c'est ${NOMS[pos[indice].t][0]} de la case jaune qui peut faire mat.`;
      hud.question(t2);
      api.dire(t2);
      api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' });
      ouvert = true;
      etape++;
      exposer();
    }
    async function solution() {
      const m = pb.mats[0];
      const nom = NOMS[pos[m.de].t][0];
      indice = -1; sel = -1; dests = [];
      peindre();
      marquer(m.de, '#F2B33D', 0.85);
      marquer(m.vers, '#2E8B57', 0.7);
      const texte = `Regarde : ${nom} va sur la case verte. Le roi noir ne peut plus être sauvé, échec et mat !`;
      hud.question(texte);
      api.dire(texte);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      await api.attendre(1.2);
      await deplacer(m);
      montrerMat(analyser(pos, m));
      api.apres(5, nouvelle);
    }
    function nouvelle() {
      manche++;
      if (manche >= total) { finir(); return; }
      pb = tirage[manche];
      pos = pb.pos;
      essais = 0; indice = -1; sel = -1; dests = [];indiceDonne=false;
      afficher(pos, true);
      peindre();
      hud.consigne(`Problème ${manche + 1}/${total} · échec et mat`);
      const [b]=api.boutons([{html:'<span style="font-size:16px">Indice</span>',classe:'texte violet',action:()=>{if(!ouvert||indiceDonne)return;indiceDonne=true;indices++;lacher();indice=pb.mats[0].de;peindre();hud.question('La pièce jaune peut faire mat. Cherche sa bonne case.');api.dire('La pièce jaune peut faire mat.');exposer();}}]);b.style.height='48px';
      hud.temps(manche / total);
      const q = pb.mats.length > 1 ? 'Les blancs jouent. Trouve un coup qui fait échec et mat !' : "Les blancs jouent. Trouve le coup qui fait échec et mat !";
      hud.question(q);
      api.dire(q);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.apres(0.6, () => { ouvert = true; etape++; exposer(); });
    }
    function finir() {
      fini = true;
      ouvert = false;
      exposer();
      hud.question(null);
      hud.consigne('');api.boutons([]);
      hud.temps(1);
      api.jouer(score >= total / 2 ? 'Victory_Cheer' : 'Motivational_Cheer', { boucle: false, puis: 'Idle_11' });
      const s = score > 1 ? 's' : '';
      api.terminer(score >= total - 1 ? 3 : score >= total / 2 ? 2 : 1,
        `${score} mat${s} sur ${total} ! Échec et mat : le roi est en échec et rien ne peut le sauver.`);
    }

    hud.score(0);
    hud.temps(0);
    hud.consigne('Échec et mat ! On ne prend jamais le roi.');
    if (!total) {
      hud.question(IDEE);
      api.apres(3, () => { fini = true; api.terminer(1, "Échec et mat : le roi est en échec et rien ne peut le sauver."); });
      return () => {};
    }
    hud.question(IDEE);
    api.dire(`Échec et mat ! ${IDEE}`);
    pos = tirage[0].pos;
    afficher(pos, true);
    pos = null;
    exposer();
    api.apres(7, nouvelle);

    return (dt) => {
      temps += dt;
      // la case de l'indice clignote doucement
      if (indice >= 0 && sel !== indice && marques[indice].visible) marques[indice].material.opacity = 0.45 + 0.35 * Math.abs(Math.sin(temps * 3));
    };
  },
};
