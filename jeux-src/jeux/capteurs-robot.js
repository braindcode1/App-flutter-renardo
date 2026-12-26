// jeux/capteurs-robot.js
// Jeu — Les capteurs du robot (technologie, après la leçon « Concevoir un objet : du croquis au prototype »).
// Le robot (objet animé officiel « robot ») rencontre une situation : un mur, la nuit, une ligne au sol, un canapé…
// L'enfant choisit le bon capteur avec trois gros boutons : lumière, contact ou distance. Ensuite, le robot montre
// le capteur qui convient : un faisceau bleu pour la distance, des phares jaunes pour la lumière, un éclair rouge
// sur le pare-chocs pour le contact. Une erreur est toujours expliquée. Pas de chrono, pas de vies.
// Le décor (piste, mur, table, canapé, ballon, carton…) est dessiné en code avec des formes simples.
import { atelierTechnique } from '../decor-technique-studio.js';
import { materiauGrain } from '../decor-sciences-studio.js';
const CAPTEURS = {
  lumiere: { nom: 'lumière' },
  contact: { nom: 'contact' },
  distance: { nom: 'distance' },
};
const ORDRE = ['lumiere', 'contact', 'distance'];

// id : le décor et la démonstration ; r : le bon capteur.
const SITUATIONS = [
  { id: 'mur', r: 'distance', q: 'Le robot roule vers un mur. Il doit freiner AVANT de le toucher.', pourquoi: 'Le capteur de distance voit le mur de loin, sans le toucher.' },
  { id: 'carton', r: 'distance', q: 'Un carton est sur le chemin. Le robot doit savoir à quelle distance il est.', pourquoi: 'Le capteur de distance mesure la place qui reste devant le robot.' },
  { id: 'ballon', r: 'distance', q: 'Le robot suit un ballon qui roule, sans jamais le cogner.', pourquoi: 'Le capteur de distance garde toujours un petit espace avec le ballon.' },
  { id: 'nuit', r: 'lumiere', q: 'La nuit tombe. Le robot doit allumer ses phares tout seul.', pourquoi: "Le capteur de lumière sent qu'il fait sombre : le programme allume les phares." },
  { id: 'ligne', r: 'lumiere', q: 'Le robot doit suivre une ligne noire tracée au sol.', pourquoi: 'Le capteur de lumière regarde le sol : la ligne noire renvoie moins de lumière que le sol clair.' },
  { id: 'soleil', r: 'lumiere', q: 'Le robot cherche la tache de soleil pour recharger sa batterie.', pourquoi: "Le capteur de lumière trouve l'endroit le plus éclairé." },
  { id: 'table', r: 'contact', q: 'Le robot a cogné le pied de la table. Il doit le sentir pour reculer.', pourquoi: 'Le capteur de contact, dans le pare-chocs, sent le choc : le robot recule.' },
  { id: 'bouton', r: 'contact', q: 'Le robot démarre quand on appuie sur son gros bouton rouge.', pourquoi: "Ce bouton est un capteur de contact : il sent qu'on appuie dessus." },
  { id: 'canape', r: 'contact', q: 'Le robot aspirateur touche le canapé avec son pare-chocs. Il doit faire demi-tour.', pourquoi: 'Le capteur de contact sent que le pare-chocs est enfoncé : le robot repart.' },
];
const MANCHES = 9;
const IDEE = 'Un robot sent le monde avec ses capteurs. Chacun mesure une seule chose : la lumière, un contact ou une distance.';

// mise en place (mètres)
const Z = 0.5;          // ligne où roule le robot
const XDEP = -1.1;      // départ du robot
const AVANT = 0.42;     // avant du robot, depuis son centre
const HAUT = 1.1;       // hauteur du robot

