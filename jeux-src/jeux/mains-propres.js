// jeux/mains-propres.js
// Jeu « Les mains propres » (cuisine, leçon 390 « Je me lave les mains »).
// Partie 1 : l'enfant remet dans l'ordre les cinq étapes du lavage (mouiller, savonner, frotter, rincer, sécher).
// Il y a 5 manches et 4 gros boutons. L'étape attendue est calculée par le code. Une erreur est expliquée, puis
// l'enfant réessaie.
// Partie 2 : l'enfant frotte l'écran pour enlever les taches de saleté sur une grande main (3 manches). Chaque
// manche part d'un moment où l'on se lave les mains (avant de manger, après avoir joué dehors…).
// Pas de chrono, pas de vies. Le lavabo, le robinet, le savon, la serviette et la main sont dessinés en code avec des
// formes simples. Seul Renardeau est un modèle 3D.

const ETAPES = [
  { id: 'mouiller', nom: 'Mouiller', classe: 'bleu', raison: "D'abord, on mouille ses mains sous l'eau.", fait: "Mouille bien tes mains sous l'eau." },
  { id: 'savonner', nom: 'Savonner', classe: 'violet', raison: "Ensuite, on prend du savon : l'eau seule ne suffit pas.", fait: 'Prends du savon : il aide à décoller la saleté et les microbes.' },
  { id: 'frotter', nom: 'Frotter', classe: 'vert', raison: 'Avec le savon, on frotte partout, environ 30 secondes.', fait: 'Frotte environ 30 secondes : paumes, dessus, entre les doigts, ongles et poignets.' },
  { id: 'rincer', nom: 'Rincer', classe: 'encre', raison: "Après avoir frotté, on rince bien sous l'eau.", fait: "Rince bien sous l'eau pour enlever le savon." },
  { id: 'secher', nom: 'Sécher', classe: '', raison: 'Pour finir, on sèche ses mains avec une serviette propre.', fait: 'Sèche tes mains avec une serviette propre.' },
];
const MOMENTS = ['Avant de manger', 'Avant de cuisiner', 'Après les toilettes', 'Après avoir joué dehors', "Après s'être mouché", 'Après avoir caressé un animal'];
// Positions des taches par rapport au centre de la main, vue de face. dos : la main montre son dessus.
const ZONES = [
  { texte: 'les paumes', dit: 'les paumes', dos: false, taches: [[-0.3, 0.22], [0.27, 0.22], [-0.27, -0.32], [0.28, -0.32], [0.15, 0.95]], bravo: 'Bravo ! Les paumes sont toutes propres.' },
  { texte: 'le dessus et les ongles', dit: 'le dessus, les ongles et entre les doigts', dos: true, taches: [[-0.45, 1.07], [0.15, 1.1], [-0.3, 0.55], [0.3, 0.55], [0, -0.2]], bravo: "Super ! On oublie souvent les ongles et l'espace entre les doigts." },
  { texte: 'les poignets et le pouce', dit: 'les poignets et le pouce', dos: false, taches: [[-0.22, -0.95], [0.24, -0.85], [0.82, 0.08], [0, 0.02], [-0.45, 0.78]], bravo: 'Parfait ! En vrai, on frotte environ 30 secondes, puis on rince et on sèche.' },
];
const TOTAL = 8; // 5 étapes à remettre dans l'ordre + 3 frottages
const IDEE = 'Sur nos mains vivent des microbes, trop petits pour être vus. Pour bien laver ses mains, il faut du savon et les bonnes étapes.';
const PEAU = '#F0C08F', MOUILLE = '#DDBFA6';
const nb = (t) => t.replace(/ ([:!?;])/g, '\u00a0$1');
const lecture = (t) => Math.max(2, t.length / 16);

