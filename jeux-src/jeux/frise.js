// Jeu — La frise magique : les cinq grandes périodes de l'histoire (convention en Europe), rangées dans l'ordre.
// Une longue frise est posée au sol devant Renardeau, avec cinq cases : à gauche le plus ancien, à droite le plus récent.
// Cinq cartes-objets flottent dans le désordre ; l'enfant touche une carte, puis sa case sur la frise.
// Trois manches : 1) les cartes portent le nom de la période ; 2) ce sont les cases qui le portent ; 3) sans aide.
// Les illustrations sont des fichiers de l'application (/images/periode-*.webp) ; une couleur de secours les remplace
// si le chargement échoue. La frise, les cadres et les écritures sont dessinés en code.
const PERIODES = [
  {
    id: 'prehistoire', nom: 'Préhistoire', le: 'la Préhistoire', objet: 'L\'outil de pierre taillée', secours: '#B7A27E',
    fait: 'La Préhistoire commence il y a environ 3 millions d\'années.',
  },
  {
    id: 'antiquite', nom: 'Antiquité', le: 'l\'Antiquité', objet: 'L\'amphore', secours: '#D98B5F',
    fait: 'L\'Antiquité commence avec l\'écriture.',
  },
  {
    id: 'moyen-age', nom: 'Moyen Âge', le: 'le Moyen Âge', objet: 'Le château fort', secours: '#8C93A8',
    fait: 'Le Moyen Âge va de l\'an 476 à l\'an 1492.',
  },
  {
    id: 'temps-modernes', nom: 'Temps modernes', le: 'les Temps modernes', objet: 'La caravelle', secours: '#5E9BC9', pluriel: true,
    fait: 'Les Temps modernes vont de 1492 à 1789.',
  },
  {
    id: 'contemporaine', nom: 'Époque contemporaine', le: 'l\'époque contemporaine', objet: 'La locomotive à vapeur', secours: '#6F7F73',
    fait: 'L\'époque contemporaine va de 1789 à nos jours.',
  },
];
const MANCHES = [
  { carteNom: true, caseNom: false, consigne: 'Manche 1 / 3 — avec les noms',
    texte: 'Touche une carte, puis sa place sur la frise. La plus ancienne va à gauche !' },
  { carteNom: false, caseNom: true, consigne: 'Manche 2 / 3 — noms sur la frise',
    texte: 'Les noms sont sur la frise. Range chaque objet dans sa période !' },
  { carteNom: false, caseNom: false, consigne: 'Manche 3 / 3 — sans aide !',
    texte: 'Sans les noms, maintenant ! Du plus ancien au plus récent.' },
];
const TOTAL = PERIODES.length * MANCHES.length; // 15 cartes à placer
const CONSIGNE = 'Sur une frise, le temps va de gauche à droite : le plus ancien à gauche, le plus récent à droite. Range les cinq grandes périodes !';
const nb = (t) => t.replace(/ ([:!?])/g, '\u00a0$1'); // pas de « : » ou « ! » seul en début de ligne
const majuscule = (t) => t[0].toUpperCase() + t.slice(1);
const cEst = (p) => (p.pluriel ? 'ce sont' : 'c\'est');

