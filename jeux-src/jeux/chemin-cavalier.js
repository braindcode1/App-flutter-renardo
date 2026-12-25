// jeux/chemin-cavalier.js
// Jeu — Le chemin du cavalier (logique et échecs, après la leçon « La dame, le roi et le cavalier »).
// Sur un petit échiquier 5 × 5 dessiné en code, l'enfant fait sauter le cavalier en L pour ramasser les étoiles.
// Les cases où il peut aller s'éclairent en orange. Des pions de son camp occupent parfois des cases : le cavalier
// saute par-dessus, mais ne s'arrête pas dessus. Chaque niveau est tiré au hasard, puis vérifié par le code :
// toutes les étoiles sont atteignables, et le plus court chemin est calculé (parcours en largeur des sauts en L).
// Pas de chrono, pas de vies. Le bouton Aide montre la meilleure case. Les pièces sont des formes simples
// (cylindres, boules et un « L » orange) : aucun animal n'est dessiné.
const N = 5;       // échiquier 5 × 5
const S = 0.9;     // côté d'une case, en mètres
const HAUT = 0.2;  // dessus des cases
const SAUTS = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
const MANCHES = [
  { depart: [2, 2], etoiles: 1, pions: 0, opt: [1, 1], astuce: 'Au centre, le cavalier a 8 cases possibles. Saute sur l\'étoile !' },
  { depart: 'coin', etoiles: 1, pions: 0, opt: [1, 1], astuce: 'Dans un coin, il n\'a que 2 cases possibles. Attrape l\'étoile !' },
  { etoiles: 1, pions: 0, opt: [2, 2], astuce: 'D\'une case claire, il arrive toujours sur une case foncée. Il faut 2 sauts.' },
  { etoiles: 1, pions: 1, opt: [2, 3], pionL: true, astuce: 'Un pion de ton camp : le cavalier ne peut pas s\'arrêter sur sa case.' },
  { etoiles: 2, pions: 2, opt: [3, 4], pionVoisin: true, astuce: 'Le cavalier saute par-dessus les pions ! Deux étoiles à attraper.' },
  { etoiles: 2, pions: 2, opt: [3, 4], astuce: 'Deux étoiles : cherche le chemin le plus court.' },
  { etoiles: 3, pions: 3, opt: [4, 5], astuce: 'Trois étoiles ! Prends ton temps.' },
];
const IDEE = 'Le cavalier saute en L : deux cases tout droit, puis une sur le côté. C\'est la seule pièce qui saute par-dessus les autres.';

