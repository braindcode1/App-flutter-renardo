// jeux/granja-espanol.js
// Jeu — La granja : les animaux de la ferme en espagnol (après la leçon 183 « Los animales de la granja »).
// Les animaux officiels arrivent un à un dans la cour de la ferme. L'enfant choisit leur nom en espagnol
// parmi trois gros boutons. Le bon mot s'écrit ensuite sur le panneau de bois. Une erreur est toujours
// expliquée : on dit ce que veut dire le mot choisi, puis le bon nom. Pas de chrono, pas de vies.
// Décor (grange, barrière, bottes de foin, panneau) dessiné en code ; aucun personnage n'est dessiné en code.
const ANIMAUX = [
  { id: 'vache', es: 'la vaca', fr: 'la vache', dit: 'la baca', taille: 1.8 },
  { id: 'cochon', es: 'el cerdo', fr: 'le cochon', dit: 'el sèrdo', taille: 1.25 },
  { id: 'mouton', es: 'la oveja', fr: 'le mouton', dit: 'la obéra', taille: 1.4 },
  { id: 'poule', es: 'la gallina', fr: 'la poule', dit: 'la gayina', taille: 1.1 },
  { id: 'canard', es: 'el pato', fr: 'le canard', dit: 'el pato', taille: 1.0 },
  { id: 'poussin', es: 'el pollito', fr: 'le poussin', dit: 'el poyito', taille: 0.8 },
  { id: 'souris', es: 'el ratón', fr: 'la souris', dit: 'el ratonne', taille: 0.7 },
];
const MANCHES = 8;
const IDEE = 'En espagnol, chaque animal de la ferme a son nom, avec el ou la devant.';
const maj1 = (t) => t.charAt(0).toUpperCase() + t.slice(1);

