// jeux/jardinier-plante.js
// Jeu — Le petit jardinier (biologie, leçon 199 « Les besoins d'une plante »).
// Une plante en pot, dessinée en code (pot, tige, feuilles), montre chaque « jour » un indice : terre sèche et feuilles
// qui tombent, placard tout noir, givre, sable sans terreau. L'enfant touche ce qui lui manque (4 gros boutons).
// Bonne réponse : la plante se remet et grandit. Erreur : toujours expliquée (« trop d'eau n'aide pas »), puis on
// réessaie. Pas de chrono, pas de vies. À la fin, la plante fleurit.
const ORDRE = ['eau', 'lumiere', 'chaleur', 'terreau'];
const CAS = {
  eau: {
    indice: 'Sa terre est toute sèche et ses feuilles tombent. Que lui faut-il ?',
    besoin: "Sa terre est sèche : il lui faut de l'eau.",
    fait: "Ses racines puisent l'eau dans la terre : elle se redresse !",
  },
  lumiere: {
    indice: 'Elle est enfermée dans un placard tout noir. Ses feuilles jaunissent. Que lui faut-il ?',
    besoin: 'Dans le noir, ses feuilles ne fabriquent pas sa nourriture : il lui faut de la lumière.',
    fait: 'À la lumière, ses feuilles fabriquent sa nourriture.',
  },
  chaleur: {
    indice: 'Il gèle dehors ! Du givre couvre ses feuilles. Que lui faut-il ?',
    besoin: 'Le gel abîme les plantes : il faut la mettre au chaud.',
    fait: "À l'abri du gel, elle ne s'abîme plus.",
  },
  terreau: {
    indice: 'Elle pousse dans du sable gris, sans terreau. Elle reste pâle. Que lui faut-il ?',
    besoin: 'Le sable a très peu de sels minéraux : il lui faut du terreau.',
    fait: 'Le terreau apporte des sels minéraux à ses racines.',
  },
};
/** Pourquoi le choix de l'enfant n'aide pas, dans la situation du jour. */
const raison = (choix, cas) => {
  if (choix === 'eau') return "Elle a déjà assez d'eau : trop d'eau n'aide pas.";
  if (choix === 'lumiere') return 'Elle a déjà de la lumière.';
  if (choix === 'chaleur') return 'Il fait déjà assez doux pour elle.';
  return cas === 'eau' ? 'Son terreau est bon, mais il est tout sec.' : 'Sa terre est déjà bonne.';
};
const MANCHES = 8;
const IDEE = "Une plante est vivante. Pour grandir, elle a besoin d'eau, de lumière, d'air, d'une bonne température et d'une bonne terre.";
const FIN = 'Eau, lumière, air, chaleur et bonne terre : ta plante a fleuri !';
const nb = (t) => t.replace(/ ([:!?;])/g, '\u00a0$1');

