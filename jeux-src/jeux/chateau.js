// Jeu — Le chantier du château : au Moyen Âge (XIe-XIIIe siècles), un seigneur domine une seigneurie depuis son château fort.
// L'enfant construit le château pièce par pièce sur une colline : Renardeau décrit une pièce, l'enfant choisit son nom,
// la pièce (formes simples dessinées en code) s'empile en s'animant. Dernière question : les redevances.
// Décor de fond : /images/decor-village-medieval.webp (fichier de l'application), couleur de secours si l'image manque.
// Aucune attaque, aucun soldat, aucune arme.
const PIECES = [
  {
    id: 'remparts', nom: 'les remparts', bouton: 'les<br>remparts',
    question: 'Les grands murs qui entourent le château. C\'est quoi ?',
    c_est: 'Les remparts, ce sont les grands murs qui protègent le château.',
  },
  {
    id: 'tours', nom: 'les tours d\'angle', bouton: 'les tours<br>d\'angle',
    question: 'Des tours rondes, aux quatre coins des murs. C\'est quoi ?',
    c_est: 'Les tours d\'angle se dressent aux quatre coins des murs.',
  },
  {
    id: 'donjon', nom: 'le donjon', bouton: 'le<br>donjon',
    question: 'La plus haute tour, le dernier refuge. C\'est quoi ?',
    c_est: 'Le donjon, c\'est la plus haute tour, le dernier refuge.',
  },
  {
    id: 'fosse', nom: 'le fossé', bouton: 'le<br>fossé',
    question: 'Rempli d\'eau, tout autour des murs. C\'est quoi ?',
    c_est: 'Le fossé, rempli d\'eau, empêche d\'entrer.',
  },
  {
    id: 'pont', nom: 'le pont-levis', bouton: 'le pont-<br>levis',
    question: 'On le lève pour fermer l\'entrée. C\'est quoi ?',
    c_est: 'Le pont-levis, on le lève pour fermer l\'entrée.',
  },
];
const FINALE = {
  question: 'Les paysans donnent au seigneur une part de leurs récoltes. Comment ça s\'appelle ?',
  bon: 'redevances',
  choix: [
    { id: 'redevances', bouton: 'les<br>redevances', c_est: 'Une part des récoltes donnée au seigneur, ce sont les redevances.' },
    { id: 'corvees', bouton: 'les<br>corvées', c_est: 'Les corvées, ce sont des journées de travail gratuit pour le seigneur.' },
  ],
};
const CONSIGNE = 'Au Moyen Âge, le château fort protège, on y vit, et il montre la puissance du seigneur. Construis-le : choisis la bonne pièce !';
const IDEE = 'Le château fort était un lieu de protection, un lieu de vie et le symbole de la puissance du seigneur.';

