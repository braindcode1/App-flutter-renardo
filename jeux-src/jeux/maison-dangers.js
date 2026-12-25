// jeux/maison-dangers.js
// Jeu — La maison sans danger (sécurité, après la leçon 372 « Les dangers de la cuisine »).
// La cuisine est dessinée en code : un îlot avec des plaques, un four, une casserole, une bouilloire, un couteau
// et un produit ménager. À chaque manche, une chose n'est pas sûre. L'enfant la touche, puis il choisit le bon
// geste, fait par un adulte. La dernière manche demande quoi faire en cas de petite brûlure.
// Pas de chrono, pas de vies. Toute erreur est expliquée. Aucun accident n'est montré.
const Y = 0.94; // dessus du plan de travail

const IDEE = "La cuisine, c'est génial, mais certaines choses sont très chaudes. Le couteau, le four et le feu, c'est toujours avec un adulte.";

// Ce que Renardeau dit quand l'enfant touche une chose qui est sûre.
const SUR = {
  casserole: "La queue de cette casserole est tournée vers l'intérieur.",
  plaque: "Cette plaque n'a pas servi : elle est froide.",
  bouilloire: 'La bouilloire est au fond, loin du bord.',
  couteau: 'Le couteau est rangé, loin du bord.',
  produit: 'Le produit est fermé. Un adulte le garde dans un rangement hors de portée.',
  four: 'Le four est éteint.',
};

// Une seule bonne réponse par manche ; chaque mauvaise réponse a son explication.
export const SCENES = [
  {
    cible: 'casserole',
    voir: "La queue de la casserole dépasse : on pourrait l'accrocher.",
    question: "Que fait l'adulte ?",
    choix: [
      { t: 'La tourner', juste: true },
      { t: 'Te la donner', dit: 'Non : la casserole est chaude. Elle reste sur la plaque.' },
      { t: 'Ne rien faire', dit: "Si la queue dépasse, quelqu'un peut l'accrocher en passant." },
    ],
    fait: "Un adulte tourne la queue vers l'intérieur. Personne ne peut l'accrocher.",
  },
  {
    cible: 'couteau',
    voir: 'Le couteau est au bord : il pourrait tomber.',
    question: "Que fait l'adulte ?",
    choix: [
      { t: 'Le ranger', juste: true },
      { t: 'Te le donner', dit: "Non : le couteau, c'est toujours avec un adulte." },
      { t: 'Ne rien faire', dit: 'Au bord, il peut tomber. Un adulte le range loin du bord.' },
    ],
    fait: 'Un adulte range le couteau loin du bord.',
  },
  {
    cible: 'bouilloire',
    voir: 'La bouilloire chaude est tout au bord.',
    question: "Que fait l'adulte ?",
    choix: [
      { t: 'La reculer', juste: true },
      { t: 'Te la donner', dit: "Non : la bouilloire et l'eau qui bout sont très chaudes." },
      { t: 'Ne rien faire', dit: 'Au bord, on peut la renverser. Un adulte la recule au fond.' },
    ],
    fait: "Un adulte recule la bouilloire, loin du bord. L'eau qui bout est très chaude.",
  },
  {
    cible: 'produit',
    voir: 'Le produit ménager est resté ouvert.',
    question: "Que fait l'adulte ?",
    choix: [
      { t: 'Le fermer', juste: true },
      { t: 'Te le donner', dit: "Non : un produit ménager, ce n'est pas pour jouer." },
      { t: 'Ne rien faire', dit: 'Ouvert, il peut se renverser. Un adulte le ferme et le range.' },
    ],
    fait: 'Un adulte ferme le produit et le range dans un placard fermé, hors de portée des enfants.',
  },
  {
    cible: 'plaque',
    voir: 'Cette plaque est éteinte, mais encore chaude !',
    question: 'Quel est le bon geste ?',
    choix: [
      { t: 'Pas touche !', juste: true },
      { t: 'La toucher', dit: 'Non : même éteinte, une plaque peut rester chaude.' },
      { t: 'Souffler', dit: 'Souffler ne suffit pas : elle reste chaude un moment.' },
    ],
    fait: "On n'y touche pas : la plaque refroidit toute seule. Même éteinte, elle peut rester chaude.",
  },
  {
    cible: 'four',
    voir: 'Le four est chaud, et le plat est cuit.',
    question: 'Comment sortir le plat ?',
    choix: [
      { t: 'Des maniques', juste: true },
      { t: 'Mains nues', dit: 'Non : le plat et la porte du four sont brûlants.' },
      { t: 'Toi seul', dit: "Non : le four, c'est toujours avec un adulte." },
    ],
    fait: 'Un adulte met des maniques pour sortir le plat. Le four, c\'est avec un adulte.',
  },
  {
    cible: null,
    question: 'Si tu te brûles, quel est ton premier réflexe ?',
    choix: [
      { t: 'Un adulte', juste: true },
      { t: 'Du beurre', dit: 'Non : jamais de beurre sur une brûlure. Préviens un adulte !' },
      { t: 'Un glaçon', dit: 'Non : pas de glaçon sur une brûlure. Préviens un adulte !' },
    ],
    fait: "Préviens tout de suite un adulte. Il refroidit la brûlure à l'eau du robinet tempérée, environ 20 minutes, et demande un avis médical.",
  },
];

