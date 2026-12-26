// jeux/miroir-magique.js
// Jeu — Le miroir magique (maths, leçon 155 « L'axe de symétrie »).
// Une moitié de motif est coloriée sur un quadrillage de 6 × 6 grandes cases. L'enfant touche les cases
// symétriques de l'autre côté de l'axe : vertical (4 motifs), puis horizontal (4 motifs). À la fin de chaque
// motif, la moitié modèle se « plie » sur l'axe et se pose exactement sur l'autre moitié.
// Pas de chrono, pas de vies. Une erreur est expliquée (on compte les carreaux jusqu'à l'axe).
// Tout le décor (quadrillage, cadre, axe) est fait de formes simples three.js.
const N = 6;          // cases par côté
const C = 0.56;       // taille d'une case (m)
const YC = 2.47;      // hauteur du centre du quadrillage
const ZC = 0.07;      // devant des cases
const MANCHES = 8;
const COULEURS = ['#E8731A', '#2864B7', '#2E8B57', '#C0392B'];
const FOND_MODELE = '#FFF8EC';
const FOND_MIROIR = '#DCEAFB';
const ID = '__miroir-magique';
const IDEE = 'Une figure a un axe de symétrie si, pliée sur cette ligne, ses deux moitiés se superposent parfaitement.';

// Moitiés de motifs : axe vertical → 6 lignes de 3 cases (colonnes 0 à 2, la colonne 2 touche l'axe) ;
// axe horizontal → 3 lignes de 6 cases (lignes 0 à 2, la ligne 2 touche l'axe).
const DEMO = { axe: 'v', lignes: ['...', '..X', '.XX', 'XXX', '..X', '...'] }; // un sapin
const MOTIFS = [
  { axe: 'v', nom: 'la fusée', lignes: ['...', '..X', '..X', '.XX', '...', '...'] },
  { axe: 'v', nom: 'les lunettes', lignes: ['...', '...', 'XXX', 'XX.', '...', '...'] },
  { axe: 'v', nom: 'le papillon', lignes: ['...', 'XX.', '.XX', 'XX.', '...', '...'] },
  { axe: 'v', nom: 'le cœur', lignes: ['...', '.X.', 'XXX', '.XX', '..X', '...'] },
  { axe: 'h', nom: 'le bonbon', lignes: ['......', '......', 'X.XX.X'] },
  { axe: 'h', nom: "l'anneau", lignes: ['......', '..XX..', '.X..X.'] },
  { axe: 'h', nom: 'le diamant', lignes: ['......', '..XX..', '.XXXX.'] },
  { axe: 'h', nom: 'la croix', lignes: ['X....X', '.X..X.', '..XX..'] },
];

const lire = (m) => {
  const res = [];
  m.lignes.forEach((l, r) => [...l].forEach((ch, c) => { if (ch === 'X') res.push([r, c]); }));
  return res;
};
/** La case jumelle, de l'autre côté de l'axe (calculée). */
const miroir = (axe, [r, c]) => (axe === 'v' ? [r, N - 1 - c] : [N - 1 - r, c]);
/** 'a' : à gauche (ou au-dessus) de l'axe ; 'b' : à droite (ou au-dessous). */
const cote = (axe, r, c) => ((axe === 'v' ? c : r) < N / 2 ? 'a' : 'b');
/** Nombre de carreaux jusqu'à l'axe (la case qui touche l'axe compte 1). */
const distance = (axe, r, c) => { const v = axe === 'v' ? c : r; return v < N / 2 ? N / 2 - v : v - N / 2 + 1; };
const nomCote = (axe, s) => (axe === 'v' ? (s === 'a' ? 'à gauche' : 'à droite') : (s === 'a' ? 'au-dessus' : 'au-dessous'));

