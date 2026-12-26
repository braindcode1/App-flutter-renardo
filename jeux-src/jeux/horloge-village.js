// jeux/horloge-village.js
// Jeu — L'horloge du village : lire l'heure sur une horloge à aiguilles (leçon 146 « Lire l'heure », maths).
// Renardeau dit une heure. L'enfant règle l'horloge de la tour avec quatre gros boutons :
// la petite aiguille (bleue) montre l'heure, la grande (orange) les minutes, de quart d'heure en quart d'heure.
// Comme sur une vraie horloge, les deux aiguilles sont liées : la petite avance aussi entre deux heures.
// Manches : heures justes, puis demi-heures, un quart d'heure, et deux durées (« le goûter dure 30 minutes »).
// Pas de chrono, pas de vies. Une erreur est expliquée, puis l'horloge montre la bonne heure.
// Tout le décor (tour, cadran, aiguilles, maisons) est dessiné en code ; la poule est un animal officiel.
const N = 8;
const IDEE = "Sur une horloge, la petite aiguille montre l'heure et la grande aiguille montre les minutes.";
const NUM_GRANDE = { 0: '12', 15: '3', 30: '6', 45: '9' };
const TITRES = { pile: 'Heures justes', demie: 'Demi-heures', quart: "Quarts d'heure", duree: 'Durées' };
const DUREES = [
  { duree: 30, texte: '30 minutes', quoi: ['Le goûter', 'La récré', 'Le bain'] },
  { duree: 60, texte: '1 heure', quoi: ['La promenade', 'Le match', 'La sieste'] },
];

// t = minutes depuis 12 h (une horloge fait le tour en 12 heures = 720 minutes)
const mod = (t) => ((Math.round(t) % 720) + 720) % 720;
const heureDe = (t) => { const h = Math.floor(mod(t) / 60); return h === 0 ? 12 : h; };
const minDe = (t) => mod(t) % 60;
const court = (t) => (minDe(t) ? `${heureDe(t)} h ${minDe(t)}` : `${heureDe(t)} h`);
const heures = (h) => `${h} heure${h > 1 ? 's' : ''}`;
const long = (t) => {
  const h = heureDe(t), m = minDe(t);
  if (m === 0) return heures(h);
  if (m === 30) return `${heures(h)} et demie`;
  if (m === 15) return `${heures(h)} et quart`;
  return `${heures(h)} ${m}`;
};
const petiteCourt = (t) => (minDe(t) ? `petite entre le ${heureDe(t)} et le ${heureDe(t) % 12 + 1}` : `petite sur le ${heureDe(t)}`);
const petiteLong = (t) => (minDe(t) ? `la petite aiguille est entre le ${heureDe(t)} et le ${heureDe(t) % 12 + 1}` : `la petite aiguille est sur le ${heureDe(t)}`);
const grandeCourt = (t) => `grande sur le ${NUM_GRANDE[minDe(t)]}`;
const grandeLong = (t) => `la grande aiguille sur le ${NUM_GRANDE[minDe(t)]}`;

