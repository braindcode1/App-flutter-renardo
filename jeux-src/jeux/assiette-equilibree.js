// jeux/assiette-equilibree.js
// Jeu — L'assiette équilibrée (biologie, après la leçon « Manger équilibré »).
// Renardeau prépare un repas. À chaque manche, il demande ce qu'il faut pour que l'assiette soit équilibrée :
// un féculent, un légume, la famille viande-poisson-œuf, des fruits, de l'eau, et le sucré avec modération.
// L'enfant répond avec les gros boutons du bas. Leurs couleurs sont celles des socles où les aliments attendent.
// Le bon aliment saute ensuite dans sa part de l'assiette. Les aliments animés (pain, fruits, chocolat) sont des
// illustrations : seuls les boutons comptent comme réponse. Le jeu continue même si un modèle ne charge pas.
// Pas de chrono, pas de vies. Une erreur est toujours expliquée.
// Assiette, nappe, soucoupe et socles sont dessinés en code ; aucun personnage n'est dessiné en code.

const ALIMENTS = {
  pain: { nom: 'le pain', html: '🍞 Pain', fam: 'feculent', anim: true, couleur: '#D9A55B' },
  champignon: { nom: 'le champignon', html: '🍄 Champi', fam: 'legume', couleur: '#C8B9A6', dit: 'Le champignon se mange comme un légume' },
  poisson: { nom: 'le poisson', html: '🐟 Poisson', fam: 'proteine', couleur: '#2864B7' },
  pomme: { nom: 'la pomme', html: '🍎 Pomme', fam: 'fruit', couleur: '#C0392B' },
  banane: { nom: 'la banane', html: '🍌 Banane', fam: 'fruit', anim: true, couleur: '#F2D33D' },
  orange: { nom: "l'orange", html: '🍊 Orange', fam: 'fruit', anim: true, couleur: '#E8731A' },
  fraise: { nom: 'la fraise', html: '🍓 Fraise', fam: 'fruit', anim: true, couleur: '#C0392B' },
  melon: { nom: 'le melon', html: '🍈 Melon', fam: 'fruit', anim: true, couleur: '#9ACD6A' },
  chocolat: { nom: 'le chocolat', html: '🍫 Chocolat', fam: 'sucre', anim: true, couleur: '#6B3E26' },
  bonbon: { nom: 'le bonbon', html: '🍬 Bonbon', fam: 'sucre', couleur: '#7754BC' },
  gobelet: { nom: "le verre d'eau", html: "💧 De l'eau", fam: 'eau', couleur: '#9FD3F5' },
};
const FAM = {
  feculent: "un féculent : il donne de l'énergie",
  legume: 'un légume',
  fruit: 'un fruit : tu peux en manger tous les jours',
  proteine: 'de la famille viande, poisson, œuf : il aide à grandir',
  sucre: 'très sucré : à manger seulement de temps en temps',
  eau: "de l'eau",
};
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const phraseAliment = (nom) => { const A = ALIMENTS[nom]; return A.dit || `${cap(A.nom)} est ${FAM[A.fam]}`; };

const IDEE = "Manger équilibré, c'est manger un peu de chaque famille d'aliments et boire de l'eau. Le sucré, c'est de temps en temps.";
const COULEURS_BOUTONS = ['', 'vert', 'bleu', 'violet'];
const COULEURS_SOCLES = ['#E8731A', '#2E8B57', '#2864B7', '#7754BC'];
const RANG_X = [-1.8, -0.6, 0.6, 1.8];
const RANG_Z = -1.3;

