import { decorApprentissage } from '../decor-apprentissages-studio.js';
// jeux/jardinier-plante.js
// Jeu — Le petit jardinier (biologie, après la leçon « Les besoins d'une plante »).
// Une plante dessinée en code (pot, tige, feuilles, fleur) montre un indice : terre sèche et craquelée, placard sombre,
// gel et neige, sable pauvre. L'enfant donne ce qui lui manque avec un des 4 gros boutons (eau, lumière, chaleur,
// engrais). Piège : une terre déjà trempée (trop d'eau n'aide pas, les racines ont aussi besoin d'air). Une manche
// reprend l'expérience de la leçon : deux plantes pareilles, une seule arrosée. Pas de chrono, pas de vies.
// Aucun personnage ni animal dessiné en code : la plante, le pot, le placard, l'arrosoir sont des formes simples.

const BESOINS = [
  { id: 'eau', html: "💧 De l'eau", classe: 'bleu texte', nom: "de l'eau", touche: '1' },
  { id: 'lumiere', html: '☀️ Lumière', classe: 'texte', nom: 'de la lumière', touche: '2' },
  { id: 'chaleur', html: '🌡️ Chaleur', classe: 'rouge texte', nom: 'de la chaleur', touche: '3' },
  { id: 'engrais', html: '🌱 Engrais', classe: 'vert texte', nom: "de l'engrais", touche: '4' },
];

const MANQUE = {
  eau: "Il lui manquait de l'eau : sa terre était toute sèche, alors elle se fanait.",
  lumiere: 'Il lui manquait de la lumière : dans le noir, ses feuilles ne fabriquent pas sa nourriture.',
  chaleur: 'Il lui fallait de la chaleur : le gel abîme beaucoup de plantes.',
  engrais: "Il lui manquait des sels minéraux : l'engrais en apporte à la terre.",
};

const BRAVO_LUMIERE = 'Bravo ! Grâce à la lumière, ses feuilles fabriquent sa nourriture.';
const BRAVO_ENGRAIS = "Bravo ! L'engrais apporte des sels minéraux. Ses racines les puisent dans la terre.";

const SITUATIONS = {
  soif: {
    besoin: 'eau', etat: 'fane', terre: 'sec', fissures: true, soleil: true,
    indice: 'Sa terre est sèche et craquelée. Ses feuilles tombent.',
    bravo: "Bravo ! Ses racines puisent l'eau dans la terre. Sans eau, une plante se fane.",
  },
  placard: {
    besoin: 'lumiere', etat: 'jaune', placard: true,
    indice: "On l'a oubliée dans un placard. Elle jaunit et pousse mal.",
    bravo: BRAVO_LUMIERE,
  },
  placardTrempe: {
    besoin: 'lumiere', etat: 'jaune', placard: true, trempe: true, terre: 'trempe',
    indice: 'Elle est dans un placard. Sa terre est déjà trempée, et elle jaunit.',
    bravo: BRAVO_LUMIERE,
  },
  gel: {
    besoin: 'chaleur', etat: 'gele', gel: true,
    indice: 'Il gèle dehors. Ses feuilles sont abîmées par le froid.',
    bravo: "Bravo ! À l'abri, il fait plus doux. Le gel abîme beaucoup de plantes.",
  },
  sable: {
    besoin: 'engrais', etat: 'pale', terre: 'sable', soleil: true,
    indice: "Elle a de l'eau et du soleil, mais sa terre est un sable pauvre. Elle reste pâle et petite.",
    bravo: BRAVO_ENGRAIS,
  },
  sableTrempe: {
    besoin: 'engrais', etat: 'pale', terre: 'sableMouille', trempe: true, soleil: true,
    indice: 'Son sable pauvre est déjà trempé. Elle reste pâle et toute petite.',
    bravo: BRAVO_ENGRAIS,
  },
  comparaison: {
    besoin: 'eau', etat: 'fane', terre: 'sec', fissures: true, soleil: true, jumelle: true,
    indice: "L'expérience : deux plantes pareilles. Pendant une semaine, on arrose celle de gauche, pas l'autre. Que manque-t-il à celle de droite ?",
    bravo: "Bravo ! Seule la plante arrosée a bien poussé : une plante a besoin d'eau.",
    erreur: "Il lui manquait de l'eau : seule la plante arrosée a bien poussé.",
  },
};

