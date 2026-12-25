import { decorApprentissage } from '../decor-apprentissages-studio.js';
// jeux/rampe-inclinee.js
// Jeu — La rampe (technologie, leçon « Le plan incliné »).
// Une caisse doit monter sur un quai. Deux rampes sont posées contre le quai : une courte et raide (d'un côté),
// une longue et douce (de l'autre). Parfois, on peut aussi soulever la caisse tout droit.
// L'enfant choisit avec les boutons (ou en touchant la rampe). La caisse monte, et la jauge montre l'effort
// (10 = soulever tout droit) et le chemin parcouru. Les réponses sont calculées par le code :
// effort = hauteur / longueur de la rampe (sans frottement), chemin = longueur de la rampe.
// Pas de chrono, pas de vies ; une erreur est toujours expliquée. Le quai, les rampes et la caisse sont des formes simples.
const MANCHES = 8;
const H = 1.0; // hauteur du quai (m)
const C = 0.42; // côté de la caisse (m)
const RAIDES = [0.6, 0.7, 0.8, 0.9]; // longueur au sol des rampes raides
const DOUCES = [1.8, 1.9, 2.0, 2.2]; // longueur au sol des rampes douces
const IDEE = "Un plan incliné, c'est une pente entre le bas et le haut. Dans ce modèle sans frottement, une rampe demande moins d'effort, mais le chemin est plus long.";

// critere : 'moins' = l'effort le plus petit, 'plus' = l'effort le plus grand, 'court' = le chemin le plus court
const TYPES = {
  moins: { q: 'Quelle rampe pour forcer le moins ?', critere: 'moins', droit: false },
  court: { q: 'Quelle rampe a le chemin le plus court ?', critere: 'court', droit: false },
  plus: { q: 'Sur quelle rampe force-t-on le plus ?', critere: 'plus', droit: false },
  fauteuil: { q: 'Pour un fauteuil roulant, quelle rampe est la plus facile ?', critere: 'moins', droit: false },
  moins3: { q: 'Rampe ou tout droit : où force-t-on le moins ?', critere: 'moins', droit: true },
  court3: { q: 'Rampe ou tout droit : quel chemin est le plus court ?', critere: 'court', droit: true },
  plus3: { q: 'Rampe ou tout droit : où force-t-on le plus ?', critere: 'plus', droit: true },
  lacets: { q: 'Les routes de montagne font des lacets. Pourquoi ?', lacets: true },
};

