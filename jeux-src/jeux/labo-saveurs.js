// jeux/labo-saveurs.js
// Jeu — Le labo des saveurs (cuisine, après la leçon « Sucré, salé, acide, amer »).
// Un aliment apparaît sur le plateau du labo. L'enfant touche sa saveur principale parmi quatre gros boutons :
// sucré, salé, acide, amer. Les exemples sont nets : ceux de la leçon. Chaque réponse est expliquée.
// Pas de chrono, pas de vies. Les aliments sont des formes simples dessinées en code (ou l'objet officiel « bonbon »).
const SAVEURS = [
  { id: 'sucre', mot: 'Sucré', classe: '' },
  { id: 'sale', mot: 'Salé', classe: 'bleu' },
  { id: 'acide', mot: 'Acide', classe: 'vert' },
  { id: 'amer', mot: 'Amer', classe: 'violet' },
];
// forme : fonction de dessin ; e : échelle d'affichage ; s : la saveur principale (une seule bonne réponse).
const ALIMENTS = [
  { forme: 'miel', titre: 'Le miel', s: 'sucre', e: 1.45, fait: 'Le miel est très sucré. Les abeilles le fabriquent avec les fleurs.' },
  { forme: 'fraise', titre: 'Une fraise bien mûre', s: 'sucre', e: 1.5, fait: 'Une fraise bien mûre est sucrée.' },
  { forme: 'bonbon', titre: 'Le bonbon', s: 'sucre', e: 1, fait: 'Un bonbon est fait avec beaucoup de sucre : il est sucré.' },
  { forme: 'sel', titre: 'Le sel', s: 'sale', e: 1.3, fait: "Une pincée de sel, c'est salé." },
  { forme: 'fromage', titre: 'Le fromage', s: 'sale', e: 1.15, fait: 'Le fromage contient du sel : il est salé.' },
  { forme: 'olives', titre: 'Les olives', s: 'sale', e: 1.15, fait: 'Les olives sont salées.' },
  { forme: 'chips', titre: 'Les chips', s: 'sale', e: 1.15, fait: 'Les chips sont salées : on met du sel dessus.' },
  { forme: 'citron', titre: 'Le citron', s: 'acide', e: 1.1, fait: 'Le citron est acide : il fait un peu grimacer.' },
  { forme: 'yaourt', titre: 'Le yaourt nature', s: 'acide', e: 1.4, fait: 'Le yaourt nature, sans sucre, est un peu acide.' },
  { forme: 'chocolat', titre: 'Le chocolat très noir', s: 'amer', e: 1.3, fait: 'Le chocolat très noir est amer.' },
  { forme: 'endive', titre: "L'endive", s: 'amer', e: 1.25, fait: "L'endive est un peu amère." },
];
const PAR_SAVEUR = 2;
const MANCHES = SAVEURS.length * PAR_SAVEUR;
const IDEE = 'Sur ta langue, des papilles reconnaissent les saveurs : sucré, salé, acide et amer.';

