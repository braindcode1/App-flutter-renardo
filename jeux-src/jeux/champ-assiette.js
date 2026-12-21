// jeux/champ-assiette.js
// Jeu — Du champ à l'assiette (géographie, leçon 312).
// Remettre dans l'ordre le voyage d'un aliment : d'abord le pain, puis d'autres aliments.
// Chaque bonne étape fait apparaître sa station, dessinée en code : champ, moulin, usine, camion, bateau, magasin.
// Renardeau marche d'une station à l'autre. À la fin du voyage, l'aliment arrive dans une assiette.
// Pas de chrono et pas de vies. Une erreur est toujours expliquée, puis le bon bouton est entouré.
const C = {
  orange: '#E8731A', vert: '#2E8B57', bleu: '#2864B7', violet: '#7754BC', rouge: '#C0392B',
  or: '#F2B33D', sapin: '#1F5B45', encre: '#23324A', creme: '#FFF8EC',
};

const PAIN = {
  id: 'pain', titre: 'Le pain', de: 'du pain', aliment: { anime: 'pain' },
  bilan: 'Le blé est devenu farine, puis pain. Le voilà dans ton assiette !',
  etapes: [
    { nom: 'Champ de blé', type: 'champ', o: { plante: 'ble' }, pourquoi: 'Le blé pousse dans un champ. On le récolte en été.' },
    { nom: 'Moulin', type: 'moulin', pourquoi: 'Au moulin, on écrase les grains de blé pour faire de la farine.' },
    { nom: 'Camion', type: 'camion', o: { couleur: C.bleu }, pourquoi: 'Un camion apporte les sacs de farine.' },
    { nom: 'Boulangerie', type: 'boutique', o: { couleur: C.orange }, pourquoi: 'À la boulangerie, on fait le pain avec la farine, puis on le vend.' },
  ],
};