export default {
  id: 'jardinier-plante',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 2.4, 8], [0.1, 1.5, 0]], couche: [[0, 2.6, 8.5], [0, 1.6, 0]] });

    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
    const boite = (l, h, p, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(l, h, p), m); o.castShadow = true; o.receiveShadow = true; return o; };
    const PX = 0.85, PZ = 0;
    const CIEL = new THREE.Color('#bfe6ff');
    const COUL = { vert: '#2E8B57', fane: '#8FA65A', jaune: '#D9C24A', givre: '#D6E9F2', pale: '#B5D48F', mouille: '#5A3A22', sec: '#D8B47A', sable: '#BDB6A8', froid: '#cdd8e3' };
    const teinte = (couleur, hex, d = 0.8) => { const c = new THREE.Color(hex); return api.tween(couleur, { r: c.r, g: c.g, b: c.b }, d, 'entreeSortie'); };
    const disque = (r, couleur, y, opts = {}) => {
      const m = new THREE.Mesh(new THREE.CircleGeometry(r, 36), new THREE.MeshLambertMaterial({ color: couleur, ...opts }));
      m.rotation.set(-Math.PI / 2, 0, 0);
      m.position.set(PX, y, PZ);
      m.receiveShadow = true;
      scene.add(m);
      return m;
    };

    // ---------- décor : clôture du jardin, parterre, soleil
    const blanc = mat('#FFF8EC');
    for (let x = -2.8; x <= 2.81; x += 0.45) { const p = boite(0.1, 0.8, 0.06, blanc); p.position.set(x, 0.4, -2.4); scene.add(p); }
    for (const y of [0.3, 0.62]) { const r = boite(5.8, 0.07, 0.04, blanc); r.position.set(0, y, -2.43); scene.add(r); }
    disque(0.95, '#9C6B43', 0.012);
    const neigeSol = disque(1.15, '#FFFFFF', 0.016);
    neigeSol.visible = false;
    const flaque = disque(1, '#4A90D9', 0.02, { transparent: true, opacity: 0.6 });
    flaque.visible = false;

    const soleil = new THREE.Group();
    const or = new THREE.MeshBasicMaterial({ color: '#F2B33D' });
    soleil.add(new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 16), or));
    for (let i = 0; i < 8; i++) {
      const r = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.07, 0.05), or);
      const a = (i / 8) * Math.PI * 2;
      r.position.set(Math.cos(a) * 0.65, Math.sin(a) * 0.65, 0);
      r.rotation.set(0, 0, a);
      soleil.add(r);
    }
    soleil.position.set(-0.3, 2.9, -3);
    scene.add(soleil);

    // ---------- la plante en pot
    const plante = new THREE.Group();
    plante.position.set(PX, 0, PZ);
    scene.add(plante);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.32, 0.56, 28), mat('#C8683A'));
    pot.position.set(0, 0.28, 0);
    pot.castShadow = true;
    const bord = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.1, 28), mat('#B65A2E'));
    bord.position.set(0, 0.57, 0);
    const solMat = mat(COUL.mouille);
    const sol = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.03, 28), solMat);
    sol.position.set(0, 0.635, 0);
    plante.add(pot, bord, sol);

    const fissures = new THREE.Group();
    const fissureMat = mat('#7A5A33');
    for (let i = 0; i < 5; i++) {
      const f = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.012, 0.025), fissureMat);
      const a = i * 1.25;
      f.position.set(Math.cos(a) * 0.2, 0.656, Math.sin(a) * 0.2);
      f.rotation.set(0, a + 0.6, 0);
      fissures.add(f);
    }
    fissures.visible = false;
    const cailloux = new THREE.Group();
    const caillouMat = mat('#8E8A82');
    for (let i = 0; i < 9; i++) {
      const c = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), caillouMat);
      const a = i * 2.4, r = 0.12 + (i % 3) * 0.1;
      c.position.set(Math.cos(a) * r, 0.66, Math.sin(a) * r);
      c.scale.set(1, 0.6, 1);
      cailloux.add(c);
    }
    cailloux.visible = false;
    plante.add(fissures, cailloux);

    const tigeGeo = new THREE.CylinderGeometry(0.045, 0.065, 1, 10);
    tigeGeo.translate(0, 0.5, 0);
    const tige = new THREE.Mesh(tigeGeo, mat('#3E8E41'));
    tige.position.set(0, 0.64, 0);
    tige.castShadow = true;
    plante.add(tige);

    const feuilleMat = mat(COUL.vert);
    const feuilleGeo = new THREE.SphereGeometry(1, 16, 10);
    const paires = [];
    for (let i = 0; i < 5; i++) {
      const p = new THREE.Group();
      p.rotation.set(0, i * 1.15, 0);
      const cotes = [1, -1].map((s) => {
        const piv = new THREE.Group();
        const m = new THREE.Mesh(feuilleGeo, feuilleMat);
        m.position.set(0.28 * s, 0, 0);
        m.scale.set(0.3, 0.045, 0.14);
        m.castShadow = true;
        piv.add(m);
        p.add(piv);
        return piv;
      });
      p.userData.cotes = cotes;
      p.scale.setScalar(i < 2 ? 1 : 0.01);
      plante.add(p);
      paires.push(p);
    }
    const bouton = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), mat('#3E8E41'));
    bouton.scale.set(1, 1.5, 1);
    const fleur = new THREE.Group();
    fleur.add(new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 10), mat('#F2B33D')));
    const petaleMat = mat('#7754BC');
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const pe = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), petaleMat);
      pe.position.set(Math.cos(a) * 0.17, Math.sin(a) * 0.17, -0.02);
      pe.rotation.set(0, 0, a);
      pe.scale.set(0.12, 0.07, 0.03);
      fleur.add(pe);
    }
    fleur.scale.setScalar(0.01);
    fleur.visible = false;
    plante.add(bouton, fleur);

    // ---------- placard (lumière), cloche (abri du gel), neige, thermomètre
    const placard = new THREE.Group();
    const bois = mat('#6B4A33'), noir = mat('#2a211c');
    const H = 3.0;
    const fond = boite(1.6, H, 0.08, noir); fond.position.set(0, H / 2, -0.6);
    const cg = boite(0.1, H, 1.25, bois); cg.position.set(-0.8, H / 2, 0);
    const cd = boite(0.1, H, 1.25, bois); cd.position.set(0.8, H / 2, 0);
    const toit = boite(1.7, 0.1, 1.25, bois); toit.position.set(0, H, 0);
    placard.add(fond, cg, cd, toit);
    for (const s of [1, -1]) {
      const piv = new THREE.Group();
      piv.position.set(0.8 * s, 0, 0.6);
      const porte = boite(0.8, H, 0.06, bois);
      porte.position.set(-0.4 * s, H / 2, 0);
      piv.add(porte);
      piv.rotation.set(0, 1.6 * s, 0);
      placard.add(piv);
    }
    placard.position.set(PX, 7, PZ);
    placard.visible = false;
    scene.add(placard);

    const cloche = new THREE.Mesh(
      new THREE.SphereGeometry(0.85, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshLambertMaterial({ color: '#DDF1FA', transparent: true, opacity: 0.35, depthWrite: false }),
    );
    cloche.position.set(PX, 6, PZ);
    cloche.visible = false;
    scene.add(cloche);

    const neige = new THREE.Group();
    const flocons = [];
    const flocMat = new THREE.MeshBasicMaterial({ color: '#FFFFFF' });
    const flocGeo = new THREE.SphereGeometry(0.045, 6, 5);
    for (let i = 0; i < 40; i++) {
      const f = new THREE.Mesh(flocGeo, flocMat);
      f.position.set(-2.3 + Math.random() * 4.6, Math.random() * 4.5, -1.5 + Math.random() * 3);
      neige.add(f);
      flocons.push(f);
    }
    neige.visible = false;
    scene.add(neige);

    const thermo = new THREE.Group();
    const piquet = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.2, 8), bois);
    piquet.position.set(0, 0.1, 0);
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.0, 14), mat('#FFFFFF'));
    tube.position.set(0, 0.75, 0);
    const rouge = mat('#C0392B');
    const bulbe = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10), rouge);
    bulbe.position.set(0, 0.25, 0);
    const colGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.95, 10);
    colGeo.translate(0, 0.475, 0);
    const colonne = new THREE.Mesh(colGeo, rouge);
    colonne.position.set(0, 0.27, 0.04);
    colonne.scale.set(1, 0.1, 1);
    thermo.add(piquet, tube, bulbe, colonne);
    thermo.position.set(1.95, 0, -0.4);
    thermo.visible = false;
    scene.add(thermo);

    // ---------- Renardeau et un petit compagnon
    renard.groupe.position.set(-1.45, 0, 0.5);
    renard.groupe.scale.setScalar(0.85);
    renard.groupe.rotation.set(0, 0.45, 0);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    const ami = await api.animal('poussin', { taille: 0.4, position: [-0.3, 0, 1.6], tourne: 0.3, toucher: true });

    // ---------- état
    const vue = { h: 0.7, droop: 0 };
    let niveau = 0, manche = -1, juste = 0, erreurs = 0, essai = 0, ouvert = false, fini = false, temps = 0;
    let tirage;
    do { tirage = api.melanger([...ORDRE, ...ORDRE]); } while (tirage.some((c, i) => i > 0 && c === tirage[i - 1]));

    const exposer = () => {
      window.__jardinier = { ouvert, manche, essai, fini, bon: ouvert ? ORDRE.indexOf(tirage[manche]) : -1 };
    };
    const sommet = () => new THREE.Vector3(PX, 0.64 + vue.h, PZ + 0.3);

    const pleuvoir = (couleur, n) => {
      const g = new THREE.SphereGeometry(0.05, 8, 6);
      const m = new THREE.MeshBasicMaterial({ color: couleur });
      for (let i = 0; i < n; i++) {
        api.apres(i * 0.05, () => {
          const d = new THREE.Mesh(g, m);
          const a = Math.random() * Math.PI * 2, r = Math.random() * 0.32;
          d.position.set(PX + Math.cos(a) * r, 2.1, PZ + Math.sin(a) * r);
          d.scale.set(1, 1.6, 1);
          scene.add(d);
          api.tween(d.position, { y: 0.67 }, 0.45, 'entreeSortie').then(() => scene.remove(d));
        });
      }
    };

    /** Montre le problème du jour. */
    const montrer = async (cas) => {
      thermo.visible = false;
      if (cas === 'eau') {
        teinte(solMat.color, COUL.sec);
        fissures.visible = true;
        api.tween(vue, { droop: 1 }, 0.9, 'entreeSortie');
        teinte(feuilleMat.color, COUL.fane);
      } else if (cas === 'lumiere') {
        placard.position.set(PX, 6, PZ);
        placard.visible = true;
        api.tween(placard.position, { y: 0 }, 0.8, 'sortie');
        teinte(feuilleMat.color, COUL.jaune, 1.2);
      } else if (cas === 'chaleur') {
        neige.visible = true;
        neigeSol.visible = true;
        neigeSol.scale.set(0.01, 0.01, 0.01);
        api.tween(neigeSol.scale, { x: 1, y: 1, z: 1 }, 0.8, 'sortie');
        teinte(scene.background, COUL.froid);
        colonne.scale.set(1, 0.1, 1);
        thermo.visible = true;
        teinte(feuilleMat.color, COUL.givre);
      } else {
        teinte(solMat.color, COUL.sable);
        cailloux.visible = true;
        teinte(feuilleMat.color, COUL.pale);
      }
      await api.attendre(0.9);
    };

    /** La bonne aide : la plante se remet, puis grandit d'un cran. */
    const reparer = async (cas) => {
      if (cas === 'eau') {
        pleuvoir('#4A90D9', 14);
        await api.attendre(0.6);
        fissures.visible = false;
        teinte(solMat.color, COUL.mouille);
        api.tween(vue, { droop: 0 }, 0.8, 'rebond');
        teinte(feuilleMat.color, COUL.vert);
      } else if (cas === 'lumiere') {
        await api.tween(placard.position, { y: 7 }, 0.9, 'entreeSortie');
        placard.visible = false;
        teinte(feuilleMat.color, COUL.vert, 1);
      } else if (cas === 'chaleur') {
        cloche.scale.set(1, (0.64 + vue.h + 0.35) / 0.85, 1);
        cloche.position.set(PX, 5, PZ);
        cloche.visible = true;
        await api.tween(cloche.position, { y: 0 }, 0.6, 'sortie');
        neige.visible = false;
        api.tween(neigeSol.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.8).then(() => { neigeSol.visible = false; });
        teinte(scene.background, '#bfe6ff', 1);
        teinte(feuilleMat.color, COUL.vert, 1);
        api.tween(colonne.scale, { y: 0.75 }, 1);
        api.apres(2.2, () => api.tween(cloche.position, { y: 5 }, 0.6, 'entreeSortie').then(() => { cloche.visible = false; }));
      } else {
        pleuvoir('#6B4423', 18);
        await api.attendre(0.6);
        cailloux.visible = false;
        teinte(solMat.color, COUL.mouille);
        teinte(feuilleMat.color, COUL.vert);
      }
      await api.attendre(0.7);
      niveau++;
      api.tween(vue, { h: 0.7 + niveau * 0.15 }, 0.8, 'rebond');
      api.etinceler(sommet());
    };

    /** Trop d'eau : ça déborde, sans rien arranger. */
    const deborder = async () => {
      pleuvoir('#4A90D9', 12);
      flaque.scale.set(0.3, 0.3, 0.3);
      flaque.visible = true;
      await api.attendre(0.6);
      await api.tween(flaque.scale, { x: 1, y: 1, z: 1 }, 0.7, 'sortie');
      api.apres(2.4, () => api.tween(flaque.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.6).then(() => { flaque.visible = false; }));
    };
    const secouer = () => api.tween(plante.rotation, { z: 0.08 }, 0.12, 'sortie').then(() => api.tween(plante.rotation, { z: 0 }, 0.6, 'elastique'));

    const finir = () => {
      fini = true;
      ouvert = false;
      exposer();
      api.boutons([]);
      hud.consigne('');
      bouton.visible = false;
      fleur.visible = true;
      api.tween(fleur.scale, { x: 1.3, y: 1.3, z: 1.3 }, 1.0, 'elastique');
      api.etinceler(sommet(), '#7754BC');
      hud.question(nb(FIN));
      api.dire(FIN);
      api.jouer(juste >= 4 ? 'Victory_Cheer' : 'Motivational_Cheer');
      ami?.jouer('Danse');
      api.terminer(juste >= 7 ? 3 : juste >= 4 ? 2 : 1, FIN);
    };

    const nouvelle = async () => {
      manche++;
      if (manche >= MANCHES) return finir();
      erreurs = 0;
      const cas = tirage[manche];
      hud.consigne(nb(`Jour ${manche + 1} / ${MANCHES} : que lui manque-t-il ?`));
      await montrer(cas);
      hud.question(nb(CAS[cas].indice));
      api.dire(CAS[cas].indice);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      ouvert = true;
      exposer();
    };

    const choisir = async (i) => {
      if (!ouvert || fini) return;
      ouvert = false;
      essai++;
      exposer();
      const cas = tirage[manche], choix = ORDRE[i];
      if (choix === cas) {
        if (erreurs === 0) hud.score(++juste);
        hud.temps((manche + 1) / MANCHES);
        hud.bandeau(erreurs === 0 ? 'Bravo !' : 'Bien joué !', '#2E8B57', 1000);
        hud.question(nb(CAS[cas].fait));
        api.dire(`Bravo ! ${CAS[cas].fait}`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        ami?.reagir(true);
        await reparer(cas);
        api.apres(3.2, nouvelle);
      } else {
        erreurs++;
        const ex = `${raison(choix, cas)} ${CAS[cas].besoin}`;
        hud.bandeau('Pas tout à fait', '#C0392B', 1500);
        hud.question(nb(ex));
        api.dire(ex);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        ami?.reagir(false);
        if (choix === 'eau') await deborder(); else secouer();
        await api.attendre(4);
        if (fini) return;
        hud.question(nb(CAS[cas].indice));
        ouvert = true;
        exposer();
      }
    };

    api.boutons([
      { html: '💧 Eau', classe: 'bleu texte', action: () => choisir(0), touche: '1' },
      { html: '☀️ Lumière', classe: 'texte', action: () => choisir(1), touche: '2' },
      { html: '🏠 Au chaud', classe: 'rouge texte', action: () => choisir(2), touche: '3' },
      { html: '🌱 Terreau', classe: 'vert texte', action: () => choisir(3), touche: '4' },
    ]);
    api.touchable(renard.groupe, () => { if (ouvert) { api.dire(CAS[tirage[manche]].indice); api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' }); } });

    hud.consigne('Le petit jardinier');
    hud.question(nb(IDEE));
    hud.temps(0);
    hud.score(0);
    api.dire(IDEE);
    exposer();
    api.apres(6, nouvelle);

    return (dt) => {
      temps += dt;
      tige.scale.set(1, vue.h, 1);
      const s = 0.85 + (vue.h - 0.7) * 0.35;
      const visibles = 2 + Math.floor(niveau / 2);
      paires.forEach((p, i) => {
        p.position.set(0, 0.64 + vue.h * (0.22 + 0.15 * i), 0);
        const cible = i < visibles ? s : 0.01;
        p.scale.setScalar(p.scale.x + (cible - p.scale.x) * Math.min(1, dt * 4));
        const a = 0.5 - vue.droop * 1.25 + Math.sin(temps * 1.5 + i) * 0.04;
        p.userData.cotes[0].rotation.set(0, 0, a);
        p.userData.cotes[1].rotation.set(0, 0, -a);
      });
      bouton.position.set(0, 0.64 + vue.h + 0.05, 0);
      fleur.position.set(0, 0.64 + vue.h + 0.08, 0.05);
      if (neige.visible) for (const f of flocons) f.position.setY(f.position.y < 0.05 ? 4.5 : f.position.y - dt * 0.9);
      soleil.rotation.set(0, 0, temps * 0.3);
    };
  },
};
