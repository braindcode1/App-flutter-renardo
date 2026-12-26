// Jeu — La voie romaine (activité « La Gaule romaine », CE2) : l'enfant construit une route romaine entre deux bornes.
// Il pose une dalle (gros bouton ou toucher l'emplacement), puis Renardeau pose une question sur la Gaule romaine.
// Une bonne réponse fait avancer la route d'une dalle de plus ; une erreur est expliquée, puis la route avance quand même.
// Les monuments (aqueduc, thermes, pont du Gard, forum) sont des formes simples dessinées en code.
// Seule image : le fond de décor /images/decor-campagne-romaine.webp (couleur de ciel en secours). Pas de chrono, pas de vies.

// Les faits viennent uniquement du programme (BO n° 22 du 28 mai 2026) : voir la mission du jeu.
// r : index de la bonne réponse dans `choix` (les boutons sont mélangés) ; fait : explication lue après une erreur.
const QUESTIONS = [
  {
    q: 'Il y a environ 2 000 ans, quelle ville est la capitale d\u2019un grand empire ?',
    choix: ['Rome', 'Paris'], r: 0,
    fait: 'Il y a environ 2 000 ans, Rome est la capitale d\u2019un grand empire.',
  },
  {
    q: 'En 52 avant J.-C., Vercingétorix est battu à Alésia. La Gaule devient\u2026',
    choix: ['Romaine', 'Grecque'], r: 0,
    fait: 'Après Alésia, en 52 avant J.-C., la Gaule devient romaine.',
  },
  {
    q: 'Les voies romaines, qu\u2019est-ce que c\u2019est ?',
    choix: ['Des routes', 'Des thermes', 'Des théâtres'], r: 0,
    fait: 'Les voies romaines sont des routes. Les Romains en construisent partout en Gaule.',
  },
  {
    q: 'À quoi sert un aqueduc ?',
    choix: ['Amener l\u2019eau', 'Se laver', 'Faire une route'], r: 0,
    fait: 'Un aqueduc amène l\u2019eau jusqu\u2019à la ville.', monument: 'aqueduc',
  },
  {
    q: 'Aux thermes, que font les Gallo-Romains ?',
    choix: ['Ils amènent l\u2019eau', 'Ils se lavent et se retrouvent'], r: 1,
    fait: 'Aux thermes, on se lave et on se retrouve. C\u2019est l\u2019aqueduc qui amène l\u2019eau.', monument: 'thermes',
  },
  {
    q: 'Le pont du Gard est toujours debout. C\u2019est\u2026',
    choix: ['Un aqueduc', 'Un théâtre', 'Des thermes'], r: 0,
    fait: 'Le pont du Gard est un aqueduc gallo-romain. Il est toujours debout !', monument: 'pont',
  },
  {
    q: 'Le monde gallo-romain mêle deux cultures. Lesquelles ?',
    choix: ['Gauloise et romaine', 'Seulement romaine'], r: 0,
    fait: 'Le monde gallo-romain mêle la culture gauloise et la culture romaine.', monument: 'forum',
  },
];
const MANCHES = QUESTIONS.length;
const DALLES = MANCHES * 2; // une dalle posée par l'enfant + une dalle par réponse
const CONSIGNE = 'Il y a environ 2 000 ans, les Romains construisent des routes en Gaule. Aide-moi à bâtir une voie romaine !';

