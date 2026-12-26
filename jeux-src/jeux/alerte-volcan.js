// jeux/alerte-volcan.js
// Jeu — Alerte volcan (Terre et espace, après la leçon « Les volcans »).
// Le volcan sculpté officiel fume au loin, derrière un petit village. À chaque manche, Renardeau pose une question.
// Une manche sur deux porte sur la leçon (magma, lave, cratère, éruption effusive ou explosive, volcanologues).
// L'autre porte sur les bons gestes (écouter les consignes, partir avec un adulte, se protéger des cendres).
// L'enfant touche un gros bouton. Une erreur est toujours expliquée. Personne n'est blessé.
// Il n'y a ni chrono ni vies. Les effets sont dessinés en code ; le modèle officiel est local, avec un repli simple.
import { decorVolcan } from '../decor-exploration-studio.js';
import { modeleOfficiel, toile, cielDegrade, themeHud } from '../pilotes-visuels.js';

const LECON = [
  { q: 'Sous la terre, il fait si chaud que des roches fondent. Comment s\'appelle cette roche fondue ?', bon: 'Le magma', faux: ['La neige', 'Le sable'], fait: 'La roche fondue sous la terre, c\'est le magma.', effet: 'fumee' },
  { q: 'Le magma sort du volcan. Comment s\'appelle-t-il dehors ?', bon: 'La lave', faux: ['La boue', 'La glace'], fait: 'En surface, le magma s\'appelle la lave.', effet: 'lave' },
  { q: 'Le magma remonte par la cheminée. Par où sort-il du volcan ?', bon: 'Le cratère', faux: ['Les racines', 'La rivière'], fait: 'Le magma monte par la cheminée et sort par le cratère, en haut du volcan.', effet: 'fumee' },
  { q: 'La lave est fluide et coule comme une rivière de feu. Quelle éruption est-ce ?', bon: 'Effusive', faux: ['Explosive'], fait: 'Une lave fluide qui coule, c\'est une éruption effusive, comme au Piton de la Fournaise, à La Réunion.', effet: 'lave' },
  { q: 'La lave épaisse bouche la cheminée. Les gaz la font exploser en cendres. Quelle éruption est-ce ?', bon: 'Explosive', faux: ['Effusive'], fait: 'Une lave épaisse qui explose en cendres et en blocs, c\'est une éruption explosive. C\'est arrivé à la montagne Pelée, en Martinique, en 1902.', effet: 'cendres' },
  { q: 'Qui surveille les volcans pour prévenir la population ?', bon: 'Volcanologue', faux: ['Boulanger', 'Facteur'], fait: 'Les volcanologues surveillent les volcans pour prévenir la population.', effet: 'fumee' },
];
// Gestes adaptés enfants, source officielle : https://www.georisques.gouv.fr/sites/default/files/2024-10/PIMS.pdf
const SECURITE = [
  { q: 'Le volcan se réveille. Les secours donnent des consignes. Que fais-tu ?', bon: 'J\'écoute', faux: ['Je vais voir', 'Je joue'], fait: 'D\'abord, écoute les autorités et reste avec ton adulte de confiance.', effet: 'fumee' },
  { q: 'Les autorités demandent une évacuation. Avec qui pars-tu ?', bon: 'Un adulte', faux: ['Tout seul', 'Mon doudou'], fait: 'On suit l’évacuation indiquée par les autorités avec un adulte.', effet: 'lave' },
  { q: 'Des cendres tombent du ciel. Que fais-tu ?', bon: 'Je me couvre', faux: ['Je les goûte', 'Je danse'], fait: 'On se protège des cendres. On couvre son nez, sa bouche et ses yeux.', effet: 'cendres' },
  { q: 'Où te mets-tu à l\'abri des cendres ?', bon: 'Dans un bâtiment clos', faux: ['Dans le parc', 'Sur le toit'], fait: 'On reste dans un bâtiment clos, portes et fenêtres fermées, avec un adulte qui suit les consignes officielles.', effet: 'cendres' },
];
const MANCHES = 8;
const IDEE = 'Sous la terre, le magma remonte et sort par le cratère : c\'est une éruption. Quand un volcan se réveille, on écoute les consignes.';
const COULEURS = ['texte', 'bleu texte', 'violet texte'];