const AUTRES = [
  {
    id: 'pates', titre: 'Les pâtes', de: 'des pâtes', aliment: { code: true },
    bilan: 'Le blé est devenu semoule, puis pâtes. Bon appétit !',
    etapes: [
      { nom: 'Champ de blé', type: 'champ', o: { plante: 'ble' }, pourquoi: 'Les pâtes commencent aussi dans un champ de blé.' },
      { nom: 'Moulin', type: 'moulin', pourquoi: 'Le moulin écrase le blé pour faire de la semoule.' },
      { nom: 'Usine', type: 'usine', o: { couleur: C.or }, pourquoi: "À l'usine, on mélange la semoule et l'eau pour fabriquer les pâtes." },
      { nom: 'Magasin', type: 'boutique', o: { couleur: C.vert }, pourquoi: 'Les paquets de pâtes sont vendus au magasin.' },
    ],
  },
  {
    id: 'yaourt', titre: 'Le yaourt', de: 'du yaourt', aliment: { code: true },
    bilan: "Le lait de la ferme est devenu yaourt à l'usine. Miam !",
    etapes: [
      { nom: 'Ferme', type: 'ferme', o: {}, pourquoi: "À la ferme, l'éleveuse ou l'éleveur trait les vaches : voilà le lait." },
      { nom: 'Camion', type: 'camion', o: { couleur: '#DDE6F0' }, pourquoi: 'Un camion-citerne emporte le lait frais.' },
      { nom: 'Usine', type: 'usine', o: { couleur: C.bleu }, pourquoi: "À l'usine, le lait devient yaourt." },
      { nom: 'Magasin', type: 'boutique', o: { couleur: C.vert }, pourquoi: 'Les yaourts arrivent au magasin, rangés au frais.' },
    ],
  },
  {
    id: 'fromage', titre: 'Le fromage', de: 'du fromage', aliment: { code: true },
    bilan: "Le lait est devenu fromage : c'est une transformation !",
    etapes: [
      { nom: 'Ferme', type: 'ferme', o: {}, pourquoi: 'Tout commence à la ferme, avec le lait des vaches, des chèvres ou des brebis.' },
      { nom: 'Camion', type: 'camion', o: { couleur: '#DDE6F0' }, pourquoi: "Un camion emporte le lait jusqu'à la fromagerie." },
      { nom: 'Fromagerie', type: 'usine', o: { couleur: C.or }, pourquoi: 'À la fromagerie, on transforme le lait en fromage.' },
      { nom: 'Magasin', type: 'boutique', o: { couleur: C.vert }, pourquoi: 'Le fromage est vendu au magasin.' },
    ],
  },
  {
    id: 'banane', titre: 'La banane', de: 'de la banane', aliment: { anime: 'banane' },
    bilan: "La banane vient de loin : elle a traversé la mer pour arriver jusqu'à toi !",
    etapes: [
      { nom: 'Bananeraie', type: 'arbres', o: { fruit: '#F2D33D', feuille: C.vert }, pourquoi: 'La banane pousse dans des régions chaudes, comme aux Antilles.' },
      { nom: 'Bateau', type: 'bateau', o: { couleur: C.bleu }, pourquoi: 'Un grand bateau transporte les bananes sur la mer.' },
      { nom: 'Camion', type: 'camion', o: { couleur: C.bleu }, pourquoi: 'Au port, des camions emportent les bananes.' },
      { nom: 'Magasin', type: 'boutique', o: { couleur: C.vert }, pourquoi: 'Les bananes arrivent enfin au magasin.' },
    ],
  },
  {
    id: 'oeufs', titre: 'Les œufs', de: 'des œufs', aliment: { code: true },
    bilan: "Les œufs viennent de l'élevage des poules. Les voilà !",
    etapes: [
      { nom: 'Poulailler', type: 'ferme', o: { couleur: '#E8B04A', toit: C.rouge, echelle: 0.8 }, pourquoi: 'Les poules pondent leurs œufs au poulailler.' },
      { nom: 'Emballage', type: 'usine', o: { couleur: C.violet }, pourquoi: 'On range les œufs dans des boîtes, sans les casser.' },
      { nom: 'Camion', type: 'camion', o: { couleur: C.orange }, pourquoi: "Un camion transporte les boîtes d'œufs." },
      { nom: 'Magasin', type: 'boutique', o: { couleur: C.vert }, pourquoi: 'On achète les œufs au magasin.' },
    ],
  },
  {
    id: 'poisson', titre: 'Le poisson', de: 'du poisson', aliment: { officiel: 'poisson' },
    bilan: "Le poisson vient de la pêche. Il est arrivé frais jusqu'à toi !",
    etapes: [
      { nom: 'Pêche en mer', type: 'bateau', o: { couleur: C.rouge }, pourquoi: 'Les pêcheuses et les pêcheurs attrapent le poisson en mer.' },
      { nom: 'Port', type: 'port', pourquoi: 'Le bateau rentre au port avec sa pêche.' },
      { nom: 'Camion', type: 'camion', o: { couleur: '#DDE6F0' }, pourquoi: 'Un camion frigorifique garde le poisson au froid.' },
      { nom: 'Poissonnerie', type: 'boutique', o: { couleur: C.bleu }, pourquoi: 'À la poissonnerie, on achète le poisson frais.' },
    ],
  },
  {
    id: 'fraise', titre: 'La fraise', de: 'de la fraise', aliment: { anime: 'fraise' },
    bilan: "Achetée au marché, près de chez toi, directement au producteur : c'est un circuit court !",
    etapes: [
      { nom: 'Fraisiers', type: 'champ', o: { plante: 'fraise' }, pourquoi: 'Au printemps, les fraises poussent dans les champs, près de chez nous.' },
      { nom: 'Cueillette', type: 'cueillette', o: { fruit: C.rouge }, pourquoi: 'On cueille les fraises quand elles sont bien rouges.' },
      { nom: 'Camionnette', type: 'camion', o: { couleur: C.violet, echelle: 0.8 }, pourquoi: 'Le producteur ou la productrice apporte les fraises, pas très loin.' },
      { nom: 'Marché', type: 'marche', o: { fruit: C.rouge }, pourquoi: 'Au marché, on achète les fraises directement au producteur.' },
    ],
  },
  {
    id: 'pomme', titre: 'La pomme', de: 'de la pomme', aliment: { officiel: 'pomme' },
    bilan: "En automne, la pomme est un fruit de saison qui pousse près de chez nous !",
    etapes: [
      { nom: 'Verger', type: 'arbres', o: { fruit: C.rouge }, pourquoi: 'Les pommes poussent sur les pommiers, dans un verger.' },
      { nom: 'Cueillette', type: 'cueillette', o: { fruit: C.rouge }, pourquoi: 'En automne, on cueille les pommes bien mûres.' },
      { nom: 'Camion', type: 'camion', o: { couleur: C.orange }, pourquoi: 'Un camion emporte les caisses de pommes.' },
      { nom: 'Magasin', type: 'boutique', o: { couleur: C.vert }, pourquoi: 'On trouve les pommes au magasin.' },
    ],
  },
  {
    id: 'chocolat', titre: 'Le chocolat', de: 'du chocolat', aliment: { anime: 'chocolat' },
    bilan: 'Le cacao vient de loin, puis il est transformé en chocolat. Délicieux !',
    etapes: [
      { nom: 'Plantation', type: 'arbres', o: { fruit: '#B5651D', feuille: C.sapin }, pourquoi: 'Le cacao pousse dans des pays chauds, sur des cacaoyers.' },
      { nom: 'Bateau', type: 'bateau', o: { couleur: C.bleu }, pourquoi: 'Les fèves de cacao voyagent en bateau.' },
      { nom: 'Chocolaterie', type: 'usine', o: { couleur: '#6B3E26' }, pourquoi: 'À la chocolaterie, les fèves deviennent du chocolat.' },
      { nom: 'Magasin', type: 'boutique', o: { couleur: C.vert }, pourquoi: 'Les tablettes de chocolat arrivent au magasin.' },
    ],
  },
];

