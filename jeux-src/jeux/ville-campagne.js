// jeux/ville-campagne.js
// Jeu — Ville, village ou campagne ? (géographie, après la leçon 303).
// Trois paysages sont posés au fond : la ville, le village et la campagne. Un élément arrive sur le socle
// (immeubles, magasins, bus, tramway, place avec fontaine, mairie, maisons, champ de blé, ferme, forêt, tracteur).
// L'enfant le range dans le bon paysage (gros bouton ou toucher du paysage). L'élément va s'y poser : les trois
// paysages se construisent peu à peu. Une erreur est toujours expliquée. Pas de chrono, pas de vies.
// Tout le décor est dessiné en code avec des formes simples ; la vache est l'animal officiel (compagnon).

const TYPES = [
  { id: 'ville', bouton: '🏙️ Ville', classe: 'bleu texte', couleur: '#2864B7', titre: 'VILLE', dans: 'en ville', le: 'la ville', x: -2.2, sol: '#AEB6C2' },
  { id: 'village', bouton: '🏡 Village', classe: 'texte', couleur: '#E8731A', titre: 'VILLAGE', dans: 'au village', le: 'le village', x: 0, sol: '#E9D8B4' },
  { id: 'campagne', bouton: '🌾 Campagne', classe: 'vert texte', couleur: '#2E8B57', titre: 'CAMPAGNE', dans: 'à la campagne', le: 'la campagne', x: 2.2, sol: '#7CC46A' },
];
const IDEE = "On peut habiter en ville, dans un village ou à la campagne. Range chaque élément dans le bon paysage !";
const PRES = 0.85; // taille de l'élément sur le socle
const RANGE = 0.5; // taille de l'élément rangé dans son paysage
const SLOTS = [[0, -0.55], [-0.52, 0.42], [0.52, 0.42]];

