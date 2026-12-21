// Jeu — Je programme Renardeau : une machine fait exactement ce qu'on lui dit, dans l'ordre.
// L'enfant compose une suite de flèches, puis Renardeau l'exécute case par case jusqu'à l'étoile.
// Plateaux dessinés à la main : D = départ, E = étoile, C = champignon (case interdite), . = case libre.
const NIVEAUX = [
  { plan: ['.E.', '...', '.D.'], solution: 'HH' },
  { plan: ['...', '..E', '...', 'D.C'], solution: 'HHDD' },
  { plan: ['E...', 'C...', '....', 'D...'], solution: 'DHHHG' },
  { plan: ['....', 'E...', 'C...', '..C.', '..CD'], solution: 'HHGGHG' },
  { plan: ['....', '.CC.', 'DCCE'], solution: 'HHDDDBB' },
];
const SENS = {
  H: { dx: 0, dz: -1, signe: '↑' },
  B: { dx: 0, dz: 1, signe: '↓' },
  G: { dx: -1, dz: 0, signe: '←' },
  D: { dx: 1, dz: 0, signe: '→' },
};
const MAX = 8, CASE = 1.2, PAS = 0.42, RATES_MAX = 4;

export default {
  id: 'robot',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    await api.chargerObjets(['etoile', 'champignon'], 0.8);
    api.foret(false);
    api.cadrer({ debout: [[0, 10, 7], [0, 0, 0.35]], couche: [[0, 8.6, 6.6], [0, 0.4, 0.2]] });
    renard.groupe.scale.setScalar(0.68);
    api.jouer('Idle_11');

    let plateau = null, etoile = null, niveau = -1, depart = null, arrivee = null, plan = null;
    let programme = [], occupe = true, reussis = 0, rates = 0, ratesNiveau = 0, explication = 0;
    const pos = (c, r) => [(c - (plan[0].length - 1) / 2) * CASE, (r - (plan.length - 1) / 2) * CASE];

    const construire = () => {
      if (plateau) scene.remove(plateau);
      plateau = new THREE.Group();
      const cols = plan[0].length, ligs = plan.length;
      const socle = new THREE.Mesh(new THREE.BoxGeometry(cols * CASE + 0.3, 0.16, ligs * CASE + 0.3), new THREE.MeshLambertMaterial({ color: '#1F5B45' }));
      socle.position.y = 0.02;
      socle.receiveShadow = true;
      plateau.add(socle);
      const dalle = new THREE.BoxGeometry(CASE - 0.1, 0.1, CASE - 0.1);
      for (let r = 0; r < ligs; r++) {
        for (let c = 0; c < cols; c++) {
          const t = plan[r][c];
          const couleur = t === 'D' ? '#F7C79B' : t === 'E' ? '#FBE3A6' : (r + c) % 2 ? '#FFF8EC' : '#F3E6CC';
          const d = new THREE.Mesh(dalle, new THREE.MeshLambertMaterial({ color: couleur }));
          const [x, z] = pos(c, r);
          d.position.set(x, 0.11, z);
          d.receiveShadow = true;
          plateau.add(d);
          if (t === 'D') depart = { c, r };
          if (t === 'E') {
            arrivee = { c, r };
            etoile = api.copie('etoile');
            etoile.position.set(x, 0.45, z);
            plateau.add(etoile);
          }
          if (t === 'C') {
            const ch = api.copie('champignon');
            ch.position.set(x, 0.16, z);
            plateau.add(ch);
          }
        }
      }
      scene.add(plateau);
    };

    const afficher = (courant = -1) => {
      if (!programme.length) return hud.question('Appuie sur les flèches !');
      hud.question(programme.map((s, i) => (i === courant ? `[${SENS[s].signe}]` : SENS[s].signe)).join('\u00a0\u00a0'));
    };
    const poserRenard = () => {
      const [x, z] = pos(depart.c, depart.r);
      renard.groupe.position.set(x, 0.16, z);
      renard.groupe.rotation.y = 0;
    };
    const tourner = (vers) => {
      const r = renard.groupe.rotation;
      let d = (vers - r.y) % (Math.PI * 2);
      if (d > Math.PI) d -= Math.PI * 2;
      if (d < -Math.PI) d += Math.PI * 2;
      return Math.abs(d) < 0.01 ? null : api.tween(r, { y: r.y + d }, 0.16, 'entreeSortie');
    };

    const ouvrir = () => {
      niveau++;
      if (niveau >= NIVEAUX.length) return finir();
      plan = NIVEAUX[niveau].plan;
      construire();
      poserRenard();
      api.jouer('Idle_11');
      programme = [];
      ratesNiveau = 0;
      explication = 0;
      hud.consigne(`Niveau ${niveau + 1} / ${NIVEAUX.length} — Va jusqu'à l'étoile !`);
      hud.temps(niveau / NIVEAUX.length);
      afficher();
      occupe = false;
    };
    const finir = () => {
      hud.temps(1);
      hud.question(null);
      hud.consigne('Bravo, programmeur !');
      renard.groupe.rotation.y = 0;
      api.jouer('Victory_Cheer');
      const etoiles = reussis === NIVEAUX.length ? (rates <= 2 ? 3 : 2) : 1;
      api.terminer(etoiles, `${reussis} niveau${reussis > 1 ? 'x' : ''} sur ${NIVEAUX.length} ! Une machine fait exactement ce que dit ton programme.`);
    };

    /** Renardeau joue le programme, une flèche après l'autre. Renvoie 'etoile', 'dehors', 'champignon' ou 'ailleurs'. */
    const executer = async () => {
      let { c, r } = depart;
      api.jouer('Walking');
      for (let i = 0; i < programme.length; i++) {
        afficher(i);
        const s = SENS[programme[i]];
        const t = tourner(Math.atan2(s.dx, s.dz));
        if (t) await t;
        const nc = c + s.dx, nr = r + s.dz;
        const hors = nr < 0 || nr >= plan.length || nc < 0 || nc >= plan[0].length;
        const p = renard.groupe.position;
        if (hors || plan[nr][nc] === 'C') {
          // il avance quand même : il bute, puis on explique
          await api.tween(p, { x: p.x + s.dx * CASE * 0.38, z: p.z + s.dz * CASE * 0.38 }, PAS * 0.5, 'sortie');
          api.etinceler(p.clone().setY(0.8), '#C0392B');
          return hors ? 'dehors' : 'champignon';
        }
        const [x, z] = pos(nc, nr);
        await api.tween(p, { x, z }, PAS, 'lineaire');
        c = nc; r = nr;
        if (c === arrivee.c && r === arrivee.r) return 'etoile';
      }
      return 'ailleurs';
    };
    const gagner = async (compte) => {
      afficher();
      api.etinceler(etoile.position.clone().setY(1));
      plateau.remove(etoile);
      await tourner(0);
      api.jouer('Hop_with_Arms_Raised');
      if (compte) { hud.score(++reussis); hud.bandeau('Bravo !', '#2E8B57', 1200); }
      await api.attendre(1.5);
      ouvrir();
    };
    const lancer = async () => {
      if (occupe) return;
      if (!programme.length) return hud.bandeau('Ajoute des flèches !', '#2864B7', 1000);
      occupe = true;
      explication = 0;
      const resultat = await executer();
      if (resultat === 'etoile') return gagner(true);
      rates++;
      ratesNiveau++;
      api.jouer('Confused_Scratch');
      hud.bandeau(resultat === 'dehors' ? 'Il sort du plateau !' : resultat === 'champignon' ? 'Oh, un champignon !' : "Il n'est pas à l'étoile.", '#C0392B', 1500);
      await api.attendre(1.1);
      await api.tween(renard.groupe.position, { x: pos(depart.c, depart.r)[0], z: pos(depart.c, depart.r)[1] }, 0.45, 'entreeSortie');
      await tourner(0);
      if (ratesNiveau >= RATES_MAX) {
        // pour que la partie avance toujours : Renardeau montre la solution, le niveau n'est pas compté
        hud.bandeau('Regarde la solution !', '#7754BC', 1500);
        api.dire('Regarde : voici un programme qui marche.');
        programme = [...NIVEAUX[niveau].solution];
        afficher();
        await api.attendre(1.2);
        await executer();
        return gagner(false);
      }
      api.jouer('Idle_11');
      hud.question('Renardeau a fait exactement ce que tu as dit. Change une flèche !');
      api.dire('Renardeau a fait exactement ce que tu as dit. Change une flèche !');
      explication = 3.5;
      occupe = false;
    };
    const ajouter = (s) => {
      if (occupe) return;
      explication = 0;
      if (programme.length >= MAX) { afficher(); return hud.bandeau(`${MAX} flèches au plus !`, '#2864B7', 1000); }
      programme.push(s);
      afficher();
    };
    const effacer = () => {
      if (occupe) return;
      explication = 0;
      programme.pop();
      afficher();
    };
    api.boutons([
      { html: '←', action: () => ajouter('G'), touche: 'ArrowLeft' },
      { html: '↑', action: () => ajouter('H'), touche: 'ArrowUp' },
      { html: '↓', action: () => ajouter('B'), touche: 'ArrowDown' },
      { html: '→', action: () => ajouter('D'), touche: 'ArrowRight' },
      { html: '⌫', classe: 'encre', action: effacer, touche: 'Backspace' },
      { html: '▶', classe: 'vert', action: lancer, touche: 'Enter' },
    ]);
    api.dire("Une machine fait exactement ce qu'on lui dit, dans l'ordre. C'est toi qui écris le programme : choisis les flèches, puis appuie sur le bouton vert.");
    ouvrir();
    return (dt) => {
      if (etoile) etoile.rotation.y += dt * 1.6;
      if (explication > 0 && (explication -= dt) <= 0 && !occupe) afficher();
    };
  },
};
