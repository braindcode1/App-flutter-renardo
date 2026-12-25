// jeux/cartable-demain.js
// Jeu — Le cartable de demain (apprendre à apprendre, leçon 362 « Je prépare mon cartable »).
// Le soir, l'emploi du temps du lendemain est affiché au mur, en images. Quatre affaires sont posées sur le tapis.
// L'enfant touche celles qui vont dans le cartable, laisse le reste, puis appuie sur « C'est prêt ».
// Une affaire inutile touchée ou un oubli : l'erreur est expliquée, puis on continue. Pas de chrono, pas de vies.
// Tout ce qui est attendu est calculé par le code à partir de l'emploi du temps.
// Modèles : Renardeau, objets officiels (crayon, voiture, domino, bille), objet animé « cartable » (décor seulement).
// Livres, cahier, sac de sport, gomme, règle, tableau et chambre sont dessinés en code avec des formes simples.

const N = 6;
const MATIERES = ['maths', 'lecture', 'sport'];
// Les emplois du temps de la partie ; « mot » : un mot à faire signer dans le cahier de liaison.
const MANCHES = [
  { matieres: ['maths', 'lecture'] },
  { matieres: ['lecture', 'sport'] },
  { matieres: ['maths', 'sport'], mot: true },
  { trousse: true },
  { matieres: ['maths', 'lecture', 'sport'] },
  { matieres: ['lecture'], mot: true },
];
const JOUETS = ['voiture', 'domino', 'bille'];
const TROUSSE = ['crayon', 'gomme', 'regle'];

const AFF = {
  maths: { nom: 'le fichier de maths', court: 'maths', case: 'Maths', couleur: '#2864B7', titre: 'MATHS', icone: 'maths', forme: 'livre', dims: [0.64, 0.84, 0.14] },
  lecture: { nom: 'le livre de lecture', court: 'lecture', case: 'Lecture', couleur: '#C0392B', titre: 'LECTURE', icone: 'lecture', forme: 'livre', dims: [0.64, 0.84, 0.16] },
  sport: { nom: 'la tenue de sport', court: 'sport', case: 'Sport', couleur: '#2E8B57', titre: 'SPORT', icone: 'sport', forme: 'sac' },
  liaison: { nom: 'le cahier de liaison', case: 'Mot à signer', couleur: '#E8731A', titre: 'LIAISON', icone: 'mot', forme: 'livre', dims: [0.6, 0.8, 0.06] },
  crayon: { nom: 'le crayon', case: 'Crayon', couleur: '#7754BC', icone: 'crayon', forme: 'officiel' },
  gomme: { nom: 'la gomme', case: 'Gomme', couleur: '#2864B7', icone: 'gomme', forme: 'gomme' },
  regle: { nom: 'la règle', case: 'Règle', couleur: '#C0392B', icone: 'regle', forme: 'regle' },
  voiture: { nom: 'la petite voiture', forme: 'officiel', jouet: true },
  domino: { nom: 'le domino', forme: 'officiel', jouet: true },
  bille: { nom: 'la bille', forme: 'officiel', jouet: true },
};

const IDEE = "Le soir, au calme, je prépare mon cartable. Je regarde l'emploi du temps et je ne prends que ce qui sert demain.";
const BRAVO = ["Tout y est ! Ce qui ne sert pas reste à la maison.", 'Cartable prêt, et léger pour ton dos !', "Bravo, rien d'oublié pour demain !"];

