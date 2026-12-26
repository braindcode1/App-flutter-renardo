import { decorApprentissage } from '../decor-apprentissages-studio.js';
// jeux/appel-112.js
// Jeu — J'appelle le 112 (EMC, leçon 254 « Les gestes qui sauvent et le 112 »).
// Une histoire imaginée : au parc, Mamie ne se sent pas bien et s'assoit sur le banc. On ne voit pas Mamie, rien de
// choquant. L'enfant choisit, dans l'ordre, les bons réflexes : protéger (rester en sécurité), alerter (prévenir un
// adulte, appeler le 112, dire où l'on est et ce qui se passe, ne pas raccrocher le premier), secourir (ne pas
// déplacer, parler, couvrir, attendre). Rappel final : on n'appelle jamais le 112 pour jouer.
// Trois panneaux « Étape 1, 2, 3 » se dévoilent (PROTÉGER, ALERTER, SECOURIR) et un grand téléphone dessiné en code
// montre l'appel. Pas de chrono, pas de vies ; chaque erreur est expliquée. Seuls modèles : Renardeau et le poussin.
const nb = (t) => t.replace(/ ([:!?;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');

const MOTS = [
  { t: 'Protéger', juste: true },
  { t: 'Alerter' },
  { t: 'Secourir' },
];

const MANCHES = [
  {
    etape: 0,
    q: 'Imagine : Mamie ne se sent pas bien. Que fais-tu en premier ? Choisis le premier des trois mots.',
    choix: [
      { t: 'Protéger', juste: true },
      { t: 'Alerter', pourquoi: 'Alerter, c\'est la deuxième étape.' },
      { t: 'Secourir', pourquoi: 'Secourir, c\'est la dernière étape.' },
    ],
    fait: 'D\'abord, je protège Mamie d\'un nouveau danger, sans me mettre moi-même en danger.',
    devoile: 0,
  },
  {
    etape: 0,
    q: 'Des vélos passent vite dans l\'allée. Où restes-tu ?',
    choix: [
      { t: 'Près du banc', juste: true },
      { t: 'Dans l\'allée', pourquoi: 'Dans l\'allée, un vélo pourrait te renverser.' },
      { t: 'Je m\'en vais', pourquoi: 'Si tu pars, Mamie reste toute seule.' },
    ],
    fait: 'Je reste près de Mamie, loin de l\'allée : je suis en sécurité.',
  },
  {
    etape: 1,
    q: 'Tu es en sécurité. Quel est le deuxième mot ?',
    choix: [
      { t: 'Protéger', pourquoi: 'Tu as déjà protégé : c\'était la première étape.' },
      { t: 'Alerter', juste: true },
      { t: 'Secourir', pourquoi: 'Secourir vient en dernier.' },
    ],
    fait: 'Ensuite, j\'alerte : je préviens un adulte ou j\'appelle les secours.',
    devoile: 1,
  },
  {
    etape: 1,
    q: 'Un jardinier travaille tout près. Que fais-tu ?',
    choix: [
      { t: 'Je préviens', juste: true },
      { t: 'Je me tais', pourquoi: 'Si tu ne dis rien, personne ne peut aider Mamie.' },
      { t: 'Je joue', pourquoi: 'Ce n\'est pas le moment de jouer : Mamie a besoin d\'aide.' },
    ],
    fait: 'Je préviens un adulte. Le jardinier reste avec Mamie et te dit d\'appeler les secours.',
  },
  {
    etape: 1,
    q: 'Le jardinier n\'a pas de téléphone. Tu prends celui de Mamie. Qui appelles-tu ?',
    choix: [
      { t: '112', juste: true },
      { t: 'Un copain', pourquoi: 'Un copain ne peut pas envoyer les secours.' },
      { t: 'Personne', pourquoi: 'Si personne n\'est appelé, les secours ne savent pas qu\'il faut venir.' },
    ],
    fait: 'Le 112 est le numéro d\'urgence européen. Il est gratuit. Il y a aussi le 15, le 17 et le 18.',
    tel: { lignes: ['112', 'appel fictif', 'simulation'], tailles: [1.4, 0.75, 0.75], fond: '#2E8B57' },
  },
  {
    etape: 1,
    q: 'Une dame répond : « Ici le 112. Où es-tu ? »',
    choix: [
      { t: 'Au parc', juste: true },
      { t: 'Je chante', pourquoi: 'Chanter n\'aide pas : les secours doivent savoir où tu es.' },
      { t: 'Je raccroche', pourquoi: 'Ne raccroche pas : les secours doivent savoir où tu es.' },
    ],
    fait: 'Je dis où je suis : au parc des Lilas, près du banc. Les secours me trouveront vite.',
  },
  {
    etape: 1,
    q: 'Elle demande : « Que s\'est-il passé ? »',
    choix: [
      { t: 'Mamie va mal', juste: true },
      { t: 'Il fait beau', pourquoi: 'La météo n\'aide pas : dis ce qui arrive à Mamie.' },
      { t: 'Mon goûter', pourquoi: 'Ton goûter peut attendre : dis ce qui arrive à Mamie.' },
    ],
    fait: 'Au téléphone, je dis qui je suis, où je suis et ce qui s\'est passé.',
  },
  {
    etape: 1,
    q: 'Tu as tout dit. Et maintenant ?',
    choix: [
      { t: 'J\'écoute', juste: true },
      { t: 'Je raccroche', pourquoi: 'Attends : la dame peut encore te poser des questions.' },
      { t: 'Je joue', pourquoi: 'Reste au téléphone : on peut encore te parler.' },
    ],
    fait: 'Je ne raccroche que lorsqu\'on me le dit.',
    tel: { lignes: ['112', 'je reste', 'en ligne'], tailles: [1.4, 0.75, 0.75], fond: '#2E8B57' },
  },
  {
    etape: 2,
    debut: { devoile: 2, tel: { lignes: ['Les secours', 'arrivent'], tailles: [0.8, 0.8], fond: '#2864B7' } },
    q: 'Dernier mot : secourir. Les secours arrivent. En attendant, que fais-tu ?',
    choix: [
      { t: 'Je lui parle', juste: true },
      { t: 'Je la bouge', pourquoi: 'On ne déplace pas la victime : elle reste où elle est.' },
      { t: 'Je m\'en vais', pourquoi: 'Tu restes avec Mamie jusqu\'à l\'arrivée des secours.' },
    ],
    fait: 'Je ne la déplace pas, je lui parle, je la couvre pour qu\'elle n\'ait pas froid et j\'attends les secours avec elle.',
    couverture: true,
  },
  {
    etape: -1,
    q: 'Un copain veut appeler le 112 pour rire. Tu lui dis…',
    choix: [
      { t: 'Jamais\u00a0!', juste: true },
      { t: 'Bonne idée', pourquoi: 'Le 112, c\'est seulement pour les vraies urgences.' },
      { t: 'Moi aussi', pourquoi: 'Appeler pour rire empêche les secours d\'aider quelqu\'un.' },
    ],
    fait: 'On n\'appelle jamais le 112 pour jouer : les secours doivent rester libres pour les vraies urgences.',
    tel: { lignes: ['112', 'jamais', 'pour jouer'], tailles: [1.4, 0.75, 0.75], fond: '#C0392B' },
  },
];

const ETAPES = [
  { mot: 'PROTÉGER', couleur: '#E8731A' },
  { mot: 'ALERTER', couleur: '#2864B7' },
  { mot: 'SECOURIR', couleur: '#2E8B57' },
];

const IDEE = 'Face à un accident, retiens trois mots : protéger, alerter, secourir. Le 112 est le numéro d\'urgence, il est gratuit.';

export default {
  id: 'appel-112',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    void MOTS;
    api.foret(false);
    decorApprentissage(api, 'appel-112');
    api.cadrer({ debout: [[0, 3, 8.5], [0, 1.5, 0]], couche: [[0, 2.6, 9], [0, 1.3, 0]] });

    // ---------- panneau de texte dessiné dans un canvas
    const ecran = (l, h) => {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = Math.round((512 * h) / l);
      const ctx = c.getContext('2d');
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(l, h), new THREE.MeshBasicMaterial({ map: tex }));
      m.userData.ecrire = (lignes, fond = '#FFF8EC', encre = '#23324A', tailles = []) => {
        ctx.fillStyle = fond;
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.fillStyle = encre;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const n = lignes.length;
        const base = (c.height / n) * 0.62;
        lignes.forEach((t, i) => {
          let px = Math.floor(base * (tailles[i] ?? 1));
          for (;;) {
            ctx.font = `800 ${px}px "Nunito", Arial, sans-serif`;
            if (px <= 16 || ctx.measureText(t).width <= c.width * 0.88) break;
            px -= 4;
          }
          ctx.fillText(t, c.width / 2, (c.height * (i + 0.5)) / n);
        });
        tex.needsUpdate = true;
      };
      return m;
    };

    // ---------- décor : allée, banc, couverture
    const simulation=ecran(4.0,.38);simulation.position.set(0,3.8,-1.7);simulation.userData.ecrire(['SIMULATION · AUCUN APPEL'],'#23324A','#FFF8EC',[.9]);scene.add(simulation);
    const allee = new THREE.Mesh(new THREE.PlaneGeometry(40, 1.4), new THREE.MeshLambertMaterial({ color: '#f1d9a7' }));
    allee.rotation.set(-Math.PI / 2, 0, 0);
    allee.position.set(0, 0.01, -1.7);
    allee.receiveShadow = true;
    scene.add(allee);

    const banc = new THREE.Group();
    const bois = new THREE.MeshLambertMaterial({ color: '#C9874A' });
    const fer = new THREE.MeshLambertMaterial({ color: '#23324A' });
    const piece = (l, h, p, mat, x, y, z) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(l, h, p), mat);
      m.position.set(x, y, z);
      m.castShadow = m.receiveShadow = true;
      banc.add(m);
      return m;
    };
    piece(1.8, 0.08, 0.5, bois, 0, 0.46, 0);
    piece(1.8, 0.35, 0.06, bois, 0, 0.8, -0.24);
    for (const x of [-0.78, 0.78]) {
      piece(0.07, 0.46, 0.07, fer, x, 0.23, 0.2);
      piece(0.07, 0.46, 0.07, fer, x, 0.23, -0.2);
      piece(0.07, 0.5, 0.07, fer, x, 0.75, -0.24);
    }
    const couverture = piece(0.9, 0.06, 0.42, new THREE.MeshLambertMaterial({ color: '#7754BC' }), 0.2, 0.53, 0);
    couverture.scale.setScalar(0.01);
    banc.position.set(1.0, 0, 0);
    scene.add(banc);

    // ---------- grand téléphone (dessiné en code) au-dessus du banc
    const telephone = new THREE.Group();
    const corps = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.45, 0.1), new THREE.MeshLambertMaterial({ color: '#23324A' }));
    corps.castShadow = true;
    const vueTel = ecran(0.68, 1.12);
    vueTel.position.set(0, 0.03, 0.056);
    const hautParleur = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.04, 0.02), new THREE.MeshLambertMaterial({ color: '#9AA3AF' }));
    hautParleur.position.set(0, 0.65, 0.055);
    const bouton = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.02, 20), new THREE.MeshLambertMaterial({ color: '#9AA3AF' }));
    bouton.rotation.set(Math.PI / 2, 0, 0);
    bouton.position.set(0, -0.63, 0.055);
    telephone.add(corps, vueTel, hautParleur, bouton);
    telephone.position.set(1.1, 2.0, 0.5);
    telephone.rotation.set(0, -0.12, 0);
    scene.add(telephone);
    const ecrireTel = (o) => vueTel.userData.ecrire(o.lignes, o.fond, '#FFF8EC', o.tailles);
    ecrireTel({ lignes: ['Téléphone', 'de Mamie'], tailles: [0.6, 0.6], fond: '#2864B7' });

    // ---------- trois panneaux d'étapes, au premier plan
    const socle = new THREE.Mesh(new THREE.BoxGeometry(2.95, 0.1, 0.3), new THREE.MeshLambertMaterial({ color: '#1F5B45' }));
    socle.position.set(0, 0.05, 3.05);
    scene.add(socle);
    const panneaux = ETAPES.map((e, i) => {
      const g = new THREE.Group();
      const cadre = new THREE.Mesh(new THREE.BoxGeometry(0.93, 0.53, 0.06), new THREE.MeshLambertMaterial({ color: '#9AA3AF' }));
      const vue = ecran(0.85, 0.45);
      vue.position.set(0, 0, 0.035);
      vue.userData.ecrire([`Étape ${i + 1}`, '?'], '#FFF8EC', '#23324A', [0.6, 1]);
      g.add(cadre, vue);
      g.position.set((i - 1) * 0.97, 0.38, 3);
      g.rotation.set(-0.4, 0, 0);
      scene.add(g);
      return { g, cadre, vue, e };
    });
    const devoiler = (i) => {
      const p = panneaux[i];
      p.cadre.material.color.set(p.e.couleur);
      p.vue.userData.ecrire([`Étape ${i + 1}`, p.e.mot], '#FFF8EC', p.e.couleur, [0.6, 1]);
      api.etinceler(new THREE.Vector3(p.g.position.x, 0.7, 3.1), p.e.couleur);
    };

    // ---------- Renardeau et le poussin compagnon
    renard.groupe.position.set(-1.3, 0, 1.2);
    renard.groupe.rotation.set(0, 0.25, 0);
    renard.groupe.scale.setScalar(0.95);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    const ami = await api.animal('poussin', { taille: 0.45, position: [-0.2, 0, 1.6], tourne: 0, toucher: true });

    let m = -1, juste = 0, ouvert = false, bon = -1, fini = false, actif = -1, choix = [], els = [], erreur=false;
    const exposer = () => { window.__appel112 = { ouvert, manche: m, bon, n: choix.length, fini, erreur, simulation:true }; };

    api.touchable(renard.groupe, () => {
      if (ouvert && MANCHES[m]) { api.dire(MANCHES[m].q); api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' }); }
    });
    api.boutons([]);

    const effets = (o) => {
      if (!o) return;
      if (o.devoile !== undefined) devoiler(o.devoile);
      if (o.tel) ecrireTel(o.tel);
      if (o.couverture) api.tween(couverture.scale, { x: 1, y: 1, z: 1 }, 0.6, 'rebond');
    };

    const finir = () => {
      fini = true;
      ouvert = false;
      actif = -1;
      exposer();
      api.boutons([]);
      hud.question(null);
      hud.consigne('');
      api.jouer(juste >= 5 ? 'Victory_Cheer' : 'Motivational_Cheer', { boucle: false, puis: 'Idle_11' });
      const s = juste > 1 ? 's' : '';
      api.terminer(juste >= 8 ? 3 : juste >= 5 ? 2 : 1,
        `${juste} bonne${s} réponse${s} sur ${MANCHES.length}. Protéger, alerter, secourir : tu connais les bons réflexes !`);
    };

    const nouvelle = () => {
      m++; erreur=false;
      if (m >= MANCHES.length) return finir();
      const q = MANCHES[m];
      effets(q.debut);
      actif = q.etape;
      choix = api.melanger(q.choix);
      bon = choix.findIndex((c) => c.juste);
      els = api.boutons(choix.map((c, i) => ({ html: c.t, classe: 'bleu texte', action: () => choisir(i), touche: String(i + 1) })));
      hud.consigne(`Question ${m + 1} / ${MANCHES.length}`);
      hud.question(nb(q.q));
      api.dire(q.q);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      exposer();
      api.apres(0.5, () => { if (!fini) { ouvert = true; exposer(); } });
    };

    const choisir = (i) => {
      if (!ouvert || fini) return;
      ouvert = false;
      exposer();
      const q = MANCHES[m], c = choix[i], b = choix[bon];
      hud.temps((m + 1) / MANCHES.length);
      els[bon]?.classList.remove('bleu');
      els[bon]?.classList.add('vert');
      if (i === bon) {
        if(!erreur) hud.score(++juste);
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        hud.question(nb(q.fait));
        api.dire(`Bravo ! ${q.fait}`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        ami?.reagir(true);
        api.etinceler(new THREE.Vector3(-1.3, 1.9, 1.2));
        effets(q);
        api.apres(5, nouvelle);
      } else {
        els[i]?.classList.remove('bleu');
        els[i]?.classList.add('rouge');
        hud.bandeau(`C'était : ${b.t}`, '#C0392B', 2000);
        const t = `${c.pourquoi} Il fallait choisir « ${b.t} ». ${q.fait}`;
        hud.question(nb(t));
        api.dire(`Pas tout à fait. ${t}`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        ami?.reagir(false);
        erreur=true;api.apres(3.2,()=>{
          els.forEach(el=>{el.classList.remove('vert','rouge');el.classList.add('bleu');});
          hud.question(nb(q.q));ouvert=true;exposer();
        });
      }
    };

    hud.consigne('Simulation : protéger, alerter, secourir');
    hud.question(nb(IDEE));
    hud.temps(0);
    hud.score(0);
    api.dire(`J'appelle le 112 ! ${IDEE} Imagine : au parc, Mamie ne se sent pas bien. Elle s'assoit sur le banc.`);
    exposer();
    api.apres(5, () => hud.question(nb('Imagine : au parc, Mamie ne se sent pas bien. Elle s\'assoit sur le banc.')));
    api.apres(9, nouvelle);

    let t = 0;
    return (dt) => {
      t += dt;
      telephone.position.setY(2.0 + Math.sin(t * 1.6) * 0.05);
      panneaux.forEach((p, i) => p.g.scale.setScalar(i === actif ? 1 + Math.sin(t * 5) * 0.05 : 1));
    };
  },
};
