// Jeu — La roue des saisons : il y a quatre saisons, le printemps, l'été, l'automne et l'hiver.
// Quatre panneaux (un par saison, illustrations /images/saison-*.webp) ; une phrase courte apparaît,
// l'enfant touche la bonne saison. Pour finir, deux questions sur le jour et la nuit, avec une Terre qui tourne
// devant le Soleil (formes simples dessinées en code). Une couleur de secours remplace une image qui ne charge pas.
const SAISONS = {
  printemps: { nom: 'le printemps', titre: 'printemps', en: 'Au printemps', couleur: '#2E8B57', secours: '#A8D86E' },
  ete: { nom: "l'été", titre: 'été', en: 'En été', couleur: '#F2B33D', secours: '#F5D36B' },
  automne: { nom: "l'automne", titre: 'automne', en: 'En automne', couleur: '#E8731A', secours: '#D98A3A' },
  hiver: { nom: "l'hiver", titre: 'hiver', en: 'En hiver', couleur: '#2864B7', secours: '#CFE3F5' },
};
const IDS = Object.keys(SAISONS);
// [emoji, phrase lue, explication] — uniquement les faits de la leçon
const INDICES = {
  printemps: [
    ['🌷', 'Des fleurs qui poussent.', 'les fleurs poussent'],
    ['🌼', 'Les premières fleurs poussent dans le jardin.', 'les fleurs poussent'],
    ['🌱', 'Les fleurs sortent de la terre.', 'les fleurs poussent'],
  ],
  ete: [
    ['☀️', 'Il fait très chaud.', 'il fait chaud'],
    ['🥵', 'Ouf, quelle chaleur !', 'il fait chaud'],
    ['😎', 'Il fait chaud, on cherche l\'ombre.', 'il fait chaud'],
  ],
  automne: [
    ['🍂', 'Des feuilles orange qui tombent.', 'les feuilles tombent'],
    ['🍁', 'Les feuilles tombent des arbres.', 'les feuilles tombent'],
    ['🍃', 'Le vent fait tomber les feuilles.', 'les feuilles tombent'],
  ],
  hiver: [
    ['⛄', 'Un bonhomme de neige.', 'il peut neiger'],
    ['🥶', 'Il fait très froid.', 'il fait froid'],
    ['❄️', 'Il neige !', 'il peut neiger'],
  ],
};
const MANCHES = 8; // deux phrases par saison, puis deux questions jour / nuit
const nb = (t) => t.replace(/ ([:!?])/g, '\u00a0$1');

