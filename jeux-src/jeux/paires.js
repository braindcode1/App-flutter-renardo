// Jeu — Les paires cachées : une machine retient où sont les choses parce qu'elle les a déjà vues.
// Six gobelets retournés (puis huit) cachent des paires d'objets. Pas de chrono, pas de vies.
export default {
  id: 'paires',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    const NOMS = {
      bonbon: 'un bonbon', etoile: 'une étoile', champignon: 'un champignon',
      coccinelle: 'une coccinelle', domino: 'un domino', crepe: 'une crêpe', pomme: 'une pomme',
    };
    const PLATEAUX = [
      // 2 rangées de 3, puis 3 rangées de 3 sans la case du milieu (8 gobelets) : cela tient mieux à l'écran tenu debout
      { objets: ['bonbon', 'etoile', 'champignon'], rangees: [0.3, 2.1], trou: false },
      { objets: ['coccinelle', 'domino', 'crepe', 'pomme'], rangees: [-0.6, 1.2, 3.0], trou: true },
    ];
    const COLONNES = [-1.5, 0, 1.5];
    const TOTAL = 7;
    await api.chargerObjets(Object.keys(NOMS), 0.78);
    await api.chargerObjets(['gobelet'], 1.05);
    api.foret(false);
    api.cadrer({ debout: [[0, 8.8, 7.6], [0, 0, -0.9]], couche: [[0, 6.4, 6.6], [0, 0, 0.6]] });
    renard.groupe.position.set(0, 0, -3.7);
    api.jouer('Idle_11');

    // le tapis de jeu, dessiné en code (bord orange, feutre vert sapin, liseré or)
    const plat = (l, p, couleur, y) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(l, 0.06, p), new THREE.MeshLambertMaterial({ color: couleur }));
      m.position.set(0, y, 1.2);
      m.receiveShadow = true;
      scene.add(m);
    };
    plat(4.9, 5.7, '#E8731A', 0.03);
    plat(4.66, 5.46, '#F2B33D', 0.05);
    plat(4.5, 5.3, '#1F5B45', 0.07);
    const SOL = 0.1;

    // le modèle officiel du gobelet est déjà retourné (ouverture vers le bas) : on le pose tel quel
    const gobeletRetourne = () => api.copie('gobelet');

    let cases = [], ouverts = [], occupe = true, trouvees = 0, rates = 0, plateau = -1, fini = false;

    const installer = async () => {
      plateau++;
      occupe = true;
      const { objets, rangees, trou } = PLATEAUX[plateau];
      const tirage = api.melanger([...objets, ...objets]);
      const echelle = 1;
      cases = [];
      ouverts = [];
      let i = 0;
      for (const z of rangees) {
        for (const x of COLONNES) {
          if (trou && x === 0 && z === rangees[1]) continue;
          const nom = tirage[i++];
          const objet = api.copie(nom);
          objet.position.set(x, SOL, z);
          objet.visible = false;
          scene.add(objet);
          const gobelet = gobeletRetourne();
          gobelet.position.set(x, SOL, z);
          gobelet.scale.setScalar(0.001);
          scene.add(gobelet);
          const c = { nom, objet, gobelet, x, z, etat: 'cache', echelle };
          cases.push(c);
          api.touchable(gobelet, () => toucher(c));
          api.tween(gobelet.scale, { x: echelle, y: echelle, z: echelle }, 0.45, 'rebond');
        }
      }
      hud.consigne(plateau === 0 ? 'Touche deux gobelets : trouve les paires !' : 'Encore 4 paires, avec de nouveaux objets !');
      await api.attendre(0.55);
      occupe = false;
    };

    const lever = (c) => {
      c.etat = 'ouvert';
      c.objet.visible = true;
      c.objet.scale.setScalar(0.6);
      api.tween(c.objet.scale, { x: 1, y: 1, z: 1 }, 0.3, 'rebond');
      api.intouchable(c.gobelet);
      api.tween(c.gobelet.rotation, { x: -0.45 }, 0.35, 'sortie');
      return api.tween(c.gobelet.position, { y: SOL + 1.25 }, 0.35, 'rebond');
    };
    const baisser = async (c) => {
      api.tween(c.gobelet.rotation, { x: 0 }, 0.3, 'sortie');
      await api.tween(c.gobelet.position, { y: SOL }, 0.3, 'sortie');
      c.objet.visible = false;
      c.etat = 'cache';
      api.touchable(c.gobelet, () => toucher(c));
    };

    const toucher = async (c) => {
      if (occupe || fini || c.etat !== 'cache') return;
      occupe = true;
      await lever(c);
      ouverts.push(c);
      if (ouverts.length < 2) { occupe = false; return; }
      const [a, b] = ouverts;
      ouverts = [];
      if (a.nom === b.nom) {
        // une paire : les objets restent, les gobelets s'en vont
        a.etat = b.etat = 'trouve';
        hud.score(++trouvees);
        hud.temps(1 - trouvees / TOTAL);
        hud.bandeau(`Une paire ! ${trouvees} / ${TOTAL}`, '#2E8B57', 900);
        hud.consigne(`Bravo, deux ${NOMS[a.nom].replace(/^une? /, '')}s : c'est une paire !`);
        api.jouer('Clapping_Run', { boucle: false, puis: 'Idle_11' });
        for (const k of [a, b]) {
          api.etinceler(new THREE.Vector3(k.x, SOL + 0.6, k.z));
          api.tween(k.gobelet.scale, { x: 0.001, y: 0.001, z: 0.001 }, 0.3, 'sortie').then(() => scene.remove(k.gobelet));
        }
        await api.attendre(0.7);
        if (cases.every((k) => k.etat === 'trouve')) return plateauFini();
      } else {
        // pas pareil : on laisse regarder une seconde, puis les gobelets redescendent
        rates++;
        const phrase = `${NOMS[a.nom]} et ${NOMS[b.nom]}`;
        // pas de bandeau ici : il cacherait les objets pendant la seconde où l'enfant les regarde
        hud.consigne(`Pas pareil : ${phrase}. Retiens où ils sont !`);
        for (const k of [a, b]) api.etinceler(new THREE.Vector3(k.x, SOL + 1.6, k.z), '#C0392B');
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        await api.attendre(1);
        await Promise.all([baisser(a), baisser(b)]);
      }
      occupe = false;
    };

    const plateauFini = async () => {
      if (plateau < PLATEAUX.length - 1) {
        hud.bandeau('Bravo ! Nouveau tapis', '#7754BC', 1100);
        await api.attendre(0.9);
        await Promise.all(cases.map((k) => api.tween(k.objet.scale, { x: 0.001, y: 0.001, z: 0.001 }, 0.3, 'sortie')));
        for (const k of cases) scene.remove(k.objet);
        return installer();
      }
      fini = true;
      hud.consigne('Tu as tout retrouvé !');
      api.jouer('Victory_Cheer');
      api.terminer(rates <= 6 ? 3 : rates <= 12 ? 2 : 1,
        `Tu as trouvé les ${TOTAL} paires ! Comme une machine, tu retiens mieux ce que tu as déjà vu.`);
    };

    hud.temps(1);
    api.boutons([]);
    api.dire("Une machine retient où sont les choses parce qu'elle les a déjà vues. Toi aussi : plus tu observes, mieux tu te souviens. Touche deux gobelets pour trouver les paires !");
    installer();

    // crochet de test : position à l'écran et état de chaque gobelet (aucun effet sur le jeu)
    window.__paires = () => ({
      occupe, fini, trouvees, rates,
      cases: cases.map((k) => {
        const p = new THREE.Vector3(k.x, SOL + 0.45, k.z).project(api.camera);
        return { nom: k.nom, etat: k.etat, x: (p.x + 1) / 2 * innerWidth, y: (1 - p.y) / 2 * innerHeight };
      }),
    });

    return (dt) => {
      // les objets se balancent doucement, toujours de face (une étoile vue de côté ne se reconnaît pas)
      for (const k of cases) if (k.objet.visible) k.objet.rotation.y = Math.sin(api.etat.temps * 2.2 + k.x) * 0.45;
    };
  },
};
