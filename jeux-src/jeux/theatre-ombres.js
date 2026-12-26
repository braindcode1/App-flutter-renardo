// jeux/theatre-ombres.js
// Jeu — Le théâtre d'ombres (Terre et espace, leçon « Comment se forme une ombre ? »).
// Une lampe sur un rail, un objet opaque sur une tige et un écran. L'enfant approche ou éloigne la lampe
// pour que l'ombre portée ait la taille demandée. La taille de l'ombre est calculée par le code :
// l'objet est à D mètres de l'écran et la lampe à d mètres de l'objet, donc l'ombre est (d + D) / d fois plus
// grande que l'objet. Plus la lampe est près, plus l'ombre est grande. Pas de chrono, pas de vies.
import { decorTheatre } from '../decor-exploration-studio.js';
const CRANS = [0.7, 0.95, 1.3, 1.75, 2.3]; // distance lampe–objet (m), du plus près au plus loin
const D = 2.0; // distance objet–écran (m)
const YC = 1.65; // hauteur de la lampe et du centre de l'objet
const MANCHES = 8;
const TYPES = ['cadre', 'cadre', 'grande', 'cadre', 'cadre', 'petite', 'cadre', 'cadre'];
const OBJETS = ['etoile', 'pomme', 'champignon', 'papillon', 'poisson', 'gobelet', 'lampion', 'coccinelle'];
const IDEE = "Pour faire une ombre, il faut une lumière, un objet et un écran. Plus la lampe est près de l'objet, plus l'ombre est grande\u00a0!";
const FAITS = [
  "Plus la lampe est près de l'objet, plus l'ombre est grande.",
  "L'objet arrête la lumière\u00a0: derrière lui, c'est l'ombre portée.",
  "L'ombre est toujours du côté opposé à la lampe.",
  'Pour une ombre, il faut une lumière, un objet et un écran.',
  "Le côté de l'objet qui n'est pas éclairé, c'est son ombre propre.",
  'Dehors, ton ombre est longue le matin et le soir, quand le Soleil est bas.',
];