export default {
  id: 'chateau',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
    const PIERRE = mat('#D9C8A6'), PIERRE2 = mat('#C4B08B'), SOMBRE = mat('#4A3A2A'), BOIS = mat('#9A6A3C');
    const ROUGE = mat('#C0392B'), BLEU = mat('#2864B7'), OR = mat('#F2B33D');
    const maille = (geo, m, x = 0, y = 0, z = 0) => {
      const o = new THREE.Mesh(geo, m);
      o.position.set(x, y, z);
      o.castShadow = true;
      o.receiveShadow = true;
      return o;
    };

    // ---------- caméra, sol, Renardeau
    scene.fog = null;
    api.cadrer({ debout: [[0, 3.5, 9.3], [0, 1.45, 0]], couche: [[0, 4.4, 11.5], [0, 1.6, 0]] });
    const herbe = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), mat('#97c450'));
    herbe.rotation.x = -Math.PI / 2;
    herbe.receiveShadow = true;
    scene.add(herbe);
    // Avant-cour pavée : arrivée des visiteurs par le chemin empierré, en dehors du chantier.
    const pavage = new THREE.InstancedMesh(new THREE.BoxGeometry(.37,.04,.30), PIERRE2, 60);
    const matrice=new THREE.Matrix4();
    for(let i=0;i<60;i++) matrice.makeTranslation((i%5-2)*.40+(Math.floor(i/5)%2)*.13,.027,2.2+Math.floor(i/5)*.32),pavage.setMatrixAt(i,matrice);
    pavage.receiveShadow=true;scene.add(pavage);
    renard.groupe.position.set(1.58, 0, 2.9);
    renard.groupe.rotation.y = -0.45;
    renard.groupe.scale.setScalar(0.72);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });

    // ---------- décor de fond : le village médiéval (image de l'application)
    const fond = new THREE.MeshBasicMaterial({ color: '#cfe3c0' });
    // l'image est carrée : le village est à droite, au-dessus de la rivière ; le pré du bas se cache sous l'herbe
    const LF = 11.6, BAS = -3.6;
    const panneau = new THREE.Mesh(new THREE.PlaneGeometry(LF, LF), fond);
    panneau.position.set(0, LF / 2 + BAS, -9);
    scene.add(panneau);
    await new Promise((ok) => {
      new THREE.TextureLoader().load('/images/decor-village-medieval.webp', (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 4;
        const r = t.image.width / t.image.height;
        panneau.geometry.dispose();
        panneau.geometry = new THREE.PlaneGeometry(LF, LF / r);
        panneau.position.y = LF / r / 2 + BAS;
        fond.map = t;
        fond.color.set('#ffffff');
        fond.needsUpdate = true;
        ok();
      }, undefined, () => ok());
    });

    // ---------- la colline et le chantier
    const CX = -0.5, H = 0.62;                        // centre du château, hauteur du plateau
    const colline = maille(new THREE.CylinderGeometry(2.45, 3.4, H, 40), mat('#6fb552'), CX, H / 2, 0);
    scene.add(colline);
    const chateau = new THREE.Group();
    chateau.position.set(CX, H, 0);
    scene.add(chateau);
    // repères du chantier : quatre piquets aux coins (ils disparaissent quand les murs arrivent)
    const piquets = [];
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const p = maille(new THREE.CylinderGeometry(0.04, 0.04, 0.4, 6), BOIS, x, 0.2, z);
      chateau.add(p);
      piquets.push(p);
    }

    // ---------- les pièces, dessinées avec des formes simples ; chaque fonction rend la liste des morceaux à empiler
    const S = 1.0, EP = 0.2, HM = 0.72;               // demi-côté des murs, épaisseur, hauteur
    const creneaux = (groupe, longueur, y, axeX) => {
      const n = Math.floor(longueur / 0.24);
      for (let i = 0; i < n; i += 2) {
        const d = -longueur / 2 + (i + 0.5) * (longueur / n);
        const m = maille(new THREE.BoxGeometry(axeX ? longueur / n : EP, 0.14, axeX ? EP : longueur / n), PIERRE, axeX ? d : 0, y, axeX ? 0 : d);
        groupe.add(m);
      }
    };
    const mur = (x, z, longueur, axeX) => {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      g.add(maille(new THREE.BoxGeometry(axeX ? longueur : EP, HM, axeX ? EP : longueur), PIERRE2, 0, HM / 2, 0));
      creneaux(g, longueur, HM + 0.07, axeX);
      return g;
    };
    let flamme = null;                                // le drapeau du donjon (il flotte au vent)
    const fabriquer = {
      remparts() {
        const L = 2 * S - 0.3;
        const g = [mur(0, -S, L, true), mur(-S, 0, L, false), mur(S, 0, L, false)];
        // mur de devant : deux morceaux et un linteau au-dessus de la porte
        const devant = new THREE.Group();
        devant.position.set(0, 0, S);
        const lm = (L - 0.5) / 2;
        for (const s of [-1, 1]) {
          const m = mur(s * (0.25 + lm / 2), 0, lm, true);
          m.position.z = 0;
          devant.add(m);
        }
        devant.add(maille(new THREE.BoxGeometry(0.5, 0.2, EP), PIERRE2, 0, HM - 0.1, 0));
        devant.add(maille(new THREE.BoxGeometry(0.5, HM - 0.2, 0.05), SOMBRE, 0, (HM - 0.2) / 2, -0.04));
        g.push(devant);
        return g;
      },
      tours() {
        return [[-S, -S], [S, -S], [-S, S], [S, S]].map(([x, z]) => {
          const t = new THREE.Group();
          t.position.set(x, 0, z);
          t.add(maille(new THREE.CylinderGeometry(0.27, 0.3, 1.05, 18), PIERRE, 0, 0.525, 0));
          t.add(maille(new THREE.ConeGeometry(0.36, 0.5, 18), ROUGE, 0, 1.3, 0));
          return t;
        });
      },
      donjon() {
        const d = new THREE.Group();
        d.position.set(0, 0, -0.15);
        d.add(maille(new THREE.CylinderGeometry(0.42, 0.46, 2.0, 22), PIERRE, 0, 1.0, 0));
        d.add(maille(new THREE.BoxGeometry(0.16, 0.26, 0.05), SOMBRE, 0, 1.45, 0.43));
        d.add(maille(new THREE.ConeGeometry(0.54, 0.75, 22), BLEU, 0, 2.37, 0));
        d.add(maille(new THREE.CylinderGeometry(0.018, 0.018, 0.5, 6), BOIS, 0, 2.95, 0));
        flamme = new THREE.Group();
        flamme.position.set(0, 3.08, 0);
        flamme.add(maille(new THREE.BoxGeometry(0.32, 0.2, 0.02), OR, 0.17, 0, 0));
        d.add(flamme);
        return [d];
      },
      fosse() {
        // anneau carré (RingGeometry à 4 côtés tournée de 45°) autour des murs
        const eau = new THREE.Mesh(new THREE.RingGeometry(1.2 * Math.SQRT2, 1.62 * Math.SQRT2, 4, 1, Math.PI / 4), new THREE.MeshLambertMaterial({ color: '#3F9BD8' }));
        eau.rotation.x = -Math.PI / 2;
        eau.position.y = 0.015;
        eau.receiveShadow = true;
        const g = new THREE.Group();
        g.add(eau);
        return [g];
      },
      pont() {
        // charnière au pied de la porte ; tablier relevé (fermé) puis abaissé au-dessus du fossé
        const charniere = new THREE.Group();
        charniere.position.set(0, 0.04, S + EP / 2);
        const tablier = maille(new THREE.BoxGeometry(0.46, 0.06, 0.62), BOIS, 0, 0, 0.31);
        for (const s of [-1, 1]) tablier.add(maille(new THREE.BoxGeometry(0.03, 0.065, 0.6), SOMBRE, s * 0.15, 0.002, 0));
        charniere.add(tablier);
        charniere.rotation.x = -Math.PI / 2;
        return [charniere];
      },
    };

    // empile les morceaux d'une pièce en les faisant tomber du ciel, l'un après l'autre
    const construire = async (id) => {
      const morceaux = fabriquer[id]();
      if (id === 'remparts') piquets.forEach((p) => api.tween(p.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.3));
      await Promise.all(morceaux.map(async (m, i) => {
        const y = m.position.y;
        if (id === 'fosse') {
          m.scale.set(0.02, 1, 0.02);
          chateau.add(m);
          await api.tween(m.scale, { x: 1, z: 1 }, 0.7, 'elastique');
        } else {
          m.position.y = y + 3.2;
          m.scale.setScalar(0.7);
          await api.attendre(i * 0.14);
          chateau.add(m);
          api.tween(m.scale, { x: 1, y: 1, z: 1 }, 0.5, 'rebond');
          await api.tween(m.position, { y }, 0.55, 'rebond');
        }
        const p = new THREE.Vector3();
        m.getWorldPosition(p);
        api.etinceler(p.add(new THREE.Vector3(0, 0.3, 0)));
      }));
      if (id === 'pont') {
        await api.attendre(0.25);
        await api.tween(morceaux[0].rotation, { x: 0 }, 0.8, 'rebond');
      }
    };

    // sacs de récolte posés devant le pont-levis pour la dernière question
    const recolte = new THREE.Group();
    recolte.position.set(CX + 0.95, H, 2.05);
    for (const [x, z] of [[-0.2, 0], [0.18, 0.05], [0, -0.26]]) {
      const sac = new THREE.Group();
      sac.position.set(x, 0, z);
      sac.add(maille(new THREE.CylinderGeometry(0.14, 0.17, 0.32, 12), mat('#C9A46A'), 0, 0.16, 0));
      sac.add(maille(new THREE.ConeGeometry(0.11, 0.12, 12), OR, 0, 0.37, 0));
      recolte.add(sac);
    }
    recolte.visible = false;
    scene.add(recolte);

    // ---------- déroulement : 5 pièces puis la question des redevances
    const TOTAL = PIECES.length + 1;
    let manche = -1, points = 0, premier = true, ouvert = false; let reprises=0;
    const aide = (window.__chateau = { manche: -1, bon: -1, ouvert: false, n: 0, reprises:0, pavage:60 });
    hud.vies(null);
    hud.score(0);
    hud.temps(0);
    hud.consigne('Construis le château fort !');

    const poserQuestion = (texte, choix, bonId, surBon) => {
      premier = true;
      ouvert = true;
      hud.question(texte);
      api.dire(texte);
      const els = api.boutons(choix.map((c, i) => ({
        html: `<span style="font-size:clamp(15px,4.7vw,22px);line-height:1.08;display:block;overflow-wrap:anywhere">${c.bouton}</span>`,
        classe: ['bleu', 'violet', ''][i % 3],
        action: () => repondre(c, i),
      })));
      const repondre = (c, i) => {
        if (!ouvert) return;
        if (c.id === bonId) {
          ouvert = false;
          aide.ouvert = false;
          if (premier) { points++; hud.score(points); }
          hud.bandeau(premier ? 'Bravo !' : 'C\'est ça !', '#2E8B57', 1000);
          api.jouer('Clapping_Run', { boucle: false, puis: 'Idle_11' });
          surBon();
        } else {
          if (!premier && els[i].disabled) return;
          premier = false;
          aide.reprises=++reprises;
          els[i].disabled = true;
          els[i].style.opacity = '0.35';
          els[i].setAttribute('aria-label', c.bouton+' — déjà essayé');
          hud.bandeau('Pas tout à fait…', '#7754BC', 1000);
          api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
          const phrase = `${c.c_est} Essaie encore !`;
          hud.question(phrase);
          api.dire(phrase);
          api.apres(3.2, () => { if (ouvert) hud.question(texte); });
        }
      };
      aide.manche = manche;
      aide.bon = choix.findIndex((c) => c.id === bonId);
      aide.n = choix.length;
      aide.ouvert = true;
    };

    const suivante = () => {
      manche++;
      hud.temps(manche / TOTAL);
      if (manche < PIECES.length) {
        hud.consigne('Château fort : '+manche+' / '+PIECES.length+' pièces construites');
        const p = PIECES[manche];
        const autres = api.melanger(PIECES.filter((q) => q !== p)).slice(0, 2);
        const choix = api.melanger([p, ...autres]);
        poserQuestion(p.question, choix, p.id, async () => {
          hud.question(p.c_est);
          api.dire(p.c_est);
          api.boutons([]);
          await construire(p.id);
          await api.attendre(1.4);
          suivante();
        });
      } else if (manche === PIECES.length) {
        recolte.visible = true;
        recolte.scale.setScalar(0.01);
        api.tween(recolte.scale, { x: 1, y: 1, z: 1 }, 0.5, 'rebond');
        hud.consigne('Le château est construit !');
        poserQuestion(FINALE.question, api.melanger(FINALE.choix), FINALE.bon, async () => {
          const t = 'Oui, ce sont les redevances ! Les paysans font aussi des corvées. En échange, le seigneur doit les protéger.';
          hud.question(t);
          api.dire(t);
          api.boutons([]);
          api.etinceler(recolte.position.clone().add(new THREE.Vector3(0, 0.5, 0)));
          await api.attendre(4.5);
          finir();
        });
      }
    };

    const finir = () => {
      hud.temps(1);
      hud.question(IDEE);
      api.jouer('Victory_Cheer');
      hud.bandeau('Château construit !', '#2E8B57', 1600);
      const etoiles = points >= TOTAL ? 3 : points >= TOTAL - 2 ? 2 : 1;
      const s = points > 1 ? 's' : '';
      api.terminer(etoiles, `Ton château fort est construit ! ${points} bonne${s} réponse${s} du premier coup sur ${TOTAL}. ${IDEE}`);
    };

    api.boutons([]);
    hud.question(CONSIGNE);
    api.dire(CONSIGNE);
    api.apres(5.5, suivante);

    let t = 0;
    return (dt) => {
      t += dt;
      if (flamme) flamme.rotation.y = Math.sin(t * 3) * 0.35;
    };
  },
};