export default {
  id: 'saisons',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 4.35, 12.5], [0, 4.0, 0]], couche: [[0, 4.6, 14.5], [0, 4.3, 0]] });
    renard.groupe.position.set(0, 0, 2);
    renard.groupe.scale.setScalar(1.05);
    api.jouer('Wave_One_Hand');
    // l'arbre, compagnon de Renardeau, vit toutes les saisons avec lui (on peut le toucher)
    const ami = await api.objet('arbre', { taille: 0.8, position: [1.3, 0, 2.3], tourne: -0.3, toucher: true });

    // un panneau : image carrée, bord crème, large bande en bas pour le nom de la saison
    const LI = 2.5, HI = 2.5, BORD = 0.11, BAS = 0.5, EP = 0.14;
    const LC = LI + 2 * BORD, HC = HI + BORD + BAS;

    const images = {};
    await Promise.all(IDS.map((id) => new Promise((ok) => {
      const m = new THREE.MeshBasicMaterial({ color: SAISONS[id].secours });
      images[id] = m;
      new THREE.TextureLoader().load(`/images/saison-${id}.webp`, (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 4;
        const r = (t.image.width / t.image.height) / (LI / HI);
        if (r > 1) { t.repeat.set(1 / r, 1); t.offset.set((1 - 1 / r) / 2, 0); } else { t.repeat.set(1, r); t.offset.set(0, (1 - r) / 2); }
        m.map = t;
        m.color.set('#ffffff');
        m.needsUpdate = true;
        ok();
      }, undefined, () => ok());
    })));

    try { await document.fonts.load('800 80px Baloo2'); } catch (e) { /* police par défaut */ }
    const etiquette = (texte, couleur, l = 720, h = 140, taille = 104, fond = null) => {
      const c = document.createElement('canvas');
      c.width = l; c.height = h;
      const g = c.getContext('2d');
      if (fond) { g.fillStyle = fond; g.beginPath(); g.roundRect(4, 4, l - 8, h - 8, h / 2 - 4); g.fill(); }
      g.fillStyle = couleur;
      g.font = `800 ${taille}px Baloo2, system-ui, sans-serif`;
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(texte, l / 2, h / 2 + 6);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return new THREE.MeshBasicMaterial({ map: t, transparent: true });
    };

    // les quatre panneaux, toujours à la même place (comme les saisons qui reviennent chaque année, dans l'ordre)
    const PLACES = { printemps: [-1.56, 6.42], ete: [1.56, 6.42], hiver: [-1.56, 3.15], automne: [1.56, 3.15] };
    const panneaux = {};
    const groupePanneaux = new THREE.Group();
    scene.add(groupePanneaux);
    for (const id of IDS) {
      const [x, y] = PLACES[id];
      const s = SAISONS[id];
      const g = new THREE.Group();
      const cadre = new THREE.Mesh(new THREE.BoxGeometry(LC + 0.16, HC + 0.16, EP * 0.6), new THREE.MeshLambertMaterial({ color: s.couleur }));
      cadre.position.z = -EP * 0.3;
      cadre.castShadow = true;
      const carton = new THREE.Mesh(new THREE.BoxGeometry(LC, HC, EP), new THREE.MeshLambertMaterial({ color: '#FFF8EC' }));
      const image = new THREE.Mesh(new THREE.PlaneGeometry(LI, HI), images[id]);
      image.position.set(0, (BAS - BORD) / 2, EP / 2 + 0.01);
      const nom = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4 * 140 / 720), etiquette(s.titre, s.couleur === '#F2B33D' ? '#B7791F' : s.couleur));
      nom.position.set(0, -HC / 2 + BAS / 2, EP / 2 + 0.012);
      g.add(cadre, carton, image, nom);
      g.position.set(x, y, 0);
      groupePanneaux.add(g);
      api.touchable(g, () => choisir(id));
      panneaux[id] = { g, cadre, x, y };
    }
    // Frise circulaire des saisons dans le décor : les quatre couleurs
    // se suivent, sans signaler la réponse de la question en cours.
    const couronne=new THREE.Mesh(new THREE.RingGeometry(3.28,3.45,64),new THREE.MeshBasicMaterial({color:'#dfbd8b',side:THREE.DoubleSide}));
    couronne.position.set(0,4.78,-.32);groupePanneaux.add(couronne);
    for(const [i,id] of IDS.entries()){
      const a=i/4*Math.PI*2-Math.PI/4;
      const rep=new THREE.Mesh(new THREE.CircleGeometry(.15,24),new THREE.MeshBasicMaterial({color:SAISONS[id].couleur}));
      rep.position.set(Math.sin(a)*3.36,4.78+Math.cos(a)*3.36,-.30);groupePanneaux.add(rep);
    }
    // un poteau central en bois porte les quatre panneaux
    const poteau = new THREE.Mesh(new THREE.BoxGeometry(0.26, 7.8, 0.18), new THREE.MeshLambertMaterial({ color: '#8a5a33' }));
    poteau.position.set(0, 3.9, -0.25);
    poteau.castShadow = true;
    groupePanneaux.add(poteau);

    // pour la fin : le Soleil et la Terre qui tourne sur elle-même (formes simples)
    const ciel = new THREE.Group();
    ciel.position.set(0, 4.9, 0);
    ciel.visible = false;
    scene.add(ciel);
    const astre = new THREE.Mesh(new THREE.SphereGeometry(0.95, 32, 20), new THREE.MeshBasicMaterial({ color: '#F2B33D' }));
    astre.position.x = -2.05;
    const halo = new THREE.Mesh(new THREE.SphereGeometry(1.2, 32, 20), new THREE.MeshBasicMaterial({ color: '#FFE08A', transparent: true, opacity: 0.45 }));
    astre.add(halo);
    // la Terre : océan bleu et terres vertes, qui tourne
    const terre = new THREE.Group();
    terre.position.x = 1.25;
    const boule = new THREE.Mesh(new THREE.SphereGeometry(1.35, 40, 28), new THREE.MeshBasicMaterial({ color: '#3F8FD8' }));
    terre.add(boule);
    for (const [lat, lon, r] of [[0.5, 0, 0.55], [-0.3, 1.6, 0.6], [0.2, 3.2, 0.5], [-0.6, 4.6, 0.45], [0.9, 2.4, 0.4]]) {
      const tache = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), new THREE.MeshBasicMaterial({ color: '#3AA565' }));
      tache.scale.set(1, 1, 0.25);
      const p = new THREE.Vector3(Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)).multiplyScalar(1.3);
      tache.position.copy(p);
      tache.lookAt(p.clone().multiplyScalar(2));
      terre.add(tache);
    }
    // l'ombre : une demi-sphère sombre, fixe, du côté qui ne voit pas le Soleil
    const ombre = new THREE.Mesh(new THREE.SphereGeometry(1.5, 40, 28, 0, Math.PI), new THREE.MeshBasicMaterial({ color: '#1A2540', transparent: true, opacity: 0.72, side: THREE.DoubleSide }));
    ombre.position.x = 1.25;
    ombre.rotation.y = Math.PI / 2; // la demi-sphère couvre le côté droit, loin du Soleil
    const motJour = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6 * 140 / 400), etiquette('☀️ jour', '#B7791F', 400, 140, 92, '#FFF8EC'));
    motJour.position.set(0.35, -1.95, 0.8);
    const motNuit = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6 * 140 / 400), etiquette('🌙 nuit', '#FFF8EC', 400, 140, 92, '#23324A'));
    motNuit.position.set(2.1, -1.95, 0.8);
    motJour.visible = motNuit.visible = false;
    // Repère solidaire de la Terre : il passe réellement du jour à la nuit.
    const repere=new THREE.Mesh(new THREE.SphereGeometry(.09,12,10),new THREE.MeshBasicMaterial({color:'#f9a54e'}));repere.position.set(0,0,1.36);terre.add(repere);
    const rayons=new THREE.Group();for(let j=-1;j<=1;j++){const ligne=new THREE.Mesh(new THREE.BoxGeometry(1.05,.026,.026),new THREE.MeshBasicMaterial({color:'#f6ce67'}));ligne.position.set(-.6,j*.45,0);rayons.add(ligne);}
    ciel.add(astre, terre, ombre, motJour, motNuit,rayons);

    const dire = (t) => api.dire(t.replace(/\u00a0/g, ' '));
    const IDEE = 'Il y a quatre saisons. Écoute, puis touche la bonne saison !';
    hud.consigne('La roue des saisons');
    hud.question(nb(IDEE));
    hud.temps(0);
    dire(IDEE);

    // huit phrases : deux par saison, jamais deux fois de suite la même saison
    const tirage = Object.fromEntries(IDS.map((id) => [id, api.melanger(INDICES[id]).slice(0, 2)]));
    let ordre;
    do { ordre = api.melanger([...IDS, ...IDS]); } while (ordre.some((s, i) => i > 0 && s === ordre[i - 1]));
    const vus=new Set();
    const questions=ordre.map(id=>{const indice=tirage[id].pop(),ancien=IDS[(IDS.indexOf(id)+3)%4],cycle=vus.has(id);vus.add(id);return {id,cycle,ancien,indice:cycle?['🔄','Quelle saison vient après '+SAISONS[ancien].nom+' ?',indice[2]]:indice};});

    let manche = -1, juste = 0, ouvert = false, phase = 'saisons', bonJN = null, jnFaits = 0, jnJustes = 0;
    const ecran = (v) => { const p = v.clone().project(camera); return [Math.round(((p.x + 1) / 2) * innerWidth), Math.round(((1 - p.y) / 2) * innerHeight)]; };
    const exposer = () => {
      window.__saisons = {
        ouvert, manche, phase, cycles:questions.filter(q=>q.cycle).length, decor:'roue-et-repere-terre', bon: phase === 'saisons' && manche >= 0 && manche < MANCHES ? questions[manche].id : bonJN,
        points: Object.fromEntries(IDS.map((id) => [id, ecran(new THREE.Vector3(panneaux[id].x, panneaux[id].y + 0.2, 0))])),
      };
    };
    const redire = () => {
      if (!ouvert) return;
      if (phase === 'saisons') dire(questions[manche].indice[1]); else dire(jnQuestion);
      api.jouer('Talk_with_Hands_Open');
    };
    const boutonSon = [{ html: '🔊', classe: 'bleu', action: redire, touche: ' ' }];

    const finir = () => {
      hud.question(null);
      hud.consigne('');
      api.boutons([]);
      const total = juste + jnJustes;
      hud.score(total);
      hud.temps(1);
      api.jouer(total >= 6 ? 'Victory_Cheer' : 'Motivational_Cheer');
      const s = total > 1 ? 's' : '';
      api.terminer(total >= 9 ? 3 : total >= 6 ? 2 : 1, `${total} bonne${s} réponse${s} sur 10. Il y a quatre saisons : le printemps, l'été, l'automne et l'hiver !`);
    };

    // ---------- les questions jour / nuit
    let jnQuestion = '';
    const JN = [
      { q: 'La Terre tourne. Le côté tourné vers le Soleil, c\'est le jour ou la nuit ?', bon: 'jour',
        oui: 'Oui ! Le côté tourné vers le Soleil a le jour.', non: 'Le côté tourné vers le Soleil a le jour.' },
      { q: 'Et l\'autre côté, celui qui ne voit pas le Soleil ?', bon: 'nuit',
        oui: 'Oui ! L\'autre côté a la nuit.', non: 'L\'autre côté, sans Soleil, a la nuit.' },
    ];
    const questionJN = () => {
      if (jnFaits >= JN.length) return finir();
      const q = JN[jnFaits];
      jnQuestion = q.q;
      bonJN = q.bon;
      hud.consigne(`Question ${MANCHES + jnFaits + 1} / 10 — jour ou nuit ?`);
      hud.question(nb(q.q));
      dire(q.q);
      api.jouer('Talk_with_Hands_Open');
      api.boutons([
        { html: '☀️ Jour', classe: 'texte', action: () => repondreJN('jour') },
        { html: '🌙 Nuit', classe: 'encre texte', action: () => repondreJN('nuit') },
        ...boutonSon,
      ]);
      ouvert = true;
      exposer();
    };
    const repondreJN = (r) => {
      if (!ouvert) return;
      ouvert = false;
      const q = JN[jnFaits];
      jnFaits++;
      exposer();
      hud.temps((MANCHES + jnFaits) / 10);
      (q.bon === 'jour' ? motJour : motNuit).visible = true;
      if (r === q.bon) {
        jnJustes++;
        hud.score(juste + jnJustes);
        hud.bandeau('Bravo !', '#2E8B57', 900);
        api.etinceler(new THREE.Vector3(q.bon === 'jour' ? 0.4 : 2, 4.9, 1.6));
        hud.question(nb(q.oui));
        dire(q.oui);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        ami?.reagir(true);
        api.apres(3.2, questionJN);
      } else {
        hud.question(nb(q.non));
        dire(q.non);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        ami?.reagir(false);
        api.apres(4, questionJN);
      }
    };
    const versJourNuit = async () => {
      phase = 'jour';
      ouvert = false;
      exposer();
      api.boutons(boutonSon);
      await api.tween(groupePanneaux.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.45, 'entreeSortie');
      groupePanneaux.visible = false;
      for (const id of IDS) api.intouchable(panneaux[id].g);
      ciel.visible = true;
      ciel.scale.setScalar(0.01);
      await api.tween(ciel.scale, { x: 1, y: 1, z: 1 }, 0.5, 'rebond');
      const t = 'Bravo pour les saisons ! Regarde : la Terre tourne sur elle-même, devant le Soleil.';
      hud.question(nb(t));
      dire(t);
      api.jouer('Talk_with_Left_Hand_Raised');
      api.apres(4.2, questionJN);
    };

    // ---------- les saisons
    const nouvelle = () => {
      manche++;
      for (const id of IDS) {
        panneaux[id].cadre.material.color.set(SAISONS[id].couleur);
        api.tween(panneaux[id].g.scale, { x: 1, y: 1, z: 1 }, 0.25, 'sortie');
      }
      if (manche >= MANCHES) return versJourNuit();
      const [emoji, phrase] = questions[manche].indice;
      hud.consigne(`Question ${manche + 1} / 10 — touche la bonne saison`);
      hud.question(nb(`${emoji} ${phrase}`));
      dire(phrase);
      api.jouer('Talk_with_Hands_Open');
      ouvert = true;
      exposer();
    };

    const choisir = (id) => {
      if (!ouvert || phase !== 'saisons') return;
      ouvert = false;
      const q = questions[manche];
      exposer();
      hud.temps((manche + 1) / 10);
      const s = SAISONS[q.id];
      const bonP = panneaux[q.id];
      bonP.cadre.material.color.set('#2E8B57');
      api.tween(bonP.g.scale, { x: 1.08, y: 1.08, z: 1.08 }, 0.35, 'rebond');
      for (const autre of IDS) if (autre !== q.id) api.tween(panneaux[autre].g.scale, { x: 0.88, y: 0.88, z: 0.88 }, 0.3, 'entreeSortie');
      if (id === q.id) {
        hud.score(++juste);
        api.etinceler(new THREE.Vector3(bonP.x, bonP.y, 0.6));
        hud.bandeau('Bravo !', '#2E8B57', 900);
        const t = q.cycle?`Oui ! Après ${SAISONS[q.ancien].nom}, vient ${s.nom}.`:`Oui ! ${s.en}, ${q.indice[2]}.`;
        hud.question(nb(t));
        dire(t);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        ami?.reagir(true);
        api.apres(2.8, nouvelle);
      } else {
        // l'erreur est expliquée : on montre la bonne saison
        panneaux[id].cadre.material.color.set('#C0392B');
        const t = q.cycle?`Après ${SAISONS[q.ancien].nom}, vient ${s.nom}.`:`C'est ${s.nom}. ${s.en}, ${q.indice[2]}.`;
        hud.question(nb(t));
        dire(t);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        ami?.reagir(false);
        api.apres(4, nouvelle);
      }
    };

    api.boutons(boutonSon);
    exposer();
    api.apres(4.5, nouvelle);

    let t = 0;
    return (dt) => {
      t += dt;
      if (groupePanneaux.visible) for (const [i, id] of IDS.entries()) panneaux[id].g.position.y = panneaux[id].y + Math.sin(t * 1.3 + i * 1.7) * 0.02;
      if (ciel.visible) { terre.rotation.y += dt * 0.8; halo.scale.setScalar(1 + Math.sin(t * 3) * 0.05); }
    };
  },
};
