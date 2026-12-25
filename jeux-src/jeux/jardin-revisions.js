// jeux/jardin-revisions.js
// Jeu — Le jardin des révisions (apprendre à apprendre, leçon 359 « Je révise un peu, plusieurs jours »).
// Chaque plante est une petite question. L'enfant place des arrosages (10 minutes de révision chacun) sur un
// calendrier du lundi au jeudi ; le contrôle est le vendredi. On rejoue ensuite la semaine, jour après jour :
// chaque nuit, la plante oublie un peu. Un arrosage donné après une nuit fait bien plus pousser qu'un arrosage de
// plus le même jour. Les plantes, le pot, le calendrier et la pluie sont dessinés en code ; le nuage est un objet
// animé officiel. Tout est calculé par le code : la croissance, le seuil de floraison et la meilleure répartition.
// Pas de chrono, pas de vies ; une erreur est toujours expliquée, puis l'enfant réessaie la même plante.

const JOURS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi'];
const OUBLI = 0.45; // part du souvenir qui reste après une nuit
const BASE = 0.15; // ce qu'apporte un arrosage quand la plante vient déjà de boire

// Questions des plantes : les calculs sont faits par le code.
const QUESTIONS = (() => {
  const a = 7, b = 5, c = 2, d = 3;
  return [
    { q: `${a} + ${b} = ?`, r: `${a} + ${b} = ${a + b}.` },
    { q: `${c} × ${d} = ?`, r: `${c} × ${d} = ${c * d}.` },
    { q: '« cat », en français ?', r: '« cat », c\'est « chat ».' },
    { q: 'Le contraire de « grand » ?', r: 'Le contraire de « grand », c\'est « petit ».' },
    { q: 'Combien de pattes a une araignée ?', r: 'Une araignée a 8 pattes.' },
    { q: 'Combien de jours dans une semaine ?', r: 'Il y a 7 jours dans une semaine.' },
  ];
})();

// n : nombre d'arrosages à placer ; bloque : jour sans révision possible (-1 : aucun).
const MANCHES = [
  { n: 3, bloque: -1 },
  { n: 2, bloque: -1 },
  { n: 3, bloque: 2, raison: 'Mercredi, sortie au parc : pas de révision ce jour-là.' },
  { n: 3, bloque: -1 },
  { n: 4, bloque: -1 },
  { n: 3, bloque: 0, raison: 'Lundi, tu rentres tard : pas de révision ce jour-là.' },
];
const PETALES = ['#7754BC', '#C0392B', '#2864B7', '#E8731A', '#7754BC', '#C0392B'];

const IDEE = 'Ton cerveau oublie un peu chaque jour. Pour bien retenir, révise un peu, plusieurs jours !';

/** Rejoue une semaine : plan = nombre d'arrosages par jour. Renvoie la taille finale et les étapes. */
function simuler(plan) {
  let taille = 0, eau = 0;
  const etapes = [];
  plan.forEach((k, d) => {
    etapes.push({ type: 'jour', d });
    for (let i = 0; i < k; i++) {
      taille += BASE + (1 - BASE) * (1 - eau);
      eau = 1;
      etapes.push({ type: 'eau', d, taille, eau });
    }
    eau *= OUBLI;
    etapes.push({ type: 'nuit', d, taille, eau });
  });
  return { taille, etapes };
}

/** Toutes les répartitions de n arrosages sur les jours permis. */
function repartitions(n, permis) {
  const res = [];
  const p = [0, 0, 0, 0];
  const rec = (d, reste) => {
    if (d === 4) { if (reste === 0) res.push([...p]); return; }
    if (!permis[d]) { p[d] = 0; rec(d + 1, reste); return; }
    for (let k = 0; k <= reste; k++) { p[d] = k; rec(d + 1, reste - k); }
    p[d] = 0;
  };
  rec(0, n);
  return res;
}

const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;

