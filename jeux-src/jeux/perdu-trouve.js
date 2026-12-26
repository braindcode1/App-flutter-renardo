// jeux/perdu-trouve.js
// Jeu — Si je suis perdu (sécurité, après la leçon 371).
// Au parc, Renardeau ne voit plus son adulte. À chaque situation, l'enfant choisit le bon réflexe parmi trois
// gros boutons : s'arrêter et respirer, demander de l'aide à une personne de confiance, dire son prénom et son nom,
// ne suivre personne, choisir un point de rendez-vous. Ton rassurant, pas de chrono, pas de vies.
// Une erreur est toujours expliquée, puis la même situation est reproposée.
// Décor (allées, fontaine, cabane d'accueil, banc) dessiné en code ; compagnons officiels : un canard et une fleur.

export const SITUATIONS = [
  {
    q: "Au parc, Riko ne voit plus son adulte. Que fait-il d'abord ?",
    bien: "Oui ! D'abord, on s'arrête et on respire. On ne court pas partout.",
    choix: [
      { t: "S'arrêter", bon: true },
      { t: 'Courir', pourquoi: "Courir partout, ça éloigne encore plus. D'abord, on s'arrête et on respire." },
      { t: 'Se cacher', pourquoi: "Caché, personne ne peut le voir ni l'aider. D'abord, on s'arrête et on respire." },
    ],
  },
  {
    q: 'Riko a un peu peur. Avoir un peu peur, c\'est…',
    bien: "Oui, c'est normal d'avoir un peu peur. Et il y a toujours une solution.",
    choix: [
      { t: 'Normal', bon: true },
      { t: 'Interdit', pourquoi: "Ce n'est pas interdit ! C'est normal d'avoir un peu peur. Il y a toujours une solution." },
      { t: 'Pour bébés', pourquoi: "Les grands aussi ont parfois peur. C'est normal, et il y a toujours une solution." },
    ],
  },
  {
    q: "Il a respiré. À qui peut-il demander de l'aide ?",
    bien: "Oui ! Une policière ou un policier peut l'aider. C'est une personne de confiance.",
    choix: [
      { t: 'Policière', bon: true },
      { t: 'Le canard', canard: true, pourquoi: "Le canard est gentil, mais il ne peut pas l'aider. Une policière ou un policier, oui !" },
      { t: 'Personne', pourquoi: "Il y a toujours quelqu'un pour aider : une policière, un policier, ou une personne qui travaille là." },
    ],
  },
  {
    q: 'Où trouver une personne qui travaille dans le parc ?',
    bien: "Oui ! Va au guichet d'accueil, tout près, visible de ton adulte. Demande à la personne en uniforme qui y travaille.",
    choix: [
      { t: 'Accueil du parc', bon: true },
      { t: 'Un ballon', pourquoi: "Un ballon ne prouve rien. Cherche le guichet d'accueil avec une personne qui y travaille." },
      { t: 'Une glace', pourquoi: "Une glace ne montre pas qui travaille ici. Cherche l'accueil, près des autres personnes." },
    ],
  },
  {
    q: "Qui d'autre peut l'aider ?",
    bien: "Oui ! Demande à une famille d'appeler une personne du parc, en restant dans un endroit public.",
    choix: [
      { t: 'Une famille', bon: true },
      { t: 'Le toboggan', pourquoi: "Le toboggan ne peut pas parler ! Un parent avec des enfants, lui, peut aider." },
      { t: 'Son doudou', pourquoi: "Son doudou le rassure, mais il ne peut pas aider. Un parent avec des enfants, oui !" },
    ],
  },
  {
    q: 'La gardienne au guichet lui demande qui il est. Que dit-il ?',
    bien: "Oui ! Il dit son prénom et son nom. Comme ça, on peut retrouver son adulte.",
    choix: [
      { t: 'Prénom, nom', bon: true },
      { t: 'Rien du tout', pourquoi: "Pour l'aider, la gardienne doit savoir qui il est. Il dit son prénom et son nom." },
      { t: 'Sa couleur', pourquoi: "Sa couleur préférée n'aide pas à trouver son adulte. Il dit son prénom et son nom." },
    ],
  },
  {
    q: "À la gardienne identifiée, que peut-il donner pour appeler son adulte ?",
    bien: "Oui ! S'il le connaît, le numéro de téléphone de son adulte, seulement à la gardienne ou à la police.",
    choix: [
      { t: 'Le numéro', bon: true },
      { t: 'Son âge', pourquoi: "Avec l'âge, on ne peut pas appeler. Il faut le numéro de téléphone de son adulte." },
      { t: 'Son goûter', pourquoi: "Il garde son goûter ! C'est le numéro de téléphone de son adulte qui aide à l'appeler." },
    ],
  },
  {
    q: 'Quelqu\'un lui dit : « Monte dans ma voiture. » Que fait-il ?',
    bien: "Oui ! On ne part jamais dans une voiture avec quelqu'un. On dit non et on reste là.",
    choix: [
      { t: 'Dire non', bon: true },
      { t: 'Monter', pourquoi: "On ne monte jamais dans une voiture avec quelqu'un. On dit non et on reste là." },
      { t: 'Le suivre', pourquoi: "On ne suit personne. On dit non et on reste là où on est." },
    ],
  },
  {
    q: 'Quelqu\'un propose : « Viens, on sort du parc. » Que fait-il ?',
    bien: "Oui ! On ne part jamais hors du parc avec quelqu'un. Son adulte le cherche ici.",
    choix: [
      { t: 'Rester ici', bon: true },
      { t: 'Sortir', pourquoi: "On ne part jamais hors du parc avec quelqu'un. On reste ici avec la gardienne." },
      { t: 'Courir', pourquoi: "Courir, ça éloigne. On reste ici : son adulte le cherche." },
    ],
  },
  {
    q: 'Pour la prochaine sortie, que choisir ensemble avant de partir ?',
    bien: "Oui ! Un point de rendez-vous, par exemple près de la fontaine.",
    choix: [
      { t: 'Rendez-vous', bon: true },
      { t: 'Un dessert', pourquoi: "Un dessert, c'est bon, mais ça n'aide pas. On choisit un point de rendez-vous." },
      { t: 'Une chanson', pourquoi: "Une chanson, c'est joli, mais on choisit surtout un point de rendez-vous." },
    ],
  },
];
const N = SITUATIONS.length;
const COULEURS = ['texte', 'bleu texte', 'violet texte'];
const IDEE = "Si on ne voit plus son adulte, il y a toujours une solution : on s'arrête, on respire, et on demande de l'aide à une personne de confiance.";

