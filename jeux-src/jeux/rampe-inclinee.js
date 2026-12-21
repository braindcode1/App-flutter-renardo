// jeux/rampe-inclinee.js
// Jeu — La rampe (technologie, leçon 291 « Le plan incliné »).
// Une caisse doit monter sur un quai. Deux rampes y mènent : une courte et raide, une longue et douce.
// Renardeau pose une question (le moins de force, le chemin le plus court…), l'enfant choisit une rampe
// (bouton ou toucher). La caisse monte la rampe choisie et les deux jauges de force se remplissent pour comparer.
// Tout est calculé par le code : force sans frottement = poids × hauteur ÷ longueur de la rampe.
// Le haut de chaque jauge = la force pour soulever la caisse tout droit. Pas de chrono, pas de vies.
const MANCHES = 8;
const G = 2.2; // hauteur d'une jauge pleine (soulever tout droit), en mètres
const IDEE = 'Avec une rampe, on force moins pour monter une caisse, mais le chemin est plus long.';
const RAMPES = [
  { nom: 'orange', mot: 'Orange', couleur: '#E8731A', classe: 'texte' },
  { nom: 'violette', mot: 'Violette', couleur: '#7754BC', classe: 'violet texte' },
];
// douce : la bonne réponse est la rampe douce (sinon, la raide)
const TYPES = {
  moins: { q: 'La caisse est lourde. Quelle rampe demande le moins de force ?', douce: true },
  plus: { q: 'Quelle rampe demande le plus de force ?', douce: false },
  court: { q: 'Renardeau est pressé. Quelle rampe a le chemin le plus court ?', douce: false },
  long: { q: 'Sur quelle rampe la caisse fait-elle le plus long chemin ?', douce: true },
};
const HAUTEURS = [0.8, 0.9, 1.0];
const RAIDES = [0.6, 0.8, 1.0]; // longueur au sol ÷ hauteur
const DOUCES = [2.4, 2.8, 3.2, 3.6];
const fr = (x) => x.toFixed(1).replace('.', ',');
const maj1 = (t) => t.charAt(0).toUpperCase() + t.slice(1);

function expliquer(type, juste, choisie, bonne) {
  const b = `la rampe ${RAMPES[bonne].nom}`;
  const c = `la rampe ${RAMPES[choisie].nom}`;
  if (juste) {
    return {
      moins: `Bravo ! ${maj1(b)} a la pente la plus douce : on force moins, mais le chemin est plus long.`,
      plus: `Bravo ! ${maj1(b)} est la plus raide : on force plus, mais le chemin est plus court.`,
      court: `Bravo ! ${maj1(b)} est raide : son chemin est court, mais on force plus.`,
      long: `Bravo ! ${maj1(b)} est douce : son chemin est plus long, mais on force moins.`,
    }[type];
  }
  return {
    moins: `Ici, ${c} est raide : on force plus. C'était ${b}, la plus douce.`,
    plus: `Ici, ${c} est douce : on force moins. C'était ${b}, la plus raide.`,
    court: `Ici, ${c} est douce : son chemin est plus long. C'était ${b}, la plus raide.`,
    long: `Ici, ${c} est raide : son chemin est court. C'était ${b}, la plus douce.`,
  }[type];
}

