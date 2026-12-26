// jeux/pizzeria-fractions.js
// Jeu — La pizzeria des fractions (maths, après la leçon 141 « Les fractions d'un tout »).
// Un animal commande une fraction de pizza (1/2, 1/4, 3/4, 1/3, 2/3, 3/8…). La pizza est coupée en parts égales.
// L'enfant touche des parts pour les choisir (elles se soulèvent), puis appuie sur « Servir ».
// La réponse est calculée par le code : k parts sur n sont justes si k/n = la fraction commandée
// (2 parts sur 4 sont donc acceptées pour 1/2). Une erreur est expliquée, l'enfant réessaie ; après
// deux essais, Renardeau montre la solution. Pas de chrono, pas de vies.
// La pizza, la table et le four sont dessinés en code ; les clients sont des animaux officiels.

const ORDRES = [
  { a: 1, b: 2, n: 2, ecrit: '1/2', mot: 'un demi', dit: 'la moitié de la pizza, un demi', fait: 'Coupée en 2 parts égales, chaque part est un demi.' },
  { a: 1, b: 4, n: 4, ecrit: '1/4', mot: 'un quart', dit: 'un quart de la pizza', fait: "Coupée en 4 parts égales, chaque part est un quart. Un quart est plus petit qu'un demi !" },
  { a: 3, b: 4, n: 4, ecrit: '3/4', mot: 'trois quarts', dit: 'trois quarts de la pizza', fait: '3 parts sur 4, ce sont trois quarts de la pizza.' },
  { a: 1, b: 3, n: 3, ecrit: '1/3', mot: 'un tiers', dit: 'un tiers de la pizza', fait: 'Coupée en 3 parts égales, chaque part est un tiers.' },
  { a: 1, b: 2, n: 4, ecrit: '1/2', mot: 'un demi', dit: 'la moitié de la pizza, un demi', fait: "2 quarts, c'est la moitié de la pizza : un demi." },
  { a: 3, b: 8, n: 8, ecrit: '3/8', mot: 'trois huitièmes', dit: 'trois huitièmes de la pizza', fait: '3 parts sur 8, ce sont trois huitièmes. Plus on coupe de parts, plus elles sont petites.' },
  { a: 2, b: 3, n: 3, ecrit: '2/3', mot: 'deux tiers', dit: 'deux tiers de la pizza', fait: '2 parts sur 3, ce sont deux tiers de la pizza.' },
  { a: 1, b: 2, n: 8, ecrit: '1/2', mot: 'un demi', dit: 'la moitié de la pizza, un demi', fait: "4 parts sur 8, c'est aussi la moitié de la pizza !" },
];
const ANIMAUX = [
  { id: 'cochon', nom: 'le cochon' }, { id: 'vache', nom: 'la vache' }, { id: 'mouton', nom: 'le mouton' },
  { id: 'canard', nom: 'le canard' }, { id: 'tortue', nom: 'la tortue' }, { id: 'lion', nom: 'le lion' },
  { id: 'souris', nom: 'la souris' }, { id: 'poule', nom: 'la poule' }, { id: 'loup', nom: 'le loup' },
  { id: 'poussin', nom: 'le poussin' },
];
const IDEE = "Une fraction, c'est une part d'un tout coupé en parts égales. Plus on coupe de parts, plus chaque part est petite.";
const R = 1.45, CX = 0, CZ = 1.5, Y0 = 0.55;