export default {
  id: 'miroir-magique',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 2.96, 7.6], [0, 2.96, 0]], couche: [[0, 2.4, 10], [0, 2.3, 0]] });
    api.boutons([]);

    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });

    // ---------- le miroir : cadre doré, quadrillage, axe violet
    const cadre = new THREE.Mesh(new THREE.BoxGeometry(N * C + 0.3, N * C + 0.3, 0.1), mat('#F2B33D'));
    cadre.position.set(0, YC, -0.06);
    cadre.castShadow = true;
    const fond = new THREE.Mesh(new THREE.BoxGeometry(N * C + 0.04, N * C + 0.04, 0.03), mat('#8C9BB0'));
    fond.position.set(0, YC, 0.01);
    scene.add(cadre, fond);
    const cabochons=[];
    for(const x of [-1,1])for(const y of [-1,1]){const a=new THREE.Mesh(new THREE.SphereGeometry(.055,10,8),new THREE.MeshBasicMaterial({color:'#fff5cc'}));a.position.set(x*(N*C/2+.065),YC+y*(N*C/2+.065),.005);a.scale.z=.4;scene.add(a);cabochons.push(a);}
    for (const x of [-1.3, 1.3]) {
      const pied = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.8, 10), mat('#8A5A33'));
      pied.position.set(x, 0.4, -0.14);
      pied.castShadow = true;
      scene.add(pied);
    }
    const geoCase = new THREE.BoxGeometry(C * 0.9, C * 0.9, 0.04);
    const cases = [];
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        const m = new THREE.MeshLambertMaterial({ color: FOND_MODELE });
        const mesh = new THREE.Mesh(geoCase, m);
        mesh.position.set((c - 2.5) * C, YC + (2.5 - r) * C, 0.05);
        mesh.receiveShadow = true;
        scene.add(mesh);
        cases.push({ i: r * N + c, r, c, mesh, mat: m, etat: 'vide' });
      }
    }
    const axe = new THREE.Group();
    axe.position.set(0, YC, 0.1);
    const trait = new THREE.Mesh(new THREE.BoxGeometry(0.09, N * C + 0.36, 0.03), new THREE.MeshBasicMaterial({ color: '#7754BC' }));
    axe.add(trait);
    scene.add(axe);

    // ---------- Renardeau et un poussin compagnon, sous le miroir
    renard.groupe.position.set(0.3, 0, 2.5);
    renard.groupe.scale.setScalar(0.8);
    const ami = await api.animal('poussin', { taille: 0.5, position: [-1.0, 0, 2.4], tourne: 0.3 });

    // ---------- état
    let manche = -1, ouvert = false, fini = false, parfaites = 0, erreurs = 0, explication = false,indices=0,indiceDonne=false;
    let axeCourant = 'v', coteModele = 'a', couleur = COULEURS[0], modeleCourant = [], consigneManche = '';
    let restants = new Set();

    const colorer = (k) => {
      k.mat.color.set(k.etat === 'vide' ? (cote(axeCourant, k.r, k.c) === coteModele ? FOND_MODELE : FOND_MIROIR) : couleur);
    };
    const clignoter = (k, teinte = '#F2B33D', fois = 3) => {
      for (let n = 0; n < fois * 2; n++) api.apres(n * 0.22, () => (n % 2 === 0 ? k.mat.color.set(teinte) : colorer(k)));
    };
    const surgir = (k, delai = 0) => api.apres(delai, () => {
      colorer(k);
      k.mesh.scale.setScalar(0.45);
      api.tween(k.mesh.scale, { x: 1, y: 1, z: 1 }, 0.35, 'rebond');
    });

    // ---------- position à l'écran (pour le test) et case sous le doigt (calcul exact sur le quadrillage)
    const ecran = (k) => {
      camera.updateMatrixWorld();
      const v = new THREE.Vector3((k.c - 2.5) * C, YC + (2.5 - k.r) * C, ZC).project(camera);
      return [Math.round(((v.x + 1) / 2) * innerWidth), Math.round(((1 - v.y) / 2) * innerHeight)];
    };
    const exposer = () => {
      const faux = cases.find((k) => k.etat === 'vide' && cote(axeCourant, k.r, k.c) !== coteModele && !restants.has(k.i));
      window[ID] = {
        ouvert, fini, manche, axe: axeCourant,indices,cabochons:cabochons.length,
        cibles: [...restants].map((i) => ecran(cases[i])),
        faux: faux ? ecran(faux) : null,
      };
    };
    let dernier = null;
    addEventListener('pointerup', (e) => { dernier = [e.clientX, e.clientY]; }, true);
    const rayon = new THREE.Raycaster();
    const plan = new THREE.Plane(new THREE.Vector3(0, 0, 1), -ZC);
    const caseSous = (px, py) => {
      camera.updateMatrixWorld();
      rayon.setFromCamera(new THREE.Vector2((px / innerWidth) * 2 - 1, -(py / innerHeight) * 2 + 1), camera);
      const p = rayon.ray.intersectPlane(plan, new THREE.Vector3());
      if (!p) return null;
      const c = Math.floor((p.x + 3 * C) / C);
      const r = Math.floor((YC + 3 * C - p.y) / C);
      return r >= 0 && r < N && c >= 0 && c < N ? cases[r * N + c] : null;
    };
    api.touchable(cadre, () => {
      if (!ouvert || !dernier) return;
      const k = caseSous(dernier[0], dernier[1]);
      if (k) choisir(k);
    });

    /** La moitié modèle se plie sur l'axe et se pose sur l'autre moitié. */
    const plier = async (sens, coteM, modele) => {
      const pivot = new THREE.Group();
      pivot.position.set(0, YC, ZC + 0.03);
      scene.add(pivot);
      const m = new THREE.MeshLambertMaterial({ color: couleur, transparent: true, opacity: 0.7 });
      for (const [r, c] of modele) {
        const copieCase = new THREE.Mesh(geoCase, m);
        copieCase.position.set((c - 2.5) * C, (2.5 - r) * C, 0);
        pivot.add(copieCase);
      }
      const signe = coteM === 'a' ? 1 : -1;
      await api.tween(pivot.rotation, sens === 'v' ? { y: signe * Math.PI } : { x: signe * Math.PI }, 1.0, 'entreeSortie');
      api.etinceler(new THREE.Vector3(0, YC, 0.5));
      await api.attendre(0.35);
      scene.remove(pivot);
      m.dispose();
    };

    const finir = () => {
      fini = true;
      ouvert = false;
      exposer();
      hud.consigne('');api.boutons([]);
      const dont = parfaites > 0 ? `, dont ${parfaites} sans erreur` : '';
      const phrase = `Tu as complété les ${MANCHES} figures${dont} ! On compte les carreaux jusqu'à l'axe.`;
      hud.question(phrase);
      api.dire(`${phrase} Pliée sur son axe, une figure symétrique se superpose parfaitement.`);
      api.jouer(parfaites >= 3 ? 'Victory_Cheer' : 'Motivational_Cheer', { boucle: false, puis: 'Idle_11' });
      ami?.reagir(true);
      api.terminer(parfaites >= 6 ? 3 : parfaites >= 3 ? 2 : 1, phrase);
    };

    const BRAVOS = [
      "On plie sur l'axe : les deux moitiés se superposent !",
      'Bravo ! Les deux moitiés sont pareilles, comme dans un miroir.',
      "Plié sur l'axe, tout se superpose parfaitement !",
    ];

    const finManche = async () => {
      ouvert = false;
      exposer();
      if (erreurs === 0) hud.score(++parfaites);
      hud.temps((manche + 1) / MANCHES);
      hud.bandeau(erreurs === 0 ? 'Bravo !' : 'Bien joué !', '#2E8B57', 1000);
      const t = BRAVOS[manche % BRAVOS.length];
      hud.question(t);
      api.dire(t);
      api.jouer(erreurs === 0 ? 'Victory_Cheer' : 'Agree_Gesture', { boucle: false, puis: 'Idle_11' });
      ami?.reagir(true);
      await plier(axeCourant, coteModele, modeleCourant);
      await api.attendre(1.6);
      void nouvelle();
    };

    const nouvelle = async () => {
      manche++;
      if (manche >= MANCHES) return finir();
      const motif = MOTIFS[manche];
      erreurs = 0;indiceDonne=false;
      explication = false;
      restants = new Set();
      for (const k of cases) k.etat = 'vide';
      if (motif.axe !== axeCourant) {
        // le miroir se couche : l'axe devient horizontal
        axeCourant = motif.axe;
        coteModele = 'x';
        for (const k of cases) k.mat.color.set(FOND_MODELE);
        hud.consigne('Nouvel axe !');
        const t = "Maintenant, l'axe est couché : il est horizontal.";
        hud.question(t);
        api.dire(`${t} On reporte au-dessus et au-dessous de l'axe.`);
        api.jouer('Talk_with_Left_Hand_Raised', { boucle: false, puis: 'Idle_11' });
        await api.tween(axe.rotation, { z: Math.PI / 2 }, 1.1, 'entreeSortie');
        await api.attendre(2);
      }
      const base = lire(motif);
      const inverse = Math.random() < 0.5;
      coteModele = inverse ? 'b' : 'a';
      const coteCible = inverse ? 'a' : 'b';
      couleur = COULEURS[manche % COULEURS.length];
      const modele = inverse ? base.map((p) => miroir(motif.axe, p)) : base;
      const cibles = inverse ? base : base.map((p) => miroir(motif.axe, p));
      modeleCourant = modele;
      for (const k of cases) colorer(k);
      modele.forEach(([r, c], n) => { const k = cases[r * N + c]; k.etat = 'modele'; surgir(k, n * 0.08); });
      for (const [r, c] of cibles) restants.add(r * N + c);
      consigneManche = `Complète ${motif.nom} ${nomCote(motif.axe, coteCible)} de l'axe.`;
      hud.consigne(`Motif ${manche + 1} / ${MANCHES} · axe ${motif.axe === 'v' ? 'vertical' : 'horizontal'}`);
      hud.question(consigneManche);
      api.dire(consigneManche);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      const [b]=api.boutons([{html:'<span style="font-size:16px">Indice</span>',classe:'texte violet',action:()=>{if(!ouvert||indiceDonne||!restants.size)return;indiceDonne=true;indices++;indice();exposer();}}]);b.style.height='48px';
      api.apres(0.6, () => { ouvert = true; exposer(); });
    };

    const indice = () => {
      const t = cases[[...restants][0]];
      const [mr, mc] = miroir(axeCourant, [t.r, t.c]);
      clignoter(cases[mr * N + mc]);
      clignoter(t);
      hud.question('Les deux cases qui brillent sont jumelles.');
      api.dire("Regarde : les deux cases qui brillent sont à la même distance de l'axe.");
      explication = true;
    };

    function choisir(k) {
      if (!ouvert || fini) return;
      if (k.etat === 'fait') return;
      if (restants.has(k.i)) {
        restants.delete(k.i);
        k.etat = 'fait';
        surgir(k);
        if (explication) { explication = false; hud.question(consigneManche); }
        if (!restants.size) void finManche();
        else exposer();
        return;
      }
      if (cote(axeCourant, k.r, k.c) === coteModele) {
        // côté du modèle : on rappelle où colorier, sans compter d'erreur
        ouvert = false;
        exposer();
        const cible = coteModele === 'a' ? 'b' : 'a';
        const t = `Ici, c'est le modèle. Colorie ${nomCote(axeCourant, cible)} de l'axe.`;
        hud.question(t);
        api.dire(t);
        explication = true;
        api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' });
        api.apres(0.6, () => { ouvert = true; exposer(); });
        return;
      }
      // erreur : la case touchée n'a pas de jumelle coloriée en face
      erreurs++;
      ouvert = false;
      exposer();
      k.mat.color.set('#C0392B');
      api.tween(k.mesh.rotation, { z: 0.3 }, 0.1, 'sortie').then(() => api.tween(k.mesh.rotation, { z: 0 }, 0.5, 'elastique'));
      const [mr, mc] = miroir(axeCourant, [k.r, k.c]);
      api.apres(0.4, () => clignoter(cases[mr * N + mc]));
      const d = distance(axeCourant, k.r, k.c);
      const s = d > 1 ? 's' : '';
      hud.bandeau('Pas de jumelle en face', '#C0392B', 1600);
      hud.question(`En face, à ${d} carreau${s} de l'axe, la case est vide.`);
      api.dire(`Cette case est à ${d} carreau${s} de l'axe. De l'autre côté, à ${d} carreau${s} aussi, la case est vide : elle n'a pas de jumelle.`);
      explication = true;
      api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
      api.apres(1.6, () => {
        colorer(k);
        if (fini) return;
        if (erreurs >= 2 && restants.size) indice();
        ouvert = true;
        exposer();
      });
    }

    // ---------- présentation : un sapin se plie sur l'axe et se complète tout seul
    const intro = async () => {
      hud.consigne('Le miroir magique');
      hud.question(IDEE);
      hud.temps(0);
      hud.score(0);
      api.dire(`Le miroir magique ! ${IDEE} Pour compléter une figure, on compte les carreaux jusqu'à l'axe et on reporte la même distance de l'autre côté.`);
      api.jouer('Wave_One_Hand', { boucle: false, puis: 'Talk_with_Hands_Open' });
      axeCourant = 'v';
      coteModele = 'a';
      couleur = '#2E8B57';
      for (const k of cases) colorer(k);
      exposer();
      await api.attendre(1.4);
      const demo = lire(DEMO);
      demo.forEach(([r, c], n) => { const k = cases[r * N + c]; k.etat = 'modele'; surgir(k, n * 0.08); });
      await api.attendre(1.6);
      await plier('v', 'a', demo);
      for (const p of demo) { const [r, c] = miroir('v', p); const k = cases[r * N + c]; k.etat = 'fait'; colorer(k); }
      await api.attendre(3);
      api.jouer('Idle_11');
      void nouvelle();
    };
    void intro();

    let t = 0;
    return (dt) => {
      t += dt;
      // l'axe du miroir brille doucement
      trait.scale.set(1 + 0.3 * Math.sin(t * 4), 1, 1);
    };
  },
};
