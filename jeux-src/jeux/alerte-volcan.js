// jeux/alerte-volcan.js
// Jeu — Alerte volcan (Terre et espace, après la leçon « Les volcans »).
// Un volcan dessiné en code fume au loin, derrière un petit village. À chaque manche, Renardeau pose une question.
// Une manche sur deux porte sur la leçon (magma, lave, cratère, éruption effusive ou explosive, volcanologues).
// L'autre porte sur les bons gestes (écouter les consignes, partir avec un adulte, se protéger des cendres).
// L'enfant touche un gros bouton. Une erreur est toujours expliquée. Personne n'est blessé.
// Il n'y a ni chrono ni vies. Le volcan, la lave, la fumée, les cendres et les maisons sont des formes three.js.
const LECON = [
  { q: 'Sous la terre, il fait si chaud que des roches fondent. Comment s\'appelle cette roche fondue ?', bon: 'Le magma', faux: ['La neige', 'Le sable'], fait: 'La roche fondue sous la terre, c\'est le magma.', effet: 'fumee' },
  { q: 'Le magma sort du volcan. Comment s\'appelle-t-il dehors ?', bon: 'La lave', faux: ['La boue', 'La glace'], fait: 'En surface, le magma s\'appelle la lave.', effet: 'lave' },
  { q: 'Le magma remonte par la cheminée. Par où sort-il du volcan ?', bon: 'Le cratère', faux: ['Les racines', 'La rivière'], fait: 'Le magma monte par la cheminée et sort par le cratère, en haut du volcan.', effet: 'fumee' },
  { q: 'La lave est fluide et coule comme une rivière de feu. Quelle éruption est-ce ?', bon: 'Effusive', faux: ['Explosive'], fait: 'Une lave fluide qui coule, c\'est une éruption effusive, comme au Piton de la Fournaise, à La Réunion.', effet: 'lave' },
  { q: 'La lave épaisse bouche la cheminée. Les gaz la font exploser en cendres. Quelle éruption est-ce ?', bon: 'Explosive', faux: ['Effusive'], fait: 'Une lave épaisse qui explose en cendres et en blocs, c\'est une éruption explosive. C\'est arrivé à la montagne Pelée, en Martinique, en 1902.', effet: 'cendres' },
  { q: 'Qui surveille les volcans pour prévenir la population ?', bon: 'Volcanologue', faux: ['Boulanger', 'Facteur'], fait: 'Les volcanologues surveillent les volcans pour prévenir la population.', effet: 'fumee' },
];
const SECURITE = [
  { q: 'Le volcan se réveille. Les adultes donnent des consignes. Que fais-tu ?', bon: 'J\'écoute', faux: ['Je vais voir', 'Je joue'], fait: 'D\'abord, on écoute bien les consignes des adultes.', effet: 'fumee' },
  { q: 'Il faut s\'éloigner du volcan. Avec qui pars-tu ?', bon: 'Un adulte', faux: ['Tout seul', 'Mon doudou'], fait: 'On s\'éloigne du volcan en restant avec un adulte.', effet: 'lave' },
  { q: 'Des cendres tombent du ciel. Que fais-tu ?', bon: 'Je me couvre', faux: ['Je les goûte', 'Je danse'], fait: 'On se protège des cendres. On couvre son nez, sa bouche et ses yeux.', effet: 'cendres' },
  { q: 'Où te mets-tu à l\'abri des cendres ?', bon: 'À la maison', faux: ['Dans le parc', 'Sur le toit'], fait: 'On s\'abrite à l\'intérieur, fenêtres fermées, jusqu\'à ce que les adultes disent que c\'est fini.', effet: 'cendres' },
];
const MANCHES = 8;
const IDEE = 'Sous la terre, le magma remonte et sort par le cratère : c\'est une éruption. Quand un volcan se réveille, on écoute les consignes.';
const COULEURS = ['texte', 'bleu texte', 'violet texte'];