export default {
  id: 'chemin-cavalier',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 9.5, 6.5], [0, 0.3, -2.0]], couche: [[0, 7.5, 8], [0, 0.4, -0.8]] });
    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });

    // ---------- règles du cavalier, calculées
    const cle = (c, r) => r * N + c;
    const col = (i) => i % N;
    const lig = (i) => Math.floor(i / N);
    const xz = (i) => [(col(i) - 2) * S, (lig(i) - 2) * S];
    const voisinsL = (i) => SAUTS.map(([dc, dr]) => [col(i) + dc, lig(i) + dr])
      .filter(([c, r]) => c >= 0 && c < N && r >= 0 && r < N).map(([c, r]) => cle(c, r));
    /** Nombre de sauts depuis `depart` vers chaque case (cases occupées par un pion interdites). */
    function distances(depart, bloque) {
      const d = new Array(N * N).fill(Infinity);
      d[depart] = 0;
      const file = [depart];
      while (file.length) {
        const p = file.shift();
        for (const v of voisinsL(p)) if (!bloque.has(v) && d[v] === Infinity) { d[v] = d[p] + 1; file.push(v); }
      }
      return d;
    }
    /** Le moins de sauts pour ramasser toutes les étoiles `reste` depuis `p` (Infinity si impossible). */
    function meilleur(p, reste, bloque) {
      if (!reste.length) return 0;
      const d = distances(p, bloque);
      let m = Infinity;
      for (const s of reste) if (d[s] < Infinity) m = Math.min(m, d[s] + meilleur(s, reste.filter((x) => x !== s), bloque));
      return m;
    }
    /** Tire un niveau au hasard et vérifie qu'il est réalisable (et de la bonne difficulté). */
    function niveau(spec) {
      const coins = [cle(0, 0), cle(4, 0), cle(0, 4), cle(4, 4)];
      for (let essai = 0; essai < 3000; essai++) {
        const relache = essai > 2500;
        const depart = spec.depart === 'coin' ? coins[api.hasard(4)] : spec.depart ? cle(...spec.depart) : api.hasard(N * N);
        const libres = api.melanger([...Array(N * N).keys()].filter((i) => i !== depart));
        const pions = libres.slice(0, spec.pions);
        const etoiles = libres.slice(spec.pions, spec.pions + spec.etoiles);
        const bloque = new Set(pions);
        if (!voisinsL(depart).some((v) => !bloque.has(v))) continue;
        const opt = meilleur(depart, etoiles, bloque);
        if (!Number.isFinite(opt) || opt < 1) continue; // une étoile inaccessible : niveau refusé
        if (!relache) {
          if (opt < spec.opt[0] || opt > spec.opt[1]) continue;
          if (spec.pionL && !pions.some((p) => voisinsL(depart).includes(p))) continue;
          if (spec.pionVoisin && !pions.some((p) => Math.max(Math.abs(col(p) - col(depart)), Math.abs(lig(p) - lig(depart))) === 1)) continue;
        }
        return { depart, pions, etoiles, opt };
      }
      // secours (jamais atteint en pratique) : une étoile à un saut du centre
      return { depart: cle(2, 2), pions: [], etoiles: [cle(3, 4)], opt: 1 };
    }

    // ---------- échiquier dessiné en code
    const cadre = new THREE.Mesh(new THREE.BoxGeometry(N * S + 0.3, 0.16, N * S + 0.3), mat('#23324A'));
    cadre.position.set(0, 0.08, 0);
    cadre.receiveShadow = true;
    scene.add(cadre);
    const coins=[];for(const x of [-1,1])for(const z of [-1,1]){const m=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,.025,12),new THREE.MeshBasicMaterial({color:'#F2B33D'}));m.position.set(x*(N*S/2+.065),.17,z*(N*S/2+.065));scene.add(m);coins.push(m);}
    const traceL=new THREE.Group();scene.add(traceL);const effacerTrace=()=>{for(const m of [...traceL.children]){m.geometry.dispose();m.material.dispose();traceL.remove(m);}};
    const caseGeo = new THREE.BoxGeometry(S, 0.04, S);
    const clair = mat('#FFF8EC'), fonce = mat('#2E8B57');
    for (let i = 0; i < N * N; i++) {
      const [x, z] = xz(i);
      const m = new THREE.Mesh(caseGeo, (col(i) + lig(i)) % 2 === 0 ? clair : fonce);
      m.position.set(x, HAUT - 0.02, z);
      m.receiveShadow = true;
      scene.add(m);
    }
    // cases possibles (disques orange qui pulsent) et case conseillée (anneau doré)
    const matPossible = new THREE.MeshBasicMaterial({ color: '#E8731A', transparent: true, opacity: 0.8 });
    const discGeo = new THREE.CylinderGeometry(S * 0.34, S * 0.34, 0.02, 28);
    const disques = [...Array(N * N).keys()].map((i) => {
      const [x, z] = xz(i);
      const d = new THREE.Mesh(discGeo, matPossible);
      d.position.set(x, HAUT + 0.012, z);
      d.visible = false;
      scene.add(d);
      return d;
    });
    const anneau = new THREE.Mesh(new THREE.TorusGeometry(S * 0.42, 0.05, 8, 32), new THREE.MeshBasicMaterial({ color: '#F2B33D' }));
    anneau.rotation.set(-Math.PI / 2, 0, 0);
    anneau.visible = false;
    scene.add(anneau);

    // ---------- pièces (formes simples)
    const bleu = mat('#2864B7'), encre = mat('#23324A'), orange = mat('#E8731A');
    const piece = (morceaux) => {
      const g = new THREE.Group();
      for (const [geo, m, y, x = 0] of morceaux) {
        const me = new THREE.Mesh(geo, m);
        me.position.set(x, y, 0);
        me.castShadow = true;
        g.add(me);
      }
      return g;
    };
    const cavalier = piece([
      [new THREE.CylinderGeometry(0.3, 0.33, 0.1, 24), encre, 0.05],
      [new THREE.CylinderGeometry(0.14, 0.25, 0.5, 24), bleu, 0.35],
      [new THREE.CylinderGeometry(0.22, 0.22, 0.06, 24), bleu, 0.63],
      [new THREE.BoxGeometry(0.13, 0.42, 0.13), orange, 0.87, -0.07],
      [new THREE.BoxGeometry(0.3, 0.13, 0.13), orange, 0.725, 0.015],
    ]);
    scene.add(cavalier);
    const nouveauPion = () => piece([
      [new THREE.CylinderGeometry(0.22, 0.25, 0.08, 20), encre, 0.04],
      [new THREE.CylinderGeometry(0.08, 0.17, 0.3, 20), bleu, 0.23],
      [new THREE.CylinderGeometry(0.14, 0.14, 0.04, 20), bleu, 0.39],
      [new THREE.SphereGeometry(0.13, 18, 14), bleu, 0.53],
    ]);
    let etoileOk = true;
    try { await api.chargerObjets(['etoile'], 0.55); } catch { etoileOk = false; }
    const nouvelleEtoile = () => {
      if (etoileOk) return api.copie('etoile');
      const g = new THREE.Group();
      const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.25), mat('#F2B33D'));
      m.position.set(0, 0.25, 0);
      g.add(m);
      return g;
    };

    // ---------- Renardeau, derrière l'échiquier
    renard.groupe.position.set(-1.5, 0, -3.3);
    renard.groupe.scale.setScalar(0.82);
    renard.groupe.rotation.set(0, 0.25, 0);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    api.touchable(renard.groupe, () => { if (ouvert) { api.dire(texteManche); api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' }); } });

    // ---------- état de la partie
    let manche = -1, pos = cle(2, 2), bloque = new Set(), pions = [], etoiles = new Map(), total = 1;
    let coups = 0, opt = 1, aide = false, ouvert = false, fini = false, parfaits = 0, possibles = [], texteManche = '', temps = 0;
    let saut = null, traces=0;

    const posCase = (i) => { const [x, z] = xz(i); return new THREE.Vector3(x, HAUT, z); };
    const poserCavalier = (i) => { const [x, z] = xz(i); cavalier.position.set(x, HAUT, z); };
    poserCavalier(pos);

    /** La meilleure case où sauter maintenant (pour l'aide et pour les tests). */
    const prochain = () => {
      const reste = [...etoiles.keys()];
      if (!reste.length) return -1;
      let mieux = -1, m = Infinity;
      for (const v of voisinsL(pos)) {
        if (bloque.has(v)) continue;
        const val = 1 + meilleur(v, reste.filter((s) => s !== v), bloque);
        if (val < m) { m = val; mieux = v; }
      }
      return mieux;
    };
    const ecran = (i) => {
      const [x, z] = xz(i);
      const p = new THREE.Vector3(x, HAUT, z).project(camera);
      return [Math.round(((p.x + 1) / 2) * innerWidth), Math.round(((1 - p.y) / 2) * innerHeight)];
    };
    const exposer = () => {
      camera.updateMatrixWorld();
      const interdite = [...Array(N * N).keys()].find((i) => i !== pos && !bloque.has(i) && !voisinsL(pos).includes(i));
      window.__cheminCavalier = {
        ouvert, fini, manche, coups, opt, pos,traces,coins:coins.length,
        possibles: [...possibles],
        suivant: ouvert ? prochain() : -1,
        interdite: interdite ?? -1,
        points: [...Array(N * N).keys()].map(ecran),
      };
    };
    const majJauge = () => hud.jauge(`Sauts : ${coups} · au mieux : ${opt}`, total ? (total - etoiles.size) / total : 0);
    const cacherPossibles = () => { for (const d of disques) d.visible = false; };
    const montrerPossibles = () => {
      possibles = voisinsL(pos).filter((v) => !bloque.has(v));
      disques.forEach((d, i) => { d.visible = possibles.includes(i); });
    };
    const montrerIndice = () => {
      const v = prochain();
      if (v < 0) return;
      const [x, z] = xz(v);
      anneau.position.set(x, HAUT + 0.05, z);
      anneau.visible = true;
    };
    const sauter = (de, vers) => new Promise((ok) => { saut = { a: posCase(de), b: posCase(vers), t: 0, ok }; });

    // ---------- toucher une case : lancer de rayon jusqu'au dessus de l'échiquier (précis même entre deux cases)
    const toile = document.getElementById('scene');
    const rayon = new THREE.Raycaster();
    const plan = new THREE.Plane(new THREE.Vector3(0, 1, 0), -HAUT);
    const caseSous = (cx, cy) => {
      rayon.setFromCamera(new THREE.Vector2((cx / innerWidth) * 2 - 1, -(cy / innerHeight) * 2 + 1), camera);
      const p = rayon.ray.intersectPlane(plan, new THREE.Vector3());
      if (!p) return -1;
      const c = Math.round(p.x / S + 2), r = Math.round(p.z / S + 2);
      return c >= 0 && c < N && r >= 0 && r < N ? cle(c, r) : -1;
    };
    let appui = null;
    toile.addEventListener('pointerdown', (e) => { appui = [e.clientX, e.clientY]; });
    toile.addEventListener('pointerup', (e) => {
      const a = appui;
      appui = null;
      if (!a || api.etat.enPause || api.etat.fini || fini) return;
      if (Math.hypot(e.clientX - a[0], e.clientY - a[1]) > 30) return;
      const i = caseSous(e.clientX, e.clientY);
      if (i >= 0) toucher(i);
    });

    function toucher(i) {
      if (!ouvert || i === pos) return;
      if (possibles.includes(i)) { jouerCoup(i); return; }
      ouvert = false;
      exposer();
      const pion = bloque.has(i) && voisinsL(pos).includes(i);
      const texte = pion
        ? 'Un pion de ton camp est déjà là. Le cavalier saute par-dessus les pièces, mais ne s\'arrête pas sur elles.'
        : 'Le cavalier ne va pas là. Il saute en L : deux cases tout droit, puis une sur le côté.';
      hud.bandeau(pion ? 'Case occupée' : 'Pas en L', '#C0392B', 1600);
      hud.question(texte);
      api.dire(texte);
      api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
      api.tween(cavalier.rotation, { z: 0.2 }, 0.1, 'sortie').then(() => api.tween(cavalier.rotation, { z: 0 }, 0.5, 'elastique'));
      api.apres(3, () => {
        if (fini) return;
        hud.question('Choisis une case orange : elle est en L.');
        ouvert = true;
        exposer();
      });
    }

    async function jouerCoup(i) {
      ouvert = false;
      cacherPossibles();effacerTrace();
      anneau.visible = false;
      exposer();
      const de = pos;
      pos = i;
      coups++;
      await sauter(de, i);
      if (etoiles.has(i)) {
        const o = etoiles.get(i);
        etoiles.delete(i);
        const [x, z] = xz(i);
        api.etinceler(new THREE.Vector3(x, HAUT + 0.5, z));
        api.tween(o.scale, { x: 1.6, y: 1.6, z: 1.6 }, 0.2, 'sortie')
          .then(() => api.tween(o.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.25, 'sortie'))
          .then(() => scene.remove(o));
        if (etoiles.size) api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
      }
      majJauge();
      if (!etoiles.size) { finirManche(); return; }
      montrerPossibles();
      if (!aide && coups >= opt + 3) {
        aide = true;
        hud.question('Petit coup de pouce : essaie la case dorée.');
        api.dire('Petit coup de pouce : essaie la case dorée.');
      }
      if (aide) montrerIndice();
      ouvert = true;
      exposer();
    }

    function demanderAide() {
      if (!ouvert) return;
      aide = true;
      montrerIndice();
      hud.question('La case dorée te rapproche des étoiles.');
      api.dire('Essaie la case dorée : elle te rapproche des étoiles.');
      api.jouer('Talk_with_Left_Hand_Raised', { boucle: false, puis: 'Idle_11' });
    }

    function finirManche() {
      const parfait = coups <= opt && !aide;
      if (parfait) hud.score(++parfaits);
      hud.temps((manche + 1) / MANCHES.length);
      const sc = coups > 1 ? 's' : '', so = opt > 1 ? 's' : '';
      const texte = parfait
        ? `Bravo ! ${coups} saut${sc}, c'est le chemin le plus court.`
        : `Bravo, toutes les étoiles ! Le plus court, c'était ${opt} saut${so}.`;
      hud.bandeau(parfait ? 'Chemin parfait !' : 'Bravo !', '#2E8B57', 1200);
      hud.question(texte);
      api.dire(texte);
      api.jouer(parfait ? 'Victory_Cheer' : 'Agree_Gesture', { boucle: false, puis: 'Idle_11' });
      exposer();
      api.apres(3.2, nouvelle);
    }

    function nouvelle() {
      manche++;
      if (manche >= MANCHES.length) { finir(); return; }
      for (const o of etoiles.values()) scene.remove(o);
      for (const p of pions) scene.remove(p);
      etoiles = new Map();
      pions = [];
      aide = false;
      coups = 0;
      anneau.visible = false;
      cacherPossibles();
      const spec = MANCHES[manche];
      const niv = niveau(spec);
      opt = niv.opt;
      bloque = new Set(niv.pions);
      pos = niv.depart;
      poserCavalier(pos);
      cavalier.scale.setScalar(0.01);
      api.tween(cavalier.scale, { x: 1, y: 1, z: 1 }, 0.45, 'rebond');
      for (const p of niv.pions) {
        const g = nouveauPion();
        const [x, z] = xz(p);
        g.position.set(x, HAUT, z);
        g.scale.setScalar(0.01);
        scene.add(g);
        api.tween(g.scale, { x: 1, y: 1, z: 1 }, 0.45, 'rebond');
        pions.push(g);
      }
      for (const e of niv.etoiles) {
        const o = nouvelleEtoile();
        const [x, z] = xz(e);
        o.position.set(x, HAUT + 0.08, z);
        o.scale.setScalar(0.01);
        scene.add(o);
        api.tween(o.scale, { x: 1, y: 1, z: 1 }, 0.5, 'rebond');
        etoiles.set(e, o);
      }
      total = niv.etoiles.length;
      texteManche = spec.astuce;
      hud.consigne(`Manche ${manche + 1} / ${MANCHES.length} — saute en L`);
      hud.question(texteManche);
      api.dire(texteManche);
      majJauge();
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      exposer();
      api.apres(0.8, () => { if (fini) return; montrerPossibles(); ouvert = true; exposer(); });
    }

    function finir() {
      fini = true;
      ouvert = false;
      cacherPossibles();
      anneau.visible = false;
      hud.question(null);
      hud.jauge(null);
      hud.consigne('');
      api.boutons([]);
      exposer();
      const n = MANCHES.length;
      const s = parfaits > 1 ? 's' : '';
      const phrase = `${parfaits} chemin${s} parfait${s} sur ${n}. Le cavalier saute en L, par-dessus les pièces !`;
      api.dire(phrase);
      api.jouer(parfaits >= 3 ? 'Victory_Cheer' : 'Motivational_Cheer', { boucle: false, puis: 'Idle_11' });
      api.terminer(parfaits >= 5 ? 3 : parfaits >= 3 ? 2 : 1, phrase);
    }

    const montrerL=()=>{if(!ouvert||!possibles.length||traceL.children.length)return;const d=possibles[0];const [x0,z0]=xz(pos),[x1,z1]=xz(d);const dx=x1-x0,dz=z1-z0;const [xm,zm]=Math.abs(dx)>Math.abs(dz)?[x1,z0]:[x0,z1];for(const [ax,az,bx,bz] of [[x0,z0,xm,zm],[xm,zm,x1,z1]]){const m=new THREE.Mesh(new THREE.BoxGeometry(Math.abs(bx-ax)+.07,.025,Math.abs(bz-az)+.07),new THREE.MeshBasicMaterial({color:'#e8b44d'}));m.position.set((ax+bx)/2,HAUT+.035,(az+bz)/2);traceL.add(m);}traces++;hud.question('Deux cases, puis une : le saut forme un L.');api.dire('Deux cases puis une. Le cavalier saute en L.');exposer();};
    api.boutons([{html:'<span style="font-size:18px">💡 Aide</span>',classe:'violet texte',action:demanderAide,touche:' '},{html:'<span style="font-size:18px">Voir le L</span>',classe:'bleu texte',action:montrerL}]);
    hud.consigne('Le chemin du cavalier');
    hud.question(IDEE);
    hud.score(0);
    hud.temps(0);
    api.dire(`Le chemin du cavalier ! ${IDEE}`);
    exposer();
    api.apres(6, nouvelle);

    return (dt) => {
      temps += dt;
      if (saut) {
        saut.t += dt / 0.5;
        const k = Math.min(1, saut.t);
        const e = k < 0.5 ? 2 * k * k : 1 - ((-2 * k + 2) ** 2) / 2;
        cavalier.position.set(
          saut.a.x + (saut.b.x - saut.a.x) * e,
          HAUT + Math.sin(Math.PI * k) * 1.0,
          saut.a.z + (saut.b.z - saut.a.z) * e,
        );
        if (k >= 1) { const s = saut; saut = null; s.ok(); }
      }
      matPossible.opacity = 0.55 + 0.35 * (0.5 + 0.5 * Math.sin(temps * 5));
      for (const [i, o] of etoiles) {
        const [x, z] = xz(i);
        o.rotation.y += dt * 1.5;
        o.position.set(x, HAUT + 0.08 + Math.sin(temps * 3 + i) * 0.06, z);
      }
      if (anneau.visible) anneau.scale.setScalar(1 + 0.08 * Math.sin(temps * 6));
    };
  },
};