export default {
  id: 'alerte-volcan',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    themeHud('volcan');
    scene.background = cielDegrade(THREE, '#aa778c', '#edb589', [[0.7, 0.48, 0.72, 'rgba(255,215,146,.65)']]);
    scene.fog = new THREE.Fog('#d7a07d', 17, 47);
    for (const o of scene.children) {
      if (o.isHemisphereLight) { o.color.set('#fff2cf'); o.groundColor.set('#78503d'); o.intensity = 1.65; }
      if (o.isDirectionalLight) { o.color.set('#ffe3b3'); o.intensity = 2.3; o.position.set(-5, 8, 6); }
    }
    decorVolcan(api);
    api.cadrer({ debout: [[0, 3.8, 11.8], [0, 3.1, -4.5]], couche: [[0, 3.8, 12.5], [0, 3.1, -4.5]] });
    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
    const sol = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), mat('#ac8960'));
    sol.rotation.x = -Math.PI / 2; sol.receiveShadow = true; scene.add(sol);
    const refuge = new THREE.Mesh(new THREE.CircleGeometry(4.3, 40), mat('#afa76f'));
    refuge.rotation.x = -Math.PI / 2; refuge.position.set(0, 0.015, 1.9); refuge.scale.y = 0.65; refuge.receiveShadow = true; scene.add(refuge);
    // Relief doux à l'horizon : un village reste au premier plan, loin du volcan.
    for (const [x, z, h] of [[-8, -14, 5], [7, -15, 5.5], [-12, -18, 7], [13, -19, 7]]) {
      const colline = new THREE.Mesh(new THREE.ConeGeometry(6.5, h, 9), mat('#99765e'));
      colline.position.set(x, h / 2 - 0.35, z); scene.add(colline);
    }

    // ---------- volcan sculpté officiel (modèle de la région du Feu), et repli autonome
    const VZ = -7.2, VH = 5.8, RHAUT = 0.9, RBAS = 4.2;
    const volcanModele = await modeleOfficiel(THREE, 'aventure/volcan', VH);
    const matieresLave = [];
    if (volcanModele) {
      volcanModele.groupe.position.set(0, 0, VZ);
      volcanModele.groupe.traverse(o => {
        if (!o.isMesh) return;
        for (const m of [o.material].flat()) if (m?.name === 'lave') {
          // Le fichier a déjà de vraies coulées sculptées et texturées.
          m.emissiveIntensity = 0.8; matieresLave.push(m);
        }
      });
      scene.add(volcanModele.groupe);
    }
    const laves = []; let matCratere = null;
    if (!volcanModele) {
      const volcan = new THREE.Mesh(new THREE.CylinderGeometry(RHAUT, RBAS, VH, 32), mat('#7A5A45'));
      volcan.position.set(0, VH / 2, VZ); volcan.castShadow = volcan.receiveShadow = true; scene.add(volcan);
      const bord = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.12, 8, 32), mat('#4E3A2E'));
      bord.rotation.x = Math.PI / 2; bord.position.set(0, VH + 0.02, VZ); scene.add(bord);
      matCratere = new THREE.MeshBasicMaterial({ color: '#E8731A' });
      const cratere = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.06, 32), matCratere);
      cratere.position.set(0, VH + 0.01, VZ); scene.add(cratere);
      const pente = Math.atan((RBAS - RHAUT) / VH), longueur = Math.hypot(RBAS - RHAUT, VH);
      const matLave = new THREE.MeshBasicMaterial({ color: '#E8531A', side: THREE.DoubleSide });
      for (const angle of [0, 0.55, -0.5]) {
        const geo = new THREE.PlaneGeometry(0.45, longueur); geo.translate(0, -longueur / 2, 0);
        const coulee = new THREE.Mesh(geo, matLave); coulee.rotation.x = -pente;
        coulee.position.set(0, VH + 0.02, RHAUT + 0.06); coulee.scale.y = 0.001;
        const pivot = new THREE.Group(); pivot.position.set(0, 0, VZ); pivot.rotation.y = angle; pivot.add(coulee); scene.add(pivot); laves.push(coulee);
      }
    }
    let nLave = 0, laveActive = 0;
    const lueur = new THREE.Sprite(new THREE.SpriteMaterial({
      map: toile(THREE, 96, 96, (g, w, h) => {
        const r = g.createRadialGradient(w/2,h/2,2,w/2,h/2,w/2);
        r.addColorStop(0,'rgba(255,234,130,.94)'); r.addColorStop(0.45,'rgba(255,113,35,.48)'); r.addColorStop(1,'rgba(255,99,15,0)');
        g.fillStyle=r;g.fillRect(0,0,w,h);
      }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .7
    }));
    lueur.position.set(0, VH - 0.15, VZ + 0.3); lueur.scale.setScalar(1.7); scene.add(lueur);

    // ---------- village : maisons officielles (deux modèles, sans personnage dessiné)
    const maisons = [[2.55, -1.7, 'maison-1', '#FFF8EC'], [-2.7, -2.0, 'maison-3', '#F2B33D']];
    await Promise.all(maisons.map(async ([x, z, fichier, c]) => {
      const officiel = await modeleOfficiel(THREE, 'aventure/' + fichier, 1.55, { rotation: x > 0 ? -.16 : .16 });
      if (officiel) { officiel.groupe.position.set(x,0,z); scene.add(officiel.groupe); return; }
      const corps = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.9, 1.0), mat(c)); corps.position.set(x, 0.45, z); corps.castShadow = corps.receiveShadow = true;
      const toit = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.7, 4), mat('#C0392B')); toit.rotation.y = Math.PI / 4; toit.position.set(x, 1.25, z); toit.castShadow = true;
      scene.add(corps, toit);
    }));

    // ---------- fumée qui sort du cratère
    const geoB = new THREE.SphereGeometry(0.5, 9, 7);
    const bouffees = [];
    for (let i = 0; i < 23; i++) {
      const m = new THREE.Mesh(geoB, new THREE.MeshLambertMaterial({ color: '#a69b96', transparent: true, opacity: 0, depthWrite: false }));
      m.visible = false;
      scene.add(m);
      bouffees.push({ m, t: 0, vie: 1, actif: false, vx: 0 });
    }
    const souffler = () => {
      const b = bouffees.find((x) => !x.actif);
      if (!b) return;
      b.actif = true;
      b.t = 0;
      b.vie = 2.6 + Math.random();
      b.vx = 0.2 + (Math.random() - 0.5) * 0.4;
      b.m.position.set((Math.random() - 0.5) * 0.6, VH + 0.2, VZ + (Math.random() - 0.5) * 0.6);
      b.m.visible = true;
    };

    // ---------- cendres / braises : deux nuages de points réutilisés, deux dessins au lieu de 70 maillages
    const creerNuage = (n, couleur, size) => {
      const positions = new Float32Array(n * 3); positions.fill(-1000);
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(positions, 3).setUsage(THREE.DynamicDrawUsage));
      const points = new THREE.Points(geo, new THREE.PointsMaterial({ color: couleur, size, transparent: true, opacity: .8, depthWrite: false }));
      points.frustumCulled = false; scene.add(points); return { positions, geo };
    };
    const cendreNuage = creerNuage(64, '#645953', 0.085);
    const braisesNuage = creerNuage(26, '#ffd48c', 0.11);
    const grains = Array.from({length:64}, () => ({ actif:false, vx:0, vy:0 }));
    const braises = Array.from({length:26}, () => ({ actif:false, t:0, vx:0, vy:0, vz:0 }));
    const semer = () => {
      const i = grains.findIndex(x => !x.actif); if (i < 0) return;
      const g = grains[i]; g.actif=true;g.vx=.3+Math.random()*.3;g.vy=1.2+Math.random()*.8;
      cendreNuage.positions.set([-3.5+Math.random()*6.5,6.5+Math.random()*1.5,-3+Math.random()*5], i*3);
    };
    const etincelle = () => {
      const i = braises.findIndex(x=>!x.actif); if(i<0) return;
      const g=braises[i];g.actif=true;g.t=0;g.vx=(Math.random()-.5)*1.3;g.vy=1.1+Math.random()*.8;g.vz=(Math.random()-.5)*.8;
      braisesNuage.positions.set([(Math.random()-.5)*.65,VH-.05,VZ+(Math.random()-.5)*.6],i*3);
    };
    let force = 1, cendres = 0, accuF = 0, accuC = 0, accuE = 0, temps = 0;
    const illustrer = (effet) => {
      if (effet === 'lave') { laveActive = 8; if (nLave < laves.length) api.tween(laves[nLave++].scale, { y: 1 }, 2.5, 'entreeSortie'); }
      if (effet === 'cendres') { force = 3; cendres = 9; }
      if (effet === 'fumee') force = Math.min(3, force + 0.5);
    };

    // ---------- Renardeau et un compagnon
    renard.groupe.position.set(-1.8, 0, 1);
    renard.groupe.scale.setScalar(0.9);
    renard.groupe.rotation.set(0, 0.25, 0);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    const ami = await api.animal('mouton', { taille: 0.8, position: [1.7, 0, 1.3], tourne: -0.3 });

    // ---------- déroulé : leçon et bons gestes, en alternance
    const choisisL = api.melanger(LECON.map((_, i) => i)).slice(0, MANCHES / 2).sort((a, b) => a - b).map((i) => LECON[i]);
    const tirage = [];
    for (let i = 0; i < MANCHES / 2; i++) tirage.push(choisisL[i], SECURITE[i]);

    let erreursManche=0;
    let manche = -1, juste = 0, ouvert = false, fini = false, bon = -1, els = [], labels = [];
    const exposer = () => {
      const e = { ouvert, fini, manche, erreurs:erreursManche, bon, nb: labels.length, labels, volcanOfficiel: !!volcanModele };
      window.__alerteVolcan = e;
      window['__alerte-volcan'] = e;
    };

    api.touchable(renard.groupe, () => {
      if (ouvert && tirage[manche]) { api.dire(tirage[manche].q); api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' }); }
    });

    const finir = () => {
      fini = true;
      ouvert = false;
      api.boutons([]);
      hud.question(null);
      hud.consigne('Tout le monde est à l\'abri !');
      force = 0.6;
      cendres = 0; laveActive=0;
      exposer();
      api.jouer(juste >= 5 ? 'Victory_Cheer' : 'Motivational_Cheer');
      ami?.reagir(true);
      api.terminer(juste >= 7 ? 3 : juste >= 5 ? 2 : 1,
        `${juste} sur ${MANCHES} ! Le magma sort en lave par le cratère, et on écoute les consignes.`);
    };

    const choisir = (i) => {
      if (!ouvert) return;
      ouvert = false;
      exposer();
      const q = tirage[manche];
      if (i === bon) {
        hud.temps((manche+1)/MANCHES);if(els[bon])els[bon].className='gros vert texte';
        if(!erreursManche)hud.score(++juste);
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        hud.question(q.fait);
        api.dire(`Bravo ! ${q.fait}`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        api.etinceler(new THREE.Vector3(-1.8, 1.9, 1.4));
        ami?.reagir(true);
        api.apres(5, nouvelle);
      } else {
        erreursManche++;
        if (els[i]) els[i].className = 'gros encre texte';
        hud.bandeau(`C'était : ${q.bon}`, '#C0392B', 2000);
        hud.question(`La bonne réponse : ${q.bon}. ${q.fait}`);
        api.dire(`Pas tout à fait. La bonne réponse, c'était : ${q.bon}. ${q.fait}`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        ami?.reagir(false);
        api.apres(7,()=>{hud.question(q.q);els=api.boutons(labels.map((t,k)=>({html:t,classe:COULEURS[k],action:()=>choisir(k),touche:String(k+1)})));ouvert=true;exposer();});
      }
    };

    const nouvelle = () => {
      manche++;
      if (manche >= MANCHES) return finir();
      const q = tirage[manche];erreursManche=0;
      labels = api.melanger([q.bon, ...q.faux]);
      bon = labels.indexOf(q.bon);
      els = api.boutons(labels.map((t, k) => ({ html: t, classe: COULEURS[k], action: () => choisir(k), touche: String(k + 1) })));
      illustrer(q.effet);
      hud.consigne(`Alerte volcan ${manche + 1} / ${MANCHES}`);
      hud.question(q.q);
      api.dire(q.q);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      exposer();
      api.apres(0.5, () => { if (!fini) { ouvert = true; exposer(); } });
    };

    api.boutons([]);
    hud.score(0);
    hud.temps(0);
    hud.consigne('Écoute, puis touche la bonne réponse.');
    hud.question(IDEE);
    api.dire(`Alerte volcan ! ${IDEE}`);
    exposer();
    api.apres(6.5, nouvelle);

    return (dt) => {
      temps += dt;
      // le cratère rougeoie
      laveActive = Math.max(0, laveActive - dt);
      matCratere?.color.setHSL(0.07 + 0.02 * Math.sin(temps * 3), 0.95, 0.5 + 0.06 * Math.sin(temps * 5));
      for (const m of matieresLave) {
        m.emissiveIntensity = .8 + .11 * Math.sin(temps * 3) + (laveActive > 0 ? .7 : 0);
        for (const t of new Set([m.map, m.emissiveMap])) if (t) t.offset.y = -temps*.012 % 1;
      }
      const l = 1.7 + .13 * Math.sin(temps*2.7) + (laveActive>0 ? .22 : 0); lueur.scale.setScalar(l);
      lueur.material.opacity = fini ? .36 : .7;
      accuE += dt * (laveActive > 0 ? 11 : 3);
      while(accuE>=1){accuE--;etincelle();}
      for(let i=0;i<braises.length;i++){const g=braises[i];if(!g.actif)continue;const j=i*3;g.t+=dt;
        if(g.t>1.6){g.actif=false;braisesNuage.positions.set([-1000,-1000,-1000],j);continue;}
        braisesNuage.positions[j]+=g.vx*dt;braisesNuage.positions[j+1]+=g.vy*dt;braisesNuage.positions[j+2]+=g.vz*dt;
      }
      braisesNuage.geo.attributes.position.needsUpdate=true;
      // fumée
      accuF += dt * force * 2.5;
      while (accuF >= 1) { accuF -= 1; souffler(); }
      for (const b of bouffees) {
        if (!b.actif) continue;
        b.t += dt;
        const k = b.t / b.vie;
        b.m.position.y += dt * 1.0;
        b.m.position.x += dt * b.vx;
        b.m.scale.setScalar(0.5 + k * 1.6);
        b.m.material.opacity = 0.75 * (1 - k) * Math.min(1, k * 5);
        if (k >= 1) { b.actif = false; b.m.visible = false; }
      }
      // cendres
      if (cendres > 0) {
        cendres -= dt;
        accuC += dt * 22;
        while (accuC >= 1) { accuC -= 1; semer(); }
      }
      for (let i=0;i<grains.length;i++) {
        const g=grains[i];if(!g.actif)continue;const j=i*3;
        cendreNuage.positions[j+1] -= dt*g.vy;cendreNuage.positions[j] += dt*g.vx;
        if(cendreNuage.positions[j+1]<.02){g.actif=false;cendreNuage.positions.set([-1000,-1000,-1000],j);}
      }
      cendreNuage.geo.attributes.position.needsUpdate=true;
      if (cendres <= 0 && force > 1.2 && !fini) force = Math.max(1.2, force - dt * 0.1);
    };
  },
};
