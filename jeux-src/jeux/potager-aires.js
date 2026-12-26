// jeux/potager-aires.js
// Jeu — Le potager de Renardeau : les aires (maths, après la leçon 164 « Les aires »).
// Sur un quadrillage de 6 × 5 carreaux, l'enfant touche un carreau : le potager s'agrandit depuis le coin orange
// jusqu'à ce carreau. Il doit obtenir l'aire demandée en carreaux. Tout rectangle qui convient est accepté.
// Ensuite, une clôture fait le tour du potager : l'enfant compte ses morceaux (le périmètre).
// Pas de chrono, pas de vies. Toutes les réponses sont calculées par le code ; une erreur est toujours expliquée.
// Décor, carreaux, pousses et clôture : des formes simples three.js. Compagnons : la poule et la fleur officielles.
const COLS = 6, RANGS = 5, PAS = 0.72;
const MANCHES = 6;
const IDEE = "L'aire, c'est la place à plat : on compte les carreaux. Le périmètre, c'est le tour.";
const VIDE = '#D7ECB0', TERRE = '#9B6A3C';

const car = (n) => `${n} ${n > 1 ? 'carreaux' : 'carreau'}`;
const desc = (a, b) => `${b} ${b > 1 ? 'rangées' : 'rangée'} de ${car(a)}`;

