import { decorApprentissage } from '../decor-apprentissages-studio.js';
// jeux/atelier-formes.js
// Jeu — L'atelier des formes (arts plastiques, après la leçon 260 « Lignes et formes »).
// Renardeau décrit un tableau sans sujet précis (« Trois lignes ondulées bleues, en bas »). L'enfant touche le bon
// dessin parmi 4 gros boutons (droite, courbe, brisée, ondulée, rond, carré, rectangle, triangle). Le bon élément se
// trace alors sur la toile du chevalet. Au bout de 4 éléments, le tableau est encadré. Deux tableaux, 8 manches.
// Au 2e tableau, Renardeau décrit sans donner le nom (« une ligne qui fait des pointes »).
// Pas de chrono, pas de vies. Une erreur est toujours expliquée, puis l'enfant réessaie.
// Chevalet, toile, cadre et dessins : formes simples three.js. Aucun personnage dessiné en code.
const ID = 'atelier-formes';
const NB = 8;
const C = {
  orange: '#E8731A', vert: '#2E8B57', bleu: '#2864B7', violet: '#7754BC', rouge: '#C0392B',
  or: '#F2B33D', encre: '#23324A', creme: '#FFF8EC',
};

// Les huit lignes et formes de la leçon, avec leur dessin pour les boutons (SVG dessiné en code).
const T = {
  droite: { famille: 'ligne', un: 'une ligne droite', court: 'elle va tout droit', fait: 'Une ligne droite va tout droit, comme un fil tendu.', svg: '<line x1="6" y1="34" x2="58" y2="10"/>' },
  courbe: { famille: 'ligne', un: 'une ligne courbe', court: 'elle est arrondie', fait: 'Une ligne courbe est arrondie, comme un arc-en-ciel.', svg: '<path d="M6 38 Q32 -8 58 38"/>' },
  brisee: { famille: 'ligne', un: 'une ligne brisée', court: 'elle fait des pointes', fait: 'Une ligne brisée fait des pointes, comme un éclair.', svg: '<polyline points="4,32 15,10 26,32 37,10 48,32 60,12"/>' },
  ondulee: { famille: 'ligne', un: 'une ligne ondulée', court: 'elle fait des vagues', fait: 'Une ligne ondulée fait des vagues, comme un serpent.', svg: '<path d="M4 22 Q11 6 18 22 T32 22 T46 22 T60 22"/>' },
  rond: { famille: 'forme', un: 'un rond', court: "il n'a pas de coin", fait: "Le rond est une ligne qui se referme. Il n'a pas de coin.", svg: '<circle cx="32" cy="22" r="17"/>' },
  carre: { famille: 'forme', un: 'un carré', court: 'il a 4 côtés égaux', fait: 'Le carré a quatre côtés égaux et quatre angles droits.', svg: '<rect x="15" y="5" width="34" height="34"/>' },
  rectangle: { famille: 'forme', un: 'un rectangle', court: 'il a deux longs côtés et deux courts', fait: 'Le rectangle a quatre angles droits. Celui-ci est allongé ; le carré est un rectangle particulier.', svg: '<rect x="3" y="12" width="58" height="22"/>' },
  triangle: { famille: 'forme', un: 'un triangle', court: 'il a 3 côtés', fait: 'Le triangle a 3 côtés.', svg: '<polygon points="32,4 59,39 5,39"/>' },
};
const icone = (t) => `<svg width="64" height="44" viewBox="0 0 64 44" aria-hidden="true" style="display:block;margin:auto;pointer-events:none" fill="${T[t].famille === 'forme' ? 'rgba(255,255,255,0.3)' : 'none'}" stroke="#ffffff" stroke-width="5" stroke-linecap="round" stroke-linejoin="miter">${T[t].svg}</svg>`;
const COULEURS = ['bleu', 'violet', 'vert', ''];
const IDEE = 'Les artistes assemblent des lignes et des formes pour créer des tableaux. Écoute bien, puis choisis la bonne !';