export default {
  id: 'horloge-village',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 3.2, 11], [0, 3.2, 0]], couche: [[0, 3.5, 12], [0, 3.3, 0]] });

    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
    const boite = (l, h, p, c) => { const m = new THREE.Mesh(new THREE.BoxGeometry(l, h, p), mat(c)); m.castShadow = true; m.receiveShadow = true; return m; };

    // ---------- la place du village
    const place = new THREE.Mesh(new THREE.CircleGeometry(3.6, 48), mat('#E6CFA0'));
    place.rotation.x = -Math.PI / 2;
    place.position.set(0, 0.012, 1.4);
    place.receiveShadow = true;
    scene.add(place);
    const paves=new THREE.InstancedMesh(new THREE.BoxGeometry(.25,.025,.22),mat('#bda586'),45);const pm=new THREE.Matrix4();for(let i=0;i<45;i++)paves.setMatrixAt(i,pm.makeTranslation((i%5-2)*.28,.02,1.95+Math.floor(i/5)*.24));scene.add(paves);

    const maison = (x, z, mur, toit, ry) => {
      const g = new THREE.Group();
      const corps = boite(2.4, 1.8, 2, mur);
      corps.position.set(0, 0.9, 0);
      const t = new THREE.Mesh(new THREE.ConeGeometry(1.9, 1.2, 4), mat(toit));
      t.rotation.y = Math.PI / 4;
      t.position.set(0, 2.4, 0);
      t.castShadow = true;
      const porte = boite(0.5, 0.9, 0.06, '#8A5A33');
      porte.position.set(-0.5, 0.45, 1.01);
      const fenetre = boite(0.5, 0.45, 0.06, '#2864B7');
      fenetre.position.set(0.5, 1.1, 1.01);
      g.add(corps, t, porte, fenetre);
      g.position.set(x, 0, z);
      g.rotation.y = ry;
      scene.add(g);
    };
    maison(-4.3, -3, '#FFF8EC', '#C0392B', 0.35);
    maison(4.4, -3.5, '#F6E2C0', '#2864B7', -0.35);
    maison(-2.8, -9, '#F6E2C0', '#7754BC', 0.2);
    maison(3.2, -10, '#FFF8EC', '#2E8B57', -0.2);

    // ---------- la tour de l'horloge
    const CY = 3.2, R = 1.55;
    const tour = boite(3.8, 5.4, 1.4, '#E9D3AE');
    tour.position.set(0, 2.7, 0);
    const toit = new THREE.Mesh(new THREE.ConeGeometry(2.95, 1.6, 4), mat('#C0392B'));
    toit.rotation.y = Math.PI / 4;
    toit.position.set(0, 6.2, 0);
    toit.castShadow = true;
    const porte = boite(1.0, 1.5, 0.1, '#8A5A33');
    porte.position.set(0, 0.75, 0.72);
    scene.add(tour, toit, porte);

    const fond = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 0.08, 48), mat('#1F5B45'));
    fond.rotation.x = Math.PI / 2;
    fond.position.set(0, CY, 0.72);
    scene.add(fond);

    // cadran dessiné dans un canvas : traits des minutes et nombres 1 à 12
    const c = document.createElement('canvas');
    c.width = c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#FFF8EC';
    g.beginPath(); g.arc(256, 256, 256, 0, Math.PI * 2); g.fill();
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2, gros = i % 5 === 0;
      const r1 = 246, r2 = gros ? 216 : 232;
      g.strokeStyle = '#23324A';
      g.lineWidth = gros ? 7 : 3;
      g.beginPath();
      g.moveTo(256 + Math.sin(a) * r1, 256 - Math.cos(a) * r1);
      g.lineTo(256 + Math.sin(a) * r2, 256 - Math.cos(a) * r2);
      g.stroke();
    }
    g.font = 'bold 76px sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#23324A';
    for (let n = 1; n <= 12; n++) {
      const a = (n / 12) * Math.PI * 2;
      g.fillText(String(n), 256 + Math.sin(a) * 168, 262 - Math.cos(a) * 168);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const cadran = new THREE.Mesh(new THREE.CircleGeometry(R, 64), new THREE.MeshBasicMaterial({ map: tex }));
    cadran.position.set(0, CY, 0.77);
    const bord = new THREE.Mesh(new THREE.TorusGeometry(R + 0.05, 0.09, 12, 64), mat('#F2B33D'));
    bord.position.set(0, CY, 0.78);
    scene.add(cadran, bord);

    /** Une aiguille : une barre et une pointe, qui tourne autour du centre du cadran. */
    const aiguille = (longueur, largeur, couleur, z) => {
      const grp = new THREE.Group();
      const geo = new THREE.BoxGeometry(largeur, longueur, 0.03);
      geo.translate(0, longueur / 2 - 0.15, 0);
      const barre = new THREE.Mesh(geo, mat(couleur));
      const pointe = new THREE.Mesh(new THREE.ConeGeometry(largeur * 1.2, 0.28, 4), mat(couleur));
      pointe.position.set(0, longueur - 0.15 + 0.12, 0);
      pointe.scale.set(1, 1, 0.2);
      grp.add(barre, pointe);
      grp.position.set(0, CY, z);
      scene.add(grp);
      return grp;
    };
    const petiteA = aiguille(0.85, 0.17, '#2864B7', 0.81);
    const grandeA = aiguille(1.25, 0.1, '#E8731A', 0.85);
    const axe = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.06, 24), mat('#23324A'));
    axe.rotation.x = Math.PI / 2;
    axe.position.set(0, CY, 0.89);
    scene.add(axe);

    // ---------- Renardeau et une poule du village
    renard.groupe.position.set(0, 0, 2.4);
    renard.groupe.scale.setScalar(0.8);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    const poule = await api.animal('poule', { taille: 0.6, position: [1.7, 0, 2.6], tourne: -0.4, toucher: true });

    // ---------- les manches (toutes les réponses sont calculées)
    const hs = api.melanger([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    const tirer = (m) => (hs.pop() % 12) * 60 + m;
    const manches = [
      { type: 'pile', cible: tirer(0) },
      { type: 'pile', cible: tirer(0) },
      { type: 'pile', cible: tirer(0) },
      { type: 'demie', cible: tirer(30) },
      { type: 'demie', cible: tirer(30) },
      { type: 'quart', cible: tirer(api.hasard(2) ? 15 : 45) },
      ...DUREES.map((d) => {
        const debut = (2 + api.hasard(8)) * 60;
        return { type: 'duree', debut, duree: d.duree, txt: d.texte, quoi: d.quoi[api.hasard(d.quoi.length)], cible: debut + d.duree };
      }),
    ];

    const question = (q) => {
      if (q.type === 'duree') return `${q.quoi} commence à ${court(q.debut)} et dure ${q.txt}. Règle l'heure de la fin !`;
      if (q.type === 'pile' || minDe(q.cible) === 45) return `Il est ${court(q.cible) === `${heureDe(q.cible)} h` ? long(q.cible) : court(q.cible)}. Règle l'horloge !`;
      return `Il est ${long(q.cible)} : ${court(q.cible)}. Règle l'horloge !`;
    };
    const parole = (q) => (q.type === 'duree'
      ? `${q.quoi} commence à ${long(q.debut)} et dure ${q.txt}. Règle l'heure de la fin !`
      : `Il est ${long(q.cible)}. Règle l'horloge !`);

    let manche = -1, juste = 0, ouvert = false, fini = false,reprise=false,reprises=0;
    let t = 0, aff = 0; // t : l'heure réglée ; aff : l'heure affichée (les aiguilles la rejoignent en douceur)
    const proche = (x) => x + 720 * Math.round((aff - x) / 720);

    const exposer = () => {
      window.__horloge = { ouvert, fini, manche, cible: ouvert ? manches[manche].cible : -1, t: mod(t),reprise,reprises,paves:paves.count };
    };

    const tourner = (pas) => { if (!ouvert) return; t += pas; exposer(); };

    const finir = () => {
      fini = true;
      ouvert = false;
      hud.question(null);
      hud.consigne('');
      api.boutons([]);
      exposer();
      api.jouer(juste >= N / 2 ? 'Victory_Cheer' : 'Motivational_Cheer');
      poule?.jouer('Danse');
      const s = juste > 1 ? 's' : '';
      api.terminer(juste >= 7 ? 3 : juste >= 4 ? 2 : 1,
        `${juste} horloge${s} bien réglée${s} sur ${N}. La petite aiguille montre l'heure, la grande les minutes !`);
    };

    const nouvelle = () => {
      manche++;reprise=false;
      if (manche >= N) return finir();
      const q = manches[manche];
      let dep = q.debut;
      if (q.type !== 'duree') {
        let dh;
        do { dh = 1 + api.hasard(12); } while (dh % 12 === Math.floor(q.cible / 60));
        dep = (dh % 12) * 60;
      }
      t = proche(dep);
      hud.consigne(`Manche ${manche + 1} / ${N} · ${TITRES[q.type]}`);
      hud.question(question(q));
      api.dire(parole(q));
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      exposer();
      api.apres(0.8, () => { if (!fini) { ouvert = true; exposer(); } });
    };

    const valider = () => {
      if (!ouvert) return;
      ouvert = false;
      exposer();
      const q = manches[manche];
      hud.temps((manche + 1) / N);
      if (mod(t) === q.cible) {
        if(!reprise)hud.score(++juste);else reprises++;
        api.etinceler(new THREE.Vector3(0, CY + 1.3, 1.2));
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        poule?.reagir(true);
        let ecrit, dit;
        if (q.type === 'duree' && q.duree === 60) {
          ecrit = `Oui ! ${court(q.debut)} + 1 heure = ${court(q.cible)}. 1 heure = 60 minutes.`;
          dit = `Bravo ! 1 heure, c'est 60 minutes : la grande aiguille fait un tour complet. Il est ${long(q.cible)}.`;
        } else if (q.type === 'duree') {
          ecrit = `Oui ! ${court(q.debut)} + 30 minutes = ${court(q.cible)}.`;
          dit = `Bravo ! 30 minutes, c'est un demi-tour de la grande aiguille. Il est ${long(q.cible)}.`;
        } else {
          ecrit = `Oui ! ${court(q.cible)} : ${petiteCourt(q.cible)}, ${grandeCourt(q.cible)}.`;
          dit = `Bravo ! À ${long(q.cible)}, ${petiteLong(q.cible)} et ${grandeLong(q.cible)}.`;
        }
        hud.question(ecrit);
        api.dire(dit);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        api.apres(4.5, nouvelle);
      } else {
        const mis = court(t);
        hud.bandeau(`C'était ${court(q.cible)}`, '#C0392B', 2200);
        poule?.reagir(false);
        const calcul = q.type === 'duree' ? `${court(q.debut)} + ${q.txt} = ${court(q.cible)}. ` : '';
        hud.question(`Tu as mis ${mis}. ${calcul}Pour ${court(q.cible)} : ${petiteCourt(q.cible)}, ${grandeCourt(q.cible)}.`);
        api.dire(`Pas tout à fait : ton horloge montre ${long(t)}. ${q.type === 'duree' ? `${long(q.debut)} plus ${q.txt}, ça fait ${long(q.cible)}. ` : ''}Pour ${long(q.cible)}, ${petiteLong(q.cible)} et ${grandeLong(q.cible)}. Regarde !`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        // l'horloge se règle toute seule sur la bonne heure
        if(!reprise){reprise=true;api.apres(5,()=>{hud.question('Réessaie : '+question(q));api.dire(parole(q));ouvert=true;exposer();});}else{api.apres(1.4,()=>{t=proche(q.cible);});api.apres(7,nouvelle);}
      }
    };

    api.boutons([
      { html:'<span style="font-size:16px">◀ Petite</span>', classe: 'bleu texte', action: () => tourner(-60), touche: 'ArrowLeft' },
      { html:'<span style="font-size:16px">Petite ▶</span>', classe: 'bleu texte', action: () => tourner(60), touche: 'ArrowRight' },
      { html:'<span style="font-size:16px">Grande ▶</span>', classe: 'texte', action: () => tourner(15), touche: 'ArrowUp' },
      { html:'<span style="font-size:16px">✔ Valider</span>', classe: 'vert texte', action: valider, touche: 'Enter' },
    ]);

    api.touchable(renard.groupe, () => {
      if (ouvert) { api.dire(parole(manches[manche])); api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' }); }
    });

    hud.consigne('Boutons bleus : petite aiguille. Orange : grande.');
    hud.question(IDEE);
    hud.temps(0);
    hud.score(0);
    api.dire(`L'horloge du village ! ${IDEE} Les boutons bleus tournent la petite aiguille, le bouton orange tourne la grande.`);
    exposer();
    api.apres(7, nouvelle);

    return (dt) => {
      aff += (t - aff) * Math.min(1, dt * 9);
      // la petite aiguille fait un tour en 12 heures : elle avance aussi entre deux heures
      petiteA.rotation.z = -(aff / 720) * Math.PI * 2;
      grandeA.rotation.z = -(aff / 60) * Math.PI * 2;
    };
  },
};
