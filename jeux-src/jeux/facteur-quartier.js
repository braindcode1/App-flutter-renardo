// jeux/facteur-quartier.js
// Jeu — Le facteur du quartier (géographie, après la leçon « Le chemin de l'école »).
// Un plan simple du quartier, vu de dessus. Renardeau porte une lettre de la poste jusqu'à l'école, la mairie ou la
// boulangerie. À chaque carrefour, l'enfant choisit : à gauche, tout droit ou à droite.
// Le plan tourne pour que Renardeau marche toujours vers le haut de l'écran : sa gauche est la gauche de l'enfant.
// Le chemin parcouru est dessiné par une flèche orange, du départ à l'arrivée. À l'arrivée, Renardeau raconte le trajet
// dans l'ordre, avec les repères (fontaine, feu, grand arbre, parc, passage piéton).
// Les bons choix sont calculés par le code (plus court chemin). S'il y a plusieurs chemins aussi courts, ils sont tous
// acceptés. Pas de chrono, pas de vies. Tout le décor est fait de formes simples three.js.
const S = 3; // distance entre deux carrefours (m)
const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // nord, est, sud, ouest (sur le plan)
const TOURS = [3, 0, 1]; // boutons : gauche, tout droit, droite
const NOMS = ['Gauche', 'Tout droit', 'Droite'];
const MANCHES = 7;
const IDEE = "Un trajet a un départ et une arrivée. Les repères, comme la fontaine ou le feu, t'aident à ne pas te perdre.";
const LIEUX = {
  poste: { i: 0, j: 2, nom: 'la poste', Nom: 'La poste', mot: 'POSTE', mur: '#F2B33D', toit: '#C0392B' },
  mairie: { i: 0, j: 0, nom: 'la mairie', Nom: 'La mairie', mot: 'MAIRIE', mur: '#FFF8EC', toit: '#1F5B45' },
  ecole: { i: 2, j: 0, nom: "l'école", Nom: "L'école", mot: 'ÉCOLE', mur: '#2864B7', toit: '#E8731A' },
  boulangerie: { i: 2, j: 2, nom: 'la boulangerie', Nom: 'La boulangerie', mot: 'BOULANGERIE', mur: '#E8731A', toit: '#7754BC' },
};
const REPERES = {
  '1,1': { nom: 'La fontaine', phrase: 'je passe devant la fontaine' },
  '1,0': { nom: 'Le feu', phrase: 'je passe au feu', feu: true },
  '2,1': { nom: 'Le grand arbre', phrase: 'je passe devant le grand arbre' },
  '1,2': { nom: 'Le parc', phrase: 'je passe devant le parc' },
  '0,1': { nom: 'Le passage piéton', phrase: 'je traverse au passage piéton', pieton: true },
};
for (const [cle, l] of Object.entries(LIEUX)) {
  l.cle = cle;
  REPERES[`${l.i},${l.j}`] = { nom: l.Nom, phrase: `je passe devant ${l.nom}` };
}

const xz = (i, j) => [(i - 1) * S, (j - 1) * S];
const dans = (i, j) => i >= 0 && i <= 2 && j >= 0 && j <= 2;