export default {
  id: 'granja-espanol',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 2.6, 7.5], [0, 1.3, 0]], couche: [[0, 2.4, 8], [0, 1.2, 0]] });
    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });

    // ---------- décor de la ferme
    const grange = new THREE.Group();
    const corps = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.4, 2.6), mat('#C0392B'));
    corps.position.y = 1.2;
    corps.castShadow = corps.receiveShadow = true;
    const toit = new THREE.Mesh(new THREE.ConeGeometry(2.55, 1.4, 4), mat('#23324A'));
    toit.rotation.y = Math.PI / 4;
    toit.position.y = 3.1;
    toit.castShadow = true;
    const porte = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.6, 0.05), mat('#FFF8EC'));
    porte.position.set(0, 0.8, 1.31);
    const porteIn = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.4, 0.06), mat('#8a3a2b'));
    porteIn.position.set(0, 0.8, 1.32);
    grange.add(corps, toit, porte, porteIn);
    grange.position.set(1.8, 0, -7);
    scene.add(grange);

    // barrière
    const bois = mat('#b07a45');
    for (let x = -3.4; x <= 3.41; x += 0.85) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.9, 0.1), bois);
      p.position.set(x, 0.45, -2.8);
      p.castShadow = true;
      scene.add(p);
    }
    for (const y of [0.35, 0.7]) {
      const r = new THREE.Mesh(new THREE.BoxGeometry(7, 0.09, 0.06), bois);
      r.position.set(0, y, -2.78);
      scene.add(r);
    }
    // bottes de foin
    for (const [x, z] of [[-2.3, -1.7], [2.6, -2.0], [-2.9, -2.1]]) {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.8, 20), mat('#F2B33D'));
      b.rotation.z = Math.PI / 2;
      b.position.set(x, 0.38, z);
      b.castShadow = b.receiveShadow = true;
      scene.add(b);
    }
    // cour en terre sous l'animal
    const cour = new THREE.Mesh(new THREE.CircleGeometry(1.15, 40), mat('#c9a46a'));
    cour.rotation.x = -Math.PI / 2;
    cour.position.set(0.2, 0.015, 0);
    cour.receiveShadow = true;
    scene.add(cour);

    // panneau de bois où s'écrit le mot espagnol
    const toile = document.createElement('canvas');
    toile.width = 512; toile.height = 256;
    const ctx = toile.getContext('2d');
    const tex = new THREE.CanvasTexture(toile);
    tex.colorSpace = THREE.SRGBColorSpace;
    const ecrire = (t) => {
      ctx.fillStyle = '#FFF8EC';
      ctx.fillRect(0, 0, 512, 256);
      ctx.strokeStyle = '#8a5a33';
      ctx.lineWidth = 18;
      ctx.strokeRect(9, 9, 494, 238);
      let px = 110;
      ctx.font = `bold ${px}px sans-serif`;
      while (ctx.measureText(t).width > 440 && px > 40) { px -= 6; ctx.font = `bold ${px}px sans-serif`; }
      ctx.fillStyle = '#23324A';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(t, 256, 134);
      tex.needsUpdate = true;
    };
    ecrire('La granja');
    const panneau = new THREE.Group();
    const poteau = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.75, 10), bois);
    poteau.position.set(0, 0.875, -0.05);
    poteau.castShadow = true;
    const planche = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.55, 0.07),
      [bois, bois, bois, bois, new THREE.MeshBasicMaterial({ map: tex }), bois]);
    planche.position.y = 2.0;
    planche.castShadow = true;
    panneau.add(poteau, planche);
    panneau.position.set(1.45, 0, -1);
    panneau.rotation.y = -0.15;
    scene.add(panneau);

    // ---------- Renardeau
    renard.groupe.position.set(-1.25, 0, 1.8);
    renard.groupe.scale.setScalar(0.8);
    renard.groupe.rotation.y = 0.45;
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });

    // ---------- les animaux officiels, chargés une fois puis cachés
    const fiches = [];
    for (const a of ANIMAUX) {
      const avant = new Set(scene.children);
      let ami = null;
      try { ami = await api.animal(a.id, { taille: a.taille, position: [0.2, 0, 0], tourne: 0 }); } catch (e) { ami = null; }
      const objets = ami ? scene.children.filter((c) => !avant.has(c)) : [];
      const echelles = objets.map((o) => o.scale.clone());
      objets.forEach((o) => { o.visible = false; });
      fiches.push({ ...a, ami, objets, echelles });
    }
    const montrer = (f) => {
      f.objets.forEach((o, k) => {
        o.scale.setScalar(0.01);
        o.visible = true;
        const s = f.echelles[k];
        api.tween(o.scale, { x: s.x, y: s.y, z: s.z }, 0.55, 'rebond');
      });
      api.apres(0.5, () => f.ami?.jouer('Coucou'));
    };
    const cacher = (f) => {
      f.objets.forEach((o) => api.tween(o.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.3, 'sortie').then(() => { o.visible = false; }));
    };

    // ---------- déroulé
    const ordre = api.melanger(fiches);
    const tirage = [...ordre, ordre[api.hasard(5)]].slice(0, MANCHES);
    let manche = -1, juste = 0, ouvert = false, bon = -1, choix = [], els = [], precedent = null;

    const exposer = () => {
      const d = { ouvert, manche, bon, mots: choix.map((c) => c.es) };
      window.__granjaEspanol = d;
      window['__granja-espanol'] = d;
    };

    const finir = () => {
      ouvert = false;
      exposer();
      api.boutons([]);
      hud.question(null);
      hud.consigne('');
      api.jouer(juste >= 5 ? 'Victory_Cheer' : 'Motivational_Cheer');
      const phrase = `${juste} sur ${MANCHES} ! En espagnol, les animaux ont un nom avec el ou la.`;
      api.dire(phrase);
      api.terminer(juste >= 7 ? 3 : juste >= 5 ? 2 : 1, phrase);
    };

    const nouvelle = () => {
      manche++;
      if (manche >= MANCHES) return finir();
      const a = tirage[manche];
      const deja = tirage.indexOf(a) < manche;
      if (precedent) cacher(precedent);
      precedent = a;
      ecrire('¿ ... ?');
      api.apres(0.35, () => montrer(a));
      choix = api.melanger([a, ...api.melanger(fiches.filter((f) => f !== a)).slice(0, 2)]);
      bon = choix.indexOf(a);
      const classes = ['texte', 'texte vert', 'texte bleu'];
      els = api.boutons(choix.map((c, i) => ({ html: c.es, classe: classes[i], touche: String(i + 1), action: () => choisir(i) })));
      hud.consigne(`Animal ${manche + 1} / ${MANCHES} — choisis son nom en espagnol`);
      const q = deja ? 'Il revient ! Tu te souviens de son nom ?' : '¿Quién es? Qui est-ce ?';
      hud.question(a.ami ? q : `${q} (${a.fr})`);
      api.dire(deja ? 'Il revient ! Tu te souviens de son nom en espagnol ?' : 'Qui est-ce ? Choisis son nom en espagnol.');
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.apres(0.9, () => { ouvert = true; exposer(); });
    };

    const choisir = (i) => {
      if (!ouvert) return;
      ouvert = false;
      exposer();
      const a = tirage[manche];
      const c = choix[i];
      hud.temps((manche + 1) / MANCHES);
      ecrire(a.es);
      if (els[bon]) els[bon].style.background = '#2E8B57';
      api.tween(planche.rotation, { z: 0.12 }, 0.12, 'sortie').then(() => api.tween(planche.rotation, { z: 0 }, 0.6, 'elastique'));
      if (c === a) {
        hud.score(++juste);
        api.etinceler(new THREE.Vector3(0.2, a.taille * 0.7, 0.4));
        hud.bandeau('¡Muy bien!', '#2E8B57', 1100);
        hud.question(`« ${a.es} » = ${a.fr}`);
        api.dire(`Bravo ! ${maj1(a.fr)}, en espagnol, c'est ${a.dit}.`);
        a.ami?.reagir(true);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        api.apres(4.5, nouvelle);
      } else {
        if (els[i]) els[i].style.background = '#9AA3AF';
        hud.bandeau(`C'était « ${a.es} »`, '#C0392B', 2000);
        hud.question(`« ${c.es} », c'est ${c.fr}. ${maj1(a.fr)} se dit « ${a.es} ».`);
        api.dire(`Presque ! ${maj1(c.dit)}, c'est ${c.fr}. ${maj1(a.fr)} se dit ${a.dit}.`);
        a.ami?.reagir(false);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        api.apres(6, nouvelle);
      }
    };

    api.touchable(renard.groupe, () => {
      if (ouvert) { api.dire('Qui est-ce ? Choisis son nom en espagnol.'); api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' }); }
    });

    api.boutons([]);
    hud.score(0);
    hud.temps(0);
    hud.consigne('La granja, c\'est la ferme en espagnol.');
    hud.question(IDEE);
    api.dire(`La granja, c'est la ferme en espagnol ! ${IDEE} Regarde bien chaque animal.`);
    exposer();
    api.apres(6, nouvelle);

    let t = 0;
    return (dt) => {
      t += dt;
      panneau.rotation.y = -0.15 + Math.sin(t * 1.3) * 0.02;
    };
  },
};