export default {
  id: 'labo-saveurs',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    scene.fog=null;scene.background=new THREE.Color('#ded2b7');
    const solInterieur=new THREE.Mesh(new THREE.PlaneGeometry(18,18),new THREE.MeshLambertMaterial({color:'#ded2b7'}));solInterieur.rotation.x=-Math.PI/2;solInterieur.receiveShadow=true;scene.add(solInterieur);
    api.cadrer({ debout: [[0, 2.2, 5.5], [0, 1.45, 0]], couche: [[0, 2.4, 6.5], [0, 1.2, 0]] });

    let bonbonOk = true;
    try { await api.chargerObjets(['bonbon'], 0.9); } catch (e) { bonbonOk = false; }

    // ---------- petites briques de dessin
    const mat = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
    const piece = (geo, c, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], o) => {
      const m = new THREE.Mesh(geo, mat(c, o));
      m.position.set(...p);
      m.rotation.set(...r);
      m.scale.set(...s);
      m.castShadow = true;
      m.receiveShadow = true;
      return m;
    };
    const V = (x, y) => new THREE.Vector2(x, y);
    const bol = (couleur) => piece(new THREE.LatheGeometry([V(0, 0), V(0.2, 0), V(0.32, 0.06), V(0.42, 0.18), V(0.45, 0.3)], 36), couleur, [0, 0, 0], [0, 0, 0], [1, 1, 1], { side: THREE.DoubleSide });

    // ---------- décor du labo : mur, étagère, table, plateau
    scene.add(piece(new THREE.BoxGeometry(9, 4.6, 0.2), '#FFF8EC', [0, 2.3, -2.6]));
    scene.add(piece(new THREE.BoxGeometry(9, 0.25, 0.22), '#2E8B57', [0, 1.1, -2.58]));
    const carreaux=[];
    for(let i=0;i<14;i++){const m=piece(new THREE.BoxGeometry(.27,.20,.035),i%2?'#e1eadc':'#b9d5cb',[-1.95+i*.30,1.42,-2.46]);scene.add(m);carreaux.push(m);}
    scene.add(piece(new THREE.BoxGeometry(2.8, 0.07, 0.4), '#8a5a33', [0.3, 2.2, -2.35]));
    ['#E8731A', '#2864B7', '#2E8B57', '#7754BC', '#F2B33D'].forEach((c, i) => {
      scene.add(piece(new THREE.CylinderGeometry(0.12, 0.12, 0.3, 16), c, [-0.7 + i * 0.5, 2.39, -2.35]));
      scene.add(piece(new THREE.CylinderGeometry(0.13, 0.13, 0.05, 16), '#FFF8EC', [-0.7 + i * 0.5, 2.56, -2.35]));
    });
    scene.add(piece(new THREE.BoxGeometry(1.9, 0.08, 1.0), '#FFF8EC', [0.4, 0.78, 0.15]));
    scene.add(piece(new THREE.BoxGeometry(1.9, 0.42, 0.04), '#2864B7', [0.4, 0.55, 0.66]));
    for (const x of [-0.45, 1.25]) for (const z of [-0.25, 0.55]) scene.add(piece(new THREE.CylinderGeometry(0.04, 0.04, 0.74, 10), '#1F5B45', [x, 0.37, z]));
    scene.add(piece(new THREE.CylinderGeometry(0.5, 0.44, 0.05, 40), '#FFFFFF', [0.55, 0.845, 0.15]));
    const PLACE = [0.55, 0.87, 0.15];

    // ---------- les aliments, dessinés avec des formes simples
    const profilFraise = [V(0, 0), V(0.08, 0.05), V(0.17, 0.16), V(0.26, 0.32), V(0.3, 0.45), V(0.27, 0.56), V(0.16, 0.63), V(0, 0.65)];
    const rayonA = (prof, h) => {
      for (let i = 1; i < prof.length; i++) {
        const a = prof[i - 1], b = prof[i];
        if (h <= b.y) return a.x + (b.x - a.x) * ((h - a.y) / Math.max(b.y - a.y, 0.001));
      }
      return 0;
    };
    const FORMES = {
      miel() {
        const g = new THREE.Group();
        g.add(piece(new THREE.CylinderGeometry(0.29, 0.28, 0.55, 32), '#E8A317', [0, 0.275, 0]));
        g.add(piece(new THREE.CylinderGeometry(0.302, 0.296, 0.2, 32), '#FFF8EC', [0, 0.27, 0]));
        g.add(piece(new THREE.CylinderGeometry(0.33, 0.33, 0.1, 32), '#E8731A', [0, 0.6, 0]));
        g.add(piece(new THREE.SphereGeometry(0.06, 12, 10), '#E8A317', [0.05, 0.52, 0.29], [0, 0, 0], [1, 1.8, 1]));
        return g;
      },
      fraise() {
        const g = new THREE.Group();
        g.add(piece(new THREE.LatheGeometry(profilFraise, 32), '#C0392B'));
        for (let k = 0; k < 30; k++) {
          const h = 0.08 + (k % 7) * 0.075, a = k * 2.4, r = rayonA(profilFraise, h) + 0.004;
          g.add(piece(new THREE.SphereGeometry(0.018, 6, 6), '#F7E27A', [Math.cos(a) * r, h, Math.sin(a) * r]));
        }
        for (let k = 0; k < 6; k++) {
          const a = (k * Math.PI) / 3;
          g.add(piece(new THREE.SphereGeometry(0.1, 12, 8), '#2E8B57', [Math.cos(a) * 0.13, 0.65, Math.sin(a) * 0.13], [0, -a, -0.25], [1.6, 0.25, 0.6]));
        }
        g.add(piece(new THREE.CylinderGeometry(0.025, 0.03, 0.12, 8), '#1F5B45', [0, 0.72, 0]));
        return g;
      },
      bonbon() {
        const g = new THREE.Group();
        g.add(api.copie('bonbon'));
        return g;
      },
      sel() {
        const g = new THREE.Group();
        g.add(piece(new THREE.CylinderGeometry(0.2, 0.24, 0.6, 28), '#DDE7F0', [-0.1, 0.3, 0]));
        g.add(piece(new THREE.CylinderGeometry(0.222, 0.241, 0.3, 28), '#FFFFFF', [-0.1, 0.17, 0]));
        g.add(piece(new THREE.SphereGeometry(0.205, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), '#AEB8C4', [-0.1, 0.6, 0]));
        for (const [x, z] of [[0, 0], [0.08, 0.04], [-0.07, 0.05], [0.01, -0.08]]) {
          g.add(piece(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 10), '#23324A', [-0.1 + x, 0.6 + Math.sqrt(0.205 * 0.205 - x * x - z * z), z]));
        }
        g.add(piece(new THREE.ConeGeometry(0.2, 0.12, 24), '#FFFFFF', [0.32, 0.06, 0.18]));
        for (let k = 0; k < 7; k++) {
          const a = k * 0.9;
          g.add(piece(new THREE.BoxGeometry(0.03, 0.03, 0.03), '#FFFFFF', [0.32 + Math.cos(a) * 0.27, 0.015, 0.18 + Math.sin(a) * 0.2], [0, a, 0]));
        }
        return g;
      },
      fromage() {
        const g = new THREE.Group();
        g.add(piece(new THREE.CylinderGeometry(0.55, 0.55, 0.4, 3), '#F5C542', [0, 0.2, 0], [0, Math.PI, 0]));
        for (const [x, z] of [[0, -0.1], [0.2, 0.12], [-0.18, 0.08]]) g.add(piece(new THREE.SphereGeometry(0.07, 14, 10), '#D4A017', [x, 0.4, z], [0, 0, 0], [1, 0.3, 1]));
        for (const [x, y] of [[-0.2, 0.2], [0.15, 0.12], [0.24, 0.27]]) g.add(piece(new THREE.SphereGeometry(0.065, 14, 10), '#D4A017', [x, y, 0.276], [0, 0, 0], [1, 1, 0.35]));
        return g;
      },
      olives() {
        const g = new THREE.Group();
        g.add(bol('#2864B7'));
        const places = [[0, 0.12, 0], [0.18, 0.16, 0.05], [-0.17, 0.16, 0.08], [0.05, 0.16, 0.2], [-0.06, 0.16, -0.18], [0.15, 0.17, -0.14],
          [-0.2, 0.19, -0.08], [0.05, 0.29, 0.05], [-0.1, 0.29, 0.1], [0.12, 0.29, -0.06], [-0.02, 0.38, -0.02]];
        places.forEach((p, k) => g.add(piece(new THREE.SphereGeometry(0.09, 16, 12), k % 3 === 2 ? '#2F3324' : '#7A8F2B', p, [0, k * 1.3, 0], [1.3, 1, 1])));
        return g;
      },
      chips() {
        const g = new THREE.Group();
        g.add(bol('#7754BC'));
        for (let k = 0; k < 14; k++) {
          const a = k * 2.39, r = (k % 4) * 0.08;
          g.add(piece(new THREE.CylinderGeometry(0.12, 0.12, 0.015, 20), '#F2C14E', [Math.cos(a) * r, 0.14 + (k % 5) * 0.05, Math.sin(a) * r], [0.6 * Math.sin(k), a, 0.5 * Math.cos(k * 1.7)]));
        }
        g.add(piece(new THREE.CylinderGeometry(0.12, 0.12, 0.015, 20), '#F2C14E', [0.1, 0.42, 0.1], [0.9, 0, 0.3]));
        g.add(piece(new THREE.CylinderGeometry(0.12, 0.12, 0.015, 20), '#F2C14E', [-0.12, 0.4, 0.05], [1.1, 0.4, -0.2]));
        return g;
      },
      citron() {
        const g = new THREE.Group();
        g.add(piece(new THREE.SphereGeometry(0.3, 32, 22), '#F4D03F', [-0.08, 0.3, -0.05], [0, 0, 0], [1.3, 1, 1]));
        for (const s of [-1, 1]) g.add(piece(new THREE.ConeGeometry(0.07, 0.12, 16), '#E9C12E', [-0.08 + s * 0.43, 0.3, -0.05], [0, 0, -s * Math.PI / 2]));
        const tranche = new THREE.Group();
        tranche.add(piece(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 32), '#F4D03F'));
        tranche.add(piece(new THREE.CylinderGeometry(0.2, 0.2, 0.054, 32), '#FBEA9A'));
        for (let k = 0; k < 8; k++) {
          const a = (k * Math.PI) / 4;
          tranche.add(piece(new THREE.BoxGeometry(0.18, 0.058, 0.012), '#FFFDF0', [Math.cos(a) * 0.1, 0, Math.sin(a) * 0.1], [0, -a, 0]));
        }
        tranche.position.set(0.28, 0.23, 0.32);
        tranche.rotation.set(Math.PI / 2 - 0.2, 0, 0);
        g.add(tranche);
        return g;
      },
      yaourt() {
        const g = new THREE.Group();
        g.add(piece(new THREE.CylinderGeometry(0.3, 0.24, 0.55, 32), '#FFFFFF', [0, 0.275, 0]));
        g.add(piece(new THREE.CylinderGeometry(0.288, 0.27, 0.16, 32), '#2864B7', [0, 0.32, 0]));
        g.add(piece(new THREE.CylinderGeometry(0.32, 0.32, 0.03, 32), '#C9D1DA', [0, 0.565, 0]));
        g.add(piece(new THREE.BoxGeometry(0.05, 0.02, 0.4), '#B9C2CC', [0.36, 0.02, 0.22], [0, 0.5, 0]));
        g.add(piece(new THREE.SphereGeometry(0.07, 14, 10), '#B9C2CC', [0.27, 0.03, 0.05], [0, 0.5, 0], [1, 0.35, 1.4]));
        return g;
      },
      chocolat() {
        const g = new THREE.Group();
        const t = new THREE.Group();
        t.add(piece(new THREE.BoxGeometry(0.8, 0.56, 0.07), '#3B2416'));
        for (let i = 0; i < 4; i++) for (let j = 1; j < 3; j++) t.add(piece(new THREE.BoxGeometry(0.17, 0.15, 0.04), '#4E3020', [-0.285 + i * 0.19, -0.18 + j * 0.18, 0.05]));
        t.add(piece(new THREE.BoxGeometry(0.82, 0.18, 0.1), '#F2B33D', [0, -0.2, 0]));
        t.position.set(0, 0.31, 0);
        t.rotation.set(-0.3, 0, 0);
        g.add(t);
        g.add(piece(new THREE.BoxGeometry(0.17, 0.04, 0.15), '#3B2416', [0.3, 0.02, 0.32], [0, 0.5, 0]));
        g.add(piece(new THREE.BoxGeometry(0.17, 0.04, 0.15), '#3B2416', [-0.25, 0.02, 0.35], [0, -0.3, 0]));
        return g;
      },
      endive() {
        const g = new THREE.Group();
        g.add(piece(new THREE.LatheGeometry([V(0, 0), V(0.11, 0.02), V(0.17, 0.12), V(0.19, 0.35), V(0.17, 0.6), V(0.11, 0.8), V(0, 0.9)], 28), '#F4F1D0'));
        for (let k = 0; k < 5; k++) {
          const a = (k * 2 * Math.PI) / 5;
          g.add(piece(new THREE.SphereGeometry(0.1, 14, 10), '#EDE9B8', [Math.cos(a) * 0.17, 0.4, Math.sin(a) * 0.17], [0, -a, 0], [0.55, 4.0, 1.1]));
        }
        g.add(piece(new THREE.SphereGeometry(0.09, 14, 10), '#CFE07A', [0, 0.84, 0], [0, 0, 0], [1, 1.2, 1]));
        return g;
      },
    };

    // ---------- Renardeau, à gauche de la table
    renard.groupe.position.set(-1.0, 0, 0.45);
    renard.groupe.rotation.set(0, 0.4, 0);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });

    // ---------- état de la partie
    const dispo = ALIMENTS.filter((a) => a.forme !== 'bonbon' || bonbonOk);
    const tirage = api.melanger(SAVEURS.flatMap((s) => api.melanger(dispo.filter((a) => a.s === s.id)).slice(0, PAR_SAVEUR)));
    let manche = -1, juste = 0, ouvert = false, fini = false, bon = -1, courant = null, tAnim = 0,reprise=false,reprises=0;

    const exposer = () => { window['__labo-saveurs'] = { ouvert, fini, manche, bon,reprise,reprises,carreaux:carreaux.length }; };

    const retirer = () => {
      const ancien = courant;
      courant = null;
      if (!ancien) return;
      api.tween(ancien.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.25, 'sortie').then(() => scene.remove(ancien));
    };
    const montrer = (a) => {
      const g = FORMES[a.forme]();
      g.position.set(...PLACE);
      g.scale.setScalar(0.01);
      scene.add(g);
      api.tween(g.scale, { x: a.e, y: a.e, z: a.e }, 0.5, 'rebond');
      courant = g;
    };

    const question = () => `${tirage[manche].titre} ! Quelle est sa saveur principale ?`;
    api.touchable(renard.groupe, () => { if (ouvert) { api.dire(question()); api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' }); } });

    const finir = async () => {
      fini = true;
      ouvert = false;
      exposer();
      api.boutons([]);
      retirer();
      hud.consigne('Le labo des saveurs');
      const plus = "Il existe aussi une cinquième saveur, l'umami, comme dans la tomate bien mûre. Pour goûter chez toi, demande à un adulte et pense aux allergies.";
      hud.question(plus);
      api.dire(`${juste} sur ${MANCHES} ! Sucré, salé, acide, amer : tu reconnais les quatre saveurs. ${plus} On apprend à aimer un aliment en le goûtant plusieurs fois.`);
      api.jouer(juste >= MANCHES / 2 ? 'Victory_Cheer' : 'Motivational_Cheer');
      await api.attendre(5);
      const s = juste > 1 ? 's' : '';
      api.terminer(juste >= 7 ? 3 : juste >= 4 ? 2 : 1, `${juste} saveur${s} trouvée${s} sur ${MANCHES}. Sucré, salé, acide, amer : tu les connais !`);
    };

    const nouvelle = async () => {
      manche++;reprise=false;
      if (manche >= MANCHES) return finir();
      retirer();
      await api.attendre(0.3);
      const a = tirage[manche];
      montrer(a);
      bon = SAVEURS.findIndex((s) => s.id === a.s);
      hud.consigne(`Aliment ${manche + 1} / ${MANCHES} — touche sa saveur`);
      hud.question(question());
      api.dire(question());
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.apres(0.6, () => { ouvert = true; exposer(); });
    };

    const choisir = (i) => {
      if (!ouvert || fini) return;
      ouvert = false;
      exposer();
      const a = tirage[manche];
      const S = SAVEURS[bon];
      hud.temps((manche + 1) / MANCHES);
      if (courant) {
        const g = courant;
        api.tween(g.position, { y: PLACE[1] + 0.35 }, 0.25, 'sortie').then(() => api.tween(g.position, { y: PLACE[1] }, 0.4, 'rebond'));
      }
      if (i === bon) {
        if(!reprise)hud.score(++juste);else reprises++;
        api.etinceler(new THREE.Vector3(PLACE[0], PLACE[1] + 0.8, PLACE[2] + 0.4));
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        hud.question(`Oui, ${S.mot.toLowerCase()} ! ${a.fait}`);
        api.dire(`Bravo ! ${a.fait}`);
        api.jouer(juste % 2 ? 'Agree_Gesture' : 'Hop_with_Arms_Raised', { boucle: false, puis: 'Idle_11' });
        api.apres(5, nouvelle);
      } else {
        const choisi = SAVEURS[i];
        hud.bandeau(`C'est ${S.mot.toLowerCase()} !`, '#C0392B', 2000);
        hud.question(`Pas ${choisi.mot.toLowerCase()} : ${a.fait}`);
        api.dire(`Pas tout à fait, tu as choisi ${choisi.mot.toLowerCase()}. ${a.fait}`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Talk_with_Left_Hand_Raised' });
        if(!reprise){reprise=true;api.apres(5,()=>{hud.question('Réessaie : '+question());api.dire(question());ouvert=true;exposer();});}else api.apres(6.5,()=>{api.jouer('Idle_11');nouvelle();});
      }
    };

    api.boutons(SAVEURS.map((s, i) => ({ html: `<span style="font-size:clamp(15px,4.6vw,23px)">${s.mot}</span>`, classe: `${s.classe} texte`, action: () => choisir(i), touche: String(i + 1) })));

    hud.consigne('Le labo des saveurs');
    hud.question(IDEE);
    hud.temps(0);
    hud.score(0);
    api.dire(`Bienvenue au labo des saveurs ! ${IDEE} Regarde l'aliment, puis touche sa saveur.`);
    exposer();
    api.apres(7, nouvelle);

    return (dt) => {
      tAnim += dt;
      // l'aliment se balance doucement pour montrer ses côtés, sans tourner le dos
      if (courant) courant.rotation.set(0, Math.sin(tAnim * 0.8) * 0.55, 0);
    };
  },
};