export default {
  id: 'perdu-trouve',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;

    // vérification par le code : une seule bonne réponse par situation, aucun doublon
    for (const s of SITUATIONS) {
      if (s.choix.filter((c) => c.bon).length !== 1) throw new Error(`une seule bonne réponse attendue : ${s.q}`);
      if (new Set(s.choix.map((c) => c.t)).size !== s.choix.length) throw new Error(`choix en double : ${s.q}`);
    }

    api.foret(false);
    api.cadrer({ debout: [[0, 2.6, 11], [0, 2.0, 0]], couche: [[0, 2.4, 11], [0, 1.6, 0]] });

    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
    const boite = (l, h, p, c) => { const m = new THREE.Mesh(new THREE.BoxGeometry(l, h, p), mat(c)); m.castShadow = true; m.receiveShadow = true; return m; };

    // allées du parc
    const allee = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 40), mat('#f1d9a7'));
    allee.rotation.set(-Math.PI / 2, 0, 0);
    allee.position.set(0, 0.01, -10);
    allee.receiveShadow = true;
    const traverse = new THREE.Mesh(new THREE.PlaneGeometry(14, 2.2), mat('#f1d9a7'));
    traverse.rotation.set(-Math.PI / 2, 0, 0);
    traverse.position.set(0, 0.011, -2.4);
    traverse.receiveShadow = true;
    scene.add(allee, traverse);

    // fontaine (le futur point de rendez-vous)
    const fontaine = new THREE.Group();
    const bassin = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.05, 0.45, 32), mat('#D9CDB8'));
    bassin.position.set(0, 0.225, 0);
    bassin.castShadow = bassin.receiveShadow = true;
    const eau = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.88, 0.05, 32), mat('#7fc4ee'));
    eau.position.set(0, 0.44, 0);
    const colonne = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.17, 0.8, 16), mat('#D9CDB8'));
    colonne.position.set(0, 0.8, 0);
    const vasque = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.22, 0.2, 24), mat('#D9CDB8'));
    vasque.position.set(0, 1.25, 0);
    const jet = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), new THREE.MeshLambertMaterial({ color: '#a9dcf7', transparent: true, opacity: 0.85 }));
    jet.position.set(0, 1.48, 0);
    fontaine.add(bassin, eau, colonne, vasque, jet);
    fontaine.position.set(-2.0, 0, -2.4);
    scene.add(fontaine);

    // cabane d'accueil du parc, avec son panneau
    const cabane = new THREE.Group();
    const murs = boite(1.8, 1.8, 1.4, '#FFF8EC');
    murs.position.set(0, 0.9, 0);
    const toit = new THREE.Mesh(new THREE.ConeGeometry(1.4, 0.9, 4), mat('#C0392B'));
    toit.rotation.set(0, Math.PI / 4, 0);
    toit.position.set(0, 2.25, 0);
    toit.castShadow = true;
    const porte = boite(0.5, 1.0, 0.05, '#2864B7');
    porte.position.set(-0.35, 0.5, 0.72);
    const c = document.createElement('canvas');
    c.width = 256; c.height = 80;
    const g = c.getContext('2d');
    g.fillStyle = '#2E8B57'; g.fillRect(0, 0, 256, 80);
    g.fillStyle = '#FFF8EC'; g.font = 'bold 44px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('Accueil', 128, 42);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const panneau = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.38), new THREE.MeshBasicMaterial({ map: tex }));
    panneau.position.set(0.25, 1.35, 0.72);
    cabane.add(murs, toit, porte, panneau);
    cabane.position.set(2.3, 0, -3.2);
    cabane.rotation.set(0, -0.25, 0);
    scene.add(cabane);

    // Signalétique publique : rendez-vous, guichet identifié et allée balisée.
    const rdv=boite(.11,1.25,.12,'#455E5A');rdv.position.set(-2.0,.625,-1.05);scene.add(rdv);
    const tx=document.createElement('canvas');tx.width=384;tx.height=128;const cx=tx.getContext('2d');cx.fillStyle='#2D6B6A';cx.fillRect(0,0,384,128);cx.fillStyle='#FFF8EC';cx.font='bold 34px sans-serif';cx.textAlign='center';cx.fillText('RENDEZ-VOUS',192,50);cx.font='25px sans-serif';cx.fillText('FONTaine'.toUpperCase(),192,95);const tt=new THREE.CanvasTexture(tx);tt.colorSpace=THREE.SRGBColorSpace;const signe=new THREE.Mesh(new THREE.PlaneGeometry(1.3,.44),new THREE.MeshBasicMaterial({map:tt}));signe.position.set(-2,1.55,-1.0);scene.add(signe);
    for(let i=0;i<7;i++){const dalle=boite(.22,.045,.22,'#C6B494');dalle.position.set(-1.3,.04,-1.2+i*.55);scene.add(dalle);}
    // banc
    const banc = new THREE.Group();
    const assise = boite(1.3, 0.08, 0.42, '#8a5a33');
    assise.position.set(0, 0.45, 0);
    const dossier = boite(1.3, 0.32, 0.06, '#8a5a33');
    dossier.position.set(0, 0.72, -0.2);
    banc.add(assise, dossier);
    for (const x of [-0.55, 0.55]) { const pied = boite(0.08, 0.45, 0.4, '#23324A'); pied.position.set(x, 0.225, 0); banc.add(pied); }
    banc.position.set(1.9, 0, 0.8);
    banc.rotation.set(0, -0.3, 0);
    scene.add(banc);

    // Renardeau, au milieu de l'allée
    renard.groupe.position.set(0, 0, 4);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });

    // compagnons (le jeu continue sans eux s'ils ne chargent pas)
    const canard = await api.animal('canard', { taille: 0.55, position: [-1.5, 0, 2.8], tourne: 0.4 }).catch(()=>null);
    const adulte=await api.animal('mouton',{taille:1.05,position:[1.15,0,3.6],tourne:-.3}).catch(()=>null);if(adulte?.groupe)adulte.groupe.visible=false;
    await api.objet('fleur', { taille: 0.6, position: [1.45, 0, 3.2], tourne: -0.3 }).catch(()=>null);

    let manche = -1, essai = 0, bons = 0, ouvert = false, bon = -1, nombre = 3, fini = false, temps = 0;
    const exposer = () => { window['__perdu-trouve'] = { ouvert, manche, essai, bon, nombre, fini, total: N, score: bons, reunion:!!adulte?.groupe?.visible }; };

    api.touchable(renard.groupe, () => {
      if (ouvert && manche >= 0) { api.dire(SITUATIONS[manche].q); api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' }); }
    });

    const montrer = () => {
      const s = SITUATIONS[manche];
      const ordre = api.melanger(s.choix);
      bon = ordre.findIndex((x) => x.bon);
      nombre = ordre.length;
      api.boutons(ordre.map((x, i) => ({ html: x.t, classe: COULEURS[i % COULEURS.length], action: () => choisir(x), touche: String(i + 1) })));
      hud.question(s.q);
      api.dire(s.q);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.apres(0.5, () => { if (!fini) { ouvert = true; exposer(); } });
    };

    const finir = () => {
      fini = true;
      ouvert = false;
      api.boutons([]);
      hud.consigne('');if(adulte?.groupe){adulte.groupe.visible=true;adulte.jouer('Coucou');}
      const texte = "Riko a retrouvé son adulte ! On s'arrête, on demande de l'aide, et on ne suit personne.";
      hud.question(texte);
      api.dire(texte);
      api.jouer('Victory_Cheer', { boucle: false, puis: 'Idle_11' });
      canard?.jouer('Danse');
      api.etinceler(new THREE.Vector3(0, 1.8, 4.2));
      exposer();
      const s = bons > 1 ? 's' : '';
      api.terminer(bons >= 8 ? 3 : bons >= 5 ? 2 : 1, `${bons} bon${s} réflexe${s} sur ${N}. On s'arrête et on demande de l'aide !`);
    };

    const nouvelle = () => {
      manche++;
      essai = 0;
      if (manche >= N) return finir();
      hud.consigne(`Situation ${manche + 1} / ${N} — choisis le bon réflexe`);
      montrer();
    };

    const choisir = (x) => {
      if (!ouvert || fini) return;
      ouvert = false;
      exposer();
      api.boutons([]);
      const s = SITUATIONS[manche];
      if (x.bon) {
        if (essai === 0) hud.score(++bons);
        hud.temps((manche + 1) / N);
        hud.bandeau(essai === 0 ? 'Bravo !' : 'Bien joué !', '#2E8B57', 1000);
        hud.question(s.bien);
        api.dire(s.bien);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        api.etinceler(new THREE.Vector3(0, 1.9, 4.3));
        if (manche % 3 === 2) canard?.reagir(true);
        api.apres(4.5, nouvelle);
      } else {
        essai++;
        hud.bandeau('Pas tout à fait', '#C0392B', 1600);
        hud.question(x.pourquoi);
        api.dire(x.pourquoi);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        if (x.canard) canard?.jouer('ClinOeil');
        api.apres(5, () => { if (!fini) { hud.bandeau('Essaie encore !', '#2864B7', 900); montrer(); } });
      }
    };

    hud.consigne('Écoute, puis choisis le bon réflexe.');
    hud.question(IDEE);
    hud.score(0);
    hud.temps(0);
    api.boutons([]);
    api.dire(`Si je suis perdu. ${IDEE}`);
    exposer();
    api.apres(6.5, nouvelle);

    return (dt) => {
      temps += dt;
      // le petit jet de la fontaine bouge doucement
      const k = 1 + 0.15 * Math.sin(temps * 5);
      jet.scale.set(k, 1.3 - 0.3 * k, k);
    };
  },
};
