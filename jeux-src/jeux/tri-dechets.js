import { decorApprentissage } from '../decor-apprentissages-studio.js';
// jeux/tri-dechets.js
// Jeu — Le centre de tri (chimie, leçon 236 « Trier et recycler les matériaux »).
// Des déchets arrivent sur un tapis roulant dessiné en code. L'enfant choisit le bon bac : verre,
// emballages et papiers, compost ou le reste. Les bacs ont tous la même couleur, avec une étiquette :
// leurs couleurs changent selon les communes, Renardeau le rappelle. Pas de chrono, pas de vies.
// Une erreur est toujours expliquée. Modèles : Renardeau et les objets officiels ; le reste en formes simples.

const BACS = [
  { nom: 'Verre', bouton: 'Verre', etiquette: ['VERRE'], dans: 'au conteneur à verre' },
  { nom: 'Emballages', bouton: 'Embal\u00ADlages', etiquette: ['EMBALLAGES', 'ET PAPIERS'], dans: 'avec les emballages et les papiers' },
  { nom: 'Compost', bouton: 'Compost', etiquette: ['COMPOST'], dans: 'au compost' },
  { nom: 'Le reste', bouton: 'Le reste', etiquette: ['LE RESTE'], dans: 'avec le reste des déchets' },
];
const BX = [-1.875, -0.625, 0.625, 1.875];
const BZ = 2.2;
const MANCHES = 8;
const IDEE = "Pour recycler, il faut d'abord trier. Les bacs changent selon les communes : ici, lis l'étiquette du bac !";