export default {
  id: 'alerte-volcan',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 3.2, 12], [0, 4.2, -6]], couche: [[0, 3.4, 12.5], [0, 3.4, -6]] });
    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });

    // ---------- le volcan (cône tronqué), son cratère rougeoyant et trois coulées de lave
    const VZ = -6, VH = 5.2, RHAUT = 0.9, RBAS = 4.2;
    const volcan = new THREE.Mesh(new THREE.CylinderGeometry(RHAUT, RBAS, VH, 40), mat('#7A5A45'));
    volcan.position.set(0, VH / 2, VZ);
    volcan.castShadow = volcan.receiveShadow = true;
    scene.add(volcan);
    const bord = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.12, 8, 32), mat('#4E3A2E'));
    bord.rotation.set(Math.PI / 2, 0, 0);
    bord.position.set(0, VH + 0.02, VZ);
    scene.add(bord);
    const matCratere = new THREE.MeshBasicMaterial({ color: '#E8731A' });
    const cratere = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.06, 32), matCratere);
    cratere.position.set(0, VH + 0.01, VZ);
    scene.add(cratere);

    const pente = Math.atan((RBAS - RHAUT) / VH);
    const longueur = Math.hypot(RBAS - RHAUT, VH);
    const matLave = new THREE.MeshBasicMaterial({ color: '#E8531A', side: THREE.DoubleSide });
    const laves = [0, 0.55, -0.5].map((angle) => {
      const geo = new THREE.PlaneGeometry(0.45, longueur);
      geo.translate(0, -longueur / 2, 0);
      const coulee = new THREE.Mesh(geo, matLave);
      coulee.rotation.set(-pente, 0, 0);
      coulee.position.set(0, VH + 0.02, RHAUT + 0.06);
      coulee.scale.set(1, 0.001, 1);
      const pivot = new THREE.Group();
      pivot.position.set(0, 0, VZ);
      pivot.rotation.set(0, angle, 0);
      pivot.add(coulee);
      scene.add(pivot);
      return coulee;
    });
    let nLave = 0;

    // ---------- un petit village (maisons en code), loin de la lave
    for (const [x, z, c] of [[2.5, -2.2, '#FFF8EC'], [-3.0, -2.8, '#F2B33D']]) {
      const corps = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.9, 1.0), mat(c));
      corps.position.set(x, 0.45, z);
      corps.castShadow = corps.receiveShadow = true;
      const toit = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.7, 4), mat('#C0392B'));
      toit.rotation.set(0, Math.PI / 4, 0);
      toit.position.set(x, 1.25, z);
      toit.castShadow = true;
      const porte = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.45), mat('#23324A'));
      porte.position.set(x, 0.23, z + 0.51);
      scene.add(corps, toit, porte);
    }

    // ---------- fumée qui sort du cratère
    const geoB = new THREE.SphereGeometry(0.5, 12, 10);
    const bouffees = [];
    for (let i = 0; i < 40; i++) {
      const m = new THREE.Mesh(geoB, new THREE.MeshLambertMaterial({ color: '#9AA0A8', transparent: true, opacity: 0, depthWrite: false }));
      m.visible = false;
      scene.add(m);
      bouffees.push({ m, t: 0, vie: 1, actif: false, vx: 0 });
    }
    const souffler = () => {
      const b = bouffees.find((x) => !x.actif);
      if (!b) return;
      b.actif = true;
      b.t = 0;
      b.vie = 2.6 + Math.random();
      b.vx = 0.2 + (Math.random() - 0.5) * 0.4;
      b.m.position.set((Math.random() - 0.5) * 0.6, VH + 0.2, VZ + (Math.random() - 0.5) * 0.6);
      b.m.visible = true;
    };

    // ---------- cendres qui tombent doucement
    const geoC = new THREE.SphereGeometry(0.045, 6, 5);
    const matC = new THREE.MeshLambertMaterial({ color: '#5B5F66' });
    const grains = [];
    for (let i = 0; i < 70; i++) {
      const m = new THREE.Mesh(geoC, matC);
      m.visible = false;
      scene.add(m);
      grains.push({ m, actif: false, vx: 0, vy: 0 });
    }
    const semer = () => {
      const g = grains.find((x) => !x.actif);
      if (!g) return;
      g.actif = true;
      g.vx = 0.3 + Math.random() * 0.3;
      g.vy = 1.2 + Math.random() * 0.8;
      g.m.position.set(-3.5 + Math.random() * 6.5, 6.5 + Math.random() * 1.5, -3 + Math.random() * 5);
      g.m.visible = true;
    };

    let force = 1, cendres = 0, accuF = 0, accuC = 0, temps = 0;
    const illustrer = (effet) => {
      if (effet === 'lave' && nLave < laves.length) api.tween(laves[nLave++].scale, { y: 1 }, 2.5, 'entreeSortie');
      if (effet === 'cendres') { force = 3; cendres = 9; }
      if (effet === 'fumee') force = Math.min(3, force + 0.5);
    };

    // ---------- Renardeau et un compagnon
    renard.groupe.position.set(-1.8, 0, 1);
    renard.groupe.scale.setScalar(0.9);
    renard.groupe.rotation.set(0, 0.25, 0);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    const ami = await api.animal('mouton', { taille: 0.8, position: [1.7, 0, 1.3], tourne: -0.3 });

    // ---------- déroulé : leçon et bons gestes, en alternance
    const choisisL = api.melanger(LECON.map((_, i) => i)).slice(0, MANCHES / 2).sort((a, b) => a - b).map((i) => LECON[i]);
    const tirage = [];
    for (let i = 0; i < MANCHES / 2; i++) tirage.push(choisisL[i], SECURITE[i]);

    let manche = -1, juste = 0, ouvert = false, fini = false, bon = -1, els = [], labels = [];
    const exposer = () => {
      const e = { ouvert, fini, manche, bon, nb: labels.length, labels };
      window.__alerteVolcan = e;
      window['__alerte-volcan'] = e;
    };

    api.touchable(renard.groupe, () => {
      if (ouvert && tirage[manche]) { api.dire(tirage[manche].q); api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' }); }
    });

    const finir = () => {
      fini = true;
      ouvert = false;
      api.boutons([]);
      hud.question(null);
      hud.consigne('Tout le monde est à l\'abri !');
      force = 0.6;
      cendres = 0;
      exposer();
      api.jouer(juste >= 5 ? 'Victory_Cheer' : 'Motivational_Cheer');
      ami?.reagir(true);
      api.terminer(juste >= 7 ? 3 : juste >= 5 ? 2 : 1,
        `${juste} sur ${MANCHES} ! Le magma sort en lave par le cratère, et on écoute les consignes.`);
    };

    const choisir = (i) => {
      if (!ouvert) return;
      ouvert = false;
      exposer();
      const q = tirage[manche];
      hud.temps((manche + 1) / MANCHES);
      if (els[bon]) els[bon].className = 'gros vert texte';
      if (i === bon) {
        hud.score(++juste);
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        hud.question(q.fait);
        api.dire(`Bravo ! ${q.fait}`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        api.etinceler(new THREE.Vector3(-1.8, 1.9, 1.4));
        ami?.reagir(true);
        api.apres(5, nouvelle);
      } else {
        if (els[i]) els[i].className = 'gros encre texte';
        hud.bandeau(`C'était : ${q.bon}`, '#C0392B', 2000);
        hud.question(`La bonne réponse : ${q.bon}. ${q.fait}`);
        api.dire(`Pas tout à fait. La bonne réponse, c'était : ${q.bon}. ${q.fait}`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        ami?.reagir(false);
        api.apres(7, nouvelle);
      }
    };

    const nouvelle = () => {
      manche++;
      if (manche >= MANCHES) return finir();
      const q = tirage[manche];
      labels = api.melanger([q.bon, ...q.faux]);
      bon = labels.indexOf(q.bon);
      els = api.boutons(labels.map((t, k) => ({ html: t, classe: COULEURS[k], action: () => choisir(k), touche: String(k + 1) })));
      illustrer(q.effet);
      hud.consigne(`Alerte volcan ${manche + 1} / ${MANCHES}`);
      hud.question(q.q);
      api.dire(q.q);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      exposer();
      api.apres(0.5, () => { if (!fini) { ouvert = true; exposer(); } });
    };

    api.boutons([]);
    hud.score(0);
    hud.temps(0);
    hud.consigne('Écoute, puis touche la bonne réponse.');
    hud.question(IDEE);
    api.dire(`Alerte volcan ! ${IDEE}`);
    exposer();
    api.apres(6.5, nouvelle);

    return (dt) => {
      temps += dt;
      // le cratère rougeoie
      matCratere.color.setHSL(0.07 + 0.02 * Math.sin(temps * 3), 0.95, 0.5 + 0.06 * Math.sin(temps * 5));
      // fumée
      accuF += dt * force * 2.5;
      while (accuF >= 1) { accuF -= 1; souffler(); }
      for (const b of bouffees) {
        if (!b.actif) continue;
        b.t += dt;
        const k = b.t / b.vie;
        b.m.position.y += dt * 1.0;
        b.m.position.x += dt * b.vx;
        b.m.scale.setScalar(0.5 + k * 1.6);
        b.m.material.opacity = 0.75 * (1 - k) * Math.min(1, k * 5);
        if (k >= 1) { b.actif = false; b.m.visible = false; }
      }
      // cendres
      if (cendres > 0) {
        cendres -= dt;
        accuC += dt * 22;
        while (accuC >= 1) { accuC -= 1; semer(); }
      }
      for (const g of grains) {
        if (!g.actif) continue;
        g.m.position.y -= dt * g.vy;
        g.m.position.x += dt * g.vx;
        if (g.m.position.y < 0.02) { g.actif = false; g.m.visible = false; }
      }
      if (cendres <= 0 && force > 1.2 && !fini) force = Math.max(1.2, force - dt * 0.1);
    };
  },
};