const nb = (t) => t.replace(/ ([:!?;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
const maj1 = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const liste = (t) => (t.length === 1 ? t[0] : `${t.slice(0, -1).join(', ')} et ${t[t.length - 1]}`);

function arrondi(x, X, Y, W, H, r) {
  x.beginPath();
  x.moveTo(X + r, Y);
  x.arcTo(X + W, Y, X + W, Y + H, r);
  x.arcTo(X + W, Y + H, X, Y + H, r);
  x.arcTo(X, Y + H, X, Y, r);
  x.arcTo(X, Y, X + W, Y, r);
  x.closePath();
}

/** Petites images dessinées en code (blanches sur la couleur de la matière). */
function icone(x, type, cx, cy, s) {
  x.save();
  x.translate(cx, cy);
  x.fillStyle = '#FFFFFF';
  x.strokeStyle = '#23324A';
  x.lineJoin = 'round';
  x.lineCap = 'round';
  x.lineWidth = Math.max(2, s * 0.03);
  if (type === 'maths') {
    x.font = `800 ${Math.round(s * 0.5)}px sans-serif`;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText('1+2', 0, s * 0.03);
  } else if (type === 'lecture') {
    for (const k of [-1, 1]) {
      x.fillStyle = '#FFFFFF';
      x.beginPath();
      x.moveTo(0, -s * 0.26);
      x.quadraticCurveTo(k * s * 0.22, -s * 0.36, k * s * 0.46, -s * 0.28);
      x.lineTo(k * s * 0.46, s * 0.3);
      x.quadraticCurveTo(k * s * 0.22, s * 0.22, 0, s * 0.32);
      x.closePath();
      x.fill();
      x.strokeStyle = 'rgba(35,50,74,0.55)';
      for (let j = 0; j < 3; j++) {
        x.beginPath();
        x.moveTo(k * s * 0.09, -s * 0.12 + j * s * 0.13);
        x.lineTo(k * s * 0.37, -s * 0.15 + j * s * 0.13);
        x.stroke();
      }
    }
  } else if (type === 'sport') {
    x.beginPath();
    x.moveTo(-s * 0.16, -s * 0.36);
    x.lineTo(-s * 0.46, -s * 0.2);
    x.lineTo(-s * 0.34, s * 0.02);
    x.lineTo(-s * 0.24, -s * 0.05);
    x.lineTo(-s * 0.24, s * 0.38);
    x.lineTo(s * 0.24, s * 0.38);
    x.lineTo(s * 0.24, -s * 0.05);
    x.lineTo(s * 0.34, s * 0.02);
    x.lineTo(s * 0.46, -s * 0.2);
    x.lineTo(s * 0.16, -s * 0.36);
    x.quadraticCurveTo(0, -s * 0.2, -s * 0.16, -s * 0.36);
    x.closePath();
    x.fill();
  } else if (type === 'mot') {
    x.fillRect(-s * 0.42, -s * 0.28, s * 0.84, s * 0.56);
    x.strokeRect(-s * 0.42, -s * 0.28, s * 0.84, s * 0.56);
    x.beginPath();
    x.moveTo(-s * 0.42, -s * 0.28);
    x.lineTo(0, s * 0.06);
    x.lineTo(s * 0.42, -s * 0.28);
    x.stroke();
  } else if (type === 'crayon') {
    x.rotate(-0.5);
    x.fillStyle = '#F2B33D';
    x.fillRect(-s * 0.4, -s * 0.09, s * 0.6, s * 0.18);
    x.strokeRect(-s * 0.4, -s * 0.09, s * 0.6, s * 0.18);
    x.fillStyle = '#F1D9A7';
    x.beginPath();
    x.moveTo(s * 0.2, -s * 0.09);
    x.lineTo(s * 0.46, 0);
    x.lineTo(s * 0.2, s * 0.09);
    x.closePath();
    x.fill();
    x.stroke();
    x.fillStyle = '#23324A';
    x.beginPath();
    x.moveTo(s * 0.38, -s * 0.03);
    x.lineTo(s * 0.46, 0);
    x.lineTo(s * 0.38, s * 0.03);
    x.closePath();
    x.fill();
    x.fillStyle = '#F4A6B8';
    x.fillRect(-s * 0.5, -s * 0.09, s * 0.1, s * 0.18);
    x.strokeRect(-s * 0.5, -s * 0.09, s * 0.1, s * 0.18);
  } else if (type === 'gomme') {
    x.fillStyle = '#F4A6B8';
    x.fillRect(-s * 0.4, -s * 0.17, s * 0.42, s * 0.34);
    x.fillStyle = '#FFFFFF';
    x.fillRect(s * 0.02, -s * 0.19, s * 0.38, s * 0.38);
    x.strokeRect(-s * 0.4, -s * 0.17, s * 0.8, s * 0.34);
  } else if (type === 'regle') {
    x.rotate(-0.35);
    x.fillStyle = '#F2B33D';
    x.fillRect(-s * 0.48, -s * 0.11, s * 0.96, s * 0.22);
    x.strokeRect(-s * 0.48, -s * 0.11, s * 0.96, s * 0.22);
    for (let i = 0; i <= 10; i++) {
      const px = -s * 0.42 + i * s * 0.084;
      x.beginPath();
      x.moveTo(px, -s * 0.11);
      x.lineTo(px, -s * 0.11 + (i % 5 === 0 ? s * 0.12 : s * 0.06));
      x.stroke();
    }
  }
  x.restore();
}

export default {
  id: 'cartable-demain',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    scene.fog=null;scene.background=new THREE.Color('#F6E9D2');
    api.cadrer({ debout: [[0, 2.4, 10.5], [0, 1.9, 0]], couche: [[0, 2.8, 11], [0, 2.0, 0]] });

    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
    const texture = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

    // ---------- la chambre, le soir : mur, plancher, plinthe, tapis
    const mur = new THREE.Mesh(new THREE.PlaneGeometry(18, 12), mat('#F6E9D2'));
    mur.position.set(0, 6, -2.3);
    mur.receiveShadow = true;
    const plancher = new THREE.Mesh(new THREE.PlaneGeometry(18, 14), mat('#D6B48A'));
    plancher.rotation.set(-Math.PI / 2, 0, 0);
    plancher.position.set(0, 0.01, 4.7);
    plancher.receiveShadow = true;
    const plinthe = new THREE.Mesh(new THREE.BoxGeometry(18, 0.25, 0.05), mat('#1F5B45'));
    plinthe.position.set(0, 0.125, -2.26);
    const tapis = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.02, 1.4), mat('#EBD9B4'));
    tapis.position.set(0, 0.02, 3.6);
    tapis.receiveShadow = true;
    scene.add(mur, plancher, plinthe, tapis);
    const patere=new THREE.Group();
    const l=new THREE.Mesh(new THREE.BoxGeometry(1.2,.12,.08),mat('#967144'));l.position.y=.2;patere.add(l);
    for(const x of [-.42,0,.42]){const a=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.18,8),mat('#e2bd65'));a.rotation.x=Math.PI/2;a.position.set(x,.2,.08);patere.add(a);}patere.position.set(-2.2,1.25,-2.14);scene.add(patere);

    // ---------- l'emploi du temps de demain, au mur (dessiné dans un canvas)
    const toile = document.createElement('canvas');
    toile.width = 1024;
    toile.height = 376;
    const ctx = toile.getContext('2d');
    const texTableau = texture(toile);
    const cadre = new THREE.Mesh(new THREE.BoxGeometry(6.25, 2.45, 0.08), mat('#1F5B45'));
    cadre.position.set(0, 3.2, -2.24);
    const vue = new THREE.Mesh(new THREE.PlaneGeometry(6, 2.2), new THREE.MeshBasicMaterial({ map: texTableau }));
    vue.position.set(0, 3.2, -2.19);
    scene.add(cadre, vue);

    const ecrireTableau = (titre, cases, lignes = []) => {
      const W = 1024, H = 376;
      ctx.fillStyle = '#FFF8EC';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#23324A';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '800 54px sans-serif';
      ctx.fillText(titre, W / 2, 50);
      lignes.forEach((l, i) => { ctx.font = '700 44px sans-serif'; ctx.fillText(l, W / 2, 160 + i * 70); });
      const n = cases.length;
      const w = 280, gap = (W - n * w) / (n + 1);
      cases.forEach((c, i) => {
        const x0 = gap + i * (w + gap);
        arrondi(ctx, x0, 96, w, 266, 28);
        ctx.fillStyle = c.couleur;
        ctx.fill();
        icone(ctx, c.icone, x0 + w / 2, 190, 150);
        let t = 56;
        ctx.font = `800 ${t}px sans-serif`;
        while (t > 30 && ctx.measureText(c.texte).width > w - 24) { t -= 4; ctx.font = `800 ${t}px sans-serif`; }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(c.texte, x0 + w / 2, 318);
      });
      texTableau.needsUpdate = true;
    };

    // ---------- objets officiels (crayon, jouets)
    await api.chargerObjets(['crayon'], 0.72);
    await api.chargerObjets(['voiture'], 0.68);
    await api.chargerObjets(['domino'], 0.55);
    await api.chargerObjets(['bille'], 0.36);

    // couvertures des livres et du sac
    const couvertures = {};
    const couverture = (id, w, h) => {
      const k = `${id}-${w}-${h}`;
      if (couvertures[k]) return couvertures[k];
      const a = AFF[id];
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const x = c.getContext('2d');
      x.fillStyle = a.couleur;
      x.fillRect(0, 0, w, h);
      x.strokeStyle = 'rgba(35,50,74,0.25)';
      x.lineWidth = 10;
      x.strokeRect(5, 5, w - 10, h - 10);
      x.fillStyle = '#FFFFFF';
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      let t = Math.round(Math.min(w * 0.16, h * 0.2));
      x.font = `800 ${t}px sans-serif`;
      while (t > 16 && x.measureText(a.titre).width > w - 30) { t -= 2; x.font = `800 ${t}px sans-serif`; }
      x.fillText(a.titre, w / 2, h * 0.17);
      icone(x, a.icone, w / 2, h * 0.6, Math.min(w * 0.6, h * 0.55));
      couvertures[k] = new THREE.MeshBasicMaterial({ map: texture(c) });
      return couvertures[k];
    };
    const regleTex = (() => {
      const c = document.createElement('canvas');
      c.width = 400;
      c.height = 76;
      const x = c.getContext('2d');
      x.fillStyle = '#F2B33D';
      x.fillRect(0, 0, 400, 76);
      x.strokeStyle = '#23324A';
      x.lineWidth = 3;
      for (let i = 0; i <= 20; i++) {
        const px = 12 + i * 18.8;
        x.beginPath();
        x.moveTo(px, 0);
        x.lineTo(px, i % 5 === 0 ? 34 : 18);
        x.stroke();
      }
      return new THREE.MeshBasicMaterial({ map: texture(c) });
    })();

    /** Fabrique une affaire, posée sur y = 0 et centrée, face à la caméra. */
    const fabriquer = (id) => {
      const g = new THREE.Group();
      const a = AFF[id];
      if (a.forme === 'livre') {
        const [l, h, p] = a.dims;
        const cote = mat(a.couleur), pages = mat('#FFF8EC');
        const m = new THREE.Mesh(new THREE.BoxGeometry(l, h, p), [pages, cote, pages, pages, couverture(id, 256, Math.round((256 * h) / l)), cote]);
        m.position.set(0, h / 2, 0);
        g.add(m);
      } else if (a.forme === 'sac') {
        const corps = mat(a.couleur);
        const m = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.48, 0.34), [corps, corps, corps, corps, couverture(id, 300, 200), corps]);
        m.position.set(0, 0.24, 0);
        const anse = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 8, 24, Math.PI), mat('#1F5B45'));
        anse.position.set(0, 0.48, 0);
        g.add(m, anse);
      } else if (a.forme === 'gomme') {
        const rose = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.24, 0.26), mat('#F4A6B8'));
        rose.position.set(-0.11, 0.12, 0);
        const etui = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.27, 0.29), mat('#2864B7'));
        etui.position.set(0.15, 0.135, 0);
        g.add(rose, etui);
      } else if (a.forme === 'regle') {
        const jaune = mat('#F2B33D');
        const m = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.15, 0.04), [jaune, jaune, jaune, jaune, regleTex, jaune]);
        m.rotation.set(0, 0, 0.25);
        m.position.set(0, 0.18, 0);
        g.add(m);
      } else {
        const o = api.copie(id);
        const t = new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3());
        if (t.z > t.x * 1.2) o.rotation.set(0, Math.PI / 2, 0);
        g.add(o);
      }
      g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
      return g;
    };

    // ---------- Renardeau et le cartable (objet animé : décor qui réagit, jamais une réponse)
    const SAC = new THREE.Vector3(1.8, 0.9, -0.3);
    renard.groupe.position.set(-1.8, 0, -0.3);
    renard.groupe.scale.setScalar(0.75);
    renard.groupe.rotation.set(0, 0.35, 0);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    const ami = await api.objet('cartable', { taille: 1.1, position: [SAC.x, 0, SAC.z], tourne: -0.35, toucher: false });
    if (!ami) {
      const s = new THREE.Group();
      const corps = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.8, 0.38), mat('#E8731A'));
      corps.position.set(0, 0.4, 0);
      const rabat = new THREE.Mesh(new THREE.BoxGeometry(0.87, 0.4, 0.06), mat('#C0392B'));
      rabat.position.set(0, 0.6, 0.21);
      const poignee = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.035, 8, 20, Math.PI), mat('#23324A'));
      poignee.position.set(0, 0.8, 0);
      s.add(corps, rabat, poignee);
      s.traverse((o) => { if (o.isMesh) o.castShadow = true; });
      s.position.set(SAC.x, 0, SAC.z);
      s.rotation.set(0, -0.35, 0);
      scene.add(s);
    }

    // ---------- état de la partie
    const PLACES = [-1.35, -0.45, 0.45, 1.35];
    const Z_OBJETS = 3.6;
    const tirage = [MANCHES[0], ...api.melanger(MANCHES.slice(1))];
    let numJouet = api.hasard(JOUETS.length);
    let manche = -1, juste = 0, erreurs = 0, ouvert = false, fini = false,indices=0,indiceDonne=false;
    let items = [], question = '', voixCourte = '';

    const ecran = (v) => {
      camera.updateMatrixWorld();
      const p = v.clone().project(camera);
      return [Math.round(((p.x + 1) / 2) * innerWidth), Math.round(((1 - p.y) / 2) * innerHeight)];
    };
    const exposer = () => {
      window.__cartableDemain = {
        ouvert, fini, manche,indices,patere:patere.children.length,
        items: items.map((it) => ({
          id: it.id, besoin: it.besoin, dedans: it.dedans,
          point: ecran(new THREE.Box3().setFromObject(it.g).getCenter(new THREE.Vector3())),
        })),
      };
    };

    /** Ce qu'il faut emporter et ce qui reste, calculé à partir de l'emploi du temps (4 affaires en tout). */
    const composer = (def) => {
      const jouet = () => JOUETS[numJouet++ % JOUETS.length];
      if (def.trousse) return { besoin: [...TROUSSE], laisse: [jouet()] };
      const besoin = [...def.matieres, ...(def.mot ? ['liaison'] : [])];
      const absents = api.melanger(MATIERES.filter((m) => !def.matieres.includes(m)));
      const places = 4 - besoin.length;
      const laisse = [];
      if (places >= 2) {
        if (absents.length) laisse.push(absents[0]);
        while (laisse.length < places) laisse.push(jouet());
      } else {
        laisse.push(absents.length ? absents[0] : jouet());
      }
      return { besoin, laisse };
    };

    const vider = () => {
      for (const it of items) { api.intouchable(it.g); scene.remove(it.g); }
      items = [];
    };

    const erreur = (texte) => {
      erreurs++;
      ouvert = false;
      exposer();
      hud.bandeau('Pas tout à fait', '#C0392B', 1600);
      hud.question(nb(texte));
      api.dire(texte);
      api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
      ami?.reagir(false);
      api.apres(4, () => {
        if (fini) return;
        hud.question(nb(question));
        ouvert = true;
        exposer();
      });
    };

    const ranger = (it) => {
      it.dedans = true;
      hud.consigne(`${items.filter(x=>x.besoin&&x.dedans).length}/${items.filter(x=>x.besoin).length} affaires dans le cartable`);
      api.intouchable(it.g);
      exposer();
      const p = it.g.position;
      api.etinceler(new THREE.Vector3(p.x, 0.6, p.z));
      api.tween(p, { y: 1.3 }, 0.25, 'sortie')
        .then(() => {
          api.tween(it.g.scale, { x: 0.25, y: 0.25, z: 0.25 }, 0.45, 'entreeSortie');
          return api.tween(p, { x: SAC.x, y: SAC.y, z: SAC.z }, 0.45, 'entreeSortie');
        })
        .then(() => { it.g.visible = false; ami?.jouer('Gigote'); });
      if (items.every((x) => !x.besoin || x.dedans)) hud.consigne("Tout y est\u00a0? Appuie sur «\u00a0C'est prêt\u00a0».");
    };

    const toucher = (it) => {
      if (!ouvert || it.dedans) return;
      if (it.besoin) { ranger(it); return; }
      // une affaire qui ne sert pas demain : elle bouge un peu et reste sur le tapis
      api.tween(it.g.rotation, { z: 0.25 }, 0.1, 'sortie').then(() => api.tween(it.g.rotation, { z: 0 }, 0.5, 'elastique'));
      const a = AFF[it.id];
      if (a.jouet) erreur(`${maj1(a.nom)} reste à la maison : un cartable léger, c'est meilleur pour le dos.`);
      else erreur(`Demain, il n'y a pas de ${a.court} : ${a.nom} reste à la maison.`);
    };

    const pret = () => {
      if (!ouvert) return;
      const manque = items.find((it) => it.besoin && !it.dedans);
      if (manque) {
        const p = manque.g.position;
        api.tween(p, { y: 0.4 }, 0.2, 'sortie').then(() => api.tween(p, { y: 0 }, 0.4, 'rebond'));
        const a = AFF[manque.id];
        if (manque.id === 'liaison') erreur('Il manque le cahier de liaison : il y a un mot à faire signer.');
        else if (TROUSSE.includes(manque.id)) erreur(`Il manque ${a.nom} : dans la trousse, il faut un crayon taillé, une gomme et une règle.`);
        else erreur(`Il manque ${a.nom} : demain, il y a ${a.court}.`);
        return;
      }
      ouvert = false;
      exposer();
      if (erreurs === 0) hud.score(++juste);
      hud.temps((manche + 1) / N);
      hud.bandeau(erreurs === 0 ? 'Bravo !' : 'Bien joué !', '#2E8B57', 1000);
      // ce qui ne sert pas reste à la maison
      for (const it of items) if (!it.besoin) api.tween(it.g.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.5, 'entreeSortie');
      const phrase = tirage[manche].trousse ? 'Ta trousse est complète, tout est dans le cartable !' : BRAVO[manche % BRAVO.length];
      hud.question(nb(phrase));
      api.dire(phrase);
      api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
      ami?.reagir(true);
      api.apres(3.2, nouvelle);
    };

    const finir = () => {
      fini = true;
      ouvert = false;
      exposer();
      hud.question(null);
      hud.consigne('');
      api.boutons([]);
      hud.temps(1);
      const s = juste > 1 ? 's' : '';
      const phrase = juste === 0
        ? `Tu as préparé ${N} cartables. La veille, je regarde l'emploi du temps et je prends ce qu'il faut !`
        : `${juste} cartable${s} parfait${s} sur ${N}. La veille, je regarde l'emploi du temps et je prends ce qu'il faut !`;
      api.dire(phrase);
      api.jouer(juste >= 3 ? 'Victory_Cheer' : 'Motivational_Cheer', { boucle: false, puis: 'Idle_11' });
      ami?.jouer('Danse');
      api.terminer(juste >= 5 ? 3 : juste >= 3 ? 2 : 1, phrase);
    };

    function nouvelle() {
      manche++;
      vider();
      if (manche >= N) return finir();
      erreurs = 0;indiceDonne=false;
      const def = tirage[manche];
      const { besoin, laisse } = composer(def);
      const ids = api.melanger([...besoin, ...laisse]);
      items = ids.map((id, i) => {
        const g = fabriquer(id);
        g.position.set(PLACES[i], 0, Z_OBJETS);
        g.scale.setScalar(0.01);
        scene.add(g);
        api.tween(g.scale, { x: 1, y: 1, z: 1 }, 0.45, 'rebond');
        const it = { id, g, besoin: besoin.includes(id), dedans: false };
        api.touchable(g, () => toucher(it));
        return it;
      });
      let voix;
      if (def.trousse) {
        ecrireTableau('Ma trousse : je vérifie', TROUSSE.map((k) => ({ icone: AFF[k].icone, texte: AFF[k].case, couleur: AFF[k].couleur })));
        question = 'Vérifie ta trousse : un crayon, une gomme, une règle.';
        voix = 'Je vérifie ma trousse : un crayon taillé, une gomme et une règle. Mets-les dans le cartable.';
      } else {
        const cases = def.matieres.map((k) => ({ icone: AFF[k].icone, texte: AFF[k].case, couleur: AFF[k].couleur }));
        if (def.mot) cases.push({ icone: 'mot', texte: AFF.liaison.case, couleur: AFF.liaison.couleur });
        ecrireTableau('Demain', cases);
        const l = liste(def.matieres.map((k) => AFF[k].court));
        question = `Demain : ${l}${def.mot ? ', et un mot à signer' : ''}.`;
        voix = `Demain, il y a ${l}${def.mot ? ', et un mot à faire signer' : ''}. Mets les bonnes affaires dans le cartable.`;
      }
      if (manche === 0) voix += " Laisse le reste, puis appuie sur C'est prêt.";
      voixCourte = voix;
      hud.consigne(`Cartable ${manche + 1} / ${N} — touche ce qu'il faut`);
      hud.question(nb(question));
      api.dire(voix);
      api.boutons([{html:'<span style="font-size:19px">✔ C’est prêt</span>',classe:'vert texte',action:pret,touche:'Enter'},{html:'<span style="font-size:18px">🔁 Vérifier</span>',classe:'texte bleu',action:()=>{if(!ouvert||indiceDonne)return;indiceDonne=true;indices++;const n=items.filter(x=>x.besoin&&!x.dedans).length;const t=n?`Il reste ${n} affaire${n>1?'s':''} à ranger.`:'Tout est rangé.';hud.question(nb(t+' Relis le tableau.'));api.dire(t+' '+voixCourte);exposer();}}]);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      exposer();
      api.apres(0.6, () => { ouvert = true; exposer(); });
    }

    api.touchable(renard.groupe, () => {
      if (ouvert) { api.dire(voixCourte); api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' }); }
    });

    // ---------- présentation
    api.boutons([]);
    ecrireTableau('Le soir, au calme', [], ["J'ouvre mon emploi du temps", 'et je prépare mon cartable.']);
    hud.consigne('Le soir, je prépare mon cartable.');
    hud.question(nb(IDEE));
    hud.temps(0);
    hud.score(0);
    api.dire(`Le cartable de demain ! ${IDEE}`);
    exposer();
    api.apres(5.5, nouvelle);

    return () => {};
  },
};
