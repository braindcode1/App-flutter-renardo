// jeux/non-harcelement.js
// Jeu — Je réagis au harcèlement (EMC, après la leçon « Dire non au harcèlement »).
// Le cartouche du haut montre une situation courte. Trois panneaux dessinés en code proposent chacun une réaction.
// L'enfant touche la bonne : ne pas se moquer, aider, en parler à un adulte.
// Chaque réponse est expliquée. Il n'y a ni chrono ni vies : c'est un jeu de réflexion.
// Les panneaux et leur support sont des formes three.js. Le texte est dessiné sur un canvas.
// Le seul personnage est Renardeau.

const SITUATIONS = [
  {
    s: 'Dans la cour, des élèves se moquent de Léa tous les jours.',
    choix: [
      ['Je ris avec eux.', 'Rire avec eux, c\'est se moquer aussi : Léa a encore plus de peine.'],
      ['J\'en parle à un adulte.', null],
      ['Je fais comme si je n\'avais rien vu.', 'Si personne ne dit rien, les moqueries continuent.'],
    ],
    bien: 'En parler à un adulte, ce n\'est pas rapporter : c\'est aider Léa.',
  },
  {
    s: 'Tous les jours, un grand te prend ton goûter et te traite de nul.',
    choix: [
      ['Je garde le secret.', 'Garder le secret laisse continuer le harcèlement. Tu as le droit d\'en parler.'],
      ['Je le dis à un adulte de confiance.', null],
      ['Je le tape très fort.', 'Taper fait du mal et ne règle rien.'],
    ],
    bien: 'Tu n\'y es pour rien. Un adulte de confiance peut te protéger.',
  },
  {
    s: 'Un nouvel élève est toujours seul à la récréation. Certains l\'appellent « le bizarre ».',
    choix: [
      ['Je l\'invite à jouer avec moi.', null],
      ['Je l\'appelle aussi « le bizarre ».', 'Ce surnom méchant lui fait de la peine. On ne se moque pas.'],
      ['Je m\'éloigne de lui.', 'S\'éloigner le laisse tout seul.'],
    ],
    bien: 'L\'inviter à jouer, c\'est l\'aider : il n\'est plus seul.',
  },
  {
    s: 'Sur une tablette, une photo moqueuse d\'un camarade circule.',
    choix: [
      ['Je l\'envoie à mes amis.', 'En l\'envoyant, tu participes aux moqueries.'],
      ['Je ne la partage pas et je préviens un adulte.', null],
      ['J\'écris un message moqueur dessous.', 'Un message moqueur blesse aussi, même sur un écran.'],
    ],
    bien: 'On ne partage pas une photo moqueuse. Un adulte peut la faire retirer.',
  },
  {
    s: 'Des enfants bousculent Tom et lui disent qu\'il est nul en sport.',
    choix: [
      ['Je dis « Arrêtez ! » et je vais voir un adulte.', null],
      ['Je les encourage.', 'Encourager les moqueries, c\'est se moquer aussi.'],
      ['Je filme pour rire.', 'Filmer pour rire, c\'est se moquer de Tom.'],
    ],
    bien: 'Dire stop et prévenir un adulte, c\'est protéger Tom.',
  },
  {
    s: 'Ton amie pleure : on l\'a encore insultée à cause de ses lunettes.',
    choix: [
      ['Je lui dis que ce n\'est rien.', 'Ce n\'est pas rien : elle a de la peine. Il faut l\'écouter.'],
      ['Je l\'écoute et on va voir un adulte ensemble.', null],
      ['Je me moque aussi de ses lunettes.', 'On ne se moque jamais de quelqu\'un pour son apparence.'],
    ],
    bien: 'L\'écouter et l\'accompagner voir un adulte, ça l\'aide beaucoup.',
  },
  {
    s: 'Chaque jour, on te chasse du jeu en disant : « Pas toi, t\'es nul ! »',
    choix: [
      ['Je n\'en parle à personne.', 'Le silence laisse continuer. Tu as le droit d\'être aidé.'],
      ['J\'en parle à mes parents ou à la maîtresse.', null],
      ['Je me dis que c\'est de ma faute.', 'Ce n\'est jamais la faute de celui qu\'on embête.'],
    ],
    bien: 'Quand ça recommence chaque jour, c\'est du harcèlement. En parler est le bon réflexe.',
  },
  {
    s: 'Un groupe se moque de l\'accent de Sami et l\'imite.',
    choix: [
      ['J\'imite Sami aussi.', 'Imiter Sami, c\'est se moquer : ça lui fait de la peine.'],
      ['Je dis que ce n\'est pas drôle et je reste avec Sami.', null],
      ['Je rigole un peu.', 'Même un petit rire encourage les moqueurs.'],
    ],
    bien: 'Dire stop et rester avec Sami, c\'est l\'aider : il se sent moins seul.',
  },
  {
    s: 'Dans les toilettes, quelqu\'un a écrit un mot méchant sur Inès.',
    choix: [
      ['Je préviens un adulte de l\'école.', null],
      ['J\'ajoute un mot moi aussi.', 'Ajouter un mot, c\'est participer aux moqueries.'],
      ['Je le montre à tout le monde.', 'Le montrer à tout le monde blesse encore plus Inès.'],
    ],
    bien: 'Un adulte peut faire effacer le mot et protéger Inès.',
  },
  {
    s: 'Dans un jeu en ligne, un joueur envoie chaque jour des messages méchants à ton copain.',
    choix: [
      ['Je réponds par des insultes.', 'Répondre par des insultes, ça empire les choses.'],
      ['On en parle ensemble à un adulte.', null],
      ['Je trouve ça drôle.', 'Ce n\'est pas drôle : les messages méchants blessent.'],
    ],
    bien: 'Sur un écran aussi, on en parle à un adulte. Il peut bloquer et signaler.',
  },
];
const MANCHES = 7;
const IDEE = 'Le harcèlement, ce sont des moqueries ou des méchancetés qui recommencent. Pour l\'arrêter : on ne se moque pas, on aide, et on en parle à un adulte.';
const COULEURS = ['#E8731A', '#2864B7', '#7754BC'];

