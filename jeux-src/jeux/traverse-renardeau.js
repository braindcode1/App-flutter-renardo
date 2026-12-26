// jeux/traverse-renardeau.js
// Jeu — Traverse avec Renardeau (sécurité, leçon 367 « Traverser la rue avec un adulte »).
// Au passage piéton, l'enfant choisit les gestes dans l'ordre : s'arrêter, donner la main à l'adulte,
// regarder à gauche, à droite, encore à gauche, écouter, traverser en marchant. Ensuite, sur l'autre trottoir,
// on marche côté maisons. Les voitures (objet officiel) arrivent loin et s'arrêtent avant les bandes blanches :
// aucun accident n'est montré. L'adulte est Papi Mouton (animal officiel). Pas de chrono, pas de vies.
// Une erreur est toujours expliquée, puis l'enfant rejoue le même geste.

export const GESTES = {
  arret: "🛑 S'arrêter",
  main: '🤝 La main',
  gauche: '👈 À gauche',
  droite: '👉 À droite',
  ecouter: '👂 Écouter',
  marcher: '🚶 Marcher',
  courir: '🏃 Courir',
};

export const MANCHES = [
  { id: 'arret', action: 'arret', q: "Tu arrives au passage piéton. Que fais-tu d'abord ?", faire: "tu t'arrêtes au bord du trottoir", fait: "Je m'arrête au bord du trottoir, avant les bandes blanches.", bravo: 'Stop au bord !' },
  { id: 'main', action: 'main', q: 'Te voilà au bord du trottoir. Et maintenant ?', faire: "tu donnes la main à l'adulte", fait: "Dans la rue, je donne toujours la main à l'adulte.", bravo: 'Main dans la main !' },
  { id: 'gauche', action: 'gauche', q: "Avant de traverser, où regardes-tu d'abord ?", faire: 'tu regardes à gauche', fait: "À gauche d'abord : les voitures les plus proches viennent de là. Celle-ci s'arrête.", bravo: 'À gauche !' },
  { id: 'droite', action: 'droite', q: 'Et ensuite, où regardes-tu ?', faire: 'tu regardes à droite', fait: "À droite : cette voiture s'arrête aussi.", bravo: 'À droite !' },
  { id: 'gauche', action: 'gauche2', q: 'Tu as regardé à gauche et à droite. Et maintenant ?', faire: 'tu regardes encore à gauche', fait: 'Encore à gauche, car une voiture a pu arriver. Rien de nouveau !', bravo: 'Encore à gauche !' },
  { id: 'ecouter', action: 'ecouter', q: 'Tout semble calme. Que fais-tu encore ?', faire: "tu écoutes s'il arrive une voiture", fait: "J'écoute : on entend parfois une voiture avant de la voir.", bravo: 'Chut, on écoute !' },
  { id: 'marcher', action: 'marcher', q: 'Les voitures sont bien arrêtées, ton adulte dit oui. Comment traverses-tu ?', faire: 'tu traverses en marchant, sans courir', fait: "Je traverse en marchant avec l'adulte, en continuant à observer des deux côtés.", bravo: 'On marche !' },
  {
    id: 'maisons', action: 'maisons', q: "Tu es sur l'autre trottoir. De quel côté marches-tu ?", faire: 'tu marches côté maisons', fait: 'Sur le trottoir, je marche côté maisons, loin des voitures.', bravo: 'Côté maisons !',
    options: [
      { id: 'maisons', html: '🏠 Maisons' },
      { id: 'bord', html: '🚗 Au bord', explication: 'Au bord du trottoir, tu es trop près des voitures. On marche côté maisons.', court: 'Trop près !' },
      { id: 'zigzag', html: '〰️ En zigzag', explication: "En zigzag, tu peux arriver au bord, près des voitures. On marche tout droit, côté maisons.", court: 'Tout droit !' },
    ],
  },
];
const ORDRE = MANCHES.slice(0, 7).map((m) => m.id);
const IDEE = "Pour traverser, je prends le passage piéton, avec un adulte. Choisis les gestes dans l'ordre !";
const COULEURS = ['bleu', 'vert', 'violet', 'encre'];

