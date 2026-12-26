// jeux/engrenages.js
// Jeu — Les engrenages (technologie, après la leçon « Les engrenages »).
// Une roue orange (la manivelle) et une roue bleue sont fixées sur un panneau. Entre les deux, l'enfant place
// 1 grande roue, 2 roues moyennes ou 3 petites roues pour que la roue bleue tourne dans le sens de la flèche verte.
// Certaines manches demandent seulement de prévoir le sens de la roue bleue.
// L'idée : deux roues dentées qui se touchent tournent dans des sens contraires.
// Les roues sont dessinées en code (formes three.js). Pas de chrono, pas de vies.
import { atelierTechnique } from '../decor-technique-studio.js';
import { materiauGrain } from '../decor-sciences-studio.js';
import { enseigne } from '../decor-studio.js';
const MANCHES = 8;
const IDEE = 'Deux roues dentées qui se touchent tournent dans des sens contraires.';
const TYPES = ['placer', 'placer', 'predire', 'placer', 'predire', 'placer', 'predire', 'placer'];
const Y = 3.6, X0 = -1.95, X1 = 1.95, R0 = 0.45;
// les roues du milieu remplissent exactement l'écart entre la roue orange et la roue bleue
const MILIEU = { 1: [1.5], 2: [0.75, 0.75], 3: [0.5, 0.5, 0.5] };
const COUL_MILIEU = ['#F2B33D', '#7754BC', '#F2B33D'];
const HORAIRE = -1, ANTI = 1;
const mot = (s) => (s === HORAIRE ? "comme les aiguilles d'une montre" : "à l'envers des aiguilles d'une montre");
const roue = (k) => (k > 1 ? 'roues' : 'roue');
const frac = (x) => x - Math.floor(x);

