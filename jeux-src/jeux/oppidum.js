// Jeu — Bâtis ta cité : une cité grecque et un oppidum celte s'organisent autour de lieux qui ont chacun un rôle.
// Niveau 1, Athènes (activité 76) : sur un terrain avec une colline haute, une colline en pente et une plaine, l'enfant
// touche un panneau-bâtiment (le temple, l'Assemblée, le marché), puis sa place (l'Acropole, la Pnyx, l'agora).
// Chaque lieu bien placé fait dire son rôle à Renardeau. Puis une question : qui peut voter à l'Assemblée ?
// Niveau 2, l'oppidum celte (ouvert par l'activité 77) : sur une colline boisée, l'enfant choisit ce qui protège la ville
// (le rempart), où vivent les familles (les maisons), où l'on travaille le fer (la forge), puis accueille un chariot
// d'amphores venu de Massalia. Aucun combat ni siège : le rempart protège, il n'est jamais attaqué.
// Faits utilisés : uniquement ceux du programme (BO n° 22 du 28 mai 2026) fournis avec la mission.
// Images de l'application : /images/lieu-*.webp (couleur de secours si elles manquent). Le reste est dessiné en code.
// Aucun personnage dessiné : Renardeau est le seul (les « silhouettes » de la question du vote sont des cartes écrites).
// api.config.faites (numéros des activités terminées, envoyés par l'application) ouvre le niveau 2 si 77 y figure ;
// sans cette liste (tests, aperçu), les deux niveaux sont joués.

import { textureSol } from '../decor-studio.js';

const CONSIGNE = 'Une cité s\'organise autour de lieux qui ont chacun un rôle. On construit une cité ! Pose chaque lieu à sa place et écoute à quoi il sert.';
const ACTIVITE_CELTES = 77;

const LIEUX = [
  { id: 'temple', image: 'lieu-temple-grec', secours: '#E9E1CF', nom: 'Le temple', zone: 0,
    role: 'Sur l\'Acropole, la colline haute, on bâtit les temples.',
    erreur: 'Le temple se dresse tout en haut de l\'Acropole, la colline haute.' },
  { id: 'assemblee', image: 'lieu-pnyx', secours: '#D8CDB2', nom: 'L\'Assemblée', zone: 1,
    role: 'Sur la Pnyx, les citoyens se réunissent en Assemblée et votent les lois.',
    erreur: 'Les gradins de l\'Assemblée sont sur la Pnyx, la colline en pente.' },
  { id: 'marche', image: 'lieu-agora', secours: '#E6CFA0', nom: 'Le marché', zone: 2,
    role: 'L\'agora, c\'est la grande place de la cité, avec son marché.',
    erreur: 'Le marché se tient sur l\'agora, la grande place, dans la plaine.' },
];
const ZONES = [
  { nom: 'l\'Acropole', aide: 'colline haute' },
  { nom: 'la Pnyx', aide: 'en pente' },
  { nom: 'l\'agora', aide: 'plaine' },
];
const VOTE = {
  question: 'À Athènes, qui peut voter à l\'Assemblée ?',
  choix: [
    { lignes: ['Un homme libre,', 'né de parents', 'athéniens'], bon: true },
    { lignes: ['Une femme'], non: 'À Athènes, les femmes ne votent pas à l\'Assemblée.' },
    { lignes: ['Un esclave'], non: 'Les esclaves ne sont pas citoyens : ils ne votent pas.' },
    { lignes: ['Un étranger'], non: 'Les étrangers ne sont pas citoyens : ils ne votent pas.' },
  ],
  oui: 'Oui ! Seuls les citoyens votent : des hommes libres nés de parents athéniens. Les femmes, les esclaves et les étrangers sont exclus : c\'est une limite de la démocratie athénienne.',
};
const CELTES = [
  { id: 'rempart', image: 'lieu-rempart-celte', secours: '#9BB86A', nom: 'Le rempart',
    question: 'Qu\'est-ce qui entoure et protège le sommet de la colline ?',
    role: 'Le rempart entoure le sommet : l\'oppidum est une ville fortifiée, comme Bibracte.',
    autre: 'Le rempart, c\'est le grand mur qui entoure et protège la ville.' },
  { id: 'maison', image: 'lieu-maison-celte', secours: '#C9A46A', nom: 'La maison',
    question: 'Où vivent les familles, à l\'intérieur du rempart ?',
    role: 'À l\'intérieur du rempart, les familles vivent dans leurs maisons.',
    autre: 'La maison, c\'est là que vivent les familles.' },
  { id: 'forge', image: 'lieu-forge-celte', secours: '#B8763A', nom: 'La forge',
    question: 'Où les artisans travaillent-ils le fer ?',
    role: 'Dans la forge, les artisans celtes travaillent le fer.',
    autre: 'La forge, c\'est l\'atelier où les artisans travaillent le fer.' },
];
const MASSALIA = {
  question: 'Ce chariot d\'amphores vient de Massalia. Qui a fondé Massalia, vers 600 av. J.-C. ?',
  choix: [
    { bouton: 'Des colons<br>grecs', bon: true },
    { bouton: 'Des<br>Celtes', non: 'Non : Massalia a été fondée par des colons grecs. Les Celtes commercent avec eux.' },
  ],
  oui: 'Oui ! Des colons grecs ont fondé Massalia vers 600 av. J.-C. Les Celtes commercent avec les Grecs.',
};
const VILLES = 'Des villes portent encore le nom de peuples celtes : Paris, des Parisii ; Reims, des Rèmes ; Amiens, des Ambiens.';

