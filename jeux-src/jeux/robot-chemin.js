// jeux/robot-chemin.js
// Jeu — Programme le robot (technologie, leçon « Programmer un déplacement »).
// Un quadrillage de 4 × 4 cases est dessiné en code. Le robot animé officiel part de l'anneau orange.
// L'enfant écrit une suite de flèches, c'est l'algorithme, avec les gros boutons. Le bouton vert lance le programme.
// Le robot exécute les flèches une par une et dans l'ordre, jusqu'à l'étoile (objet officiel).
// Si le robot se cogne, s'arrête trop tôt ou dépasse l'étoile, Renardeau explique ce qui s'est passé.
// L'enfant corrige alors son programme : il est gardé, et ⌫ efface la dernière flèche.
// Après deux essais, Renardeau montre un programme qui marche.
// Pas de chrono et pas de vies.
// Si le modèle du robot ne se charge pas, un simple pion (cylindre et cône) le remplace sur la grille.
import { atelierTechnique } from '../decor-technique-studio.js';
import { materiauGrain } from '../decor-sciences-studio.js';
const CASE = 1.0;
const N = 4;
const MANCHES = 8;
const MAX = 10;
const Y0 = 0.16; // dessus des cases
const DIRS = {
  gauche: { dc: -1, dr: 0, s: '⬅', nom: 'à gauche', rot: -Math.PI / 2 },
  haut: { dc: 0, dr: -1, s: '⬆', nom: 'vers le haut', rot: Math.PI },
  bas: { dc: 0, dr: 1, s: '⬇', nom: 'vers le bas', rot: 0 },
  droite: { dc: 1, dr: 0, s: '➡', nom: 'à droite', rot: Math.PI / 2 },
};
// d : départ [colonne, ligne] ; e : étoile ; o : caisses. La ligne 0 est en haut de l'écran.
const NIVEAUX = [
  { d: [0, 3], e: [0, 1], o: [] },
  { d: [0, 2], e: [3, 2], o: [] },
  { d: [1, 3], e: [3, 1], o: [] },
  { d: [3, 0], e: [1, 3], o: [] },
  { d: [0, 3], e: [0, 0], o: [[0, 1]] },
  { d: [0, 0], e: [3, 0], o: [[1, 0], [2, 0]] },
  { d: [3, 3], e: [0, 0], o: [[2, 2], [1, 1], [3, 1]] },
  { d: [0, 2], e: [3, 1], o: [[1, 2], [2, 1], [1, 0]] },
];
const IDEE = "Un programme, c'est une suite d'instructions dans l'ordre. Le robot fait exactement ce que tu lui dis.";
const BOUTONS = { gauche: 0, haut: 1, bas: 2, droite: 3, go: 4, efface: 5 };