export default {
  id: 'engrenages',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    atelierTechnique(api,'ATELIER DES ENGRENAGES','engrenages');
    api.cadrer({ debout: [[0, 3.2, 12.5], [0, 3.0, 0]], couche: [[0, 3.0, 12], [0, 2.6, 0]] });

    // ---------- le panneau (dessiné en code)
    const panneau = new THREE.Mesh(new THREE.BoxGeometry(5.8, 4.0, 0.2), materiauGrain(THREE,'#e1d4b7','#ab9b7a','grain',4,3));
    panneau.position.set(0, 3.6, -0.4);
    panneau.receiveShadow = true;
    scene.add(panneau);
    const bois = materiauGrain(THREE,'#567262','#314e42','bois');
    for (const [l, h, x, y] of [[6.0, 0.15, 0, 5.6], [6.0, 0.15, 0, 1.6], [0.15, 4.1, -2.95, 3.6], [0.15, 4.1, 2.95, 3.6]]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(l, h, 0.3), bois);
      b.position.set(x, y, -0.35);
      scene.add(b);
    }
    for (const x of [-2.6, 2.6]) {
      const pied = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.6, 0.2), new THREE.MeshLambertMaterial({ color: '#8a5a33' }));
      pied.position.set(x, 0.8, -0.4);
      pied.castShadow = true;
      scene.add(pied);
    }

    enseigne(THREE,scene,'MOTEUR',X0,5.12,-.22,1.35,.30,'#a45a29');
    enseigne(THREE,scene,'SORTIE',X1,5.12,-.22,1.35,.30,'#386483');
    const visMat=new THREE.MeshStandardMaterial({color:'#8c958c',metalness:.57,roughness:.40});
    for(const x of [-2.82,2.82])for(const y of [1.73,5.47]){const vis=new THREE.Mesh(new THREE.CylinderGeometry(.065,.065,.09,8),visMat);vis.rotation.x=Math.PI/2;vis.position.set(x,y,-.09);scene.add(vis);}
    // ---------- une roue dentée : N dents (proportionnel au rayon), une dent centrée sur l'angle 0
    const fabriquer = (R, couleur) => {
      const N = Math.round(R * 20);
      const p = (Math.PI * 2) / N;
      const ra = R + 0.065, rr = R - 0.075;
      const forme = new THREE.Shape();
      for (let k = 0; k < N; k++) {
        const c = k * p;
        [[rr, c - 0.3 * p], [ra, c - 0.14 * p], [ra, c + 0.14 * p], [rr, c + 0.3 * p]].forEach(([r, a], j) => {
          const x = r * Math.cos(a), y = r * Math.sin(a);
          if (k === 0 && j === 0) forme.moveTo(x, y); else forme.lineTo(x, y);
        });
      }
      forme.closePath();
      const axe = new THREE.Path();
      axe.absarc(0, 0, 0.07, 0, Math.PI * 2, true);
      forme.holes.push(axe);
      if (R >= 0.7) {
        for (let j = 0; j < 5; j++) {
          const a = (j / 5) * Math.PI * 2;
          const t = new THREE.Path();
          t.absarc(0.55 * R * Math.cos(a), 0.55 * R * Math.sin(a), 0.17 * R, 0, Math.PI * 2, true);
          forme.holes.push(t);
        }
      }
      const geo = new THREE.ExtrudeGeometry(forme, { depth:.15,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2,curveSegments:10 });
      geo.translate(0, 0, -0.08);
      const g = new THREE.Group();
      const corps = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({color:couleur,metalness:.35,roughness:.45}));
      corps.castShadow = true;
      g.add(corps);
      const moyeu = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.28, 20), new THREE.MeshLambertMaterial({ color: '#23324A' }));
      moyeu.rotation.x = Math.PI / 2;
      g.add(moyeu);
      // un point clair pour bien voir la roue tourner
      const point = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshLambertMaterial({ color: '#FFF8EC' }));
      const rp = R >= 0.7 ? 0.55 * R : 0.27;
      const ap = R >= 0.7 ? Math.PI / 5 : 0;
      point.position.set(rp * Math.cos(ap), rp * Math.sin(ap), 0.1);
      g.add(point);
      return { g, R, N, phase: 0 };
    };

    // ---------- flèches courbes (sens de rotation)
    const fleche = (rayon, couleur) => {
      const f = new THREE.Group();
      const dedans = new THREE.Group();
      const mat = new THREE.MeshBasicMaterial({ color: couleur, side: THREE.DoubleSide });
      const arc = 4.3;
      const tore = new THREE.Mesh(new THREE.TorusGeometry(rayon, 0.055, 8, 48, arc), mat);
      const pointe = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.32, 16), mat);
      pointe.position.set(rayon * Math.cos(arc), rayon * Math.sin(arc), 0);
      pointe.rotation.z = arc;
      dedans.add(tore, pointe);
      f.add(dedans);
      scene.add(f);
      return f;
    };
    /** Oriente une flèche : sens ANTI ou HORAIRE, trou de l'arc du côté de la roue voisine (angle `trou`). */
    const orienter = (f, sens, trou) => {
      const dedans = f.children[0];
      if (sens === ANTI) { f.scale.x = 1; dedans.rotation.z = trou + 0.99; }
      else { f.scale.x = -1; dedans.rotation.z = Math.PI - trou + 0.99; }
    };

    // ---------- les roues fixes
    const moteur = fabriquer(R0, '#E8731A');
    moteur.g.position.set(X0, Y, 0);
    const manivelle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.4, 12), new THREE.MeshLambertMaterial({ color: '#23324A' }));
    manivelle.rotation.x = Math.PI / 2;
    manivelle.position.set(0.27, 0, 0.25);
    moteur.g.add(manivelle);
    const cible = fabriquer(R0, '#2864B7');
    cible.g.position.set(X1, Y, 0);
    scene.add(moteur.g, cible.g);
    const fleMoteur = fleche(0.78, '#E8731A');
    fleMoteur.position.set(X0, Y, 0.3);
    const fleCible = fleche(0.78, '#2E8B57');
    fleCible.position.set(X1, Y, 0.3);
    fleCible.visible = false;

    const milieu = [];
    let A = 0, sens0 = HORAIRE, tourne = false, connecte = false;

    /** Phases pour que les dents s'emboîtent (calculées pour A = 0 ; le roulement garde l'emboîtement). */
    const phaser = () => {
      const c = [moteur, ...milieu, cible];
      moteur.phase = 0;
      for (let i = 0; i < c.length - 1; i++) {
        const a = c[i], b = c[i + 1];
        const sr = frac((0 - a.phase) * a.N / (2 * Math.PI));
        const sl = frac(0.5 - sr);
        b.phase = Math.PI - (sl * 2 * Math.PI) / b.N;
      }
      // la roue bleue garde presque sa position (décalage d'un nombre entier de dents)
      const i = c.length - 1;
      const pas = (2 * Math.PI) / cible.N;
      const voulu = cible.phase + (i % 2 ? -1 : 1) * (R0 / cible.R) * A;
      cible.phase += Math.round((cible.g.rotation.z - voulu) / pas) * pas;
    };
    const vider = () => {
      for (const m of milieu) {
        scene.remove(m.g);
        m.g.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
      }
      milieu.length = 0;
      connecte = false;
    };
    const placer = (k) => {
      vider();
      let x = X0 + R0;
      MILIEU[k].forEach((R, j) => {
        const r = fabriquer(R, COUL_MILIEU[j]);
        x += R;
        r.g.position.set(x, Y, 0);
        x += R;
        r.g.scale.setScalar(0.01);
        scene.add(r.g);
        api.tween(r.g.scale, { x: 1, y: 1, z: 1 }, 0.4, 'rebond');
        milieu.push(r);
      });
      phaser();
      connecte = true;
    };
    /** Sens de la roue bleue avec k roues au milieu : chaque roue tourne à l'envers de sa voisine. */
    const sensFinal = (k) => sens0 * ((k + 1) % 2 === 0 ? 1 : -1);

    // ---------- Renardeau et le robot compagnon
    renard.groupe.position.set(0, 0, 3);
    renard.groupe.scale.setScalar(0.85);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    const robot = await Promise.resolve(api.objet('robot', { taille: 0.9, position: [1.8, 0, 3.1], tourne: -0.5 })).catch(() => null);

    let manche = -1, juste = 0, ouvert = false, bon = 0, faux = 1, type = '', voulu = HORAIRE, phrase = '';
    const relatifs = api.melanger(['meme', 'contraire', 'contraire', 'meme', 'contraire']);
    const comptes = api.melanger([1, 2, 3]);

    api.touchable(renard.groupe, () => { if (ouvert) { api.dire(phrase); api.jouer('Talk_with_Hands_Open'); } });

    let controles=[];
    const exposer = () => { controles.forEach(b=>b.disabled=!ouvert);window.__engrenages = { ouvert, manche, type, bon, faux }; };

    const finir = () => {
      ouvert = false;
      exposer();
      api.boutons([]);
      hud.consigne('');
      hud.question(IDEE);
      api.jouer(juste >= 5 ? 'Victory_Cheer' : 'Motivational_Cheer');
      robot?.jouer('Danse');
      api.dire(`Bravo pour ta partie ! ${IDEE}`);
      api.terminer(juste >= 7 ? 3 : juste >= 5 ? 2 : 1, `${juste} sur ${MANCHES} ! Deux roues qui se touchent tournent en sens contraires.`);
    };

    const ouvrir = () => api.apres(0.6, () => { ouvert = true; exposer(); });

    const nouvelle = () => {
      manche++;
      if (manche >= MANCHES) return finir();
      type = TYPES[manche];
      vider();
      fleCible.visible = false;
      sens0 = api.hasard(2) ? HORAIRE : ANTI;
      orienter(fleMoteur, sens0, 0);
      hud.consigne(`Manche ${manche + 1} / ${MANCHES}`);
      if (type === 'placer') {
        tourne = true;
        voulu = relatifs.shift() === 'meme' ? sens0 : -sens0;
        orienter(fleCible, voulu, Math.PI);
        fleCible.visible = true;
        bon = voulu === sens0 ? 0 : 1;
        faux = voulu === sens0 ? 1 : 0;
        hud.question('La roue bleue doit tourner comme la flèche verte. Combien de roues au milieu ?');
        phrase = `Mets des roues au milieu. La roue bleue doit tourner ${mot(voulu)}.`;
        controles=api.boutons([1, 2, 3].map((k) => ({ html: `${k} ${roue(k)}`, classe: 'texte', action: () => choisirPlacer(k) })));
      } else {
        tourne = false;
        const k = comptes.shift();
        placer(k);
        voulu = sensFinal(k);
        bon = voulu === HORAIRE ? 0 : 1;
        faux = 1 - bon;
        hud.question('La roue orange va tourner comme sa flèche. Et la roue bleue : ↻ ou ↺ ?');
        phrase = `La roue orange va tourner ${mot(sens0)}. Dans quel sens tournera la roue bleue ?`;
        controles=api.boutons([
          { html: '↻', classe: 'vert', action: () => choisirPredire(HORAIRE) },
          { html: '↺', classe: 'bleu', action: () => choisirPredire(ANTI) },
        ]);
      }
      controles.forEach(b=>b.disabled=true);
      api.dire(phrase);
      api.jouer('Talk_with_Hands_Open');
      ouvrir();
    };

    const bravo = (texte) => {
      hud.score(++juste);
      hud.bandeau('Bravo !', '#2E8B57', 1000);
      api.etinceler(new THREE.Vector3(X1, Y + 0.6, 0.5));
      hud.question(texte);
      api.dire(texte);
      api.jouer('Victory_Cheer', { boucle: false, puis: 'Idle_11' });
      robot?.reagir(true);
    };

    const choisirPlacer = (k) => {
      if (!ouvert) return;
      ouvert = false;
      exposer();
      hud.temps((manche + 1) / MANCHES);
      placer(k);
      hud.consigne(`${k+2} roues en tout · Observe leur sens`);
      const res = sensFinal(k);
      if (res === voulu) {
        let t = `Bravo ! Avec ${k} ${roue(k)} au milieu, la roue bleue tourne ${mot(res)}.`;
        if (k === 1) t += ' La grande roue tourne plus lentement que les petites.';
        bravo(t);
        api.apres(5, nouvelle);
      } else {
        hud.bandeau('Elle tourne dans l\'autre sens', '#C0392B', 2000);
        const t = `Avec ${k} ${roue(k)} au milieu, la roue bleue tourne ${mot(res)}. Chaque roue tourne à l'envers de sa voisine.`;
        hud.question(t);
        api.dire(`Oups ! ${t}`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Talk_with_Left_Hand_Raised' });
        robot?.reagir(false);
        api.apres(4.5, () => {
          const kb = voulu === sens0 ? 1 : 2;
          placer(kb);
          const t2 = `Regarde : avec ${kb} ${roue(kb)} au milieu, la roue bleue tourne comme la flèche verte.`;
          hud.question(t2);
          api.dire(t2);
          api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        });
        api.apres(9, nouvelle);
      }
    };

    const choisirPredire = (s) => {
      if (!ouvert) return;
      ouvert = false;
      exposer();
      hud.temps((manche + 1) / MANCHES);
      tourne = true;
      orienter(fleCible, voulu, Math.PI);
      fleCible.visible = true;
      const total = milieu.length + 2;
      if (s === voulu) {
        bravo(`Bravo ! Il y a ${total} roues en tout : la roue bleue tourne ${mot(voulu)}.`);
        api.apres(5, nouvelle);
      } else {
        hud.bandeau(`Elle tourne ${voulu === HORAIRE ? '↻' : '↺'}`, '#C0392B', 2000);
        const t = `Chaque roue tourne à l'envers de sa voisine. Ici, la roue bleue tourne ${mot(voulu)}.`;
        hud.question(t);
        api.dire(`Pas tout à fait. ${t}`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Talk_with_Left_Hand_Raised' });
        robot?.reagir(false);
        api.apres(7, nouvelle);
      }
    };

    // ---------- présentation : une grande roue au milieu, tout tourne
    api.boutons([]);
    hud.score(0);
    hud.temps(0);
    hud.consigne('Regarde bien les roues tourner.');
    hud.question(IDEE);
    sens0 = HORAIRE;
    orienter(fleMoteur, sens0, 0);
    placer(1);
    orienter(fleCible, sensFinal(1), Math.PI);
    fleCible.visible = true;
    tourne = true;
    api.dire(`Les engrenages ! ${IDEE} Ils transmettent le mouvement de la manivelle.`);
    exposer();
    api.apres(7, nouvelle);

    return (dt) => {
      if (tourne) A += dt * sens0 * 1.1;
      moteur.g.rotation.z = A;
      milieu.forEach((m, j) => { m.g.rotation.z = m.phase + ((j + 1) % 2 ? -1 : 1) * (R0 / m.R) * A; });
      if (connecte) cible.g.rotation.z = cible.phase + ((milieu.length + 1) % 2 ? -1 : 1) * (R0 / cible.R) * A;
    };
  },
};