export default {
  id: 'facteur-quartier',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    scene.fog = null;
    api.cadrer({ debout: [[0, 14, 6.2], [0, 0, -0.9]], couche: [[0, 10.5, 7], [0, 0, -0.6]] });

    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
    const boite = (l, h, p, c) => { const m = new THREE.Mesh(new THREE.BoxGeometry(l, h, p), mat(c)); m.castShadow = true; m.receiveShadow = true; return m; };

    // sol fixe (herbe), et le plan du quartier qui tourne
    const herbe = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), mat('#9ad874'));
    herbe.rotation.x = -Math.PI / 2;
    herbe.position.y = -0.01;
    herbe.receiveShadow = true;
    scene.add(herbe);
    const monde = new THREE.Group();
    scene.add(monde);

    // trottoirs et rues
    for (let k = 0; k < 3; k++) {
      const c = (k - 1) * S;
      const tH = boite(2 * S + 1.2, 0.012, 1.2, '#D9CDB8'); tH.position.set(0, 0.006, c);
      const tV = boite(1.2, 0.014, 2 * S + 1.2, '#D9CDB8'); tV.position.set(c, 0.007, 0);
      const rH = boite(2 * S + 0.9, 0.02, 0.9, '#6b7280'); rH.position.set(0, 0.01, c);
      const rV = boite(0.9, 0.03, 2 * S + 0.9, '#6b7280'); rV.position.set(c, 0.015, 0);
      for (const m of [tH, tV, rH, rV]) m.castShadow = false;
      monde.add(tH, tV, rH, rV);
    }

    // Marquage au sol des rues : tirets blancs sur les sections droites, sans masquer les passages.
    const tirets=[];
    for(let i=0;i<3;i++)for(let j of [-1,1]){
      const x=(i-1)*S,z=j*S/2;
      for(let k of [-.22,.22]){const a=boite(.07,.012,.22,'#d9e1e6');a.position.set(x,.039,z+k);monde.add(a);tirets.push(a);const b=boite(.22,.012,.07,'#d9e1e6');b.position.set(z+k,.039,x);monde.add(b);tirets.push(b);}
    }
    // étiquettes écrites (toujours à l'endroit, face à l'écran)
    const etiquette = (texte, couleur, l = 2.0, h = 0.5) => {
      const c = document.createElement('canvas');
      c.width = 512; c.height = 128;
      const g = c.getContext('2d');
      g.fillStyle = couleur; g.fillRect(0, 0, 512, 128);
      g.strokeStyle = '#FFFFFF'; g.lineWidth = 10; g.strokeRect(5, 5, 502, 118);
      g.fillStyle = couleur === '#FFF8EC' ? '#23324A' : '#FFFFFF';
      g.font = '800 58px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(texte, 256, 68);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false }));
      s.scale.set(l, h, 1);
      s.renderOrder = 5;
      return s;
    };

    // bâtiments, boîtes aux lettres
    for (const l of Object.values(LIEUX)) {
      const [cx, cz] = xz(l.i, l.j);
      const sx = Math.sign(cx), sz = Math.sign(cz);
      const g = new THREE.Group();
      g.position.set(cx - sx * 1.25, 0, cz - sz * 1.25);
      const corps = boite(1.0, 0.8, 1.0, l.mur); corps.position.y = 0.4;
      const toit = new THREE.Mesh(new THREE.ConeGeometry(0.82, 0.55, 4), mat(l.toit));
      toit.position.y = 1.075; toit.rotation.y = Math.PI / 4; toit.castShadow = true;
      const porte = boite(0.3, 0.45, 0.04, '#23324A');
      porte.position.set(0, 0.225, -0.52 * (sz || -1)); // maison au centre (sz = 0) : porte devant
      g.add(corps, toit, porte);
      const e = etiquette(l.mot, l.mur);
      e.position.y = 1.85;
      g.add(e);
      monde.add(g);
      const bx = cx - sx * 0.62, bz = cz - sz * 0.62;
      const pied = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 8), mat('#23324A'));
      pied.position.set(bx, 0.2, bz);
      const bal = boite(0.22, 0.17, 0.16, '#F2B33D'); bal.position.set(bx, 0.48, bz);
      monde.add(pied, bal);
      l.boite = new THREE.Vector3(bx, 0.5, bz);
    }

    // repères : fontaine, feu, grand arbre, parc, passage piéton
    const fontaine = new THREE.Group();
    const bassin = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.4, 0.18, 24), mat('#D9CDB8'));
    bassin.position.y = 0.09;
    const eau = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.02, 24), mat('#5aa9e6'));
    eau.position.y = 0.185;
    const colonne = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.35, 10), mat('#D9CDB8'));
    colonne.position.y = 0.3;
    const jet = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), mat('#9fd3f5'));
    jet.position.y = 0.5;
    fontaine.add(bassin, eau, colonne, jet);
    fontaine.position.set(-0.85, 0, -0.85);
    monde.add(fontaine);

    const feu = new THREE.Group();
    const poteau = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.0, 8), mat('#23324A'));
    poteau.position.y = 0.5;
    const caisse = boite(0.2, 0.5, 0.16, '#23324A'); caisse.position.y = 1.15;
    feu.add(poteau, caisse);
    ['#C0392B', '#F2B33D', '#2E8B57'].forEach((c, k) => {
      const lum = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshBasicMaterial({ color: c }));
      lum.position.set(0, 1.3 - k * 0.15, 0.08);
      feu.add(lum);
    });
    feu.position.set(0.62, 0, -2.42);
    monde.add(feu);

    const arbre = new THREE.Group();
    const tronc = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.9, 8), mat('#8a5a33'));
    tronc.position.y = 0.45;
    const houppe = new THREE.Mesh(new THREE.SphereGeometry(0.45, 16, 12), mat('#2E8B57'));
    houppe.position.y = 1.2; houppe.castShadow = true;
    const houppe2 = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 10), mat('#3aa565'));
    houppe2.position.y = 1.6; houppe2.castShadow = true;
    arbre.add(tronc, houppe, houppe2);
    arbre.position.set(2.1, 0, 0.92);
    monde.add(arbre);

    const pelouse = boite(0.65, 0.03, 1.9, '#3aa565'); pelouse.position.set(-0.82, 0.015, 1.5);
    monde.add(pelouse);
    for (const z of [0.95, 2.05]) {
      const p = new THREE.Group();
      const t = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.3, 6), mat('#8a5a33'));
      t.position.y = 0.15;
      const f = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.5, 10), mat('#1F5B45'));
      f.position.y = 0.5; f.castShadow = true;
      p.add(t, f);
      p.position.set(-0.82, 0, z);
      monde.add(p);
    }
    const banc = boite(0.15, 0.12, 0.45, '#8a5a33'); banc.position.set(-0.75, 0.1, 1.5);
    monde.add(banc);

    for (const z of [-1.25, -1.05, -0.85, -0.65]) {
      const bande = boite(0.75, 0.035, 0.1, '#FFFFFF'); bande.castShadow = false;
      bande.position.set(-3, 0.035, z);
      monde.add(bande);
    }
    const pietonRouge = new THREE.MeshBasicMaterial({ color: '#ff4a3a' });
    const pietonVert = new THREE.MeshBasicMaterial({ color: '#1d4a2a' });
    const feuP = new THREE.Group();
    const poteauP = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.8, 8), mat('#23324A'));
    poteauP.position.y = 0.4;
    const caisseP = boite(0.18, 0.34, 0.14, '#23324A'); caisseP.position.y = 0.95;
    const lr = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), pietonRouge); lr.position.set(0, 1.03, 0.07);
    const lv = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), pietonVert); lv.position.set(0, 0.87, 0.07);
    feuP.add(poteauP, caisseP, lr, lv);
    feuP.position.set(-2.4, 0, -0.95);
    monde.add(feuP);
    const feuPieton = (vert) => {
      pietonRouge.color.set(vert ? '#552222' : '#ff4a3a');
      pietonVert.color.set(vert ? '#3dff7a' : '#1d4a2a');
    };

    for (const [x, z] of [[1.0, -0.9], [-2.2, -0.75], [0.9, 2.3]]) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), mat('#3aa565'));
      b.position.set(x, 0.18, z); b.castShadow = true;
      monde.add(b);
    }

    // marqueurs de la destination
    const anneau = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.44, 32), new THREE.MeshBasicMaterial({ color: '#F2B33D', side: THREE.DoubleSide }));
    anneau.rotation.x = -Math.PI / 2;
    anneau.visible = false;
    monde.add(anneau);
    const marqueur = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.45, 16), new THREE.MeshLambertMaterial({ color: '#F2B33D', emissive: '#7a5410' }));
    marqueur.rotation.x = Math.PI;
    marqueur.visible = false;
    monde.add(marqueur);

    // la flèche du trajet
    const fleche = new THREE.Group();
    monde.add(fleche);
    const matFleche = new THREE.MeshBasicMaterial({ color: '#E8731A' });
    const viderFleche = () => { while (fleche.children.length) fleche.remove(fleche.children[0]); };
    const segment = (x0, z0, x1, z1, duree) => {
      const geo = new THREE.BoxGeometry(0.18, 0.02, S);
      geo.translate(0, 0, S / 2);
      const s = new THREE.Mesh(geo, matFleche);
      s.position.set(x0, 0.05, z0);
      s.rotation.y = Math.atan2(x1 - x0, z1 - z0);
      s.scale.set(1, 1, 0.01);
      fleche.add(s);
      api.tween(s.scale, { z: 1 }, duree, 'lineaire');
    };
    const pointDepart = (x, z) => {
      const d = new THREE.Mesh(new THREE.CircleGeometry(0.2, 20), matFleche);
      d.rotation.x = -Math.PI / 2;
      d.position.set(x, 0.055, z);
      fleche.add(d);
    };
    const pointe = (x, z, dx, dz) => {
      const geo = new THREE.ConeGeometry(0.3, 0.55, 16);
      geo.rotateX(Math.PI / 2);
      const c = new THREE.Mesh(geo, matFleche);
      const n = Math.hypot(dx, dz) || 1;
      c.position.set(x - (dx / n) * 0.1, 0.07, z - (dz / n) * 0.1);
      c.rotation.y = Math.atan2(dx, dz);
      c.scale.set(1, 0.3, 1);
      fleche.add(c);
    };

    // la lettre
    const enveloppe = new THREE.Group();
    const papier = boite(0.38, 0.04, 0.26, '#FFFFFF');
    const timbre = boite(0.08, 0.045, 0.08, '#C0392B'); timbre.position.set(0.12, 0.003, -0.07);
    enveloppe.add(papier, timbre);
    monde.add(enveloppe);
    let porte = true;

    // Renardeau, sur le plan
    monde.add(renard.groupe);
    renard.groupe.scale.setScalar(0.55);
    const vue = { a: 0, regard: 0 };
    let ici = { i: LIEUX.poste.i, j: LIEUX.poste.j };
    let h = 0; // regarde vers le nord : la rue de gauche du plan
    {
      const [x, z] = xz(ici.i, ici.j);
      renard.groupe.position.set(x, 0, z);
    }
    monde.rotation.y = vue.a;
    renard.groupe.rotation.y = Math.PI - vue.a;
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });

    let m = -1, juste = 0, erreursManche = 0, erreursPas = 0, ouvert = false, fini = false, pas = 0,indices=0,indicePas=-1;
    let depart = 'poste', cible = null, bons = [], trajet = [], nbPas = 0, pietonDit = false, temps = 0;

    const exposer = () => {
      window.__facteurQuartier = { ouvert, fini, manche: m, pas, bons: [...bons], cible: cible ? cible.cle : null,indices,tirets:tirets.length };
    };

    /** Nombre de rues à parcourir pour arriver, depuis un carrefour et une direction (sans demi-tour). */
    const distance = (i, j, d) => {
      if (i === cible.i && j === cible.j) return 0;
      const vus = new Set([`${i},${j},${d}`]);
      let front = [[i, j, d]], n = 0;
      while (front.length && n < 20) {
        n++;
        const suite = [];
        for (const [a, b, c] of front) {
          for (const t of TOURS) {
            const nd = (c + t) % 4, ni = a + DIRS[nd][0], nj = b + DIRS[nd][1];
            if (!dans(ni, nj)) continue;
            if (ni === cible.i && nj === cible.j) return n;
            const k = `${ni},${nj},${nd}`;
            if (!vus.has(k)) { vus.add(k); suite.push([ni, nj, nd]); }
          }
        }
        front = suite;
      }
      return Infinity;
    };
    const evaluer = () => {
      const couts = TOURS.map((t) => {
        const nd = (h + t) % 4, ni = ici.i + DIRS[nd][0], nj = ici.j + DIRS[nd][1];
        return dans(ni, nj) ? 1 + distance(ni, nj, nd) : Infinity;
      });
      const mieux = Math.min(...couts);
      bons = couts.map((c, k) => (c === mieux ? k : -1)).filter((k) => k >= 0);
    };
    /** Où est la destination, vue par Renardeau. */
    const cote = () => {
      const [cx, cz] = xz(cible.i, cible.j), [x, z] = xz(ici.i, ici.j);
      const dx = cx - x, dz = cz - z, f = DIRS[h], r = DIRS[(h + 1) % 4];
      const av = dx * f[0] + dz * f[1], dr = dx * r[0] + dz * r[1];
      const p = [];
      if (av > 0.1) p.push('devant toi');
      if (av < -0.1) p.push('derrière toi');
      if (dr > 0.1) p.push('à ta droite');
      if (dr < -0.1) p.push('à ta gauche');
      return p.join(', ');
    };
    const ordre = () => `Porte la lettre à ${cible.nom}.`;
    const ouvrir = () => { ouvert = true; pas++; exposer(); };

    const finir = () => {
      fini = true;
      ouvert = false;
      exposer();
      api.boutons([]);
      hud.question(null);
      hud.consigne('');
      anneau.visible = marqueur.visible = false;
      api.jouer(juste >= 4 ? 'Victory_Cheer' : 'Motivational_Cheer', { boucle: false, puis: 'Idle_11' });
      const s = juste > 1 ? 's' : '';
      api.terminer(juste >= 6 ? 3 : juste >= 4 ? 2 : 1,
        `${juste} lettre${s} livrée${s} sans détour sur ${MANCHES}. Un trajet se raconte dans l'ordre, avec des repères !`);
    };

    const nouvelle = async () => {
      m++;
      if (m >= MANCHES) return finir();
      erreursManche = 0; erreursPas = 0; nbPas = 0; trajet = [];
      viderFleche();
      const choix = Object.keys(LIEUX).filter((k) => k !== 'poste' && k !== depart);
      cible = LIEUX[choix[api.hasard(choix.length)]];
      const [tx, tz] = xz(cible.i, cible.j);
      anneau.position.set(tx, 0.06, tz);
      const sx = Math.sign(tx), sz = Math.sign(tz);
      marqueur.position.set(tx - sx * 1.25, 2.6, tz - sz * 1.25);
      anneau.visible = marqueur.visible = true;
      porte = true;
      enveloppe.visible = true;
      if (m > 0) {
        // Renardeau fait demi-tour pour repartir dans la rue d'où il vient
        h = (h + 2) % 4;
        api.jouer('Walking');
        await api.tween(vue, { a: vue.a + Math.PI }, 0.8, 'entreeSortie');
        api.jouer('Idle_11');
      }
      const [x, z] = xz(ici.i, ici.j);
      pointDepart(x, z);
      hud.consigne(`Lettre ${m + 1} / ${MANCHES} : choisis le chemin`);
      hud.question(ordre());
      api.dire(`Porte la lettre à ${cible.nom} !`);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      evaluer();
      ouvrir();
    };

    const traverser = async () => {
      if (!pietonDit) {
        pietonDit = true;
        const t = 'Au passage piéton, on attend le petit bonhomme vert. Puis on regarde à gauche, à droite et encore à gauche.';
        hud.question(t);
        api.dire(t);
      }
      await api.attendre(0.6);
      feuPieton(true);
      for (const r of [0.7, -0.7, 0.7, 0]) await api.tween(vue, { regard: r }, 0.35, 'entreeSortie');
    };

    const livrer = async (dx, dz) => {
      const [x, z] = xz(ici.i, ici.j);
      pointe(x, z, dx, dz);
      api.jouer('Idle_11');
      porte = false;
      await api.tween(enveloppe.position, { x: cible.boite.x, y: cible.boite.y, z: cible.boite.z }, 0.6, 'sortie');
      enveloppe.visible = false;
      api.etinceler(monde.localToWorld(cible.boite.clone()));
      if (erreursManche === 0) {
        hud.score(++juste);
        api.jouer('Victory_Cheer', { boucle: false, puis: 'Idle_11' });
      } else {
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
      }
      hud.bandeau('Lettre livrée !', '#2E8B57', 1100);
      hud.temps((m + 1) / MANCHES);
      const dep = LIEUX[depart];
      const recit = trajet.length
        ? `Je pars de ${dep.nom}, ${trajet.join(', ')}, et j'arrive à ${cible.nom}.`
        : `Je pars de ${dep.nom} et j'arrive à ${cible.nom}.`;
      hud.question(`« ${recit} »`);
      api.dire(recit);
      anneau.visible = marqueur.visible = false;
      depart = cible.cle;
      api.apres(5.5, nouvelle);
    };

    const choisir = async (k) => {
      if (!ouvert || fini) return;
      ouvert = false;
      exposer();
      const t = TOURS[k], nd = (h + t) % 4, ni = ici.i + DIRS[nd][0], nj = ici.j + DIRS[nd][1];
      if (!bons.includes(k)) {
        erreursPas++;
        erreursManche++;
        let texte = dans(ni, nj)
          ? `Par là, le chemin est plus long. ${cible.Nom} est ${cote()}.`
          : "Il n'y a pas de rue par là. Regarde les rues grises.";
        if (erreursPas >= 2) texte += ` Essaie « ${NOMS[bons[0]]} ».`;
        hud.bandeau('Pas par là', '#C0392B', 1200);
        hud.question(texte);
        api.dire(texte);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        await api.attendre(2.6);
        if (fini) return;
        ouvrir();
        return;
      }
      erreursPas = 0;
      // le repère du carrefour que l'on quitte, pour raconter le trajet dans l'ordre
      const r = REPERES[`${ici.i},${ici.j}`];
      if (nbPas > 0 && r) {
        const phrase = r.feu ? (t === 0 ? 'je passe au feu' : 'je tourne au feu') : r.phrase;
        if (!trajet.includes(phrase)) trajet.push(phrase);
      }
      nbPas++;
      if (t !== 0) {
        api.jouer('Walking');
        await api.tween(vue, { a: vue.a + (t === 1 ? Math.PI / 2 : -Math.PI / 2) }, 0.45, 'entreeSortie');
      }
      h = nd;
      const [x0, z0] = xz(ici.i, ici.j), [x1, z1] = xz(ni, nj);
      segment(x0, z0, x1, z1, 1.0);
      api.jouer('Walking');
      await api.tween(renard.groupe.position, { x: x1, z: z1 }, 1.0, 'lineaire');
      feuPieton(false);
      ici = { i: ni, j: nj };
      if (ni === cible.i && nj === cible.j) return livrer(x1 - x0, z1 - z0);
      api.jouer('Idle_11');
      const rep = REPERES[`${ni},${nj}`];
      hud.question(ordre());
      if (rep) hud.bandeau(`📍 ${rep.nom}`, '#2864B7', 1000);
      if (rep && rep.pieton) await traverser();
      if (fini) return;
      evaluer();
      ouvrir();
    };

    const indice=()=>{if(!ouvert||!bons.length||indicePas===pas)return;indicePas=pas;indices++;hud.question(`Regarde le plan : essaie ${NOMS[bons[0]]}.`);api.dire(`Essaie ${NOMS[bons[0]]}.`);exposer();};
    api.boutons([...NOMS.map((n, k) => ({
      html: `<span style="font-size:clamp(12px,4vw,20px);line-height:1.04;display:block">${['⬅️','⬆️','➡️'][k]}<br>${n}</span>`,
      classe: ['bleu texte', 'vert texte', 'violet texte'][k],
      action: () => choisir(k),
      touche: ['ArrowLeft', 'ArrowUp', 'ArrowRight'][k],
    })),{html:'<span style="font-size:13px">Indice</span>',classe:'texte violet',action:indice}]);

    hud.consigne('Le facteur du quartier');
    hud.question(IDEE);
    hud.temps(0);
    hud.score(0);
    api.dire(`Le facteur du quartier ! ${IDEE}`);
    exposer();
    api.apres(5.5, nouvelle);

    return (dt) => {
      temps += dt;
      monde.rotation.y = vue.a;
      renard.groupe.rotation.y = Math.PI - vue.a + vue.regard;
      if (porte) {
        const p = renard.groupe.position;
        enveloppe.position.set(p.x, 1.15 + Math.sin(temps * 3) * 0.05, p.z);
      }
      enveloppe.rotation.y = -vue.a;
      marqueur.position.y = 2.6 + Math.sin(temps * 3) * 0.15;
      anneau.scale.setScalar(1 + 0.12 * Math.sin(temps * 4));
    };
  },
};
