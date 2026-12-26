// jeux/frigo-malin.js
// Jeu — Le frigo malin (cuisine, après la leçon « Moins gaspiller »).
// Un réfrigérateur ouvert, dessiné en code. Sur l'étagère, des aliments avec leur étiquette de date.
// Manches A : trois aliments, l'enfant choisit ce qu'on mange en premier (la date limite « jusqu'au » la plus proche).
// Manches B : un aliment, la date est passée ou non : peut-on encore le manger ? (« jusqu'au » ou « de préférence »).
// Manches C : un reste, l'enfant choisit le plat (pain perdu, soupe, compote) ou le compost pour les épluchures.
// Toutes les réponses sont calculées par le code. Pas de chrono, pas de vies ; chaque erreur est expliquée.
const AUJ = 12, MOIS = 'mai', MANCHES = 8;
const date = (j) => `${j} ${MOIS}`;
const Cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const ROUGE = '#C0392B', BLEU = '#2864B7', ENCRE = '#23324A', VERT = '#2E8B57';
const IDEE = "Pour moins gaspiller, on mange d'abord ce qui ne peut pas attendre. « À consommer jusqu'au » est une date limite à respecter.";

// aliments frais : date limite « à consommer jusqu'au »
const FRAIS = [
  { id: 'yaourts', nom: 'Yaourts', le: 'les yaourts', pro: 'les', peut: 'peuvent', range: 'Ces yaourts sont bien fermés, au frigo.', manger: 'les manger' },
  { id: 'jambon', nom: 'Jambon', le: 'le jambon', pro: 'le', peut: 'peut', range: 'Ce jambon est bien emballé, au frigo.', manger: 'le manger' },
  { id: 'poisson', nom: 'Poisson', le: 'le poisson', pro: 'le', peut: 'peut', range: 'Ce poisson est bien rangé, au frigo.', manger: 'le manger' },
];
// aliments à date « à consommer de préférence avant le »
const DDM = [
  { id: 'confiture', nom: 'Confiture', le: 'la confiture', pro: 'la', peut: 'peut', range: 'Cette confiture est bien fermée, au frigo.', manger: 'la manger', bon: 'bonne' },
  { id: 'jus', nom: 'Jus', le: 'le jus de fruits', pro: 'le', peut: 'peut', range: 'Ce jus de fruits est bien fermé, au frigo.', manger: 'le boire', bon: 'bon' },
  { id: 'beurre', nom: 'Beurre', le: 'le beurre', pro: 'le', peut: 'peut', range: 'Ce beurre est bien emballé, au frigo.', manger: 'le manger', bon: 'bon' },
];
const PLATS = ['Pain perdu', 'Soupe', 'Compote', 'Compost'];
const RESTES = [
  { id: 'pain', l: ['Pain', 'rassis'], q: 'Il reste du pain rassis. Quel plat en faire ?', r: 'Pain perdu', fait: 'Le pain rassis devient du pain perdu, cuit à la poêle avec un adulte.' },
  { id: 'legumes', l: ['Légumes', 'fanés'], q: 'Ces légumes sont un peu fanés. Quel plat en faire ?', r: 'Soupe', fait: 'Les légumes fanés font une bonne soupe, cuite avec un adulte.' },
  { id: 'pommes', l: ['Pommes', 'très mûres'], q: 'Ces pommes sont très mûres. Quel plat en faire ?', r: 'Compote', fait: 'Les fruits très mûrs font une bonne compote, cuite avec un adulte.' },
  { id: 'epluchures', l: ['Épluchures', ''], q: 'Et les épluchures des légumes, où vont-elles ?', r: 'Compost', fait: 'Les épluchures vont au compost : elles redeviennent de la terre.' },
];