export default {
  id: 'rampe-inclinee',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    api.foret(false);
    decorApprentissage(api, 'rampe-inclinee');
    api.cadrer({ debout: [[0, 4.2, 10], [0, 2.8, 0]], couche: [[0, 3.2, 8.5], [0, 1.4, 0]] });

    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
    const virgule = (n) => (Math.round(n * 10) / 10).toFixed(1).replace('.', ',');
    const cap = (t) => t[0].toUpperCase() + t.slice(1);
    const effort = (o) => Math.round((10 * H) / o.L);

    // aire de chantier sablée
    const sol = new THREE.Mesh(new THREE.PlaneGeometry(7, 4.4), mat('#EAD9B5'));
    sol.rotation.x = -Math.PI / 2;
    sol.position.set(0, 0.005, 0.1);
    sol.receiveShadow = true;
    scene.add(sol);

    // la caisse (formes simples)
    const caisse = new THREE.Group();
    const bois = new THREE.Mesh(new THREE.BoxGeometry(C, C, C), mat('#C08A50'));
    bois.castShadow = true;
    caisse.add(bois);
    caisse.add(new THREE.LineSegments(new THREE.EdgesGeometry(bois.geometry), new THREE.LineBasicMaterial({ color: '#23324A' })));
    for (const y of [-0.1, 0.1]) {
      const planche = new THREE.Mesh(new THREE.BoxGeometry(C + 0.012, 0.05, C + 0.012), mat('#8A5A33'));
      planche.position.y = y;
      caisse.add(planche);
    }
    scene.add(caisse);

    // Renardeau attend sur le quai
    renard.groupe.position.set(0, H, -1.0);
    renard.groupe.scale.setScalar(0.85);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    api.boutons([]);

    const plan = ['moins', ...api.melanger(['court', 'plus', 'fauteuil', 'moins3', 'court3', 'plus3', 'lacets'])];
    let manche = -1, juste = 0, ouvert = false, bon = -1, choix = [], suivi = null, fini = false, ch = null, erreur=false;

    api.touchable(renard.groupe, () => {
      if (ouvert && plan[manche]) { api.dire(TYPES[plan[manche]].q); api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' }); }
    });

    const exposer = () => { window.__rampe = { ouvert, fini, manche, bon, nb: choix.length, erreur }; };

    /** Le quai et deux rampes (une raide, une douce, côtés au hasard), centrés à l'écran. */
    const construire = () => {
      if (ch) { for (const r of ch.rampes) api.intouchable(r); scene.remove(ch.groupe); }
      const raideAGauche = api.hasard(2) === 0;
      const dRaide = RAIDES[api.hasard(RAIDES.length)], dDouce = DOUCES[api.hasard(DOUCES.length)];
      const dG = raideAGauche ? dRaide : dDouce, dD = raideAGauche ? dDouce : dRaide;
      const x0 = (dG - dD) / 2;
      const groupe = new THREE.Group();

      const quai = new THREE.Mesh(new THREE.BoxGeometry(1, H, 2.4), mat('#D9CDB8'));
      quai.position.set(x0, H / 2, -0.4);
      quai.castShadow = quai.receiveShadow = true;
      const bord = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.06, 2.44), mat('#1F5B45'));
      bord.position.set(x0, H - 0.03, -0.4);
      groupe.add(quai, bord);

      // dir = +1 : la rampe monte vers +x (rampe de gauche) ; -1 : vers -x (rampe de droite)
      const rampe = (d, dir, couleur) => {
        const s = new THREE.Shape();
        s.moveTo(0, 0);
        s.lineTo(-dir * d, 0);
        s.lineTo(0, H);
        s.lineTo(0, 0);
        const geo = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false });
        geo.translate(0, 0, -0.5);
        const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: couleur, side: THREE.DoubleSide }));
        m.castShadow = m.receiveShadow = true;
        m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: '#23324A' })));
        m.position.set(x0 - dir * 0.503, 0, 0);
        m.scale.set(1, 0.01, 1);
        api.tween(m.scale, { y: 1 }, 0.5, 'rebond');
        groupe.add(m);
        return m;
      };
      const rG = rampe(dG, 1, '#E8731A');
      const rD = rampe(dD, -1, '#2E8B57');
      scene.add(groupe);

      const option = (d, dir, nom, bouton, classe) => ({
        nom, bouton, classe, droit: false, d, dir, L: Math.hypot(d, H),
        sorte: d === dRaide ? 'raide' : 'douce',
        xf: dir > 0 ? x0 - 0.5 - d : x0 + 0.5 + d,
        xq: dir > 0 ? x0 - 0.5 : x0 + 0.5,
      });
      ch = {
        groupe, x0, rampes: [rG, rD],
        gauche: option(dG, 1, 'la rampe orange', 'Rampe orange', 'texte'),
        droite: option(dD, -1, 'la rampe verte', 'Rampe verte', 'vert texte'),
      };
      [rG, rD].forEach((r, i) => api.touchable(r, () => { if (!TYPES[plan[manche]]?.lacets) void choisir(i); }));

      caisse.position.set(x0, C / 2, 1.5);
      caisse.rotation.set(0, 0, 0);
      api.tween(renard.groupe.position, { x: x0 }, 0.5);
    };

    /** La caisse monte par le chemin choisi ; la jauge montre l'effort et le chemin parcouru. */
    const monter = async (o) => {
      const p = { s: 0, r: 0 };
      suivi = { p, e: effort(o) };
      api.tween(p, { r: suivi.e / 10 }, 0.6);
      const pos = caisse.position, rot = caisse.rotation, x0 = ch.x0;
      const aller = (x, y, z, rz, t, ease = 'entreeSortie') => Promise.all([api.tween(pos, { x, y, z }, t, ease), api.tween(rot, { z: rz }, t, ease)]);
      if (o.droit) {
        const t = 0.7 * H + 0.4;
        api.tween(p, { s: H }, t, 'lineaire');
        await aller(x0, H + C / 2 + 0.08, 1.5, 0, t, 'lineaire');
        await aller(x0, H + C / 2, 0.15, 0, 0.5);
        return;
      }
      const { dir, xf, xq, d, L } = o;
      const ux = (dir * d) / L, uy = H / L;
      const nx = (-dir * H) / L, ny = d / L;
      const th = dir * Math.atan2(H, d);
      const sur = (s) => [xf + ux * s + (nx * C) / 2, uy * s + (ny * C) / 2];
      await aller(xf - dir * 0.2, C / 2, 0, 0, 0.6);
      let [a, b] = sur(C / 2);
      await aller(a, b, 0, th, 0.3);
      const t = 0.7 * L + 0.3;
      api.tween(p, { s: L }, t, 'lineaire');
      [a, b] = sur(L - C / 2);
      await aller(a, b, 0, th, t, 'lineaire');
      await aller(xq + dir * (C / 2 + 0.05), H + C / 2, 0, 0, 0.3);
      await aller(x0, H + C / 2, 0.15, 0, 0.35);
    };

    const explication = (o, critere) => {
      if (o.droit) {
        return critere === 'court'
          ? 'Tout droit, le chemin est le plus court, mais on soulève tout le poids.'
          : "Tout droit, on soulève tout le poids : c'est là qu'on force le plus.";
      }
      if (o.sorte === 'douce') return 'Pente douce : on force moins, mais le chemin est plus long.';
      return critere === 'court'
        ? 'Pente raide : le chemin est plus court, mais on force plus.'
        : 'Pente raide : on force plus, mais le chemin est plus court.';
    };

    const finir = () => {
      fini = true;
      ouvert = false;
      suivi = null;
      exposer();
      hud.question(null);
      hud.jauge(null);
      hud.consigne('');
      api.boutons([]);
      api.jouer(juste >= MANCHES / 2 ? 'Victory_Cheer' : 'Motivational_Cheer');
      api.terminer(juste >= 7 ? 3 : juste >= 4 ? 2 : 1, `${juste} sur ${MANCHES} ! Plus la pente est douce, moins on force, mais plus le chemin est long.`);
    };

    const nouvelle = () => {
      manche++; erreur=false;
      if (manche >= MANCHES) return finir();
      const type = TYPES[plan[manche]];
      construire();
      suivi = null;
      hud.jauge(null);
      if (type.lacets) {
        choix = api.melanger([{ bouton: 'Forcer moins', juste: true }, { bouton: 'Chemin court', juste: false }]);
        bon = choix.findIndex((c) => c.juste);
        api.boutons(choix.map((c, i) => ({ html: c.bouton, classe: i ? 'violet texte' : 'bleu texte', action: () => choisir(i) })));
      } else {
        choix = [ch.gauche, ch.droite];
        if (type.droit) choix.push({ nom: 'tout droit', bouton: 'Tout droit', classe: 'encre texte', droit: true, L: H });
        // la bonne réponse est calculée : effort = hauteur / longueur, chemin = longueur
        const val = (o) => (type.critere === 'court' ? o.L : type.critere === 'moins' ? H / o.L : -H / o.L);
        bon = 0;
        choix.forEach((o, i) => { if (val(o) < val(choix[bon])) bon = i; });
        api.boutons(choix.map((o, i) => ({ html: o.bouton, classe: o.classe, action: () => choisir(i) })));
      }
      hud.consigne(`Manche ${manche + 1} / ${MANCHES}`);
      hud.question(type.q);
      api.dire(type.q);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      exposer();
      api.apres(0.6, () => { if (!fini) { ouvert = true; exposer(); } });
    };

    const choisir = async (i) => {
      if (!ouvert || fini || i < 0 || i >= choix.length) return;
      ouvert = false;
      exposer();
      const type = TYPES[plan[manche]];
      hud.temps((manche + 1) / MANCHES);

      if (type.lacets) {
        const ok = i === bon;
        const t = 'Les lacets font une pente douce : on force moins, mais la route est plus longue.';
        if (ok) {
          if(!erreur) hud.score(++juste);
          hud.bandeau('Bravo !', '#2E8B57', 1000);
          hud.question(t);
          api.dire(`Bravo ! ${t}`);
          api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        } else {
          hud.bandeau('Pour forcer moins', '#C0392B', 2000);
          hud.question(`Les lacets rallongent la route ! ${t}`);
          api.dire(`Pas tout à fait. Les lacets rallongent la route. ${t}`);
          api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        }
        if(ok)api.apres(5,nouvelle);else {erreur=true;api.apres(3.2,()=>{hud.question(type.q);ouvert=true;exposer();});}
        return;
      }

      const o = choix[i], b = choix[bon];
      hud.question(`On monte : ${o.nom}…`);
      api.jouer('Listening_Gesture');
      await monter(o);
      if (fini) return;
      let ex = explication(b, type.critere);
      if (plan[manche] === 'fauteuil') ex += ' Les rampes pour fauteuil ont une pente douce.';
      const mesure = (x) => `effort ${effort(x)} sur 10, chemin ${virgule(x.L)} m`;
      if (i === bon) {
        if(!erreur) hud.score(++juste);
        api.etinceler(new THREE.Vector3(ch.x0, H + C + 0.2, 0.3));
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        hud.question(`${cap(o.nom)} : ${mesure(o)}. ${ex}`);
        api.dire(`Bravo ! ${ex}`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        api.apres(5, nouvelle);
      } else {
        hud.bandeau(`C'était ${b.nom}`, '#C0392B', 2200);
        hud.question(`Il fallait ${b.nom} : ${mesure(b)}. ${ex}`);
        api.dire(`Pas tout à fait. ${cap(o.nom)} : ${mesure(o)}. La bonne réponse, c'était ${b.nom}. ${ex}`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        erreur=true;api.apres(3.4,()=>{caisse.position.set(ch.x0,C/2,1.5);caisse.rotation.set(0,0,0);suivi=null;hud.jauge(null);hud.question(type.q);ouvert=true;exposer();});
      }
    };

    hud.consigne('Le plan incliné');
    hud.question(IDEE);
    hud.temps(0);
    hud.score(0);
    api.dire(`La rampe ! ${IDEE}`);
    construire();
    exposer();
    api.apres(6, nouvelle);

    return () => {
      if (suivi) hud.jauge(`Effort ${suivi.e}/10 · chemin ${virgule(suivi.p.s)} m`, suivi.p.r);
    };
  },
};