export default {
  id: 'potager-aires',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 9, 5.6], [0, 0.4, -1]], couche: [[0, 7.5, 7], [0, 0.4, -0.8]] });

    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
    const X0 = -(COLS * PAS) / 2, Z0 = (RANGS * PAS) / 2;
    const cx = (c) => X0 + PAS / 2 + c * PAS;
    const cz = (r) => Z0 - PAS / 2 - r * PAS;

    // ---------- le quadrillage : un fond sombre, des carreaux clairs (les traits du quadrillage sont les joints)
    const fond = new THREE.Mesh(new THREE.BoxGeometry(COLS * PAS + 0.3, 0.06, RANGS * PAS + 0.3), mat('#5C4128'));
    fond.position.set(0, 0.03, 0);
    fond.receiveShadow = true;
    scene.add(fond);
    // Bordure de pierres autour du potager.
    const pierres=new THREE.InstancedMesh(new THREE.BoxGeometry(.23,.075,.18),mat('#c4b090'),24);const pm=new THREE.Matrix4();for(let i=0;i<24;i++)pierres.setMatrixAt(i,pm.makeTranslation(-COLS*PAS/2+i%12*(COLS*PAS/12),.04,(i<12?1:-1)*(RANGS*PAS/2+.28)));scene.add(pierres);

    const geoCase = new THREE.BoxGeometry(PAS - 0.06, 0.05, PAS - 0.06);
    const geoTige = new THREE.CylinderGeometry(0.025, 0.03, 0.16, 6);
    const geoFeuille = new THREE.SphereGeometry(0.07, 8, 6);
    const matTige = mat('#2E8B57'), matFeuille = mat('#3AA565');
    const creerPousse = () => {
      const g = new THREE.Group();
      const t = new THREE.Mesh(geoTige, matTige);
      t.position.set(0, 0.08, 0);
      g.add(t);
      for (const s of [-1, 1]) {
        const f = new THREE.Mesh(geoFeuille, matFeuille);
        f.scale.set(1, 0.45, 0.65);
        f.position.set(s * 0.06, 0.16, 0);
        f.rotation.set(0, 0, s * 0.5);
        f.castShadow = true;
        g.add(f);
      }
      return g;
    };

    const cases = [];
    for (let r = 0; r < RANGS; r++) {
      const ligne = [];
      for (let c = 0; c < COLS; c++) {
        const m = new THREE.Mesh(geoCase, mat(VIDE));
        m.position.set(cx(c), 0.085, cz(r));
        m.receiveShadow = true;
        scene.add(m);
        const pousse = creerPousse();
        pousse.position.set(cx(c), 0.11, cz(r));
        pousse.visible = false;
        scene.add(pousse);
        api.touchable(m, () => toucherCase(c, r));
        ligne.push({ m, pousse });
      }
      cases.push(ligne);
    }
    // le coin fixe du potager : un piquet orange
    const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.45, 10), mat('#E8731A'));
    coin.position.set(X0, 0.25, Z0);
    coin.castShadow = true;
    scene.add(coin);

    // ---------- Renardeau et ses compagnons, derrière le potager
    renard.groupe.position.set(0, 0, -2.8);
    renard.groupe.scale.setScalar(1.25);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    const poule = await api.animal('poule', { taille: 0.6, position: [-1.75, 0, -2.6], tourne: 0.3, toucher: true });
    const fleur = await api.objet('fleur', { taille: 0.7, position: [1.75, 0, -2.6], tourne: -0.3 });

    // ---------- état
    const POOLS = [[4, 6], [8, 9, 10], [12, 15], [16, 18, 20], [24, 25, 30]];
    const tirage = POOLS.map((p) => p[api.hasard(p.length)]);
    const reste = [6, 8, 10, 12, 15, 18, 20].filter((t) => !tirage.includes(t));
    tirage.splice(3, 0, reste[api.hasard(reste.length)]);

    let manche = -1, points = 0, phase = 'attente', ouvert = false, w = 0, h = 0, cible = 0, erreurs = 0, bon = -1, nb = 0,indices=0,indiceDonne=false;
    let cloture = null, planches = [];

    /** Tous les rectangles du quadrillage qui ont l'aire t (largeur, nombre de rangées). */
    const sols = (t) => {
      const s = [];
      for (let a = 1; a <= COLS; a++) for (let b = 1; b <= RANGS; b++) if (a * b === t) s.push([a, b]);
      return s;
    };

    const ecran = (x, y, z) => {
      camera.updateMatrixWorld();
      const v = new THREE.Vector3(x, y, z).project(camera);
      return [Math.round(((v.x + 1) / 2) * innerWidth), Math.round(((1 - v.y) / 2) * innerHeight)];
    };
    const exposer = () => {
      window['__potager-aires'] = {
        phase, ouvert, manche, cible, w, h, bon, nb, erreurs, points,indices,pierres:pierres.count,
        solution: sols(cible)[0] || null,
        cases: cases.map((l, r) => l.map((_, c) => ecran(cx(c), 0.11, cz(r)))),
      };
    };

    const dessiner = () => {
      cases.forEach((l, r) => l.forEach((k, c) => {
        const dans = c < w && r < h;
        k.m.material.color.set(dans ? TERRE : VIDE);
        if (dans && !k.pousse.visible) {
          k.pousse.visible = true;
          k.pousse.scale.setScalar(0.01);
          api.tween(k.pousse.scale, { x: 1, y: 1, z: 1 }, 0.3, 'rebond');
        } else if (!dans) k.pousse.visible = false;
      }));
    };
    const milieu = () => new THREE.Vector3(X0 + (w * PAS) / 2, 0.5, Z0 - (h * PAS) / 2);

    // ---------- la clôture : un morceau par côté de carreau, posé dans l'ordre du tour
    const geoPlanche = new THREE.BoxGeometry(PAS - 0.1, 0.16, 0.1);
    const geoPiquet = new THREE.BoxGeometry(0.09, 0.34, 0.09);
    const matPl = [mat('#F2B33D'), mat('#FFF8EC')], matPiquet = mat('#8A5A33');
    const enleverCloture = () => { if (cloture) { scene.remove(cloture); cloture = null; } planches = []; };
    const construireCloture = async () => {
      enleverCloture();
      cloture = new THREE.Group();
      scene.add(cloture);
      const xa = X0, xb = X0 + w * PAS, za = Z0, zb = Z0 - h * PAS;
      const piquets = [];
      for (let i = 0; i <= w; i++) piquets.push([xa + i * PAS, za], [xa + i * PAS, zb]);
      for (let j = 1; j < h; j++) piquets.push([xa, za - j * PAS], [xb, za - j * PAS]);
      for (const [x, z] of piquets) {
        const p = new THREE.Mesh(geoPiquet, matPiquet);
        p.position.set(x, 0.23, z);
        p.castShadow = true;
        cloture.add(p);
      }
      const segs = [];
      for (let i = 0; i < w; i++) segs.push([xa + (i + 0.5) * PAS, za, 0]);
      for (let i = 0; i < h; i++) segs.push([xb, za - (i + 0.5) * PAS, 1]);
      for (let i = 0; i < w; i++) segs.push([xb - (i + 0.5) * PAS, zb, 0]);
      for (let i = 0; i < h; i++) segs.push([xa, zb + (i + 0.5) * PAS, 1]);
      for (let k = 0; k < segs.length; k++) {
        const [x, z, v] = segs[k];
        const p = new THREE.Mesh(geoPlanche, matPl[k % 2]);
        p.position.set(x, 0.24, z);
        p.rotation.set(0, v ? Math.PI / 2 : 0, 0);
        p.scale.set(1, 0.01, 1);
        p.castShadow = true;
        cloture.add(p);
        planches.push(p);
        api.tween(p.scale, { y: 1 }, 0.25, 'rebond');
        await api.attendre(0.07);
      }
    };
    /** Les morceaux sautent un par un, dans l'ordre du tour : on voit qu'on les compte tous. */
    const vagueCloture = () => {
      planches.forEach((p, k) => api.apres(k * 0.08, () => {
        api.tween(p.position, { y: 0.42 }, 0.12, 'sortie').then(() => api.tween(p.position, { y: 0.24 }, 0.25, 'rebond'));
      }));
    };

    // ---------- déroulé
    const questionAire = () => `Fais un potager de ${cible} carreaux.`;

    const finir = () => {
      phase = 'fin';
      ouvert = false;
      api.boutons([]);
      hud.question(null);
      hud.consigne('');
      exposer();
      api.jouer(points >= 6 ? 'Victory_Cheer' : 'Motivational_Cheer', { boucle: false, puis: 'Idle_11' });
      api.terminer(points >= 10 ? 3 : points >= 6 ? 2 : 1, `${points} points sur 12. L'aire compte les carreaux, le périmètre fait le tour !`);
    };

    const nouvelle = () => {
      manche++;
      if (manche >= MANCHES) return finir();
      cible = tirage[manche];
      erreurs = 0;indiceDonne=false;
      bon = -1;
      nb = 0;
      w = 1;
      h = 1;
      enleverCloture();
      dessiner();
      phase = 'aire';
      hud.consigne(`Potager ${manche + 1}/${MANCHES} · aire ${w*h}/${cible}`);
      hud.question(questionAire());
      api.dire(questionAire());
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.boutons([{html:'✔ Valider',classe:'vert texte',action:valider,touche:'Enter'},{html:'Indice',classe:'texte violet',action:()=>{if(!ouvert||indiceDonne||phase!=='aire')return;indiceDonne=true;indices++;const n=sols(cible)[0][0];hud.question(`Essaie un rectangle de ${n} colonnes. Combien de rangées ?`);api.dire(`Essaie ${n} colonnes.`);exposer();}}]);
      exposer();
      api.apres(0.4, () => { ouvert = true; exposer(); });
    };

    const toucherCase = (c, r) => {
      if (phase !== 'aire' || !ouvert) return;
      w = c + 1;
      h = r + 1;
      hud.consigne(`${w} × ${h} = ${w*h} / ${cible} carreaux`);
      dessiner();
      exposer();
    };

    const valider = () => {
      if (phase !== 'aire' || !ouvert) return;
      ouvert = false;
      const a = w * h;
      exposer();
      if (a === cible) {
        if (erreurs === 0) hud.score(++points);
        hud.bandeau('Bravo !', '#2E8B57', 900);
        api.etinceler(milieu());
        poule?.reagir(true);
        fleur?.reagir(true);
        // même aire, autre forme : un autre rectangle du quadrillage qui convient aussi
        const autre = sols(cible).find(([x, y]) => Math.min(x, y) !== Math.min(w, h));
        let t = `${desc(w, h)} : ${car(cible)}.`;
        if (autre) t += ` Avec ${desc(autre[0], autre[1])}, ce serait la même aire, mais une autre forme.`;
        hud.question(t);
        api.dire(`Bravo ! ${t}`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        api.boutons([]);
        api.apres(autre ? 4 : 2.8, commencerCloture);
        return;
      }
      erreurs++;
      const t = `Ton potager a ${desc(w, h)} : ${car(a)}. Il en faut ${cible} : ${a < cible ? 'agrandis-le' : 'il est trop grand'}.`;
      hud.bandeau('Pas encore !', '#C0392B', 1200);
      hud.question(t);
      api.dire(t);
      api.etinceler(milieu(), '#C0392B');
      poule?.reagir(false);
      api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
      if (erreurs >= 2) {
        // après deux essais, Renardeau montre un potager qui convient
        api.boutons([]);
        api.apres(3, () => {
          const s = sols(cible).sort((p, q) => (Math.abs(p[0] - w) + Math.abs(p[1] - h)) - (Math.abs(q[0] - w) + Math.abs(q[1] - h)))[0];
          w = s[0];
          h = s[1];
          dessiner();
          const m = `Regarde : ${desc(w, h)}, ça fait ${car(cible)}.`;
          hud.question(m);
          api.dire(m);
          api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' });
          exposer();
          api.apres(3, commencerCloture);
        });
      } else {
        api.apres(3, () => { hud.question(questionAire()); ouvert = true; exposer(); });
      }
    };

    const commencerCloture = async () => {
      phase = 'cloture';
      ouvert = false;
      api.boutons([]);
      hud.consigne('Compte les morceaux de clôture.');
      const q = 'Combien de morceaux de clôture pour faire le tour ?';
      hud.question(q);
      api.dire(q);
      api.jouer('Talk_with_Left_Hand_Raised', { boucle: false, puis: 'Idle_11' });
      exposer();
      await construireCloture();
      if (phase !== 'cloture') return;
      const P = 2 * (w + h), A = w * h;
      const choix = [P];
      for (const v of [A, w + h, P + 2, P - 2, P + 4]) if (v > 0 && !choix.includes(v) && choix.length < 4) choix.push(v);
      const melange = api.melanger(choix);
      bon = melange.indexOf(P);
      nb = melange.length;
      const couleurs = ['bleu', 'violet', 'encre', ''];
      api.boutons(melange.map((v, i) => ({ html: String(v), classe: couleurs[i], action: () => repondre(v), touche: String(i + 1) })));
      ouvert = true;
      exposer();
    };

    const repondre = (v) => {
      if (phase !== 'cloture' || !ouvert) return;
      ouvert = false;
      const P = 2 * (w + h), A = w * h;
      const somme = `${w} + ${h} + ${w} + ${h} = ${P}`;
      api.boutons([]);
      hud.temps((manche + 1) / MANCHES);
      vagueCloture();
      let t;
      if (v === P) {
        hud.score(++points);
        hud.bandeau('Bravo !', '#2E8B57', 900);
        api.etinceler(milieu());
        poule?.reagir(true);
        t = `Oui ! Le tour fait ${somme}. Aire : ${car(A)}. Périmètre : ${P} morceaux.`;
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
      } else {
        hud.bandeau(`C'était ${P}`, '#C0392B', 1600);
        poule?.reagir(false);
        if (v === A) t = `${A}, c'est l'aire : les carreaux dedans. La clôture fait le tour : ${somme}.`;
        else if (v === w + h) t = `Tu as compté deux côtés seulement. Tout le tour : ${somme}.`;
        else t = `Compte bien tout le tour : ${somme}.`;
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
      }
      phase = 'attente';
      hud.question(t);
      api.dire(t);
      exposer();
      api.apres(v === P ? 3.6 : 4.6, nouvelle);
    };

    api.touchable(renard.groupe, () => {
      if (phase === 'aire' && ouvert) { api.dire(questionAire()); api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' }); }
    });

    api.boutons([]);
    hud.score(0);
    hud.temps(0);
    hud.consigne('Le potager de Riko');
    hud.question(IDEE);
    api.dire(`Le potager de Riko ! ${IDEE}`);
    dessiner();
    exposer();
    api.apres(5, nouvelle);

    return () => {};
  },
};