export default {
  id: 'rampe-inclinee',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 3.2, 10.5], [0, 2.4, 0]], couche: [[0, 2.4, 8.5], [0, 1.1, 0]] });
    await api.chargerObjets(['boite-fermee'], 0.5);

    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
    const traits = (geo) => new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: '#23324A' }));

    const caisse = api.copie('boite-fermee');
    renard.groupe.scale.setScalar(0.75);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });

    let mont = null;
    let manche = -1, juste = 0, ouvert = false, bon = -1;
    const tirage = ['moins', ...api.melanger(['plus', 'court', 'long', 'moins', 'plus', 'court', 'long'])].slice(0, MANCHES);

    const ecran = (v) => { const p = v.clone().project(camera); return [Math.round(((p.x + 1) / 2) * innerWidth), Math.round(((1 - p.y) / 2) * innerHeight)]; };
    const exposer = () => {
      window['__rampe-inclinee'] = {
        ouvert, manche, bon,
        points: mont ? mont.rampes.map((r) => ecran(new THREE.Box3().setFromObject(r).getCenter(new THREE.Vector3()))) : [],
      };
    };

    /** Construit un quai et ses deux rampes (une raide, une douce), calculés pour tenir dans l'écran. */
    const construire = () => {
      if (mont) { mont.rampes.forEach((r) => api.intouchable(r)); scene.remove(mont.groupe); }
      let h, kr, kd;
      do {
        h = HAUTEURS[api.hasard(HAUTEURS.length)];
        kr = RAIDES[api.hasard(RAIDES.length)];
        kd = DOUCES[api.hasard(DOUCES.length)];
      } while (1.2 + h * (kr + kd) > 4.8);
      const raide = api.hasard(2);
      const run = raide === 0 ? [h * kr, h * kd] : [h * kd, h * kr];
      const L = run.map((r) => Math.hypot(h, r));
      const pct = L.map((l) => Math.round((100 * h) / l));

      const g = new THREE.Group();
      g.position.set(-(run[1] - run[0]) / 2, 0, 0);
      scene.add(g);

      // le quai
      const geoQuai = new THREE.BoxGeometry(1.2, h, 1.6);
      const quai = new THREE.Mesh(geoQuai, mat('#D9CDB8'));
      quai.position.set(0, h / 2, 0);
      quai.castShadow = quai.receiveShadow = true;
      const tq = traits(geoQuai);
      tq.position.set(0, h / 2, 0);
      const bord = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.08, 1.64), mat('#F2B33D'));
      bord.position.set(0, h - 0.04, 0);
      g.add(quai, tq, bord);

      // les deux rampes (prismes triangulaires), et une jauge de force au pied de chacune
      const rampes = [], remplis = [];
      for (let i = 0; i < 2; i++) {
        const forme = new THREE.Shape();
        if (i === 0) { forme.moveTo(-run[i], 0); forme.lineTo(0, 0); forme.lineTo(0, h); }
        else { forme.moveTo(0, 0); forme.lineTo(run[i], 0); forme.lineTo(0, h); }
        forme.closePath();
        const geo = new THREE.ExtrudeGeometry(forme, { depth: 1.0, bevelEnabled: false });
        geo.translate(0, 0, -0.5);
        const r = new THREE.Group();
        const m = new THREE.Mesh(geo, mat(RAMPES[i].couleur));
        m.castShadow = m.receiveShadow = true;
        r.add(m, traits(geo));
        r.position.set(i === 0 ? -0.6 : 0.6, 0.01, 0);
        g.add(r);
        api.touchable(r, () => choisir(i));
        rampes.push(r);

        const s = i === 0 ? -1 : 1;
        const jx = s * (0.6 + run[i] - 0.22);
        const socle = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.08, 0.24), mat('#23324A'));
        socle.position.set(jx, 0.04, -0.72);
        const geoCadre = new THREE.BoxGeometry(0.3, G, 0.1);
        const cadre = new THREE.Mesh(geoCadre, mat('#FFF8EC'));
        cadre.position.set(jx, 0.08 + G / 2, -0.72);
        const tc = traits(geoCadre);
        tc.position.copy(cadre.position);
        const geoRempli = new THREE.BoxGeometry(0.22, G, 0.14);
        geoRempli.translate(0, G / 2, 0);
        const rempli = new THREE.Mesh(geoRempli, mat(RAMPES[i].couleur));
        rempli.position.set(jx, 0.08, -0.72);
        rempli.scale.set(1, 0.001, 1);
        // le haut de la jauge (en or) : la force pour soulever la caisse tout droit
        const sommet = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.07, 0.18), mat('#F2B33D'));
        sommet.position.set(jx, 0.08 + G, -0.72);
        g.add(socle, cadre, tc, rempli, sommet);
        remplis.push(rempli);
      }

      g.add(caisse);
      caisse.position.set(0, 0, 1.25);
      caisse.rotation.set(0, 0, 0);
      renard.groupe.position.set(g.position.x, h, -0.45);
      mont = { groupe: g, rampes, remplis, run, h, L, pct, raide, douce: 1 - raide };
    };

    /** La caisse va au pied de la rampe i, puis monte jusqu'au quai ; la jauge se remplit pendant la montée. */
    const monterCaisse = async (i) => {
      const { run, h } = mont;
      const s = i === 0 ? -1 : 1;
      const pied = s * (0.6 + run[i]);
      const theta = Math.atan2(h, run[i]);
      const duree = 0.5 + 0.45 * mont.L[i];
      await api.tween(caisse.position, { x: pied, z: 0.25 }, 0.7, 'entreeSortie');
      await api.tween(caisse.rotation, { z: -s * theta }, 0.25, 'sortie');
      api.tween(mont.remplis[i].scale, { y: mont.pct[i] / 100 }, duree, 'sortie');
      await api.tween(caisse.position, { x: s * 0.6, y: h }, duree, 'lineaire');
      api.tween(caisse.rotation, { z: 0 }, 0.25, 'sortie');
      await api.tween(caisse.position, { x: s * 0.36 }, 0.4, 'sortie');
    };

    const finir = () => {
      ouvert = false;
      exposer();
      hud.question(null);
      hud.jauge(null);
      hud.consigne('');
      api.boutons([]);
      api.jouer(juste >= 5 ? 'Victory_Cheer' : 'Motivational_Cheer');
      api.dire(`${juste} bonnes réponses sur ${MANCHES}. Plus la pente est douce, moins on force, mais plus le chemin est long. C'est pour ça que les routes de montagne font des lacets !`);
      api.terminer(juste >= 7 ? 3 : juste >= 5 ? 2 : 1, `${juste} sur ${MANCHES}. Pente douce : moins de force, chemin plus long !`);
    };

    const nouvelle = () => {
      manche++;
      if (manche >= MANCHES) return finir();
      construire();
      const t = TYPES[tirage[manche]];
      bon = t.douce ? mont.douce : mont.raide;
      hud.jauge(null);
      hud.consigne(`Rampe ${manche + 1} / ${MANCHES} — choisis une rampe`);
      hud.question(t.q);
      api.dire(t.q);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.apres(0.6, () => { ouvert = true; exposer(); });
    };

    async function choisir(i) {
      if (!ouvert || !mont) return;
      ouvert = false;
      exposer();
      const type = tirage[manche];
      const ok = i === bon;
      if (ok) hud.score(++juste);
      hud.temps((manche + 1) / MANCHES);
      hud.question(`La caisse monte sur la rampe ${RAMPES[i].nom}…`);
      api.jouer('Listening_Gesture');
      await monterCaisse(i);
      if (api.etat.fini) return;
      // comparer : la jauge de la rampe choisie, puis celle de l'autre rampe
      hud.jauge(`${RAMPES[i].mot} : force ${mont.pct[i]} %, chemin ${fr(mont.L[i])} m`, mont.pct[i] / 100);
      const autre = 1 - i;
      api.tween(mont.remplis[autre].scale, { y: mont.pct[autre] / 100 }, 0.8, 'sortie');
      const texte = expliquer(type, ok, i, bon);
      hud.question(texte);
      const pos = new THREE.Vector3(caisse.position.x + mont.groupe.position.x, mont.h + 0.6, 0.3);
      if (ok) {
        api.etinceler(pos);
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        api.dire(texte);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        api.apres(5, nouvelle);
      } else {
        hud.bandeau(`C'était la rampe ${RAMPES[bon].nom}`, '#C0392B', 2000);
        api.dire(`Pas tout à fait. ${texte} Regarde les deux jauges.`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        api.apres(6.5, nouvelle);
      }
    }

    api.boutons(RAMPES.map((r, i) => ({ html: r.mot, classe: r.classe, action: () => choisir(i), touche: i === 0 ? 'ArrowLeft' : 'ArrowRight' })));

    hud.consigne('La rampe');
    hud.question(IDEE);
    hud.temps(0);
    hud.score(0);
    construire();
    exposer();
    api.dire(`La rampe ! ${IDEE} La jauge montre la force. Tout en haut, c'est la force pour soulever la caisse tout droit.`);
    api.apres(3.4, () => hud.question('La jauge montre la force. Tout en haut : soulever la caisse tout droit.'));
    api.apres(7, nouvelle);

    let temps = 0;
    return (dt) => {
      temps += dt;
      // la caisse qui attend au pied du quai respire doucement
      if (ouvert && mont) caisse.position.setY(Math.abs(Math.sin(temps * 3)) * 0.05);
    };
  },
};