export function choixGestes(k,melanger){const bonne=MANCHES[k].id;if(MANCHES[k].options)return melanger(MANCHES[k].options);let autres=melanger([...new Set([...ORDRE,'courir'])].filter(g=>g!==bonne));if(bonne==='marcher')autres=['courir',...autres.filter(g=>g!=='courir')];return melanger([bonne,...autres.slice(0,3)]).map(g=>({id:g,html:GESTES[g]}));}
export default {
  id: 'traverse-renardeau',
  async creer(api) {
    const { THREE, scene, camera, renard, hud, etat } = api;
    api.cadrer({ debout: [[0, 10, 8.5], [0, 0, -2]], couche: [[0, 6.5, 10], [0, 0.4, -1]] });

    // ---------- la rue, dessinée en code
    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
    const plan = (l, p, c, x, y, z) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(l, p), mat(c));
      m.rotation.set(-Math.PI / 2, 0, 0);
      m.position.set(x, y, z);
      m.receiveShadow = true;
      scene.add(m);
      return m;
    };
    const bloc = (l, h, p, c, x, y, z) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(l, h, p), mat(c));
      m.position.set(x, y, z);
      m.castShadow = true;
      m.receiveShadow = true;
      scene.add(m);
      return m;
    };
    plan(90, 90, '#8fd16a', 0, 0, -10);
    plan(60, 3.8, '#5b6472', 0, 0.01, -0.7); // chaussée
    for (let x = -14; x <= 14; x += 1.6) if (Math.abs(x) > 1.7) plan(0.8, 0.1, '#ffffff', x, 0.02, -0.7);
    for (let i = 0; i < 5; i++) plan(2.2, 0.42, '#ffffff', 0, 0.025, 0.9 - i * 0.85); // passage piéton
    bloc(60, 0.12, 4.8, '#d8d0c2', 0, 0.06, 3.6); // trottoir de départ
    bloc(60, 0.14, 0.14, '#b3aa9b', 0, 0.07, 1.25);
    bloc(60, 0.12, 2.8, '#d8d0c2', 0, 0.06, -4.0); // trottoir d'arrivée
    bloc(60, 0.14, 0.14, '#b3aa9b', 0, 0.07, -2.65);
    const murs = ['#FFF8EC', '#F6D9B8', '#DCE7F5', '#E9DFF5', '#F7E6B5'];
    const toits = ['#C0392B', '#E8731A', '#2864B7', '#7754BC', '#1F5B45'];
    [-5.2, -2.6, 0, 2.6, 5.2].forEach((x, i) => {
      bloc(2.2, 2, 1.6, murs[i], x, 1, -6.5);
      const toit = new THREE.Mesh(new THREE.ConeGeometry(1.75, 1.0, 4), mat(toits[i]));
      toit.position.set(x, 2.5, -6.5);
      toit.rotation.set(0, Math.PI / 4, 0);
      toit.castShadow = true;
      scene.add(toit);
      bloc(0.5, 0.9, 0.05, '#8a5a33', x, 0.45, -5.68);
      bloc(0.42, 0.42, 0.05, '#9cc7ef', x - 0.65, 1.3, -5.68);
      bloc(0.42, 0.42, 0.05, '#9cc7ef', x + 0.65, 1.3, -5.68);
    });

    // Quartier apaisé : bornes de trottoir, jardinières, bandes d'attente et lampadaires.
    for(const z of [1.52,-2.9]){for(const x of [-2.1,2.1])bloc(.14,.55,.14,'#536B7B',x,.275,z);for(let i=-3;i<=3;i++)plan(.16,.15,'#E8B84D',i*.3,.14,z+.13);}
    for(const x of [-3.6,3.6]){bloc(.11,2.4,.11,'#4C5A65',x,1.2,-4.95);bloc(.36,.14,.42,'#F5D798',x,2.45,-4.95);bloc(.8,.3,.5,'#8C7756',x,.15,-3.9);const g=new THREE.Mesh(new THREE.SphereGeometry(.31,10,8),mat('#508E50'));g.position.set(x,.49,-3.9);scene.add(g);}
    const gestesFaits=Array.from({length:MANCHES.length},(_,i)=>bloc(.19,.035,.19,'#A9B6BA',-1.05+i*.3,.145,4.75));
    // ---------- les voitures (objet officiel), loin de l'écran ; elles arrivent et s'arrêtent avant le passage
    let voitureA = null, voitureB = null;
    try {
      await api.chargerObjets(['voiture'], 1.6);
      voitureA = api.copie('voiture');
      voitureA.position.set(-9, 0.01, 0.25); // voie proche : arrive de la gauche
      voitureA.rotation.set(0, Math.PI / 2, 0);
      voitureB = api.copie('voiture');
      voitureB.position.set(9, 0.01, -1.65); // voie lointaine : arrive de la droite
      voitureB.rotation.set(0, -Math.PI / 2, 0);
      scene.add(voitureA, voitureB);
    } catch (e) { voitureA = voitureB = null; }

    // ---------- Renardeau et l'adulte (Papi Mouton)
    const FACE = 0, ROUTE = Math.PI, GAUCHE = Math.PI + 0.8, DROITE = Math.PI - 0.8;
    renard.groupe.position.set(0, 0.12, 4.9);
    renard.groupe.rotation.set(0, ROUTE, 0);
    renard.groupe.scale.setScalar(0.95);

    const avant = new Set(scene.children);
    const adulte = await api.animal('mouton', { taille: 1.2, position: [1.6, 0.12, 3.9], tourne: 0, toucher: true });
    const corps = adulte?.groupe || (adulte ? (scene.children.find((c) => !avant.has(c)) || null) : null);

    /** Tourne un objet vers un angle, par le plus court chemin. */
    const tourner = (o, a, d = 0.45) => {
      let delta = a - o.rotation.y;
      delta = Math.atan2(Math.sin(delta), Math.cos(delta));
      return api.tween(o.rotation, { y: o.rotation.y + delta }, d, 'entreeSortie');
    };
    /** Ondes bleues autour de la tête de Renardeau (il écoute). */
    const ondes = () => {
      const p = renard.groupe.position;
      for (let k = 0; k < 2; k++) {
        api.apres(k * 0.4, () => {
          const r = new THREE.Mesh(new THREE.RingGeometry(0.25, 0.32, 32), new THREE.MeshBasicMaterial({ color: '#2864B7', transparent: true, side: THREE.DoubleSide }));
          r.position.set(p.x, 1.5, p.z);
          r.lookAt(camera.position);
          scene.add(r);
          api.tween(r.scale, { x: 3, y: 3, z: 3 }, 1, 'sortie');
          api.tween(r.material, { opacity: 0 }, 1, 'lineaire').then(() => scene.remove(r));
        });
      }
    };

    // ---------- ce qui se passe après chaque bon geste
    const ACTIONS = {
      async arret() {
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        api.etinceler(new THREE.Vector3(0, 0.4, 1.5));
      },
      async main() {
        adulte?.jouer('Coucou');
        if (corps) {
          tourner(corps, ROUTE, 0.6);
          await api.tween(corps.position, { x: 0.8, z: 2.1 }, 1.2, 'entreeSortie');
        }
        api.etinceler(new THREE.Vector3(0.4, 1.0, 2.2), '#E8731A');
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
      },
      async gauche() {
        await tourner(renard.groupe, GAUCHE, 0.5);
        if (voitureA) await api.tween(voitureA.position, { x: -2.4 }, 2, 'sortie');
        await api.attendre(0.6);
        await tourner(renard.groupe, FACE);
      },
      async droite() {
        await tourner(renard.groupe, DROITE, 0.6);
        if (voitureB) await api.tween(voitureB.position, { x: 2.4 }, 2, 'sortie');
        await api.attendre(0.6);
        await tourner(renard.groupe, FACE);
      },
      async gauche2() {
        await tourner(renard.groupe, GAUCHE, 0.6);
        await api.attendre(1.2);
        await tourner(renard.groupe, FACE);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
      },
      async ecouter() {
        api.jouer('Listening_Gesture', { boucle: false, puis: 'Idle_11' });
        ondes();
        await api.attendre(1.4);
        ondes();
      },
      async marcher() {
        const p = [tourner(renard.groupe, ROUTE)];
        if (corps) p.push(tourner(corps, ROUTE));
        await Promise.all(p);
        api.jouer('Walking');
        const q = [api.tween(renard.groupe.position, { z: -3.5 }, 3.6, 'lineaire')];
        if (corps) q.push(api.tween(corps.position, { z: -3.5 }, 3.6, 'lineaire'));
        await Promise.all(q);
        api.jouer('Idle_11');
        await tourner(renard.groupe, FACE);
      },
      async maisons() {
        await tourner(renard.groupe, ROUTE, 0.3);
        api.jouer('Walking');
        const q = [api.tween(renard.groupe.position, { x: -0.2, z: -4.75 }, 1.2, 'lineaire')];
        if (corps) q.push(api.tween(corps.position, { x: 0.75, z: -3.7 }, 1.2, 'lineaire'));
        await Promise.all(q);
        api.jouer('Idle_11');
        const r = [tourner(renard.groupe, FACE)];
        if (corps) r.push(tourner(corps, FACE));
        await Promise.all(r);
        api.jouer('Victory_Cheer', { boucle: false, puis: 'Idle_11' });
        adulte?.reagir(true);
        api.etinceler(new THREE.Vector3(-0.2, 1.6, -4.5));
      },
    };

    // ---------- déroulé
    let m = -1, juste = 0, erreurs = 0, ouvert = false, fini = false, bon = -1, choix = [];
    const exposer = () => {
      window['__traverse-renardeau'] = { ouvert, fini, manche: m, bon, nb: choix.length, erreurs, juste, choix, gestes:gestesFaits.filter(p=>p.material.color.getHexString()==='2e8b57').length, pos:renard.groupe.position.z, voitures:[voitureA?.position.x,voitureB?.position.x] };
    };

    /** Le bon geste et trois autres gestes, sans doublon ; « Courir » est toujours là pour traverser. */
    const choixPour=k=>choixGestes(k,api.melanger);
    /** Explication d'un geste choisi trop tôt, déjà fait, ou dangereux. */
    const expliquer = (g, k) => {
      const M = MANCHES[k];
      if (g === 'courir') return { texte: `Dans la rue, on ne court jamais : on marche. Maintenant, ${M.faire}.`, court: 'On marche !' };
      if (ORDRE.indexOf(g) < k) return { texte: `Ça, tu l'as déjà fait. Maintenant, ${M.faire}.`, court: 'Déjà fait !' };
      return { texte: `Pas encore ! D'abord, ${M.faire}.`, court: 'Pas encore !' };
    };

    const finir = () => {
      fini = true;
      ouvert = false;
      exposer();
      hud.question(null);
      hud.consigne('');
      api.boutons([]);
      api.jouer(juste >= 5 ? 'Victory_Cheer' : 'Motivational_Cheer', { boucle: false, puis: 'Idle_11' });
      api.terminer(juste >= 7 ? 3 : juste >= 5 ? 2 : 1,
        "Bravo ! Avec un adulte, je m'arrête, je regarde à gauche, à droite, à gauche, puis je traverse en marchant.");
    };

    const nouvelle = () => {
      m++;
      if (m >= MANCHES.length) return finir();
      erreurs = 0;
      const M = MANCHES[m];
      choix = M.options ? api.melanger(M.options) : choixPour(m);
      bon = choix.findIndex((c) => c.id === M.id);
      api.boutons(choix.map((c, i) => ({ html: c.html, classe: `${COULEURS[i]} texte`, action: () => choisir(i),touche:String(i+1) })));
      hud.consigne(`Geste ${m + 1} / ${MANCHES.length} — choisis le bon geste`);
      hud.question(M.q);
      api.dire(M.q);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.apres(0.4, () => { if (!fini) { ouvert = true; exposer(); } });
    };

    const choisir = async (i) => {
      if (!ouvert || fini) return;
      ouvert = false;
      exposer();
      const M = MANCHES[m], c = choix[i];
      if (i === bon) {
        gestesFaits[m].material.color.set("#2E8B57");
        if (erreurs === 0) hud.score(++juste);
        hud.temps((m + 1) / MANCHES.length);
        hud.bandeau(M.bravo, '#2E8B57', 1100);
        hud.question(M.fait);
        api.dire(erreurs === 0 ? `Bravo ! ${M.fait}` : `Oui ! ${M.fait}`);
        await Promise.all([ACTIONS[M.action](), api.attendre(3.4)]);exposer();
        api.apres(0.8, nouvelle);
      } else {
        erreurs++;
        const ex = M.options ? { texte: c.explication, court: c.court } : expliquer(c.id, m);
        hud.bandeau(ex.court, '#C0392B', 1500);
        hud.question(ex.texte);
        api.dire(ex.texte);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        adulte?.reagir(false);
        api.apres(3.6, () => {
          if (fini || etat.fini) return;
          hud.question(M.q);
          ouvert = true;
          exposer();
        });
      }
    };

    // Toucher Renardeau fait réentendre la question
    api.touchable(renard.groupe, () => { if (ouvert && m >= 0 && m < MANCHES.length) { api.dire(MANCHES[m].q); api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' }); } });

    api.boutons([]);
    hud.score(0);
    hud.temps(0);
    hud.consigne('Traverse avec Riko');
    hud.question(IDEE);
    api.dire(`Traverse avec Riko ! ${IDEE} Papi Mouton est l'adulte qui t'accompagne.`);
    exposer();

    // Renardeau arrive au bord du trottoir, puis se tourne vers l'enfant
    api.jouer('Walking');
    api.tween(renard.groupe.position, { z: 2.0 }, 3, 'lineaire').then(async () => {
      api.jouer('Idle_11');
      await tourner(renard.groupe, FACE);
      api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    });
    api.apres(6.5, nouvelle);

    return () => {};
  },
};