export default {
  id: ID,
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    api.foret(false);
    decorApprentissage(api, 'atelier-formes');
    api.cadrer({ debout: [[0, 2.9, 8], [0, 2.24, 0]], couche: [[0, 2.6, 8.5], [0, 1.9, 0]] });

    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
    const boite = (l, h, p, c) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(l, h, p), mat(c));
      m.castShadow = true;
      m.receiveShadow = true;
      return m;
    };

    // ---------- l'atelier : tapis, chevalet, toile, cadre
    const tapis = new THREE.Mesh(new THREE.CircleGeometry(2.6, 48), mat('#E9D3A8'));
    tapis.rotation.set(-Math.PI / 2, 0, 0);
    tapis.position.set(0, 0.012, 0.9);
    tapis.receiveShadow = true;
    scene.add(tapis);

    const BOIS = '#8a5a33';
    const CY = 1.98, COTE = 2.4;
    for (const s of [-1, 1]) {
      const jambe = boite(0.1, 3.5, 0.1, BOIS);
      jambe.position.set(s * 0.85, 1.72, -0.15);
      jambe.rotation.set(0, 0, s * 0.1);
      scene.add(jambe);
    }
    const arriere = boite(0.1, 3.4, 0.1, BOIS);
    arriere.position.set(0, 1.6, -0.75);
    arriere.rotation.set(0.3, 0, 0);
    scene.add(arriere);
    const planche = boite(COTE, COTE, 0.06, C.creme);
    planche.position.set(0, CY, -0.03);
    scene.add(planche);
    const rebord = boite(2.8, 0.1, 0.32, BOIS);
    rebord.position.set(0, 0.72, 0.1);
    scene.add(rebord);

    // la toile : coordonnées du dessin de -1,4 à 1,4, ramenées à la taille de la planche
    const toile = new THREE.Group();
    toile.position.set(0, CY, 0.01);
    toile.scale.setScalar(COTE / 2.8);
    scene.add(toile);

    const cadre = new THREE.Group();
    const bord = COTE / 2 + 0.07;
    for (const y of [-bord, bord]) { const b = boite(COTE + 0.28, 0.14, 0.12, C.or); b.position.set(0, y, 0); cadre.add(b); }
    for (const x of [-bord, bord]) { const b = boite(0.14, COTE, 0.12, C.or); b.position.set(x, 0, 0); cadre.add(b); }
    cadre.position.set(0, CY, 0.04);
    cadre.scale.setScalar(0.01);
    cadre.visible = false;
    scene.add(cadre);

    // ---------- outils de dessin : traits (tubes qui se tracent peu à peu) et formes remplies
    const tube = (pts, couleur, { lisse = false, ferme = false, rayon = 0.055, z = 0.06 } = {}) => {
      const v = pts.map(([x, y]) => new THREE.Vector3(x, y, z));
      let courbe;
      if (lisse) courbe = new THREE.CatmullRomCurve3(v, ferme);
      else {
        courbe = new THREE.CurvePath();
        const p = ferme ? [...v, v[0]] : v;
        for (let i = 0; i < p.length - 1; i++) courbe.add(new THREE.LineCurve3(p[i], p[i + 1]));
      }
      const segments = lisse ? 160 : 36 * (pts.length - (ferme ? 0 : 1));
      const g = new THREE.TubeGeometry(courbe, segments, rayon, 10, ferme && lisse);
      const m = new THREE.Mesh(g, mat(couleur));
      m.castShadow = true;
      m.userData.trait = g.index.count;
      g.setDrawRange(0, 0);
      return m;
    };
    const fond = (geo, couleur) => {
      const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: couleur, transparent: true, opacity: 0 }));
      m.userData.fond = true;
      return m;
    };
    const F = {
      ligne: (pts, c) => [tube(pts, c)],
      vague: (x0, x1, y, amp, n, c) => {
        const p = [];
        for (let i = 0; i <= 48; i++) { const k = i / 48; p.push([x0 + (x1 - x0) * k, y + amp * Math.sin(2 * Math.PI * n * k)]); }
        return [tube(p, c, { lisse: true })];
      },
      arc: (cx, cy, r, c) => {
        const p = [];
        for (let i = 0; i <= 32; i++) { const a = Math.PI * (1 - i / 32); p.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
        return [tube(p, c, { lisse: true })];
      },
      bezier: (a, k0, b, c) => {
        const p = [];
        for (let i = 0; i <= 32; i++) {
          const k = i / 32, u = 1 - k;
          p.push([u * u * a[0] + 2 * u * k * k0[0] + k * k * b[0], u * u * a[1] + 2 * u * k * k0[1] + k * k * b[1]]);
        }
        return [tube(p, c, { lisse: true })];
      },
      rond: (cx, cy, r, c) => {
        const f = fond(new THREE.CircleGeometry(r, 48), c);
        f.position.set(cx, cy, 0.01);
        const p = [];
        for (let i = 0; i < 36; i++) { const a = (2 * Math.PI * i) / 36; p.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
        return [f, tube(p, C.encre, { lisse: true, ferme: true, rayon: 0.035, z: 0.04 })];
      },
      poly: (pts, c) => {
        const forme = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
        const f = fond(new THREE.ShapeGeometry(forme), c);
        f.position.set(0, 0, 0.01);
        return [f, tube(pts, C.encre, { ferme: true, rayon: 0.035, z: 0.04 })];
      },
      rect: (cx, cy, w, h, c) => F.poly([[cx - w / 2, cy - h / 2], [cx + w / 2, cy - h / 2], [cx + w / 2, cy + h / 2], [cx - w / 2, cy + h / 2]], c),
    };
    const zig = (x0, x1, yb, yh, n) => Array.from({ length: n + 1 }, (_, i) => [x0 + ((x1 - x0) * i) / n, i % 2 ? yh : yb]);

    // ---------- les tableaux (deux paires : chaque paire utilise les 8 lignes et formes une fois)
    const A = { titre: 'Soleil et vagues', elements: [
      { t: 'rond', dit: 'Un grand rond jaune, en haut à droite.', devine: 'Une grande forme jaune sans aucun coin, en haut à droite.', dessin: () => F.rond(0.45, 0.6, 0.5, C.or) },
      { t: 'ondulee', dit: 'Trois lignes ondulées bleues, en bas.', devine: 'Trois lignes bleues qui font des vagues, en bas.', dessin: () => [-0.55, -0.82, -1.09].flatMap((y) => F.vague(-1.15, 1.15, y, 0.08, 3, C.bleu)) },
      { t: 'triangle', dit: 'Un triangle vert, à gauche.', devine: 'Une forme verte à 3 côtés, à gauche.', dessin: () => F.poly([[-1.15, -0.3], [-0.25, -0.3], [-0.7, 0.45]], C.vert) },
      { t: 'droite', dit: 'Deux lignes droites orange, en haut à gauche.', devine: 'Deux lignes orange qui vont tout droit, en haut à gauche.', dessin: () => [1.1, 0.88].flatMap((y) => F.ligne([[-1.15, y], [-0.3, y]], C.orange)) },
    ] };
    const B = { titre: 'Le jardin', elements: [
      { t: 'carre', dit: 'Un carré rouge, au milieu.', devine: 'Une forme rouge à 4 côtés égaux, au milieu.', dessin: () => F.rect(0, -0.25, 0.8, 0.8, C.rouge) },
      { t: 'courbe', dit: 'Trois lignes courbes vertes, au milieu.', devine: 'Trois lignes vertes arrondies, comme un arc-en-ciel, au milieu.', dessin: () => [0.68, 0.84, 1.0].flatMap((r) => F.arc(0, -0.25, r, C.vert)) },
      { t: 'brisee', dit: 'Une ligne brisée violette, tout en haut.', devine: 'Une ligne violette qui fait des pointes, tout en haut.', dessin: () => F.ligne(zig(-1.15, 1.15, 0.9, 1.12, 10), C.violet) },
      { t: 'rectangle', dit: 'Un long rectangle bleu, tout en bas.', devine: 'Une forme bleue avec deux longs côtés et deux courts, tout en bas.', dessin: () => F.rect(0, -1.0, 2.2, 0.4, C.bleu) },
    ] };
    const Cc = { titre: 'La ville', elements: [
      { t: 'rectangle', dit: 'Deux rectangles violets, debout, en bas.', devine: 'Deux formes violettes, avec deux longs côtés et deux courts, en bas.', dessin: () => [...F.rect(-0.7, -0.65, 0.5, 1.2, C.violet), ...F.rect(0.75, -0.75, 0.5, 1.0, C.violet)] },
      { t: 'rond', dit: 'Un petit rond orange, en haut à gauche.', devine: 'Une petite forme orange sans aucun coin, en haut à gauche.', dessin: () => F.rond(-0.8, 0.85, 0.3, C.orange) },
      { t: 'brisee', dit: 'Une ligne brisée rouge, en haut à droite.', devine: 'Une ligne rouge qui fait des pointes, en haut à droite.', dessin: () => F.ligne(zig(-0.2, 1.15, 0.65, 1.05, 6), C.rouge) },
      { t: 'ondulee', dit: 'Deux lignes ondulées bleues, au milieu.', devine: 'Deux lignes bleues qui font des vagues, au milieu.', dessin: () => [0.35, 0.13].flatMap((y) => F.vague(-1.15, 1.15, y, 0.06, 4, C.bleu)) },
    ] };
    const D = { titre: 'Le voilier', elements: [
      { t: 'triangle', dit: 'Un grand triangle orange, au milieu.', devine: 'Une grande forme orange à 3 côtés, au milieu.', dessin: () => F.poly([[-0.55, -0.5], [0.55, -0.5], [0, 0.75]], C.orange) },
      { t: 'carre', dit: 'Un petit carré vert, en haut à droite.', devine: 'Une petite forme verte à 4 côtés égaux, en haut à droite.', dessin: () => F.rect(0.85, 0.85, 0.5, 0.5, C.vert) },
      { t: 'droite', dit: 'Trois lignes droites violettes, debout, à gauche.', devine: 'Trois lignes violettes qui vont tout droit, à gauche.', dessin: () => [-1.15, -0.98, -0.81].flatMap((x) => F.ligne([[x, -0.45], [x, 1.1]], C.violet)) },
      { t: 'courbe', dit: 'Deux lignes courbes bleues, en bas.', devine: 'Deux lignes bleues arrondies, en bas.', dessin: () => [...F.bezier([-1.15, -0.72], [0, -1.22], [1.15, -0.72], C.bleu), ...F.bezier([-1.15, -0.95], [0, -1.45], [1.15, -0.95], C.bleu)] },
    ] };
    const PAIRES = [[A, B], [Cc, D]];
    const tableaux = api.melanger(PAIRES[api.hasard(PAIRES.length)]);
    // 1er tableau : Renardeau donne le nom ; 2e tableau : il décrit sans le nom
    const sequence = [
      ...api.melanger(tableaux[0].elements).map((e) => ({ e, texte: e.dit })),
      ...api.melanger(tableaux[1].elements).map((e) => ({ e, texte: e.devine })),
    ];

    // ---------- Renardeau et une fleur compagnon
    renard.groupe.position.set(-0.8, 0, 2.2);
    renard.groupe.scale.setScalar(0.75);
    renard.groupe.rotation.set(0, 0.2, 0);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    let ami = null;
    try { ami = await api.objet('fleur', { taille: 0.75, position: [1.05, 0, 2.2], tourne: -0.25, toucher: true }); } catch (e) { ami = null; }
    api.boutons([]);

    // ---------- état de la partie
    let manche = -1, juste = 0, ouvert = false, bon = -1, erreurs = 0, fini = false, encadre = false;
    let essayes = new Set(), choix = [], courant = null, oeuvre = null, boutonsEls = [];
    const anims = [];
    const exposer = () => { window[`__${ID}`] = { ouvert, manche, bon, fini, encadre, total: NB, erreurs, essayes:[...essayes] }; };

    api.touchable(renard.groupe, () => {
      if (ouvert && courant) { api.dire(courant.texte); api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' }); }
    });

    /** Trace les morceaux sur la toile (les traits se dessinent, les formes se remplissent). */
    const dessiner = (morceaux) => new Promise((ok) => {
      for (const m of morceaux) oeuvre.add(m);
      anims.push({ t: 0, d: 1.2, morceaux, ok });
    });
    const vider = () => {
      if (!oeuvre) return;
      toile.remove(oeuvre);
      oeuvre.traverse((m) => { if (m.isMesh) { m.geometry.dispose(); m.material.dispose(); } });
      oeuvre = null;
    };

    const finir = () => {
      fini = true;
      ouvert = false;
      exposer();
      hud.question(null);
      hud.consigne('');
      api.boutons([]);
      api.jouer(juste >= 4 ? 'Hop_with_Arms_Raised' : 'Motivational_Cheer', { boucle: false, puis: 'Idle_11' });
      api.terminer(juste >= 7 ? 3 : juste >= 4 ? 2 : 1, `${juste} sur ${NB} du premier coup ! Avec des lignes et des formes, tu as créé deux tableaux.`);
    };

    const encadrer = () => {
      const n = manche < 4 ? 0 : 1;
      encadre = true;
      exposer();
      cadre.visible = true;
      cadre.scale.setScalar(0.01);
      api.tween(cadre.scale, { x: 1, y: 1, z: 1 }, 0.7, 'rebond');
      api.etinceler(new THREE.Vector3(-1.1, CY + 1.2, 0.3), C.or);
      api.etinceler(new THREE.Vector3(1.1, CY + 1.2, 0.3), C.orange);
      const phrase = `Ton tableau « ${tableaux[n].titre} » est fini. Des lignes et des formes, et voilà une œuvre !`;
      hud.bandeau('Tableau encadré !', C.violet, 1600);
      hud.question(phrase);
      api.dire(phrase);
      api.jouer('Victory_Cheer', { boucle: false, puis: 'Idle_11' });
      ami?.jouer('Danse');
      if (n === 0) {
        api.apres(5, async () => {
          await api.tween(cadre.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.4, 'entreeSortie');
          cadre.visible = false;
          encadre = false;
          vider();
          commencerTableau(1);
        });
      } else {
        api.apres(4.5, finir);
      }
    };

    const nouvelle = () => {
      manche++;
      if (manche >= NB) return finir();
      erreurs = 0;
      essayes = new Set();
      courant = sequence[manche];
      const b = courant.e.t;
      // la bonne réponse, deux de la même famille (lignes ou formes), une de l'autre famille : jamais de doublon
      const memes = api.melanger(Object.keys(T).filter((t) => t !== b && T[t].famille === T[b].famille)).slice(0, 2);
      const autre = api.melanger(Object.keys(T).filter((t) => T[t].famille !== T[b].famille))[0];
      choix = api.melanger([b, ...memes, autre]);
      bon = choix.indexOf(b);
      boutonsEls = api.boutons(choix.map((t, i) => ({ html: icone(t), classe: COULEURS[i], action: () => choisir(i), touche: String(i + 1) })));
      boutonsEls.forEach((el, i) => { el.setAttribute('aria-label', T[choix[i]].un); el.title = T[choix[i]].un; });
      hud.consigne(`Dessin ${manche + 1} / ${NB} : touche le bon bouton`);
      hud.question(courant.texte);
      api.dire(courant.texte);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.apres(0.4, () => { ouvert = true; exposer(); });
    };

    const choisir = (i) => {
      if (!ouvert || essayes.has(i)) return;
      ouvert = false;
      exposer();
      const b = choix[bon], f = choix[i];
      if (i === bon) {
        if (erreurs === 0) hud.score(++juste);
        hud.temps((manche + 1) / NB);
        hud.bandeau(erreurs === 0 ? 'Bravo !' : 'Bien joué !', C.vert, 900);
        hud.question(T[b].fait);
        api.dire(`${erreurs === 0 ? 'Bravo ! ' : 'Oui ! '}${T[b].fait}`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        ami?.reagir(true);
        api.boutons([]);
        void dessiner(courant.e.dessin()).then(() => {
          if (manche % 4 === 3) api.apres(1.2, encadrer);
          else api.apres(1.8, nouvelle);
        });
      } else {
        // l'erreur est expliquée, sans moquerie, puis l'enfant réessaie
        erreurs++;
        essayes.add(i);
        if (boutonsEls[i]) {boutonsEls[i].style.opacity='0.35';boutonsEls[i].setAttribute('aria-disabled','true');boutonsEls[i].disabled=true;}
        const phrase = `Ça, c'est ${T[f].un} : ${T[f].court}. Cherche ${T[b].un} : ${T[b].court}.`;
        hud.bandeau('Essaie encore', C.rouge, 1400);
        hud.question(phrase);
        api.dire(phrase);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        ami?.reagir(false);
        api.apres(4, () => {
          if (fini) return;
          hud.question(courant.texte);
          ouvert = true;
          exposer();
        });
      }
    };

    const commencerTableau = (n) => {
      oeuvre = new THREE.Group();
      toile.add(oeuvre);
      const t = tableaux[n].titre;
      const phrase = n === 0
        ? `Premier tableau : « ${t} ». Écoute ce que je veux peindre.`
        : `Deuxième tableau : « ${t} ». Cette fois, je ne dis pas le nom. Devine !`;
      hud.consigne(`Tableau ${n + 1} / 2`);
      hud.question(phrase);
      api.dire(phrase);
      api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' });
      api.apres(n === 0 ? 3 : 4.5, nouvelle);
    };

    hud.consigne("L'atelier des formes");
    hud.question(IDEE);
    hud.temps(0);
    hud.score(0);
    api.dire(`L'atelier des formes ! ${IDEE}`);
    exposer();
    api.apres(5, () => commencerTableau(0));

    return (dt) => {
      for (let i = anims.length - 1; i >= 0; i--) {
        const a = anims[i];
        a.t += dt;
        const k = Math.min(1, a.t / a.d);
        for (const m of a.morceaux) {
          if (m.userData.fond) m.material.opacity = Math.max(0, Math.min(1, (k - 0.45) / 0.55));
          else {
            const n = m.userData.trait;
            m.geometry.setDrawRange(0, k >= 1 ? n : Math.floor((n * Math.min(1, k / 0.8)) / 6) * 6);
          }
        }
        if (k >= 1) { anims.splice(i, 1); a.ok(); }
      }
    };
  },
};