const ETATS = {
  bien: { couleur: '#3aa565', angle: 0.4, feuille: 1, penche: 0, tx: 1, ty: 1, fleur: 1 },
  fane: { couleur: '#9c9a3e', angle: -1.0, feuille: 0.95, penche: 0.5, tx: 1, ty: 0.9, fleur: 0.35 },
  jaune: { couleur: '#d9c94c', angle: -0.25, feuille: 0.7, penche: 0.15, tx: 0.75, ty: 1.12, fleur: 0.25 },
  gele: { couleur: '#4c7a80', angle: -0.7, feuille: 0.9, penche: 0.25, tx: 1, ty: 0.9, fleur: 0.3 },
  pale: { couleur: '#bcd690', angle: 0.15, feuille: 0.6, penche: 0, tx: 0.8, ty: 0.65, fleur: 0.2 },
};

const TERRES = { normale: '#6b4429', sec: '#b98a5a', trempe: '#3e2716', sable: '#d8cfae', sableMouille: '#b3a682', riche: '#5a3820' };

const N = 8;
const ECH = 1.3;
const IDEE = "Une plante est vivante : elle a besoin d'eau, de lumière, d'air et d'une bonne température pour grandir.";

export default {
  id: 'jardinier-plante',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    api.foret(false);
    decorApprentissage(api, 'jardinier-plante');
    api.cadrer({ debout: [[0, 2.0, 6.5], [0, 1.5, 0]], couche: [[0, 2.4, 7.5], [0, 1.4, 0]] });

    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
    const bloc = (geo, c) => {
      const m = new THREE.Mesh(geo, typeof c === 'string' ? mat(c) : c);
      m.castShadow = true;
      m.receiveShadow = true;
      return m;
    };
    const versCouleur = (col, hex, d) => { const c = new THREE.Color(hex); return api.tween(col, { r: c.r, g: c.g, b: c.b }, d); };

    const hemi = scene.children.find((o) => o.isHemisphereLight);
    const dir = scene.children.find((o) => o.isDirectionalLight);
    const hemiI = hemi ? hemi.intensity : 1.5;
    const dirI = dir ? dir.intensity : 2.2;
    const CIEL = '#bfe6ff', CIEL_GEL = '#d6e0ea';

    // ---------- une plante en pot, dessinée en formes simples
    const geoFeuille = new THREE.SphereGeometry(1, 14, 8);
    function creerPlante() {
      const g = new THREE.Group();
      const pot = bloc(new THREE.CylinderGeometry(0.42, 0.3, 0.55, 24), '#C8643B');
      pot.position.set(0, 0.275, 0);
      const bord = bloc(new THREE.CylinderGeometry(0.46, 0.44, 0.1, 24), '#B5552F');
      bord.position.set(0, 0.55, 0);
      const terreMat = mat(TERRES.normale);
      const terre = bloc(new THREE.CylinderGeometry(0.4, 0.4, 0.04, 24), terreMat);
      terre.position.set(0, 0.58, 0);
      const fissures = new THREE.Group();
      for (let i = 0; i < 4; i++) {
        const f = bloc(new THREE.BoxGeometry(0.42, 0.012, 0.025), '#5a3a22');
        f.position.set(Math.cos(i * 1.6) * 0.08, 0, Math.sin(i * 1.6) * 0.08);
        f.rotation.y = i * 0.8 + 0.3;
        fissures.add(f);
      }
      fissures.position.set(0, 0.605, 0);
      const eauMat = new THREE.MeshLambertMaterial({ color: '#5aa7e6', transparent: true, opacity: 0.8 });
      const eauPot = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.41, 0.03, 24), eauMat);
      eauPot.position.set(0, 0.61, 0);
      const flaque = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.01, 28), eauMat);
      flaque.position.set(0, 0.012, 0);
      flaque.scale.set(1, 1, 0.7);

      const tige = new THREE.Group();
      tige.position.set(0, 0.6, 0);
      const tronc = bloc(new THREE.CylinderGeometry(0.035, 0.05, 1.3, 10), '#2E8B57');
      tronc.position.set(0, 0.65, 0);
      tige.add(tronc);
      const feuilleMat = mat(ETATS.bien.couleur);
      const bras = [];
      for (let i = 0; i < 6; i++) {
        const piv = new THREE.Group();
        piv.position.set(0, 0.3 + i * 0.18, 0);
        piv.rotation.y = i * 2.4;
        const b = new THREE.Group();
        const f = bloc(geoFeuille, feuilleMat);
        f.scale.set(0.2, 0.03, 0.09);
        f.position.set(0.2, 0, 0);
        b.add(f);
        piv.add(b);
        tige.add(piv);
        bras.push(b);
      }
      const fleur = new THREE.Group();
      fleur.position.set(0, 1.33, 0);
      fleur.rotation.x = 0.8;
      const coeur = bloc(new THREE.SphereGeometry(0.08, 14, 10), '#F2B33D');
      fleur.add(coeur);
      const petaleMat = mat('#E8731A');
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const p = bloc(geoFeuille, petaleMat);
        p.scale.set(0.11, 0.025, 0.055);
        p.position.set(Math.cos(a) * 0.13, 0, Math.sin(a) * 0.13);
        p.rotation.y = -a;
        fleur.add(p);
      }
      tige.add(fleur);
      g.add(pot, bord, terre, fissures, eauPot, flaque, tige);
      g.scale.setScalar(ECH);
      g.userData = { terreMat, feuilleMat, eauMat, fissures, eauPot, flaque, tige, bras, fleur };
      scene.add(g);
      return g;
    }

    /** Met la plante dans un état (bien, fane, jaune, gele, pale), d'un coup ou en douceur. */
    function appliquer(p, nom, duree = 0) {
      const E = ETATS[nom], u = p.userData;
      if (!duree) {
        u.feuilleMat.color.set(E.couleur);
        for (const b of u.bras) { b.rotation.z = E.angle; b.scale.setScalar(E.feuille); }
        u.tige.rotation.z = E.penche;
        u.tige.scale.set(E.tx, E.ty, E.tx);
        u.fleur.scale.setScalar(E.fleur);
        return Promise.resolve();
      }
      return Promise.all([
        versCouleur(u.feuilleMat.color, E.couleur, duree),
        ...u.bras.map((b) => api.tween(b.rotation, { z: E.angle }, duree, 'elastique')),
        ...u.bras.map((b) => api.tween(b.scale, { x: E.feuille, y: E.feuille, z: E.feuille }, duree)),
        api.tween(u.tige.rotation, { z: E.penche }, duree),
        api.tween(u.tige.scale, { x: E.tx, y: E.ty, z: E.tx }, duree),
        api.tween(u.fleur.scale, { x: E.fleur, y: E.fleur, z: E.fleur }, duree, 'rebond'),
      ]);
    }

    const plante = creerPlante();
    const jumelle = creerPlante();
    jumelle.visible = false;
    jumelle.position.set(-0.35, 0, 0);

    // ---------- décor : soleil, placard, gel, thermomètre, abri, arrosoir, sac d'engrais
    const soleil = new THREE.Group();
    soleil.add(new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 16), new THREE.MeshBasicMaterial({ color: '#F2B33D' })));
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const r = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.28, 0.04), new THREE.MeshBasicMaterial({ color: '#F2B33D' }));
      r.position.set(Math.cos(a) * 0.64, Math.sin(a) * 0.64, 0);
      r.rotation.z = a - Math.PI / 2;
      soleil.add(r);
    }
    soleil.position.set(1.25, 3.0, -2.5);
    scene.add(soleil);

    const placard = new THREE.Group();
    const bois = '#8a5a33';
    const fond = bloc(new THREE.BoxGeometry(1.9, 3.0, 0.08), '#4a3322');
    fond.position.set(0, 1.5, -0.8);
    const cG = bloc(new THREE.BoxGeometry(0.08, 3.0, 1.6), bois);
    cG.position.set(-0.95, 1.5, 0);
    const cD = bloc(new THREE.BoxGeometry(0.08, 3.0, 1.6), bois);
    cD.position.set(0.95, 1.5, 0);
    const dessus = bloc(new THREE.BoxGeometry(1.98, 0.08, 1.6), bois);
    dessus.position.set(0, 3.0, 0);
    const dessous = bloc(new THREE.BoxGeometry(1.98, 0.05, 1.6), bois);
    dessous.position.set(0, 0.025, 0);
    const ombre = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.9, 1.5), new THREE.MeshBasicMaterial({ color: '#10131c', transparent: true, opacity: 0.4, depthWrite: false }));
    ombre.position.set(0, 1.5, 0);
    placard.add(fond, cG, cD, dessus, dessous, ombre);
    placard.visible = false;
    scene.add(placard);

    const givreMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.7, depthWrite: false });
    const givre = new THREE.Mesh(new THREE.PlaneGeometry(14, 12), givreMat);
    givre.rotation.x = -Math.PI / 2;
    givre.position.set(0, 0.015, -2);
    givre.visible = false;
    scene.add(givre);

    const neige = new THREE.Group();
    const geoFlocon = new THREE.SphereGeometry(0.045, 6, 5);
    const matFlocon = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    for (let i = 0; i < 60; i++) {
      const f = new THREE.Mesh(geoFlocon, matFlocon);
      f.position.set(Math.random() * 4.4 - 2.2, Math.random() * 4.5, Math.random() * 4 - 2);
      neige.add(f);
    }
    neige.visible = false;
    scene.add(neige);

    const thermo = new THREE.Group();
    const piquet = bloc(new THREE.BoxGeometry(0.06, 1.2, 0.06), '#8a5a33');
    piquet.position.set(0, 0.6, 0);
    const plaque = bloc(new THREE.BoxGeometry(0.26, 0.9, 0.05), '#FFF8EC');
    plaque.position.set(0, 1.55, 0);
    const colMat = mat('#2864B7');
    const bulbe = bloc(new THREE.SphereGeometry(0.09, 12, 10), colMat);
    bulbe.position.set(0, 1.2, 0.05);
    const colonne = new THREE.Group();
    colonne.position.set(0, 1.2, 0.06);
    const colMesh = bloc(new THREE.CylinderGeometry(0.035, 0.035, 0.7, 10), colMat);
    colMesh.position.set(0, 0.35, 0);
    colonne.add(colMesh);
    thermo.add(piquet, plaque, bulbe, colonne);
    thermo.position.set(1.5, 0, 0.6);
    thermo.visible = false;
    scene.add(thermo);

    const abri = new THREE.Group();
    const verre = new THREE.Mesh(new THREE.BoxGeometry(1.7, 2.9, 1.5), new THREE.MeshLambertMaterial({ color: '#cfeaff', transparent: true, opacity: 0.28, depthWrite: false }));
    verre.position.set(0, 1.45, 0);
    const aretes = new THREE.LineSegments(new THREE.EdgesGeometry(verre.geometry), new THREE.LineBasicMaterial({ color: '#2864B7' }));
    aretes.position.set(0, 1.45, 0);
    abri.add(verre, aretes);
    abri.visible = false;
    scene.add(abri);

    const arrosoir = new THREE.Group();
    const corps = bloc(new THREE.CylinderGeometry(0.2, 0.22, 0.32, 18), '#2864B7');
    const bec = bloc(new THREE.CylinderGeometry(0.03, 0.045, 0.45, 8), '#2864B7');
    bec.position.set(-0.27, 0.06, 0);
    bec.rotation.z = 1.0;
    const anse = bloc(new THREE.TorusGeometry(0.13, 0.025, 6, 16, Math.PI), '#1F5B45');
    anse.position.set(0.05, 0.16, 0);
    arrosoir.add(corps, bec, anse);
    arrosoir.visible = false;
    scene.add(arrosoir);

    const sac = new THREE.Group();
    const toile = bloc(new THREE.BoxGeometry(0.32, 0.42, 0.18), '#8a5a33');
    const bande = bloc(new THREE.BoxGeometry(0.33, 0.12, 0.19), '#2E8B57');
    sac.add(toile, bande);
    sac.visible = false;
    scene.add(sac);

    /** Une goutte (ou un grain) qui tombe d'un point à un autre. */
    const tomber = (de, vers, couleur, r = 0.05) => {
      const g = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), new THREE.MeshBasicMaterial({ color: couleur }));
      g.position.copy(de);
      scene.add(g);
      api.tween(g.position, { x: vers.x, y: vers.y, z: vers.z }, 0.45, 'lineaire').then(() => scene.remove(g));
    };

    // ---------- Renardeau, en retrait à gauche
    renard.groupe.position.set(-1.5, 0, -1.4);
    renard.groupe.scale.setScalar(0.85);
    renard.groupe.rotation.y = 0.4;
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });

    // ---------- partie
    const tirage = api.melanger(['soif', 'placard', 'gel', 'sable', 'placardTrempe', 'sableTrempe', 'comparaison', ['soif', 'gel', 'placard'][api.hasard(3)]]);
    const piege = (k) => k.endsWith('Trempe') || k === 'comparaison';
    if (piege(tirage[0])) { const j = tirage.findIndex((k) => !piege(k)); [tirage[0], tirage[j]] = [tirage[j], tirage[0]]; }
    for (let i = 1; i < tirage.length - 1; i++) if (tirage[i] === tirage[i - 1]) [tirage[i], tirage[i + 1]] = [tirage[i + 1], tirage[i]];

    let manche = -1, juste = 0, ouvert = false, fini = false, temps = 0, erreur=false;
    const exposer = () => {
      const s = manche >= 0 && manche < N ? SITUATIONS[tirage[manche]] : null;
      window.__jardinier = {
        ouvert, fini, manche, erreur,
        situation: s ? tirage[manche] : null,
        bon: ouvert && s ? BESOINS.findIndex((b) => b.id === s.besoin) : -1,
      };
    };

    const redire = () => {
      const s = SITUATIONS[tirage[manche]];
      if (!ouvert || !s) return;
      api.dire(s.jumelle ? s.indice : `${s.indice} Que lui manque-t-il ?`);
      api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' });
    };
    api.touchable(renard.groupe, redire);
    api.touchable(plante, redire);

    api.boutons(BESOINS.map((b, k) => ({ html: b.html, classe: b.classe, touche: b.touche, action: () => choisir(k) })));

    /** Prépare le décor et l'état de la plante pour une situation. */
    const preparer = async (s) => {
      await Promise.all([
        api.tween(plante.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.3, 'entreeSortie'),
        jumelle.visible ? api.tween(jumelle.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.3, 'entreeSortie') : null,
      ]);
      const px = s.jumelle ? 1.0 : 0.3;
      plante.position.set(px, 0, 0);
      placard.position.set(px, 0, 0);
      placard.visible = !!s.placard;
      if (hemi) hemi.intensity = s.placard ? hemiI * 0.55 : hemiI;
      if (dir) dir.intensity = s.placard ? dirI * 0.4 : dirI;
      soleil.visible = !!s.soleil;
      soleil.scale.setScalar(1);
      neige.visible = givre.visible = thermo.visible = !!s.gel;
      givreMat.opacity = 0.7;
      colonne.scale.set(1, 0.15, 1);
      colMat.color.set('#2864B7');
      scene.background.set(s.gel ? CIEL_GEL : CIEL);
      abri.visible = arrosoir.visible = sac.visible = false;
      const u = plante.userData;
      u.fissures.visible = !!s.fissures;
      u.eauPot.visible = u.flaque.visible = !!s.trempe;
      u.flaque.scale.set(1, 1, 0.7);
      u.eauMat.opacity = 0.8;
      u.terreMat.color.set(TERRES[s.terre || 'normale']);
      void appliquer(plante, s.etat, 0);
      jumelle.visible = !!s.jumelle;
      if (s.jumelle) {
        const w = jumelle.userData;
        w.fissures.visible = w.eauPot.visible = w.flaque.visible = false;
        w.terreMat.color.set(TERRES.normale);
        void appliquer(jumelle, 'bien', 0);
        jumelle.scale.setScalar(0.01);
      }
      await Promise.all([
        api.tween(plante.scale, { x: ECH, y: ECH, z: ECH }, 0.6, 'rebond'),
        s.jumelle ? api.tween(jumelle.scale, { x: ECH, y: ECH, z: ECH }, 0.6, 'rebond') : null,
      ]);
    };

    /** On donne à la plante ce qui lui manquait, et elle reprend des forces. */
    const reparer = async (s) => {
      const px = plante.position.x;
      const u = plante.userData;
      const ax = Math.min(px + 0.7, 1.3);
      if (s.besoin === 'eau') {
        arrosoir.position.set(ax, 2.3, 0.4);
        arrosoir.rotation.z = 0;
        arrosoir.scale.setScalar(0.01);
        arrosoir.visible = true;
        await api.tween(arrosoir.scale, { x: 1, y: 1, z: 1 }, 0.35, 'rebond');
        await api.tween(arrosoir.rotation, { z: 0.7 }, 0.35);
        for (let i = 0; i < 10; i++) {
          api.apres(i * 0.08, () => tomber(new THREE.Vector3(ax - 0.47, 2.14, 0.4), new THREE.Vector3(px - 0.15 + Math.random() * 0.35, 0.8, 0.1), '#5aa7e6'));
        }
        versCouleur(u.terreMat.color, TERRES.normale, 1.0);
        api.apres(0.5, () => { u.fissures.visible = false; });
        await api.attendre(1.0);
        await api.tween(arrosoir.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.3);
        arrosoir.visible = false;
      } else if (s.besoin === 'lumiere') {
        await api.tween(placard.position, { y: 6 }, 0.9, 'entreeSortie');
        placard.visible = false;
        if (hemi) api.tween(hemi, { intensity: hemiI }, 0.6);
        if (dir) api.tween(dir, { intensity: dirI }, 0.6);
        soleil.visible = true;
        soleil.scale.setScalar(0.01);
        await api.tween(soleil.scale, { x: 1, y: 1, z: 1 }, 0.6, 'rebond');
      } else if (s.besoin === 'chaleur') {
        abri.position.set(px, 6, 0);
        abri.visible = true;
        versCouleur(scene.background, CIEL, 1.2);
        await api.tween(abri.position, { y: 0 }, 0.8, 'rebond');
        neige.visible = false;
        colMat.color.set('#C0392B');
        api.tween(colonne.scale, { y: 0.75 }, 0.8);
        await api.tween(givreMat, { opacity: 0 }, 0.8);
        givre.visible = false;
      } else {
        sac.position.set(ax, 2.0, 0.4);
        sac.rotation.z = 0;
        sac.scale.setScalar(0.01);
        sac.visible = true;
        await api.tween(sac.scale, { x: 1, y: 1, z: 1 }, 0.35, 'rebond');
        await api.tween(sac.rotation, { z: 1.2 }, 0.35);
        for (let i = 0; i < 12; i++) {
          api.apres(i * 0.07, () => tomber(new THREE.Vector3(ax - 0.2, 2.08, 0.4), new THREE.Vector3(px - 0.2 + Math.random() * 0.4, 0.8, 0.1), '#2E8B57', 0.035));
        }
        versCouleur(u.terreMat.color, TERRES.riche, 1.0);
        await api.attendre(1.0);
        await api.tween(sac.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.3);
        sac.visible = false;
      }
      if (s.trempe) {
        // l'eau en trop s'écoule peu à peu
        api.tween(u.flaque.scale, { x: 0.01, z: 0.01 }, 1.2).then(() => { u.flaque.visible = false; });
        api.tween(u.eauMat, { opacity: 0 }, 1.2).then(() => { u.eauPot.visible = false; });
      }
      await appliquer(plante, 'bien', 1.0);
      api.etinceler(new THREE.Vector3(px, 2.6, 0.4));
    };

    const finir = () => {
      fini = true;
      ouvert = false;
      exposer();
      api.boutons([]);
      hud.consigne('');
      const s = juste > 1 ? 's' : '';
      const phrase = `${juste} plante${s} soignée${s} du premier coup sur ${N}. Eau, lumière, air et chaleur : une plante en a besoin pour grandir !`;
      hud.question(phrase);
      api.dire(phrase);
      api.jouer(juste >= 4 ? 'Victory_Cheer' : 'Motivational_Cheer');
      api.terminer(juste >= 7 ? 3 : juste >= 4 ? 2 : 1, phrase);
    };

    const nouvelle = async () => {
      manche++; erreur=false;
      if (manche >= N) return finir();
      const s = SITUATIONS[tirage[manche]];
      hud.consigne(`Plante ${manche + 1} / ${N} : que lui manque-t-il ?`);
      hud.question(s.indice);
      await preparer(s);
      api.dire(s.jumelle ? s.indice : `${s.indice} Que lui manque-t-il ?`);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      await api.attendre(0.4);
      ouvert = true;
      exposer();
    };

    const choisir = async (k) => {
      if (!ouvert || fini) return;
      ouvert = false;
      exposer();
      const s = SITUATIONS[tirage[manche]];
      const b = BESOINS[k];
      hud.temps((manche + 1) / N);
      if (b.id === s.besoin) {
        if(!erreur) hud.score(++juste);
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        hud.question(s.bravo);
        api.dire(s.bravo);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        await reparer(s);
        await api.attendre(2.6);
      } else {
        const bon = BESOINS.find((x) => x.id === s.besoin);
        const debut = s.trempe && b.id === 'eau'
          ? "Sa terre est déjà trempée. Trop d'eau n'aide pas : ses racines ont aussi besoin d'air. "
          : `Pas tout à fait : ce n'était pas ${b.nom}. `;
        const texte = debut + (s.erreur || MANQUE[s.besoin]);
        hud.bandeau(`Il fallait ${bon.nom}`, '#C0392B', 2200);
        hud.question(texte);
        api.dire(texte);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        erreur=true;await api.attendre(3);hud.question(s.indice);ouvert=true;exposer();return;
      }
      void nouvelle();
    };

    // présentation : une belle plante au soleil
    hud.score(0);
    hud.temps(0);
    hud.consigne('Le petit jardinier');
    hud.question(IDEE);
    scene.background.set(CIEL);
    void appliquer(plante, 'bien', 0);
    plante.userData.fissures.visible = plante.userData.eauPot.visible = plante.userData.flaque.visible = false;
    api.dire(`Le petit jardinier ! ${IDEE} Regarde l'indice, puis donne à ta plante ce qui lui manque.`);
    exposer();
    api.apres(7, nouvelle);

    return (dt) => {
      temps += dt;
      soleil.rotation.z += dt * 0.3;
      plante.rotation.y = Math.sin(temps * 0.8) * 0.1;
      jumelle.rotation.y = Math.sin(temps * 0.8 + 1) * 0.1;
      if (neige.visible) {
        for (const f of neige.children) {
          f.position.y -= dt * 0.9;
          if (f.position.y < 0) f.position.y += 4.5;
        }
      }
    };
  },
};