export default {
  id: 'frigo-malin',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    const h = api.hasard;
    api.cadrer({ debout: [[0, 2.5, 6.5], [0, 2.2, 0]], couche: [[0, 2.4, 7.4], [0, 2.0, 0]] });

    await api.chargerObjets(['poisson'], 0.8);
    await api.chargerObjets(['bocal-ferme'], 0.55);
    await api.chargerObjets(['pomme', 'champignon'], 0.36);

    const mat = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
    const forme = (geo, c, x = 0, y = 0, z = 0) => {
      const m = new THREE.Mesh(geo, typeof c === 'string' ? mat(c) : c);
      m.position.set(x, y, z);
      m.castShadow = true;
      m.receiveShadow = true;
      return m;
    };
    const bloc = (l, ht, p, m, x, y, z) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(l, ht, p), m);
      b.position.set(x, y, z);
      b.receiveShadow = true;
      scene.add(b);
      return b;
    };

    // ---------- la cuisine : sol, mur, réfrigérateur ouvert (formes simples)
    const sol = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), mat('#E7D3B0'));
    sol.rotation.set(-Math.PI / 2, 0, 0);
    sol.receiveShadow = true;
    scene.add(sol);
    const mur = new THREE.Mesh(new THREE.PlaneGeometry(24, 12), mat('#FBE3C4'));
    mur.position.set(0, 6, -0.62);
    scene.add(mur);
    const mosaique=[];
    for(let i=0;i<12;i++){const a=new THREE.Mesh(new THREE.BoxGeometry(.24,.24,.035),mat(i%2?'#dce7dc':'#c6d8d1'));a.position.set(-3.3+i*.55,1.4,-.54);scene.add(a);mosaique.push(a);}
    const blanc = mat('#F4F7FA'), dedans = mat('#E6F1F8');
    bloc(3.3, 3.7, 0.08, dedans, 0, 1.85, -0.52);
    bloc(0.12, 3.7, 1.05, blanc, -1.56, 1.85, 0);
    bloc(0.12, 3.7, 1.05, blanc, 1.56, 1.85, 0);
    bloc(3.24, 0.12, 1.05, blanc, 0, 3.64, 0);
    bloc(3.24, 0.15, 1.05, blanc, 0, 0.075, 0);
    bloc(3.0, 0.05, 0.95, mat('#D8EEF8', { transparent: true, opacity: 0.9 }), 0, 2.2, 0);
    bloc(3.0, 0.07, 0.05, mat('#9FC3D8'), 0, 2.2, 0.48);
    // bac à légumes en bas
    bloc(3.0, 1.2, 0.95, mat('#DDEBF3'), 0, 0.75, 0);
    bloc(2.96, 1.1, 0.04, mat('#CFE3EE'), 0, 0.78, 0.49);
    bloc(0.7, 0.07, 0.06, mat('#9FB8C8'), -0.95, 1.22, 0.53);

    // ---------- panneaux écrits (canvas) : étiquettes de date, calendrier
    const arrondi = (g, x, y, w, hh, r) => {
      g.beginPath();
      g.moveTo(x + r, y);
      g.arcTo(x + w, y, x + w, y + hh, r);
      g.arcTo(x + w, y + hh, x, y + hh, r);
      g.arcTo(x, y + hh, x, y, r);
      g.arcTo(x, y, x + w, y, r);
      g.closePath();
    };
    const POLICE = 'system-ui, "Segoe UI", Roboto, sans-serif';
    function panneau(lignes, l, hh, bord) {
      const W = 512, H = Math.round((512 * hh) / l);
      const c = document.createElement('canvas');
      c.width = W;
      c.height = H;
      const g = c.getContext('2d');
      g.fillStyle = bord;
      arrondi(g, 0, 0, W, H, 40);
      g.fill();
      g.fillStyle = '#FFFFFF';
      arrondi(g, 16, 16, W - 32, H - 32, 28);
      g.fill();
      const total = lignes.reduce((s, li) => s + li.px * 1.15, 0);
      let y = (H - total) / 2;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      for (const li of lignes) {
        let px = li.px;
        g.font = `800 ${px}px ${POLICE}`;
        while (g.measureText(li.t).width > W - 60 && px > 20) { px -= 2; g.font = `800 ${px}px ${POLICE}`; }
        g.fillStyle = li.c || ENCRE;
        y += li.px * 0.575;
        g.fillText(li.t, W / 2, y);
        y += li.px * 0.575;
      }
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      return new THREE.Mesh(new THREE.PlaneGeometry(l, hh), new THREE.MeshBasicMaterial({ map: t }));
    }
    const lignesDate = (x) => (x.dlc
      ? [{ t: 'à consommer', px: 62, c: ROUGE }, { t: "jusqu'au", px: 76, c: ROUGE }, { t: date(x.j), px: 104 }]
      : [{ t: 'de préférence', px: 62, c: BLEU }, { t: 'avant le', px: 76, c: BLEU }, { t: date(x.j), px: 104 }]);

    const calendrier = panneau([{ t: "Aujourd'hui", px: 80, c: ROUGE }, { t: date(AUJ), px: 130 }], 1.0, 0.7, ROUGE);
    calendrier.position.set(0.35, 0.82, 0.53);
    scene.add(calendrier);

    // ---------- les aliments (formes simples ou objets officiels), posés sur y = 0
    function fabriquer(id) {
      const g = new THREE.Group();
      if (id === 'yaourts') {
        for (const x of [-0.18, 0.18]) {
          g.add(forme(new THREE.CylinderGeometry(0.15, 0.12, 0.32, 24), '#FFFFFF', x, 0.16, 0));
          g.add(forme(new THREE.CylinderGeometry(0.153, 0.137, 0.1, 24), '#F2B33D', x, 0.17, 0));
          g.add(forme(new THREE.CylinderGeometry(0.16, 0.16, 0.025, 24), '#E8731A', x, 0.333, 0));
        }
      } else if (id === 'jambon') {
        g.add(forme(new THREE.BoxGeometry(0.62, 0.42, 0.12), '#FFFFFF', 0, 0.21, 0));
        const t1 = forme(new THREE.CylinderGeometry(0.15, 0.15, 0.02, 28), '#EE9090', -0.08, 0.22, 0.065);
        t1.rotation.set(Math.PI / 2, 0, 0);
        const t2 = forme(new THREE.CylinderGeometry(0.15, 0.15, 0.02, 28), '#F4A6A6', 0.1, 0.2, 0.075);
        t2.rotation.set(Math.PI / 2, 0, 0);
        g.add(t1, t2);
      } else if (id === 'poisson') {
        g.add(forme(new THREE.CylinderGeometry(0.4, 0.36, 0.04, 32), '#FFFFFF', 0, 0.02, 0));
        const p = api.copie('poisson');
        p.position.set(0, 0.06, 0);
        p.rotation.set(0.3, 0, 0);
        g.add(p);
      } else if (id === 'confiture') {
        g.add(api.copie('bocal-ferme'));
      } else if (id === 'jus') {
        g.add(forme(new THREE.BoxGeometry(0.34, 0.66, 0.34), '#F2B33D', 0, 0.33, 0));
        g.add(forme(new THREE.BoxGeometry(0.345, 0.2, 0.345), '#E8731A', 0, 0.36, 0));
        g.add(forme(new THREE.CylinderGeometry(0.06, 0.06, 0.06, 16), VERT, 0.06, 0.69, 0));
      } else if (id === 'beurre') {
        g.add(forme(new THREE.BoxGeometry(0.6, 0.22, 0.34), '#F7E08A', 0, 0.11, 0));
        g.add(forme(new THREE.BoxGeometry(0.2, 0.225, 0.345), '#FFFFFF', 0, 0.11, 0));
      } else if (id === 'pain') {
        const b = forme(new THREE.SphereGeometry(0.5, 28, 16), '#D9A05B', 0, 0.15, 0);
        b.scale.set(0.82, 0.3, 0.3);
        g.add(b);
        for (const x of [-0.2, 0, 0.2]) {
          const f = forme(new THREE.BoxGeometry(0.03, 0.02, 0.12), '#B87A3A', x, 0.295, 0);
          f.rotation.set(0, 0.6, 0);
          g.add(f);
        }
      } else if (id === 'legumes') {
        [-0.1, 0.02, 0.14].forEach((z, k) => {
          const c = forme(new THREE.ConeGeometry(0.07, 0.48, 14), '#D9803A', -0.12, 0.08 + k * 0.06, z);
          c.rotation.set(0, 0, Math.PI / 2);
          const f = forme(new THREE.ConeGeometry(0.06, 0.2, 8), '#9AA35A', -0.43, 0.08 + k * 0.06, z);
          f.rotation.set(0, 0, -Math.PI / 2.4);
          g.add(c, f);
        });
        const ch = api.copie('champignon');
        ch.position.set(0.3, 0, 0);
        g.add(ch);
      } else if (id === 'pommes') {
        [[-0.22, 0], [0.22, 0], [0, 0.12]].forEach(([x, z]) => { const p = api.copie('pomme'); p.position.set(x, 0, z); g.add(p); });
      } else if (id === 'epluchures') {
        g.add(forme(new THREE.CylinderGeometry(0.4, 0.34, 0.04, 32), '#FFFFFF', 0, 0.02, 0));
        [[-0.2, 0.14, '#E8731A'], [0.05, 0.18, '#E8731A'], [0.22, 0.13, '#B98A55'], [-0.05, 0.3, '#B98A55'], [0.15, 0.32, '#E8731A']].forEach(([x, y, c], k) => {
          const a = forme(new THREE.TorusGeometry(0.1, 0.025, 6, 18, Math.PI * 1.4), c, x, y, 0.05 - k * 0.02);
          a.rotation.set(0, 0, k * 1.3);
          g.add(a);
        });
      }
      return g;
    }

    // ---------- trois places sur l'étagère
    const Y_ETAGERE = 2.23;
    const postes = [-1, 0, 1].map((x) => ({ x, g: null, porte: null, tag: null }));
    function vider() {
      for (const p of postes) {
        if (!p.g) continue;
        api.intouchable(p.g);
        scene.remove(p.g);
        p.tag?.material.map?.dispose();
        p.g = p.porte = p.tag = null;
      }
    }
    function poser(i, id, lignes, bord, grand, toucher) {
      const p = postes[i];
      const g = new THREE.Group();
      g.position.set(p.x, 0, 0);
      const porte = new THREE.Group();
      porte.add(fabriquer(id));
      porte.position.set(0, Y_ETAGERE, 0);
      porte.scale.set(0.01, 0.01, 0.01);
      const tag = grand ? panneau(lignes, 1.4, 0.8, bord) : panneau(lignes, 0.94, 0.62, bord);
      tag.position.set(0, 1.82, 0.53);
      g.add(porte, tag);
      scene.add(g);
      api.tween(porte.scale, { x: 1, y: 1, z: 1 }, 0.45, 'rebond');
      if (toucher) api.touchable(g, () => choisir(i));
      Object.assign(p, { g, porte, tag });
    }
    const sauter = (i) => {
      const p = postes[i];
      if (!p.porte) return;
      api.etinceler(new THREE.Vector3(p.x, 2.9, 0.4));
      api.tween(p.porte.position, { y: Y_ETAGERE + 0.35 }, 0.22, 'sortie').then(() => api.tween(p.porte.position, { y: Y_ETAGERE }, 0.4, 'rebond'));
    };
    const secouer = (i) => {
      const p = postes[i];
      if (!p.porte) return;
      api.tween(p.porte.rotation, { z: 0.25 }, 0.1, 'sortie').then(() => api.tween(p.porte.rotation, { z: 0 }, 0.5, 'elastique'));
    };
    const ecran = (x, y, z) => {
      const v = new THREE.Vector3(x, y, z).project(camera);
      return [Math.round(((v.x + 1) / 2) * innerWidth), Math.round(((1 - v.y) / 2) * innerHeight)];
    };

    // ---------- Renardeau et une petite fraise compagne
    renard.groupe.position.set(-1.2, 0, 1.0);
    renard.groupe.scale.setScalar(0.8);
    renard.groupe.rotation.set(0, 0.25, 0);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    let ami = null;
    try { ami = await api.objet('fraise', { taille: 0.5, position: [1.1, 0, 1.2], tourne: -0.3, toucher: true }); } catch (e) { ami = null; }

    // ---------- déroulé : A, B, A, B, A, B, puis deux restes
    const B = api.melanger([
      () => { const x = FRAIS[h(3)], j = AUJ - 1 - h(3); return { ...x, dlc: true, j, ok: false, expl: `« À consommer jusqu'au » est une date limite. Le ${date(j)} est passé : on ne doit plus ${x.manger}.` }; },
      () => { const x = DDM[h(3)], j = AUJ - 2 - h(4); return { ...x, dlc: false, j, ok: true, expl: `« De préférence avant » parle surtout de qualité. Bien conservé, ${x.le} reste souvent ${x.bon} après le ${date(j)}.` }; },
      () => { const x = FRAIS[h(3)], j = AUJ + 1 + h(3); return { ...x, dlc: true, j, ok: true, expl: `La date limite, c'est le ${date(j)} : elle n'est pas encore passée. On peut ${x.manger}, sans trop attendre.` }; },
    ]).map((f) => f());
    const R = api.melanger(RESTES).slice(0, 2);
    const plan = [{ t: 'A' }, { t: 'B', x: B[0] }, { t: 'A' }, { t: 'B', x: B[1] }, { t: 'A' }, { t: 'B', x: B[2] }, { t: 'C', r: R[0] }, { t: 'C', r: R[1] }];

    /** Trois aliments : le plus urgent est la date limite « jusqu'au » la plus proche (aujourd'hui ou demain). */
    const tirerA = () => {
      const f = api.melanger(FRAIS);
      const d = DDM[h(DDM.length)];
      const liste = api.melanger([
        { ...f[0], dlc: true, j: AUJ + h(2) },
        { ...f[1], dlc: true, j: AUJ + 3 + h(3) },
        { ...d, dlc: false, j: AUJ - 3 + h(7) },
      ]);
      const urgents = liste.filter((x) => x.dlc && x.j >= AUJ).sort((a, b) => a.j - b.j);
      return { liste, bon: liste.indexOf(urgents[0]) };
    };

    let manche = -1, juste = 0, ouvert = false, bon = -1, nb = 0, cour = null, items = [], fini = false, question = '',reprise=false,reprises=0;
    const exposer = () => {
      window.__frigoMalin = {
        ouvert, fini, manche, type: cour ? cour.t : '', bon, nb,reprise,reprises,mosaique:mosaique.length,
        points: cour && cour.t === 'A' && !fini ? postes.map((p) => ecran(p.x, Y_ETAGERE + 0.3, 0)) : [],
      };
    };

    const finir = () => {
      fini = true;
      ouvert = false;
      vider();
      api.boutons([]);
      hud.question(null);
      hud.consigne('');
      exposer();
      api.jouer(juste >= 4 ? 'Victory_Cheer' : 'Motivational_Cheer', { boucle: false, puis: 'Idle_11' });
      ami?.jouer('Danse');
      api.terminer(juste >= 7 ? 3 : juste >= 4 ? 2 : 1, `${juste} sur ${MANCHES} ! « Jusqu'au » se respecte, « de préférence » parle surtout de qualité.`);
    };

    const nouvelle = () => {
      manche++;reprise=false;
      if (manche >= MANCHES) return finir();
      cour = plan[manche];
      vider();
      let dit;
      if (cour.t === 'A') {
        const a = tirerA();
        items = a.liste;
        bon = a.bon;
        items.forEach((x, i) => poser(i, x.id, lignesDate(x), x.dlc ? ROUGE : BLEU, false, true));
        nb = 3;
        api.boutons(items.map((x, i) => ({ html: `<span style="font-size:clamp(15px,4.8vw,22px);display:block">${x.nom}</span>`, classe: 'texte', action: () => choisir(i) })));
        question = 'Que faut-il manger en premier ?';
        dit = `Nous sommes le ${date(AUJ)}. Regarde les étiquettes. ${question}`;
      } else if (cour.t === 'B') {
        const x = cour.x;
        items = [x];
        bon = x.ok ? 0 : 1;
        poser(1, x.id, lignesDate(x), x.dlc ? ROUGE : BLEU, true, false);
        nb = 2;
        api.boutons([
          { html: 'Oui', classe: 'vert texte', action: () => choisir(0) },
          { html: 'Non', classe: 'rouge texte', action: () => choisir(1) },
        ]);
        question = `${x.range} Peut-on encore ${x.manger} ?`;
        dit = `Nous sommes le ${date(AUJ)}. ${question}`;
      } else {
        const r = cour.r;
        poser(1, r.id, r.l.filter(Boolean).map((t) => ({ t, px: 104 })), VERT, true, false);
        cour.choix = api.melanger(PLATS);
        bon = cour.choix.indexOf(r.r);
        nb = 4;
        api.boutons(cour.choix.map((t, i) => ({ html: `<span style="font-size:clamp(13px,4.1vw,20px);line-height:1.04;display:block">${t}</span>`, classe: 'texte', action: () => choisir(i) })));
        question = r.q;
        dit = `Les restes ! ${r.q}`;
      }
      hud.consigne(`Aujourd'hui : ${date(AUJ)} — ${manche + 1} / ${MANCHES}`);
      hud.question(question);
      api.dire(dit);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.apres(0.6, () => { ouvert = true; exposer(); });
    };

    const choisir = (i) => {
      if (!ouvert || i < 0 || i >= nb) return;
      ouvert = false;
      exposer();
      const ok = i === bon;
      let texte, bande;
      if (cour.t === 'A') {
        const a = items[bon], b = items[i];
        const urgent = `${Cap(a.le)} : « jusqu'au ${date(a.j)} », c'est ${a.j === AUJ ? "aujourd'hui" : 'demain'}. On ${a.pro} mange en premier.`;
        const avant = b.dlc
          ? `${Cap(b.le)} ${b.peut} attendre jusqu'au ${date(b.j)}. `
          : `« De préférence avant » parle surtout de qualité : ${b.le} ${b.peut} attendre. `;
        texte = ok ? urgent : avant + urgent;
        bande = `D'abord : ${a.nom}`;
        sauter(bon);
        if (!ok) secouer(i);
      } else if (cour.t === 'B') {
        texte = cour.x.expl;
        bande = `Réponse : ${bon === 0 ? 'Oui' : 'Non'}`;
        if (ok) sauter(1); else secouer(1);
      } else {
        const r = cour.r;
        texte = !ok && cour.choix[i] === 'Compost' ? `${r.fait} Le compost, c'est pour les épluchures.` : r.fait;
        bande = `Réponse : ${r.r}`;
        if (ok) sauter(1); else secouer(1);
      }
      hud.temps((manche + 1) / MANCHES);
      hud.question(texte);
      if (ok) {
        if(!reprise)hud.score(++juste);else reprises++;
        hud.bandeau('Bravo !', VERT, 1000);
        api.dire(`Bravo ! ${texte}`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        ami?.reagir(true);
        api.apres(5, nouvelle);
      } else {
        hud.bandeau(bande, ROUGE, 2200);
        api.dire(`Pas tout à fait. ${texte}`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        ami?.reagir(false);
        if(!reprise){reprise=true;api.apres(5,()=>{hud.question('Réessaie : '+question);api.dire(question);ouvert=true;exposer();});}else api.apres(7.5,nouvelle);
      }
    };

    api.touchable(renard.groupe, () => { if (ouvert) { api.dire(question); api.jouer('Talk_with_Left_Hand_Raised', { boucle: false, puis: 'Idle_11' }); } });
    api.boutons([]);
    hud.consigne(`Le frigo malin — aujourd'hui : ${date(AUJ)}`);
    hud.question(IDEE);
    hud.temps(0);
    hud.score(0);
    api.dire(`Le frigo malin ! ${IDEE}`);
    exposer();
    api.apres(6.5, nouvelle);

    let temps = 0;
    return (dt) => {
      temps += dt;
      // les étiquettes se balancent doucement, comme accrochées à l'étagère
      postes.forEach((p, k) => { if (p.tag) p.tag.rotation.z = Math.sin(temps * 1.6 + k) * 0.03; });
    };
  },
};
