// Jeu — La course de karts : Renardeau pilote un petit kart sur une piste qui tourne, contre trois karts.
// Idée sur l'IA : les adversaires sont pilotés par l'ordinateur, qui suit des règles simples écrites d'avance
// (« reste au milieu de la route », « contourne le champignon »). C'est comme ça qu'on fabrique les concurrents d'un jeu.
// La piste et le podium sont procéduraux ; Riko, ses karts, étoiles et champignons viennent des modèles officiels.
import { modeleOfficiel, toile, cielDegrade, themeHud, hasardLocal } from '../pilotes-visuels.js';
export default {
  id: 'kart',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    themeHud('kart');
    await api.chargerObjets(['etoile', 'champignon'], 0.8);

    // ---------- la piste : une route dont le milieu se déplace à gauche et à droite (cx), 3 tours de 270 m
    const TOUR = 270, TOURS = 3, FIN = TOUR * TOURS, LARGEUR = 4.8, DEMI = LARGEUR / 2;
    const K = (2 * Math.PI) / TOUR;
    const lisse = (t) => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u); };
    // ligne droite au départ (les 30 premiers mètres de la course), puis des virages qui se répètent à chaque tour
    const cx = (s) => lisse(s / 30) * (2.8 * Math.sin(3 * K * s) + 0.9 * Math.sin(5 * K * s));
    const pente = (s) => cx(s + 0.5) - cx(s - 0.5);

    // forêt du moteur (herbe + sapins), sans son chemin droit : les sapins sont replacés le long de la piste
    const avant = new Set(scene.children);
    api.foret(false);
    scene.background = cielDegrade(THREE, '#71b7e5', '#d2f3fc', [[0.74, 0.1, 0.45, 'rgba(255,244,184,.65)']]);
    scene.fog = new THREE.Fog('#c5eaf4', 26, 64);
    // Le moteur fusionne maintenant chaque arbre en UN Mesh à couleurs de
    // sommets (l'ancienne recherche isGroup ne trouvait plus aucun sapin).
    const sapins = scene.children.filter((o) => !avant.has(o) && o.isMesh && o.geometry?.attributes?.color && Math.abs(o.position.x) > DEMI)
      .map((o) => ({ o, cote: Math.sign(o.position.x) || 1, marge: DEMI + 3.3 + (Math.abs(o.position.x) - 3.6) }));
    const prairie = scene.children.find(o => !avant.has(o) && o.isMesh && o.geometry?.type === 'PlaneGeometry');
    if (prairie) prairie.material.color.set('#81b964');
    for (const o of scene.children) if (o.isDirectionalLight) { o.color.set('#fff3c9'); o.intensity = 2.35; }

    const PAS = 1.3, N = 52, ARRIERE = 10;
    const plat = (geo, mat, y) => { const m = new THREE.Mesh(geo, mat); m.position.y = y; m.frustumCulled = false; m.receiveShadow = true; scene.add(m); return m; };
    const geoRoute = new THREE.BufferGeometry();
    const posRoute = new Float32Array((N + 1) * 6);
    const idx = [];
    for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    geoRoute.setIndex(idx);
    geoRoute.setAttribute('position', new THREE.BufferAttribute(posRoute, 3));
    geoRoute.setAttribute('normal', new THREE.BufferAttribute(new Float32Array((N + 1) * 6).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
    const uvRoute = new Float32Array((N + 1) * 4);
    geoRoute.setAttribute('uv', new THREE.BufferAttribute(uvRoute, 2).setUsage(THREE.DynamicDrawUsage));
    // Granulat doux de l'asphalte : texture locale minuscule, sans aucun téléchargement.
    const textureRoute = toile(THREE, 96, 96, (g, w, h) => {
      g.fillStyle = '#46546a'; g.fillRect(0, 0, w, h);
      const r = hasardLocal(120); for (let i=0;i<1000;i++) {
        g.fillStyle = i % 2 ? 'rgba(180,198,219,.07)' : 'rgba(24,35,49,.09)';
        const t=.5+r()*1.7;g.fillRect(r()*w,r()*h,t,t);
      }
    });
    textureRoute.wrapS = textureRoute.wrapT = THREE.RepeatWrapping;
    plat(geoRoute, new THREE.MeshLambertMaterial({ map: textureRoute }), 0.02);
    // bordures orange et crème, un carré sur deux
    const geoBord = new THREE.BufferGeometry();
    const posBord = new Float32Array(N * 2 * 18), coulBord = new Float32Array(N * 2 * 18);
    geoBord.setAttribute('position', new THREE.BufferAttribute(posBord, 3));
    geoBord.setAttribute('color', new THREE.BufferAttribute(coulBord, 3));
    plat(geoBord, new THREE.MeshBasicMaterial({ vertexColors: true }), 0.03);
    const C1 = new THREE.Color('#E8731A'), C2 = new THREE.Color('#FFF8EC');
    // Balises réfléchissantes : 32 supports sont regroupés en deux InstancedMesh.
    const NBALISE = 32, support = new THREE.InstancedMesh(new THREE.BoxGeometry(.14,.72,.14), new THREE.MeshLambertMaterial({color:'#fff8ec'}), NBALISE);
    const reflecteur = new THREE.InstancedMesh(new THREE.BoxGeometry(.19,.24,.18), new THREE.MeshLambertMaterial({color:'#e8731a'}),NBALISE);
    support.frustumCulled=reflecteur.frustumCulled=false;scene.add(support,reflecteur);const matrice=new THREE.Matrix4();
    // Panneaux directionnels avant chaque virage : la flèche suit le vrai tracé,
    // les petites haies délimitent la prairie sans cacher les étoiles.
    const textureFleche=toile(THREE,128,96,(g,w,h)=>{
      g.fillStyle='#fff8dc';g.fillRect(0,0,w,h);g.lineWidth=7;g.strokeStyle='#e8731a';g.strokeRect(4,4,w-8,h-8);
      g.fillStyle='#23324a';g.beginPath();g.moveTo(20,40);g.lineTo(72,40);g.lineTo(72,22);g.lineTo(110,48);g.lineTo(72,74);g.lineTo(72,56);g.lineTo(20,56);g.closePath();g.fill();
    });
    const panneauMat=new THREE.MeshBasicMaterial({map:textureFleche,side:THREE.DoubleSide});
    const poteauMat=new THREE.MeshLambertMaterial({color:'#3c5a5a'});
    const panneaux=Array.from({length:6},()=>{
      const g=new THREE.Group(), p=new THREE.Mesh(new THREE.CylinderGeometry(.055,.075,1.15,8),poteauMat);
      p.position.y=.575;
      const fl=new THREE.Mesh(new THREE.PlaneGeometry(.83,.62),panneauMat);fl.position.y=1.28;
      g.add(p,fl);scene.add(g);return {g,fl};
    });
    const haies=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),new THREE.MeshLambertMaterial({color:'#477e51'}),48);
    haies.frustumCulled=false;scene.add(haies);
    const transformHaie=new THREE.Object3D();
    // pointillés du milieu
    const traits = [];
    for (let i = 0; i < 18; i++) {
      const t = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 1.5), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8 }));
      t.rotation.order = 'YXZ';
      t.rotation.x = -Math.PI / 2;
      t.position.y = 0.04;
      scene.add(t);
      traits.push(t);
    }
    // ligne d'arrivée à damier + portique (dessinés en code)
    const damier = (col, lig) => {
      const c = document.createElement('canvas');
      c.width = col * 16; c.height = lig * 16;
      const g = c.getContext('2d');
      for (let x = 0; x < col; x++) for (let y = 0; y < lig; y++) { g.fillStyle = (x + y) % 2 ? '#23324A' : '#FFF8EC'; g.fillRect(x * 16, y * 16, 16, 16); }
      const t = new THREE.CanvasTexture(c);
      t.magFilter = THREE.NearestFilter;
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    };
    const arrivee = new THREE.Group(), portique = new THREE.Group();
    arrivee.add(portique);
    const ligne = new THREE.Mesh(new THREE.PlaneGeometry(LARGEUR, 1.2), new THREE.MeshBasicMaterial({ map: damier(12, 3) }));
    ligne.rotation.x = -Math.PI / 2;
    ligne.position.y = 0.05;
    arrivee.add(ligne);
    for (const c of [-1, 1]) {
      const poteau = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 6.6, 10), new THREE.MeshLambertMaterial({ color: '#23324A' }));
      poteau.position.set(c * (DEMI + 1.1), 3.3, 0);
      portique.add(poteau);
    }
    const banniere = new THREE.Mesh(new THREE.BoxGeometry(LARGEUR + 2.5, 0.9, 0.12), new THREE.MeshBasicMaterial({ map: damier(16, 2) }));
    banniere.position.y = 6.2;
    portique.add(banniere);
    scene.add(arrivee);

    // ---------- repli des karts, dessinés en code si un fichier officiel manque
    const boite = (l, h, p, couleur, x, y, z, parent) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(l, h, p), new THREE.MeshLambertMaterial({ color: couleur }));
      m.position.set(x, y, z);
      m.castShadow = true;
      parent.add(m);
      return m;
    };
    function kart(couleur, casque) {
      const g = new THREE.Group(), corps = new THREE.Group();
      g.add(corps);
      boite(1.0, 0.2, 1.9, couleur, 0, 0.3, 0, corps);          // plancher
      boite(0.62, 0.24, 0.6, couleur, 0, 0.42, -0.85, corps);    // nez
      boite(1.24, 0.08, 0.26, '#23324A', 0, 0.34, -1.12, corps); // pare-chocs avant
      boite(0.14, 0.34, 1.0, couleur, -0.5, 0.52, 0.18, corps);  // flancs
      boite(0.14, 0.34, 1.0, couleur, 0.5, 0.52, 0.18, corps);
      boite(0.9, 0.46, 0.14, '#23324A', 0, 0.6, 0.74, corps);    // dossier du siège
      boite(1.2, 0.07, 0.3, couleur, 0, 0.66, 1.08, corps);       // aileron arrière, bas : il ne cache pas le pilote
      boite(0.08, 0.2, 0.08, '#23324A', -0.42, 0.53, 1.04, corps);
      boite(0.08, 0.2, 0.08, '#23324A', 0.42, 0.53, 1.04, corps);
      const colonne = boite(0.06, 0.06, 0.42, '#23324A', 0, 0.66, -0.48, corps);
      colonne.rotation.x = 0.6;
      const volant = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.045, 8, 18), new THREE.MeshLambertMaterial({ color: '#23324A' }));
      volant.position.set(0, 0.8, -0.3);
      volant.rotation.x = -0.6;
      corps.add(volant);
      boite(0.34, 0.04, 0.04, '#FFF8EC', 0, 0, 0, volant);
      const roues = [];
      const pneu = new THREE.CylinderGeometry(0.27, 0.27, 0.24, 16), jante = new THREE.CylinderGeometry(0.13, 0.13, 0.26, 10);
      for (const [x, z] of [[-0.68, -0.66], [0.68, -0.66], [-0.7, 0.62], [0.7, 0.62]]) {
        const pivot = new THREE.Group(), roue = new THREE.Group();
        pivot.position.set(x, 0.27, z);
        const p = new THREE.Mesh(pneu, new THREE.MeshLambertMaterial({ color: '#23324A' }));
        p.rotation.z = Math.PI / 2;
        p.castShadow = true;
        const j = new THREE.Mesh(jante, new THREE.MeshLambertMaterial({ color: '#FFF8EC' }));
        j.rotation.z = Math.PI / 2;
        roue.add(p, j);
        boite(0.27, 0.42, 0.07, '#F2B33D', 0, 0, 0, roue);       // rayon doré : on voit la roue tourner
        pivot.add(roue);
        g.add(pivot);
        roues.push({ pivot, roue, avant: z < 0 });
      }
      if (casque) {
        // simple casque rond posé sur le siège : pas de personnage
        const c = new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 14), new THREE.MeshLambertMaterial({ color: '#FFF8EC' }));
        c.position.set(0, 0.98, 0.3);
        c.castShadow = true;
        corps.add(c);
        boite(0.5, 0.12, 0.3, '#23324A', 0, 1.02, 0.12, corps);   // visière
        boite(0.1, 0.05, 0.62, couleur, 0, 1.3, 0.3, corps);      // bande de couleur
      }
      scene.add(g);
      return { g, corps, roues, volant };
    }
    async function kartOfficiel(fichier, couleur, casque, rotation) {
      const anime = await modeleOfficiel(THREE, fichier, 2.3, { emprise:true, rotation });
      if (!anime) return {...kart(couleur, casque), officiel:false};
      const g = new THREE.Group(), corps=new THREE.Group();
      g.add(corps);corps.add(anime.groupe);scene.add(g);anime.jouer('Repos');
      return {g,corps,roues:[],volant:null,anime,officiel:true};
    }
    const moi = await kartOfficiel('circuit/kart-renardeau','#E8731A',false,Math.PI);
    // Riko conserve son vrai modèle, orienté vers le sens de course.
    moi.corps.add(renard.groupe);
    renard.groupe.scale.setScalar(moi.officiel ? 0.80 : 0.90);
    renard.groupe.position.set(0, moi.officiel ? 0.15 : 0.02, 0.30);
    renard.groupe.rotation.y = Math.PI;
    api.jouer('Idle_11');

    // ---------- adversaires : pilotés par l'ordinateur avec des règles simples
    const REGLE = { milieu: 2.6, detour: 1.5 };
    const rivaux = await Promise.all([
      { nom: 'bleu', couleur: '#2864B7', fichier:'aventure/kart-eau', d: 9, voie: -1.0, vmax: 10.4 },
      { nom: 'violet', couleur: '#7754BC', fichier:'aventure/kart-nuage', d: 6, voie: 1.0, vmax: 9.4 },
      { nom: 'jaune', couleur: '#F2B33D', fichier:'aventure/kart-feu', d: 3, voie: -0.9, vmax: 8.2 },
    ].map(async (r) => ({ ...r, ...await kartOfficiel(r.fichier,r.couleur,true,-Math.PI/2), off: r.voie, v: 0, lat: 0 })));

    // ---------- étoiles et champignons, écrits d'avance (le même parcours à chaque partie, en miroir au 2e tour)
    const MOTIF = [['E', 0], ['E', -1.2], ['M', 1.4, -1.1], ['E', 1.2], ['E', 0], ['M', -1.4, 1.1], ['E', -1.2], ['M', 0, 1.5],
      ['E', 1.2], ['E', 0], ['M', 1.4, -1.1], ['E', -1.2], ['E', 0], ['M', -1.4, 1.1], ['E', 1.2], ['E', 0]];
    const choses = [];
    const poser = (etoile, s, off) => {
      const o = api.copie(etoile ? 'etoile' : 'champignon');
      o.visible = false;
      scene.add(o);
      choses.push({ o, etoile, s, off, pris: false });
    };
    for (let t = 0; t < TOURS; t++) {
      MOTIF.forEach(([genre, off, offEtoile], i) => {
        const s = t * TOUR + 32 + i * 14.5, m = t === 1 ? -1 : 1;
        if (genre === 'E') poser(true, s, off * m);
        else { poser(false, s, off * m); poser(true, s, offEtoile * m); }
      });
    }
    choses.sort((a, b) => a.s - b.s);
    const champignons = choses.filter((c) => !c.etoile);

    // ---------- commandes : deux gros boutons maintenus (ou les flèches du clavier, ou le doigt sur la moitié de l'écran)
    const appuis = new Map();
    const lacher = (cle) => appuis.delete(cle);
    const [bG, bD] = api.boutons([{ html: '◀', action: () => {} }, { html: '▶', action: () => {} }]);
    bG.setAttribute('aria-label','Tourner à gauche'); bD.setAttribute('aria-label','Tourner à droite');
    const ecoutes = [];
    const ecouter = (cible, type, fn) => { cible.addEventListener(type, fn); ecoutes.push([cible, type, fn]); };
    [[bG, -1], [bD, 1]].forEach(([b, sens]) => {
      b.style.touchAction = 'none';
      ecouter(b, 'pointerdown', (e) => { appuis.set(`b${e.pointerId}`, sens); });
      for (const t of ['pointerup', 'pointercancel', 'pointerleave']) ecouter(b, t, (e) => lacher(`b${e.pointerId}`));
    });
    ecouter(document, 'pointerdown', (e) => { if (!e.target.closest || !e.target.closest('button')) appuis.set(`e${e.pointerId}`, e.clientX < innerWidth / 2 ? -1 : 1); });
    for (const t of ['pointerup', 'pointercancel']) ecouter(document, t, (e) => lacher(`e${e.pointerId}`));
    ecouter(window, 'keydown', (e) => { if (e.key === 'ArrowLeft') appuis.set('kG', -1); if (e.key === 'ArrowRight') appuis.set('kD', 1); });
    ecouter(window, 'keyup', (e) => { if (e.key === 'ArrowLeft') lacher('kG'); if (e.key === 'ArrowRight') lacher('kD'); });
    ecouter(window, 'blur', () => appuis.clear());
    const volantVoulu = () => { let s = 0; for (const v of appuis.values()) s += v; return Math.max(-1, Math.min(1, s)); };

    // ---------- état de la course
    const V_ROUTE = 11, V_HERBE = 6.5, V_TURBO = 14;
    let d = 0, x = 0.9, v = 0, vx = 0, turbo = 0, toupie = 0, protege = 0, score = 0, tour = 1, herbe = false, tEtincelle = 0, cap = 0, temps = 0, conseil = 0;
    let camX = x, visX = 0, sansCommande = 0;
    const RANGS = ['1er', '2e', '3e', '4e'];
    const place = () => 1 + rivaux.filter((r) => r.d > d).length;
    const CONSIGNE = 'Reste sur la route ! Attrape les étoiles.';
    hud.consigne(CONSIGNE);
    hud.temps(1);
    api.dire("Dans cette course, les autres karts sont pilotés par l'ordinateur. Il suit des règles simples, comme : reste au milieu de la route. C'est comme ça qu'on fabrique les concurrents d'un jeu. Appuie sur les grosses flèches pour tourner, et reste sur la route !");
    const aide = (window.__kart = { x: 0, centre: 0, objets: [], place: 4, tour: 1, d: 0, champignons: 0, herbe: 0, temps: 0, assistances: 0, visuels: { officiels: [moi,...rivaux].filter(k=>k.officiel).length, sapins:sapins.length, panneaux:panneaux.length, haies:haies.count } });

    function finir() {
      for (const [c, t, f] of ecoutes) c.removeEventListener(t, f);
      api.boutons([]);
      aide.temps = temps; aide.place = place();
      const rang = place();
      const ordre = [{ moi: true, d: d + 1e-3 }, ...rivaux].sort((a, b) => b.d - a.d);
      for (const c of choses) c.o.visible = false;
      moi.g.visible = false;
      portique.visible = false;
      // podium dessiné en code, au milieu de la route, juste après la ligne
      const X = cx(d), Z = -4.5;
      const marches = [[0, 0.95, '#F2B33D'], [-1.3, 0.65, '#2864B7'], [1.3, 0.42, '#7754BC']];
      const chiffre = (n) => {
        const c = document.createElement('canvas');
        c.width = c.height = 64;
        const g = c.getContext('2d');
        g.fillStyle = '#FFF8EC'; g.beginPath(); g.arc(32, 32, 28, 0, 7); g.fill();
        g.fillStyle = '#23324A'; g.font = 'bold 44px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), 32, 35);
        const t = new THREE.CanvasTexture(c);
        t.colorSpace = THREE.SRGBColorSpace;
        return t;
      };
      marches.forEach(([mx, h, couleur], i) => {
        const m = boite(1.3, h, 1.3, couleur, X + mx, h / 2, Z, scene);
        m.receiveShadow = true;
        const n = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.36), new THREE.MeshBasicMaterial({ map: chiffre(i + 1), transparent: true }));
        n.position.set(X + mx, h / 2 + 0.02, Z + 0.66);
        scene.add(n);
      });
      scene.add(renard.groupe);
      renard.groupe.scale.setScalar(1);
      renard.groupe.rotation.set(0, 0, 0);
      ordre.forEach((c, i) => {
        const sur = marches[i];
        if (c.moi) {
          if (sur) renard.groupe.position.set(X + sur[0], sur[1], Z);
          else renard.groupe.position.set(X + 2.5, 0, Z + 0.6); // 4e : à côté du podium, il fête quand même la fin de la course
        } else if (sur) {
          c.g.position.set(X + sur[0], sur[1], Z);
          c.g.rotation.set(0, Math.PI, 0);
          c.g.scale.setScalar(0.62);
          c.g.visible = true;
        } else c.g.visible = false;
      });
      api.jouer(rang <= 3 ? 'Victory_Cheer' : 'Motivational_Cheer');
      const cX = X + (rang > 3 ? 0.45 : 0), recul = rang > 3 ? 1.3 : 0;
      api.cadrer({ debout: [[cX, 3.3 + recul * 0.2, 5.6 + recul], [cX, 1.35, Z]], couche: [[cX, 2.6, 3.4 + recul], [cX, 1.4, Z]] });
      for (let i = 0; i < 4; i++) api.apres(i * 0.35, () => api.etinceler(new THREE.Vector3(X + (i % 2 ? 1.2 : -1.2), 2.6, Z + 0.5), i % 2 ? '#E8731A' : '#F2B33D'));
      hud.jauge(`Arrivée ! Tu es ${RANGS[rang - 1]} sur 4.`, 1);
      hud.consigne(rang === 1 ? 'Bravo, tu as gagné la course !' : rang <= 3 ? 'Bravo, tu es sur le podium !' : 'Bravo, tu as fini la course !');
      hud.bandeau(rang === 1 ? 'Gagné !' : 'Arrivée !', '#1F5B45', 1800);
      const s = score > 1 ? 's' : '';
      api.terminer(rang === 1 ? 3 : rang === 2 ? 2 : 1,
        `Tu finis ${RANGS[rang - 1]} avec ${score} étoile${s} ! Les autres karts étaient pilotés par l'ordinateur, avec des règles simples.`);
    }

    // un petit pas de course (0,02 s) : même si l'image saccade, on ne traverse rien sans le voir
    function pas(dt) {
      temps += dt;
      turbo -= dt; protege -= dt; toupie -= dt; conseil -= dt;
      const ecart = x - cx(d);
      herbe = Math.abs(ecart) > DEMI + 0.15;
      if (herbe) aide.herbe += dt;
      const vVoulue = toupie > 0 ? 3 : herbe ? V_HERBE : turbo > 0 ? V_TURBO : V_ROUTE;
      v += Math.max(-14 * dt, Math.min(6 * dt, vVoulue - v));
      // le kart suit à moitié le virage tout seul ; l'enfant fait le reste avec les flèches
      const commande=volantVoulu();
      sansCommande=commande===0?sansCommande+dt:0;
      // Assistance douce uniquement si le kart est sorti de la route et que
      // l'enfant a relâché les commandes : jamais de collecte automatique.
      const secours=herbe && sansCommande>.65 ? Math.max(-2.8,Math.min(2.8,-ecart*1.35)) : 0;
      if(secours) aide.assistances+=dt;
      const vxVoulue = commande * 5.6 + 0.5 * pente(d) * v + secours;
      vx += (vxVoulue - vx) * Math.min(1, dt * 9);
      x += vx * dt;
      d += v * dt;
      const c = cx(d), limite = DEMI + 1.6;                       // on ne se perd jamais dans la forêt
      x = Math.max(c - limite, Math.min(c + limite, x));

      // adversaires : règle 1 « reste au milieu de la route (dans ta voie) », règle 2 « contourne le champignon »,
      // règle 3 « ne pars pas trop loin devant, ne reste pas trop loin derrière »
      for (const r of rivaux) {
        let voulu = r.voie;
        for (const m of champignons) {
          const dans = m.s - r.d;
          if (dans > 0 && dans < 14 && Math.abs(m.off - r.off) < 1.25) { voulu = m.off + (r.voie >= m.off ? REGLE.detour : -REGLE.detour); break; }
        }
        voulu = Math.max(-1.9, Math.min(1.9, voulu));
        r.lat = Math.max(-REGLE.milieu, Math.min(REGLE.milieu, (voulu - r.off) * 3));
        r.off += r.lat * dt;
        const avance = r.d - d;
        const cible = avance > 18 ? r.vmax * 0.86 : avance < -22 ? 12.8 : r.vmax;
        r.v += Math.max(-8 * dt, Math.min(5 * dt, cible - r.v));
        r.d += r.v * dt;
        // on se pousse doucement sur le côté, sans accident
        const dx = x - (cx(r.d) + r.off);
        if (Math.abs(r.d - d) < 1.9 && Math.abs(dx) < 1.25) {
          const p = (1.25 - Math.abs(dx)) * 0.5 * (dx >= 0 ? 1 : -1);
          x += p; r.off -= p;
        }
      }

      for (const ch of choses) {
        if (ch.pris || Math.abs(ch.s - d) > 1.1) continue;
        const dx = Math.abs(x - (cx(ch.s) + ch.off));
        if (ch.etoile && dx < 1.0) {
          ch.pris = true;
          ch.o.visible = false;
          hud.score(++score);
          turbo = 0.7;
          api.etinceler(new THREE.Vector3(x, 0.9, -0.6));
          hud.bandeau('Turbo !', '#E8731A', 600);
        } else if (!ch.etoile && dx < 0.8 && Math.abs(ch.s - d) < 0.8 && protege <= 0) {
          toupie = 0.9; protege = 2.4; turbo = 0; aide.champignons++;
          v = Math.min(v, 4);
          hud.bandeau('Aïe, un champignon !', '#C0392B', 1500);
          conseil = 3.5;                                          // l'erreur est expliquée sous la barre du haut
          api.etinceler(new THREE.Vector3(x, 0.6, -0.4), '#C0392B');
          api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        }
      }
      const t = Math.min(TOURS, 1 + Math.floor(d / TOUR));
      if (t !== tour && d < FIN) {
        tour = t;
        hud.bandeau(tour === TOURS ? 'Dernier tour !' : `Tour ${tour} !`, '#2864B7', 1300);
      }
      if (d >= FIN) finir();
    }

    function dessiner(dt) {
      // route : un ruban recalculé autour du kart, accroché à la piste (les bordures ne « glissent » pas)
      const base = Math.floor(d / PAS);
      for (let i = 0; i <= N; i++) {
        const s = (base + i) * PAS - ARRIERE, c = cx(s), z = d - s;
        posRoute.set([c - DEMI, 0, z, c + DEMI, 0, z], i * 6); uvRoute.set([0,s/6,1,s/6],i*4);
      }
      geoRoute.attributes.position.needsUpdate = true; geoRoute.attributes.uv.needsUpdate = true;
      let k = 0;
      for (let i = 0; i < N; i++) {
        const s0 = (base + i) * PAS - ARRIERE, s1 = s0 + PAS, c0 = cx(s0), c1 = cx(s1), z0 = d - s0, z1 = d - s1;
        const coul = (base + i) % 2 ? C1 : C2;
        for (const cote of [-1, 1]) {
          const a0 = c0 + cote * DEMI, b0 = c0 + cote * (DEMI + 0.4), a1 = c1 + cote * DEMI, b1 = c1 + cote * (DEMI + 0.4);
          const q = cote < 0 ? [b0, z0, a0, z0, b1, z1, a0, z0, a1, z1, b1, z1] : [a0, z0, b0, z0, a1, z1, b0, z0, b1, z1, a1, z1];
          for (let j = 0; j < 6; j++) {
            posBord[k] = q[j * 2]; posBord[k + 1] = 0; posBord[k + 2] = q[j * 2 + 1];
            coulBord[k] = coul.r; coulBord[k + 1] = coul.g; coulBord[k + 2] = coul.b;
            k += 3;
          }
        }
      }
      geoBord.attributes.position.needsUpdate = true;
      geoBord.attributes.color.needsUpdate = true;
      const b4 = Math.floor((d - ARRIERE) / 4);
      traits.forEach((t, i) => {
        const s = (b4 + i + 1) * 4;
        t.position.set(cx(s), 0.04, d - s);
        t.rotation.y = -Math.atan(pente(s));
        t.visible = s > 6;
      });
      const sLigne = Math.min(TOURS, Math.max(0, Math.ceil((d - 9) / TOUR))) * TOUR;
      arrivee.position.set(cx(sLigne), 0, d - sLigne);
      arrivee.rotation.y = -Math.atan(pente(sLigne));
      arrivee.visible = sLigne - d < 66;
      portique.visible = sLigne > 0 && sLigne - d > 1.5;           // de près, le portique ne passe pas devant la caméra
      for (const a of sapins) a.o.position.x = cx(d - a.o.position.z) + a.cote * a.marge;
      for(let i=0;i<NBALISE;i++){
        const s=(Math.floor((d-ARRIERE)/4)+Math.floor(i/2))*4,cote=i%2?1:-1,x=cx(s)+cote*(DEMI+.75),z=d-s;
        matrice.makeTranslation(x,.36,z);support.setMatrixAt(i,matrice);
        matrice.makeTranslation(x,.70,z);reflecteur.setMatrixAt(i,matrice);
      }
      support.instanceMatrix.needsUpdate=reflecteur.instanceMatrix.needsUpdate=true;
      for(let i=0;i<haies.count;i++){
        const s=(Math.floor((d-ARRIERE)/3)+Math.floor(i/2))*3,c=i%2?1:-1;
        transformHaie.position.set(cx(s)+c*(DEMI+2.7+.35*Math.sin(s)),.30,d-s);
        transformHaie.scale.set(.32+.14*Math.abs(Math.sin(s*3)),.35,.46);
        transformHaie.rotation.set(0,s*.14,0);transformHaie.updateMatrix();haies.setMatrixAt(i,transformHaie.matrix);
      }
      haies.instanceMatrix.needsUpdate=true;
      panneaux.forEach(({g,fl},i)=>{
        const s=(Math.floor((d-8)/12)+i+1)*12, virage=cx(s+9)-cx(s), c=virage>=0?-1:1;
        g.position.set(cx(s)+c*(DEMI+1.25),0,d-s);g.visible=Math.abs(virage)>.52;
        fl.scale.x=virage>=0?1:-1;
      });

      // mon kart
      const braque = volantVoulu();
      cap += (-0.6 * Math.atan2(vx, Math.max(v, 4)) - cap) * Math.min(1, dt * 8);
      moi.g.position.set(x, 0, 0);
      moi.g.rotation.y = cap + (toupie > 0 ? (1 - toupie / 0.9) * Math.PI * 2 : 0);
      moi.corps.rotation.z = braque * -0.05;
      moi.corps.position.y = herbe ? Math.abs(Math.sin(temps * 30)) * 0.05 : 0;  // ça secoue dans l'herbe
      if (moi.volant) moi.volant.rotation.z = -braque * 0.9;
      moi.anime?.jouer(turbo > 0 ? 'Turbo' : v > .4 ? 'Roule' : 'Repos'); moi.anime?.maj(dt);
      renard.groupe.rotation.z = braque * -0.08;
      for (const r of moi.roues) { r.roue.rotation.x -= (v * dt) / 0.27; if (r.avant) r.pivot.rotation.y = -braque * 0.4; }
      moi.g.visible = protege <= 0 || toupie > 0 || Math.floor(protege * 10) % 2 === 0;
      if (turbo > 0 && (tEtincelle -= dt) <= 0) { tEtincelle = 0.1; api.etinceler(new THREE.Vector3(x + (Math.random() - 0.5) * 0.6, 0.35, 1.1)); }

      for (const r of rivaux) {
        const rel = r.d - d;
        r.g.visible = rel > -11 && rel < 64;
        r.g.position.set(cx(r.d) + r.off, 0, -rel);
        r.g.rotation.y = -Math.atan(pente(r.d) + r.lat / Math.max(r.v, 4));
        r.corps.rotation.z = -Math.max(-.05,Math.min(.05,r.lat*.025));
        r.anime?.maj(dt);
        for (const w of r.roues) w.roue.rotation.x -= (r.v * dt) / 0.27;
      }
      aide.objets = [];
      for (const ch of choses) {
        const rel = ch.s - d;
        ch.o.visible = !ch.pris && rel > -9 && rel < 62;
        if (!ch.o.visible) continue;
        const ox = cx(ch.s) + ch.off;
        ch.o.position.set(ox, ch.etoile ? 0.45 + Math.sin(temps * 4 + ch.s) * 0.08 : 0, -rel);
        if (ch.etoile) ch.o.rotation.y += dt * 3;
        if (rel > 0 && rel < 22) aide.objets.push({ etoile: ch.etoile, dans: rel, x: ox });
      }

      // caméra derrière le kart, qui regarde vers le virage qui arrive
      camX += (x * 0.8 + cx(d) * 0.2 - camX) * Math.min(1, dt * 6);
      visX += (x * 0.45 + cx(d + 10) * 0.55 - visX) * Math.min(1, dt * 5);
      api.cadrer({ debout: [[camX, 5.0, 8.2], [visX, 0.7, -6.5]], couche: [[camX, 3.1, 6.2], [visX, 0.9, -7]] });

      const rang = place();
      hud.jauge(`Tour ${tour} / ${TOURS}  ·  Tu es ${RANGS[rang - 1]} sur 4`, Math.min(1, d / FIN));
      hud.temps(1 - d / FIN);
      hud.consigne(conseil > 0 ? 'Tourne avant le champignon !' : herbe ? (sansCommande>.65 ? 'Relâche : le kart revient doucement.' : "L'herbe ralentit : reviens sur la route !") : CONSIGNE);
      Object.assign(aide, { x, centre: cx(d + 5), place: rang, tour, d });
    }
    dessiner(0);

    return (dt) => {
      const dAvant = d;
      for (let reste = dt; reste > 1e-6 && !api.etat.fini; reste -= 0.02) pas(Math.min(0.02, reste));
      if (api.etat.fini) return;
      api.defiler(d - dAvant);
      dessiner(dt);
    };
  },
};