export default {
  id: 'assiette-equilibree',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 5.6, 7.2], [0, 0.5, -0.4]], couche: [[0, 4.6, 7.6], [0, 0.6, -0.2]] });

    // ---------- textures dessinées en code
    const toile = (w, h, dessiner) => {
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      dessiner(c.getContext('2d'), w, h);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      return t;
    };

    // nappe à carreaux
    const texNappe = toile(128, 128, (g) => {
      g.fillStyle = '#FFF8EC'; g.fillRect(0, 0, 128, 128);
      g.fillStyle = 'rgba(232,115,26,0.22)';
      g.fillRect(0, 0, 64, 128); g.fillRect(0, 0, 128, 64);
    });
    texNappe.wrapS = texNappe.wrapT = THREE.RepeatWrapping;
    texNappe.repeat.set(6, 5);
    const nappe = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 5.4), new THREE.MeshLambertMaterial({ map: texNappe }));
    nappe.rotation.x = -Math.PI / 2;
    nappe.position.set(0, 0.006, 0.9);
    nappe.receiveShadow = true;
    scene.add(nappe);
    // Table de cantine avec ourlet tissé, serviette et couverts en inox.
    const inox=new THREE.MeshStandardMaterial({color:'#BFCAD1',metalness:.65,roughness:.32}),tissu=new THREE.MeshLambertMaterial({color:'#B6DBCC'}),bois=new THREE.MeshLambertMaterial({color:'#9A6845'});
    const placerM=(geo,mat,x,y,z)=>{const a=new THREE.Mesh(geo,mat);a.position.set(x,y,z);a.castShadow=true;scene.add(a);return a;};
    placerM(new THREE.BoxGeometry(6.5,.12,5.4),bois,0,-.071,.9);
    for(const z of [-1.77,3.57])placerM(new THREE.BoxGeometry(6.45,.026,.035),tissu,0,.015,z);
    for(const x of [-3.21,3.21])placerM(new THREE.BoxGeometry(.035,.026,5.35),tissu,x,.015,.9);
    const serv=placerM(new THREE.BoxGeometry(.76,.035,.68),tissu,-2.14,.026,1.58);serv.rotation.y=.12;
    placerM(new THREE.BoxGeometry(.07,.045,.58),inox,-1.96,.07,1.62);
    for(let i=0;i<4;i++)placerM(new THREE.BoxGeometry(.027,.024,.20),inox,-2.015+i*.036,.07,1.25);
    placerM(new THREE.BoxGeometry(.095,.035,.58),inox,-2.3,.07,1.68);
    const cuill=placerM(new THREE.SphereGeometry(.12,12,8),inox,-2.3,.075,1.3);cuill.scale.set(.7,.19,1.28);


    // l'assiette : quatre parts colorées, avec le nom de chaque famille
    const PX = -0.4, PZ = 1.5, R = 1.15;
    const k = 256 / R; // pixels de la toile par mètre
    const texAssiette = toile(512, 512, (g) => {
      g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, 512, 512);
      const parts = [[Math.PI, 1.5 * Math.PI, '#CFE8D6'], [1.5 * Math.PI, 2 * Math.PI, '#F8E3B5'], [0, 0.5 * Math.PI, '#FAD3B0'], [0.5 * Math.PI, Math.PI, '#F3C9C4']];
      for (const [a, b, c] of parts) {
        g.beginPath(); g.moveTo(256, 256); g.arc(256, 256, 248, a, b); g.closePath();
        g.fillStyle = c; g.fill();
      }
      g.strokeStyle = '#FFFFFF'; g.lineWidth = 10;
      g.beginPath(); g.moveTo(256, 6); g.lineTo(256, 506); g.moveTo(6, 256); g.lineTo(506, 256); g.stroke();
      g.fillStyle = '#23324A'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = 'bold 30px sans-serif';
      g.fillText('Légumes', 256 - 0.33 * k, 256 - 0.18 * k);
      g.fillText('Féculents', 256 + 0.33 * k, 256 - 0.18 * k);
      g.fillText('Fruits', 256 + 0.4 * k, 256 + 0.75 * k);
      g.font = 'bold 26px sans-serif';
      g.fillText('Viande,', 256 - 0.4 * k, 256 + 0.69 * k);
      g.fillText('poisson, œuf', 256 - 0.4 * k, 256 + 0.81 * k);
    });
    const bord = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.12, R, 0.1, 64), new THREE.MeshLambertMaterial({ color: '#FFFFFF' }));
    bord.position.set(PX, 0.05, PZ);
    bord.castShadow = bord.receiveShadow = true;
    const dessus = new THREE.Mesh(new THREE.CircleGeometry(R, 64), new THREE.MeshLambertMaterial({ map: texAssiette }));
    dessus.rotation.x = -Math.PI / 2;
    dessus.position.set(PX, 0.103, PZ);
    dessus.receiveShadow = true;
    scene.add(bord, dessus);

    // la soucoupe du sucré : « un peu, parfois »
    const SX = 1.5, SZ = 1.75;
    const soucoupe = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.32, 0.07, 40), new THREE.MeshLambertMaterial({ color: '#FFFFFF' }));
    soucoupe.position.set(SX, 0.035, SZ);
    soucoupe.castShadow = soucoupe.receiveShadow = true;
    const anneau = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.025, 8, 40), new THREE.MeshLambertMaterial({ color: '#F2B33D' }));
    anneau.rotation.x = -Math.PI / 2;
    anneau.position.set(SX, 0.07, SZ);
    const texEtiquette = toile(256, 84, (g) => {
      g.fillStyle = '#F2B33D';
      g.beginPath(); g.roundRect(4, 4, 248, 76, 20); g.fill();
      g.fillStyle = '#23324A'; g.font = 'bold 30px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('Un peu, parfois', 128, 44);
    });
    const etiquette = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.28), new THREE.MeshBasicMaterial({ map: texEtiquette, transparent: true }));
    etiquette.rotation.x = -Math.PI / 2;
    etiquette.position.set(SX, 0.012, SZ + 0.6);
    scene.add(soucoupe, anneau, etiquette);

    // socles où les aliments attendent (couleurs des boutons) + socle doré du milieu
    const socles = COULEURS_SOCLES.map((c, i) => {
      const s = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 0.1, 32), new THREE.MeshLambertMaterial({ color: c }));
      s.position.set(RANG_X[i], 0.05, RANG_Z);
      s.receiveShadow = true;
      s.visible = false;
      scene.add(s);
      return s;
    });
    const socleMilieu = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.1, 32), new THREE.MeshLambertMaterial({ color: '#F2B33D' }));
    socleMilieu.position.set(0, 0.05, RANG_Z);
    socleMilieu.visible = false;
    scene.add(socleMilieu);

    // places dans l'assiette (k = échelle finale par rapport à la taille sur le socle)
    const SLOTS = {
      legume: { x: PX - 0.55, y: 0.1, z: PZ - 0.55, k: 0.65 },
      feculent: { x: PX + 0.55, y: 0.1, z: PZ - 0.55, k: 0.65 },
      proteine: { x: PX - 0.8, y: 0.1, z: PZ + 0.25, k: 0.65 },
      fruit1: { x: PX + 0.8, y: 0.1, z: PZ + 0.25, k: 0.62 },
      fruit2: { x: PX + 0.45, y: 0.1, z: PZ + 0.6, k: 0.58 },
      sucre1: { x: SX - 0.14, y: 0.07, z: SZ - 0.05, k: 0.45 },
      sucre2: { x: SX + 0.18, y: 0.07, z: SZ + 0.08, k: 0.5 },
      eau: { x: SX + 0.05, y: 0, z: 0.55, k: 0.9 },
    };

    // ---------- Renardeau, derrière les aliments
    renard.groupe.position.set(0, 0, -3.2);
    renard.groupe.scale.setScalar(0.95);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    api.boutons([]);

    // ---------- aliments : objets officiels (copies) et objets animés (compagnons)
    await api.chargerObjets(['pomme', 'champignon', 'poisson', 'bonbon', 'gobelet'], 0.7);
    const boule = (couleur) => {
      const g = new THREE.Group();
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.3, 24, 16), new THREE.MeshLambertMaterial({ color: couleur }));
      m.position.y = 0.3;
      m.castShadow = true;
      g.add(m);
      scene.add(g);
      return g;
    };
    const pool = [];
    async function creerAliment(nom) {
      const A = ALIMENTS[nom];
      let g = null, ami = null;
      if (A.anim) {
        const avant = new Set(scene.children);
        // créé sous le sol, puis déplacé : on retrouve son groupe parmi les nouveaux enfants de la scène
        ami = await api.objet(nom, { taille: 0.7, position: [0, -5, 0], tourne: 0 });
        if (ami) g = scene.children.filter((o) => !avant.has(o) && !o.isMesh).pop() || null;
        if (!g) g = boule(A.couleur);
      } else {
        g = api.copie(nom);
        scene.add(g);
      }
      g.visible = false;
      return { nom, g, ami, s0: g.scale.x, libre: true, fixe: !A.anim };
    }
    async function obtenir(nom, x, z) {
      let e = pool.find((p) => p.nom === nom && p.libre);
      if (!e) { e = await creerAliment(nom); pool.push(e); }
      e.libre = false;
      e.g.position.set(x, 0.1, z);
      e.g.rotation.set(0, 0, 0);
      e.g.scale.setScalar(0.01);
      e.g.visible = true;
      api.tween(e.g.scale, { x: e.s0, y: e.s0, z: e.s0 }, 0.45, 'rebond');
      return e;
    }
    const cacher = (e) => {
      api.tween(e.g.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.3, 'sortie').then(() => { e.g.visible = false; e.libre = true; });
    };
    const placer = (e, slot) => {
      const S = SLOTS[slot];
      const kf = e.s0 * S.k;
      api.tween(e.g.position, { x: S.x, z: S.z }, 0.7, 'entreeSortie');
      api.tween(e.g.position, { y: S.y + 1.1 }, 0.35, 'sortie').then(() => api.tween(e.g.position, { y: S.y }, 0.35, 'entreeSortie'));
      api.tween(e.g.scale, { x: kf, y: kf, z: kf }, 0.7, 'sortie');
      api.tween(e.g.rotation, { y: 0 }, 0.3, 'sortie');
      api.apres(0.75, () => { e.ami?.reagir(true); api.etinceler(new THREE.Vector3(S.x, S.y + 0.4, S.z)); });
    };
    // préchargement des aliments animés (un de chaque), cachés en attendant leur tour
    for (const nom of ['pain', 'banane', 'orange', 'fraise', 'melon', 'chocolat']) pool.push(await creerAliment(nom));

    // ---------- les manches
    const [f0, f1, f2] = api.melanger(['banane', 'orange', 'fraise', 'melon', 'pomme']);
    const MANCHES = [
      { q: "Pour avoir de l'énergie, il faut un féculent. Lequel ?", bon: 'pain', options: ['pain', f0, 'poisson', 'bonbon'], place: 'feculent',
        fait: "Le pain est un féculent, comme les pâtes et le riz. Il donne de l'énergie." },
      { q: "Il faut des légumes dans l'assiette. Lequel choisis-tu ?", bon: 'champignon', options: ['champignon', 'chocolat', f1, 'pain'], place: 'legume',
        fait: 'Le champignon se mange comme un légume. Des légumes à chaque repas, c\'est bien !' },
      { q: 'Quel aliment apporte des protéines, utiles pour grandir ?', bon: 'poisson', options: ['poisson', f2, 'pain', 'bonbon'], place: 'proteine',
        fait: 'Les protéines aident à grandir : on en trouve dans le poisson, les œufs et les légumineuses.' },
      { q: 'Pour le dessert, choisis un fruit.', bon: f1, options: [f1, 'chocolat', 'bonbon', 'champignon'], place: 'fruit1',
        fait: `${cap(ALIMENTS[f1].nom)} est un fruit. Les fruits apportent des vitamines.` },
      { duo: true, q: 'Pendant le repas, que bois-tu ?', item: 'gobelet', place: 'eau',
        choix: [{ html: "💧 De l'eau", classe: 'bleu texte', juste: true }, { html: '🥤 Du soda', classe: 'texte', juste: false }],
        bravo: "Oui ! L'eau est la seule boisson dont ton corps a vraiment besoin.",
        court: "Plutôt de l'eau",
        erreur: "Le soda est très sucré. Pendant le repas, on boit de l'eau." },
      { duo: true, q: 'Tu as envie de chocolat. Combien en manges-tu ?', item: 'chocolat', place: 'sucre1',
        choix: [{ html: '🍫 Un petit carré', classe: 'vert texte', juste: true }, { html: '🍫🍫🍫 Toute la tablette', classe: 'texte', juste: false }],
        bravo: "Bravo ! Un petit morceau de temps en temps : c'est manger avec modération.",
        court: 'Juste un petit carré',
        erreur: 'Le chocolat est très sucré. Un petit carré de temps en temps, ça suffit.' },
      { q: "Pour le goûter, un fruit, c'est parfait. Lequel ?", bon: f2, options: [f2, 'bonbon', 'chocolat', 'poisson'], place: 'fruit2',
        fait: `${cap(ALIMENTS[f2].nom)} est un fruit. C'est un très bon goûter.` },
      { q: 'Lequel manges-tu seulement de temps en temps ?', bon: 'bonbon', options: ['bonbon', f0, 'champignon', 'pain'], place: 'sucre2',
        fait: 'Le bonbon est très sucré : on en mange seulement de temps en temps.' },
    ];
    const N = MANCHES.length;

    let manche = -1, juste = 0, ouvert = false, bonIdx = -1, nb = 0, temps = 0, erreur=false;
    let courante = null, rangee = [];

    const exposer = () => { window['__assiette-equilibree'] = { ouvert, manche, bon: bonIdx, nb, erreur }; };

    const finir = () => {
      api.boutons([]);
      hud.consigne('');
      const bilan = "Un repas varié : légumes, féculents, protéines (poisson, œuf, légumineuses…), fruits et de l'eau. Le sucré de temps en temps.";
      hud.question(bilan);
      api.dire(`${juste} bonnes réponses sur ${N} ! ${bilan}`);
      api.jouer(juste >= 5 ? 'Victory_Cheer' : 'Motivational_Cheer');
      api.terminer(juste >= 7 ? 3 : juste >= 5 ? 2 : 1, `${juste} sur ${N} ! Manger équilibré, c'est un peu de chaque famille.`);
    };

    const nouvelle = async () => {
      manche++; erreur=false;
      if (manche >= N) return finir();
      const m = MANCHES[manche];
      courante = m;
      for (const s of socles) s.visible = false;
      socleMilieu.visible = false;
      rangee = [];
      if (m.duo) {
        socleMilieu.visible = true;
        rangee.push(await obtenir(m.item, 0, RANG_Z));
        m.choixOrdre = api.melanger(m.choix);
        bonIdx = m.choixOrdre.findIndex((c) => c.juste);
        nb = 2;
        api.boutons(m.choixOrdre.map((c, i) => ({ html: c.html, classe: c.classe, action: () => choisir(i) })));
      } else {
        m.ordre = api.melanger(m.options);
        for (let i = 0; i < 4; i++) {
          socles[i].visible = true;
          rangee.push(await obtenir(m.ordre[i], RANG_X[i], RANG_Z));
        }
        bonIdx = m.ordre.indexOf(m.bon);
        nb = 4;
        api.boutons(m.ordre.map((nom, i) => ({ html: ALIMENTS[nom].html, classe: `${COULEURS_BOUTONS[i]} texte`, action: () => choisir(i) })));
      }
      hud.consigne(`Repas ${manche + 1} / ${N} — choisis en bas`);
      hud.question(m.q);
      api.dire(m.q);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.apres(0.5, () => { ouvert = true; exposer(); });
    };

    const choisir = (i) => {
      if (!ouvert) return;
      ouvert = false;
      exposer();
      const m = courante;
      const ok = i === bonIdx;
      hud.temps((manche + 1) / N);
      const bonne = m.duo ? rangee[0] : rangee[bonIdx];
      if (ok) {
        if(!erreur) hud.score(++juste);
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        const t = m.duo ? m.bravo : m.fait;
        hud.question(t);
        api.dire(m.duo ? t : `Bravo ! ${t}`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
      } else {
        let t;
        if (m.duo) {
          hud.bandeau(m.court, '#C0392B', 2200);
          t = m.erreur;
        } else {
          const faux = rangee[i];
          hud.bandeau(`C'était ${ALIMENTS[m.bon].nom}`, '#C0392B', 2200);
          t = `${phraseAliment(m.ordre[i])}. ${m.fait}`;
          faux.ami?.reagir(false);
          if (faux.fixe) api.tween(faux.g.rotation, { z: 0.3 }, 0.1, 'sortie').then(() => api.tween(faux.g.rotation, { z: 0 }, 0.5, 'elastique'));
        }
        hud.question(t);
        api.dire(`Pas tout à fait. ${t}`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Talk_with_Left_Hand_Raised' });
        erreur=true;api.apres(3.2,()=>{hud.question(m.q);ouvert=true;exposer();});
        return; // aucune nourriture n'est servie avant une décision correcte de l'élève.
      }
      // Le bon aliment va dans l'assiette uniquement après sa sélection.
      const autres = rangee.filter((e) => e !== bonne);
      placer(bonne, m.place);
      rangee = [];
      api.apres(ok ? 0.3 : 1.2, () => autres.forEach(cacher));
      api.apres(ok ? 4.5 : 6.5, () => { void nouvelle(); });
    };

    api.touchable(renard.groupe, () => {
      if (ouvert && courante) { api.dire(courante.q); api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' }); }
    });

    hud.consigne('Écoute Riko, puis choisis en bas.');
    hud.question(IDEE);
    hud.temps(0);
    hud.score(0);
    exposer();
    api.dire(`L'assiette équilibrée ! ${IDEE}`);
    api.apres(6, () => { void nouvelle(); });

    return (dt) => {
      temps += dt;
      // les aliments qui attendent sur les socles se balancent doucement
      rangee.forEach((e, i) => { if (e.fixe) e.g.rotation.y = Math.sin(temps * 1.5 + i) * 0.35; });
    };
  },
};