export default {
  id: 'non-harcelement',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    scene.fog=null;scene.background=new THREE.Color('#dce4dc');
    const solAccueil=new THREE.Mesh(new THREE.PlaneGeometry(15,15),new THREE.MeshLambertMaterial({color:'#c7b9a2'}));solAccueil.rotation.x=-Math.PI/2;solAccueil.receiveShadow=true;scene.add(solAccueil);
    api.cadrer({ debout: [[0.1, 5.1, 10.5], [0.1, 5.1, 0]], couche: [[0.3, 3.2, 10], [0.3, 3.0, 0]] });
    api.boutons([]);
    // Mur d’accueil et bande de couleurs rassurantes derrière les trois réactions.
    const panneauFond=new THREE.Mesh(new THREE.BoxGeometry(9,10,.15),new THREE.MeshLambertMaterial({color:'#dce4dc'}));panneauFond.position.set(0,5,-1.5);scene.add(panneauFond);
    const bandeFond=new THREE.Mesh(new THREE.BoxGeometry(9,.35,.06),new THREE.MeshLambertMaterial({color:'#8cbaa4'}));bandeFond.position.set(0,3,-1.4);scene.add(bandeFond);

    // ---------- tableau de réponses : trois panneaux empilés sur deux poteaux
    const PX = 0.65, LARG = 4.2, HAUT = 1.55;
    const YS = [4.9, 3.05, 1.2];
    for (const x of [PX - 1.95, PX + 1.95]) {
      const poteau = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 5.9, 12), new THREE.MeshLambertMaterial({ color: '#8a5a33' }));
      poteau.position.set(x, 2.95, -0.22);
      poteau.castShadow = true;
      const pied = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.14, 0.5), new THREE.MeshLambertMaterial({ color: '#1F5B45' }));
      pied.position.set(x, 0.07, -0.22);
      scene.add(poteau, pied);
    }

    const W = 1024, H = Math.round((W * HAUT) / LARG);
    const couper = (ctx, texte, max) => {
      const mots = texte.split(' ');
      const lignes = [];
      let l = '';
      for (const m of mots) {
        const essai = l ? `${l} ${m}` : m;
        if (ctx.measureText(essai).width > max && l) { lignes.push(l); l = m; } else l = essai;
      }
      if (l) lignes.push(l);
      return lignes;
    };

    const panneaux = YS.map((y) => {
      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      const groupe = new THREE.Group();
      const cadre = new THREE.Mesh(new THREE.BoxGeometry(LARG + 0.16, HAUT + 0.16, 0.1), new THREE.MeshLambertMaterial({ color: '#23324A' }));
      cadre.position.z = -0.06;
      cadre.castShadow = true;
      const face = new THREE.Mesh(new THREE.PlaneGeometry(LARG, HAUT), new THREE.MeshBasicMaterial({ map: tex }));
      face.position.z = 0.001;
      groupe.add(cadre, face);
      groupe.position.set(PX, y, 0);
      scene.add(groupe);
      return { y, canvas, ctx, tex, groupe };
    });

    /** Dessine un panneau. mode : 'neutre' | 'juste' | 'faux' | 'eteint'. */
    const dessiner = (p, texte, mode, couleur) => {
      const { ctx } = p;
      const fond = { neutre: '#FFF8EC', juste: '#2E8B57', faux: '#F7DCD8', eteint: '#E6E1D8' }[mode];
      const encre = { juste: '#FFFFFF', eteint: '#8A8F98' }[mode] || '#23324A';
      const bande = { juste: '#1F5B45', faux: '#C0392B', eteint: '#B9B3A8' }[mode] || couleur;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = fond;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = bande;
      ctx.fillRect(0, 0, 46, H);
      ctx.lineWidth = 14;
      ctx.strokeStyle = bande;
      ctx.strokeRect(7, 7, W - 14, H - 14);
      let fs = 74, lignes;
      for (;;) {
        ctx.font = `bold ${fs}px sans-serif`;
        lignes = couper(ctx, texte, W - 140);
        if (lignes.length <= 3 || fs <= 44) break;
        fs -= 4;
      }
      const pas = fs * 1.15;
      ctx.fillStyle = encre;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      lignes.forEach((l, k) => ctx.fillText(l, 46 + (W - 46) / 2, H / 2 + (k - (lignes.length - 1) / 2) * pas));
      p.tex.needsUpdate = true;
    };

    const rappel = ['Je ne me moque pas.', 'J\'aide celui qu\'on embête.', 'J\'en parle à un adulte.'];
    const montrerRappel = () => panneaux.forEach((p, k) => dessiner(p, rappel[k], 'neutre', COULEURS[k]));

    // ---------- Renardeau, à gauche du tableau
    renard.groupe.position.set(-2.2, 0, 0.6);
    renard.groupe.scale.setScalar(0.7);
    renard.groupe.rotation.y = 0.3;
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });

    const tirage = api.melanger(SITUATIONS).slice(0, MANCHES);
    let manche = -1, juste = 0, ouvert = false, bon = -1, options = [],reprise=false,reprises=0;

    const exposer = () => {
      camera.updateMatrixWorld();
      window['__non-harcelement'] = {
        ouvert, manche, bon,reprise,reprises,decor:'mur-accueil',
        points: panneaux.map((p) => {
          const v = new THREE.Vector3(PX, p.y, 0).project(camera);
          return [Math.round(((v.x + 1) / 2) * innerWidth), Math.round(((1 - v.y) / 2) * innerHeight)];
        }),
      };
    };

    api.touchable(renard.groupe, () => {
      if (ouvert && tirage[manche]) {
        api.dire(`${tirage[manche].s} Que fais-tu ?`);
        api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' });
      }
    });

    const finir = () => {
      montrerRappel();
      hud.consigne('');
      const s = juste > 1 ? 's' : '';
      const phrase = `${juste} bonne${s} réaction${s} sur ${MANCHES}. Contre le harcèlement, on aide et on en parle à un adulte !`;
      hud.question(phrase);
      api.dire(phrase);
      api.jouer(juste >= 4 ? 'Victory_Cheer' : 'Motivational_Cheer', { boucle: false, puis: 'Idle_11' });
      exposer();
      api.terminer(juste >= 6 ? 3 : juste >= 4 ? 2 : 1, phrase);
    };

    const nouvelle = () => {
      manche++;
      if (manche >= MANCHES) return finir();
      reprise=false;const sit = tirage[manche];
      options = api.melanger(sit.choix.map(([t, pourquoi]) => ({ t, pourquoi })));
      bon = options.findIndex((o) => o.pourquoi === null);
      panneaux.forEach((p, k) => {
        dessiner(p, options[k].t, 'neutre', COULEURS[k]);
        p.groupe.scale.setScalar(0.85);
        api.tween(p.groupe.scale, { x: 1, y: 1, z: 1 }, 0.45, 'rebond');
      });
      hud.consigne(`Situation ${manche + 1} / ${MANCHES} — ta réaction`);
      hud.question(sit.s);
      api.dire(`${sit.s} Que fais-tu ?`);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.apres(0.6, () => { ouvert = true; exposer(); });
    };

    const choisir = (i) => {
      if (!ouvert || i < 0) return;
      ouvert = false;
      const sit = tirage[manche];
      hud.temps((manche + 1) / MANCHES);
      panneaux.forEach((p, k) => dessiner(p, options[k].t, k === bon ? 'juste' : k === i ? 'faux' : 'eteint', COULEURS[k]));
      exposer();
      const pb = panneaux[bon];
      api.tween(pb.groupe.scale, { x: 1.06, y: 1.06, z: 1.06 }, 0.2, 'sortie')
        .then(() => api.tween(pb.groupe.scale, { x: 1, y: 1, z: 1 }, 0.4, 'rebond'));
      if (i === bon) {
        if(!reprise)hud.score(++juste);else reprises++;
        api.etinceler(new THREE.Vector3(PX, pb.y + 0.3, 0.4));
        hud.bandeau('Bonne réaction !', '#2E8B57', 1100);
        hud.question(sit.bien);
        api.dire(`Oui ! ${sit.bien}`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        api.apres(5.5, nouvelle);
      } else {
        const pf = panneaux[i];
        api.tween(pf.groupe.rotation, { z: 0.05 }, 0.1, 'sortie').then(() => api.tween(pf.groupe.rotation, { z: 0 }, 0.5, 'elastique'));
        hud.bandeau('Regarde la réponse verte', '#C0392B', 2000);
        hud.question(`${options[i].pourquoi} ${sit.bien}`);
        api.dire(`Pas tout à fait. ${options[i].pourquoi} La bonne réaction : ${options[bon].t} ${sit.bien}`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Talk_with_Left_Hand_Raised' });
        api.apres(3.5, () => api.jouer('Idle_11'));
        if(!reprise){reprise=true;api.apres(6,()=>{hud.question('Réessaie : choisis la réaction qui aide.');api.dire('Choisis la réaction qui aide.');ouvert=true;exposer();});}else api.apres(8,nouvelle);
      }
    };

    panneaux.forEach((p, k) => api.touchable(p.groupe, () => choisir(k)));

    // ---------- présentation : les trois bons réflexes
    hud.score(0);
    hud.temps(0);
    hud.consigne('Lis, puis choisis une réaction.');
    hud.question(IDEE);
    api.dire(`Je réagis ! ${IDEE}`);
    montrerRappel();
    exposer();
    api.apres(7, nouvelle);

    let t = 0;
    return (dt) => {
      t += dt;
      // le tableau respire doucement quand on attend la réponse
      if (ouvert) for (const [k, p] of panneaux.entries()) p.groupe.position.x = PX + Math.sin(t * 1.6 + k) * 0.03;
    };
  },
};
