// jeux/labyrinthe-minotaure.js
// Jeu — Le fil d'Ariane (contes et mythes, après la leçon 403 « Ulysse et le Minotaure »).
// Un labyrinthe vu de haut, généré puis vérifié par le code : tout est relié, le chemin vers le centre existe,
// il est assez long et il a des carrefours. Renardeau joue Thésée. L'enfant le guide avec les flèches (ou en
// glissant le doigt) : le fil rouge se déroule derrière lui et s'enroule s'il revient sur ses pas. Au centre, il
// prend l'étoile et répond à une question : Thésée ou Ulysse ? Puis il suit le fil pour ressortir.
// Le Minotaure n'est jamais montré : Renardeau raconte. Pas de chrono, pas de vies.
const ID = 'labyrinthe-minotaure';
const MANCHES = 6;
const TAILLES = [3, 3, 5, 5, 5, 5];
const S = 1;       // côté d'une case, en mètres
const H = 0.42;    // hauteur des murs
const VITESSE = 3.2;
const DIRS = {
  n: { dr: -1, dc: 0, oppose: 's', touche: 'ArrowUp' },
  s: { dr: 1, dc: 0, oppose: 'n', touche: 'ArrowDown' },
  o: { dr: 0, dc: -1, oppose: 'e', touche: 'ArrowLeft' },
  e: { dr: 0, dc: 1, oppose: 'o', touche: 'ArrowRight' },
};
const HEROS = ['Thésée', 'Ulysse'];
const QUESTIONS = [
  { q: 'Qui entre dans le labyrinthe de Crète ?', r: 0, fait: 'Thésée entre dans le labyrinthe de Crète pour affronter le Minotaure.' },
  { q: "Qui reçoit la pelote de fil d'Ariane ?", r: 0, fait: 'La princesse Ariane donne une pelote de fil à Thésée.' },
  { q: "Qui est le prince d'Athènes ?", r: 0, fait: "Thésée est le prince d'Athènes." },
  { q: 'Qui affronte le Minotaure ?', r: 0, fait: 'Thésée affronte le Minotaure, moitié homme, moitié taureau.' },
  { q: "Qui est le roi rusé de l'île d'Ithaque ?", r: 1, fait: "Ulysse est le roi rusé de l'île d'Ithaque." },
  { q: 'Qui dit au cyclope : « Je m\'appelle Personne » ?', r: 1, fait: "Ulysse dit au cyclope qu'il s'appelle « Personne ». Alors personne ne vient aider le géant." },
  { q: 'Qui met dix ans à rentrer chez lui ?', r: 1, fait: 'Après la guerre de Troie, Ulysse met dix ans à rentrer chez lui.' },
  { q: "De quel héros l'Odyssée raconte-t-elle le voyage ?", r: 1, fait: "L'Odyssée, un poème très ancien attribué à Homère, raconte le voyage d'Ulysse." },
];
const RECITS = [
  "Thésée, prince d'Athènes, entre dans le labyrinthe de Crète.",
  'La princesse Ariane lui a donné une pelote de fil. Il la déroule en avançant.',
  'Quelque part vit le Minotaure, moitié homme, moitié taureau. Thésée avance sans peur.',
  "Le labyrinthe est grand. Sans le fil, on s'y perdrait !",
  'Les couloirs se ressemblent tous. Le fil montre le chemin parcouru.',
  "Dernier labyrinthe ! Ulysse n'est pas ici : lui, c'est le roi d'Ithaque.",
];
const IDEE = "Thésée et Ulysse sont deux héros grecs différents. Thésée a suivi le fil d'Ariane pour sortir du labyrinthe.";
const nb = (t) => t.replace(/ ([:!?;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');

function voisinDe(murs, N, r, c, d) {
  if (murs[r][c][d]) return null;
  const r2 = r + DIRS[d].dr, c2 = c + DIRS[d].dc;
  return r2 >= 0 && r2 < N && c2 >= 0 && c2 < N ? [r2, c2] : null;
}
const ouverturesDe = (murs, r, c) => Object.keys(DIRS).filter((d) => !murs[r][c][d]);

/** Labyrinthe parfait (exploration en profondeur depuis l'entrée, en bas au milieu). */
function generer(N, hasard) {
  const mid = (N - 1) / 2;
  const murs = Array.from({ length: N }, () => Array.from({ length: N }, () => ({ n: true, s: true, o: true, e: true })));
  const vu = Array.from({ length: N }, () => Array(N).fill(false));
  const pile = [[N - 1, mid]];
  vu[N - 1][mid] = true;
  while (pile.length) {
    const [r, c] = pile[pile.length - 1];
    const libres = Object.keys(DIRS).filter((d) => {
      const r2 = r + DIRS[d].dr, c2 = c + DIRS[d].dc;
      return r2 >= 0 && r2 < N && c2 >= 0 && c2 < N && !vu[r2][c2];
    });
    if (!libres.length) { pile.pop(); continue; }
    const d = libres[hasard(libres.length)];
    const r2 = r + DIRS[d].dr, c2 = c + DIRS[d].dc;
    murs[r][c][d] = false;
    murs[r2][c2][DIRS[d].oppose] = false;
    vu[r2][c2] = true;
    pile.push([r2, c2]);
  }
  murs[N - 1][mid].s = false; // l'entrée
  return murs;
}

/** Vérifie le labyrinthe : toutes les cases atteignables depuis le centre, longueur du chemin, carrefours. */
function analyser(murs, N) {
  const mid = (N - 1) / 2;
  const dist = Array.from({ length: N }, () => Array(N).fill(-1));
  dist[mid][mid] = 0;
  const f = [[mid, mid]];
  while (f.length) {
    const [r, c] = f.shift();
    for (const d of Object.keys(DIRS)) {
      const v = voisinDe(murs, N, r, c, d);
      if (v && dist[v[0]][v[1]] < 0) { dist[v[0]][v[1]] = dist[r][c] + 1; f.push(v); }
    }
  }
  if (dist.some((l) => l.some((x) => x < 0))) return null;
  let p = [N - 1, mid], carrefours = 0, garde = 0;
  while (dist[p[0]][p[1]] > 0 && garde++ < 100) {
    if (ouverturesDe(murs, p[0], p[1]).length >= 3) carrefours++;
    let suivant = null;
    for (const d of Object.keys(DIRS)) {
      const v = voisinDe(murs, N, p[0], p[1], d);
      if (v && dist[v[0]][v[1]] === dist[p[0]][p[1]] - 1) suivant = v;
    }
    if (!suivant) return null;
    p = suivant;
  }
  if (p[0] !== mid || p[1] !== mid) return null;
  return { dist, longueur: dist[N - 1][mid] + 1, carrefours };
}

export default {
  id: ID,
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    api.cadrer({ debout: [[0, 10, 5.3], [0, 0, 0]], couche: [[0, 11.5, 4.6], [0, 0, 0.3]] });

    // sol d'herbe dessiné en code (pas de sapins : rien ne doit cacher le labyrinthe)
    const sol = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshLambertMaterial({ color: '#8fd16a' }));
    sol.rotation.set(-Math.PI / 2, 0, 0);
    sol.receiveShadow = true;
    scene.add(sol);

    const matMur = new THREE.MeshLambertMaterial({ color: '#1F5B45' });
    const matSol = new THREE.MeshLambertMaterial({ color: '#F1D9A7' });
    const matCentre = new THREE.MeshLambertMaterial({ color: '#F2B33D' });
    const matFil = new THREE.MeshLambertMaterial({ color: '#C0392B' });
    const geoH = new THREE.BoxGeometry(S + 0.12, H, 0.12);
    const geoV = new THREE.BoxGeometry(0.12, H, S + 0.12);

    await api.chargerObjets(['etoile'], 0.55);
    const etoile = api.copie('etoile');
    scene.add(etoile);

    // le fil : une réserve de segments rouges
    const geoFil = new THREE.BoxGeometry(1, 0.05, 0.1);
    const segs = [];
    for (let i = 0; i < 80; i++) {
      const m = new THREE.Mesh(geoFil, matFil);
      m.visible = false;
      scene.add(m);
      segs.push(m);
    }

    renard.groupe.scale.setScalar(0.45);

    let N = 3, mid = 1, murs = null, dist = null, lab = null;
    let cur = [0, 0], pile = [], file = [], bouge = false, porte = false;
    let phase = 'attente', manche = -1, juste = 0, tic = 0, enErreur = false, texte = '', t = 0,indices=0,piliers=0;
    const anneauIndice=new THREE.Mesh(new THREE.TorusGeometry(S*.28,.035,8,24),new THREE.MeshBasicMaterial({color:'#F2B33D'}));anneauIndice.rotation.x=-Math.PI/2;anneauIndice.visible=false;scene.add(anneauIndice);
    const tirage = api.melanger([
      ...api.melanger(QUESTIONS.filter((q) => q.r === 0)).slice(0, 3),
      ...api.melanger(QUESTIONS.filter((q) => q.r === 1)).slice(0, 3),
    ]);

    const monde = (r, c) => new THREE.Vector3((c - mid) * S, 0, (r - mid) * S);
    const dehors = () => new THREE.Vector3(0, 0, (N - 1 - mid) * S + 0.9 * S);
    const voisin = (r, c, d) => voisinDe(murs, N, r, c, d);
    const memeCase = (a, b) => !!a && !!b && a[0] === b[0] && a[1] === b[1];

    function construire() {
      if (lab) scene.remove(lab);
      lab = new THREE.Group();
      scene.add(lab);
      const L = N * S;
      piliers=0;for(const x of [-S*.62,S*.62]){const m=new THREE.Mesh(new THREE.CylinderGeometry(.10,.15,.46,10),new THREE.MeshLambertMaterial({color:'#d2bea0'}));m.position.set(x,.23,L/2+.24);lab.add(m);piliers++;}
      const dalle = new THREE.Mesh(new THREE.PlaneGeometry(L, L), matSol);
      dalle.rotation.set(-Math.PI / 2, 0, 0);
      dalle.position.set(0, 0.01, 0);
      dalle.receiveShadow = true;
      const centre = new THREE.Mesh(new THREE.PlaneGeometry(S * 0.86, S * 0.86), matCentre);
      centre.rotation.set(-Math.PI / 2, 0, 0);
      centre.position.set(0, 0.015, 0);
      const d = dehors();
      const allee = new THREE.Mesh(new THREE.PlaneGeometry(S * 0.8, d.z - L / 2 + 0.35), matSol);
      allee.rotation.set(-Math.PI / 2, 0, 0);
      allee.position.set(0, 0.01, (L / 2 + d.z + 0.35) / 2);
      const pelote = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 14), new THREE.MeshLambertMaterial({ color: '#A93226' }));
      pelote.position.set(d.x, 0.17, d.z);
      pelote.castShadow = true;
      lab.add(dalle, centre, allee, pelote);
      const mur = (x, z, horizontal) => {
        const m = new THREE.Mesh(horizontal ? geoH : geoV, matMur);
        m.position.set(x, H / 2, z);
        m.castShadow = m.receiveShadow = true;
        lab.add(m);
      };
      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
          const p = monde(r, c);
          if (murs[r][c].n) mur(p.x, p.z - S / 2, true);
          if (murs[r][c].o) mur(p.x - S / 2, p.z, false);
          if (r === N - 1 && murs[r][c].s) mur(p.x, p.z + S / 2, true);
          if (c === N - 1 && murs[r][c].e) mur(p.x + S / 2, p.z, false);
        }
      }
    }

    function preparer(m) {
      N = TAILLES[m];
      mid = (N - 1) / 2;
      let choisi = null, note = -1;
      for (let essai = 0; essai < 400; essai++) {
        const mu = generer(N, api.hasard);
        const a = analyser(mu, N);
        if (!a) continue;
        const ok = N === 3 ? a.longueur >= 3 : a.longueur >= 7 && a.carrefours >= 2;
        const n = a.longueur + a.carrefours * 2;
        if (ok) { choisi = { murs: mu, ...a }; break; }
        if (n > note) { note = n; choisi = { murs: mu, ...a }; }
      }
      murs = choisi.murs;
      dist = choisi.dist;
      construire();
      const e = monde(N - 1, mid);
      renard.groupe.position.set(e.x, 0, e.z);
      cur = [N - 1, mid];
      pile = [cur];
      porte = false;
      etoile.visible = true;
      etoile.scale.setScalar(1);
      etoile.position.set(0, 0.12, 0);
    }

    function prochainDir() {
      if (phase === 'entree') {
        for (const d of Object.keys(DIRS)) {
          const v = voisin(cur[0], cur[1], d);
          if (v && dist[v[0]][v[1]] === dist[cur[0]][cur[1]] - 1) return d;
        }
      }
      if (phase === 'sortie') {
        const p = pile[pile.length - 2];
        for (const d of Object.keys(DIRS)) if (memeCase(voisin(cur[0], cur[1], d), p)) return d;
      }
      return null;
    }
    function exposer() {
      const d = prochainDir();
      const prochain = d ? DIRS[d].touche : null;
      window['__labyrinthe-minotaure'] = {
        phase, manche, bouge, tic, fini: phase === 'fini', taille: N, case: cur.slice(),
        prochain,indices,piliers,
        mauvaise: Object.values(DIRS).map((v) => v.touche).find((k) => k !== prochain) || null,
        bon: phase === 'question' ? tirage[manche].r : -1,
      };
    }

    const indice=()=>{if(bouge||!['entree','sortie'].includes(phase))return;const d=prochainDir();if(!d)return;const v=voisin(cur[0],cur[1],d);if(!v)return;indices++;anneauIndice.position.copy(monde(v[0],v[1]));anneauIndice.position.y=.075;anneauIndice.visible=true;hud.question('Indice : avance vers le cercle doré.');api.dire('Avance vers le cercle doré.');exposer();};
    const fleches = () => api.boutons([
      { html: '⬅️', classe: 'bleu', action: () => deplacer('o'), touche: 'ArrowLeft' },
      { html: '⬆️', classe: 'bleu', action: () => deplacer('n'), touche: 'ArrowUp' },
      { html: '⬇️', classe: 'bleu', action: () => deplacer('s'), touche: 'ArrowDown' },
      {html:'➡️',classe:'bleu',action:()=>deplacer('e'),touche:'ArrowRight'},
      {html:'<span style="font-size:13px">Indice</span>',classe:'texte violet',action:indice},
    ]);
    api.glisser((sens) => deplacer({ gauche: 'o', droite: 'e', haut: 'n', bas: 's' }[sens]));

    function oups(phrase, titre) {
      enErreur = true;
      hud.bandeau(titre, '#C0392B', 1300);
      hud.question(nb(phrase));
      api.dire(phrase);
      api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
      exposer();
    }

    function deplacer(d) {
      tic++;anneauIndice.visible=false;
      if (!d || bouge || (phase !== 'entree' && phase !== 'sortie')) { exposer(); return; }
      const [r, c] = cur;
      const v = voisin(r, c, d);
      if (phase === 'entree') {
        if (!v) {
          if (!murs[r][c][d]) oups("C'est la sortie. Va d'abord chercher l'étoile au centre.", "Le centre d'abord !");
          else oups('Il y a un mur par là. Essaie un autre chemin.', 'Un mur !');
          return;
        }
      } else if (!memeCase(v, pile[pile.length - 2])) {
        if (!v) oups('Il y a un mur par là. Suis le fil rouge.', 'Un mur !');
        else oups('Suis le fil rouge : il te ramène vers la sortie.', 'Suis le fil !');
        return;
      }
      // on avance jusqu'au prochain carrefour, cul-de-sac ou au centre
      const route = [];
      let pos = [r, c], dir = d;
      for (let k = 0; k < 40; k++) {
        const n = voisin(pos[0], pos[1], dir);
        if (!n) break;
        route.push(n);
        pos = n;
        if (phase === 'entree' && n[0] === mid && n[1] === mid) break;
        const autres = ouverturesDe(murs, n[0], n[1]).filter((x) => x !== DIRS[dir].oppose);
        if (autres.length !== 1) break;
        dir = autres[0];
      }
      if (!route.length) { exposer(); return; }
      if (enErreur) { enErreur = false; hud.question(nb(texte)); }
      file = route.map((cible) => ({ c: cible, parti: false, recule: false }));
      bouge = true;
      api.jouer('Running');
      exposer();
    }

    function avancer(dt) {
      const e = file[0];
      const rp = renard.groupe.position;
      const cible = monde(e.c[0], e.c[1]);
      if (!e.parti) {
        e.parti = true;
        e.recule = memeCase(pile[pile.length - 2], e.c);
        if (e.recule) pile.pop(); // le fil s'enroule
        renard.groupe.rotation.set(0, Math.atan2(cible.x - rp.x, cible.z - rp.z), 0);
      }
      const dx = cible.x - rp.x, dz = cible.z - rp.z, l = Math.hypot(dx, dz), pas = VITESSE * dt;
      if (l <= pas) {
        rp.set(cible.x, 0, cible.z);
        if (!e.recule) pile.push(e.c); // le fil se déroule
        cur = e.c;
        file.shift();
        if (!file.length) arrivee();
      } else {
        rp.set(rp.x + (dx / l) * pas, 0, rp.z + (dz / l) * pas);
      }
    }

    function arrivee() {
      bouge = false;
      api.jouer('Idle_11');
      if (phase === 'entree' && cur[0] === mid && cur[1] === mid) return auCentre();
      if (phase === 'sortie' && pile.length === 1) return sortir();
      exposer();
    }

    function auCentre() {
      anneauIndice.visible=false;phase = 'question';
      enErreur = false;
      porte = true;
      etoile.scale.setScalar(0.3);
      api.tween(etoile.scale, { x: 1, y: 1, z: 1 }, 0.5, 'rebond');
      api.etinceler(new THREE.Vector3(0, 0.8, 0));
      renard.groupe.rotation.set(0, 0, 0);
      const q = tirage[manche];
      hud.bandeau("L'étoile !", '#2E8B57', 900);
      hud.consigne(`Labyrinthe ${manche + 1} / ${MANCHES} — réponds`);
      hud.question(nb(q.q));
      api.dire(`Tu as l'étoile ! ${q.q}`);
      api.jouer('Hop_with_Arms_Raised', { boucle: false, puis: 'Idle_11' });
      api.boutons([
        { html: HEROS[0], classe: 'vert texte', action: () => repondre(0), touche: '1' },
        { html: HEROS[1], classe: 'violet texte', action: () => repondre(1), touche: '2' },
      ]);
      exposer();
    }

    function repondre(i) {
      if (phase !== 'question') return;
      tic++;
      phase = 'reponse';
      api.boutons([]);
      const q = tirage[manche];
      const nom = HEROS[q.r];
      if (i === q.r) {
        hud.score(++juste);
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        hud.question(nb(q.fait));
        api.dire(`Bravo ! ${q.fait}`);
        api.jouer('Victory_Cheer', { boucle: false, puis: 'Idle_11' });
        api.apres(4.5, debutSortie);
      } else {
        hud.bandeau(`C'était ${nom}`, '#C0392B', 2000);
        hud.question(nb(`C'était ${nom}. ${q.fait}`));
        api.dire(`Pas tout à fait : c'était ${nom}. ${q.fait}`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        api.apres(6, debutSortie);
      }
      exposer();
    }

    function debutSortie() {
      phase = 'sortie';
      enErreur = false;
      texte = 'Suis le fil rouge pour ressortir.';
      hud.consigne(`Labyrinthe ${manche + 1} / ${MANCHES} — suis le fil`);
      hud.question(nb(texte));
      api.dire(manche === 0 ? 'Maintenant, suis le fil rouge pour ressortir, comme Thésée.' : 'Suis le fil pour ressortir.');
      fleches();
      exposer();
    }

    function sortir() {
      phase = 'dehors';
      bouge = true;
      api.boutons([]);
      pile = [];
      const d = dehors();
      renard.groupe.rotation.set(0, 0, 0);
      api.jouer('Running');
      exposer();
      api.tween(renard.groupe.position, { x: d.x, z: d.z }, 0.6, 'lineaire').then(() => {
        bouge = false;
        porte = false;
        api.etinceler(new THREE.Vector3(d.x, 1.2, d.z));
        etoile.visible = false;
        hud.temps((manche + 1) / MANCHES);
        hud.bandeau('Sorti !', '#2E8B57', 900);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        api.apres(1.4, nouvelle);
        exposer();
      });
    }

    function nouvelle() {
      manche++;
      if (manche >= MANCHES) return finir();
      if (manche > 0) preparer(manche);
      renard.groupe.rotation.set(0, Math.PI, 0);
      phase = 'entree';
      enErreur = false;
      texte = RECITS[manche];
      hud.consigne(`Labyrinthe ${manche + 1} / ${MANCHES} — va au centre`);
      hud.question(nb(texte));
      api.dire(texte + (manche === 0 ? ' Touche les flèches pour avancer.' : ''));
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      fleches();
      exposer();
    }

    function finir() {
      phase = 'fini';
      api.boutons([]);
      hud.question(null);
      hud.consigne('');
      renard.groupe.rotation.set(0, 0, 0);
      api.jouer(juste >= 3 ? 'Victory_Cheer' : 'Motivational_Cheer');
      const s = juste > 1 ? 's' : '';
      exposer();
      api.terminer(juste >= 5 ? 3 : juste >= 3 ? 2 : 1,
        `${juste} bonne${s} réponse${s} sur ${MANCHES}. Thésée suit le fil d'Ariane ; Ulysse trompe le cyclope.`);
    }

    function dessinerFil() {
      const pts = [dehors()];
      for (const [r, c] of pile) pts.push(monde(r, c));
      pts.push(renard.groupe.position.clone());
      for (let i = 0; i < segs.length; i++) {
        const seg = segs[i];
        if (i >= pts.length - 1) { seg.visible = false; continue; }
        const a = pts[i], b = pts[i + 1];
        const dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz);
        seg.visible = l > 0.01;
        if (!seg.visible) continue;
        seg.position.set((a.x + b.x) / 2, 0.045, (a.z + b.z) / 2);
        seg.rotation.set(0, -Math.atan2(dz, dx), 0);
        seg.scale.set(l + 0.1, 1, 1);
      }
    }

    // début : le premier labyrinthe est prêt pendant que Renardeau présente le jeu
    preparer(0);
    renard.groupe.rotation.set(0, 0, 0);
    api.jouer('Wave_One_Hand');
    api.boutons([]);
    hud.consigne("Le fil d'Ariane");
    hud.question(nb(IDEE));
    hud.temps(0);
    hud.score(0);
    api.dire(`${IDEE} Je joue Thésée : guide-moi !`);
    exposer();
    api.apres(6, nouvelle);

    return (dt) => {
      t += dt;
      if (file.length) avancer(dt);
      const rp = renard.groupe.position;
      if (porte) etoile.position.set(rp.x, 0.95 + 0.06 * Math.sin(t * 5), rp.z);
      else etoile.position.set(0, 0.12 + 0.08 * Math.sin(t * 3), 0);
      etoile.rotation.set(0, etoile.rotation.y + dt * 1.5, 0);
      dessinerFil();
    };
  },
};