export default {
  id: 'mains-propres',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.cadrer({ debout: [[0, 2.4, 8.5], [0, 1.6, 0]], couche: [[0, 2.2, 8], [0, 1.5, 0]] });

    const lambert = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
    const ombre = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };

    // ---------- salle d'eau : sol, mur carrelé, miroir, lavabo, robinet, savon, serviette
    const sol = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), lambert('#E9DCC4'));
    sol.rotation.set(-Math.PI / 2, 0, 0);
    sol.receiveShadow = true;
    scene.add(sol);

    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g2 = c.getContext('2d');
    g2.fillStyle = '#EAF4FB';
    g2.fillRect(0, 0, 128, 128);
    g2.strokeStyle = '#B7D3E8';
    g2.lineWidth = 6;
    g2.strokeRect(0, 0, 128, 128);
    const carreaux = new THREE.CanvasTexture(c);
    carreaux.colorSpace = THREE.SRGBColorSpace;
    carreaux.wrapS = carreaux.wrapT = THREE.RepeatWrapping;
    carreaux.repeat.set(16, 12);
    const mur = new THREE.Mesh(new THREE.PlaneGeometry(8, 6), new THREE.MeshLambertMaterial({ map: carreaux }));
    mur.position.set(0, 3, -0.7);
    mur.receiveShadow = true;
    scene.add(mur);

    const cadreMiroir = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.0, 0.05), lambert('#2864B7'));
    cadreMiroir.position.set(0.45, 2.75, -0.68);
    const miroir = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.85), new THREE.MeshBasicMaterial({ color: '#D6ECF7' }));
    miroir.position.set(0.45, 2.75, -0.65);
    scene.add(cadreMiroir, miroir);

    const meuble = ombre(new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.8, 0.9), lambert('#7754BC')));
    meuble.position.set(0.45, 0.4, -0.15);
    const plan = ombre(new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.15, 1.0), lambert('#FFFFFF')));
    plan.position.set(0.45, 0.875, -0.1);
    const vasque = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.02, 0.6), lambert('#CFE3EE'));
    vasque.position.set(0.45, 0.96, -0.05);
    const metal = lambert('#AEB7C2');
    const colonne = ombre(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.1, 16), metal));
    colonne.position.set(0.45, 1.5, -0.45);
    const bec = ombre(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.6, 16), metal));
    bec.rotation.set(Math.PI / 2, 0, 0);
    bec.position.set(0.45, 2.0, -0.17);
    const poignee = ombre(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.06, 0.08), lambert('#2864B7')));
    poignee.position.set(0.45, 2.08, -0.45);
    scene.add(meuble, plan, vasque, colonne, bec, poignee);

    // jet d'eau (montré pendant « mouiller » et « rincer ») et gouttes
    const jet = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 1.0, 12), new THREE.MeshLambertMaterial({ color: '#7EC8F2', transparent: true, opacity: 0.6 }));
    jet.position.set(0.45, 1.46, 0.13);
    jet.visible = false;
    scene.add(jet);
    const geoGoutte = new THREE.SphereGeometry(0.035, 8, 6);
    const matGoutte = new THREE.MeshLambertMaterial({ color: '#4FA8E0' });
    const gouttes = [];
    let eau = false, tGoutte = 0;

    const porteSavon = ombre(new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.04, 0.26), lambert('#2E8B57')));
    porteSavon.position.set(1.05, 0.97, 0.15);
    const savon = ombre(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 0.18), lambert('#F2B33D')));
    savon.position.set(1.05, 1.04, 0.15);
    scene.add(porteSavon, savon);

    const barre = ombre(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.7, 10), metal));
    barre.rotation.set(0, 0, Math.PI / 2);
    barre.position.set(-0.75, 1.92, -0.6);
    const serviette = ombre(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.7, 0.05), lambert('#2864B7')));
    serviette.position.set(-0.75, 1.55, -0.6);
    scene.add(barre, serviette);

    // ---------- la main (formes simples), paume tournée vers l'enfant
    const peau = lambert(PEAU);
    const capsule = (r, l) => (THREE.CapsuleGeometry ? new THREE.CapsuleGeometry(r, l, 6, 16) : new THREE.CylinderGeometry(r, r, l + 2 * r, 16));
    const main = new THREE.Group();
    const paume = ombre(new THREE.Mesh(capsule(0.6, 0.15), peau));
    paume.scale.set(1, 1, 0.4);
    main.add(paume);
    const matOngle = lambert('#FBE6DA');
    for (const d of [{ x: 0.45, l: 0.55 }, { x: 0.15, l: 0.65 }, { x: -0.15, l: 0.58 }, { x: -0.45, l: 0.42 }]) {
      const doigt = ombre(new THREE.Mesh(capsule(0.13, d.l), peau));
      doigt.scale.set(1, 1, 0.85);
      doigt.position.set(d.x, 0.42 + (d.l + 0.26) / 2, 0);
      const ongle = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), matOngle);
      ongle.scale.set(0.95, 1.15, 0.3);
      ongle.position.set(d.x, 0.42 + d.l + 0.26 - 0.15, -0.1);
      main.add(doigt, ongle);
    }
    const pouce = ombre(new THREE.Mesh(capsule(0.14, 0.38), peau));
    pouce.scale.set(1, 1, 0.85);
    pouce.position.set(0.72, -0.05, 0.02);
    pouce.rotation.set(0, 0, -0.7);
    const poignet = ombre(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.75, 20), peau));
    poignet.scale.set(1, 1, 0.6);
    poignet.position.set(0, -0.85, 0);
    const manche = ombre(new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.52, 0.28, 20), lambert('#E8731A')));
    manche.scale.set(1, 1, 0.65);
    manche.position.set(0, -1.2, 0);
    main.add(pouce, poignet, manche);
    main.position.set(0.45, 1.42, 0.1);
    main.scale.setScalar(0.35);
    scene.add(main);
    const H = new THREE.Vector3(0, 1.45, 1.2); // place de la grande main pour le frottage

    // mousse sur la main (étapes) et bulles qui s'envolent (frottage)
    const geoBulle = new THREE.SphereGeometry(1, 12, 8);
    const mousse = [];
    const ajouterMousse = (n) => {
      for (let k = 0; k < n; k++) {
        const b = new THREE.Mesh(geoBulle, new THREE.MeshLambertMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.92 }));
        const r = 0.08 + Math.random() * 0.07;
        b.position.set(-0.5 + Math.random(), -0.55 + Math.random() * 1.5, 0.26);
        b.scale.setScalar(0.01);
        main.add(b);
        mousse.push(b);
        api.tween(b.scale, { x: r, y: r, z: r }, 0.35, 'rebond');
      }
    };
    const enleverMousse = () => {
      for (const b of mousse.splice(0)) api.tween(b.scale, { x: 0.001, y: 0.001, z: 0.001 }, 0.6).then(() => main.remove(b));
    };
    const bulles = [];
    const bulle = (p) => {
      if (bulles.length > 50) return;
      const m = new THREE.Mesh(geoBulle, new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.9 }));
      m.position.set(p.x + (Math.random() - 0.5) * 0.3, p.y + (Math.random() - 0.5) * 0.2, p.z + 0.06);
      m.scale.setScalar(0.05 + Math.random() * 0.06);
      scene.add(m);
      bulles.push({ m, t: 0 });
    };

    // ---------- Renardeau, à gauche, devant
    renard.groupe.position.set(-1.35, 0, 2.2);
    renard.groupe.scale.setScalar(0.8);
    renard.groupe.rotation.set(0, 0.35, 0);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    api.boutons([]);

    // ---------- état
    let phase = 'intro', manche = -1, ouvert = false, juste = 0, erreurs = 0, etape = 0, bon = -1;
    let choix = [], els = [], elimines = new Set(), texteQ = '', taches = [], propres = 0, zone = null;
    const moments = api.melanger(MOMENTS).slice(0, 3);

    const ecran = (v) => {
      const p = v.clone().project(camera);
      return [Math.round(((p.x + 1) / 2) * innerWidth), Math.round(((1 - p.y) / 2) * innerHeight)];
    };
    const exposer = () => {
      window.__mainsPropres = {
        phase, ouvert, manche, bon,
        taches: taches.filter((t) => t.sale > 0).map((t) => ecran(t.g.position)),
      };
    };

    // ---------- animations des cinq étapes
    const secouer = async (objet, axe, n, a) => {
      const depart = objet.rotation[axe];
      for (let k = 0; k < n; k++) await api.tween(objet.rotation, { [axe]: depart + (k % 2 ? -a : a) }, 0.16, 'entreeSortie');
      await api.tween(objet.rotation, { [axe]: depart }, 0.16);
    };
    const ANIM = {
      async mouiller() {
        eau = true; jet.visible = true;
        await api.attendre(1.6);
        peau.color.set(MOUILLE);
        eau = false; jet.visible = false;
      },
      async savonner() {
        await api.tween(savon.position, { x: 0.62, y: 1.3, z: 0.42 }, 0.5, 'entreeSortie');
        ajouterMousse(6);
        await secouer(savon, 'z', 4, 0.3);
        await api.tween(savon.position, { x: 1.05, y: 1.04, z: 0.15 }, 0.5, 'entreeSortie');
      },
      async frotter() {
        ajouterMousse(10);
        await secouer(main, 'z', 8, 0.18);
      },
      async rincer() {
        eau = true; jet.visible = true;
        enleverMousse();
        await api.attendre(1.6);
        eau = false; jet.visible = false;
      },
      async secher() {
        await api.tween(serviette.position, { x: 0.45, y: 1.4, z: 0.45 }, 0.5, 'entreeSortie');
        for (let k = 0; k < 4; k++) await api.tween(serviette.position, { x: k % 2 ? 0.3 : 0.6 }, 0.18, 'entreeSortie');
        peau.color.set(PEAU);
        api.etinceler(new THREE.Vector3(0.45, 1.6, 0.4));
        await api.tween(serviette.position, { x: -0.75, y: 1.55, z: -0.6 }, 0.5, 'entreeSortie');
      },
    };

    // ---------- partie 1 : les étapes dans l'ordre
    const question = () => {
      phase = 'ordre';
      etape = manche;
      erreurs = 0;
      elimines = new Set();
      const attendu = ETAPES[etape];
      choix = api.melanger([attendu, ...api.melanger(ETAPES.filter((e) => e !== attendu)).slice(0, 3)]);
      bon = choix.indexOf(attendu);
      els = api.boutons(choix.map((e, i) => ({ html: e.nom, classe: `${e.classe} texte`.trim(), action: () => choisir(i) })));
      hud.consigne(`Étape ${etape + 1} / 5 : touche la bonne étape`);
      const faits = ETAPES.slice(0, etape).map((e) => e.nom);
      texteQ = etape === 0 ? nb("Pour te laver les mains, que fais-tu d'abord ?") : `${faits.join(' → ')} →\u00a0?`;
      hud.question(texteQ);
      api.dire(etape === 0 ? "Pour te laver les mains, que fais-tu d'abord ?" : `${faits.join(', ')}. Et ensuite ?`);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      exposer();
      api.apres(0.4, () => { ouvert = true; exposer(); });
    };

    const choisir = async (i) => {
      if (!ouvert || phase !== 'ordre' || elimines.has(i)) return;
      ouvert = false;
      exposer();
      const e = choix[i], attendu = ETAPES[etape];
      if (e === attendu) {
        if (erreurs === 0) hud.score(++juste);
        hud.temps((manche + 1) / TOTAL);
        hud.bandeau('Bravo !', '#2E8B57', 900);
        hud.question(nb(e.fait));
        const phrase = `${e.nom} ! ${e.fait}`;
        api.dire(phrase);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        els.forEach((el, k) => { if (k !== i) el.style.opacity = '0.45'; });
        await Promise.all([ANIM[e.id](), api.attendre(lecture(phrase))]);
        if (!api.etat.fini) nouvelle();
      } else {
        erreurs++;
        elimines.add(i);
        els[i].style.opacity = '0.4';
        const expl = ETAPES.indexOf(e) < etape ? `${e.nom}, c'est déjà fait ! ${attendu.raison}` : `Pas encore ! ${attendu.raison}`;
        hud.bandeau('Pas encore !', '#C0392B', 1100);
        hud.question(nb(expl));
        api.dire(expl);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        await api.attendre(Math.max(2.2, lecture(expl) * 0.8));
        if (api.etat.fini) return;
        hud.question(texteQ);
        ouvert = true;
        exposer();
      }
    };

    // ---------- partie 2 : frotter les taches
    const creerTache = ([dx, dy]) => {
      const g = new THREE.Group();
      const mats = [];
      [[0, 0, 0.15, '#7A5230'], [0.11, 0.07, 0.08, '#6B4526'], [-0.09, -0.08, 0.07, '#8B6239']].forEach(([x, y, r, coul], k) => {
        const mat = new THREE.MeshBasicMaterial({ color: coul, transparent: true, opacity: 0.9, depthWrite: false });
        const d = new THREE.Mesh(new THREE.CircleGeometry(r, 20), mat);
        d.position.set(x, y, k * 0.004);
        g.add(d);
        mats.push(mat);
      });
      g.position.set(H.x + dx, H.y + dy, H.z + 0.32);
      g.rotation.set(0, 0, Math.random() * 6);
      g.scale.setScalar(0.01);
      scene.add(g);
      api.tween(g.scale, { x: 1, y: 1, z: 1 }, 0.4, 'rebond');
      return { g, mats, sale: 1, mousse: 0 };
    };

    const versFrottage = async () => {
      phase = 'transition';
      ouvert = false;
      exposer();
      api.boutons([]);
      hud.consigne('Maintenant, on frotte !');
      hud.question(nb('Tu connais les 5 étapes ! Frotte les taches avec ton doigt.'));
      api.dire('Tu connais les cinq étapes ! Maintenant, frotte les taches avec ton doigt.');
      api.jouer('Talk_with_Left_Hand_Raised', { boucle: false, puis: 'Idle_11' });
      enleverMousse();
      eau = false; jet.visible = false;
      peau.color.set(PEAU);
      await Promise.all([
        api.tween(main.position, { x: H.x, y: H.y, z: H.z }, 1, 'entreeSortie'),
        api.tween(main.scale, { x: 1, y: 1, z: 1 }, 1, 'entreeSortie'),
      ]);
      await api.attendre(2.5);
    };

    const frottage = async (r) => {
      phase = 'frotter';
      zone = ZONES[r];
      const mo = moments[r];
      taches = [];
      propres = 0;
      hud.consigne(`Frottage ${r + 1} / 3 : frotte les taches`);
      hud.question(nb(`${mo} : frotte ${zone.texte} !`));
      api.dire(`${mo}, on se lave les mains. Frotte ${zone.dit} !`);
      api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' });
      await api.tween(main.rotation, { y: zone.dos ? Math.PI : 0 }, 0.7, 'entreeSortie');
      taches = zone.taches.map(creerTache);
      hud.jauge(`Taches enlevées : 0 / ${taches.length}`, 0);
      await api.attendre(0.45);
      ouvert = true;
      exposer();
    };

    const finFrottage = () => {
      ouvert = false;
      hud.score(++juste);
      hud.temps((manche + 1) / TOTAL);
      hud.jauge(null);
      hud.bandeau('Toutes propres !', '#2E8B57', 1100);
      hud.question(nb(zone.bravo));
      api.dire(zone.bravo);
      api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
      api.etinceler(new THREE.Vector3(H.x, H.y + 0.5, H.z + 0.4));
      exposer();
      api.apres(lecture(zone.bravo), nouvelle);
    };

    const nettoyee = (t) => {
      t.sale = 0;
      api.etinceler(t.g.position.clone(), '#F2B33D');
      for (let k = 0; k < 3; k++) bulle(t.g.position);
      api.tween(t.g.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.25).then(() => scene.remove(t.g));
      propres++;
      hud.jauge(`Taches enlevées : ${propres} / ${taches.length}`, propres / taches.length);
      exposer();
      if (propres === taches.length) finFrottage();
    };

    const frotter = (x, y, d) => {
      if (!ouvert || phase !== 'frotter' || api.etat.enPause || api.etat.fini) return;
      for (const t of taches) {
        if (!ouvert) return;
        if (t.sale <= 0) continue;
        const [sx, sy] = ecran(t.g.position);
        if (Math.hypot(sx - x, sy - y) < 40) {
          t.sale -= d;
          t.mousse += d;
          if (t.mousse > 0.12) { t.mousse = 0; bulle(t.g.position); }
          if (t.sale <= 0) nettoyee(t);
        }
      }
    };
    let appui = null;
    addEventListener('pointerdown', (e) => {
      if (e.target && e.target.closest && e.target.closest('button')) return;
      appui = [e.clientX, e.clientY];
      frotter(e.clientX, e.clientY, 0.12);
    });
    addEventListener('pointermove', (e) => {
      if (!appui) return;
      const d = Math.hypot(e.clientX - appui[0], e.clientY - appui[1]);
      appui = [e.clientX, e.clientY];
      frotter(e.clientX, e.clientY, d / 220);
    });
    addEventListener('pointerup', () => { appui = null; });
    addEventListener('pointercancel', () => { appui = null; });

    // ---------- déroulé
    const finir = () => {
      phase = 'fin';
      ouvert = false;
      exposer();
      hud.question(null);
      hud.consigne('');
      hud.jauge(null);
      api.boutons([]);
      api.jouer(juste >= 5 ? 'Victory_Cheer' : 'Motivational_Cheer', { boucle: false, puis: 'Idle_11' });
      api.dire('Les microbes sont invisibles. Alors, avant de manger et après avoir joué dehors : mouiller, savonner, frotter, rincer, sécher !');
      api.terminer(juste >= 7 ? 3 : juste >= 5 ? 2 : 1, `${juste} sur ${TOTAL} ! Le savon aide à décoller la saleté et les microbes.`);
    };

    const nouvelle = async () => {
      manche++;
      if (manche >= TOTAL) return finir();
      if (manche < 5) return question();
      if (manche === 5) await versFrottage();
      if (api.etat.fini) return;
      await frottage(manche - 5);
    };

    hud.score(0);
    hud.temps(0);
    hud.consigne('Les mains propres');
    hud.question(nb(IDEE));
    api.dire(`Les mains propres ! ${IDEE}`);
    exposer();
    api.apres(lecture(IDEE), nouvelle);

    return (dt) => {
      // gouttes du robinet
      if (eau) {
        tGoutte += dt;
        while (tGoutte > 0.05) {
          tGoutte -= 0.05;
          const m = new THREE.Mesh(geoGoutte, matGoutte);
          m.position.set(0.45 + (Math.random() - 0.5) * 0.1, 1.95, 0.13 + (Math.random() - 0.5) * 0.06);
          scene.add(m);
          gouttes.push({ m, v: -1 });
        }
      }
      for (let i = gouttes.length - 1; i >= 0; i--) {
        const g = gouttes[i];
        g.v -= 9 * dt;
        g.m.position.y += g.v * dt;
        if (g.m.position.y < 0.97) { scene.remove(g.m); gouttes.splice(i, 1); }
      }
      // bulles de savon qui montent
      for (let i = bulles.length - 1; i >= 0; i--) {
        const b = bulles[i];
        b.t += dt;
        b.m.position.y += dt * 0.6;
        b.m.material.opacity = 0.9 * (1 - b.t / 1.2);
        if (b.t > 1.2) { scene.remove(b.m); bulles.splice(i, 1); }
      }
      // les taches pâlissent quand on les frotte
      for (const t of taches) if (t.sale > 0) for (const m of t.mats) m.opacity = 0.2 + 0.7 * t.sale;
    };
  },
};