export default {
  id: 'jardin-revisions',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 4.4, 12.5], [0, 3.0, 0]], couche: [[0, 3.8, 11], [0, 2.2, 0]] });
    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });

    // ciel : il s'assombrit la nuit
    const JOUR_C = scene.background.clone();
    const NUIT_C = new THREE.Color('#4A5A8C');
    const ciel = { k: 0 };

    // ---------- le pot et la plante (dessinés en code)
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.42, 0.6, 28), mat('#E8731A'));
    pot.position.set(0, 0.3, -1.5);
    pot.castShadow = pot.receiveShadow = true;
    const bord = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.12, 28), mat('#C9621A'));
    bord.position.set(0, 0.6, -1.5);
    const terre = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.04, 28), mat('#6B4A2B'));
    terre.position.set(0, 0.65, -1.5);
    scene.add(pot, bord, terre);

    const plante = new THREE.Group();
    plante.position.set(0, 0.66, -1.5);
    scene.add(plante);
    const tige = new THREE.Group();
    plante.add(tige);
    const VERT = new THREE.Color('#2E8B57');
    const SEC = new THREE.Color('#A39A4E');
    const matVert = mat('#2E8B57');
    const geoTige = new THREE.CylinderGeometry(0.05, 0.08, 1, 10);
    geoTige.translate(0, 0.5, 0);
    const tronc = new THREE.Mesh(geoTige, matVert);
    tronc.castShadow = true;
    tige.add(tronc);
    const geoFeuille = new THREE.SphereGeometry(0.24, 16, 10);
    const feuilles = [0.28, 0.48, 0.66, 0.82].map((f, i) => {
      const m = new THREE.Mesh(geoFeuille, matVert);
      const cote = i % 2 ? 1 : -1;
      m.userData = { f, cote };
      m.rotation.set(0, 0, cote * 0.45);
      m.castShadow = true;
      tige.add(m);
      return m;
    });
    const fleur = new THREE.Group();
    tige.add(fleur);
    const coeur = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12), mat('#F2B33D'));
    coeur.position.set(0, 0, 0.06);
    fleur.add(coeur);
    const matPetale = mat(PETALES[0]);
    const geoPetale = new THREE.SphereGeometry(0.15, 12, 8);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const p = new THREE.Mesh(geoPetale, matPetale);
      p.scale.set(1, 0.6, 0.45);
      p.position.set(Math.cos(a) * 0.25, Math.sin(a) * 0.25, 0);
      p.rotation.set(0, 0, a);
      fleur.add(p);
    }
    fleur.scale.setScalar(0.001);
    const vue = { h: 0.25, hCible: 0.25, eau: 0.6, eauCible: 0.6 };

    // ---------- le nuage (objet animé officiel, simple décor)
    const nuage = await api.objet('nuage', { taille: 1.0, position: [0.35, 3.85, -2.4] });

    // ---------- la pluie
    const geoGoutte = new THREE.SphereGeometry(0.06, 8, 6);
    const matGoutte = mat('#2864B7');
    const pluie = () => {
      for (let i = 0; i < 6; i++) {
        const g = new THREE.Mesh(geoGoutte, matGoutte);
        g.scale.set(1, 1.7, 1);
        g.position.set((Math.random() - 0.5) * 0.8, 3.7 + Math.random() * 0.3, -1.5 + (Math.random() - 0.5) * 0.4);
        g.visible = false;
        scene.add(g);
        api.apres(i * 0.05, () => {
          g.visible = true;
          api.tween(g.position, { y: 0.72 }, 0.35, 'lineaire').then(() => scene.remove(g));
        });
      }
      api.apres(0.4, () => api.etinceler(new THREE.Vector3(0, 0.8, -1.2), '#2864B7'));
    };

    // ---------- le calendrier : un panneau par jour, du lundi au jeudi
    const banc = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.12, 0.6), mat('#6B4A2B'));
    banc.position.set(0, 0.06, 3.75);
    banc.receiveShadow = true;
    scene.add(banc);
    const jambes=[];
    for(const x of [-2.1,2.1])for(const z of [3.52,3.98]){const a=new THREE.Mesh(new THREE.BoxGeometry(.14,.17,.14),mat('#8A5A33'));a.position.set(x,.085,z);scene.add(a);jambes.push(a);}
    const galets=[];
    for(let i=0;i<8;i++){const a=new THREE.Mesh(new THREE.SphereGeometry(.10,10,6),mat('#d6c6a9'));a.scale.set(1,.35,.8);a.position.set(Math.sin(i/8*Math.PI*2)*.92,.05,-1.5+Math.cos(i/8*Math.PI*2)*.92);scene.add(a);galets.push(a);}

    const POS = {
      1: [[128, 189]],
      2: [[78, 189], [178, 189]],
      3: [[78, 150], [178, 150], [128, 244]],
      4: [[78, 150], [178, 150], [78, 246], [178, 246]],
    };
    const goutte = (g, x, y, r) => {
      g.fillStyle = '#2864B7';
      g.beginPath(); g.arc(x, y + 0.35 * r, r, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.moveTo(x, y - 1.35 * r); g.lineTo(x + 0.88 * r, y); g.lineTo(x - 0.88 * r, y); g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.55)';
      g.beginPath(); g.ellipse(x - 0.35 * r, y + 0.15 * r, 0.18 * r, 0.32 * r, -0.4, 0, Math.PI * 2); g.fill();
    };
    const dessiner = (t) => {
      const g = t.c.getContext('2d');
      const W = 256, H = 300;
      g.clearRect(0, 0, W, H);
      g.fillStyle = t.bloque ? '#D5D9E0' : '#FFF8EC';
      g.fillRect(0, 0, W, H);
      g.fillStyle = t.allume ? '#F2B33D' : t.bloque ? '#8A94A6' : '#1F5B45';
      g.fillRect(0, 0, W, 78);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      let px = 46;
      g.font = `800 ${px}px sans-serif`;
      while (g.measureText(JOURS[t.d]).width > 232 && px > 24) { px -= 2; g.font = `800 ${px}px sans-serif`; }
      g.fillStyle = t.allume ? '#23324A' : '#FFFFFF';
      g.fillText(JOURS[t.d], W / 2, 42);
      if (t.bloque) {
        g.fillStyle = '#5B6475';
        g.font = '800 34px sans-serif';
        g.fillText('Pas de', W / 2, 165);
        g.fillText('révision', W / 2, 210);
      } else if (t.n === 0) {
        g.strokeStyle = '#CFC6B5';
        g.lineWidth = 12;
        g.lineCap = 'round';
        g.beginPath(); g.moveTo(128, 155); g.lineTo(128, 223); g.moveTo(94, 189); g.lineTo(162, 189); g.stroke();
      } else {
        const r = t.n > 2 ? 28 : 34;
        for (const [x, y] of POS[Math.min(4, t.n)]) goutte(g, x, y, r);
      }
      g.strokeStyle = t.allume ? '#F2B33D' : '#23324A';
      g.lineWidth = t.allume ? 16 : 6;
      g.strokeRect(g.lineWidth / 2, g.lineWidth / 2, W - g.lineWidth, H - g.lineWidth);
      t.tex.needsUpdate = true;
    };

    const tuiles = JOURS.map((nom, d) => {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 300;
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      const g = new THREE.Group();
      g.position.set(-1.725 + d * 1.15, 0.12, 3.8);
      g.rotation.set(-0.12, 0, 0);
      const dos = new THREE.Mesh(new THREE.BoxGeometry(0.98, 1.2, 0.08), mat('#8A5A33'));
      dos.position.set(0, 0.6, 0);
      dos.castShadow = true;
      const face = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.12), new THREE.MeshBasicMaterial({ map: tex }));
      face.position.set(0, 0.6, 0.045);
      g.add(dos, face);
      scene.add(g);
      const t = { d, g, c, tex, n: 0, bloque: false, allume: false };
      dessiner(t);
      api.touchable(g, () => toucherJour(d));
      return t;
    });
    const bosse = (t) => api.tween(t.g.scale, { x: 1.08, y: 1.08, z: 1.08 }, 0.1).then(() => api.tween(t.g.scale, { x: 1, y: 1, z: 1 }, 0.3, 'rebond'));

    // ---------- Renardeau, à gauche du pot
    renard.groupe.position.set(-2.15, 0, -0.8);
    renard.groupe.rotation.set(0, 0.35, 0);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    api.touchable(renard.groupe, () => {
      if (!ouvert) return;
      api.dire(texteConsigne());
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
    });
    api.boutons([]);

    // ---------- état de la partie
    const tirage = api.melanger(QUESTIONS);
    let cfg = null, q = null, manche = -1, essai = 0, juste = 0, ouvert = false, fini = false, temps = 0,indices=0,indiceDonne=false;
    const places = () => tuiles.reduce((s, t) => s + t.n, 0);
    const hauteur = (taille) => 0.25 + 2.35 * (taille / cfg.meilleur);

    const ecran = (t) => {
      camera.updateMatrixWorld();
      t.g.updateMatrixWorld();
      const v = t.g.localToWorld(new THREE.Vector3(0, 0.6, 0.05)).project(camera);
      return [Math.round(((v.x + 1) / 2) * innerWidth), Math.round(((1 - v.y) / 2) * innerHeight)];
    };
    const exposer = () => {
      window.__jardin = {
        ouvert, fini, manche, essai,indices,galets:galets.length,
        n: cfg ? cfg.n : 0,
        bloque: cfg ? cfg.bloque : -1,
        solution: cfg ? cfg.solution : [],
        places: tuiles.map((t) => t.n),
        tuiles: tuiles.map(ecran),
      };
    };

    const texteConsigne = () => `Question : ${q.q} Place ${pluriel(cfg.n, 'arrosage')} avant vendredi.${cfg.raison ? ' ' + cfg.raison : ''}`;
    const majJauge=()=>hud.jauge(`${places()}/${cfg.n} arrosages · ${tuiles.filter(t=>t.n>0).length} jours`,places()/cfg.n);

    const boutonsManche = () => api.boutons([
      { html: '<span style="font-size:17px">↺ Effacer</span>', classe: 'encre texte', action: effacer, touche: 'Backspace' },
      { html: '<span style="font-size:17px">💧 Arroser</span>', classe: 'bleu texte', action: arroser, touche: 'Enter' },
      {html:'<span style="font-size:17px">Indice</span>',classe:'texte violet',action:()=>{if(!ouvert||indiceDonne)return;indiceDonne=true;indices++;hud.question('Essaie après une nuit : étale les arrosages sur plusieurs jours.');api.dire('Répartis les arrosages sur plusieurs jours.');exposer();}},
    ]);

    const preparer = () => {
      for (const t of tuiles) {
        t.n = 0;
        t.bloque = t.d === cfg.bloque;
        t.allume = false;
        dessiner(t);
      }
      vue.hCible = 0.25;
      vue.eauCible = 0.6;
      api.tween(fleur.scale, { x: 0.001, y: 0.001, z: 0.001 }, 0.3);
      ciel.k = 0;
    };

    const nouvelle = () => {
      manche++;
      if (manche >= MANCHES.length) return finir();
      cfg = { ...MANCHES[manche] };
      q = tirage[manche % tirage.length];
      essai = 0;indiceDonne=false;
      // seuil de floraison et meilleure répartition, calculés en essayant toutes les répartitions
      const permis = JOURS.map((_, d) => d !== cfg.bloque);
      const tous = repartitions(cfg.n, permis).map((p) => ({ p, taille: simuler(p).taille }));
      const distincts = tous.filter((x) => x.p.every((k) => k <= 1));
      cfg.seuil = Math.min(...distincts.map((x) => x.taille));
      const meilleur = tous.reduce((a, b) => (b.taille > a.taille + 1e-9 ? b : a));
      cfg.meilleur = meilleur.taille;
      cfg.solution = meilleur.p.flatMap((k, d) => new Array(k).fill(d));
      matPetale.color.set(PETALES[manche % PETALES.length]);
      preparer();
      boutonsManche();
      hud.consigne(`Plante ${manche + 1} / ${MANCHES.length} · contrôle vendredi`);
      hud.question(texteConsigne());
      majJauge();
      const aide = manche === 0 ? ' Touche un jour pour y mettre un arrosage, puis touche Arroser.' : '';
      api.dire(`${texteConsigne()}${aide}`);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.apres(0.5, () => { ouvert = true; exposer(); });
    };

    const reessayer = () => {
      essai++;
      preparer();
      boutonsManche();
      hud.question(`On réessaie ! ${texteConsigne()}`);
      hud.consigne(`Plante ${manche + 1} / ${MANCHES.length} · contrôle vendredi`);
      majJauge();
      api.dire('On réessaie ! Mets un arrosage par jour, sur des jours différents.');
      ouvert = true;
      exposer();
    };

    function toucherJour(d) {
      if (!ouvert || !cfg) return;
      const t = tuiles[d];
      if (t.bloque) {
        hud.bandeau('Pas ce jour-là', '#7754BC', 1200);
        api.dire(cfg.raison);
        return;
      }
      if (places() >= cfg.n) {
        hud.bandeau('Touche « Arroser »', '#2864B7', 1200);
        return;
      }
      t.n++;
      dessiner(t);
      bosse(t);
      majJauge();
      if (places() === cfg.n) hud.consigne('Tout est placé : touche « Arroser » !');
      exposer();
    }

    function effacer() {
      if (!ouvert) return;
      for (const t of tuiles) { t.n = 0; dessiner(t); }
      majJauge();
      hud.consigne(`Plante ${manche + 1} / ${MANCHES.length} · contrôle vendredi`);
      exposer();
    }

    async function arroser() {
      if (!ouvert) return;
      const reste = cfg.n - places();
      if (reste > 0) {
        hud.bandeau(`Place encore ${pluriel(reste, 'arrosage')}`, '#2864B7', 1300);
        return;
      }
      ouvert = false;
      exposer();
      api.boutons([]);
      hud.jauge(null);
      const plan = tuiles.map((t) => t.n);
      const { taille, etapes } = simuler(plan);
      api.jouer('Idle_11');
      // la semaine défile : chaque arrosage fait pousser, chaque nuit fait oublier un peu
      for (const e of etapes) {
        const t = tuiles[e.d];
        if (e.type === 'jour') {
          hud.consigne(JOURS[e.d]);
          api.tween(ciel, { k: 0 }, 0.25);
          t.allume = true;
          dessiner(t);
          bosse(t);
          await api.attendre(0.4);
        } else if (e.type === 'eau') {
          pluie();
          await api.attendre(0.4);
          vue.hCible = hauteur(e.taille);
          vue.eauCible = e.eau;
          await api.attendre(0.3);
        } else {
          t.allume = false;
          dessiner(t);
          hud.consigne('La nuit, on oublie un peu…');
          api.tween(ciel, { k: 1 }, 0.3);
          vue.eauCible = e.eau;
          await api.attendre(0.5);
        }
      }
      api.tween(ciel, { k: 0 }, 0.3);
      hud.consigne('Vendredi : le contrôle !');
      await api.attendre(0.6);

      if (taille >= cfg.seuil - 1e-9) {
        // la plante fleurit
        api.tween(fleur.scale, { x: 1, y: 1, z: 1 }, 0.7, 'elastique');
        vue.eauCible = 1;
        api.etinceler(new THREE.Vector3(0, 0.66 + vue.h + 0.2, -1.2));
        nuage?.reagir(true);
        if (essai === 0) hud.score(++juste);
        hud.temps((manche + 1) / MANCHES.length);
        hud.bandeau('Elle fleurit !', '#2E8B57', 1200);
        const phrase = `Elle fleurit ! Tu as espacé les arrosages. ${q.r}`;
        hud.question(phrase);
        api.dire(phrase);
        api.jouer('Victory_Cheer', { boucle: false, puis: 'Idle_11' });
        api.apres(4.8, nouvelle);
      } else {
        // explication calculée d'après le plan de l'enfant
        const plein = plan.findIndex((k) => k === cfg.n);
        let expl;
        if (plein === 3) expl = 'Tout la veille du contrôle, d\'un coup : la plante a vite oublié. Un peu chaque jour, c\'est mieux !';
        else if (plein >= 0) expl = `Tout d'un coup le ${JOURS[plein].toLowerCase()} : la plante a trop bu en une fois, puis elle a oublié.`;
        else {
          const d = plan.findIndex((k) => k >= 2);
          expl = `Deux arrosages le ${JOURS[d].toLowerCase()}, c'est presque comme un seul. Espace-les sur des jours différents !`;
        }
        nuage?.reagir(false);
        hud.bandeau('Pas encore de fleur', '#C0392B', 1600);
        hud.question(expl);
        api.dire(expl);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Talk_with_Left_Hand_Raised' });
        api.apres(5.5, () => { api.jouer('Idle_11'); reessayer(); });
      }
    }

    const finir = () => {
      fini = true;
      ouvert = false;
      hud.question(null);
      hud.jauge(null);
      hud.consigne('');
      api.boutons([]);
      exposer();
      api.jouer(juste >= 3 ? 'Victory_Cheer' : 'Motivational_Cheer');
      const s = juste > 1 ? 's' : '';
      const phrase = juste > 0
        ? `${juste} plante${s} fleurie${s} du premier coup ! Réviser un peu, plusieurs jours, aide à retenir.`
        : 'Tes plantes ont fleuri ! Réviser un peu, plusieurs jours, aide à retenir.';
      api.dire(phrase);
      api.terminer(juste >= 5 ? 3 : juste >= 3 ? 2 : 1, phrase);
    };

    // ---------- présentation
    hud.consigne('Le jardin des révisions');
    hud.question(`${IDEE} Un arrosage, c'est 10 minutes de révision.`);
    hud.temps(0);
    hud.score(0);
    api.dire(`Le jardin des révisions ! ${IDEE} On appelle cela espacer les révisions. Un arrosage, c'est 10 minutes de révision.`);
    exposer();
    api.apres(6.5, nouvelle);

    return (dt) => {
      temps += dt;
      const k = Math.min(1, dt * 5);
      vue.h += (vue.hCible - vue.h) * k;
      vue.eau += (vue.eauCible - vue.eau) * k;
      tronc.scale.set(1, vue.h, 1);
      const s = 0.35 + 0.65 * Math.min(1, vue.h / 2.6);
      for (const f of feuilles) {
        f.scale.set(s, s * 0.3, s * 0.55);
        f.position.set(f.userData.cote * 0.2 * s, vue.h * f.userData.f, 0);
      }
      fleur.position.set(0, vue.h + 0.05, 0.02);
      const soif = 1 - vue.eau;
      tige.rotation.set(0, 0, soif * 0.38 + Math.sin(temps * 1.6) * 0.03);
      matVert.color.copy(VERT).lerp(SEC, soif * 0.85);
      scene.background.copy(JOUR_C).lerp(NUIT_C, ciel.k);
    };
  },
};