export default {
  id: 'maison-dangers',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.cadrer({ debout: [[0, 6.4, 5.2], [0, 1.0, -0.6]], couche: [[0, 5.2, 6.8], [0, 0.9, -0.6]] });
    scene.fog = null;
    scene.background = new THREE.Color('#FFF8EC');

    // ---------- formes simples
    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
    const ombre = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
    const boite = (l, h, p, c) => ombre(new THREE.Mesh(new THREE.BoxGeometry(l, h, p), mat(c)));
    const cyl = (rh, rb, h, c, seg = 32) => ombre(new THREE.Mesh(new THREE.CylinderGeometry(rh, rb, h, seg), mat(c)));
    const poser = (o, x, y, z, parent = scene) => { o.position.set(x, y, z); parent.add(o); return o; };

    // ---------- la pièce : carrelage, mur, fenêtre
    const sol = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), mat('#EADCC4'));
    sol.rotation.set(-Math.PI / 2, 0, 0);
    sol.receiveShadow = true;
    scene.add(sol);
    const grille = new THREE.GridHelper(30, 40, '#D9C6A5', '#D9C6A5');
    grille.position.set(0, 0.004, 0);
    scene.add(grille);
    poser(boite(18, 7, 0.2, '#FFF8EC'), 0, 3.5, -3.6);
    poser(boite(18, 0.14, 0.05, '#2E8B57'), 0, 1.3, -3.48);
    poser(boite(1.6, 1.3, 0.06, '#1F5B45'), -1.8, 2.7, -3.47);
    poser(new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.1), new THREE.MeshBasicMaterial({ color: '#BFE6FF' })), -1.8, 2.7, -3.43);
    poser(boite(0.06, 1.1, 0.03, '#1F5B45'), -1.8, 2.7, -3.42);
    poser(boite(1.4, 0.06, 0.03, '#1F5B45'), -1.8, 2.7, -3.42);

    // Placard haut fermé et crédence carrelée : le produit ménager quitte réellement le plan de travail.
    for(let x=-3;x<=3;x++)for(let y=0;y<2;y++)poser(boite(.39,.39,.04,(x+y)%2?'#E4E6DD':'#C9D8D1'),x*.4,1.63+y*.4,-3.42);
    poser(boite(.96,.72,.44,'#D9B58A'),1.4,2.53,-3.24);const placardPorte=poser(boite(.92,.66,.08,'#A98B65'),1.4,2.53,-2.98);poser(boite(.25,.05,.05,'#72563C'),1.4,2.45,-2.92);
    // ---------- l'îlot de cuisine
    poser(boite(3.4, 0.86, 2.4, '#F4E3C3'), 0, 0.43, 0);
    poser(boite(3.56, 0.08, 2.56, '#EFE7DA'), 0, 0.9, 0);
    for (const y of [0.25, 0.62]) {
      poser(boite(1.3, 0.3, 0.04, '#F2B33D'), -0.8, y, 1.22);
      poser(boite(0.4, 0.04, 0.04, '#23324A'), -0.8, y + 0.06, 1.255);
    }

    // plaques de cuisson
    poser(boite(1.5, 0.03, 1.6, '#23324A'), -0.8, Y + 0.015, 0);
    let plaque = null;
    for (const [x, z, chaude] of [[-1.15, -0.4], [-0.45, -0.4], [-1.15, 0.4], [-0.45, 0.4, true]]) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.02, 40),
        new THREE.MeshLambertMaterial({ color: '#4A5568', emissive: '#E8431A', emissiveIntensity: 0 }));
      m.receiveShadow = true;
      poser(m, x, Y + 0.04, z);
      if (chaude) plaque = m;
    }

    // casserole (la queue est le long de +z quand rotation.y = 0 : elle dépasse alors du plan de travail)
    const casserole = new THREE.Group();
    poser(cyl(0.32, 0.3, 0.34, '#C0392B'), 0, 0.17, 0, casserole);
    poser(cyl(0.29, 0.29, 0.01, '#9FD3FF'), 0, 0.345, 0, casserole);
    poser(boite(0.08, 0.06, 0.7, '#23324A'), 0, 0.27, 0.66, casserole);
    poser(casserole, -1.15, Y + 0.05, 0.4);

    // bouilloire (bec vers +z)
    const bouilloire = new THREE.Group();
    poser(cyl(0.24, 0.24, 0.04, '#23324A'), 0, 0.02, 0, bouilloire);
    poser(cyl(0.16, 0.22, 0.42, '#2864B7'), 0, 0.25, 0, bouilloire);
    poser(cyl(0.12, 0.16, 0.05, '#23324A'), 0, 0.485, 0, bouilloire);
    poser(new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 8), mat('#23324A')), 0, 0.53, 0, bouilloire);
    const bec = poser(cyl(0.035, 0.06, 0.26, '#2864B7', 16), 0, 0.3, 0.25, bouilloire);
    bec.rotation.set(1.0, 0, 0);
    const anse = poser(ombre(new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.03, 8, 16, Math.PI), mat('#23324A'))), 0, 0.28, -0.2, bouilloire);
    anse.rotation.set(0, -Math.PI / 2, Math.PI / 2);
    scene.add(bouilloire);
    const vapeurs = [];
    for (let i = 0; i < 6; i++) {
      const v = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0, depthWrite: false }));
      v.visible = false;
      scene.add(v);
      vapeurs.push(v);
    }

    // produit ménager (étiquette « attention » dessinée en code)
    const produit = new THREE.Group();
    poser(cyl(0.14, 0.14, 0.42, '#7754BC'), 0, 0.21, 0, produit);
    poser(cyl(0.06, 0.14, 0.08, '#7754BC'), 0, 0.46, 0, produit);
    poser(cyl(0.055, 0.055, 0.08, '#7754BC'), 0, 0.54, 0, produit);
    poser(cyl(0.04, 0.04, 0.005, '#23324A'), 0, 0.582, 0, produit);
    const bouchon = poser(cyl(0.065, 0.065, 0.09, '#C0392B'), 0, 0.625, 0, produit);
    {
      const c = document.createElement('canvas');
      c.width = c.height = 128;
      const g = c.getContext('2d');
      g.fillStyle = '#FFFFFF';
      g.fillRect(0, 0, 128, 128);
      g.fillStyle = '#E8731A';
      g.beginPath(); g.moveTo(64, 14); g.lineTo(116, 108); g.lineTo(12, 108); g.closePath(); g.fill();
      g.fillStyle = '#23324A';
      g.font = 'bold 64px sans-serif';
      g.textAlign = 'center';
      g.fillText('!', 64, 98);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      poser(new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.2), new THREE.MeshLambertMaterial({ map: tex })), 0, 0.22, 0.142, produit);
    }
    poser(produit, 1.35, Y, -0.6);

    // couteau (le manche est du côté +x)
    const couteau = new THREE.Group();
    poser(boite(0.55, 0.015, 0.11, '#C9D1D9'), -0.2, 0.0125, 0, couteau);
    poser(boite(0.3, 0.05, 0.08, '#8A5A33'), 0.3, 0.025, 0, couteau);
    scene.add(couteau);

    // four sous le plan de travail : la porte tourne autour de sa charnière du bas
    poser(new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.6), mat('#141A24')), 0.85, 0.42, 1.205);
    const porte = new THREE.Group();
    poser(boite(1.2, 0.66, 0.05, '#23324A'), 0, 0.33, 0, porte);
    const vitre = poser(new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.32),
      new THREE.MeshLambertMaterial({ color: '#3A4658', emissive: '#E8731A', emissiveIntensity: 0 })), 0, 0.36, 0.03, porte);
    const poignee = poser(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.9, 12), mat('#C9D1D9')), 0, 0.6, 0.07, porte);
    poignee.rotation.set(0, 0, Math.PI / 2);
    poser(porte, 0.85, 0.08, 1.225);
    const voyant = poser(new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), new THREE.MeshBasicMaterial({ color: '#5B6577' })), 0.85, 0.8, 1.23);
    const plat = new THREE.Group();
    poser(boite(0.55, 0.1, 0.38, '#FFFFFF'), 0, 0.05, 0, plat);
    poser(boite(0.47, 0.03, 0.3, '#E8A33D'), 0, 0.11, 0, plat);
    plat.visible = false;
    scene.add(plat);

    // Renardeau, derrière l'îlot ; une tasse compagnon sur le plan de travail (décor seulement)
    renard.groupe.position.set(-0.15, 0, -2.4);
    renard.groupe.scale.setScalar(0.95);
    api.jouer('Idle_11');
    const tasse = await api.objet('tasse', { taille: 0.4, position: [1.0, Y, -1.05], tourne: 0, toucher: false });

    // ---------- états sûrs / dangereux
    const chaleur = { plaque: 0, four: 0 };
    const vapeur = { actif: false };
    const ETATS = {
      casserole: (d) => casserole.rotation.set(0, d ? 0 : Math.PI, 0),
      plaque: (d) => { chaleur.plaque = d ? 1 : 0; },
      bouilloire: (d) => { if (d) bouilloire.position.set(0.1, Y, 1.02); else bouilloire.position.set(0.55, Y, -0.75); vapeur.actif = d; },
      couteau: (d) => {
        if (d) { couteau.position.set(1.45, Y, 1.05); couteau.rotation.set(0, -Math.PI / 2, 0); }
        else { couteau.position.set(0.95, Y, 0.1); couteau.rotation.set(0, 0, 0); }
      },
      produit: (d) => {
        produit.position.set(d?1.35:1.4,d?Y:2.2,d?-.6:-3.10);if (d) { bouchon.position.set(-0.24, 0.065, 0.12); bouchon.rotation.set(0, 0, Math.PI / 2); }
        else { bouchon.position.set(0, 0.625, 0); bouchon.rotation.set(0, 0, 0); }
      },
      four: (d) => { chaleur.four = d ? 1 : 0; },
    };
    const remettre = () => {
      for (const k in ETATS) ETATS[k](false);
      porte.rotation.set(0, 0, 0);
      plat.visible = false;
    };

    // ---------- la correction, faite par un adulte
    const REPARER = {
      casserole: () => api.tween(casserole.rotation, { y: Math.PI }, 1, 'entreeSortie'),
      plaque: () => api.tween(chaleur, { plaque: 0 }, 2.2, 'lineaire'),
      bouilloire: async () => { await api.tween(bouilloire.position, { x: 0.55, z: -0.75 }, 1.1, 'entreeSortie'); vapeur.actif = false; },
      couteau: () => Promise.all([
        api.tween(couteau.position, { x: 0.95, z: 0.1 }, 0.9, 'entreeSortie'),
        api.tween(couteau.rotation, { y: 0 }, 0.9, 'entreeSortie'),
      ]),
      produit: async()=>{await Promise.all([api.tween(bouchon.position,{x:0,y:.625,z:0},.7,'sortie'),api.tween(bouchon.rotation,{z:0},.7,'sortie')]);await api.tween(placardPorte.position,{x:2.33},.35,'sortie');await api.tween(produit.position,{x:1.4,y:2.2,z:-3.10},.8,'entreeSortie');await api.tween(placardPorte.position,{x:1.4},.35,'sortie');},
      four: async () => {
        await api.tween(porte.rotation, { x: 1.35 }, 0.5, 'sortie');
        plat.visible = true;
        plat.scale.setScalar(0.01);
        plat.position.set(0.85, 0.3, 1.45);
        api.tween(plat.scale, { x: 1, y: 1, z: 1 }, 0.4, 'sortie');
        await api.tween(plat.position, { y: Y + 0.25 }, 0.5, 'sortie');
        await api.tween(plat.position, { y: Y, z: 0.78 }, 0.6, 'entreeSortie');
        api.tween(chaleur, { four: 0 }, 0.8, 'lineaire');
        await api.tween(porte.rotation, { x: 0 }, 0.5, 'sortie');
      },
    };

    // ---------- ce que l'enfant peut toucher
    const objets = { casserole, plaque, bouilloire, couteau, produit, four: porte };
    const baseY = {};
    for (const [nom, o] of Object.entries(objets)) {
      baseY[nom] = o.position.y;
      api.touchable(o, () => toucher(nom));
    }
    remettre();
    for (const nom in objets) baseY[nom] = objets[nom].position.y;

    const scenes = [...api.melanger(SCENES.filter((s) => s.cible)), SCENES.find((s) => !s.cible)];
    const TOTAL = scenes.length;
    const MAX = scenes.filter((s) => s.cible).length * 2 + 1;
    let manche = -1, phase = 'intro', ouvert = false, points = 0, erreursA = 0, erreursB = 0, essais = 0;
    let ordre = [], els = [], bonBouton = -1, essayes = new Set(), t = 0;

    const ecran = (v) => { const p = v.clone().project(camera); return [Math.round(((p.x + 1) / 2) * innerWidth), Math.round(((1 - p.y) / 2) * innerHeight)]; };
    const centre = (o) => new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3());
    const exposer = () => {
      const s = scenes[manche];
      window.__maisonDangers = {
        phase, ouvert, manche, total: TOTAL, essais, erreursB, bonBouton, nbBoutons: ordre.length, pointsScore:points, produitY:produit.position.y,
        danger: s ? s.cible : null,
        points: Object.fromEntries(Object.entries(objets).map(([k, o]) => [k, ecran(centre(o))])),
      };
    };

    const finir = () => {
      phase = 'fin';
      ouvert = false;
      exposer();
      api.boutons([]);
      hud.question(null);
      hud.consigne('');
      api.jouer(points >= 7 ? 'Victory_Cheer' : 'Motivational_Cheer', { boucle: false, puis: 'Idle_11' });
      const pl = points > 1 ? 's' : '';
      api.terminer(points >= 11 ? 3 : points >= 7 ? 2 : 1,
        `${points} bon${pl} réflexe${pl} ! Plaques, four et bouilloire sont très chauds : on cuisine avec un adulte.`);
    };

    const poserQuestion = () => {
      const s = scenes[manche];
      phase = 'choisir';
      ouvert = false;
      erreursB = 0;
      essayes = new Set();
      ordre = api.melanger(s.choix);
      bonBouton = ordre.findIndex((c) => c.juste);
      const couleurs = ['bleu', 'vert', 'violet', 'encre'];
      els = api.boutons(ordre.map((c, i) => ({ html: c.t, classe: `${couleurs[i]} texte`, action: () => choisir(i), touche:String(i+1) })));
      hud.question(s.question);
      api.dire(s.question);
      api.jouer('Talk_with_Left_Hand_Raised', { boucle: false, puis: 'Idle_11' });
      exposer();
      api.apres(0.5, () => { if (phase === 'choisir') { ouvert = true; exposer(); } });
    };

    const nouvelle = () => {
      manche++;
      if (manche >= TOTAL) return finir();
      const s = scenes[manche];
      remettre();
      erreursA = 0;
      ordre = [];
      bonBouton = -1;
      api.boutons([]);
      hud.consigne(`Manche ${manche + 1} / ${TOTAL}`);
      if (!s.cible) return poserQuestion();
      ETATS[s.cible](true);
      phase = 'toucher';
      ouvert = false;
      const q = "Qu'est-ce qui n'est pas sûr ? Montre-le sur l'écran, sans toucher en vrai.";
      hud.question(q);
      api.dire(q);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      exposer();
      api.apres(0.6, () => { if (phase === 'toucher') { ouvert = true; exposer(); } });
    };

    function toucher(nom) {
      if (!ouvert || phase !== 'toucher') return;
      ouvert = false;
      essais++;
      const s = scenes[manche];
      if (nom === s.cible) {
        if (erreursA === 0) hud.score(++points);
        phase = 'attente';
        exposer();
        hud.bandeau('Trouvé !', '#2E8B57', 900);
        api.etinceler(centre(objets[nom]));
        hud.question(s.voir);
        api.dire(s.voir);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        api.apres(3, poserQuestion);
        return;
      }
      erreursA++;
      exposer();
      const o = objets[nom];
      api.tween(o.position, { y: baseY[nom] + 0.12 }, 0.15, 'sortie').then(() => api.tween(o.position, { y: baseY[nom] }, 0.35, 'rebond'));
      let msg = `${SUR[nom]} Tout va bien. Cherche encore !`;
      if (erreursA >= 2) {
        msg = `${SUR[nom]} Indice : regarde ce qui bouge.`;
        const d = objets[s.cible];
        api.tween(d.scale, { x: 1.15, y: 1.15, z: 1.15 }, 0.25, 'sortie').then(() => api.tween(d.scale, { x: 1, y: 1, z: 1 }, 0.4, 'rebond'));
        api.etinceler(centre(d));
      }
      hud.question(msg);
      api.dire(msg);
      api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
      api.apres(1.4, () => { if (phase === 'toucher') { ouvert = true; exposer(); } });
    }

    async function choisir(i) {
      if (!ouvert || phase !== 'choisir' || essayes.has(i)) return;
      const s = scenes[manche];
      const c = ordre[i];
      if (c.juste) {
        ouvert = false;
        phase = 'attente';
        if (erreursB === 0) hud.score(++points);
        exposer();
        api.boutons([]);
        hud.bandeau('Bon geste !', '#2E8B57', 900);
        hud.question(s.fait);
        api.dire(s.fait);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        tasse?.reagir(true);
        if (s.cible) {
          await REPARER[s.cible]();
          api.etinceler(centre(objets[s.cible]));
        }
        hud.temps((manche + 1) / TOTAL);
        exposer();
        api.apres(4.5, nouvelle);
        return;
      }
      erreursB++;
      essayes.add(i);
      if (els[i]) els[i].style.opacity = '0.4';
      ouvert = false;
      exposer();
      hud.bandeau('Pas tout à fait', '#C0392B', 1200);
      hud.question(c.dit);
      api.dire(c.dit);
      api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
      tasse?.reagir(false);
      api.apres(1.2, () => { if (phase === 'choisir') { ouvert = true; exposer(); } });
    }

    // ---------- début
    api.boutons([]);
    hud.consigne('La maison sans danger');
    hud.question(IDEE);
    hud.temps(0);
    hud.score(0);
    api.dire(`La maison sans danger ! ${IDEE} Trouve ce qui n'est pas sûr.`);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    exposer();
    api.apres(5.5, nouvelle);

    return (dt) => {
      t += dt;
      plaque.material.emissiveIntensity = chaleur.plaque * (0.75 + 0.25 * Math.sin(t * 4));
      vitre.material.emissiveIntensity = chaleur.four * (0.8 + 0.2 * Math.sin(t * 3));
      voyant.material.color.set(chaleur.four > 0.3 ? '#C0392B' : '#5B6577');
      const b = bouilloire.position;
      vapeurs.forEach((v, i) => {
        const k = (t * 0.7 + i / vapeurs.length) % 1;
        v.visible = vapeur.actif;
        v.position.set(b.x + Math.sin(t * 2 + i) * 0.05, b.y + 0.4 + k * 0.7, b.z + 0.36 + k * 0.12);
        v.scale.setScalar(0.6 + k);
        v.material.opacity = 0.55 * (1 - k);
      });
    };
  },
};
