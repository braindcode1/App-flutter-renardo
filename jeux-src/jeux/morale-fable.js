// jeux/morale-fable.js
// Jeu — La morale de la fable (contes, après la leçon « Les fables de La Fontaine »).
// Sur une petite scène de théâtre, les animaux officiels jouent une fable de La Fontaine, résumée en deux phrases
// (racontée avec nos propres mots). L'enfant touche, parmi trois panneaux, la leçon à retenir : la morale.
// Une erreur est toujours expliquée. Pas de chrono, pas de vies. Décor, panneaux et accessoires dessinés en code.

const MANCHES = 6;
const IDEE = 'Une fable est une courte histoire où les animaux parlent comme des personnes. Elle cache une morale : une leçon pour la vie.';
const POLICE = '"Nunito", "Baloo 2", "Trebuchet MS", system-ui, sans-serif';
const nb = (t) => t.replace(/ ([:!?;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');

// Les animaux de la troupe (chargés une fois, rangés hors de la vue entre deux fables).
const TROUPE = [
  { cle: 'tortue', nom: 'tortue', taille: 1.1 },
  { cle: 'canard1', nom: 'canard', taille: 1.0 },
  { cle: 'canard2', nom: 'canard', taille: 1.0 },
  { cle: 'loup', nom: 'loup', taille: 1.5 },
  { cle: 'mouton', nom: 'mouton', taille: 1.1 },
  { cle: 'lion', nom: 'lion', taille: 1.6 },
  { cle: 'petite', nom: 'souris', taille: 0.7 },
  { cle: 'souris1', nom: 'souris', taille: 1.0 },
  { cle: 'souris2', nom: 'souris', taille: 1.0 },
  { cle: 'poule', nom: 'poule', taille: 1.1 },
];

// Fables racontées avec nos mots. `bonne` : la morale ; `faux` : deux leçons qui ne sont pas celles de la fable.
const FABLES = [
  {
    titre: 'Le Corbeau et le Renard', lecon: true,
    resume: "Un corbeau tient un fromage dans son bec. Un renard lui fait des compliments pour qu'il chante : le corbeau ouvre le bec et le fromage tombe.",
    clin: "Ce renard-là n'est pas de mon école, promis !",
    bonne: 'Méfie-toi de ceux qui te flattent.',
    faux: ['Il faut chanter très fort.', 'Il faut manger son fromage vite.'],
    explication: 'Le renard dit de jolies choses seulement pour avoir le fromage : attention aux flatteurs !',
    animaux: [], deco: ['arbre'],
  },
  {
    titre: 'Le Lièvre et la Tortue', lecon: true,
    resume: "Un lièvre très rapide se moque d'une tortue lente et part trop tard. La tortue avance sans jamais s'arrêter et gagne la course.",
    bonne: 'Rien ne sert de courir ; il faut partir à point.',
    faux: ['Le plus rapide gagne toujours.', 'Il ne faut jamais faire la course.'],
    explication: 'La tortue, lente mais régulière, part à temps et gagne. Le lièvre était trop sûr de lui.',
    animaux: [{ c: 'tortue', x: 1.4, r: 0 }], deco: ['arrivee'],
  },
  {
    titre: 'Le Lion et le Rat',
    resume: 'Un lion laisse partir un petit rat au lieu de le manger. Plus tard, le lion est pris dans un filet, et le rat le libère en rongeant les cordes.',
    bonne: "On a souvent besoin d'un plus petit que soi.",
    faux: ['Les petits ne servent à rien.', 'Les lions ont peur des rats.'],
    explication: 'Le petit rat a sauvé le grand lion : chacun peut aider, même le plus petit.',
    animaux: [{ c: 'petite', x: 0.2, r: 0.4 }, { c: 'lion', x: 1.9, r: -0.4 }], deco: [],
  },
  {
    titre: "Le Loup et l'Agneau",
    resume: "Un agneau boit au ruisseau. Un loup affamé l'accuse de salir son eau ; l'agneau a raison, mais le loup, plus fort, ne l'écoute pas.",
    bonne: "Le plus fort gagne souvent, même s'il a tort.",
    faux: ['Les loups disent toujours vrai.', "Il ne faut jamais boire d'eau."],
    explication: "L'agneau avait raison, mais le loup était plus fort. La Fontaine nous montre cette injustice.",
    animaux: [{ c: 'mouton', x: 0.3, r: 0.5 }, { c: 'loup', x: 2.2, r: -0.5 }], deco: ['ruisseau'],
  },
  {
    titre: "La Poule aux œufs d'or",
    resume: "Un homme a une poule qui pond un œuf d'or chaque jour. Trop pressé, il croit qu'un trésor est caché dans la poule : il ne trouve rien et perd tout.",
    bonne: 'Qui veut tout, tout de suite, peut tout perdre.',
    faux: ["Les poules pondent toutes de l'or.", 'Il faut avoir beaucoup de poules.'],
    explication: "L'homme voulait tout l'or d'un coup et il a perdu sa poule. Mieux vaut savoir attendre.",
    animaux: [{ c: 'poule', x: 1.6, r: -0.2 }], deco: ['oeuf'],
  },
  {
    titre: 'La Tortue et les deux Canards',
    resume: 'Deux canards emportent une tortue dans le ciel : elle tient un bâton avec sa bouche. Des gens se moquent ; elle ouvre la bouche pour répondre et lâche le bâton.',
    bonne: 'Parfois, il vaut mieux savoir se taire.',
    faux: ['Les tortues savent voler.', 'Il faut répondre à toutes les moqueries.'],
    explication: 'La tortue a voulu parler au mauvais moment et elle a tout lâché. Parfois, se taire est plus sage.',
    animaux: [{ c: 'canard1', x: -0.1, r: 0.4 }, { c: 'tortue', x: 1.3, r: 0 }, { c: 'canard2', x: 2.6, r: -0.4 }], deco: [],
  },
  {
    titre: 'Le Rat de ville et le Rat des champs',
    resume: 'Un rat de la ville invite un rat des champs à un grand festin. Un bruit leur fait peur et ils se sauvent : le rat des champs préfère rentrer chez lui.',
    bonne: 'Mieux vaut un repas simple et tranquille.',
    faux: ['Il faut toujours vivre en ville.', 'Plus on mange, plus on est heureux.'],
    explication: 'Le rat des champs aime mieux manger peu, mais en paix, que faire un festin avec la peur.',
    animaux: [{ c: 'souris1', x: 0.1, r: 0.4 }, { c: 'souris2', x: 2.5, r: -0.4 }], deco: ['table'],
  },
  {
    titre: 'Le Cochet, le Chat et le Souriceau',
    resume: "Un souriceau a peur d'un jeune coq qui crie fort, mais trouve un chat doux et gentil. Sa mère lui explique : le coq est sans danger, le chat veut le manger.",
    bonne: "Ne juge pas quelqu'un sur sa mine.",
    faux: ['Tous les coqs sont méchants.', 'Il faut caresser tous les chats.'],
    explication: "Le chat avait l'air doux, mais il était dangereux. On ne juge pas les autres sur leur air.",
    animaux: [{ c: 'souris1', x: 1.2, r: 0 }], deco: [],
  },
  {
    titre: 'Le Loup et le Chien',
    resume: 'Un loup maigre envie un chien bien nourri. Mais il voit la marque du collier : le chien est attaché. Le loup préfère rester libre.',
    bonne: 'Être libre vaut plus que tout le confort.',
    faux: ['Les loups aiment les colliers.', 'Il faut manger le plus possible.'],
    explication: 'Le chien mange bien, mais il est attaché. Le loup choisit la liberté.',
    animaux: [{ c: 'loup', x: 1.6, r: -0.3 }], deco: ['collier'],
  },
];

export default {
  id: 'morale-fable',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    scene.fog=null;scene.background=new THREE.Color('#b79a78');
    const solInterieur=new THREE.Mesh(new THREE.PlaneGeometry(18,18),new THREE.MeshLambertMaterial({color:'#b79a78'}));solInterieur.rotation.x=-Math.PI/2;solInterieur.receiveShadow=true;scene.add(solInterieur);
    api.cadrer({ debout: [[0, 3.8, 11], [0, 3.8, 0]], couche: [[0, 3.4, 12.5], [0, 2.9, 0]] });

    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
    const boite = (l, h, p, c, x, y, z) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(l, h, p), mat(c));
      m.position.set(x, y, z);
      m.castShadow = true;
      m.receiveShadow = true;
      return m;
    };

    // ---------- théâtre : estrade, fond, rideaux
    const SCENE_Z = -1.2, SOL = 3.0;
    scene.add(boite(7.6, 3, 2.6, '#A86B3C', 0, 1.5, SCENE_Z));
    scene.add(boite(7.6, 0.16, 0.1, '#E8731A', 0, 2.92, SCENE_Z + 1.33));
    scene.add(boite(7.8, 3.8, 0.2, '#2864B7', 0, 4.9, -2.6));
    for (const s of [-1, 1]) scene.add(boite(0.9, 3.8, 0.3, '#C0392B', s * 3.45, 4.9, -2.3));
    scene.add(boite(7.8, 0.6, 0.35, '#C0392B', 0, 6.6, -2.3));
    const lampions=[];
    for(let i=0;i<7;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.075,12,8),new THREE.MeshBasicMaterial({color:'#f9ce79'}));m.position.set(-2.8+i*.93,2.97,SCENE_Z+1.41);scene.add(m);lampions.push(m);}

    // ---------- accessoires (formes simples)
    const deco = {};
    const groupe = (nom) => { const g = new THREE.Group(); g.visible = false; scene.add(g); deco[nom] = g; return g; };
    {
      const g = groupe('arbre');
      const tronc = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.17, 1.4, 10), mat('#8a5a33'));
      tronc.position.set(1.9, SOL + 0.7, -1.6);
      const branche = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.0, 8), mat('#8a5a33'));
      branche.rotation.set(0, 0, Math.PI / 2);
      branche.position.set(1.4, SOL + 1.15, -1.6);
      const f1 = new THREE.Mesh(new THREE.SphereGeometry(0.45, 16, 12), mat('#2E8B57'));
      f1.position.set(2.0, SOL + 1.55, -1.7);
      const f2 = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), mat('#3aa565'));
      f2.position.set(1.45, SOL + 1.5, -1.7);
      const fromage = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.2, 24, 1, false, 0, Math.PI / 2.5), mat('#F2D04A'));
      fromage.position.set(1.0, SOL + 1.3, -1.5);
      g.add(tronc, branche, f1, f2, fromage);
    }
    {
      const g = groupe('arrivee');
      for (const x of [0.1, 2.6]) g.add(boite(0.08, 1.4, 0.08, '#FFF8EC', x, SOL + 0.7, -2.0));
      g.add(boite(2.5, 0.28, 0.04, '#FFF8EC', 1.35, SOL + 1.25, -2.0));
      g.add(boite(2.5, 0.08, 0.05, '#C0392B', 1.35, SOL + 1.25, -1.99));
    }
    {
      const g = groupe('ruisseau');
      g.add(boite(3.4, 0.03, 0.7, '#6FB3E8', 1.2, SOL + 0.02, -0.5));
    }
    {
      const g = groupe('oeuf');
      const oeuf = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 16), new THREE.MeshLambertMaterial({ color: '#F2B33D', emissive: '#6b4a00' }));
      oeuf.scale.set(1, 1.3, 1);
      oeuf.position.set(0.4, SOL + 0.26, -0.9);
      g.add(oeuf);
    }
    {
      const g = groupe('collier');
      const c = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.06, 10, 24), mat('#C0392B'));
      c.rotation.set(Math.PI / 2, 0, 0);
      c.position.set(0.2, SOL + 0.07, -0.8);
      g.add(c);
    }
    {
      const g = groupe('table');
      g.add(boite(1.0, 0.08, 0.6, '#8a5a33', 1.3, SOL + 0.55, -1.2));
      for (const [dx, dz] of [[-0.42, -0.22], [0.42, -0.22], [-0.42, 0.22], [0.42, 0.22]]) g.add(boite(0.07, 0.52, 0.07, '#6d4426', 1.3 + dx, SOL + 0.26, -1.2 + dz));
      try {
        await api.chargerObjets(['pomme', 'crepe'], 0.32);
        const p = api.copie('pomme'); p.position.set(1.05, SOL + 0.59, -1.2);
        const c = api.copie('crepe'); c.position.set(1.55, SOL + 0.59, -1.2);
        g.add(p, c);
      } catch (e) { /* la table reste vide */ }
    }

    // ---------- Renardeau, conteur sur le côté de la scène
    renard.groupe.position.set(-2.4, SOL, -1.0);
    renard.groupe.scale.setScalar(0.85);
    renard.groupe.rotation.set(0, 0.35, 0);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });

    // ---------- la troupe d'animaux (rangée sous le sol tant qu'elle ne joue pas)
    const CACHE = [0, -8, -30];
    const amis = {};
    for (const t of TROUPE) {
      try {
        const avant = new Set(scene.children);
        const ami = await api.animal(t.nom, { taille: t.taille, position: [...CACHE], tourne: 0, toucher: false });
        const nouveaux = scene.children.filter((o) => !avant.has(o));
        const obj = ami && ami.isObject3D ? ami
          : [ami?.groupe, ami?.racine, ami?.objet, ami?.modele].find((o) => o && o.isObject3D) || (ami ? nouveaux[nouveaux.length - 1] : null) || null;
        obj?.position.set(...CACHE);
        amis[t.cle] = { ami, obj };
      } catch (e) {
        amis[t.cle] = { ami: null, obj: null };
      }
    }
    let enScene = [];
    const ranger = () => {
      for (const k in amis) amis[k].obj?.position.set(...CACHE);
      for (const k in deco) deco[k].visible = false;
      enScene = [];
    };
    const montrer = (f) => {
      ranger();
      for (const a of f.animaux) {
        const m = amis[a.c];
        if (!m) continue;
        if (m.obj) {
          m.obj.position.set(a.x, SOL + 0.4, SCENE_Z);
          m.obj.rotation.set(0, a.r, 0);
          api.tween(m.obj.position, { y: SOL }, 0.45, 'rebond');
        }
        m.ami?.jouer('Coucou');
        enScene.push(m);
      }
      for (const d of f.deco) if (deco[d]) deco[d].visible = true;
    };

    // ---------- trois panneaux de réponse sur deux poteaux, devant la scène
    const PZ = 3, LARG = 4.0, HAUT = 0.9;
    for (const s of [-1, 1]) {
      const poteau = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 3.05, 10), mat('#6d4426'));
      poteau.position.set(s * 2.1, 1.525, PZ - 0.06);
      poteau.castShadow = true;
      scene.add(poteau);
    }
    const COULEURS = ['#E8731A', '#2864B7', '#7754BC'];
    const LETTRES = ['A', 'B', 'C'];
    const W = 1024, H = 230;
    const rond = (g, x, y, l, h, r) => {
      g.beginPath();
      g.moveTo(x + r, y);
      g.lineTo(x + l - r, y); g.quadraticCurveTo(x + l, y, x + l, y + r);
      g.lineTo(x + l, y + h - r); g.quadraticCurveTo(x + l, y + h, x + l - r, y + h);
      g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r);
      g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y);
      g.closePath();
    };
    const couper = (g, texte, max) => {
      const lignes = [];
      for (const mot of texte.split(' ')) {
        const l = lignes.length - 1;
        if (l >= 0 && g.measureText(`${lignes[l]} ${mot}`).width <= max) lignes[l] += ` ${mot}`;
        else lignes.push(mot);
      }
      return lignes;
    };
    const panneaux = [2.5, 1.5, 0.5].map((y, i) => {
      const grp = new THREE.Group();
      grp.position.set(0, y, PZ);
      const dos = new THREE.Mesh(new THREE.BoxGeometry(LARG + 0.1, HAUT + 0.08, 0.08), mat('#8a5a33'));
      dos.castShadow = true;
      const canvas = document.createElement('canvas');
      canvas.width = W; canvas.height = H;
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      const face = new THREE.Mesh(new THREE.PlaneGeometry(LARG, HAUT), new THREE.MeshBasicMaterial({ map: tex }));
      face.position.set(0, 0, 0.045);
      grp.add(dos, face);
      scene.add(grp);
      const p = { grp, canvas, tex, y, couleur: COULEURS[i], lettre: LETTRES[i], texte: '' };
      api.touchable(grp, () => choisir(i));
      return p;
    });
    const dessiner = (p, texte, style = 'normal') => {
      p.texte = texte;
      const g = p.canvas.getContext('2d');
      g.clearRect(0, 0, W, H);
      const fond = style === 'bon' ? '#2E8B57' : style === 'faux' ? '#C9CED6' : '#FFF8EC';
      const encre = style === 'bon' ? '#FFFFFF' : '#23324A';
      rond(g, 6, 6, W - 12, H - 12, 36);
      g.fillStyle = fond;
      g.fill();
      g.lineWidth = 12;
      g.strokeStyle = style === 'normal' ? p.couleur : style === 'bon' ? '#1F5B45' : '#9AA3AF';
      g.stroke();
      g.beginPath();
      g.arc(110, H / 2, 66, 0, Math.PI * 2);
      g.fillStyle = style === 'bon' ? '#FFFFFF' : style === 'faux' ? '#9AA3AF' : p.couleur;
      g.fill();
      g.fillStyle = style === 'bon' ? '#2E8B57' : '#FFFFFF';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = `800 86px ${POLICE}`;
      g.fillText(p.lettre, 110, H / 2 + 4);
      g.textAlign = 'left';
      let t = 68, lignes = [];
      while (t > 34) {
        g.font = `800 ${t}px ${POLICE}`;
        lignes = couper(g, texte, 780);
        if (lignes.length * t * 1.15 <= H - 34) break;
        t -= 4;
      }
      const lh = t * 1.15, y0 = H / 2 - ((lignes.length - 1) * lh) / 2;
      g.fillStyle = encre;
      lignes.forEach((l, k) => g.fillText(l, 205, y0 + k * lh + 3));
      p.tex.needsUpdate = true;
    };
    ['Écoute bien la fable.', 'Lis les trois leçons.', 'Touche la bonne leçon !'].forEach((t, i) => dessiner(panneaux[i], t));

    // ---------- déroulé
    const tirage = api.melanger([
      ...FABLES.filter((f) => f.lecon),
      ...api.melanger(FABLES.filter((f) => !f.lecon)).slice(0, MANCHES - 2),
    ]);
    let manche = -1, juste = 0, ouvert = false, bon = -1, fini = false, choix = [],reprise=false,reprises=0;

    const exposer = () => {
      camera.updateMatrixWorld();
      const d = {
        ouvert, manche, bon, fini,reprise,reprises,lampions:lampions.length,
        points: panneaux.map((p) => {
          const v = new THREE.Vector3(0, p.y, PZ + 0.05).project(camera);
          return [Math.round(((v.x + 1) / 2) * innerWidth), Math.round(((1 - v.y) / 2) * innerHeight)];
        }),
      };
      window.__moraleFable = d;
      window['__morale-fable'] = d;
    };

    const raconter = () => {
      const f = tirage[manche];
      api.dire(`${f.titre}. ${f.resume} ${f.clin ? `${f.clin} ` : ''}Quelle est la leçon de cette fable ?`);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
    };
    api.touchable(renard.groupe, () => { if (ouvert) raconter(); });

    const finir = () => {
      fini = true;
      ouvert = false;
      exposer();
      hud.consigne('');
      const fin = 'La Fontaine a souvent repris des histoires très anciennes. Leurs leçons nous parlent encore.';
      hud.question(nb(fin));
      api.dire(fin);
      api.jouer(juste >= 3 ? 'Victory_Cheer' : 'Motivational_Cheer');
      for (const m of enScene) m.ami?.reagir(true);
      const s = juste > 1 ? 's' : '';
      api.terminer(juste >= 5 ? 3 : juste >= 3 ? 2 : 1, `${juste} morale${s} trouvée${s} sur ${MANCHES}. Chaque fable cache une leçon pour la vie !`);
    };

    const nouvelle = () => {
      manche++;reprise=false;
      if (manche >= MANCHES) return finir();
      const f = tirage[manche];
      montrer(f);
      choix = api.melanger([f.bonne, ...f.faux]);
      bon = choix.indexOf(f.bonne);
      choix.forEach((t, i) => {
        dessiner(panneaux[i], t);
        panneaux[i].grp.scale.setScalar(0.01);
        api.apres(0.12 * i, () => api.tween(panneaux[i].grp.scale, { x: 1, y: 1, z: 1 }, 0.45, 'rebond'));
      });
      hud.consigne(`${manche + 1} / ${MANCHES} · ${f.titre}`);
      hud.question(nb(f.resume));
      raconter();
      api.apres(1.0, () => { ouvert = true; exposer(); });
    };

    const choisir = (i) => {
      if (!ouvert || fini || i < 0 || i > 2) return;
      ouvert = false;
      exposer();
      const f = tirage[manche];
      const pb = panneaux[bon];
      hud.temps((manche + 1) / MANCHES);
      dessiner(pb, f.bonne, 'bon');
      api.tween(pb.grp.scale, { x: 1.05, y: 1.05, z: 1.05 }, 0.2, 'sortie').then(() => api.tween(pb.grp.scale, { x: 1, y: 1, z: 1 }, 0.4, 'rebond'));
      if (i === bon) {
        if(!reprise)hud.score(++juste);else reprises++;
        api.etinceler(new THREE.Vector3(0, pb.y + 0.3, PZ + 0.3));
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        hud.question(nb(`La morale : « ${f.bonne} » ${f.explication}`));
        api.dire(`Bravo ! ${f.explication}`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        for (const m of enScene) m.ami?.reagir(true);
        api.apres(5, nouvelle);
      } else {
        const pf = panneaux[i];
        dessiner(pf, choix[i], 'faux');
        api.tween(pf.grp.rotation, { z: 0.04 }, 0.1, 'sortie').then(() => api.tween(pf.grp.rotation, { z: 0 }, 0.5, 'elastique'));
        hud.bandeau('La bonne leçon est en vert', '#C0392B', 1500);
        hud.question(nb(`La bonne leçon : « ${f.bonne} » ${f.explication}`));
        api.dire(`Pas tout à fait. La leçon de cette fable, c'est : ${f.bonne} ${f.explication}`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        for (const m of enScene) m.ami?.reagir(false);
        if(!reprise){reprise=true;api.apres(6,()=>{hud.question('Réessaie : quelle leçon retiens-tu ?');api.dire('Quelle leçon retiens-tu ?');ouvert=true;exposer();});}else api.apres(7.5,nouvelle);
      }
    };

    api.boutons([]);
    hud.score(0);
    hud.temps(0);
    hud.consigne('Écoute la fable, puis touche sa morale.');
    hud.question(nb(IDEE));
    api.dire(`La morale de la fable ! Jean de La Fontaine a écrit des fables il y a plus de trois cents ans. ${IDEE}`);
    exposer();
    api.apres(7, nouvelle);

    return () => {};
  },
};