export default {
  id: 'voie',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
    const boite = (l, h, p, c) => { const m = new THREE.Mesh(new THREE.BoxGeometry(l, h, p), mat(c)); m.castShadow = true; m.receiveShadow = true; return m; };
    const cylindre = (r, h, c) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 14), mat(c)); m.castShadow = true; return m; };

    // ---------- caméra : la route part du bas de l'écran et file vers le décor, au fond
    scene.fog = null;
    scene.background = new THREE.Color('#47aaf4'); // le bleu du haut du ciel de l'image
    api.cadrer({ debout: [[0, 7.2, 13.5], [0, 1.2, -5]], couche: [[0, 6, 12], [0, 1.6, -5]] });

    // ---------- sol et fond de décor (image plaquée sur un grand panneau, au fond)
    const sol = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), mat('#93ad3f'));
    sol.rotation.x = -Math.PI / 2;
    sol.position.z = -2;
    sol.receiveShadow = true;
    scene.add(sol);
    const ZFOND = -20;
    const matFond = new THREE.MeshBasicMaterial({ color: '#bfe6ff', fog: false });
    const fond = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), matFond);
    // l'image est calée pour que sa ville et ses collines (vers 38 % de sa hauteur) se voient juste au-dessus du sol ;
    // le bas de l'image (l'herbe du premier plan) reste caché derrière le sol de la scène
    const HFOND = 31, HAUT_FOND = 14.8;
    const poserFond = (ratio) => {
      fond.scale.set(Math.max(HFOND * ratio, 24), HFOND, 1);
      fond.position.set(0, HAUT_FOND - HFOND / 2, ZFOND);
    };
    poserFond(1);
    scene.add(fond);
    await new Promise((ok) => {
      new THREE.TextureLoader().load('/images/decor-campagne-romaine.webp', (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 4;
        matFond.map = t;
        matFond.color.set('#ffffff');
        matFond.needsUpdate = true;
        poserFond(t.image.width / t.image.height);
        ok();
      }, undefined, () => ok());
      setTimeout(ok, 4000);
    });

    // ---------- textes écrits dans un canvas
    await Promise.race([document.fonts.load('800 60px Baloo2').catch(() => {}), new Promise((r) => setTimeout(r, 1500))]);
    const panneauTexte = (texte, l, h, fondC = '#FFF8EC', couleur = '#23324A') => {
      const c = document.createElement('canvas');
      c.width = 512; c.height = Math.round((512 * h) / l);
      const g = c.getContext('2d');
      g.fillStyle = fondC;
      g.fillRect(0, 0, c.width, c.height);
      g.fillStyle = couleur;
      g.textAlign = 'center'; g.textBaseline = 'middle';
      let px = c.height * 0.62;
      g.font = `800 ${px}px Baloo2, system-ui, sans-serif`;
      const w = g.measureText(texte).width;
      if (w > c.width * 0.9) { px *= (c.width * 0.9) / w; g.font = `800 ${px}px Baloo2, system-ui, sans-serif`; }
      g.fillText(texte, c.width / 2, c.height / 2 + px * 0.06);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return new THREE.Mesh(new THREE.PlaneGeometry(l, h), new THREE.MeshBasicMaterial({ map: t }));
    };

    // ---------- la route : emplacements des dalles, de près (z = 3) vers le fond (z = -11)
    const LARGEUR = 2.1, PAS = 1.0, Z0 = 3.2;
    const zDalle = (i) => Z0 - i * PAS;
    // talus de terre sous toute la route (on voit où elle va passer)
    const terre = new THREE.Mesh(new THREE.PlaneGeometry(LARGEUR + 0.5, DALLES * PAS + 0.4), mat('#d8b98a'));
    terre.rotation.x = -Math.PI / 2;
    terre.position.set(0, 0.01, Z0 - ((DALLES - 1) * PAS) / 2);
    terre.receiveShadow = true;
    scene.add(terre);
    // Bornes milliaires et accotements : leur répétition rend visible la longueur de la route.
    const bornes = [];
    for (let i=0; i<DALLES; i+=3) {
      const z=zDalle(i), g=new THREE.Group();
      const socle=boite(.37,.13,.37,'#a79a80');socle.position.y=.065;
      const pierre=cylindre(.13,.68,'#e1d4b8');pierre.position.y=.46;
      const chiffre=panneauTexte(String(i+1),.23,.20,'#e1d4b8','#574738');chiffre.position.set(0,.52,.139);
      g.add(socle,pierre,chiffre);g.position.set(-1.48,0,z);scene.add(g);bornes.push(g);
      const pav=boite(.16,.045,2.7,'#b3a68a');pav.position.set(1.33,.025,z-1);scene.add(pav);
    }
    const PIERRES = ['#b9b2a6', '#a9a196', '#c4bdb0', '#9f978b'];
    const dalles = [];
    for (let i = 0; i < DALLES; i++) {
      const g = new THREE.Group();
      // une dalle = trois pierres côte à côte, bordée de deux bordures plus sombres
      for (let k = 0; k < 3; k++) {
        const p = boite(LARGEUR / 3 - 0.06, 0.16, PAS - 0.07, PIERRES[(i * 2 + k) % PIERRES.length]);
        p.position.set((k - 1) * (LARGEUR / 3), 0.08, ((i + k) % 2 ? 0.02 : -0.02));
        g.add(p);
      }
      for (const x of [-1, 1]) {
        const b = boite(0.16, 0.24, PAS - 0.02, '#7d7468');
        b.position.set(x * (LARGEUR / 2 + 0.08), 0.12, 0);
        g.add(b);
      }
      g.position.set(0, 0, zDalle(i));
      g.visible = false;
      scene.add(g);
      dalles.push(g);
    }
    // l'emplacement de la prochaine dalle : un cadre orange qui clignote (on peut le toucher)
    const cible = new THREE.Group();
    const cadreG = new THREE.EdgesGeometry(new THREE.BoxGeometry(LARGEUR, 0.2, PAS - 0.08));
    cible.add(new THREE.LineSegments(cadreG, new THREE.LineBasicMaterial({ color: '#E8731A' })));
    const voile = new THREE.Mesh(new THREE.BoxGeometry(LARGEUR, 0.04, PAS - 0.08), new THREE.MeshBasicMaterial({ color: '#E8731A', transparent: true, opacity: 0.35 }));
    voile.position.y = -0.06;
    cible.add(voile);
    cible.position.y = 0.1;
    cible.visible = false;
    scene.add(cible);

    // ---------- les deux bornes, au départ et à l'arrivée
    const borne = (z, texte, couleur) => {
      const g = new THREE.Group();
      const fut = cylindre(0.26, 1.1, '#d9d2c3'); fut.position.y = 0.55;
      const tete = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat('#d9d2c3')); tete.position.y = 1.1;
      const pied = boite(0.7, 0.14, 0.7, '#9f978b'); pied.position.y = 0.07;
      const plaque = panneauTexte(texte, 0.95, 0.32, couleur, '#FFFFFF'); plaque.position.set(0, 1.62, 0);
      const mat2 = boite(0.06, 0.35, 0.06, '#8a5a33'); mat2.position.y = 1.35;
      g.add(fut, tete, pied, mat2, plaque);
      g.position.set(1.55, 0, z);
      scene.add(g);
      return g;
    };
    borne(zDalle(0) + 0.3, 'Départ', '#2E8B57');
    const borneArrivee = borne(zDalle(DALLES - 1) - 0.4, 'Arrivée', '#C0392B');
    borneArrivee.scale.setScalar(1.6);

    // ---------- monuments gallo-romains, formes simples (colonnes, arches), cachés au début
    const PIERRE = '#e3d8c3', PIERRE2 = '#cdbfa6', EAU = '#4fa3d9';
    /** Une rangée d'arches : piliers + linteau. */
    const arches = (n, l, h, ep, couleur) => {
      const g = new THREE.Group();
      const pas = l / n;
      for (let i = 0; i <= n; i++) {
        const p = boite(pas * 0.28, h, ep, couleur);
        p.position.set(-l / 2 + i * pas, h / 2, 0);
        g.add(p);
      }
      for (let i = 0; i < n; i++) {
        const arc = new THREE.Mesh(new THREE.TorusGeometry(pas * 0.36, pas * 0.14, 6, 12, Math.PI), mat(couleur));
        arc.position.set(-l / 2 + (i + 0.5) * pas, h - pas * 0.36, 0);
        arc.scale.z = ep / (pas * 0.28);
        g.add(arc);
      }
      const haut = boite(l + pas * 0.28, pas * 0.22, ep, couleur);
      haut.position.y = h + pas * 0.05;
      g.add(haut);
      return g;
    };
    const monuments = {};
    // l'aqueduc : une rangée d'arches et, dessus, un canal où coule l'eau
    {
      const g = arches(4, 4.2, 1.7, 0.4, PIERRE);
      const canal = boite(4.4, 0.12, 0.26, EAU); canal.position.y = 2.0;
      g.add(canal);
      g.position.set(3.0, 0, -1.6);
      g.rotation.y = -0.5;
      g.userData.e = 0.7;
      monuments.aqueduc = g;
    }
    // les thermes : un bâtiment à colonnes et un grand bassin bleu
    {
      const g = new THREE.Group();
      const bassin = boite(2.4, 0.18, 1.3, '#d9d2c3'); bassin.position.set(0, 0.09, 0.9);
      const eau = boite(2.1, 0.06, 1.0, EAU); eau.position.set(0, 0.2, 0.9);
      const mur = boite(2.6, 1.5, 0.9, PIERRE); mur.position.set(0, 0.75, -0.4);
      const toit = boite(2.9, 0.22, 1.2, '#c0703a'); toit.position.set(0, 1.6, -0.4);
      g.add(bassin, eau, mur, toit);
      for (let i = 0; i < 4; i++) { const c = cylindre(0.1, 1.5, '#f3ecdc'); c.position.set(-1.05 + i * 0.7, 0.75, 0.15); g.add(c); }
      g.position.set(-3.3, 0, -4.2);
      g.rotation.y = 0.4;
      g.userData.e = 0.8;
      monuments.thermes = g;
    }
    // le pont du Gard : trois étages d'arches au-dessus d'une rivière
    {
      const g = new THREE.Group();
      const riviere = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 7), new THREE.MeshLambertMaterial({ color: EAU }));
      riviere.rotation.x = -Math.PI / 2; riviere.rotation.z = Math.PI / 2; riviere.position.y = 0.02;
      const e1 = arches(3, 4.6, 1.5, 0.5, '#e6c98f');
      const e2 = arches(5, 4.6, 1.0, 0.42, '#e6c98f'); e2.position.y = 1.62;
      const e3 = arches(9, 4.6, 0.55, 0.36, '#e6c98f'); e3.position.y = 2.72;
      g.add(riviere, e1, e2, e3);
      g.position.set(3.9, 0, -9.6);
      g.rotation.y = -0.45;
      g.userData.e = 0.85;
      monuments.pont = g;
    }
    // le forum : une place dallée entourée de colonnes, avec un fronton
    {
      const g = new THREE.Group();
      const place = boite(3.2, 0.12, 2.2, '#d9d2c3'); place.position.y = 0.06;
      g.add(place);
      for (let i = 0; i < 5; i++) { const c = cylindre(0.13, 1.8, '#f3ecdc'); c.position.set(-1.3 + i * 0.65, 1.0, -0.8); g.add(c); }
      const linteau = boite(3.1, 0.22, 0.5, PIERRE); linteau.position.set(0, 2.0, -0.8);
      const forme = new THREE.Shape(); forme.moveTo(-1.6, 0); forme.lineTo(1.6, 0); forme.lineTo(0, 0.7); forme.closePath();
      const fronton = new THREE.Mesh(new THREE.ExtrudeGeometry(forme, { depth: 0.4, bevelEnabled: false }), mat(PIERRE2));
      fronton.position.set(0, 2.1, -1.0);
      fronton.castShadow = true;
      g.add(linteau, fronton);
      g.position.set(-3.9, 0, -10.2);
      g.rotation.y = 0.35;
      g.userData.e = 0.85;
      monuments.forum = g;
    }
    for (const m of Object.values(monuments)) { m.visible = false; scene.add(m); }

    // ---------- Renardeau marche à côté de la route, à gauche
    const XR = -1.75;
    renard.groupe.position.set(XR, 0, zDalle(0) + 0.6);
    renard.groupe.rotation.y = 0.3;
    api.jouer('Idle_11');

    // ---------- interface
    const PAROLE = ['Talk_with_Hands_Open', 'Talk_with_Right_Hand_Open', 'Talk_with_Left_Hand_Raised'];
    let voix = 0;
    /** Renardeau dit la phrase (voix + cartouche) ; renvoie sa durée estimée, en secondes. */
    const dire = (texte, anim) => {
      const moi = ++voix;
      hud.question(texte);
      api.dire(texte);
      api.jouer(anim || PAROLE[moi % PAROLE.length]);
      const d = 0.6 + texte.length * 0.065;
      api.apres(d, () => { if (moi === voix && !api.etat.fini) api.jouer('Idle_11'); });
      return d;
    };
    const reagir = (anim) => { voix++; api.jouer(anim, { boucle: false, puis: 'Idle_11' }); };
    const montrer = (g) => { const e = g.userData.e || 1; g.visible = true; g.scale.setScalar(0.01); return api.tween(g.scale, { x: e, y: e, z: e }, 0.55, 'rebond'); };

    let posees = 0, score = 0, erreurs = 0, manche = 0;
    let aidePosees = 0, reprises=0; let attente = null; // { type: 'dalle' | 'question', bon, ok }
    const majTexte = () => {
      hud.consigne(`La voie romaine : ${posees} / ${DALLES} dalles`);
      hud.temps(posees / DALLES);
    };

    /** Pose la dalle suivante : elle tombe du ciel, Renardeau avance à côté. */
    const poserDalle = async () => {
      const d = dalles[posees++];
      cible.visible = false;
      d.visible = true;
      d.position.y = 2.2;
      await api.tween(d.position, { y: 0 }, 0.32, 'rebond');
      api.etinceler(V(0, 0.3, d.position.z), '#F2B33D');
      majTexte();
      // Renardeau marche jusqu'à la nouvelle dalle
      renard.groupe.rotation.y = Math.PI;
      api.jouer('Walking');
      await api.tween(renard.groupe.position, { z: d.position.z + 0.2 }, 0.45, 'lineaire');
      renard.groupe.rotation.y = 0.3;
      api.jouer('Idle_11');
    };
    const montrerCible = () => {
      if (posees >= DALLES) return;
      cible.position.z = zDalle(posees);
      cible.visible = true;
    };

    /** Attend que l'enfant pose une dalle (bouton ou toucher l'emplacement). */
    const attendreDalle = () => new Promise((ok) => {
      montrerCible();
      const fait = () => {
        if (!attente || attente.type !== 'dalle') return;
        attente = null;
        api.intouchable(cible);
        api.boutons([]);
        ok();
      };
      attente = { type: 'dalle', bon: 0 };
      aidePosees++;
      api.boutons([{ html: '<span style="font-size:24px">Poser la dalle '+(posees+1)+' / '+DALLES+'</span>', classe: 'texte', action: fait, touche: 'Enter' }]);
      api.touchable(cible, fait);
    });

    /** Pose la question ; renvoie true si la réponse est juste. */
    const poserQuestion = (Q, reprise=false) => new Promise((ok) => {
      const ordre = api.melanger(Q.choix.map((_, i) => i));
      const taille = Q.choix.length > 2 ? Math.min(21,innerWidth*.047) : Math.min(24,innerWidth*.058);
      const classes = ['bleu', 'violet', 'vert'];
      attente = { type: reprise?'reprise':'question', bon: ordre.indexOf(Q.r) };
      api.boutons(ordre.map((i, k) => ({
        html: `<span style="font-size:${taille}px;line-height:1.1;display:block;overflow-wrap:anywhere">${Q.choix[i]}</span>`,
        classe: `texte ${classes[k]}`,
        touche: String(k + 1),
        action: () => {
          if (!attente || !['question','reprise'].includes(attente.type)) return;
          attente = null;
          api.boutons([]);
          ok(i === Q.r);
        },
      })));
      dire(reprise? "On réessaie : "+Q.q : Q.q);
    });

    window.__voie = () => {
      let pt = null;
      if (attente && attente.type === 'dalle') {
        const p = cible.position.clone().project(camera);
        pt = [Math.round(((p.x + 1) / 2) * innerWidth), Math.round(((1 - p.y) / 2) * innerHeight)];
      }
      return { fini: api.etat.fini, attend: attente ? attente.type : null, bon: attente ? attente.bon : null, cible: pt, manche, posees, score, erreurs, aidePosees, reprises, bornes: bornes.length };
    };

    async function partie() {
      majTexte();
      await api.attendre(dire(CONSIGNE, 'Wave_One_Hand'));
      await api.attendre(dire('Pose une dalle, puis réponds à ma question : chaque bonne réponse fait avancer la route !'));
      for (manche = 0; manche < MANCHES; manche++) {
        const Q = QUESTIONS[manche];
        if (manche === 0) hud.question('Touche « Poser une dalle », ou le cadre orange sur la route.');
        else hud.question('Pose la dalle suivante !');
        await attendreDalle();
        await poserDalle();
        const juste = await poserQuestion(Q);
        if (juste) {
          hud.score(++score);
          hud.bandeau('Bravo !', '#2E8B57', 900);
          reagir(manche % 2 ? 'Clapping_Run' : 'Agree_Gesture');
          const d = dire(`Oui ! ${Q.fait} La route avance !`);
          await api.attendre(0.5);
          await poserDalle();
          await api.attendre(Math.max(0.3, d - 1.3));
        } else {
          erreurs++;
          hud.bandeau(`C'était : ${Q.choix[Q.r]}`, '#C0392B', 1600);
          reagir('Confused_Scratch');
          await api.attendre(0.8);
          await api.attendre(dire(`${Q.fait} Réessaie !`));
          reprises++;
          const corrige=await poserQuestion(Q,true);
          if(corrige) hud.bandeau('Bien retenu !','#2E8B57',1000);
          else await api.attendre(dire(`C’était : ${Q.choix[Q.r]}. On continue ensemble.`));
          await poserDalle();
        }
        if (Q.monument) {
          const m = monuments[Q.monument];
          await montrer(m);
          api.etinceler(m.position.clone().setY(1.5), '#F2B33D');
          await api.attendre(0.3);
        }
      }
      // arrivée : la route relie les deux bornes
      hud.question(null);
      renard.groupe.rotation.y = Math.PI;
      api.jouer('Walking');
      await api.tween(renard.groupe.position, { z: borneArrivee.position.z + 0.3 }, 0.5, 'lineaire');
      renard.groupe.rotation.y = 0.3;
      api.etinceler(V(1.55, 2.4, borneArrivee.position.z), '#E8731A');
      api.etinceler(V(-1, 2, borneArrivee.position.z), '#2E8B57');
      hud.bandeau('La route est finie !', '#1F5B45', 1800);
      await api.attendre(dire('La route relie les deux bornes ! En Gaule, les Romains construisent des routes, des aqueducs et des thermes.', 'Victory_Cheer'));
      api.jouer('Hop_with_Arms_Raised');
      const etoiles = score >= 6 ? 3 : score >= 4 ? 2 : 1;
      api.terminer(etoiles, `${score} bonnes réponses sur ${MANCHES} ! Les Romains ont construit en Gaule des routes, des aqueducs et des thermes.`);
    }
    partie().catch((e) => console.error(`voie : ${(e && e.stack) || e}`));

    let t = 0;
    return (dt) => {
      t += dt;
      if (cible.visible) voile.material.opacity = 0.25 + 0.25 * (0.5 + 0.5 * Math.sin(t * 6));
    };
  },
};