export default {
  id: 'pizzeria-fractions',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    const N = ORDRES.length;
    const maj = (s) => s[0].toUpperCase() + s.slice(1);
    const pl = (k) => (k > 1 ? 'parts' : 'part');

    api.foret(false);
    api.cadrer({ debout: [[0, 5.4, 7.0], [0, 1.0, 0.4]], couche: [[0, 4.2, 7.8], [0, 1.0, 0.4]] });

    // ---------- décor : terrasse, table, planche à pizza, petit four en briques
    const terrasse = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshLambertMaterial({ color: '#F3E3C3' }));
    terrasse.rotation.set(-Math.PI / 2, 0, 0);
    terrasse.position.set(0, 0.01, 0);
    terrasse.receiveShadow = true;
    scene.add(terrasse);
    const table = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.55, 0.5, 40), new THREE.MeshLambertMaterial({ color: '#FFF8EC' }));
    table.position.set(CX, 0.25, CZ);
    table.castShadow = table.receiveShadow = true;
    const planche = new THREE.Mesh(new THREE.CylinderGeometry(1.58, 1.58, 0.05, 48), new THREE.MeshLambertMaterial({ color: '#B7793F' }));
    planche.position.set(CX, 0.525, CZ);
    planche.receiveShadow = true;
    scene.add(table, planche);
    const four = new THREE.Group();
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#B5523B' }));
    dome.castShadow = true;
    const bouche = new THREE.Mesh(new THREE.CircleGeometry(0.45, 20, 0, Math.PI), new THREE.MeshBasicMaterial({ color: '#23324A' }));
    bouche.position.set(0, 0.02, 0.99);
    const cheminee = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.7, 12), new THREE.MeshLambertMaterial({ color: '#8A3E2C' }));
    cheminee.position.set(0.3, 1.1, -0.2);
    four.add(dome, bouche, cheminee);
    four.position.set(-0.9, 0, -4.4);
    four.scale.setScalar(0.9);
    scene.add(four);
    // Façade de four : petits carreaux de mosaïque autour du comptoir.
    const mosaique=new THREE.Group();
    for(let i=0;i<10;i++){const a=(i/9-.5)*Math.PI;const m=new THREE.Mesh(new THREE.BoxGeometry(.22,.07,.07),new THREE.MeshLambertMaterial({color:i%2?'#e7d8bd':'#c36e52'}));m.position.set(CX+Math.sin(a)*1.66,.51,CZ+Math.cos(a)*1.66);m.rotation.y=a;mosaique.add(m);}scene.add(mosaique);

    // ---------- Renardeau le pizzaiolo, et deux clients (animaux officiels)
    renard.groupe.position.set(-1.45, 0, -0.9);
    renard.groupe.rotation.set(0, 0.35, 0);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    const deux = api.melanger(ANIMAUX).slice(0, 2);
    const places = [
      { pos: [1.45, 0, -0.6], taille: 1.1, tourne: -0.35 },
      { pos: [0.15, 0, -2.2], taille: 1.0, tourne: 0 },
    ];
    const amis = await Promise.all(deux.map((a, i) => api.animal(a.id, { taille: places[i].taille, position: places[i].pos, tourne: places[i].tourne, toucher: false }).catch(() => null)));
    const clients = deux.map((a, i) => ({ ...a, ami: amis[i], pos: places[i].pos }));

    // ---------- la pizza : n parts égales (des secteurs de cylindre), chacune dans son groupe
    const geoSalami = new THREE.CylinderGeometry(0.12, 0.12, 0.03, 16);
    const matSalami = new THREE.MeshLambertMaterial({ color: '#C0392B' });
    let parts = [];
    const construire = (n) => {
      for (const p of parts) scene.remove(p.g);
      parts = [];
      const pas = (Math.PI * 2) / n;
      const segs = Math.max(8, Math.round(64 / n));
      for (let i = 0; i < n; i++) {
        const debut = i * pas, mil = debut + pas / 2;
        const g = new THREE.Group();
        const pate = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.1, segs, 1, false, debut, pas), new THREE.MeshLambertMaterial({ color: '#D9984A', side: THREE.DoubleSide }));
        pate.position.set(0, 0.05, 0);
        pate.castShadow = true;
        const fromage = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.88, R * 0.88, 0.04, segs, 1, false, debut, pas), new THREE.MeshLambertMaterial({ color: '#F6CF5C', side: THREE.DoubleSide }));
        fromage.position.set(0, 0.115, 0);
        g.add(pate, fromage);
        const k = n <= 3 ? 3 : n === 4 ? 2 : 1;
        for (let j = 0; j < k; j++) {
          const t = debut + (pas * (j + 1)) / (k + 1);
          const r = R * (k === 1 ? 0.58 : j % 2 ? 0.42 : 0.68);
          const s = new THREE.Mesh(geoSalami, matSalami);
          s.position.set(Math.sin(t) * r, 0.145, Math.cos(t) * r);
          g.add(s);
        }
        const dx = Math.sin(mil), dz = Math.cos(mil);
        g.position.set(CX + dx * 0.03, Y0, CZ + dz * 0.03);
        g.scale.setScalar(0.01);
        scene.add(g);
        api.tween(g.scale, { x: 1, y: 1, z: 1 }, 0.45, 'rebond');
        parts.push({ g, fromage, dx, dz, mil, choisie: false });
      }
    };
    /** Une part choisie se soulève et s'écarte du centre. */
    const marquer = (p, oui) => {
      p.choisie = oui;
      const e = oui ? 0.2 : 0.03;
      api.tween(p.g.position, { x: CX + p.dx * e, y: Y0 + (oui ? 0.18 : 0), z: CZ + p.dz * e }, 0.22, 'sortie');
      p.fromage.material.color.set(oui ? '#FFE9A0' : '#F6CF5C');
    };

    let manche = -1, juste = 0, erreurs = 0, ouvert = false, fini = false, ordre = null,indices=0,indiceDonne=false;
    const choisies = () => parts.filter((p) => p.choisie).length;
    const ecran = (v) => {
      camera.updateMatrixWorld();
      const p = v.clone().project(camera);
      return [Math.round(((p.x + 1) / 2) * innerWidth), Math.round(((1 - p.y) / 2) * innerHeight)];
    };
    const exposer = () => {
      window.__pizzeria = {
        ouvert, fini, manche,
        n: parts.length,
        attendu: ordre ? (ordre.a * parts.length) / ordre.b : 0,
        choisies: choisies(),indices,mosaique:mosaique.children.length,
        etats: parts.map((p) => p.choisie),
        points: parts.map((p) => ecran(new THREE.Vector3(CX + Math.sin(p.mil) * R * 0.55, Y0 + 0.13, CZ + Math.cos(p.mil) * R * 0.55))),
      };
    };
    const majConsigne = () => {
      const k = choisies();
      hud.consigne(`Pizza ${manche + 1}/${N} · ${k}/${parts.length} sélectionnées`);
    };
    const texteCommande = () => `${maj(clients[manche % 2].nom)} veut ${ordre.ecrit} de la pizza. Elle est coupée en ${ordre.n} parts égales.`;

    // ---------- toucher une part : lancer de rayon sur les parts, sinon angle sur le plan de la pizza
    const rayon = new THREE.Raycaster();
    const viser = (x, y) => {
      rayon.setFromCamera(new THREE.Vector2((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1), camera);
      const hits = rayon.intersectObjects(parts.map((p) => p.g), true);
      if (hits.length) {
        const i = parts.findIndex((p) => { let o = hits[0].object; while (o) { if (o === p.g) return true; o = o.parent; } return false; });
        if (i >= 0) return i;
      }
      const pt = rayon.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -(Y0 + 0.12)), new THREE.Vector3());
      if (!pt || !parts.length) return -1;
      const dx = pt.x - CX, dz = pt.z - CZ;
      if (Math.hypot(dx, dz) > R * 1.15) return -1;
      let t = Math.atan2(dx, dz);
      if (t < 0) t += Math.PI * 2;
      return Math.floor(t / ((Math.PI * 2) / parts.length)) % parts.length;
    };
    const basculer = (i) => {
      const p = parts[i];
      if (!p) return;
      marquer(p, !p.choisie);
      majConsigne();
      exposer();
    };
    const toile = document.getElementById('scene');
    let appui = null;
    toile.addEventListener('pointerdown', (e) => { appui = [e.clientX, e.clientY]; });
    toile.addEventListener('pointercancel', () => { appui = null; });
    toile.addEventListener('pointerup', (e) => {
      if (!appui) return;
      const loin = Math.hypot(e.clientX - appui[0], e.clientY - appui[1]) > 30;
      appui = null;
      if (loin || !ouvert || fini || api.etat.enPause || api.etat.fini) return;
      const i = viser(e.clientX, e.clientY);
      if (i >= 0) basculer(i);
    });

    // ---------- déroulé
    const finir = () => {
      fini = true;
      ouvert = false;
      exposer();
      hud.question(null);
      hud.consigne('');
      api.boutons([]);
      for (const c of clients) c.ami?.jouer('Danse');
      api.jouer(juste >= 4 ? 'Victory_Cheer' : 'Motivational_Cheer');
      const s = juste > 1 ? 's' : '';
      api.terminer(juste >= 7 ? 3 : juste >= 4 ? 2 : 1, `${juste} pizza${s} servie${s} du premier coup ! Une fraction, ce sont des parts égales d'un tout.`);
    };

    const nouvelle = () => {
      manche++;indiceDonne=false;
      if (manche >= N) return finir();
      erreurs = 0;
      ordre = tirage[manche];
      const c = clients[manche % 2];
      construire(ordre.n);
      c.ami?.jouer('Coucou');
      hud.question(texteCommande());
      api.dire(`${maj(c.nom)} veut ${ordre.dit}.`);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      majConsigne();
      api.apres(0.6, () => { ouvert = true; exposer(); });
    };

    const reussir = (aide) => {
      const c = clients[manche % 2];
      if (!aide && erreurs === 0) hud.score(++juste);
      hud.temps((manche + 1) / N);
      hud.bandeau(aide ? 'Voilà !' : erreurs === 0 ? 'Bravo !' : 'Bien joué !', '#2E8B57', 1000);
      hud.question(`${ordre.ecrit} : ${ordre.fait}`);
      api.dire(`${aide ? 'Voilà.' : 'Bravo !'} ${ordre.fait}`);
      api.jouer(aide ? 'Talk_with_Right_Hand_Open' : 'Agree_Gesture', { boucle: false, puis: 'Idle_11' });
      c.ami?.reagir(true);
      // les parts servies volent jusqu'au client
      const [x, , z] = c.pos;
      const servies = parts.filter((p) => p.choisie);
      parts = parts.filter((p) => !p.choisie);
      for (const p of servies) {
        api.tween(p.g.position, { x, y: 1.3, z: z + 0.5 }, 0.7, 'entreeSortie').then(() => scene.remove(p.g));
        api.tween(p.g.scale, { x: 0.3, y: 0.3, z: 0.3 }, 0.7, 'sortie');
      }
      api.apres(0.7, () => api.etinceler(new THREE.Vector3(x, 1.3, z + 0.4)));
      exposer();
      api.apres(aide ? 4.5 : 4, nouvelle);
    };

    const servir = () => {
      if (!ouvert || fini) return;
      const n = parts.length, k = choisies(), besoin = (ordre.a * n) / ordre.b;
      if (k === 0) {
        hud.bandeau('Touche des parts !', '#2864B7', 1000);
        api.dire("Touche d'abord des parts de pizza.");
        return;
      }
      ouvert = false;
      exposer();
      if (k * ordre.b === ordre.a * n) return reussir(false);
      // erreur : on explique, sans moquerie, puis on réessaie
      erreurs++;
      const peu = k < besoin;
      clients[manche % 2].ami?.reagir(false);
      api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
      hud.bandeau(peu ? 'Pas assez de parts' : 'Trop de parts', '#C0392B', 1800);
      hud.question(`Tu as servi ${k} ${pl(k)} sur ${n}. Pour ${ordre.ecrit}, il en faut ${besoin} sur ${n}.`);
      api.dire(`${peu ? 'Il en manque un peu.' : 'Il y en a un peu trop.'} Tu as servi ${k} ${pl(k)} sur ${n}. Pour ${ordre.mot}, il en faut ${besoin} sur ${n}.`);
      api.apres(4, () => {
        if (fini) return;
        if (erreurs >= 2) {
          parts.forEach((p, i) => { if (p.choisie !== i < besoin) marquer(p, i < besoin); });
          majConsigne();
          hud.question(`Regarde : ${besoin} ${pl(besoin)} sur ${n}, c'est ${ordre.ecrit}.`);
          api.dire(`Regarde : ${besoin} ${pl(besoin)} sur ${n}, c'est ${ordre.mot}.`);
          api.apres(1.6, () => reussir(true));
        } else {
          parts.forEach((p) => { if (p.choisie) marquer(p, false); });
          hud.question(texteCommande());
          majConsigne();
          api.apres(0.3, () => { ouvert = true; exposer(); });
        }
      });
    };

    const effacer = () => {
      if (!ouvert || fini) return;
      parts.forEach((p) => { if (p.choisie) marquer(p, false); });
      majConsigne();
      exposer();
    };

    const indice=()=>{if(!ouvert||indiceDonne)return;indiceDonne=true;indices++;const besoin=ordre.a*parts.length/ordre.b;hud.question(`Indice : partage en ${ordre.b} groupes égaux, prends ${ordre.a} groupe(s) : ${besoin} parts.`);api.dire(`Partage en ${ordre.b} groupes égaux et prends ${ordre.a} groupe. Cela fait ${besoin} parts.`);exposer();};
    api.boutons([
      { html:'<span style="font-size:17px">🍕 Servir</span>', classe: 'vert texte', action: servir, touche: 'Enter' },
      { html: '<span style="font-size:17px">↺ Effacer</span>', classe: 'bleu texte', action: effacer, touche: 'Backspace' },
      {html:'<span style="font-size:17px">Indice</span>',classe:'texte violet',action:indice},
    ]);

    const tirage = [ORDRES[0], ...api.melanger(ORDRES.slice(1))];
    hud.score(0);
    hud.temps(0);
    hud.consigne('La pizzeria des fractions');
    hud.question(IDEE);
    api.dire(`Bienvenue à la pizzeria ! ${IDEE}`);
    construire(4);
    exposer();
    api.apres(6, nouvelle);

    let t = 0;
    return (dt) => {
      t += dt;
      if (t > 0.25) { t = 0; if (ouvert) exposer(); }
    };
  },
};