export default {
  id: 'theatre-ombres',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    decorTheatre(api);
    api.cadrer({ debout: [[-0.12, 4.2, 7.9], [-0.12, 1.4, -0.6]], couche: [[0.1, 3.6, 8.8], [0.1, 1.5, -0.6]] });
    await api.chargerObjets(OBJETS, 0.42);

    const basic = (c) => new THREE.MeshBasicMaterial({ color: c });
    const lambert = (c) => new THREE.MeshLambertMaterial({ color: c });
    const matOmbre = basic('#1D2533');
    const matFantome = basic('#F6CFA4');
    const matCadre = basic('#E8731A');

    // le banc du théâtre : lampe → objet → écran, tourné pour que la lampe ne cache pas l'objet
    const banc = new THREE.Group();
    banc.position.set(-0.35, 0, -0.3);
    banc.rotation.y = -0.6;
    scene.add(banc);

    // l'écran (face vers la lampe), ses montants et ses barres
    const ecran = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.7, 0.04), basic('#FFF3D6'));
    ecran.position.set(0, YC, -D - 0.02);
    banc.add(ecran);
    for (const x of [-1.45, 1.45]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 3.15, 12), lambert('#1F5B45'));
      p.position.set(x, 1.575, -D - 0.02);
      p.castShadow = true;
      banc.add(p);
    }
    for (const y of [0.25, 3.05]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.1, 0.06), lambert('#1F5B45'));
      b.position.set(0, y, -D - 0.02);
      banc.add(b);
    }

    // le rail de la lampe et ses crans
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.04, 2.0), lambert('#8A5A33'));
    rail.position.set(0, 0.02, 1.45);
    rail.receiveShadow = true;
    banc.add(rail);
    for (const d of CRANS) {
      const c = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.05, 0.04), basic('#F2B33D'));
      c.position.set(0, 0.03, d);
      banc.add(c);
    }

    // le pied et la tige qui tiennent l'objet
    const pied = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.05, 20), lambert('#23324A'));
    pied.position.set(0, 0.025, 0);
    const tige = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1, 10), lambert('#23324A'));
    tige.visible = false;
    banc.add(pied, tige);

    // la lampe : socle, pied, abat-jour orange tourné vers l'objet, ampoule
    const lampe = new THREE.Group();
    const socle = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.08, 20), lambert('#23324A'));
    socle.position.set(0, 0.04, 0);
    const mat = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, YC, 10), lambert('#23324A'));
    mat.position.set(0, YC / 2, 0);
    const abat = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.08, 0.24, 24, 1, true), new THREE.MeshLambertMaterial({ color: '#E8731A', side: THREE.DoubleSide }));
    abat.rotation.x = -Math.PI / 2;
    abat.position.set(0, YC, -0.05);
    const fond = new THREE.Mesh(new THREE.CircleGeometry(0.08, 20), lambert('#E8731A'));
    fond.position.set(0, YC, 0.07);
    const ampoule = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), basic('#FFE07A'));
    ampoule.position.set(0, YC, -0.02);
    const lumiere = new THREE.PointLight('#FFD27A', 3, 4);
    lumiere.position.set(0, YC, -0.15);
    for (const m of [socle, mat, abat]) m.castShadow = true;
    lampe.add(socle, mat, abat, fond, ampoule, lumiere);
    banc.add(lampe);

    // l'ombre de la tige sur l'écran (l'ombre de l'objet est une silhouette aplatie de l'objet)
    const ombreTige = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), matOmbre);
    ombreTige.visible = false;
    banc.add(ombreTige);

    // Renardeau, devant à droite, tourné vers le théâtre
    renard.groupe.position.set(1.0, 0, 2.6);
    renard.groupe.rotation.y = -0.35;
    renard.groupe.scale.setScalar(0.8);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });

    const noms = api.melanger(OBJETS);
    let manche = -1, juste = 0, erreurs = 0, ouvert = false, fini = false;
    let cran = 2, cible = -1, type = 'cadre', lampZ = CRANS[2], nFait = 0, courant = null, consigne = '', aDire = IDEE;

    const exposer = () => {
      window['__theatre-ombres'] = { ouvert, fini, manche, cran, cible, crans: CRANS.length, type,distance:CRANS[cran],rapport:CRANS[cran]?(CRANS[cran]+D)/CRANS[cran]:null };
    };

    /** Copie de l'objet peinte d'une seule couleur (ombre ou modèle à atteindre). */
    const silhouette = (nom, m) => {
      const o = api.copie(nom);
      o.traverse((x) => { if (x.isMesh) { x.material = m; x.castShadow = false; x.receiveShadow = false; } });
      return o;
    };

    const finir = () => {
      fini = true;
      ouvert = false;
      exposer();
      api.boutons([]);
      hud.consigne('');
      const s = juste > 1 ? 's' : '';
      const phrase = `${juste} ombre${s} réussie${s} du premier coup. Plus la lampe est près, plus l'ombre est grande\u00a0!`;
      hud.question(phrase);
      api.jouer(juste >= 4 ? 'Victory_Cheer' : 'Motivational_Cheer', { boucle: false, puis: 'Idle_11' });
      api.terminer(juste >= 6 ? 3 : juste >= 4 ? 2 : 1, phrase);
    };

    const nouvelle = () => {
      manche++;
      if (manche >= MANCHES) return finir();
      if (courant) for (const o of [courant.objet, courant.ombre, courant.fantome, courant.cadre]) if (o) banc.remove(o);
      type = TYPES[manche];
      erreurs = 0;
      const nom = noms[manche % noms.length];

      // l'objet, posé sur sa tige, centre à la hauteur de la lampe
      const objet = api.copie(nom);
      objet.traverse((x) => { if (x.isMesh) x.castShadow = false; });
      const t = new THREE.Box3().setFromObject(objet).getSize(new THREE.Vector3());
      const h = t.y, w = t.x, yb = YC - h / 2;
      objet.position.set(0, yb, 0);
      objet.scale.set(0.01, 0.01, 0.01);
      banc.add(objet);
      api.tween(objet.scale, { x: 1, y: 1, z: 1 }, 0.5, 'rebond');
      tige.scale.set(1, yb, 1);
      tige.position.set(0, yb / 2, 0);
      tige.visible = true;
      ombreTige.visible = true;

      const ombre = silhouette(nom, matOmbre);
      banc.add(ombre);

      // la taille demandée et la position de départ de la lampe (toujours différente de la bonne)
      if (type === 'grande') { cible = 0; cran = 2 + api.hasard(3); }
      else if (type === 'petite') { cible = CRANS.length - 1; cran = api.hasard(3); }
      else {
        const avant = cible;
        do { cible = api.hasard(CRANS.length); } while (cible === avant);
        do { cran = api.hasard(CRANS.length); } while (cran === cible);
      }
      lampZ = CRANS[cran];

      let fantome = null, cadre = null;
      if (type === 'cadre') {
        const st = 1 + D / CRANS[cible];
        fantome = silhouette(nom, matFantome);
        fantome.scale.set(st, st, 0.01);
        fantome.position.set(0, YC - (st * h) / 2, -D + 0.01);
        cadre = new THREE.Group();
        const e = 0.04, lw = w * st, lh = h * st;
        const barre = (bw, bh, x, y) => {
          const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.01), matCadre);
          b.position.set(x, y, 0);
          cadre.add(b);
        };
        barre(lw + 2 * e, e, 0, lh / 2 + e / 2);
        barre(lw + 2 * e, e, 0, -lh / 2 - e / 2);
        barre(e, lh, -lw / 2 - e / 2, 0);
        barre(e, lh, lw / 2 + e / 2, 0);
        cadre.position.set(0, YC, -D + 0.035);
        banc.add(fantome, cadre);
        consigne = "L'ombre doit remplir juste le cadre orange.";
        aDire = "Déplace la lampe pour que l'ombre remplisse juste le cadre orange.";
      } else if (type === 'grande') {
        consigne = "Fais l'ombre la plus grande possible\u00a0!";
        aDire = "Fais l'ombre la plus grande possible !";
      } else {
        consigne = "Fais l'ombre la plus petite possible\u00a0!";
        aDire = "Fais l'ombre la plus petite possible !";
      }
      courant = { objet, ombre, fantome, cadre, h };

      hud.consigne(`Ombre ${manche + 1} / ${MANCHES} — déplace la lampe`);
      hud.question(consigne);
      api.dire(aDire);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      ouvert = false;
      exposer();
      const m = manche;
      api.apres(0.6, () => { if (m === manche && !fini) { ouvert = true; exposer(); } });
    };

    const centreOmbre = () => banc.localToWorld(new THREE.Vector3(0, YC, -D + 0.2));

    const reussir = (point) => {
      if (point) hud.score(++juste);
      hud.temps((manche + 1) / MANCHES);
      hud.bandeau(point ? 'Bravo !' : 'Voilà !', '#2E8B57', 1000);
      const fait = type === 'grande' ? "La lampe est tout près de l'objet\u00a0: l'ombre est la plus grande\u00a0!"
        : type === 'petite' ? "La lampe est loin de l'objet\u00a0: l'ombre est la plus petite."
          : FAITS[nFait++ % FAITS.length];
      hud.question(fait);
      api.dire(point ? `Bravo ! ${fait}` : fait);
      api.etinceler(centreOmbre());
      api.jouer(point ? 'Victory_Cheer' : 'Agree_Gesture', { boucle: false, puis: 'Idle_11' });
      api.apres(4, nouvelle);
    };

    const bouger = (sens) => {
      if (!ouvert) return;
      const n = cran + sens;
      if (n < 0) { hud.bandeau("La lampe est tout près de l'objet !", '#2864B7', 1300); return; }
      if (n >= CRANS.length) { hud.bandeau('La lampe est au bout du rail !', '#2864B7', 1300); return; }
      cran = n;hud.consigne(`Ombre ${manche+1}/${MANCHES} · lampe à ${CRANS[cran].toFixed(2).replace('.',',')} m`);
      exposer();
    };

    const valider = () => {
      if (!ouvert) return;
      ouvert = false;
      exposer();
      if (cran === cible) { reussir(erreurs === 0); return; }
      erreurs++;
      let explication;
      if (type === 'grande') explication = "Tu peux encore approcher la lampe\u00a0: plus elle est près, plus l'ombre est grande.";
      else if (type === 'petite') explication = "Tu peux encore éloigner la lampe\u00a0: plus elle est loin, plus l'ombre est petite.";
      else if (cran < cible) explication = "L'ombre est trop grande\u00a0: la lampe est trop près de l'objet. Éloigne-la\u00a0!";
      else explication = "L'ombre est trop petite\u00a0: la lampe est trop loin. Approche-la de l'objet\u00a0!";
      hud.bandeau('Pas encore !', '#C0392B', 1300);
      api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
      const m = manche;
      if (erreurs >= 3) {
        hud.question(`${explication} Regarde, je place la lampe.`);
        api.dire(`${explication.replace(/\u00a0/g, ' ')} Regarde, je place la lampe.`);
        api.apres(3, () => {
          if (m !== manche || fini) return;
          cran = cible;
          exposer();
          api.apres(1.2, () => { if (m === manche && !fini) reussir(false); });
        });
        return;
      }
      hud.question(explication);
      api.dire(explication.replace(/\u00a0/g, ' '));
      api.apres(3.5, () => {
        if (m !== manche || fini) return;
        hud.question(consigne);
        ouvert = true;
        exposer();
      });
    };

    api.boutons([
      { html: 'Approcher', classe: 'bleu texte', action: () => bouger(-1), touche: 'ArrowUp' },
      { html: 'Éloigner', classe: 'violet texte', action: () => bouger(1), touche: 'ArrowDown' },
      { html: '✔ Valider', classe: 'vert texte', action: valider, touche: 'Enter' },
    ]);
    api.touchable(renard.groupe, () => { if (ouvert) { api.dire(aDire); api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' }); } });

    hud.consigne("Le théâtre d'ombres");
    hud.question(IDEE);
    hud.temps(0);
    hud.score(0);
    api.dire(IDEE.replace(/\u00a0/g, ' '));
    exposer();
    api.apres(6.5, nouvelle);

    return (dt) => {
      // la lampe glisse vers son cran ; l'ombre suit, calculée à chaque image
      lampZ += (CRANS[cran] - lampZ) * Math.min(1, dt * 9);
      lampe.position.set(0, 0, lampZ);
      if (!courant) return;
      const s = 1 + D / lampZ; // ombre = objet × (d + D) / d
      const k = courant.objet.scale.y;
      const bas = YC - (s * courant.h) / 2;
      courant.ombre.scale.set(s * k, s * k, 0.01);
      courant.ombre.position.set(0, bas, -D + 0.02);
      ombreTige.scale.set(0.05 * s, Math.max(0.01, bas - 0.3), 1);
      ombreTige.position.set(0, (bas + 0.3) / 2, -D + 0.021);
    };
  },
};