const TOTAL = 6;
const IDEE = 'Nos aliments font un voyage : ils viennent des champs, des fermes ou de la mer. Ensuite, ils sont transformés et transportés jusqu\'à nous.';
// les quatre stations du voyage : deux au fond, deux devant, en zigzag
const SPOTS = [{ x: -1.7, z: -1.9 }, { x: 1.7, z: -1.9 }, { x: -1.7, z: 0.9 }, { x: 1.7, z: 0.9 }];
// les assiettes, une par voyage, sur la nappe du bas
const PLATS = [-2.0, -1.2, -0.4, 0.4, 1.2, 2.0];
const Z_PLAT = 3.3;
const COULEURS_B = ['', 'vert', 'bleu', 'violet'];

export default {
  id: 'champ-assiette',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 8, 10], [0, 1.2, 0]], couche: [[0, 7, 10.5], [0, 1, 0]] });

    let officiels = false;
    try { await api.chargerObjets(['pomme', 'poisson'], 0.42); officiels = true; } catch (e) { officiels = false; }

    // ---------- petites formes
    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
    const forme = (geo, c, x = 0, y = 0, z = 0) => {
      const m = new THREE.Mesh(geo, mat(c));
      m.position.set(x, y, z);
      m.castShadow = true;
      m.receiveShadow = true;
      return m;
    };
    const boite = (l, h, p, c, x, y, z) => forme(new THREE.BoxGeometry(l, h, p), c, x, y, z);
    const cyl = (rh, rb, h, c, x, y, z, seg = 16) => forme(new THREE.CylinderGeometry(rh, rb, h, seg), c, x, y, z);
    const boule = (r, c, x, y, z) => forme(new THREE.SphereGeometry(r, 14, 10), c, x, y, z);

    let anims = [];
    let temps = 0;

    // ---------- les stations, dessinées en code (bâtiments, véhicules, champs : aucun personnage)
    const BATIR = {
      champ(g, o) {
        g.add(boite(1.3, 0.1, 0.9, '#8B5A2B', 0, 0.05, 0));
        for (let r = 0; r < 3; r++) {
          for (let k = 0; k < 5; k++) {
            const x = -0.5 + k * 0.25, z = -0.3 + r * 0.3;
            if (o.plante === 'ble') g.add(forme(new THREE.ConeGeometry(0.07, 0.45, 6), '#E6B83A', x, 0.32, z));
            else {
              g.add(boule(0.1, '#3E9B4F', x, 0.16, z));
              g.add(boule(0.045, C.rouge, x + 0.05, 0.17, z + 0.08));
            }
          }
        }
      },
      arbres(g, o) {
        for (const [x, z] of [[-0.42, -0.2], [0.38, -0.25], [0, 0.25]]) {
          g.add(cyl(0.06, 0.08, 0.55, '#8A5A33', x, 0.275, z, 8));
          g.add(boule(0.3, o.feuille || '#3AA565', x, 0.8, z));
          for (const a of [-0.7, 0, 0.7]) g.add(boule(0.065, o.fruit, x + 0.27 * Math.sin(a), 0.72 + (a === 0 ? 0.12 : 0), z + 0.27 * Math.cos(a)));
        }
      },
      ferme(g, o) {
        const s = o.echelle || 1;
        g.add(boite(0.9 * s, 0.6 * s, 0.8 * s, o.couleur || C.rouge, 0, 0.3 * s, 0));
        const toit = forme(new THREE.CylinderGeometry(0.5 * s, 0.5 * s, 0.86 * s, 3), o.toit || '#7A3B2E', 0, 0.6 * s + 0.25 * s, 0);
        toit.rotation.set(-Math.PI / 2, 0, 0);
        g.add(toit);
        g.add(boite(0.26 * s, 0.36 * s, 0.02, C.creme, 0, 0.18 * s, 0.41 * s));
      },
      moulin(g) {
        g.add(cyl(0.24, 0.34, 1.0, '#F4EBDD', 0, 0.5, 0));
        g.add(forme(new THREE.ConeGeometry(0.38, 0.4, 16), '#8A5A33', 0, 1.2, 0));
        g.add(boite(0.18, 0.3, 0.02, '#8A5A33', 0, 0.15, 0.33));
        const pales = new THREE.Group();
        pales.position.set(0, 0.95, 0.36);
        for (let k = 0; k < 4; k++) {
          const piv = new THREE.Group();
          piv.rotation.set(0, 0, k * Math.PI / 2);
          piv.add(boite(0.11, 0.62, 0.02, '#C9B79C', 0, 0.34, 0));
          pales.add(piv);
        }
        pales.add(boule(0.06, C.encre, 0, 0, 0.02));
        g.add(pales);
        anims.push((dt) => { pales.rotation.z += dt * 1.6; });
      },
      usine(g, o) {
        g.add(boite(1.1, 0.6, 0.8, '#C3CAD4', 0, 0.3, 0));
        g.add(boite(1.12, 0.12, 0.82, o.couleur, 0, 0.5, 0));
        g.add(boite(0.22, 0.3, 0.02, C.encre, 0.25, 0.15, 0.41));
        g.add(boite(0.3, 0.16, 0.02, '#7FB8E6', -0.2, 0.26, 0.41));
        g.add(cyl(0.08, 0.1, 0.5, '#8C96A3', -0.3, 0.85, -0.25, 10));
        g.add(cyl(0.07, 0.09, 0.4, '#8C96A3', 0.05, 0.8, -0.25, 10));
        const fumee = boule(0.09, '#FFFFFF', -0.3, 1.15, -0.25);
        g.add(fumee);
        anims.push((dt) => {
          fumee.position.setY(fumee.position.y + dt * 0.25);
          if (fumee.position.y > 1.42) fumee.position.setY(1.15);
        });
      },
      boutique(g, o) {
        g.add(boite(1.0, 0.7, 0.7, C.creme, 0, 0.35, 0));
        g.add(boite(1.1, 0.08, 0.8, '#8A5A33', 0, 0.74, 0));
        g.add(boite(0.48, 0.28, 0.02, '#7FB8E6', -0.18, 0.36, 0.36));
        g.add(boite(0.2, 0.42, 0.02, o.couleur, 0.3, 0.21, 0.36));
        for (let k = 0; k < 5; k++) {
          const b = boite(0.22, 0.04, 0.3, k % 2 ? C.creme : o.couleur, -0.44 + k * 0.22, 0.62, 0.46);
          b.rotation.set(0.45, 0, 0);
          g.add(b);
        }
      },
      camion(g, o) {
        const s = o.echelle || 1;
        g.add(boite(0.75 * s, 0.5 * s, 0.48 * s, o.couleur, -0.15 * s, 0.42 * s, 0));
        g.add(boite(0.3 * s, 0.38 * s, 0.46 * s, C.encre, 0.4 * s, 0.36 * s, 0));
        g.add(boite(0.02, 0.16 * s, 0.38 * s, '#BFE3FF', 0.56 * s, 0.44 * s, 0));
        for (const [x, z] of [[-0.35, 0.25], [0.05, 0.25], [0.4, 0.25], [-0.35, -0.25], [0.05, -0.25], [0.4, -0.25]]) {
          const r = cyl(0.12 * s, 0.12 * s, 0.06, '#23324A', x * s, 0.12 * s, z * s, 14);
          r.rotation.set(Math.PI / 2, 0, 0);
          g.add(r);
        }
      },
      bateau(g, o) {
        g.add(cyl(0.72, 0.72, 0.04, '#5DADE2', 0, 0.02, 0, 28));
        const coque = new THREE.Group();
        coque.add(boite(0.9, 0.22, 0.4, o.couleur, 0, 0.17, 0));
        coque.add(boite(0.3, 0.22, 0.3, C.creme, -0.18, 0.39, 0));
        coque.add(cyl(0.025, 0.025, 0.8, '#8A5A33', 0.18, 0.68, 0, 6));
        const forme3 = new THREE.Shape();
        forme3.moveTo(0, 0);
        forme3.lineTo(0.34, 0);
        forme3.lineTo(0, 0.55);
        const voile = new THREE.Mesh(new THREE.ShapeGeometry(forme3), new THREE.MeshLambertMaterial({ color: C.creme, side: THREE.DoubleSide }));
        voile.position.set(0.2, 0.42, 0.01);
        coque.add(voile);
        g.add(coque);
        anims.push(() => {
          coque.position.setY(Math.sin(temps * 2) * 0.03);
          coque.rotation.set(0, 0, Math.sin(temps * 1.5) * 0.05);
        });
      },
      port(g) {
        g.add(boite(1.3, 0.04, 0.45, '#5DADE2', 0, 0.02, -0.25));
        g.add(boite(1.3, 0.2, 0.45, '#B9A88C', 0, 0.1, 0.2));
        g.add(boite(0.26, 0.26, 0.26, '#C98A4B', -0.35, 0.33, 0.2));
        g.add(boite(0.22, 0.22, 0.22, '#C98A4B', -0.05, 0.31, 0.25));
        g.add(cyl(0.06, 0.07, 0.18, C.encre, 0.45, 0.29, 0.05, 10));
      },
      cueillette(g, o) {
        for (const [x, z] of [[-0.4, -0.2], [0, -0.3], [0.4, -0.2]]) {
          g.add(boule(0.24, '#3E9B4F', x, 0.22, z));
          g.add(boule(0.06, o.fruit, x + 0.1, 0.3, z + 0.2));
        }
        const panier = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.2, 0.24, 16, 1, true), new THREE.MeshLambertMaterial({ color: '#B5793E', side: THREE.DoubleSide }));
        panier.position.set(0.15, 0.12, 0.2);
        panier.castShadow = true;
        g.add(panier);
        g.add(cyl(0.2, 0.2, 0.02, '#8A5A33', 0.15, 0.01, 0.2));
        for (const [x, z] of [[0.08, 0.15], [0.22, 0.24], [0.12, 0.3]]) g.add(boule(0.08, o.fruit, x, 0.2, z));
      },
      marche(g, o) {
        g.add(boite(1.1, 0.06, 0.5, '#C98A4B', 0, 0.45, 0.1));
        for (const [x, z] of [[-0.5, -0.1], [0.5, -0.1], [-0.5, 0.3], [0.5, 0.3]]) g.add(cyl(0.03, 0.03, 0.45, '#8A5A33', x, 0.225, z, 6));
        for (const x of [-0.52, 0.52]) g.add(cyl(0.03, 0.03, 1.0, '#8A5A33', x, 0.5, -0.12, 6));
        for (let k = 0; k < 5; k++) {
          const b = boite(0.23, 0.04, 0.5, k % 2 ? C.creme : C.vert, -0.46 + k * 0.23, 1.0, 0.05);
          b.rotation.set(0.3, 0, 0);
          g.add(b);
        }
        for (let k = 0; k < 6; k++) g.add(boule(0.07, o.fruit, -0.4 + k * 0.16, 0.54, 0.1 + (k % 2) * 0.12));
      },
    };

    // ---------- aliments dessinés en code (si le modèle officiel manque, ou pour ceux qui n'en ont pas)
    const alimentCode = (id) => {
      const g = new THREE.Group();
      if (id === 'pates') {
        for (let k = 0; k < 6; k++) {
          const t = forme(new THREE.TorusGeometry(0.06, 0.025, 8, 16), '#F2C94C', Math.cos(k) * 0.1, 0.05 + (k % 2) * 0.04, Math.sin(k) * 0.1);
          t.rotation.set(k * 0.7, k * 1.1, 0);
          g.add(t);
        }
      } else if (id === 'yaourt') {
        g.add(cyl(0.12, 0.1, 0.2, C.creme, 0, 0.1, 0));
        g.add(cyl(0.13, 0.13, 0.02, C.bleu, 0, 0.21, 0));
      } else if (id === 'fromage') {
        g.add(forme(new THREE.CylinderGeometry(0.2, 0.2, 0.14, 24, 1, false, 0, Math.PI * 1.65), '#F6D365', 0, 0.07, 0));
      } else if (id === 'oeufs') {
        for (const [x, z] of [[-0.11, 0], [0.11, 0], [0, 0.12]]) {
          const o = boule(0.08, '#F7EBD7', x, 0.1, z);
          o.scale.set(1, 1.3, 1);
          g.add(o);
        }
      } else if (id === 'pain') {
        const p = forme(new THREE.CapsuleGeometry(0.08, 0.3, 4, 10), '#C68642', 0, 0.09, 0);
        p.rotation.set(0, 0, Math.PI / 2);
        g.add(p);
      } else if (id === 'banane') {
        const b = forme(new THREE.TorusGeometry(0.16, 0.04, 8, 16, Math.PI * 0.8), '#F2D33D', 0, 0.05, 0);
        b.rotation.set(-Math.PI / 2, 0, 0);
        g.add(b);
      } else if (id === 'fraise') {
        const f = forme(new THREE.ConeGeometry(0.1, 0.18, 12), C.rouge, 0, 0.1, 0);
        f.rotation.set(Math.PI, 0, 0);
        g.add(f);
        g.add(forme(new THREE.ConeGeometry(0.08, 0.04, 6), C.vert, 0, 0.2, 0));
      } else if (id === 'chocolat') {
        g.add(boite(0.3, 0.05, 0.18, '#6B3E26', 0, 0.03, 0));
      } else if (id === 'pomme') {
        g.add(boule(0.12, C.rouge, 0, 0.12, 0));
      } else {
        const p = boule(0.1, '#7FA7C9', 0, 0.09, 0);
        p.scale.set(2, 0.8, 0.7);
        g.add(p);
      }
      return g;
    };

    // ---------- panneaux de texte (canvas)
    const plaque = (texte, fond, couleur) => {
      const L = 1.5, H = 0.42;
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = Math.round(512 * H / L);
      const g = c.getContext('2d');
      g.fillStyle = fond;
      if (g.roundRect) { g.beginPath(); g.roundRect(4, 4, c.width - 8, c.height - 8, 30); g.fill(); } else g.fillRect(0, 0, c.width, c.height);
      const police = (n) => `800 ${n}px Nunito, "Trebuchet MS", system-ui, sans-serif`;
      let t = Math.round(c.height * 0.6);
      g.font = police(t);
      while (t > 16 && g.measureText(texte).width > c.width * 0.88) { t -= 2; g.font = police(t); }
      g.fillStyle = couleur;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(texte, c.width / 2, c.height / 2 + t * 0.04);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return new THREE.Mesh(new THREE.PlaneGeometry(L, H), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
    };

    // ---------- décor fixe : emplacements des stations, nappe et assiettes
    for (const s of SPOTS) {
      const d = cyl(0.85, 0.85, 0.03, '#E8DDC4', s.x, 0.015, s.z, 32);
      d.castShadow = false;
      scene.add(d);
    }
    scene.add(boite(5.0, 0.03, 1.1, C.orange, 0, 0.015, Z_PLAT));
    scene.add(boite(4.85, 0.04, 0.98, C.creme, 0, 0.02, Z_PLAT));
    for (const x of PLATS) {
      scene.add(cyl(0.3, 0.27, 0.03, '#FFFFFF', x, 0.055, Z_PLAT, 28));
      scene.add(cyl(0.21, 0.21, 0.032, '#EFEAE0', x, 0.058, Z_PLAT, 28));
    }

    // ---------- Renardeau marche d'une station à l'autre
    renard.groupe.position.set(0, 0, 2.3);
    renard.groupe.scale.setScalar(0.8);
    api.jouer('Wave_One_Hand');
    const cible = new THREE.Vector3(0, 0, 2.3);
    let enMarche = false, apresMarche = null;
    const aller = (x, z, puis = null) => {
      cible.set(x, 0, z);
      const g = renard.groupe;
      if (Math.hypot(x - g.position.x, z - g.position.z) < 0.03 && !enMarche) { if (puis) puis(); return; }
      apresMarche = puis;
    };

    // ---------- état de la partie
    const tirage = [PAIN, ...api.melanger(AUTRES).slice(0, TOTAL - 1)];
    let m = -1, etape = 0, erreurs = 0, juste = 0, ouvert = false, fini = false;
    let chaine = null, tour = null, els = [], ordre = [], plaques = [];
    const faits = [false, false, false, false];

    const exposer = () => {
      window.__champAssiette = {
        ouvert, fini, manche: m, etape,
        bon: ouvert ? ordre.indexOf(etape) : -1,
        faits: [...faits],
        points: els.map((el) => { const r = el.getBoundingClientRect(); return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)]; }),
      };
    };

    const progres = () => {
      const noms = chaine.etapes.slice(0, etape).map((e) => e.nom);
      return `${chaine.titre}\u00a0: ${noms.join(' → ')}${etape ? ' → ' : ''}?`;
    };

    const segment = (a, b) => {
      const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz);
      const s = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.02, d), new THREE.MeshLambertMaterial({ color: '#E3C48D' }));
      s.position.set((a.x + b.x) / 2, 0.04, (a.z + b.z) / 2);
      s.rotation.set(0, Math.atan2(dx, dz), 0);
      s.receiveShadow = true;
      tour.add(s);
    };

    const placerPlaque = (i, p) => {
      const s = SPOTS[i];
      p.position.set(s.x, 0.3, s.z + 0.78);
      p.rotation.set(-0.55, 0, 0);
      if (plaques[i]) tour.remove(plaques[i]);
      plaques[i] = p;
      tour.add(p);
    };

    const batir = (i, e) => {
      const s = SPOTS[i];
      const g = new THREE.Group();
      BATIR[e.type](g, e.o || {});
      g.position.set(s.x, 0, s.z);
      g.scale.setScalar(0.01);
      tour.add(g);
      api.tween(g.scale, { x: 1, y: 1, z: 1 }, 0.5, 'rebond');
      placerPlaque(i, plaque(e.nom, C.encre, C.creme));
      api.etinceler(new THREE.Vector3(s.x, 0.8, s.z));
      if (i > 0) segment(SPOTS[i - 1], s);
    };

    const poserAliment = (c, k) => {
      const x = PLATS[k], y = 0.07;
      const code = () => {
        const o = alimentCode(c.id);
        o.position.set(x, y, Z_PLAT);
        o.scale.setScalar(0.01);
        scene.add(o);
        api.tween(o.scale, { x: 1, y: 1, z: 1 }, 0.5, 'rebond');
      };
      const a = c.aliment;
      if (a.officiel && officiels) {
        const o = api.copie(a.officiel);
        o.position.set(x, y, Z_PLAT);
        o.scale.setScalar(0.01);
        scene.add(o);
        api.tween(o.scale, { x: 1, y: 1, z: 1 }, 0.5, 'rebond');
      } else if (a.anime) {
        api.objet(a.anime, { taille: 0.42, position: [x, y, Z_PLAT], tourne: 0 })
          .then((ami) => { if (ami) ami.reagir(true); else code(); })
          .catch(code);
      } else code();
    };

    const voyage = async (c, k) => {
      const bille = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), new THREE.MeshBasicMaterial({ color: C.or }));
      bille.position.set(SPOTS[0].x, 1.0, SPOTS[0].z);
      tour.add(bille);
      for (let i = 1; i < 4; i++) await api.tween(bille.position, { x: SPOTS[i].x, z: SPOTS[i].z }, 0.35, 'entreeSortie');
      await api.tween(bille.position, { x: PLATS[k], y: 0.5, z: Z_PLAT }, 0.4, 'entreeSortie');
      bille.visible = false;
      api.etinceler(new THREE.Vector3(PLATS[k], 0.4, Z_PLAT));
      poserAliment(c, k);
    };

    const finir = () => {
      fini = true;
      ouvert = false;
      api.boutons([]);
      els = [];
      hud.question(null);
      hud.consigne('');
      exposer();
      const s = juste > 1 ? 's' : '';
      const phrase = `${juste} voyage${s} sans erreur sur ${TOTAL}. Nos aliments viennent des champs, des fermes ou de la mer, puis voyagent jusqu'à ton assiette !`;
      api.dire(phrase);
      api.jouer(juste >= 3 ? 'Victory_Cheer' : 'Motivational_Cheer');
      api.terminer(juste >= 5 ? 3 : juste >= 3 ? 2 : 1, phrase);
    };

    const finirManche = async () => {
      const c = chaine, k = m;
      if (erreurs === 0) hud.score(++juste);
      hud.temps((m + 1) / TOTAL);
      hud.consigne(`Voyage ${m + 1} / ${TOTAL} : arrivé !`);
      hud.question(c.bilan);
      hud.bandeau(erreurs === 0 ? 'Bravo !' : 'Bien joué !', '#2E8B57', 1000);
      segment(SPOTS[3], { x: PLATS[k], z: Z_PLAT - 0.5 });
      aller(PLATS[k], 2.45, () => api.jouer('Victory_Cheer', { boucle: false, puis: 'Idle_11' }));
      exposer();
      await voyage(c, k);
      api.apres(4.5, nouvelle);
    };

    const toucher = (i) => {
      if (!ouvert || fini || faits[i]) return;
      const e = ordre[i];
      if (e === etape) {
        faits[i] = true;
        ouvert = false;
        els[i].style.opacity = '0.35';
        els[i].style.outline = 'none';
        const pas = chaine.etapes[etape];
        batir(etape, pas);
        const s = SPOTS[etape];
        aller(s.x > 0 ? 0.6 : -0.6, s.z + 0.35);
        etape++;
        if (etape === 4) {
          api.dire(`${pas.pourquoi} ${chaine.bilan}`);
          finirManche();
          return;
        }
        api.dire(pas.pourquoi);
        hud.question(progres());
        api.apres(0.35, () => { if (!fini) { ouvert = true; exposer(); } });
        exposer();
      } else {
        erreurs++;
        ouvert = false;
        exposer();
        const a = chaine.etapes[etape], t = chaine.etapes[e];
        const texte = `«\u00a0${t.nom}\u00a0» vient plus tard. ${etape ? "L'étape suivante, c'est" : 'Le voyage commence par'}\u00a0: ${a.nom}. ${a.pourquoi}`;
        hud.bandeau('Pas encore !', C.rouge, 1200);
        hud.question(texte);
        api.dire(`Pas encore ! ${texte}`);
        if (!enMarche) api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        const b = els[ordre.indexOf(etape)];
        if (b) { b.style.outline = `5px solid ${C.or}`; b.style.outlineOffset = '-6px'; }
        api.apres(3, () => { if (!fini) { hud.question(progres()); ouvert = true; exposer(); } });
      }
    };

    const nouvelle = () => {
      m++;
      if (m >= TOTAL) return finir();
      chaine = tirage[m];
      etape = 0;
      erreurs = 0;
      faits.fill(false);
      if (tour) scene.remove(tour);
      tour = new THREE.Group();
      scene.add(tour);
      anims = [];
      plaques = [];
      SPOTS.forEach((s, i) => placerPlaque(i, plaque(`Étape ${i + 1}`, '#E9DCC0', '#8A7A60')));
      do { ordre = api.melanger([0, 1, 2, 3]); } while (ordre.every((e, i) => e === i));
      els = api.boutons(ordre.map((e, i) => ({ html: chaine.etapes[e].nom, classe: `${COULEURS_B[i]} texte`, action: () => toucher(i) })));
      hud.consigne(`Voyage ${m + 1} / ${TOTAL} : touche les étapes dans l'ordre`);
      hud.question(progres());
      api.dire(`Le voyage ${chaine.de} ! Par quoi commence-t-il ?`);
      aller(0, 2.3, () => api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' }));
      api.apres(1.2, () => { if (!fini) { ouvert = true; exposer(); } });
      exposer();
    };

    api.touchable(renard.groupe, () => {
      if (ouvert && chaine) api.dire(`Le voyage ${chaine.de}. Quelle est l'étape ${etape + 1} ?`);
    });

    api.boutons([]);
    hud.consigne("Remets le voyage dans l'ordre.");
    hud.question(IDEE);
    hud.temps(0);
    hud.score(0);
    api.dire(`Du champ à l'assiette ! ${IDEE}`);
    exposer();
    api.apres(5.5, nouvelle);

    const v = new THREE.Vector3();
    return (dt) => {
      temps += dt;
      for (const f of anims) f(dt);
      const g = renard.groupe;
      v.set(cible.x - g.position.x, 0, cible.z - g.position.z);
      const d = v.length();
      if (d > 0.03) {
        if (!enMarche) { enMarche = true; api.jouer('Walking'); }
        g.position.addScaledVector(v.normalize(), Math.min(d, 2.6 * dt));
        g.rotation.set(0, Math.atan2(v.x, v.z), 0);
      } else if (enMarche) {
        enMarche = false;
        g.rotation.set(0, 0, 0);
        const p = apresMarche;
        apresMarche = null;
        if (p) p(); else api.jouer('Idle_11');
      }
    };
  },
};
