// Jeu — La salade de fruits : les fruits sautent des paniers, on les coupe en glissant le doigt (ou en les touchant).
// On ne coupe pas ce qui n'est pas un fruit (bille, voiture, crayon, champignon).
// Idée sur l'IA : pour reconnaître un fruit, une IA a vu beaucoup d'exemples ; l'enfant, lui, les reconnaît d'un coup d'œil.
import { matiere, textureMatiere, solPrairie, eclairage, anneau } from './decor-studio-store.js';

export default {
  id: 'fruits',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    const INTRUS = { bille: ['La bille', 'la'], voiture: ['La voiture', 'la'], crayon: ['Le crayon', 'le'], champignon: ['Le champignon', 'le'] };
    await api.chargerObjets(['voiture', 'crayon', 'champignon'], 0.95);
    await api.chargerObjets(['bille'], 0.62); // une vraie petite bille, pour qu'on ne la prenne pas pour un fruit rond
    api.foret(false);
    solPrairie(api,'#82A66A');eclairage(api,{ciel:'#DDEBF4',sol:'#ABC092',soleil:'#FFF1D6',amb:1.10,key:1.85});
    api.cadrer({ debout: [[0, 3.3, 10.5], [0, 3.9, 0]], couche: [[0, 2.3, 9], [0, 2.7, 0]] });

    const ZP = 3; // plan vertical où volent les fruits
    const DUREE = 60, SEUIL3 = 20, SEUIL2 = 10;
    const CONSIGNE = 'Coupe les fruits avec ton doigt !';

    // ---------- Renardeau, en bas à gauche, devant le plan des fruits : on le voit toujours
    renard.groupe.position.set(-1.22, 0, 3.4);
    renard.groupe.rotation.y = 0.35;
    api.jouer('Idle_11');
    // la fraise, compagne de Renardeau, posée au sol (pas touchable, pour ne pas gêner les coupes)
    const ami = await api.objet('fraise', { taille: 0.55, position: [-0.5, 0, 3.75], tourne: -0.2 });

    // ---------- deux paniers en osier dessinés en code : les fruits en sautent
    const PANIERS = [0.3, 1.45];
    const osier = matiere(THREE,'#B9793B','tissu',[5,3],.93);osier.side=THREE.DoubleSide;
    const osierFonce = matiere(THREE,'#8A5A33','bois',[3,1],.84);
    // Petit plan de travail de pique-nique au pied des paniers, hors zone de coupe.
    const nappe=new THREE.Mesh(new THREE.BoxGeometry(2.9,.05,1.52),matiere(THREE,'#D6B38B','tissu',[7,4],.94));
    nappe.position.set(.66,.015,ZP);nappe.receiveShadow=true;scene.add(nappe);

    for (const x of PANIERS) {
      const p = new THREE.Group();
      const corps = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.4, 0.5, 18, 1, true), osier);
      corps.position.y = 0.25;
      corps.castShadow = true;
      p.add(corps);
      for (const [y, r] of [[0.5,0.57],[0.42,.545],[0.34,.52],[0.26,.49],[.18,.465],[0.10,.44]]) {
        const cercle = new THREE.Mesh(new THREE.TorusGeometry(r, y === 0.5 ? 0.05 : 0.025, 8, 24), osierFonce);
        cercle.rotation.x = Math.PI / 2;
        cercle.position.y = y;
        p.add(cercle);
      }
      const fond = new THREE.Mesh(new THREE.CircleGeometry(0.52, 18), matiere(THREE,'#664324','tissu',[4,4],.96));
      fond.rotation.x = -Math.PI / 2;
      fond.position.y = 0.4;
      p.add(fond);
      p.position.set(x, 0, ZP);
      scene.add(p);
    }

    // ---------- les fruits, dessinés en code : deux moitiés (A : x ≤ 0, B : x ≥ 0) collées, que l'on sépare à la coupe
    const peauCache=new Map(),interieurCache=new Map();
    const mat = (couleur) => {
      if(!peauCache.has(couleur)){
        const rugosite=['#F28C1E','#F7D51D','#E0242F'].includes(couleur)?.67:.45;
        const m=matiere(THREE,couleur,'fruit',[2,2],rugosite);m.side=THREE.DoubleSide;
        // La peau des agrumes et des fraises réfléchit la lumière différemment des pommes.
        m.bumpScale=rugosite>.6?.025:.009;peauCache.set(couleur,m);
      }
      return peauCache.get(couleur);
    };
    // Chair texturée et légèrement lumineuse, pour bien voir la tranche.
    const dedans = (couleur) => {
      if(!interieurCache.has(couleur)){
        const t=textureMatiere(THREE,couleur,'fruit',[1,1]);
        interieurCache.set(couleur,new THREE.MeshStandardMaterial({map:t,color:0xffffff,emissive:couleur,emissiveIntensity:.055,roughness:.72,side:THREE.DoubleSide}));
      }
      return interieurCache.get(couleur);
    };

    const V2 = (x, y) => new THREE.Vector2(x, y);
    /** Profil (demi-silhouette) : t va de -π/2 (bas) à π/2 (haut). */
    const profil = (f, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const p = f(-Math.PI / 2 + (i / n) * Math.PI); return V2(Math.max(0.0001, p[0]), p[1]); });
    /** Deux moitiés d'un solide de révolution, avec la chair visible sur la tranche. */
    const moities = (pts, peau, ecorce, chair, reduit = 0.86) => {
      const forme = new THREE.Shape([...pts, ...[...pts].reverse().map((p) => V2(-p.x, p.y))]);
      const tranche = new THREE.ShapeGeometry(forme, 8);
      // UV de la chair normalisés sur la coupe, évite un atlas rétréci sur les petits pépins.
      const p=tranche.attributes.position,uv=tranche.attributes.uv;let ymax=-Infinity,ymin=Infinity,r=0;
      for(let i=0;i<p.count;i++){r=Math.max(r,Math.abs(p.getX(i)));ymax=Math.max(ymax,p.getY(i));ymin=Math.min(ymin,p.getY(i));}
      for(let i=0;i<p.count;i++)uv.setXY(i,.5+p.getX(i)/(2*Math.max(r,.01)),(p.getY(i)-ymin)/Math.max(.01,ymax-ymin));uv.needsUpdate=true;
      const A = new THREE.Group(), B = new THREE.Group();
      for (const [g, debut, tourne, sens] of [[A, Math.PI, Math.PI / 2, 1], [B, 0, -Math.PI / 2, -1]]) {
        const demi = new THREE.Mesh(new THREE.LatheGeometry(pts, 30, debut, Math.PI), mat(peau));
        demi.castShadow = true;
        const bord = new THREE.Mesh(tranche.clone().rotateY(tourne), dedans(ecorce));
        const coeur = new THREE.Mesh(tranche.clone().scale(reduit, reduit, 1).rotateY(tourne), dedans(chair));
        coeur.position.x = sens * 0.006;
        bord.userData.tranche = coeur.userData.tranche = true;
        g.add(demi, bord, coeur);
      }
      return { A, B };
    };
    const boule = (r, couleur, x, y, z, sx = 1, sy = 1, sz = 1) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), mat(couleur));
      m.position.set(x, y, z);
      m.scale.set(sx, sy, sz);
      return m;
    };
    const queue = (y, h = 0.2, penche = 0.25) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, h, 6), mat('#6b4423'));
      m.position.set(-0.03, y + h / 2 - 0.03, 0);
      m.rotation.z = penche;
      return m;
    };
    const feuille = (x, y, angle = -0.5) => {
      const m = boule(0.14, '#2E8B57', x, y, 0, 1.25, 0.28, 0.6);
      m.rotation.z = angle;
      return m;
    };
    /** Pépins posés sur la tranche des deux moitiés. */
    const pepins = (f, couleur, places, r = 0.035) => {
      for (const [y, z] of places) {
        for (const [g, x, s] of [[f.A, 0.012, 1], [f.B, -0.012, -1]]) {
          const p = boule(r, couleur, x, y, z * s, 0.4, 1.5, 1);
          p.userData.tranche = true;
          g.add(p);
        }
      }
    };

    const MODELES = {};
    { // pomme rouge
      const f = moities(profil((t) => [0.5 * Math.cos(t) * (1 + 0.14 * Math.sin(t)), 0.47 * Math.sin(t) - 0.09 * Math.exp(-((Math.cos(t) / 0.38) ** 2)) * Math.sign(t)]), '#C0392B', '#C0392B', '#FFF3D6', 0.93);
      f.A.add(queue(0.36));
      f.B.add(feuille(0.14, 0.47));
      pepins(f, '#5c3b20', [[0.02, 0.08], [0.02, -0.08]]);
      MODELES.pomme = { ...f, r: 0.5, etincelle: '#FFF3D6' };
    }
    { // orange
      const f = moities(profil((t) => [0.5 * Math.cos(t), 0.48 * Math.sin(t)]), '#F28C1E', '#FFE2B0', '#FFAE42', 0.88);
      f.A.add(boule(0.05, '#1F5B45', -0.02, 0.47, 0, 1, 0.5, 1));
      // quartiers : de fins rayons clairs sur la tranche
      for (let i = 0; i < 4; i++) {
        for (const [g, x] of [[f.A, 0.01], [f.B, -0.01]]) {
          const rayon = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.8, 0.022), dedans('#FFE2B0'));
          rayon.userData.tranche = true;
          rayon.position.x = x;
          rayon.rotation.x = (i / 4) * Math.PI;
          g.add(rayon);
        }
      }
      MODELES.orange = { ...f, r: 0.5, etincelle: '#F28C1E' };
    }
    { // citron : allongé, deux bouts pointus
      const f = moities(profil((t) => [0.4 * Math.cos(t) ** 1.35, 0.62 * Math.sin(t)]), '#F7D51D', '#FFF6C2', '#FBE97A', 0.86);
      f.A.add(boule(0.045, '#8aa32b', -0.01, 0.62, 0));
      MODELES.citron = { ...f, r: 0.5, etincelle: '#F7D51D' };
    }
    { // pastèque : verte à rayures, rouge dedans avec des pépins noirs
      const f = moities(profil((t) => [0.55 * Math.cos(t), 0.66 * Math.sin(t)]), '#3aa565', '#E6F5D0', '#E8414E', 0.86);
      for (let i = 0; i < 8; i++) {
        const a = ((i + 0.5) / 8) * Math.PI * 2;
        const raie = new THREE.Mesh(new THREE.TorusGeometry(0.552, 0.028, 5, 20, Math.PI).rotateZ(-Math.PI / 2).scale(1, 0.66 / 0.55, 1).rotateY(a), mat('#1F5B45'));
        (Math.cos(a) > 0 ? f.B : f.A).add(raie);
      }
      pepins(f, '#23324A', [[0.25, 0.12], [0.22, -0.14], [-0.02, 0.2], [-0.05, -0.2], [-0.28, 0.1], [-0.25, -0.12], [0.02, 0]], 0.032);
      MODELES['pastèque'] = { ...f, r: 0.6, etincelle: '#E8414E' };
    }
    { // fraise : pointue en bas, collerette verte, petits grains jaunes
      const large = (t) => 0.5 * Math.cos(t) ** (t < 0 ? 1.45 : 1) * (0.66 + 0.34 * Math.sin(t));
      const f = moities(profil((t) => [large(t), 0.58 * Math.sin(t)]), '#E0242F', '#E0242F', '#FF8E8E', 0.9);
      for (let i = 0; i < 6; i++) {
        const a = ((i + 0.5) / 6) * Math.PI * 2;
        const l = boule(0.13, '#2E8B57', Math.cos(a) * 0.17, 0.55, Math.sin(a) * 0.17, 1.3, 0.3, 0.6);
        l.rotation.y = -a;
        (Math.cos(a) > 0 ? f.B : f.A).add(l);
      }
      f.A.add(queue(0.56, 0.14, 0.1));
      for (let k = 0; k < 4; k++) {
        const t = -0.95 + k * 0.5, n = 6;
        for (let i = 0; i < n; i++) {
          const a = ((i + 0.5 + (k % 2) * 0.5) / n) * Math.PI * 2, x = large(t) + 0.005;
          const grain = boule(0.028, '#F2B33D', Math.sin(a) * x, 0.58 * Math.sin(t), Math.cos(a) * x);
          (Math.sin(a) > 0 ? f.B : f.A).add(grain);
        }
      }
      MODELES.fraise = { ...f, r: 0.5, etincelle: '#E0242F' };
    }
    { // poire
      const f = moities(profil((t) => { const u = t / Math.PI + 0.5; return [0.52 * Math.sin(Math.PI * u) ** 0.62 * (1 - 0.56 * u), -0.6 + 1.2 * u]; }), '#B8CF3C', '#B8CF3C', '#FFFBE0', 0.92);
      f.A.add(queue(0.58, 0.2, 0.2));
      pepins(f, '#5c3b20', [[-0.18, 0.07], [-0.18, -0.07]]);
      MODELES.poire = { ...f, r: 0.5, etincelle: '#B8CF3C' };
    }
    { // grappe de raisin : des grains violets (la grappe se sépare en deux)
      const A = new THREE.Group(), B = new THREE.Group();
      const grains = [[-0.4, 0.3, 0], [-0.14, 0.32, 0.05], [0.14, 0.32, 0.05], [0.4, 0.3, 0], [-0.27, 0.06, 0.02], [0.27, 0.06, 0.02], [-0.1, 0.1, 0.2], [0.1, 0.1, 0.2],
        [-0.14, -0.19, 0.04], [0.14, -0.19, 0.04], [-0.03, -0.43, 0.02], [-0.22, 0.26, 0.24], [0.22, 0.26, 0.24], [0.04, -0.12, 0.22]];
      grains.forEach(([x, y, z], i) => { const g = boule(0.165, i % 3 ? '#7754BC' : '#6644a8', x, y, z); g.castShadow = true; (x < 0 ? A : B).add(g); });
      B.add(queue(0.42, 0.24, -0.2), feuille(0.2, 0.56, 0.3));
      MODELES.raisin = { A, B, r: 0.52, etincelle: '#7754BC' };
    }
    const NOMS_FRUITS = Object.keys(MODELES);

    // ---------- écran ↔ scène
    const rayon = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const versScene = (x, y, z, cible) => {
      ndc.set((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1);
      rayon.setFromCamera(ndc, camera);
      const k = (z - rayon.ray.origin.z) / rayon.ray.direction.z;
      return cible.copy(rayon.ray.origin).addScaledVector(rayon.ray.direction, k);
    };
    const pe = new THREE.Vector3(), pb = new THREE.Vector3();
    /** Position et rayon d'un objet à l'écran, en pixels. */
    const ecran = (v) => {
      pe.copy(v.o.position).project(camera);
      pb.copy(v.o.position); pb.x += v.r; pb.project(camera);
      const r0=Math.abs(pb.x-pe.x)/2*innerWidth;
      return {x:(pe.x+1)/2*innerWidth,y:(1-pe.y)/2*innerHeight,r:r0*Math.max(.28,v.o.scale.x),k:r0/v.r};
    };

    // ---------- état de la partie
    let temps = 0, score = 0, vies = 3, repos = 0, prochaine = 1, serie = 0, dernier = '';
    const vols = []; // tout ce qui est en l'air
    const dits = new Set(),fruitsVus=new Set();
    let retourConsigne=0;
    hud.vies(vies);
    hud.temps(1);
    hud.consigne(CONSIGNE);
    api.boutons([]);
    api.dire("Pour reconnaître un fruit, une I.A. a dû voir beaucoup, beaucoup d'exemples. Toi, tu les reconnais d'un coup d'œil ! Glisse ton doigt pour couper les fruits, et laisse passer tout le reste.");

    const etoiles = () => (score >= SEUIL3 ? 3 : score >= SEUIL2 ? 2 : 1);
    const finir = () => {
      if (api.etat.fini) return;
      api.jouer(etoiles() >= 2 ? 'Victory_Cheer' : 'Motivational_Cheer');
      const combien = score === 0 ? "Tu n'as pas encore coupé de fruit" : `Tu as coupé ${score} fruit${score > 1 ? 's' : ''}`;
      api.terminer(etoiles(), `${combien} ! Une I.A. doit voir beaucoup d'exemples pour reconnaître un fruit. Toi, un coup d'œil te suffit.`);
    };

    // ---------- lancer : en cloche, depuis un panier, vers un sommet choisi sur l'ÉCRAN (toujours visible, sous la consigne)
    const sommet = new THREE.Vector3();
    const lancer = (fruit) => {
      const o = new THREE.Group();
      let v;
      if (fruit) {
        let nom;
        do { nom = NOMS_FRUITS[api.hasard(NOMS_FRUITS.length)]; } while (nom === dernier);
        dernier = nom;
        const m = MODELES[nom];
        const a = m.A.clone(), b = m.B.clone();
        o.add(a, b);
        o.traverse((m) => { if (m.userData.tranche) m.visible = false; });
        v = { nom, fruit: true, a, b, r: m.r, etincelle: m.etincelle };
      } else {
        const noms = Object.keys(INTRUS), nom = noms[api.hasard(noms.length)];
        const modele = api.copie(nom);
        // pivot au centre (les objets officiels sont posés sur y = 0)
        const boite = new THREE.Box3().setFromObject(modele);
        modele.position.y = -(boite.max.y - boite.min.y) / 2;
        o.add(modele);
        v = { nom, fruit: false, r: nom === 'bille' ? 0.31 : 0.45 };
      }
      const x0 = PANIERS[api.hasard(PANIERS.length)];
      const L = innerWidth, H = innerHeight, marge = 62;
      versScene(marge + Math.random() * (L - 2 * marge), (L < H ? 150 : 95) + marge + Math.random() * (H * 0.2), ZP, sommet);
      const xs = Math.max(x0 - 1, Math.min(x0 + 1, sommet.x));
      const G = 4.4 + 3 * (temps / DUREE); // lent au début, un peu plus vif ensuite
      const vy = Math.sqrt(2 * G * Math.max(1.5, sommet.y - 0.5));
      o.position.set(x0, 0.5, ZP + vols.filter((a) => !a.coupe).length * 0.02);
      o.scale.setScalar(0.3);
      scene.add(o);
      Object.assign(v, { o, vx: (xs - x0) / (vy / G), vy, G, age: 0, tourne: (Math.random() < 0.5 ? -1 : 1) * (0.8 + Math.random() * 1.4), coupe: false, ecart: 0 });
      vols.push(v);
    };
    const vague = () => {
      const max = temps < 10 ? 1 : temps < 30 ? 2 : 3;
      const encore=6-vols.filter(v=>!v.coupe).length;
      if(encore<=0){prochaine=temps+.45;return;}
      const n = Math.min(encore,1+api.hasard(max));
      // un objet « pas un fruit » de temps en temps, jamais pendant les 12 premières secondes, un seul par vague
      const intrus = temps > 12 && Math.random() < 0.34 ? api.hasard(n) : -1;
      for (let i = 0; i < n; i++) api.apres(i * 0.4, () => { if (!api.etat.fini) lancer(i !== intrus); });
      prochaine = temps + (n - 1) * 0.4 + 2.5 - 0.8 * (temps / DUREE);
    };

    // ---------- couper
    const couper = (v, angle) => {
      if (v.coupe || api.etat.fini) return;
      v.coupe = true;
      if (v.fruit) {
        hud.score(++score);
        serie++;
        if(!fruitsVus.has(v.nom)){fruitsVus.add(v.nom);if(repos<=0){hud.consigne(v.nom.charAt(0).toUpperCase()+v.nom.slice(1)+' coupé'+(['pomme','orange','pastèque','fraise','poire'].includes(v.nom)?'e':'')+' !');retourConsigne=temps+1.15;}}
        // la coupe suit le geste : les deux moitiés s'écartent de part et d'autre du trait
        v.o.traverse((m) => { if (m.userData.tranche) m.visible = true; });
        v.o.rotation.z = angle - Math.PI / 2;
        v.tourne *= 0.3;
        v.vy = Math.max(v.vy, 0) * 0.4 + 1.6;
        api.etinceler(v.o.position, v.etincelle);
        api.etinceler(v.o.position);
        if (serie % 5 === 0) {
          hud.bandeau(`${serie} fruits d'affilée !`, '#2E8B57', 800);
          api.jouer('Hop_with_Arms_Raised', { boucle: false, puis: 'Idle_11' });
          ami?.reagir(true);
        } else api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
      } else {
        serie = 0;
        repos = 1.3;
        v.vy = 1.5;
        v.tourne = 7;
        hud.vies(--vies);
        const phrase = `${INTRUS[v.nom][0]} n'est pas un fruit !`;
        hud.bandeau('Pas un fruit !', '#C0392B', 1500);
        hud.consigne(phrase);
        api.apres(3, () => { if (!api.etat.fini) hud.consigne(CONSIGNE); });
        if (!dits.has(v.nom)) { dits.add(v.nom); api.dire(`${phrase} On ${INTRUS[v.nom][1]} laisse passer. Ce n'est pas grave !`); }
        api.etinceler(v.o.position, '#C0392B');
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        ami?.reagir(false);
        if (vies <= 0) finir();
      }
    };

    /** Distance d'un point à un segment, en pixels. */
    const distance = (px, py, ax, ay, bx, by) => {
      const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
      const k = l2 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2)) : 0;
      return Math.hypot(px - ax - k * dx, py - ay - k * dy);
    };
    /** Le doigt passe de (ax, ay) à (bx, by) : coupe ce qu'il traverse. `toucher` : simple appui, zone plus large. */
    const trancher = (ax, ay, bx, by, toucher) => {
      const angle = toucher ? Math.PI / 2 : Math.atan2(-(by - ay), bx - ax);
      const places = vols.filter((v) => !v.coupe && v.age > 0.12).map((v) => ({ v, ...ecran(v) }));
      const fruits = places.filter((p) => p.v.fruit);
      for (const p of fruits) if (distance(p.x, p.y, ax, ay, bx, by) < p.r + (toucher ? 20 : 12)) couper(p.v, angle);
      if (repos > 0) return;
      for (const p of places) {
        if (p.v.fruit || distance(p.x, p.y, ax, ay, bx, by) > p.r * 0.7) continue;
        // un fruit collé à cet objet à l'écran ? Le doute profite à l'enfant.
        if (fruits.some((f) => Math.hypot(f.x - p.x, f.y - p.y) < f.r + p.r)) continue;
        couper(p.v, angle);
        break;
      }
    };

    // ---------- le doigt : traînée lumineuse (ruban dessiné en code) et coupe
    const N = 22;
    const trace = []; // points à l'écran { x, y, t }
    const ruban = (couleur, opacite, additif) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 2 * 3), 3));
      const index = [];
      for (let i = 0; i < N - 1; i++) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
      g.setIndex(index);
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: couleur, transparent: true, opacity: opacite, side: THREE.DoubleSide, depthTest: false, depthWrite: false, blending: additif ? THREE.AdditiveBlending : THREE.NormalBlending }));
      m.frustumCulled = false;
      m.renderOrder = 20;
      m.visible = false;
      scene.add(m);
      return m;
    };
    const halo = ruban('#F2B33D', 0.55, false), trait = ruban('#FFF8EC', 0.95, false);
    const VIE_TRACE = 280; // ms
    const pt = new THREE.Vector3(), pts3 = Array.from({ length: N }, () => new THREE.Vector3());
    const dessinerTrace = () => {
      const maintenant = performance.now();
      while (trace.length && maintenant - trace[0].t > VIE_TRACE) trace.shift();
      const n = Math.min(trace.length, N);
      halo.visible = trait.visible = n >= 2;
      if (n < 2) return;
      const debut = trace.length - n;
      for (let i = 0; i < n; i++) pts3[i].copy(versScene(trace[debut + i].x, trace[debut + i].y, ZP + 0.9, pt));
      for (const [m, largeur] of [[halo, 0.17], [trait, 0.06]]) {
        const pos = m.geometry.attributes.position;
        for (let i = 0; i < N; i++) {
          const j = Math.min(i, n - 1);
          const a = pts3[Math.max(0, j - 1)], b = pts3[Math.min(n - 1, j + 1)];
          let nx = -(b.y - a.y), ny = b.x - a.x;
          const l = Math.hypot(nx, ny) || 1;
          const jeune = 1 - (maintenant - trace[debut + j].t) / VIE_TRACE;
          const w = i < n ? largeur * Math.max(0, jeune) * (0.35 + 0.65 * (j / (n - 1))) : 0;
          nx = (nx / l) * w; ny = (ny / l) * w;
          pos.setXYZ(i * 2, pts3[j].x + nx, pts3[j].y + ny, pts3[j].z);
          pos.setXYZ(i * 2 + 1, pts3[j].x - nx, pts3[j].y - ny, pts3[j].z);
        }
        pos.needsUpdate = true;
      }
    };
    const toile = document.querySelector('#scene');
    let doigt = null;
    const actif = () => !api.etat.enPause && !api.etat.fini;
    toile.addEventListener('pointerdown', (e) => {
      if (!actif()) return;
      doigt = { id: e.pointerId, x: e.clientX, y: e.clientY };
      trace.length = 0;
      trace.push({ x: e.clientX, y: e.clientY, t: performance.now() });
      trancher(e.clientX, e.clientY, e.clientX, e.clientY, true);
    });
    addEventListener('pointermove', (e) => {
      if (!doigt || e.pointerId !== doigt.id || !actif()) return;
      if (Math.hypot(e.clientX - doigt.x, e.clientY - doigt.y) < 4) return;
      trancher(doigt.x, doigt.y, e.clientX, e.clientY, false);
      doigt.x = e.clientX; doigt.y = e.clientY;
      trace.push({ x: e.clientX, y: e.clientY, t: performance.now() });
      if (trace.length > 60) trace.shift();
    });
    const lever = (e) => { if (doigt && e.pointerId === doigt.id) doigt = null; };
    addEventListener('pointerup', lever);
    addEventListener('pointercancel', lever);

    // pour le scénario de test : ce qui vole, en pixels
    window.__fruitsEtat = () => ({ temps, score, vies, fini: api.etat.fini });
    window.__fruits = () => vols.filter((v) => !v.coupe && v.age > 0.15).map((v) => {
      const e = ecran(v), k = e.k, t = Math.max(0, v.vy / v.G); // t : secondes de jeu avant le sommet de la cloche
      return { nom: v.nom, fruit: v.fruit, ...e, vx: v.vx * k, monte: v.vy > 0, t, xSommet: e.x + v.vx * t * k, ySommet: e.y - (v.vy > 0 ? (v.vy * v.vy) / (2 * v.G) : 0) * k };
    });

    return (dt) => {
      temps += dt;
      repos -= dt;
      if(retourConsigne&&temps>=retourConsigne){retourConsigne=0;if(repos<=0)hud.consigne(CONSIGNE);}
      hud.temps(1 - temps / DUREE);
      if (temps >= prochaine && temps < DUREE - 3.2) vague();
      for (let i = vols.length - 1; i >= 0; i--) {
        const v = vols[i];
        v.age += dt;
        v.vy -= v.G * dt;
        v.o.position.x += v.vx * dt;
        v.o.position.y += v.vy * dt;
        v.o.rotation.z += v.tourne * dt;
        // sort du panier en grandissant, rapetisse en retombant dans l'herbe
        const sol = v.vy < 0 ? Math.max(0, Math.min(1, (v.o.position.y + 0.1) / 0.6)) : 1;
        v.o.scale.setScalar(Math.max(0.01, Math.min(1, 0.3 + v.age * 3.5) * sol));
        if (v.coupe && v.fruit) {
          // les deux moitiés s'écartent et tournent leur tranche vers l'enfant
          v.ecart = Math.min(1, v.ecart + dt * 2.2);
          const k = 1 - (1 - v.ecart) ** 2;
          v.a.position.x = -0.1 - 0.55 * k - v.ecart * 0.25;
          v.b.position.x = 0.1 + 0.55 * k + v.ecart * 0.25;
          v.a.rotation.y = -1.15 * k;
          v.b.rotation.y = 1.15 * k;
          v.a.rotation.z = 0.5 * k;
          v.b.rotation.z = -0.5 * k;
        }
        if (v.vy < 0 && v.o.position.y < -0.1) {
          if (v.fruit && !v.coupe) serie = 0; // un fruit tombé ne coûte rien
          scene.remove(v.o);
          vols.splice(i, 1);
        }
      }
      dessinerTrace();
      if (temps >= DUREE) finir();
    };
  },
};