export default {
  id: 'capteurs-robot',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    atelierTechnique(api,'LABORATOIRE DES CAPTEURS','capteurs');
    api.cadrer({ debout: [[0, 3.2, 6.6], [0, 1.4, -0.6]], couche: [[0, 2.6, 6.4], [0, 1.2, -0.6]] });

    // ---------- lumières du moteur (pour la nuit)
    const lumieres = [];
    scene.traverse((o) => { if (o.isLight) lumieres.push([o, o.intensity]); });
    const fond = scene.background.clone();
    const NUIT = new THREE.Color('#23324A');
    const nuit = (oui) => {
      for (const [l, i] of lumieres) l.intensity = oui ? i * 0.3 : i;
      scene.background.copy(oui ? NUIT : fond);
    };

    // ---------- outils de dessin
    const lambert = (c) => new THREE.MeshLambertMaterial({ color: c });
    const translucide = (c, o = 0.4) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, side: THREE.DoubleSide, depthWrite: false });
    const boite = (l, h, p, c, x, y, z) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(l, h, p), lambert(c));
      m.position.set(x, y, z);
      m.castShadow = m.receiveShadow = true;
      return m;
    };
    const plan = (l, p, mat, y, x = 0, z = 0) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(l, p), mat);
      m.rotation.x = -Math.PI / 2;
      m.position.set(x, y, z);
      m.receiveShadow = true;
      return m;
    };

    // ---------- piste et estrade de Renardeau
    scene.add(plan(3.9,2.5,lambert('#23324A'),.008,.1,Z),plan(3.75,2.35,materiauGrain(THREE,'#eee8d8','#b9b19e','grain',3,2),.012,.1,Z));
    for(let i=0;i<7;i++){const rep=plan(.035,.13,new THREE.MeshBasicMaterial({color:'#577078'}),.017,-1.45+i*.5,Z+1.02);scene.add(rep);}
    scene.add(boite(2.2, 0.6, 1.3, '#1F5B45', 0, 0.3, -2.6));
    renard.groupe.position.set(0, 0.6, -2.6);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });

    // ---------- le robot (objet animé officiel) ; on retrouve ce qu'il a ajouté à la scène pour le faire rouler
    const avant = new Set(scene.children);
    const robot = await api.objet('robot', { taille: HAUT, position: [XDEP, 0, Z], tourne: Math.PI / 2 });
    const pieces = scene.children.filter((o) => !avant.has(o)).map((o) => ({ o, x0: o.position.x }));
    const rob = { x: XDEP };
    const rouler = (x, d) => api.tween(rob, { x }, d, 'entreeSortie');

    // ---------- effets des capteurs (suivent le robot)
    const geoCone = new THREE.ConeGeometry(0.32, 1, 24, 1, true);
    geoCone.rotateZ(Math.PI / 2);
    geoCone.translate(0.5, 0, 0); // pointe sur le robot, ouverture vers l'avant (+x)
    const effets = new THREE.Group();
    effets.position.set(XDEP, 0, Z);
    scene.add(effets);
    const fx = {
      faisceau: new THREE.Mesh(geoCone, translucide('#2864B7', 0.4)),
      phares: new THREE.Mesh(geoCone, translucide('#F2B33D', 0.45)),
      choc: new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.45, 0.8), new THREE.MeshBasicMaterial({ color: '#C0392B' })),
      oeil: new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), new THREE.MeshBasicMaterial({ color: '#F2B33D' })),
      sol: new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), new THREE.MeshBasicMaterial({ color: '#F2B33D' })),
      bouton: new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.12, 24), lambert('#C0392B')),
    };
    fx.faisceau.position.set(AVANT, 0.55, 0);
    fx.phares.position.set(AVANT, 0.45, 0);
    fx.phares.scale.set(1.4, 1, 1);
    fx.choc.position.set(AVANT + 0.03, 0.3, 0);
    fx.oeil.position.set(0, HAUT + 0.12, 0);
    fx.sol.position.set(AVANT, 0.1, 0);
    fx.bouton.position.set(0, HAUT + 0.06, 0);
    for (const k in fx) effets.add(fx[k]);
    let proche = null; // bord de l'obstacle mesuré par le faisceau de distance
    const cacherEffets = () => { for (const k in fx) fx[k].visible = false; proche = null; };

    // ---------- décors des situations
    let groupe = null;
    let piece = {};
    const DECORS = {
      mur(g) {
        g.add(boite(0.3, 1.3, 1.6, '#C0392B', 1.35, 0.65, Z));
        for (const y of [0.33, 0.66, 0.99]) g.add(boite(0.32, 0.03, 1.62, '#FFF8EC', 1.35, y, Z));
      },
      carton(g) {
        const carton=boite(.7,.7,.7,'#c9a36f',1.35,.35,Z);carton.material=materiauGrain(THREE,'#ceac7e','#8f7455');g.add(carton);
        g.add(boite(0.72, 0.72, 0.12, '#E8731A', 1.35, 0.35, Z));
      },
      ballon(g) {
        const b = new THREE.Group();
        const m = new THREE.Mesh(new THREE.SphereGeometry(0.28, 28, 20), lambert('#2864B7'));
        m.castShadow = true;
        const anneau = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.035, 8, 32), lambert('#FFF8EC'));
        b.add(m, anneau);
        b.position.set(0.75, 0.28, Z);
        g.add(b);
        piece.ballon = b;
      },
      nuit(g) {
        nuit(true);
        const lune = new THREE.Mesh(new THREE.SphereGeometry(0.35, 24, 16), new THREE.MeshBasicMaterial({ color: '#FFF8EC' }));
        lune.position.set(1.4, 2.6, -3.5);
        g.add(lune);
        for (const [x, y, z] of [[-1.6, 2.7, -4], [-0.9, 3.1, -4.5], [0.7, 3.0, -4.5], [-1.9, 2.2, -3.6]]) {
          const e = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: '#F2B33D' }));
          e.position.set(x, y, z);
          g.add(e);
        }
      },
      ligne(g) {
        const mat = new THREE.MeshBasicMaterial({ color: '#23324A' });
        for (let i = 0; i < 18; i++) g.add(plan(0.23, 0.13, mat, 0.02, -1.5 + i * 0.2, Z + 0.08 * Math.sin(i * 0.7)));
      },
      soleil(g) {
        g.add(plan(1.1, 1.1, translucide('#F2B33D', 0.7), 0.02, 1.15, Z));
        g.children[g.children.length - 1].geometry = new THREE.CircleGeometry(0.55, 32);
        const rayon = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 3.2, 24, 1, true), translucide('#F2B33D', 0.18));
        rayon.position.set(1.15, 1.6, Z);
        g.add(rayon);
      },
      table(g) {
        g.add(boite(1.0, 0.08, 1.0, '#E8731A', 1.4, 0.86, Z));
        for (const dx of [-0.42, 0.42]) for (const dz of [-0.42, 0.42]) {
          const pied = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.82, 12), lambert('#23324A'));
          pied.position.set(1.4 + dx, 0.41, Z + dz);
          pied.castShadow = true;
          g.add(pied);
        }
      },
      bouton() { fx.bouton.visible = true; },
      canape(g) {
        g.add(boite(0.6, 0.45, 1.5, '#7754BC', 1.35, 0.225, Z));
        g.add(boite(0.2, 0.9, 1.5, '#7754BC', 1.62, 0.45, Z));
        for (const dz of [-0.75, 0.75]) g.add(boite(0.6, 0.62, 0.15, '#23324A', 1.35, 0.31, Z + dz));
      },
    };

    // ---------- ce que montre le robot avec le bon capteur
    const mesurer = async (stop, bord) => {
      fx.faisceau.visible = true;
      proche = bord;
      await rouler(stop, 1.4);
    };
    const cogner = async (x) => {
      await rouler(x, 1.0);
      fx.choc.visible = true;
      api.etinceler(new THREE.Vector3(rob.x + AVANT, 0.4, Z + 0.3), '#C0392B');
      await api.attendre(0.4);
      await rouler(-0.6, 0.9);
      fx.choc.visible = false;
    };
    const DEMOS = {
      mur: () => mesurer(0.35, () => 1.2),
      carton: () => mesurer(0.2, () => 1.0),
      ballon: async () => {
        fx.faisceau.visible = true;
        proche = () => piece.ballon.position.x - 0.28;
        api.tween(piece.ballon.position, { x: 1.5 }, 1.6, 'entreeSortie');
        await rouler(0.4, 1.6);
      },
      nuit: async () => {
        fx.phares.visible = true;
        fx.oeil.visible = true;
        await rouler(0, 1.4);
      },
      ligne: async () => {
        fx.sol.visible = true;
        await rouler(0.9, 2.0);
      },
      soleil: async () => {
        fx.oeil.visible = true;
        await rouler(1.1, 1.8);
      },
      table: () => cogner(0.45),
      canape: () => cogner(0.55),
      bouton: async () => {
        await api.tween(fx.bouton.position, { y: HAUT }, 0.15);
        api.etinceler(new THREE.Vector3(rob.x, HAUT + 0.2, Z + 0.2), '#C0392B');
        await api.tween(fx.bouton.position, { y: HAUT + 0.06 }, 0.3, 'rebond');
        await rouler(0.3, 1.4);
      },
    };

    const preparer = (s) => {
      cacherEffets();
      nuit(false);
      if (groupe) scene.remove(groupe);
      piece = {};
      rob.x = XDEP;
      groupe = new THREE.Group();
      scene.add(groupe);
      DECORS[s.id](groupe);
    };

    // ---------- déroulé
    const tirage = api.melanger(SITUATIONS).slice(0, MANCHES);
    let manche = -1, juste = 0, ouvert = false, courante = null, temps = 0;

    let controles=[];
    const exposer = () => {
      controles.forEach(b=>b.disabled=!ouvert);
      window['__capteurs-robot'] = { ouvert, manche, juste, bon: courante ? ORDRE.indexOf(courante.r) : -1 };
    };

    const finir = () => {
      ouvert = false;
      cacherEffets();
      nuit(false);
      hud.question(null);
      hud.consigne('');
      api.jouer(juste >= 5 ? 'Victory_Cheer' : 'Motivational_Cheer');
      robot?.jouer('Danse');
      const s = juste > 1 ? 's' : '';
      api.terminer(juste >= 8 ? 3 : juste >= 5 ? 2 : 1, `${juste} bonne${s} réponse${s} sur ${MANCHES}. Lumière, contact, distance : chaque capteur mesure une chose !`);
      exposer();
    };

    const nouvelle = () => {
      manche++;
      if (manche >= MANCHES) return finir();
      courante = tirage[manche];
      preparer(courante);
      hud.consigne(`Situation ${manche + 1} / ${MANCHES} — choisis le bon capteur`);
      hud.question(courante.q);
      api.dire(courante.q);
      api.jouer('Talk_with_Hands_Open');
      exposer();
      api.apres(0.6, () => { ouvert = true; exposer(); });
    };

    const choisir = async (k) => {
      if (!ouvert || !courante) return;
      ouvert = false;
      exposer();
      const s = courante;
      const nom = CAPTEURS[s.r].nom;
      const bien = k === s.r;
      hud.temps((manche + 1) / MANCHES);
      robot?.reagir(bien);
      if (bien) {
        hud.score(++juste);
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        hud.question(s.pourquoi);
        api.dire(`Bravo ! ${s.pourquoi}`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Talk_with_Right_Hand_Open' });
      } else {
        hud.bandeau(`C'était le capteur de ${nom}`, '#C0392B', 2200);
        hud.question(`Il fallait le capteur de ${nom}. ${s.pourquoi}`);
        api.dire(`Pas tout à fait. Il fallait le capteur de ${nom}. ${s.pourquoi}`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Talk_with_Left_Hand_Raised' });
      }
      // La nouvelle scène n'écrase jamais un effet de démo encore actif.
      const debut=api.etat.temps;
      hud.consigne(`Capteur de ${nom} — regarde le robot`);
      await api.attendre(.6);await DEMOS[s.id]();
      if(bien)api.etinceler(new THREE.Vector3(rob.x,HAUT+.3,Z+.2));
      api.apres(Math.max(1.5,(bien?6:7.5)-(api.etat.temps-debut)),nouvelle);
    };

    controles=api.boutons([
      { html: '💡 Lumière', classe: 'texte', action: () => choisir('lumiere'), touche: '1' },
      { html: '✋ Contact', classe: 'rouge texte', action: () => choisir('contact'), touche: '2' },
      { html: '📏 Distance', classe: 'bleu texte', action: () => choisir('distance'), touche: '3' },
    ]);
    controles.forEach(b=>b.disabled=true);
    api.touchable(renard.groupe, () => { if (ouvert && courante) { api.dire(courante.q); api.jouer('Talk_with_Hands_Open'); } });

    // présentation : le robot montre ses trois capteurs
    cacherEffets();
    fx.faisceau.visible = fx.oeil.visible = true;
    hud.consigne('Écoute, puis choisis le bon capteur.');
    hud.question(IDEE);
    hud.temps(0);
    hud.score(0);
    api.dire(`Les capteurs du robot ! ${IDEE} Quand on conçoit un robot, on choisit le bon capteur.`);
    api.apres(2.5, () => { fx.choc.visible = true; api.apres(1.2, () => { fx.choc.visible = false; }); });
    exposer();
    api.apres(7, nouvelle);

    return (dt) => {
      temps += dt;
      const dx = rob.x - XDEP;
      for (const p of pieces) p.o.position.x = p.x0 + dx;
      effets.position.x = rob.x;
      if (proche) fx.faisceau.scale.x = Math.max(0.12, proche() - rob.x - AVANT);
      const pulse = 1 + Math.sin(temps * 8) * 0.15;
      fx.oeil.scale.setScalar(pulse);
      fx.sol.scale.setScalar(pulse);
      fx.choc.scale.y = pulse;
      if (piece.ballon) piece.ballon.rotation.z = -piece.ballon.position.x / 0.28;
    };
  },
};