export default {
  id: 'frise',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    scene.fog=null;scene.background=new THREE.Color('#eae4d7');
    const sol=new THREE.Mesh(new THREE.PlaneGeometry(25,25),new THREE.MeshLambertMaterial({color:'#bca47d'}));sol.rotation.x=-Math.PI/2;sol.receiveShadow=true;scene.add(sol);
    const planches=new THREE.InstancedMesh(new THREE.BoxGeometry(15,.012,.028),new THREE.MeshLambertMaterial({color:'#967f63'}),24);
    const pm=new THREE.Matrix4();for(let i=0;i<24;i++) planches.setMatrixAt(i,pm.makeTranslation(0,.01,-3+i*.55));scene.add(planches);
    api.cadrer({ debout: [[0, 5.75, 11.8], [0, 2.6, 0]], couche: [[0, 5.2, 12.5], [0, 2.4, 0]] });
    // Galerie d'histoire en bois : fond sobre, niche centrale et
    // corniche en pierre, les véritables illustrations restent visibles.
    const mur=new THREE.Mesh(new THREE.BoxGeometry(16,10,.18),new THREE.MeshLambertMaterial({color:'#e4ddc9'}));mur.position.set(0,5,-2.8);scene.add(mur);
    const bois=new THREE.MeshLambertMaterial({color:'#b69a72'});
    for(const y of [.27,2.1,4.2,6.2]){const r=new THREE.Mesh(new THREE.BoxGeometry(12,.11,.24),bois);r.position.set(0,y,-2.65);scene.add(r);}
    for(const x of [-3.65,3.65]){const p=new THREE.Mesh(new THREE.BoxGeometry(.24,6.4,.28),bois);p.position.set(x,3.2,-2.65);scene.add(p);}
    renard.groupe.position.set(1.85, 0, 0.5);
    renard.groupe.scale.setScalar(1.2);
    api.jouer('Wave_One_Hand');

    try { await document.fonts.load('800 80px Baloo2'); } catch (e) { /* police par défaut */ }
    /** Texte écrit en code sur une toile ; la taille de la police s'adapte à la largeur. */
    const ecriture = (lignes, l, h, couleur = '#23324A', taille = 110, ajuster = true) => {
      const c = document.createElement('canvas');
      c.width = l; c.height = h;
      const g = c.getContext('2d');
      g.fillStyle = couleur;
      g.textAlign = 'center'; g.textBaseline = 'middle';
      let t = taille;
      const police = () => `800 ${t}px Baloo2, system-ui, sans-serif`;
      g.font = police();
      const largeur = () => Math.max(...lignes.map((x) => g.measureText(x).width));
      if (ajuster) {
        while (t > 20 && largeur() > l * 0.92) { t -= 4; g.font = police(); }
      }
      const pas = Math.min(t * 1.05, h / lignes.length);
      lignes.forEach((x, i) => g.fillText(x, l / 2, h / 2 + (i - (lignes.length - 1) / 2) * pas + t * 0.06));
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      return new THREE.MeshBasicMaterial({ map: tex, transparent: true });
    };

    /** La plus grande taille de police qui fait tenir toutes les étiquettes (même taille pour toutes). */
    const tailleCommune = (etiquettes, l, h, taille) => {
      const g = document.createElement('canvas').getContext('2d');
      let t = taille;
      const tient = () => etiquettes.every((lignes) => {
        g.font = `800 ${t}px Baloo2, system-ui, sans-serif`;
        return Math.max(...lignes.map((x) => g.measureText(x).width)) <= l * 0.92 && lignes.length * t * 1.05 <= h;
      });
      while (t > 20 && !tient()) t -= 2;
      return t;
    };
    const LIGNES_CASE = [['Préhistoire'], ['Antiquité'], ['Moyen', 'Âge'], ['Temps', 'modernes'], ['Époque', 'contem-', 'poraine']];
    const LIGNES_CARTE = [['Préhistoire'], ['Antiquité'], ['Moyen Âge'], ['Temps modernes'], ['Époque', 'contemporaine']];
    const T_CASE = tailleCommune(LIGNES_CASE, 400, 300, 120);
    const T_CARTE = tailleCommune(LIGNES_CARTE, 720, 230, 110);

    // ---------- les cinq illustrations (carrées, rognées si besoin), couleur unie de secours
    const images = await Promise.all(PERIODES.map((p) => new Promise((ok) => {
      const m = new THREE.MeshBasicMaterial({ color: p.secours });
      new THREE.TextureLoader().load(`/images/periode-${p.id}.webp`, (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 4;
        const r = t.image.width / t.image.height;
        if (r > 1) { t.repeat.set(1 / r, 1); t.offset.set((1 - 1 / r) / 2, 0); } else { t.repeat.set(1, r); t.offset.set(0, (1 - r) / 2); }
        m.map = t;
        m.color.set('#ffffff');
        m.needsUpdate = true;
        ok(m);
      }, undefined, () => ok(m));
    })));

    // ---------- la frise : un long ruban posé au sol, incliné vers l'enfant, avec cinq cases
    const INCLINAISON = 1.0; // radians : le ruban est presque couché
    const PAS = 1.0, LCASE = 0.9, HCASE = 1.1, YCASE = 0.16;
    const frise = new THREE.Group();
    frise.position.set(0, 0.47, 2.75);
    frise.rotation.x = -INCLINAISON;
    scene.add(frise);
    const ruban = new THREE.Mesh(new THREE.BoxGeometry(5.3, 1.72, 0.1), new THREE.MeshLambertMaterial({ color: '#FFF8EC' }));
    ruban.position.z = -0.05;
    ruban.castShadow = true;
    ruban.receiveShadow = true;
    const liseres = [0.86, -0.86].map((y) => {
      const l = new THREE.Mesh(new THREE.BoxGeometry(5.3, 0.07, 0.11), new THREE.MeshLambertMaterial({ color: '#E8731A' }));
      l.position.set(0, y, -0.045);
      return l;
    });
    frise.add(ruban, ...liseres);
    // la flèche du temps, sous les cases : « avant » à gauche, « après » à droite
    const fleche = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.07), new THREE.MeshBasicMaterial({ color: '#7754BC' }));
    fleche.position.set(0.1, -0.62, 0.006);
    const pointe = new THREE.Mesh(new THREE.CircleGeometry(0.13, 3), new THREE.MeshBasicMaterial({ color: '#7754BC' }));
    pointe.position.set(1.66, -0.62, 0.006);
    const avant = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.3), ecriture(['avant'], 400, 120, '#7754BC'));
    avant.position.set(-2.05, -0.62, 0.006);
    const apres = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.3), ecriture(['après'], 400, 120, '#7754BC'));
    apres.position.set(2.15, -0.62, 0.006);
    frise.add(fleche, pointe, avant, apres);
    // les cases (à toucher) et le nom de leur période (manche 2)
    const cases = PERIODES.map((p, k) => {
      const x = (k - 2) * PAS;
      const fond = new THREE.Mesh(new THREE.BoxGeometry(LCASE, HCASE, 0.04), new THREE.MeshLambertMaterial({ color: '#F6E3C2' }));
      fond.position.set(x, YCASE, 0.02);
      const nom = new THREE.Mesh(new THREE.PlaneGeometry(LCASE * 0.92, LCASE * 0.92 * 0.75), ecriture(LIGNES_CASE[k], 400, 300, '#1F5B45', T_CASE, false));
      nom.position.set(x, YCASE, 0.045);
      const numero=new THREE.Mesh(new THREE.PlaneGeometry(.23,.23),ecriture([String(k+1)],96,96,'#7754bc',85));numero.position.set(x,YCASE+.43,.05);
      frise.add(fond, nom,numero);
      api.touchable(fond, () => poser(k));
      return { x, fond, nom, carte: null };
    });
    frise.updateMatrixWorld(true);
    const centreCase = (k, dz = 0.07) => frise.localToWorld(new THREE.Vector3(cases[k].x, YCASE, dz));

    // ---------- les cartes-objets : image carrée, bandeau du bas pour le nom de la période
    const LI = 1.3, BORD = 0.09, BAS = 0.42, EP = 0.08;
    const LC = LI + 2 * BORD, HC = LI + BORD + BAS;
    const ECHELLE_CASE = Math.min((LCASE - 0.06) / LC, (HCASE - 0.06) / HC);
    const cartes = PERIODES.map((p, k) => {
      const g = new THREE.Group();
      const cadre = new THREE.Mesh(new THREE.BoxGeometry(LC + 0.12, HC + 0.12, EP * 0.6), new THREE.MeshLambertMaterial({ color: '#E8731A' }));
      cadre.position.z = -EP * 0.4;
      const carton = new THREE.Mesh(new THREE.BoxGeometry(LC, HC, EP), new THREE.MeshLambertMaterial({ color: '#FFF8EC' }));
      const image = new THREE.Mesh(new THREE.PlaneGeometry(LI, LI), images[k]);
      image.position.set(0, (BAS - BORD) / 2, EP / 2 + 0.005);
      const nom = new THREE.Mesh(new THREE.PlaneGeometry(LI, LI * 230 / 720), ecriture(LIGNES_CARTE[k], 720, 230, '#23324A', T_CARTE, false));
      nom.position.set(0, -HC / 2 + BAS / 2, EP / 2 + 0.006);
      g.add(cadre, carton, image, nom);
      scene.add(g);
      api.touchable(g, () => choisir(k));
      return { k, g, cadre, nom, place: null, posee: false, base: new THREE.Vector3() };
    });
    // les places des cartes en attente : trois en haut, deux en bas à gauche (Renardeau est en bas à droite)
    const PLACES = [[-1.9, 4.78], [0, 4.78], [1.9, 4.78], [-1.9, 2.62], [0, 2.62]];
    const S = 1.1; // taille des cartes en attente

    hud.consigne('La frise magique');
    hud.question(nb(CONSIGNE));
    hud.temps(0);
    api.dire(CONSIGNE);
    api.jouer('Talk_with_Hands_Open');

    let manche = -1, juste = 0, places = 0, ouvert = false, choisie = null, coup = 0, reprises=0;
    const erreursCarte=new Set();
    const ecran = (v) => { const p = v.clone().project(camera); return [Math.round(((p.x + 1) / 2) * innerWidth), Math.round(((1 - p.y) / 2) * innerHeight)]; };
    // pour le scénario de test : où toucher, quelle carte va où
    const exposer = () => {
      window.__frise = {
        ouvert, manche, coup, choisie, reprises, decor:'galerie-histoire',
        cartes: cartes.map((c) => ({ periode: c.k, posee: c.posee, point: ecran(c.g.position) })),
        cases: cases.map((c, k) => ({ libre: !c.carte, point: ecran(centreCase(k, 0)) })),
      };
    };
    const dire = (t) => api.dire(t.replace(/\u00a0/g, ' '));

    const couleurCadre = (c) => c.cadre.material.color.set(c.posee ? '#2E8B57' : choisie === c.k ? '#F2B33D' : '#E8731A');

    /** Ranger une carte dans une case de la frise (vol en arc). */
    const ranger = async (c, k) => {
      c.posee = true;
      cases[k].fond.material.color.set('#F6E3C2');
      cases[k].carte = c;
      api.intouchable(c.g);
      couleurCadre(c);
      const cible = centreCase(k);
      const p = c.g.position;
      await Promise.all([
        api.tween(p, { x: cible.x, z: cible.z }, 0.55, 'entreeSortie'),
        api.tween(p, { y: Math.max(p.y, cible.y) + 0.8 }, 0.27, 'sortie').then(() => api.tween(p, { y: cible.y }, 0.28, 'entreeSortie')),
        api.tween(c.g.scale, { x: ECHELLE_CASE, y: ECHELLE_CASE, z: ECHELLE_CASE }, 0.55, 'entreeSortie'),
        api.tween(c.g.rotation, { x: -INCLINAISON, z: 0 }, 0.55, 'entreeSortie'),
      ]);
      api.etinceler(cible);
    };

    const rouvrir = () => {
      if (places % PERIODES.length === 0) return finManche();
      ouvert = true;
      coup++;
      hud.consigne(`${MANCHES[manche].consigne}`);
      api.jouer('Idle_11');
      exposer();
    };

    const choisir = (k) => {
      if (!ouvert || cartes[k].posee) return;
      const avant = choisie;
      choisie = k;
      cartes.forEach(couleurCadre);
      for (const c of cartes) {
        if (c.posee) continue;
        const s = c.k === k ? S * 1.1 : S;
        api.tween(c.g.scale, { x: s, y: s, z: s }, 0.25, 'rebond');
        api.tween(c.g.position, { z: c.k === k ? 0.5 : 0 }, 0.25, 'sortie');
      }
      if (avant === null) api.jouer('Listening_Gesture', { boucle: false, puis: 'Idle_11' });
      hud.consigne('Touche sa place sur la frise ⬇️');
      exposer();
    };

    const poser = (k) => {
      if (!ouvert || cases[k].carte) return;
      if (choisie === null) { hud.bandeau('Touche d\'abord une carte', '#2864B7', 1300); return; }
      const c = cartes[choisie];
      const p = PERIODES[c.k];
      ouvert = false;
      choisie = null;
      hud.consigne(MANCHES[manche].consigne);
      if (c.k === k) {
        places++;hud.temps(places / TOTAL);
        if(!erreursCarte.has(c.k)) hud.score(++juste);else reprises++;
        hud.bandeau('Bravo !', '#2E8B57', 900);
        hud.question(nb(`Oui ! ${p.fait}`));
        dire(p.fait);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        ranger(c, k).catch(() => {});
        exposer();
        api.apres(3.6, rouvrir);
      } else {
        // l'erreur est expliquée par la période voisine, puis la carte va d'elle-même à sa vraie place
        const voisine = k < c.k ? `après ${PERIODES[c.k - 1].le}` : `avant ${PERIODES[c.k + 1].le}`;
        const texte = `${p.objet}, ${cEst(p)} ${p.le}, ${voisine}.`;
        hud.bandeau('Pas tout à fait…', '#C0392B', 1100);
        hud.question(nb(texte));
        dire(texte);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        cases[k].fond.material.color.set('#E9A196');
        api.apres(1.3, () => cases[k].fond.material.color.set('#F6E3C2'));
        api.tween(c.g.rotation, { z: 0.12 }, 0.1).then(() => api.tween(c.g.rotation, { z: -0.12 }, 0.14)).then(() => api.tween(c.g.rotation, { z: 0 }, 0.1));
        exposer();
        if(!erreursCarte.has(c.k)){
          erreursCarte.add(c.k);
          api.apres(3.2,()=>{choisie=c.k;ouvert=true;cartes.forEach(couleurCadre);cases[c.k].fond.material.color.set('#eed58b');hud.consigne('Réessaie : touche la case dorée.');exposer();});
        }else{
          places++;hud.temps(places/TOTAL);
          api.apres(3.2,()=>ranger(c,c.k));api.apres(5.0,rouvrir);
        }
      }
    };

    const finManche = async () => {
      hud.bandeau('Frise complète !', '#7754BC', 1500);
      const liste = PERIODES.map((p) => p.nom).join(', ');
      hud.question(nb(`${liste} : du plus ancien au plus récent !`));
      dire(`${PERIODES.map((p) => p.nom).slice(0, 4).join(', ')}, et l'époque contemporaine !`);
      api.jouer('Clapping_Run', { boucle: false, puis: 'Idle_11' });
      // les cases s'illuminent une à une, de gauche à droite : le temps passe
      for (let k = 0; k < cases.length; k++) {
        api.apres(0.3 + k * 0.35, () => api.etinceler(centreCase(k, 0.3), '#7754BC'));
      }
      await api.attendre(4.4);
      if (manche + 1 < MANCHES.length) nouvelleManche().catch(() => {});
      else finir();
    };

    const nouvelleManche = async () => {
      manche++;
      const m = MANCHES[manche];
      choisie = null;erreursCarte.clear();
      // les cartes s'envolent de la frise et reviennent en l'air, dans un nouveau désordre
      let ordre = api.melanger([0, 1, 2, 3, 4]);
      if (ordre.every((v, i) => v === i)) ordre = [2, 4, 0, 3, 1];
      for (const c of cases) { c.carte = null; c.nom.visible = m.caseNom; }
      await Promise.all(cartes.map(async (c, i) => {
        const [x, y] = PLACES[ordre.indexOf(i)];
        c.place = ordre.indexOf(i);
        c.base.set(x, y, 0);
        c.posee = false;
        c.nom.visible = m.carteNom;
        couleurCadre(c);
        api.touchable(c.g, () => choisir(c.k));
        await api.attendre(i * 0.07);
        await Promise.all([
          api.tween(c.g.position, { x, y, z: 0 }, 0.6, 'entreeSortie'),
          api.tween(c.g.scale, { x: S, y: S, z: S }, 0.6, 'entreeSortie'),
          api.tween(c.g.rotation, { x: 0, z: [0.03, -0.025, 0.02, -0.03, 0.025][i] }, 0.6, 'entreeSortie'),
        ]);
      }));
      hud.consigne(m.consigne);
      hud.question(nb(m.texte));
      dire(m.texte);
      api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' });
      await api.attendre(manche === 0 ? 0.5 : 1.0);
      ouvert = true;
      coup++;
      exposer();
    };

    const finir = () => {
      hud.question(null);
      hud.consigne('');
      api.jouer(juste >= 9 ? 'Victory_Cheer' : 'Motivational_Cheer');
      const s = juste > 1 ? 's' : '';
      api.terminer(juste >= 13 ? 3 : juste >= 9 ? 2 : 1,
        `${juste} carte${s} bien placée${s} sur ${TOTAL}. Sur la frise, le temps va de gauche à droite, de la Préhistoire à nos jours !`);
    };

    // au départ, les cartes sont cachées, toutes petites, au milieu de la frise : elles en jailliront au début de la manche
    cartes.forEach((c) => { c.g.position.copy(centreCase(2, 0.2)); c.g.scale.setScalar(0.01); c.nom.visible = false; });
    for (const c of cases) c.nom.visible = false;
    api.boutons([{ html: '🔊', classe: 'bleu', action: () => { const q = document.querySelector('#question'); if (q && !q.hidden) dire(q.textContent); }, touche: ' ' }]);
    exposer();
    api.apres(5.5, nouvelleManche);

    // les cartes en attente flottent doucement, comme portées par la magie de la frise
    let t = 0;
    return (dt) => {
      t += dt;
      for (const c of cartes) if (!c.posee && c.place !== null && ouvert) c.g.position.y = c.base.y + Math.sin(t * 1.4 + c.k * 1.7) * 0.05;
    };
  },
};