export default {
  id: 'ville-campagne',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 6.5, 11], [0, 1, -1]], couche: [[0, 5, 11.5], [0, 1.2, -0.5]] });

    // ---------- petites formes
    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
    const ombrer = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
    const boite = (g, l, h, p, c, x = 0, y = 0, z = 0) => {
      const m = ombrer(new THREE.Mesh(new THREE.BoxGeometry(l, h, p), mat(c)));
      m.position.set(x, y + h / 2, z);
      g.add(m);
      return m;
    };
    const cyl = (g, rh, rb, h, c, x = 0, y = 0, z = 0, seg = 24) => {
      const m = ombrer(new THREE.Mesh(new THREE.CylinderGeometry(rh, rb, h, seg), mat(c)));
      m.position.set(x, y + h / 2, z);
      g.add(m);
      return m;
    };
    const cone = (g, r, h, c, x = 0, y = 0, z = 0, seg = 16) => {
      const m = ombrer(new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), mat(c)));
      m.position.set(x, y + h / 2, z);
      g.add(m);
      return m;
    };
    const boule = (g, r, c, x = 0, y = 0, z = 0) => {
      const m = ombrer(new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), mat(c)));
      m.position.set(x, y, z);
      g.add(m);
      return m;
    };
    const roue = (g, r, l, x, y, z) => {
      const m = ombrer(new THREE.Mesh(new THREE.CylinderGeometry(r, r, l, 18), mat('#23324A')));
      m.rotation.set(Math.PI / 2, 0, 0);
      m.position.set(x, y, z);
      g.add(m);
      return m;
    };
    /** Toit à quatre pans (l × p au sol, h de haut), posé à la hauteur y. */
    const toit = (g, l, p, h, c, x, y, z) => {
      const porte = new THREE.Group();
      const m = ombrer(new THREE.Mesh(new THREE.ConeGeometry(Math.SQRT1_2, h, 4), mat(c)));
      m.rotation.set(0, Math.PI / 4, 0);
      porte.add(m);
      porte.scale.set(l, 1, p);
      porte.position.set(x, y + h / 2, z);
      g.add(porte);
      return porte;
    };
    /** Plaque de texte (canvas) l × h mètres. */
    const ecriteau = (t, l, h, fond, encre) => {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = Math.max(32, Math.round((512 * h) / l));
      const g = c.getContext('2d');
      g.fillStyle = fond;
      g.fillRect(0, 0, c.width, c.height);
      let px = Math.round(c.height * 0.72);
      g.font = `900 ${px}px sans-serif`;
      while (g.measureText(t).width > c.width * 0.9 && px > 10) { px -= 4; g.font = `900 ${px}px sans-serif`; }
      g.fillStyle = encre;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(t, c.width / 2, c.height / 2 + px * 0.05);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return new THREE.Mesh(new THREE.PlaneGeometry(l, h), new THREE.MeshBasicMaterial({ map: tex }));
    };
    const arbre = (g, x, z, s, c = '#2E8B57') => {
      cyl(g, 0.05 * s, 0.06 * s, 0.22 * s, '#8a5a33', x, 0.04, z, 8);
      cone(g, 0.26 * s, 0.5 * s, c, x, 0.2 * s, z, 10);
      cone(g, 0.19 * s, 0.38 * s, '#3AA565', x, 0.48 * s, z, 10);
    };

    // ---------- les éléments de paysage (tous dessinés en code, posés sur y = 0)
    const ELEMENTS = [
      {
        id: 'immeubles', nom: 'de grands immeubles', type: 'ville',
        explication: "En ville, il y a beaucoup d'habitants : ils vivent souvent dans de grands immeubles.",
        faire() {
          const g = new THREE.Group();
          const tour = (x, w, h, col) => {
            boite(g, w, h, 0.6, col, x, 0, 0);
            boite(g, w + 0.06, 0.06, 0.66, '#23324A', x, h, 0);
            for (let y = 0.42; y + 0.18 < h - 0.04; y += 0.28) {
              boite(g, 0.16, 0.16, 0.02, '#FFF8EC', x - w / 4, y, 0.31);
              boite(g, 0.16, 0.16, 0.02, '#FFF8EC', x + w / 4, y, 0.31);
            }
            boite(g, 0.2, 0.28, 0.02, '#23324A', x, 0, 0.31);
          };
          tour(-0.3, 0.62, 1.6, '#8FA3BF');
          tour(0.38, 0.55, 1.15, '#B9A88F');
          return g;
        },
      },
      {
        id: 'magasins', nom: 'une rue pleine de magasins', type: 'ville',
        explication: 'En ville, il y a beaucoup de magasins, côte à côte, dans des rues animées.',
        faire() {
          const g = new THREE.Group();
          boite(g, 1.4, 0.8, 0.6, '#FFF8EC');
          boite(g, 1.46, 0.08, 0.66, '#C0392B', 0, 0.8, 0);
          ['#E8731A', '#2864B7', '#2E8B57'].forEach((c, i) => {
            const x = -0.45 + i * 0.45;
            boite(g, 0.36, 0.36, 0.02, '#BFE6FF', x, 0.06, 0.31);
            const store = boite(g, 0.42, 0.05, 0.24, c, x, 0.48, 0.4);
            store.rotation.set(0.35, 0, 0);
            boite(g, 0.4, 0.12, 0.02, c, x, 0.62, 0.31);
          });
          return g;
        },
      },
      {
        id: 'bus', nom: 'un bus', type: 'ville',
        explication: 'Le bus, le tramway et le métro transportent les habitants de la ville.',
        faire() {
          const g = new THREE.Group();
          boite(g, 1.4, 0.5, 0.5, '#E8731A', 0, 0.14, 0);
          boite(g, 1.2, 0.18, 0.52, '#23324A', 0.05, 0.4, 0);
          boite(g, 1.36, 0.05, 0.46, '#FFF8EC', 0, 0.64, 0);
          boite(g, 0.02, 0.22, 0.42, '#23324A', 0.71, 0.36, 0);
          boite(g, 0.18, 0.3, 0.02, '#FFF8EC', 0.4, 0.16, 0.26);
          for (const x of [-0.45, 0.45]) for (const z of [-0.24, 0.24]) roue(g, 0.13, 0.08, x, 0.13, z);
          return g;
        },
      },
      {
        id: 'tramway', nom: 'un tramway', type: 'ville',
        explication: 'Le tramway roule sur des rails dans les rues de la ville. Il transporte beaucoup de monde.',
        faire() {
          const g = new THREE.Group();
          boite(g, 1.7, 0.03, 0.04, '#9AA3AF', 0, 0, 0.16);
          boite(g, 1.7, 0.03, 0.04, '#9AA3AF', 0, 0, -0.16);
          for (const x of [-0.4, 0.4]) boite(g, 0.78, 0.46, 0.42, '#2864B7', x, 0.1, 0);
          boite(g, 1.5, 0.17, 0.44, '#BFE6FF', 0, 0.34, 0);
          boite(g, 0.06, 0.44, 0.44, '#23324A', 0, 0.1, 0);
          for (const x of [-0.6, -0.2, 0.2, 0.6]) boite(g, 0.14, 0.08, 0.38, '#23324A', x, 0.02, 0);
          const bras = boite(g, 0.03, 0.3, 0.03, '#23324A', 0.1, 0.56, 0);
          bras.rotation.set(0, 0, 0.5);
          boite(g, 1.8, 0.015, 0.015, '#23324A', 0, 0.84, 0);
          return g;
        },
      },
      {
        id: 'place', nom: 'une petite place avec sa fontaine', type: 'village',
        explication: 'Un village a souvent une petite place, avec quelques maisons tout autour.',
        faire() {
          const g = new THREE.Group();
          cyl(g, 0.68, 0.68, 0.05, '#E9D8B4', 0, 0, 0, 32);
          cyl(g, 0.3, 0.32, 0.18, '#D9CDB8', 0, 0.05, 0);
          cyl(g, 0.26, 0.26, 0.02, '#5DADE2', 0, 0.22, 0);
          cyl(g, 0.05, 0.06, 0.35, '#D9CDB8', 0, 0.2, 0, 10);
          cyl(g, 0.15, 0.06, 0.07, '#D9CDB8', 0, 0.52, 0);
          boule(g, 0.05, '#9FD3F2', 0, 0.63, 0);
          boite(g, 0.4, 0.05, 0.14, '#8a5a33', -0.42, 0.16, 0.38);
          boite(g, 0.04, 0.16, 0.12, '#5B3A29', -0.58, 0, 0.38);
          boite(g, 0.04, 0.16, 0.12, '#5B3A29', -0.26, 0, 0.38);
          cyl(g, 0.05, 0.06, 0.4, '#8a5a33', 0.45, 0.05, -0.35, 8);
          boule(g, 0.22, '#3AA565', 0.45, 0.6, -0.35);
          cyl(g, 0.02, 0.02, 0.7, '#23324A', -0.45, 0.05, -0.35, 8);
          boule(g, 0.06, '#F2B33D', -0.45, 0.77, -0.35);
          return g;
        },
      },
      {
        id: 'mairie', nom: 'une petite mairie', type: 'village',
        explication: 'Un village est plus petit que la ville. Il a souvent une mairie, une école et une place.',
        faire() {
          const g = new THREE.Group();
          boite(g, 1.1, 0.7, 0.6, '#FFF8EC');
          toit(g, 1.2, 0.7, 0.35, '#2864B7', 0, 0.7, 0);
          boite(g, 0.22, 0.36, 0.02, '#2864B7', 0, 0.05, 0.31);
          boite(g, 0.5, 0.05, 0.16, '#D9CDB8', 0, 0, 0.38);
          for (const x of [-0.36, 0.36]) for (const y of [0.18, 0.44]) boite(g, 0.16, 0.16, 0.02, '#BFE6FF', x, y, 0.31);
          const ecrit = ecriteau('MAIRIE', 0.5, 0.12, '#FFF8EC', '#23324A');
          ecrit.position.set(0, 0.54, 0.305);
          g.add(ecrit);
          return g;
        },
      },
      {
        id: 'maisons', nom: 'quelques maisons le long d\u2019une petite rue', type: 'village',
        explication: 'Quelques rues et des maisons : c\u2019est un village, bien plus petit qu\u2019une ville.',
        faire() {
          const g = new THREE.Group();
          boite(g, 1.4, 0.02, 0.3, '#E9D8B4', 0, 0, 0.38);
          [[-0.48, -0.05, '#FFF1D6'], [0, -0.15, '#F7D9A8'], [0.48, -0.05, '#FFF8EC']].forEach(([x, z, c]) => {
            boite(g, 0.38, 0.36, 0.36, c, x, 0, z);
            toit(g, 0.44, 0.42, 0.26, '#C0392B', x, 0.36, z);
            boite(g, 0.1, 0.18, 0.02, '#8a5a33', x - 0.06, 0, z + 0.19);
            boite(g, 0.09, 0.09, 0.02, '#BFE6FF', x + 0.1, 0.17, z + 0.19);
          });
          return g;
        },
      },
      {
        id: 'champ', nom: 'un champ de blé', type: 'campagne',
        explication: 'À la campagne, les agriculteurs cultivent du blé dans les champs.',
        faire() {
          const g = new THREE.Group();
          boite(g, 1.3, 0.04, 1.0, '#B98B4A');
          for (let r = 0; r < 5; r++) {
            const z = -0.4 + r * 0.2;
            boite(g, 1.2, 0.16, 0.1, '#F2B33D', 0, 0.04, z);
            for (let i = 0; i < 6; i++) cone(g, 0.03, 0.12, '#E3A22A', -0.5 + i * 0.2, 0.2, z, 6);
          }
          return g;
        },
      },
      {
        id: 'ferme', nom: 'une ferme', type: 'campagne',
        explication: 'La ferme est à la campagne : on y élève des vaches et on y range les récoltes.',
        faire() {
          const g = new THREE.Group();
          boite(g, 0.75, 0.55, 0.6, '#C0392B', -0.15, 0, 0);
          toit(g, 0.85, 0.7, 0.32, '#5B3A29', -0.15, 0.55, 0);
          boite(g, 0.3, 0.36, 0.02, '#FFF8EC', -0.15, 0, 0.31);
          boite(g, 0.22, 0.3, 0.02, '#8a5a33', -0.15, 0.02, 0.32);
          cyl(g, 0.17, 0.17, 0.85, '#D9CDB8', 0.5, 0, 0);
          boule(g, 0.17, '#9AA3AF', 0.5, 0.85, 0);
          const foin = ombrer(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.2, 16), mat('#F2B33D')));
          foin.rotation.set(Math.PI / 2, 0, 0);
          foin.position.set(0.4, 0.12, 0.42);
          g.add(foin);
          return g;
        },
      },
      {
        id: 'foret', nom: 'une forêt', type: 'campagne',
        explication: 'Autour du village, la campagne a des champs, des prés et des forêts.',
        faire() {
          const g = new THREE.Group();
          boite(g, 1.3, 0.04, 1.0, '#5FA84E');
          [[-0.45, -0.25, 1.5], [0.05, -0.3, 1.8], [0.5, -0.2, 1.4], [-0.25, 0.25, 1.2], [0.3, 0.25, 1.3]]
            .forEach(([x, z, s], i) => arbre(g, x, z, s, i % 2 ? '#1F5B45' : '#2E8B57'));
          return g;
        },
      },
      {
        id: 'tracteur', nom: 'un tracteur', type: 'campagne',
        explication: "L'agriculteur conduit son tracteur dans les champs, à la campagne.",
        faire() {
          const g = new THREE.Group();
          boite(g, 0.55, 0.3, 0.4, '#2E8B57', 0.12, 0.22, 0);
          boite(g, 0.36, 0.4, 0.38, '#2E8B57', -0.15, 0.48, 0);
          boite(g, 0.3, 0.24, 0.4, '#BFE6FF', -0.15, 0.58, 0);
          boite(g, 0.42, 0.05, 0.44, '#23324A', -0.15, 0.88, 0);
          cyl(g, 0.025, 0.025, 0.28, '#23324A', 0.3, 0.52, 0, 8);
          for (const z of [-0.25, 0.25]) {
            roue(g, 0.27, 0.12, -0.18, 0.27, z);
            roue(g, 0.15, 0.08, 0.32, 0.15, z);
            roue(g, 0.08, 0.13, -0.18, 0.27, z).material = mat('#F2B33D');
          }
          return g;
        },
      },
    ];

    // ---------- les trois paysages, au fond
    const zones = TYPES.map((ty) => {
      const z = new THREE.Group();
      z.position.set(ty.x, 0, -1);
      boite(z, 2.1, 0.08, 2.2, ty.sol);
      if (ty.id === 'ville') {
        for (let i = 0; i < 5; i++) boite(z, 0.12, 0.01, 0.3, '#FFFFFF', -0.5 + i * 0.25, 0.08, 0.92);
        cyl(z, 0.02, 0.02, 0.8, '#23324A', 0.95, 0.08, -0.05, 8);
        boule(z, 0.06, '#F2B33D', 0.95, 0.9, -0.05);
      } else if (ty.id === 'village') {
        boite(z, 0.3, 0.01, 2.1, '#D8C59A', 0, 0.08, 0);
      } else {
        for (let x = -0.95; x <= 0.96; x += 0.38) boite(z, 0.05, 0.24, 0.05, '#8a5a33', x, 0.08, 1.02);
        boite(z, 1.95, 0.04, 0.03, '#8a5a33', 0, 0.22, 1.02);
      }
      // panneau du paysage
      for (const x of [-0.75, 0.75]) cyl(z, 0.04, 0.04, 2.1, '#8a5a33', x, 0, -1.08, 8);
      boite(z, 1.82, 0.52, 0.05, ty.couleur, 0, 2.0, -1.1);
      const ecrit = ecriteau(ty.titre, 1.66, 0.4, '#FFF8EC', ty.couleur);
      ecrit.position.set(0, 2.26, -1.07);
      z.add(ecrit);
      scene.add(z);
      return z;
    });
    zones.forEach((z, i) => api.touchable(z, () => choisir(i)));

    // Trois chemins relient les paysages à l'aire d'observation.
    const chemins=[];for(const ty of TYPES){const a=new THREE.Mesh(new THREE.BoxGeometry(.50,.018,2.1),mat(ty.id==='ville'?'#9ba6ac':ty.id==='village'?'#d9c39b':'#b8a374'));a.position.set(ty.x,.018,1.1);scene.add(a);chemins.push(a);}
    // socle où arrivent les éléments
    const socle = new THREE.Group();
    cyl(socle, 0.75, 0.8, 0.38, '#D9CDB8', 0, 0, 0, 32);
    cyl(socle, 0.8, 0.8, 0.06, '#23324A', 0, 0.38, 0, 32);
    socle.position.set(0.95, 0, 3.1);
    scene.add(socle);

    // Renardeau, à gauche du socle, et une vache compagnon près de la campagne
    renard.groupe.position.set(-1.45, 0, 4.2);
    renard.groupe.scale.setScalar(0.85);
    renard.groupe.rotation.set(0, 0.35, 0);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    const vache = await api.animal('vache', { taille: 0.6, position: [2.55, 0, 0.9], tourne: -0.4, toucher: true });

    // ---------- déroulé
    const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
    const parType = (t) => api.melanger(ELEMENTS.filter((e) => e.type === t));
    const tirage = api.melanger([...parType('ville').slice(0, 3), ...parType('village').slice(0, 3), ...parType('campagne').slice(0, 3)]);
    const TOTAL = tirage.length;
    const places = { ville: 0, village: 0, campagne: 0 };
    let manche = -1, juste = 0, ouvert = false, courant = null, presente = false, t = 0,reprise=false,reprises=0;

    const ecran = (v) => { const p = v.clone().project(camera); return [Math.round(((p.x + 1) / 2) * innerWidth), Math.round(((1 - p.y) / 2) * innerHeight)]; };
    const indexType = (type) => TYPES.findIndex((ty) => ty.id === type);
    const exposer = () => {
      window['__ville-campagne'] = {
        ouvert, manche, total: TOTAL,reprise,reprises,chemins:chemins.length,
        bon: ouvert && tirage[manche] ? indexType(tirage[manche].type) : -1,
        points: zones.map((z) => ecran(new THREE.Vector3(z.position.x, 0.5, z.position.z))),
      };
    };

    const question = () => `${cap(tirage[manche].nom)} : en ville, au village ou à la campagne ?`;

    api.boutons(TYPES.map((ty, i) => ({ html: `<span style="display:block;font-size:clamp(14px,4.6vw,22px);line-height:1.05;overflow-wrap:anywhere">${ty.bouton}</span>`, classe: ty.classe, action: () => choisir(i), touche: String(i + 1) })));
    api.touchable(renard.groupe, () => { if (ouvert) { api.dire(question()); api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' }); } });

    /** L'élément s'envole vers son paysage et s'y pose. */
    const ranger = async (objet, type) => {
      const iz = indexType(type);
      const zone = zones[iz];
      const [sx, sz] = SLOTS[Math.min(places[type]++, SLOTS.length - 1)];
      const cible = new THREE.Vector3(zone.position.x + sx, 0.08, zone.position.z + sz);
      api.tween(objet.position, { x: cible.x, z: cible.z }, 0.75, 'entreeSortie');
      api.tween(objet.position, { y: 2.4 }, 0.35, 'sortie').then(() => api.tween(objet.position, { y: cible.y }, 0.4, 'entreeSortie'));
      api.tween(objet.scale, { x: RANGE, y: RANGE, z: RANGE }, 0.75, 'sortie');
      api.tween(objet.rotation, { y: 0, z: 0 }, 0.4, 'sortie');
      await api.attendre(0.8);
      api.etinceler(new THREE.Vector3(cible.x, 0.6, cible.z + 0.3));
    };

    const finir = () => {
      ouvert = false;
      exposer();
      hud.question(null);
      hud.consigne('');
      api.boutons([]);
      api.jouer(juste >= 5 ? 'Victory_Cheer' : 'Motivational_Cheer');
      vache?.jouer('Danse');
      api.terminer(juste >= 8 ? 3 : juste >= 5 ? 2 : 1,
        `${juste} sur ${TOTAL} ! En ville, des immeubles ; au village, une place ; à la campagne, des champs et des fermes.`);
    };

    const nouvelle = () => {
      manche++;reprise=false;
      if (manche >= TOTAL) return finir();
      const e = tirage[manche];
      courant = e.faire();
      courant.position.set(0.95, 0.44, 3.1);
      courant.scale.setScalar(0.01);
      scene.add(courant);
      api.tween(courant.scale, { x: PRES, y: PRES, z: PRES }, 0.5, 'rebond');
      presente = true;
      hud.consigne(`Élément ${manche + 1} / ${TOTAL} — range-le !`);
      hud.question(question());
      api.dire(question());
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.apres(0.6, () => { ouvert = true; exposer(); });
    };

    const choisir = (i) => {
      if (!ouvert || i < 0 || i > 2) return;
      ouvert = false;
      exposer();
      const e = tirage[manche];
      const objet = courant;
      presente = false;
      hud.temps((manche + 1) / TOTAL);
      if (TYPES[i].id === e.type) {
        if(!reprise)hud.score(++juste);else reprises++;
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        hud.question(e.explication);
        api.dire(`Bravo ! ${e.explication}`);
        api.jouer('Clapping_Run', { boucle: false, puis: 'Idle_11' });
        vache?.reagir(true);
        void ranger(objet, e.type);
        api.apres(4.2, nouvelle);
      } else {
        const bonType = TYPES[indexType(e.type)];
        hud.bandeau(`C'était ${bonType.le}`, '#C0392B', 2200);
        const texte = `${cap(e.nom)}, c'est ${bonType.dans}. ${e.explication}`;
        hud.question(texte);
        api.dire(`Pas tout à fait. ${texte}`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Talk_with_Left_Hand_Raised' });
        vache?.reagir(false);
        api.etinceler(new THREE.Vector3(zones[i].position.x, 0.8, zones[i].position.z + 0.6), '#C0392B');
        api.tween(objet.rotation, { z: 0.25 }, 0.1, 'sortie').then(() => api.tween(objet.rotation, { z: 0 }, 0.5, 'elastique'));
        if(!reprise){reprise=true;api.apres(5,()=>{presente=true;hud.question('Réessaie : '+question());api.dire('Choisis le paysage correct.');ouvert=true;exposer();});}else{api.apres(1,()=>ranger(objet,e.type));api.apres(6.5,nouvelle);}
      }
    };

    hud.consigne('Ville, village ou campagne ?');
    hud.question(IDEE);
    hud.temps(0);
    hud.score(0);
    api.dire(IDEE);
    exposer();
    api.apres(5.5, nouvelle);

    return (dt) => {
      t += dt;
      // l'élément tourne doucement sur son socle pour qu'on le voie bien
      if (presente && courant) courant.rotation.set(0, Math.sin(t * 1.2) * 0.4, 0);
      if (!ouvert) return;
      exposer();
    };
  },
};
