// Le gobelet magique : suivre des yeux l'objet caché, comme une machine qui suit un objet image après image.
export default {
  id: 'gobelet',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    await api.chargerObjets(['gobelet'], 0.85);
    await api.chargerObjets(['etoile'], 0.5);
    api.foret(false);
    api.cadrer({ debout: [[0, 4.3, 10.5], [0, 2.05, 0.6]], couche: [[0, 3.6, 7.6], [0, 1.3, 0.6]] });
    renard.groupe.position.set(0, 0, -1.3);
    api.jouer('Idle_11');
    api.boutons([]);

    // table dessinée en code : plateau, nappe et quatre pieds
    const HAUT = 0.6, ZT = 1.6;
    const bois = new THREE.MeshLambertMaterial({ color: '#b9793f' });
    const plateau = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.16, 2.5), bois);
    plateau.position.set(0, HAUT - 0.08, ZT);
    plateau.castShadow = plateau.receiveShadow = true;
    scene.add(plateau);
    const nappe = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.02, 2.1), new THREE.MeshLambertMaterial({ color: '#FFF8EC' }));
    nappe.position.set(0, HAUT + 0.005, ZT);
    nappe.receiveShadow = true;
    scene.add(nappe);
    for (const x of [-2, 2]) for (const z of [-1, 1]) {
      const pied = new THREE.Mesh(new THREE.BoxGeometry(0.18, HAUT - 0.16, 0.18), bois);
      pied.position.set(x, (HAUT - 0.16) / 2, ZT + z);
      pied.castShadow = true;
      scene.add(pied);
    }

    // trois gobelets retournés ; `leve` monte et descend, `g` glisse sur la table
    const PLACES = [-1.35, 0, 1.35];
    const Y = HAUT + 0.02, LEVE = 0.8;
    const boite = new THREE.Box3().setFromObject(api.copie('gobelet'));
    const hGob = boite.max.y - boite.min.y;
    // largeur du modèle près du pied et près du sommet : un gobelet « tête en bas » est plus large en bas
    const largeur = (y0, y1) => {
      let m = 0;
      const v = new THREE.Vector3();
      api.copie('gobelet').traverse((o) => {
        if (!o.isMesh) return;
        o.updateWorldMatrix(true, false);
        const p = o.geometry.attributes.position;
        for (let i = 0; i < p.count; i++) {
          v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld);
          if (v.y >= y0 && v.y <= y1) m = Math.max(m, Math.hypot(v.x, v.z));
        }
      });
      return m;
    };
    const RETOURNER = largeur(0, hGob * 0.2) < largeur(hGob * 0.8, hGob);
    const etoile = api.copie('etoile');
    etoile.visible = false;
    const gobelets = PLACES.map((x) => {
      const g = new THREE.Group();
      // le modèle officiel est déjà large en bas : on le retourne seulement s'il ne l'est pas (ouverture vers la table)
      const leve = new THREE.Group();
      const modele = api.copie('gobelet');
      if (RETOURNER) { modele.rotation.x = Math.PI; modele.position.y = hGob; }
      leve.add(modele);
      g.add(leve);
      g.position.set(x, Y, ZT);
      g.userData.leve = leve;
      scene.add(g);
      api.touchable(g, (o) => choisir(o));
      return g;
    });
    const places = [...gobelets]; // places[i] = le gobelet posé à la place i
    const lever = (g) => api.tween(g.userData.leve.position, { y: LEVE }, 0.45, 'sortie');
    const baisser = (g) => api.tween(g.userData.leve.position, { y: 0 }, 0.4, 'entreeSortie');

    const MANCHES = [[3, 0.95], [3, 0.82], [4, 0.72], [5, 0.62], [5, 0.55], [6, 0.5]]; // [échanges, secondes par échange]
    let manche = -1, trouvees = 0, phase = 'attente', bon = null, dernier = -1;
    const echanges = []; // déplacements en cours, animés dans la boucle

    const echanger = (i, j, duree) => new Promise((ok) => {
      const a = places[i], b = places[j];
      places[i] = b; places[j] = a;
      const cx = (PLACES[i] + PLACES[j]) / 2, r = Math.abs(PLACES[i] - PLACES[j]) / 2;
      const sens = api.hasard(2) ? 1 : -1; // lequel des deux passe devant
      echanges.push({ a, b, cx, r, rz: Math.min(0.62, r * 0.7) * sens, sa: PLACES[i] < PLACES[j] ? -1 : 1, t: 0, duree, ok });
    });

    const jouerManche = async () => {
      manche++;
      if (manche >= MANCHES.length) return finir();
      phase = 'montre';
      hud.temps(1 - manche / MANCHES.length);
      hud.consigne('Regarde bien…');
      api.jouer('Idle_11');
      bon = gobelets[api.hasard(3)];
      bon.add(etoile);
      etoile.position.set(0, 0, 0);
      etoile.visible = true;
      await api.attendre(0.4);
      await lever(bon);
      api.etinceler(bon.position.clone().setY(Y + 0.5));
      await api.attendre(manche === 0 ? 2.6 : 1.1);
      await baisser(bon);
      etoile.visible = false;
      await api.attendre(0.35);
      phase = 'melange';
      const [n, duree] = MANCHES[manche];
      for (let k = 0; k < n; k++) {
        let p;
        do { p = api.hasard(3); } while (p === dernier);
        dernier = p;
        const [i, j] = [[0, 1], [1, 2], [0, 2]][p];
        await echanger(i, j, duree);
        await api.attendre(0.12);
      }
      phase = 'choix';
      hud.consigne('Où est l\u2019étoile ? Touche un gobelet.');
      if (manche === 0) api.dire('Où est l\u2019étoile ? Touche le bon gobelet.');
      api.jouer('Listening_Gesture');
    };

    async function choisir(g) {
      if (phase !== 'choix') return; // touchers ignorés pendant le mélange
      phase = 'reponse';
      etoile.visible = true;
      const ici = bon.position.clone().setY(Y + 0.45);
      if (g === bon) {
        hud.score(++trouvees);
        await lever(g);
        api.etinceler(ici);
        api.etinceler(ici.clone().setY(Y + 0.8), '#E8731A');
        hud.bandeau('Bravo !', '#2E8B57', 1200);
        hud.consigne('Tu l\u2019as suivie des yeux !');
        api.jouer('Hop_with_Arms_Raised', { boucle: false, puis: 'Idle_11' });
        await api.attendre(1.5);
        await baisser(g);
      } else {
        await lever(g);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        await api.attendre(0.35);
        await lever(bon);
        hud.bandeau('Elle était ici.', '#C0392B', 2200);
        hud.consigne('Suis bien le gobelet des yeux !');
        api.dire('Elle était ici. Suis bien le gobelet des yeux !');
        await api.attendre(2.6);
        await Promise.all([baisser(g), baisser(bon)]);
      }
      etoile.visible = false;
      await api.attendre(0.3);
      jouerManche();
    }

    const finir = () => {
      phase = 'fin';
      hud.temps(0);
      hud.consigne('');
      api.jouer(trouvees >= 3 ? 'Victory_Cheer' : 'Motivational_Cheer');
      const debut = trouvees === 0 ? 'L\u2019étoile était bien cachée !'
        : `Tu as retrouvé l\u2019étoile ${trouvees} fois sur ${MANCHES.length} !`;
      api.terminer(trouvees >= 5 ? 3 : trouvees >= 3 ? 2 : 1,
        `${debut} Une machine suit un objet image après image, sans le quitter des yeux.`);
    };

    api.dire('Une machine peut suivre un objet en le regardant image après image, sans le quitter des yeux. Fais comme elle : suis le gobelet de l\u2019étoile !');
    jouerManche();

    const doux = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
    return (dt) => {
      for (let n = echanges.length - 1; n >= 0; n--) {
        const e = echanges[n];
        e.t = Math.min(1, e.t + dt / e.duree);
        const angle = doux(e.t) * Math.PI;
        // demi-ellipse : a part de son côté et passe par +rz, b fait le chemin inverse par −rz
        const dx = Math.cos(angle) * e.r * e.sa, dz = Math.sin(angle) * e.rz;
        e.a.position.set(e.cx + dx, Y, ZT + dz);
        e.b.position.set(e.cx - dx, Y, ZT - dz);
        if (e.t >= 1) { echanges.splice(n, 1); e.ok(); }
      }
    };
  },
};