export default {
  id: 'tri-dechets',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.foret(false);
    decorApprentissage(api, 'tri-dechets');
    api.cadrer({ debout: [[0, 5.5, 11], [0, 1.5, -2]], couche: [[0, 4.6, 11.5], [0, 1.5, -1.5]] });
    await api.chargerObjets(['bocal-ferme', 'boite-fermee', 'pomme', 'crepe', 'champignon', 'crayon', 'voiture'], 0.85);

    const mat = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
    const bloc = (geo, c, x, y, z, o) => {
      const m = new THREE.Mesh(geo, mat(c, o));
      m.position.set(x, y, z);
      m.castShadow = true;
      m.receiveShadow = true;
      return m;
    };
    const ombres = (g) => { g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return g; };

    /** Panneau de texte dessiné dans un canvas (l × h mètres). */
    const etiquette = (lignes, l, h) => {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = Math.round((512 * h) / l);
      const g = c.getContext('2d');
      g.fillStyle = '#FFF8EC';
      g.fillRect(0, 0, c.width, c.height);
      g.strokeStyle = '#F2B33D';
      g.lineWidth = 14;
      g.strokeRect(7, 7, c.width - 14, c.height - 14);
      g.fillStyle = '#23324A';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      const police = (t) => `800 ${t}px Nunito, "Trebuchet MS", sans-serif`;
      let fs = Math.floor(((c.height - 40) / lignes.length) * 0.8);
      g.font = police(fs);
      while (fs > 20 && Math.max(...lignes.map((x) => g.measureText(x).width)) > c.width - 60) { fs -= 4; g.font = police(fs); }
      const pas = (c.height - 20) / lignes.length;
      lignes.forEach((t, k) => g.fillText(t, c.width / 2, 10 + pas * (k + 0.5)));
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return new THREE.Mesh(new THREE.PlaneGeometry(l, h), new THREE.MeshBasicMaterial({ map: tex }));
    };

    // ---------- le centre de tri : sol, mur, tapis roulant
    const sol = new THREE.Mesh(new THREE.PlaneGeometry(10, 9), mat('#D9CDB8'));
    sol.rotation.set(-Math.PI / 2, 0, 0);
    sol.position.set(0, 0.015, -0.8);
    sol.receiveShadow = true;
    scene.add(sol);
    scene.add(bloc(new THREE.BoxGeometry(12, 3, 0.3), '#FFF8EC', 0, 1.5, -5.6));
    scene.add(bloc(new THREE.BoxGeometry(12, 0.25, 0.32), '#E8731A', 0, 2.2, -5.58));
    const panneau = etiquette(['CENTRE DE TRI'], 2.6, 0.55);
    panneau.position.set(-2.6, 2.75, -5.43);
    scene.add(panneau);

    const TX0 = -7.5, TX1 = 1.7;
    const TZ = -3;
    scene.add(bloc(new THREE.BoxGeometry(TX1 - TX0, 0.25, 1.3), '#23324A', (TX0 + TX1) / 2, 1.0, TZ));
    scene.add(bloc(new THREE.BoxGeometry(TX1 - TX0 - 0.1, 0.06, 1.15), '#4A5568', (TX0 + TX1) / 2, 1.15, TZ));
    for (const z of [TZ - 0.66, TZ + 0.66]) scene.add(bloc(new THREE.BoxGeometry(TX1 - TX0, 0.1, 0.06), '#E8731A', (TX0 + TX1) / 2, 1.24, z));
    for (const x of [-6.5, -4, -1.5, 1.2]) for (const z of [TZ - 0.5, TZ + 0.5]) scene.add(bloc(new THREE.BoxGeometry(0.12, 0.9, 0.12), '#9AA3AF', x, 0.45, z));
    const rouleau = bloc(new THREE.CylinderGeometry(0.16, 0.16, 1.32, 20), '#E8731A', TX1, 1.0, TZ);
    rouleau.rotation.set(Math.PI / 2, 0, 0);
    scene.add(rouleau);
    const rayures = [];
    for (let x = TX0 + 0.2; x < TX1 - 0.1; x += 0.45) {
      const r = bloc(new THREE.BoxGeometry(0.08, 0.012, 1.1), '#9AA3AF', x, 1.185, TZ);
      scene.add(r);
      rayures.push(r);
    }

    // ---------- les quatre bacs : même couleur pour tous, seule l'étiquette compte
    const bacs = BACS.map((b, i) => {
      const g = new THREE.Group();
      g.add(bloc(new THREE.BoxGeometry(1.12, 1.3, 0.9), '#23324A', 0, 0.65, 0));
      g.add(bloc(new THREE.BoxGeometry(1.18, 0.08, 0.96), '#3A4A66', 0, 1.34, 0));
      g.add(bloc(new THREE.BoxGeometry(0.8, 0.02, 0.55), '#111823', 0, 1.385, 0));
      const e = etiquette(b.etiquette, 1.0, 0.62);
      e.position.set(0, 0.82, 0.452);
      g.add(e);
      g.position.set(BX[i], 0, BZ);
      scene.add(g);
      api.touchable(g, () => choisir(i));
      return g;
    });

    // ---------- déchets dessinés en code (formes simples)
    const bouteille = (couleur, opacite, bouchon, bande) => {
      const g = new THREE.Group();
      const m = mat(couleur, { transparent: true, opacity: opacite });
      const corps = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.52, 24), m);
      corps.position.set(0, 0.26, 0);
      const epaule = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.17, 0.16, 24), m);
      epaule.position.set(0, 0.6, 0);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.07, 0.2, 16), m);
      col.position.set(0, 0.78, 0);
      const e = new THREE.Mesh(new THREE.CylinderGeometry(0.176, 0.176, 0.18, 24, 1, true), mat(bande));
      e.position.set(0, 0.3, 0);
      g.add(corps, epaule, col, e);
      if (bouchon) {
        const b = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.07, 16), mat(bouchon));
        b.position.set(0, 0.91, 0);
        g.add(b);
      }
      return ombres(g);
    };
    const canette = () => {
      const g = new THREE.Group();
      g.add(bloc(new THREE.CylinderGeometry(0.2, 0.2, 0.58, 24), '#B8C0CA', 0, 0.31, 0));
      const bande = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.205, 0.3, 24, 1, true), mat('#C0392B'));
      bande.position.set(0, 0.3, 0);
      g.add(bande);
      g.add(bloc(new THREE.CylinderGeometry(0.16, 0.2, 0.05, 24), '#9AA3AF', 0, 0.625, 0));
      return ombres(g);
    };
    const journal = () => {
      const g = new THREE.Group();
      g.add(bloc(new THREE.BoxGeometry(0.62, 0.82, 0.06), '#EEE8DA', 0, 0.41, 0));
      for (const z of [0.035, -0.035]) {
        g.add(bloc(new THREE.BoxGeometry(0.5, 0.1, 0.01), '#23324A', 0, 0.7, z));
        g.add(bloc(new THREE.BoxGeometry(0.22, 0.2, 0.01), '#2864B7', -0.13, 0.48, z));
        for (let k = 0; k < 6; k++) g.add(bloc(new THREE.BoxGeometry(k < 3 ? 0.24 : 0.5, 0.035, 0.01), '#9AA3AF', k < 3 ? 0.13 : 0, 0.56 - k * 0.08, z));
      }
      return ombres(g);
    };
    const assiette = () => {
      const g = new THREE.Group();
      const morceau = (r, h, couleur, debut, long, dx, dy) => {
        const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 32, 1, false, debut, long), mat(couleur));
        m.rotation.set(Math.PI / 2, 0, 0);
        m.position.set(dx, 0.45 + dy, 0);
        g.add(m);
      };
      morceau(0.42, 0.05, '#F7F4EE', 0, Math.PI * 1.35, 0, 0);
      morceau(0.28, 0.06, '#DDE6F2', 0, Math.PI * 1.35, 0, 0);
      morceau(0.42, 0.05, '#F7F4EE', Math.PI * 1.45, Math.PI * 0.4, 0.09, -0.06);
      return ombres(g);
    };

    const DECHETS = [
      { nom: 'une bouteille en verre', bac: 0, fait: "Le verre est fondu à l'usine pour fabriquer de nouvelles bouteilles.", faire: () => bouteille('#3F8F5A', 0.8, null, '#FFF8EC') },
      { nom: 'un pot en verre', bac: 0, fait: 'Les pots en verre vont au conteneur à verre, avec les bouteilles en verre.', faire: () => api.copie('bocal-ferme') },
      { nom: 'une canette en métal', bac: 1, fait: "Une canette, c'est du métal. C'est un emballage : il se recycle.", faire: canette },
      { nom: 'une boîte en carton', bac: 1, fait: 'Le carton est un emballage. Recyclé, il sert à fabriquer du nouveau carton.', faire: () => api.copie('boite-fermee') },
      { nom: 'un vieux journal', bac: 1, fait: 'Le papier se recycle. Dans beaucoup de communes, il va dans le bac jaune avec les emballages.', faire: journal },
      { nom: 'une bouteille en plastique', bac: 1, fait: 'Le plastique de certaines bouteilles devient de nouvelles bouteilles ou des fibres pour des vêtements.', faire: () => bouteille('#8EC9F0', 0.7, '#2864B7', '#F2B33D') },
      { nom: 'une pomme abîmée', bac: 2, fait: 'Les restes de fruits peuvent aller au compost. Ils deviennent de la terre pour les plantes.', faire: () => api.copie('pomme') },
      { nom: 'un reste de crêpe', bac: 2, fait: 'Certains composts acceptent les restes de repas : vérifie les consignes locales. Le mieux, c\'est de ne pas trop en jeter !', faire: () => api.copie('crepe') },
      { nom: 'un champignon abîmé', bac: 2, fait: 'Les épluchures et les aliments abîmés peuvent aller au compost.', faire: () => api.copie('champignon') },
      { nom: 'un crayon usé', bac: 3, fait: "Un petit crayon usé n'est pas un emballage : il va avec le reste. Utilise-le jusqu'au bout !", faire: () => api.copie('crayon') },
      { nom: 'une assiette cassée', bac: 3, fait: "La vaisselle n'est pas du verre d'emballage : elle ne va pas au conteneur à verre, mais avec le reste.", faire: assiette },
      { nom: 'une petite voiture cassée', bac: 3, fait: "Un jouet cassé n'est pas un emballage : il va avec le reste. Un jouet qui marche encore, on peut le donner !", faire: () => api.copie('voiture') },
    ];
    // deux déchets de chaque famille, mélangés
    const tirage = api.melanger([0, 1, 2, 3].flatMap((b) => api.melanger(DECHETS.filter((d) => d.bac === b)).slice(0, 2)));

    // ---------- Renardeau, au bout du tapis
    renard.groupe.position.set(2.35, 0, -2.6);
    renard.groupe.rotation.set(0, -0.5, 0);
    renard.groupe.scale.setScalar(1.15);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    api.touchable(renard.groupe, () => {
      if (ouvert) { api.dire(`Où va ${tirage[manche].nom} ?`); api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' }); }
    });

    api.boutons(BACS.map((b, i) => ({ html: b.bouton, classe: 'encre texte', action: () => choisir(i), touche: String(i + 1) })));

    let manche = -1, juste = 0, ouvert = false, courant = null, roule = false, tourne = false, erreur=false;const comptes=[0,0,0,0];
    const cap = (t) => t[0].toUpperCase() + t.slice(1);
    const ecran = (v) => {
      camera.updateMatrixWorld();
      const p = v.clone().project(camera);
      return [Math.round(((p.x + 1) / 2) * innerWidth), Math.round(((1 - p.y) / 2) * innerHeight)];
    };
    const exposer = () => {
      window['__tri-dechets'] = {
        ouvert,
        manche, erreur, comptes:[...comptes],
        bon: ouvert ? tirage[manche].bac : -1,
        points: BX.map((x) => ecran(new THREE.Vector3(x, 0.8, BZ + 0.46))),
      };
    };

    const audessus = (o, b) => api.tween(o.position, { x: BX[b], y: 2.2, z: 2.0 }, 0.45, 'sortie');
    const jeter = async (o, b) => {
      tourne = false;
      await audessus(o, b);
      api.tween(o.scale, { x: 0.3, y: 0.3, z: 0.3 }, 0.3, 'entreeSortie');
      await api.tween(o.position, { y: 1.1, z: BZ }, 0.3, 'entreeSortie');
      o.visible = false;
      scene.remove(o);
      if (courant === o) courant = null;
      const bac = bacs[b];
      api.tween(bac.scale, { y: 1.1 }, 0.12).then(() => api.tween(bac.scale, { y: 1 }, 0.45, 'elastique'));
    };

    const finir = () => {
      hud.question(null);
      hud.consigne('');
      api.boutons([]);
      exposer();
      api.jouer(juste >= 4 ? 'Victory_Cheer' : 'Motivational_Cheer');
      api.dire('Recycler permet d\'économiser des matières premières, comme le sable ou le pétrole.');
      const s = juste > 1 ? 's' : '';
      api.terminer(juste >= 7 ? 3 : juste >= 4 ? 2 : 1,
        `${juste} déchet${s} bien trié${s} sur ${MANCHES} ! Pour recycler, on trie d'abord, selon les consignes de sa commune.`);
    };

    const nouvelle = async () => {
      manche++; erreur=false;
      if (manche >= MANCHES) return finir();
      const d = tirage[manche];
      const o = d.faire();
      o.position.set(TX0 + 0.5, 1.18, TZ);
      o.rotation.set(0, 0, 0);
      scene.add(o);
      courant = o;
      roule = true;
      tourne = false;
      hud.consigne(`Déchet ${manche + 1} / ${MANCHES} : choisis le bon bac`);
      hud.question('Un déchet arrive sur le tapis…');
      api.jouer('Listening_Gesture');
      await api.tween(o.position, { x: -0.2 }, 2.2, 'lineaire');
      roule = false;
      api.tween(o.scale, { x: 1.45, y: 1.45, z: 1.45 }, 0.6, 'sortie');
      await api.tween(o.position, { x: 0, y: 2.2, z: 0.4 }, 0.6, 'sortie');
      tourne = true;
      const q = `Où va ${d.nom} ?`;
      hud.question(q);
      api.dire(manche === 4 ? `Rappel : chez toi, suis les consignes de ta commune. ${q}` : q);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      ouvert = true;
      exposer();
    };

    const choisir = async (i) => {
      if (!ouvert || i < 0 || i > 3) return;
      ouvert = false;
      exposer();
      const d = tirage[manche];
      const b = d.bac;
      const o = courant;
      hud.temps((manche + 1) / MANCHES);
      if (i === b) {
        if(!erreur) hud.score(++juste);comptes[b]++;
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        hud.question(d.fait);
        api.dire(`Bravo ! ${cap(d.nom)} va ${BACS[b].dans}. ${d.fait}`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        await jeter(o, b);
        api.etinceler(new THREE.Vector3(BX[b], 1.6, BZ + 0.3));
        api.apres(4.5, nouvelle);
      } else {
        const expl = `Pas ${BACS[i].dans} : ${d.nom} va ${BACS[b].dans}. ${d.fait}`;
        hud.bandeau(`Plutôt : ${BACS[b].nom}`, '#C0392B', 2200);
        hud.question(expl);
        api.dire(expl);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Talk_with_Left_Hand_Raised' });
        tourne = false;
        await audessus(o, i);
        const faux = bacs[i];
        api.tween(faux.rotation, { z: 0.12 }, 0.1, 'sortie').then(() => api.tween(faux.rotation, { z: 0 }, 0.5, 'elastique'));
        await api.attendre(0.6);
        erreur=true;await api.tween(o.position,{x:0,y:2.2,z:.4},.7,'entreeSortie');api.apres(2.5,()=>{tourne=true;hud.question('À toi de trier '+d.nom+'.');ouvert=true;exposer();});
      }
    };

    hud.consigne('Le centre de tri');
    hud.question(IDEE);
    hud.temps(0);
    hud.score(0);
    api.dire(`Bienvenue au centre de tri ! ${IDEE}`);
    exposer();
    api.apres(6.5, nouvelle);

    return (dt) => {
      if (roule) {
        for (const r of rayures) {
          r.position.x += dt * 3.1;
          if (r.position.x > TX1 - 0.1) r.position.x -= TX1 - TX0 - 0.3;
        }
        rouleau.rotation.y -= dt * 8;
      }
      if (courant && tourne) courant.rotation.y += dt * 0.8;
    };
  },
};