const PAROLE = [[/av\. J\.-C\./g, 'avant Jésus-Christ'], [/\u00a0/g, ' ']];
const parle = (t) => PAROLE.reduce((s, [a, b]) => s.replace(a, b), t);
const nb = (t) => t.replace(/ ([:!?;])/g, '\u00a0$1').replace(/av\. J\.-C\./g, 'av.\u00a0J.\u2011C.');

export default {
  id: 'oppidum',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    const faites = api.config && api.config.faites;
    const niveau2 = !Array.isArray(faites) || faites.includes(ACTIVITE_CELTES);
    scene.fog = null;
    api.cadrer({ debout: [[0, 8.4, 7.8], [0, 0.7, -0.1]], couche: [[0, 6.4, 9.2], [0, 1.0, 0.1]] });

    await Promise.race([
      document.fonts && document.fonts.load ? document.fonts.load('800 64px Baloo2').catch(() => {}) : Promise.resolve(),
      new Promise((ok) => setTimeout(ok, 1500)),
    ]);

    const dire = (t) => api.dire(parle(t));
    const texture = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
    const toile = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
    const police = (px) => `800 ${px}px Baloo2, system-ui, sans-serif`;
    /** écrit des lignes centrées ; la police rétrécit (nombre de pas borné) jusqu'à tenir dans la largeur */
    const ecrire = (g, lignes, x, y, large, taille, interligne = 1.02) => {
      let t = taille;
      for (let essai = 0; essai < 30; essai++) {
        g.font = police(t);
        if (Math.max(...lignes.map((l) => g.measureText(l).width)) <= large || t <= 24) break;
        t -= 4;
      }
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      lignes.forEach((l, i) => g.fillText(l, x, y + (i - (lignes.length - 1) / 2) * t * interligne));
    };
    const mat = (c) => new THREE.MeshStandardMaterial({ color: c,roughness:.88 });
    const maille = (geo, m, x = 0, y = 0, z = 0) => {
      const o = new THREE.Mesh(geo, m);
      o.position.set(x, y, z);
      o.castShadow = true;
      o.receiveShadow = true;
      return o;
    };
    /** une étiquette écrite, sur fond coloré arrondi */
    const etiquette = (lignes, l, h, fond, couleur = '#FFFFFF', taille = 100) => {
      const L = 600, H = Math.round(600 * h / l);
      const [c, g] = toile(L, H);
      g.fillStyle = fond; g.beginPath(); g.roundRect(0, 0, L, H, Math.min(40, H / 3)); g.fill();
      g.fillStyle = couleur;
      ecrire(g, lignes, L / 2, H / 2 + 4, L - 40, taille);
      return new THREE.Mesh(new THREE.PlaneGeometry(l, h), new THREE.MeshBasicMaterial({ map: texture(c), transparent: true }));
    };
    const INCLINE = -0.75; // panneaux et cartes penchés vers l'enfant (la caméra regarde d'en haut)

    // ---------- sol et Renardeau
    const gazon=textureSol(THREE,'#a9c46a','#667b42');gazon.repeat.set(12,12);
    const sol = new THREE.Mesh(new THREE.PlaneGeometry(40, 40),new THREE.MeshStandardMaterial({map:gazon,roughness:1}));
    sol.rotation.x = -Math.PI / 2;
    sol.receiveShadow = true;
    scene.add(sol);
    renard.groupe.position.set(2.55, 0, 1.0);
    renard.groupe.rotation.y = -0.6;
    renard.groupe.scale.setScalar(0.78);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });

    // ---------- images des lieux
    const images = {};
    await Promise.all([...LIEUX, ...CELTES].map((o) => new Promise((ok) => {
      const m = new THREE.MeshBasicMaterial({ color: o.secours });
      images[o.image] = m;
      const fini = () => ok();
      new THREE.TextureLoader().load(`/images/${o.image}.webp`, (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 4;
        m.map = t;
        m.color.set('#ffffff');
        m.needsUpdate = true;
        fini();
      }, undefined, fini);
      setTimeout(fini, 5000);
    })));

    /** carte d'un lieu : image carrée, nom en dessous ; pivot en bas de la carte */
    const LI = 1.05, BAS = 0.34, BORD = 0.07;
    const LC = LI + 2 * BORD, HC = LI + BORD + BAS;
    const fabriquerCarte = (o) => {
      const carte = new THREE.Group();
      const cadre = new THREE.Mesh(new THREE.BoxGeometry(LC + 0.1, HC + 0.1, 0.05), new THREE.MeshLambertMaterial({ color: '#E8731A', emissive: '#000000' }));
      cadre.position.z = -0.04;
      const carton = new THREE.Mesh(new THREE.BoxGeometry(LC, HC, 0.06), mat('#FFF8EC'));
      const image = new THREE.Mesh(new THREE.PlaneGeometry(LI, LI), images[o.image]);
      image.position.set(0, (BAS - BORD) / 2, 0.035);
      const [c, g] = toile(720, 200);
      g.fillStyle = '#23324A';
      ecrire(g, [o.nom], 360, 104, 690, 120);
      const nom = new THREE.Mesh(new THREE.PlaneGeometry(BAS * 3.6 * 0.98, BAS * 0.98), new THREE.MeshBasicMaterial({ map: texture(c), transparent: true }));
      nom.position.set(0, -HC / 2 + BAS / 2 + 0.01, 0.036);
      carte.add(cadre, carton, image, nom);
      carte.position.y = HC / 2 + 0.05;
      const support = new THREE.Group();
      support.add(carte);
      support.rotation.x = INCLINE;
      return { support, carte, cadre };
    };
    const ecran = (v) => { const p = v.clone().project(camera); return [Math.round(((p.x + 1) / 2) * innerWidth), Math.round(((1 - p.y) / 2) * innerHeight)]; };
    const pointCarte = (c) => ecran(c.support.localToWorld(new THREE.Vector3(0, HC / 2 + 0.05, 0)));
    const cadreCouleur = (c, couleur, lueur = '#000000') => { c.cadre.material.color.set(couleur); c.cadre.material.emissive.set(lueur); };
    const secouer = (o) => api.tween(o.rotation, { z: 0.12 }, 0.1)
      .then(() => api.tween(o.rotation, { z: -0.12 }, 0.14))
      .then(() => api.tween(o.rotation, { z: 0 }, 0.1));

    // ---------- état commun
    let phase = 'intro', ouvert = false, coup = 0, points = 0, premier = true;
    const total = LIEUX.length + 1 + (niveau2 ? CELTES.length + 1 : 0);
    const exposer = (plus = {}) => {
      window.__oppidum = { phase, ouvert, coup, niveau2, ...plus };
    };
    let extra = {};
    const publier = () => exposer(extra);
    hud.vies(null);
    hud.score(0);
    hud.temps(0);
    const avancer = (n) => hud.temps(n / total);
    let faits = 0;
    const marquer = () => {
      if (premier) points++;
      hud.score(points);
      faits++;
      avancer(faits);
    };

    // ================= NIVEAU 1 : ATHÈNES =================
    const athenes = new THREE.Group();
    scene.add(athenes);
    const rocheTex=textureSol(THREE,'#c2ad84','#8d7e63');rocheTex.repeat.set(2,2);
    const ROCHE = new THREE.MeshStandardMaterial({map:rocheTex,roughness:1});
    const pierre=mat('#ded3bd'),tuile=mat('#b76b48');
    // Miniatures bâties au fil de la partie, à côté des cartes explicatives.
    function miniature(k){
      const g=new THREE.Group();
      if(k===0){
        g.add(maille(new THREE.BoxGeometry(.8,.08,.54),pierre,0,.04,0));
        for(const x of [-.31,-.1,.1,.31])for(const z of [-.19,.19])g.add(maille(new THREE.CylinderGeometry(.035,.045,.36,10),pierre,x,.25,z));
        g.add(maille(new THREE.BoxGeometry(.8,.07,.53),pierre,0,.46,0));
        const toit=maille(new THREE.CylinderGeometry(0,.42,.18,4,1),tuile,0,.58,0);toit.rotation.y=Math.PI/4;toit.scale.z=.74;g.add(toit);
      }else if(k===1){
        for(let i=0;i<4;i++){const m=maille(new THREE.BoxGeometry(.76-i*.1,.08,.1),pierre,0,.08+i*.045,-.06-i*.12);g.add(m);}
        g.add(maille(new THREE.CylinderGeometry(.11,.14,.12,12),pierre,0,.06,.12));
      }else{
        g.add(maille(new THREE.BoxGeometry(.7,.06,.36),pierre,0,.03,0));
        for(const x of [-.27,0,.27])g.add(maille(new THREE.CylinderGeometry(.035,.045,.28,10),pierre,x,.17,-.12));
        g.add(maille(new THREE.BoxGeometry(.74,.055,.38),tuile,0,.34,-.03));
      }
      return g;
    }
    // l'Acropole : colline haute, sommet plat
    const acropole = new THREE.Group();
    acropole.position.set(-1.55, 0, -1.75);
    acropole.add(maille(new THREE.CylinderGeometry(0.95, 1.35, 1.25, 10), ROCHE, 0, 0.625, 0));
    acropole.add(maille(new THREE.CylinderGeometry(0.92, 0.95, 0.06, 10), mat('#9BB86A'), 0, 1.28, 0));
    // la Pnyx : colline basse, en pente vers l'enfant
    const pnyx = new THREE.Group();
    pnyx.position.set(1.35, 0, -1.55);
    const pente = maille(new THREE.CylinderGeometry(1.0, 1.35, 0.7, 20), mat('#B5C878'), 0, 0.3, 0);
    pente.rotation.x = 0.28;
    pnyx.add(pente);
    // l'agora : la plaine, une grande place dallée
    const agora = new THREE.Group();
    agora.position.set(-0.35, 0, 0.9);
    agora.add(maille(new THREE.BoxGeometry(2.2, 0.05, 1.35), mat('#E8D7AE'), 0, 0.025, 0));
    for (let i = 0; i < 5; i++) agora.add(maille(new THREE.BoxGeometry(0.02, 0.052, 1.35), mat('#CDB98A'), -0.88 + i * 0.44, 0.026, 0));
    athenes.add(acropole, pnyx, agora);
    // les places à toucher : anneau doré + nom du lieu
    const HAUT_ZONE = [1.31, 0.62, 0.06], Z_ZONE = [0, 0, -0.05];
    const NOM_ZONE = [[0, 0.62, 1.4], [0, 0.34, 1.45], [1.55, 0.42, 0.25]];
    const zones = [acropole, pnyx, agora].map((g, k) => {
      const anneau = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.56, 32), new THREE.MeshBasicMaterial({ color: '#F2B33D', transparent: true, opacity: 0.9, side: THREE.DoubleSide }));
      anneau.rotation.x = -Math.PI / 2;
      anneau.position.set(0, HAUT_ZONE[k] + 0.02, Z_ZONE[k]);
      g.add(anneau);
      const nom = k === 2 ? etiquette([ZONES[k].nom, ZONES[k].aide], 1.3, 0.72, '#1F5B45', '#FFFFFF', 130) : etiquette([ZONES[k].nom, ZONES[k].aide], 2.3, 0.95, '#1F5B45', '#FFFFFF', 104);
      // le nom est écrit sur le flanc de la colline, ou à côté de la place
      nom.rotation.x = -0.35;
      nom.position.set(...NOM_ZONE[k]);
      g.add(nom);
      api.touchable(g, () => poserLieu(k));
      return { g, anneau, nom, occupee: false };
    });
    const sommetZone = (k) => zones[k].g.localToWorld(new THREE.Vector3(0, HAUT_ZONE[k], Z_ZONE[k]));

    // les panneaux-bâtiments, en bas
    const X_CARTES = [-1.62, 0, 1.62], Z_CARTES = 3.95, ECH = 1.1;
    const cartesLieux = LIEUX.map((o, i) => {
      const c = fabriquerCarte(o);
      c.support.position.set(X_CARTES[i], 0.02, Z_CARTES);
      c.support.scale.setScalar(0.01);
      athenes.add(c.support);
      api.touchable(c.support, () => choisirLieu(i));
      return { ...c, o, i, posee: false };
    });
    let choisie = null;
    const ordreCartes = api.melanger([0, 1, 2]);
    cartesLieux.forEach((c, i) => c.support.position.setX(X_CARTES[ordreCartes[i]]));

    const exposerAthenes = () => {
      extra = {
        choisie,
        cartes: cartesLieux.map((c) => ({ zone: c.o.zone, posee: c.posee, point: pointCarte(c) })),
        zones: zones.map((z, k) => ({ point: ecran(sommetZone(k)) })),
      };
      publier();
    };

    const choisirLieu = (i) => {
      if (!ouvert || phase !== 'athenes' || cartesLieux[i].posee) return;
      choisie = i;
      premier=!cartesLieux[i].essayeFaux;
      for (const c of cartesLieux) {
        if (c.posee) continue;
        const s = c.i === i ? ECH * 1.12 : ECH;
        cadreCouleur(c, c.i === i ? '#F2B33D' : '#E8731A');
        api.tween(c.support.scale, { x: s, y: s, z: s }, 0.25, 'rebond').catch(() => {});
      }
      for (const z of zones) if (!z.occupee) api.tween(z.anneau.scale, { x: 1.25, y: 1.25 }, 0.25, 'rebond').then(() => api.tween(z.anneau.scale, { x: 1, y: 1 }, 0.3)).catch(() => {});
      hud.consigne('Touche sa place sur le terrain');
      hud.question(nb('Lieu choisi : '+cartesLieux[i].o.nom));
      api.jouer('Listening_Gesture', { boucle: false, puis: 'Idle_11' });
      exposerAthenes();
    };

    const poserLieu = (k) => {
      if (!ouvert || phase !== 'athenes' || zones[k].occupee) return;
      if (choisie === null) { hud.bandeau('Touche d\'abord un panneau', '#2864B7', 1300); return; }
      const c = cartesLieux[choisie];
      ouvert = false;
      choisie = null;
      if (c.o.zone === k) {
        marquer();
        c.posee = true;
        zones[k].occupee = true;
        api.intouchable(c.support);
        hud.bandeau(premier ? 'Bravo !' : 'C\'est ça !', '#2E8B57', 1000);
        hud.question(nb(c.o.role));
        dire(c.o.role);
        api.jouer('Clapping_Run', { boucle: false, puis: 'Idle_11' });
        batir(c, k).catch(() => {});
        exposerAthenes();
        const reste = cartesLieux.some((x) => !x.posee);
        api.apres(4.2, () => { if (reste) rouvrirAthenes(); else questionVote().catch(() => {}); });
      } else {
        premier = false;c.essayeFaux=true;
        cadreCouleur(c, '#E8731A');
        api.tween(c.support.scale, { x: ECH, y: ECH, z: ECH }, 0.25).catch(() => {});
        hud.bandeau('Pas tout à fait…', '#7754BC', 1000);
        hud.question(nb(c.o.erreur));
        dire(c.o.erreur);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        secouer(c.carte).catch(() => {});
        const a = zones[k].anneau;
        a.material.color.set('#C0392B');
        api.apres(1.2, () => a.material.color.set('#F2B33D'));
        exposerAthenes();
        api.apres(3.6, () => { ouvert = true; coup++; hud.consigne('Touche un panneau, puis sa place'); exposerAthenes(); });
      }
    };

    const rouvrirAthenes = () => {
      premier = true;
      ouvert = true;
      coup++;
      hud.consigne('Touche un panneau, puis sa place');
      hud.question(nb('Quel lieu poses-tu maintenant ?'));
      exposerAthenes();
    };

    /** le panneau vole jusqu'à sa place et s'y dresse, comme un bâtiment */
    const batir = async (c, k) => {
      cadreCouleur(c, '#2E8B57', '#0b3d22');
      zones[k].anneau.visible = false;
      const cible = sommetZone(k);
      const batiment=miniature(k);batiment.position.copy(cible).add(new THREE.Vector3(k===2?-.67:0,0,-.38));batiment.scale.setScalar(.02);athenes.add(batiment);
      api.tween(batiment.scale,{x:1,y:1,z:1},.7,'rebond').catch(()=>{});
      const p = c.support.position;
      const s = k === 2 ? 0.95 : 0.85;
      await Promise.all([
        api.tween(p, { x: cible.x, z: cible.z + (k === 2 ? -0.1 : 0) }, 0.8, 'entreeSortie'),
        api.tween(p, { y: cible.y + 1.6 }, 0.4, 'sortie').then(() => api.tween(p, { y: cible.y }, 0.4, 'entreeSortie')),
        api.tween(c.support.scale, { x: s, y: s, z: s }, 0.8, 'entreeSortie'),
        api.tween(c.support.rotation, { x: -0.35 }, 0.8, 'entreeSortie'),
      ]);
      api.etinceler(cible.clone().add(new THREE.Vector3(0, 0.6, 0)));
      api.apres(0.8, () => c.cadre.material.emissive.set('#000000'));
      // le nom du lieu descend un peu, pour ne pas cacher le bâtiment
      api.tween(zones[k].nom.position, { y: zones[k].nom.position.y - 0.15, z: zones[k].nom.position.z + 0.25 }, 0.5).catch(() => {});
    };

    // ---------- la question du vote : quatre cartes écrites
    const cartesVote = VOTE.choix.map((ch) => {
      const g = etiquette(ch.lignes, 2.2, 1.1, '#FFF8EC', '#23324A', ch.lignes.length > 1 ? 104 : 130);
      const bord = new THREE.Mesh(new THREE.PlaneGeometry(2.32, 1.22), new THREE.MeshBasicMaterial({ color: '#7754BC' }));
      bord.position.z = -0.01;
      const groupe = new THREE.Group();
      groupe.add(g, bord);
      groupe.rotation.x = INCLINE;
      groupe.visible = false;
      scene.add(groupe);
      return { groupe, bord, ch, essaye: false };
    });
    const PLACES_VOTE = [[-1.2, 2.3, 0.4], [1.2, 2.3, 0.4], [-1.2, 0.95, 1.85], [1.2, 0.95, 1.85]];
    const exposerVote = () => {
      extra = { bon: cartesVote.findIndex((c) => c.ch.bon), choix: cartesVote.map((c) => ecran(c.groupe.position)) };
      publier();
    };

    const questionVote = async () => {
      phase = 'vote-intro';
      premier = true;
      hud.consigne('Athènes, au Ve siècle av. J.-C.');
      // les panneaux restent sur le terrain, les étiquettes s'effacent
      for (const z of zones) api.tween(z.nom.scale, { x: 0.01, y: 0.01 }, 0.3).catch(() => {});
      const ordre = api.melanger([0, 1, 2, 3]);
      await Promise.all(cartesVote.map(async (c, i) => {
        const [x, y, z] = PLACES_VOTE[ordre[i]];
        c.groupe.position.set(x, y, z);
        c.groupe.scale.setScalar(0.01);
        c.groupe.visible = true;
        api.touchable(c.groupe, () => voter(i));
        await api.attendre(i * 0.12);
        await api.tween(c.groupe.scale, { x: 1, y: 1, z: 1 }, 0.45, 'rebond');
      }));
      hud.question(nb(VOTE.question));
      dire(VOTE.question);
      api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' });
      phase = 'vote';
      ouvert = true;
      coup++;
      exposerVote();
    };

    const voter = (i) => {
      const c = cartesVote[i];
      if (!ouvert || phase !== 'vote' || c.essaye) return;
      ouvert = false;
      if (c.ch.bon) {
        marquer();
        c.bord.material.color.set('#2E8B57');
        hud.bandeau(premier ? 'Bravo !' : 'C\'est ça !', '#2E8B57', 1000);
        hud.question(nb(VOTE.oui));
        dire(VOTE.oui);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        api.etinceler(c.groupe.position.clone());
        exposerVote();
        api.apres(8, () => {
          for (const x of cartesVote) { x.groupe.visible = false; api.intouchable(x.groupe); }
          if (niveau2) niveauCeltes().catch(() => {});
          else finir();
        });
      } else {
        premier = false;
        c.essaye = true;
        c.bord.material.color.set('#C0392B');
        api.tween(c.groupe.scale, { x: 0.85, y: 0.85, z: 0.85 }, 0.3).catch(() => {});
        hud.bandeau('Pas tout à fait…', '#7754BC', 1000);
        const t = `${c.ch.non} Essaie encore !`;
        hud.question(nb(t));
        dire(t);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        exposerVote();
        api.apres(3.4, () => { hud.question(nb(VOTE.question)); ouvert = true; coup++; exposerVote(); });
      }
    };

    // ================= NIVEAU 2 : L'OPPIDUM CELTE =================
    const celtes = new THREE.Group();
    celtes.visible = false;
    scene.add(celtes);
    const CX = -0.3, CZ = -1.2, HC2 = 0.85, R = 1.75; // centre, hauteur et rayon du plateau
    celtes.add(maille(new THREE.CylinderGeometry(R + 0.1, R + 1.1, HC2, 28), mat('#7FA650'), CX, HC2 / 2, CZ));
    // les bois au pied de la colline
    const tronc = new THREE.CylinderGeometry(0.06, 0.08, 0.35, 6);
    const feuillage = new THREE.IcosahedronGeometry(.34,2);
    const verts = ['#2e8b57', '#3aa565', '#1f5b45'];
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2;
      if (Math.sin(a) > 0.55 && Math.cos(a) > -0.3 && Math.cos(a) < 0.5) continue; // un chemin dégagé devant la porte
      const d = R + 1.35 + (i % 3) * 0.25;
      const arbre = new THREE.Group();
      arbre.position.set(CX + Math.cos(a) * d, 0, CZ + Math.sin(a) * d * 0.8);
      arbre.add(maille(tronc, mat('#8a5a33'), 0, 0.17, 0), maille(feuillage, mat(verts[i % 3]), 0, 0.7, 0));
      arbre.scale.setScalar(0.9 + (i % 4) * 0.12);
      celtes.add(arbre);
    }
    // le chemin qui monte à la porte
    const chemin = maille(new THREE.BoxGeometry(0.6, 0.02, 2.6), mat('#D8C08A'), CX + 0.05, 0.01, CZ + R + 1.2);
    celtes.add(chemin);
    const plateau = new THREE.Group();
    plateau.position.set(CX, HC2, CZ);
    celtes.add(plateau);

    let feu = null; // le feu de la forge (il vacille)
    const fabriquer = {
      rempart() {
        const g = new THREE.Group();
        const BOIS = mat('#8A5A33'), TERRE = mat('#9C7A4E'), PIERRE = mat('#A8A197');
        const n = 40;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2;
          if (Math.abs(a - Math.PI / 2) < 0.16) continue; // la porte, face à l'enfant
          const x = Math.cos(a) * (R - 0.15), z = Math.sin(a) * (R - 0.15);
          g.add(maille(new THREE.BoxGeometry(0.3, 0.16, 0.18), PIERRE, x, 0.08, z));
          const pieu = maille(new THREE.CylinderGeometry(0.05, 0.05, 0.5, 6), BOIS, x, 0.4, z);
          g.add(pieu);
        }
        const talus = maille(new THREE.TorusGeometry(R - 0.15, 0.1, 6, 40), TERRE, 0, 0.05, 0);
        talus.rotation.x = Math.PI / 2;
        g.add(talus);
        for (const s of [-1, 1]) g.add(maille(new THREE.BoxGeometry(0.08, 0.7, 0.08), BOIS, s * 0.22, 0.35, R - 0.15));
        g.add(maille(new THREE.BoxGeometry(0.56, 0.08, 0.1), BOIS, 0, 0.68, R - 0.15));
        return g;
      },
      maison() {
        const g = new THREE.Group();
        for (const [x, z, s] of [[-0.7, -0.35, 1], [0.15, -0.75, 0.9], [-0.35, 0.55, 0.85], [0.75, 0.15, 0.95]]) {
          const h = new THREE.Group();
          h.position.set(x, 0, z);
          h.scale.setScalar(s);
          h.add(maille(new THREE.CylinderGeometry(0.3, 0.3, 0.3, 16), mat('#E6D3A8'), 0, 0.15, 0));
          const chaume=mat('#C9A24A');
          h.add(maille(new THREE.ConeGeometry(0.42, 0.45, 20), chaume, 0, 0.52, 0));
          for(let j=0;j<3;j++){const ceinture=maille(new THREE.TorusGeometry(.35-j*.08,.018,5,20),mat('#aa843b'),0,.38+j*.095,0);ceinture.rotation.x=Math.PI/2;h.add(ceinture);}
          h.add(maille(new THREE.BoxGeometry(0.12, 0.2, 0.02), mat('#4A3A2A'), 0, 0.1, 0.3));
          g.add(h);
        }
        return g;
      },
      forge() {
        const g = new THREE.Group();
        g.position.set(1.0, 0, 0.85);
        g.add(maille(new THREE.BoxGeometry(0.55, 0.32, 0.42), mat('#B8763A'), 0, 0.16, 0));
        const toit = maille(new THREE.ConeGeometry(0.46, 0.32, 4), mat('#b99645'), 0, 0.48, 0);
        toit.rotation.y = Math.PI / 4;
        g.add(toit);
        feu = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.03), new THREE.MeshBasicMaterial({ color: '#F28C28' }));
        feu.position.set(0, 0.1, 0.215);
        g.add(feu);
        return g;
      },
    };

    const cartesCeltes = CELTES.map((o) => {
      const c = fabriquerCarte(o);
      c.support.scale.setScalar(0.01);
      celtes.add(c.support);
      return { ...c, o };
    });
    let qCeltes = -1, essayesCeltes = new Set();
    const exposerCeltes = () => {
      extra = { bon: qCeltes, cartes: cartesCeltes.map((c) => ({ point: pointCarte(c) })) };
      publier();
    };

    const niveauCeltes = async () => {
      phase = 'celtes-intro';
      hud.consigne('Niveau 2 : l\'oppidum celte');
      hud.bandeau('Niveau 2 !', '#7754BC', 1400);
      for (const z of zones) api.intouchable(z.g);
      for (const c of cartesLieux) api.intouchable(c.support);
      await Promise.all([athenes, ...cartesLieux.map((c) => c.support)].map((o) => api.tween(o.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.5)));
      athenes.visible = false;
      celtes.visible = true;
      celtes.scale.set(1, 0.01, 1);
      await api.tween(celtes.scale, { y: 1 }, 0.7, 'rebond');
      const t = 'Chez les Celtes, l\'oppidum est une ville fortifiée, en haut d\'une colline. Construisons-le !';
      hud.question(nb(t));
      dire(t);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      const ordre = api.melanger([0, 1, 2]);
      await Promise.all(cartesCeltes.map(async (c, i) => {
        c.support.position.set(X_CARTES[ordre[i]], 0.02, Z_CARTES);
        api.touchable(c.support, () => choisirCeltes(i));
        await api.attendre(i * 0.12);
        await api.tween(c.support.scale, { x: ECH, y: ECH, z: ECH }, 0.45, 'rebond');
      }));
      await api.attendre(3.5);
      questionCeltes();
    };

    const questionCeltes = () => {
      qCeltes++;
      phase = 'celtes';
      premier = true;
      essayesCeltes = new Set();
      cartesCeltes.forEach((c, i) => { cadreCouleur(c, i < qCeltes ? '#2E8B57' : '#E8731A'); c.support.scale.setScalar(ECH); });
      const q = CELTES[qCeltes].question;
      hud.consigne('Touche le bon panneau');
      hud.question(nb(q));
      dire(q);
      ouvert = true;
      coup++;
      exposerCeltes();
    };

    const choisirCeltes = (i) => {
      if (!ouvert || phase !== 'celtes' || essayesCeltes.has(i)) return;
      const c = cartesCeltes[i];
      ouvert = false;
      if (i === qCeltes) {
        marquer();
        cadreCouleur(c, '#2E8B57', '#0b3d22');
        hud.bandeau(premier ? 'Bravo !' : 'C\'est ça !', '#2E8B57', 1000);
        hud.question(nb(c.o.role));
        dire(c.o.role);
        api.jouer('Clapping_Run', { boucle: false, puis: 'Idle_11' });
        construire(c.o.id).catch(() => {});
        api.apres(0.8, () => c.cadre.material.emissive.set('#000000'));
        exposerCeltes();
        api.apres(4.4, () => { if (qCeltes + 1 < CELTES.length) questionCeltes(); else massalia().catch(() => {}); });
      } else {
        premier = false;
        essayesCeltes.add(i);
        cadreCouleur(c, '#C0392B');
        api.tween(c.support.scale, { x: ECH * 0.85, y: ECH * 0.85, z: ECH * 0.85 }, 0.25).catch(() => {});
        secouer(c.carte).catch(() => {});
        hud.bandeau('Pas tout à fait…', '#7754BC', 1000);
        const t = `${c.o.autre} Essaie encore !`;
        hud.question(nb(t));
        dire(t);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        exposerCeltes();
        api.apres(3.4, () => { hud.question(nb(CELTES[qCeltes].question)); ouvert = true; coup++; exposerCeltes(); });
      }
    };

    /** la pièce sort de terre sur le plateau, en rebondissant */
    const construire = async (id) => {
      const g = fabriquer[id]();
      const y = g.position.y;
      g.position.y = y + 2.2;
      g.scale.setScalar(0.6);
      plateau.add(g);
      await Promise.all([
        api.tween(g.position, { y }, 0.6, 'rebond'),
        api.tween(g.scale, { x: 1, y: 1, z: 1 }, 0.6, 'rebond'),
      ]);
      const p = new THREE.Vector3();
      g.getWorldPosition(p);
      api.etinceler(p.add(new THREE.Vector3(0, 0.4, 0)));
    };

    // ---------- le chariot d'amphores venu de Massalia (aucun animal dessiné : il roule seul, comme un jouet)
    const chariot = new THREE.Group();
    const caisse = maille(new THREE.BoxGeometry(0.7, 0.16, 0.45), mat('#8A5A33'), 0, 0.26, 0);
    chariot.add(caisse);
    for (const [x, z] of [[-0.24, -0.25], [0.24, -0.25], [-0.24, 0.25], [0.24, 0.25]]) {
      const roue = maille(new THREE.CylinderGeometry(0.13, 0.13, 0.05, 14), mat('#5E3519'), x, 0.13, z);
      roue.rotation.x = Math.PI / 2;
      chariot.add(roue);
    }
    const amphores = [];
    for (const [x, z] of [[-0.2, -0.1], [0, 0.1], [0.2, -0.1]]) {
      const amp = new THREE.Group();
      amp.position.set(x, 0.34, z);
      amp.add(maille(new THREE.SphereGeometry(0.09, 12, 10), mat('#C66B3D'), 0, 0.1, 0));
      amp.add(maille(new THREE.CylinderGeometry(0.03, 0.06, 0.12, 10), mat('#C66B3D'), 0, 0.22, 0));
      amp.add(maille(new THREE.ConeGeometry(0.05, 0.08, 10), mat('#C66B3D'), 0, -0.01, 0));
      amp.children[2].rotation.x = Math.PI;
      chariot.add(amp);
      amphores.push(amp);
    }
    const etiquetteMassalia = etiquette(['de Massalia'], 1.7, 0.46, '#2864B7', '#FFFFFF', 110);
    etiquetteMassalia.position.set(0, 0.95, 0);
    etiquetteMassalia.rotation.x = INCLINE;
    chariot.add(etiquetteMassalia);
    chariot.visible = false;
    celtes.add(chariot);
    let boutonsEls = [];

    const massalia = async () => {
      phase = 'massalia-intro';
      premier = true;
      for (const c of cartesCeltes) { api.intouchable(c.support); api.tween(c.support.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.4).catch(() => {}); }
      hud.consigne('Un chariot arrive !');
      chariot.visible = true;
      chariot.position.set(3.6, 0, CZ + R + 1.7);
      chariot.rotation.y = 0;
      await api.tween(chariot.position, { x: CX + 0.05 }, 2.0, 'sortie');
      hud.question(nb(MASSALIA.question));
      dire(MASSALIA.question);
      api.jouer('Talk_with_Left_Hand_Raised', { boucle: false, puis: 'Idle_11' });
      boutonsEls = api.boutons(MASSALIA.choix.map((ch, i) => ({
        html: `<span style="font-size:24px;line-height:1.1;display:block">${ch.bouton}</span>`,
        classe: i === 0 ? 'bleu' : 'violet',
        action: () => repondreMassalia(i),
      })));
      phase = 'massalia';
      ouvert = true;
      coup++;
      extra = { bon: MASSALIA.choix.findIndex((ch) => ch.bon) };
      publier();
    };

    const repondreMassalia = (i) => {
      if (!ouvert || phase !== 'massalia') return;
      const ch = MASSALIA.choix[i];
      ouvert = false;
      if (ch.bon) {
        marquer();
        api.boutons([]);
        hud.bandeau(premier ? 'Bravo !' : 'C\'est ça !', '#2E8B57', 1000);
        hud.question(nb(MASSALIA.oui));
        dire(MASSALIA.oui);
        api.jouer('Hop_with_Arms_Raised', { boucle: false, puis: 'Idle_11' });
        publier();
        accueillir().catch(() => {});
        api.apres(6.5, villes);
      } else {
        premier = false;
        if (boutonsEls[i]) { boutonsEls[i].disabled = true; boutonsEls[i].style.opacity = '0.35'; }
        hud.bandeau('Pas tout à fait…', '#7754BC', 1000);
        hud.question(nb(ch.non));
        dire(ch.non);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        publier();
        api.apres(3.6, () => { hud.question(nb(MASSALIA.question)); ouvert = true; coup++; publier(); });
      }
    };

    /** le chariot monte jusqu'à la porte ; les amphores sautent de joie */
    const accueillir = async () => {
      await api.tween(chariot.position, { z: CZ + R + 0.55 }, 1.4, 'entreeSortie');
      for (const [i, a] of amphores.entries()) {
        api.apres(i * 0.15, () => {
          api.tween(a.position, { y: 0.6 }, 0.25, 'sortie').then(() => api.tween(a.position, { y: 0.34 }, 0.3, 'rebond')).catch(() => {});
        });
      }
      api.etinceler(chariot.position.clone().add(new THREE.Vector3(0, 0.8, 0)), '#2864B7');
    };

    const villes = () => {
      phase = 'villes';
      publier();
      hud.consigne('L\'oppidum est construit !');
      hud.question(nb(VILLES));
      dire(VILLES);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.apres(7.5, finir);
    };

    const finir = () => {
      phase = 'fin';
      publier();
      hud.temps(1);
      let etoiles = 1;
      if (points >= total - (niveau2 ? 1 : 0)) etoiles = 3;
      else if (points >= total / 2) etoiles = 2;
      api.jouer(etoiles >= 2 ? 'Victory_Cheer' : 'Motivational_Cheer');
      hud.bandeau(niveau2 ? 'Cités construites !' : 'Cité construite !', '#2E8B57', 1600);
      const s = points > 1 ? 's' : '';
      const score = `${points} bonne${s} réponse${s} du premier coup sur ${total}.`;
      if (niveau2) {
        const t = 'Une cité grecque et un oppidum celte s\'organisent autour de lieux qui ont chacun un rôle.';
        hud.question(nb(t));
        api.terminer(etoiles, `${score} ${t}`);
      } else {
        const t = 'À Athènes, chaque lieu a son rôle. Fais l\'activité « Les mondes celtes » pour bâtir aussi un oppidum celte !';
        hud.question(nb(t));
        dire(t);
        api.terminer(etoiles, `${score} ${t}`);
      }
    };

    // ---------- départ
    api.boutons([]);
    hud.consigne('Bâtis ta cité');
    hud.question(nb(CONSIGNE));
    dire(CONSIGNE);
    exposer();
    const debut = async () => {
      phase = 'athenes-intro';
      const t = 'Athènes, au Ve siècle av. J.-C. Touche un panneau, puis sa place sur le terrain.';
      hud.question(nb(t));
      dire(t.replace('Ve siècle', 'cinquième siècle'));
      hud.consigne('Touche un panneau, puis sa place');
      await Promise.all(cartesLieux.map(async (c, i) => {
        await api.attendre(i * 0.12);
        await api.tween(c.support.scale, { x: ECH, y: ECH, z: ECH }, 0.45, 'rebond');
      }));
      phase = 'athenes';
      premier = true;
      ouvert = true;
      coup++;
      exposerAthenes();
    };
    api.apres(5.5, () => { debut().catch(() => {}); });

    // anneaux qui brillent doucement, feu de la forge qui vacille
    let t = 0;
    return (dt) => {
      t += dt;
      for (const z of zones) if (!z.occupee) z.anneau.material.opacity = 0.65 + Math.sin(t * 4) * 0.3;
      if (feu) feu.material.color.setHSL(0.07 + Math.sin(t * 9) * 0.02, 0.9, 0.55);
    };
  },
};