export default {
  id: 'robot-chemin',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    atelierTechnique(api,'ATELIER DE PROGRAMMATION','robot');
    api.cadrer({ debout: [[0, 7.2, 6.6], [0, 0, -0.9]], couche: [[0, 6.4, 7.2], [0, 0, -0.6]] });
    await api.chargerObjets(['etoile'], 0.62);

    const pos = (c, r) => [(c - (N - 1) / 2) * CASE, (r - (N - 1) / 2) * CASE];

    // ---------- plateau dessiné en code
    const socle = new THREE.Mesh(new THREE.BoxGeometry(N * CASE + 0.4, 0.12, N * CASE + 0.4), new THREE.MeshStandardMaterial({color:'#354a53',metalness:.18,roughness:.73}));
    socle.position.y = 0.06;
    socle.receiveShadow = true;
    scene.add(socle);
    const dalles=[materiauGrain(THREE,'#e4d7b8','#b6a384'),materiauGrain(THREE,'#f5efe0','#c8bea9')];
    for (let c = 0; c < N; c++) {
      for (let r = 0; r < N; r++) {
        const t = new THREE.Mesh(new THREE.BoxGeometry(CASE * 0.94, 0.04, CASE * 0.94),
          dalles[(c+r)%2]);
        const [x, z] = pos(c, r);
        t.position.set(x, 0.14, z);
        t.receiveShadow = true;
        scene.add(t);
      }
    }
    const anneau = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.42, 32), new THREE.MeshBasicMaterial({ color: '#E8731A' }));
    anneau.rotation.x = -Math.PI / 2;
    anneau.position.y = Y0 + 0.006;
    anneau.visible = false;
    scene.add(anneau);
    const halo = new THREE.Mesh(new THREE.CircleGeometry(0.4, 32), new THREE.MeshBasicMaterial({ color: '#F2B33D', transparent: true, opacity: 0.45 }));
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = Y0 + 0.006;
    halo.visible = false;
    scene.add(halo);
    const etoile = api.copie('etoile');
    etoile.visible = false;
    scene.add(etoile);

    // ---------- Renardeau, à droite derrière la grille
    renard.groupe.position.set(2.7, 0, -2.6);
    renard.groupe.rotation.y = -0.5;
    renard.groupe.scale.setScalar(0.9);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });

    // ---------- le robot animé officiel ; on retrouve son groupe parmi les nouveaux objets de la scène
    const avant = new Set(scene.children);
    const ami = await api.objet('robot', { taille: 0.8, position: [-2.7, 0, -2.6], tourne: 0.5, toucher: false });
    let robot = ami ? scene.children.find((o) => !avant.has(o)) : null;
    if (!robot) {
      // pion de secours (simple jeton, pas un personnage) ; le robot, s'il existe, reste en décor
      robot = new THREE.Group();
      const corps = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.45, 24), new THREE.MeshLambertMaterial({ color: '#2864B7' }));
      corps.position.y = 0.225;
      const nez = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.3, 16), new THREE.MeshLambertMaterial({ color: '#E8731A' }));
      nez.rotation.x = Math.PI / 2;
      nez.position.set(0, 0.25, 0.38);
      corps.castShadow = nez.castShadow = true;
      robot.add(corps, nez);
      robot.position.set(0, Y0, 0);
      scene.add(robot);
    }

    // ---------- état
    let manche = -1, essai = 0, ouvert = false, reussies = 0, temps = 0;
    let programme = [], solution = [], niveau = null;
    const caisses = [];
    const traces = [];

    let controles=[];
    const exposer = () => {
      controles.forEach(b=>b.disabled=!ouvert);
      window['__robot-chemin'] = { ouvert, manche, essai, longueur: programme.length, solution: [...solution], boutons: { ...BOUTONS } };
    };
    exposer();

    const afficher = (actif = -1) => {
      const t = programme.length ? programme.map((f, i) => (i === actif ? '▸' : '') + DIRS[f].s).join(' ') : '…';
      hud.question(`Programme ${programme.length}/${MAX} : ${t}`);
    };

    const chercher = (d, e, bloc) => {
      const cle = (c, r) => `${c},${r}`;
      const bloque = new Set(bloc.map(([c, r]) => cle(c, r)));
      const file = [[d[0], d[1], []]];
      const vu = new Set([cle(d[0], d[1])]);
      while (file.length) {
        const [c, r, ch] = file.shift();
        if (c === e[0] && r === e[1]) return ch;
        for (const k of Object.keys(DIRS)) {
          const nc = c + DIRS[k].dc, nr = r + DIRS[k].dr, kk = cle(nc, nr);
          if (nc < 0 || nr < 0 || nc >= N || nr >= N || bloque.has(kk) || vu.has(kk)) continue;
          vu.add(kk);
          file.push([nc, nr, [...ch, k]]);
        }
      }
      return [];
    };

    const effacerTraces=()=>{for(const t of traces){scene.remove(t);t.geometry.dispose();t.material.dispose();}traces.length=0;};
    const tracer = (c, r) => {
      const [x, z] = pos(c, r);
      const p = new THREE.Mesh(new THREE.CircleGeometry(0.12, 16), new THREE.MeshBasicMaterial({ color: '#2864B7', transparent: true, opacity: 0.7 }));
      p.rotation.x = -Math.PI / 2;
      p.position.set(x, Y0 + 0.008, z);
      scene.add(p);
      traces.push(p);
    };

    const auDepart = () => {
      const [x, z] = pos(niveau.d[0], niveau.d[1]);
      robot.position.set(x, Y0, z);
      robot.rotation.y = 0;
      effacerTraces();
    };

    const caisseMat=materiauGrain(THREE,'#77936e','#405b3e','bois');
    const renfort=new THREE.MeshStandardMaterial({color:'#c7ae83',roughness:.87});
    const preparer = (n) => {
      const miroir = api.hasard(2) === 1;
      const m = ([c, r]) => [miroir ? N - 1 - c : c, r];
      niveau = { d: m(n.d), e: m(n.e), o: n.o.map(m) };
      for (const k of caisses) { scene.remove(k); }
      caisses.length = 0;
      for (const [c, r] of niveau.o) {
        const g = new THREE.Group();
        const b = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.72, 0.72), caisseMat);
        b.castShadow = true;
        g.add(b);
        for(const z of [-.366,.366]){for(const x of [-.28,.28]){const m=new THREE.Mesh(new THREE.BoxGeometry(.085,.72,.035),renfort);m.position.set(x,0,z);g.add(m);}const m=new THREE.Mesh(new THREE.BoxGeometry(.66,.09,.04),renfort);m.position.set(0,0,z);m.rotation.z=.70;g.add(m);}
        const [x, z] = pos(c, r);
        g.position.set(x, Y0 + 0.36, z);
        g.scale.setScalar(0.01);
        g.userData.case = [c, r];
        scene.add(g);
        api.tween(g.scale, { x: 1, y: 1, z: 1 }, 0.45, 'rebond');
        caisses.push(g);
      }
      const [ex, ez] = pos(niveau.e[0], niveau.e[1]);
      etoile.position.set(ex, Y0 + 0.05, ez);
      etoile.visible = true;
      etoile.scale.setScalar(0.01);
      api.tween(etoile.scale, { x: 1, y: 1, z: 1 }, 0.5, 'elastique');
      halo.position.x = ex;
      halo.position.z = ez;
      halo.visible = true;
      const [dx, dz] = pos(niveau.d[0], niveau.d[1]);
      anneau.position.x = dx;
      anneau.position.z = dz;
      anneau.visible = true;
      auDepart();
      robot.position.y = Y0 + 0.6;
      api.tween(robot.position, { y: Y0 }, 0.4, 'rebond');
      solution = chercher(niveau.d, niveau.e, niveau.o);
    };

    const orienter = (a, d = 0.15) => {
      let delta = a - robot.rotation.y;
      delta = Math.atan2(Math.sin(delta), Math.cos(delta));
      return api.tween(robot.rotation, { y: robot.rotation.y + delta }, d, 'sortie');
    };

    /** Le robot suit le programme, flèche par flèche, dans l'ordre. */
    const executer = async (prog) => {
      let c = niveau.d[0], r = niveau.d[1];
      let passe = false;
      tracer(c, r);
      for (let i = 0; i < prog.length; i++) {
        afficher(i);
        const d = DIRS[prog[i]];
        await orienter(d.rot);
        const nc = c + d.dc, nr = r + d.dr;
        const dehors = nc < 0 || nc >= N || nr < 0 || nr >= N;
        const caisse = dehors ? null : caisses.find((k) => k.userData.case[0] === nc && k.userData.case[1] === nr);
        if (dehors || caisse) {
          const [tx, tz] = pos(nc, nr);
          const x0 = robot.position.x, z0 = robot.position.z;
          await api.tween(robot.position, { x: x0 + (tx - x0) * 0.3, z: z0 + (tz - z0) * 0.3 }, 0.15, 'sortie');
          api.etinceler(new THREE.Vector3(x0 + (tx - x0) * 0.5, 0.6, z0 + (tz - z0) * 0.5), '#C0392B');
          if (caisse) api.tween(caisse.rotation, { z: 0.2 }, 0.1).then(() => api.tween(caisse.rotation, { z: 0 }, 0.5, 'elastique'));
          await api.tween(robot.position, { x: x0, z: z0 }, 0.3, 'rebond');
          return { fin: 'cogne', i, quoi: dehors ? 'bord' : 'caisse', dir: d };
        }
        c = nc; r = nr;
        const [x, z] = pos(c, r);
        await api.tween(robot.position, { x, z }, 0.32, 'entreeSortie');
        tracer(c, r);
        if (c === niveau.e[0] && r === niveau.e[1] && i < prog.length - 1) passe = true;
      }
      afficher();
      if (c === niveau.e[0] && r === niveau.e[1]) return { fin: 'ok' };
      return { fin: passe ? 'trop' : 'court' };
    };

    const feterEtoile = () => {
      api.etinceler(new THREE.Vector3(robot.position.x, 0.8, robot.position.z));
      api.tween(etoile.position, { y: Y0 + 0.7 }, 0.25, 'sortie').then(() => api.tween(etoile.position, { y: Y0 + 0.05 }, 0.45, 'rebond'));
    };

    const finir = () => {
      ouvert = false;
      exposer();
      hud.question(null);
      hud.consigne('');
      hud.temps(1);
      api.jouer(reussies >= 4 ? 'Victory_Cheer' : 'Motivational_Cheer', { boucle: false, puis: 'Idle_11' });
      ami?.jouer('Danse');
      const s = reussies > 1 ? 's' : '';
      api.terminer(reussies >= 7 ? 3 : reussies >= 4 ? 2 : 1,
        `${reussies} étoile${s} atteinte${s} sur ${MANCHES}. Un programme, c'est des ordres suivis dans l'ordre !`);
    };

    const nouvelle = () => {
      manche++;
      if (manche >= MANCHES) return finir();
      preparer(NIVEAUX[manche]);
      programme = [];
      essai = 0;
      hud.temps(manche / MANCHES);
      hud.consigne(`Grille ${manche + 1} / ${MANCHES} — mène le robot à l'étoile`);
      afficher();
      let phrase = 'Nouvelle grille ! Écris le chemin du robot.';
      if (manche === 0) phrase = 'Touche les flèches pour écrire le programme, puis le bouton vert.';
      if (manche === 4) phrase = 'Attention aux caisses vertes : le robot ne peut pas passer dessus.';
      api.dire(phrase);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.apres(0.6, () => { ouvert = true; exposer(); });
    };

    const ajouter = (f) => {
      if (!ouvert) return;
      if (programme.length >= MAX) { hud.bandeau(`${MAX} flèches au plus`, '#2864B7'); return; }
      programme.push(f);
      afficher();
      exposer();
    };
    const effacer = () => {
      if (!ouvert || !programme.length) return;
      programme.pop();
      afficher();
      exposer();
    };

    const echec = async (res) => {
      essai++;
      exposer();
      let titre = 'Oups !';
      let texte = "Le robot s'est arrêté sur une case sans étoile. Regarde où il est, puis corrige ton programme.";
      if (res.fin === 'cogne' && res.quoi === 'bord') {
        titre = 'Le robot touche le bord';
        texte = `À la flèche ${res.i + 1}, le robot doit aller ${res.dir.nom}, mais il sortirait de la grille. Il s'arrête.`;
      } else if (res.fin === 'cogne') {
        titre = 'Une caisse bloque';
        texte = `À la flèche ${res.i + 1}, une caisse bloque le chemin. Le robot doit passer à côté.`;
      } else if (res.fin === 'trop') {
        titre = 'Flèches en trop';
        texte = "Le robot est passé sur l'étoile, puis il a continué : il y a des flèches en trop.";
      }
      hud.bandeau(titre, '#C0392B', 2000);
      hud.question(texte);
      api.dire(texte);
      ami?.reagir(false);
      api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
      await api.attendre(3.2);
      auDepart();
      if (essai < 2) {
        afficher();
        hud.consigne('Corrige ton programme : ⌫ efface la dernière flèche');
        api.dire('Corrige ton programme et réessaie.');
        ouvert = true;
        exposer();
        return;
      }
      // deuxième essai manqué : Renardeau montre un programme qui marche
      hud.consigne('Regarde le robot');
      programme = [...solution];
      hud.question('Regarde : voici un programme qui marche.');
      api.dire('Regarde, voici un programme qui marche.');
      api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' });
      await api.attendre(1.6);
      await executer(programme);
      feterEtoile();
      hud.temps((manche + 1) / MANCHES);
      api.apres(2.5, nouvelle);
    };

    const go = async () => {
      if (!ouvert) return;
      if (!programme.length) { hud.bandeau("Touche d'abord des flèches", '#2864B7'); return; }
      ouvert = false;
      exposer();
      hud.consigne('Le robot suit ton programme…');
      const res = await executer(programme);
      if (res.fin === 'ok') {
        hud.score(++reussies);
        feterEtoile();
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        ami?.reagir(true);
        api.jouer('Victory_Cheer', { boucle: false, puis: 'Idle_11' });
        const n = programme.length;
        api.dire(`Bravo ! Tes ${n} flèche${n > 1 ? 's' : ''} mènent le robot à l'étoile.`);
        hud.temps((manche + 1) / MANCHES);
        api.apres(3, nouvelle);
      } else {
        void echec(res);
      }
    };

    controles=api.boutons([
      { html: '⬅', classe: 'bleu', action: () => ajouter('gauche'), touche: 'ArrowLeft' },
      { html: '⬆', classe: 'bleu', action: () => ajouter('haut'), touche: 'ArrowUp' },
      { html: '⬇', classe: 'bleu', action: () => ajouter('bas'), touche: 'ArrowDown' },
      { html: '➡', classe: 'bleu', action: () => ajouter('droite'), touche: 'ArrowRight' },
      { html: '▶', classe: 'vert', action: () => { void go(); }, touche: 'Enter' },
      { html: '⌫', classe: 'rouge', action: effacer, touche: 'Backspace' },
    ]);

    controles.forEach(b=>b.disabled=true);
    api.touchable(renard.groupe, () => {
      if (!ouvert) return;
      api.dire("Touche les flèches dans l'ordre du chemin, puis le bouton vert.");
      api.jouer('Talk_with_Left_Hand_Raised', { boucle: false, puis: 'Idle_11' });
    });

    hud.score(0);
    hud.temps(0);
    hud.consigne('Programme le robot !');
    hud.question(IDEE);
    api.dire(`Programme le robot ! ${IDEE}`);
    ami?.jouer('Coucou');
    api.apres(6, nouvelle);

    return (dt) => {
      temps += dt;
      etoile.rotation.y += dt * 1.6;
      halo.material.opacity = 0.3 + 0.2 * Math.sin(temps * 3);
    };
  },
};
