// jeux/rythme-tambour.js
// Jeu — Le rythme du tambour (arts, après la leçon « Le rythme : frapper dans ses mains »).
// Le tambour animé joue un rythme fait de sons courts et de sons longs. Le tableau montre ce rythme : un rond par
// coup, plus d'espace après un son long. L'enfant répète le rythme en touchant le tambour ou le gros bouton.
// Le tempo de l'enfant est libre : on compare seulement le nombre de coups et l'ordre des sons longs et courts.
// Pas de chrono : la réponse est lue quand l'enfant a tapé tous les coups, ou après un long silence.
const COURT = 0.5;
const LONG = 1.0;
const MANCHES = 8;
const IDEE = "Un rythme, c'est une suite de sons courts et de sons longs. On peut le frapper dans ses mains ou sur un tambour.";
const GRIS = '#CFC6B4';

export default {
  id: 'rythme-tambour',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 2.3, 8.5], [0, 2.0, 0]], couche: [[0, 2.4, 8], [0, 1.6, 0]] });

    // ---------- son du tambour fabriqué en code (aucun fichier, aucune requête)
    let ac = null;
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; }
    addEventListener('pointerdown', () => { try { if (ac && ac.state === 'suspended') ac.resume(); } catch (e) { /* rien */ } });
    const boum = () => {
      if (!ac) return;
      try {
        if (ac.state === 'suspended') ac.resume();
        const t = ac.currentTime;
        const o = ac.createOscillator();
        const g = ac.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(170, t);
        o.frequency.exponentialRampToValueAtTime(55, t + 0.25);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.8, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
        o.connect(g);
        g.connect(ac.destination);
        o.start(t);
        o.stop(t + 0.32);
      } catch (e) { /* pas de son sur cet appareil : le jeu continue */ }
    };

    // ---------- estrade, tambour, onde au sol
    const XT = 0.8;
    const estrade = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.3, 0.12, 40), new THREE.MeshLambertMaterial({ color: '#7754BC' }));
    estrade.position.set(XT, 0.06, 0);
    estrade.receiveShadow = true;
    scene.add(estrade);

    const tambour = await api.objet('tambour', { taille: 1.7, position: [XT, 0.12, 0], tourne: -0.25, toucher: false });
    if (!tambour) {
      // secours : un tambour simple en formes three.js
      const g = new THREE.Group();
      const corps = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.9, 32), new THREE.MeshLambertMaterial({ color: '#C0392B' }));
      corps.position.y = 0.45;
      const peau = new THREE.Mesh(new THREE.CylinderGeometry(0.73, 0.73, 0.06, 32), new THREE.MeshLambertMaterial({ color: '#FFF8EC' }));
      peau.position.y = 0.93;
      corps.castShadow = true;
      g.add(corps, peau);
      g.position.set(XT, 0.12, 0);
      scene.add(g);
    }
    const onde = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.15, 48), new THREE.MeshBasicMaterial({ color: '#F2B33D', transparent: true, opacity: 0, depthWrite: false }));
    onde.rotation.x = -Math.PI / 2;
    onde.position.set(XT, 0.14, 0);
    scene.add(onde);
    // zone à toucher autour du tambour (invisible)
    const cible = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.8, 1.5), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    cible.position.set(XT, 0.9, 0);
    scene.add(cible);

    // ---------- tableau du rythme : un rond par coup, plus d'espace après un son long
    const tableau = new THREE.Group();
    tableau.position.set(0, 2.9, -0.4);
    const cadre = new THREE.Mesh(new THREE.BoxGeometry(4.45, 1.1, 0.06), new THREE.MeshLambertMaterial({ color: '#23324A' }));
    cadre.position.z = -0.04;
    const fond = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.95, 0.08), new THREE.MeshLambertMaterial({ color: '#FFF8EC' }));
    const ligne = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.04, 0.02), new THREE.MeshLambertMaterial({ color: '#23324A' }));
    ligne.position.z = 0.05;
    tableau.add(cadre, fond, ligne);
    scene.add(tableau);
    let disques = [];
    const geoDisque = new THREE.CylinderGeometry(0.26, 0.26, 0.07, 28);
    const preparer = (p) => {
      for (const d of disques) tableau.remove(d);
      disques = [];
      const U = [...p].reduce((s, c) => s + (c === 'l' ? 2 : 1), 0);
      const u = Math.min(0.95, 3.5 / U);
      let x = -(U * u) / 2;
      for (let i = 0; i <= p.length; i++) {
        const d = new THREE.Mesh(geoDisque, new THREE.MeshLambertMaterial({ color: GRIS }));
        d.rotation.x = Math.PI / 2;
        d.position.set(x, 0, 0.08);
        tableau.add(d);
        disques.push(d);
        if (i < p.length) x += (p[i] === 'l' ? 2 : 1) * u;
      }
    };
    const griser = () => { for (const d of disques) d.material.color.set(GRIS); };

    // ---------- Renardeau
    renard.groupe.position.set(-1.6, 0, 0.6);
    renard.groupe.scale.setScalar(0.85);
    renard.groupe.rotation.y = 0.45;
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Talk_with_Hands_Open' });

    // ---------- les rythmes : 'c' = son court, 'l' = son long (entre deux coups)
    const motifs = [
      'cc', 'ccc',
      ...api.melanger(['lc', 'cl']),
      ...api.melanger(['lcc', 'ccl', 'clc']).slice(0, 2),
      ...api.melanger(['lccl', 'cclc', 'clcc']).slice(0, 2),
    ];
    const texte = (p) => [...p].map((c) => (c === 'l' ? 'BOUM…  ' : 'BOUM-')).join('') + 'BOUM';

    let manche = -1, juste = 0, ouvert = false, motif = '', coups = [], silence = 0, attente = 0;
    let els = [];

    const exposer = () => {
      let bouton = [0, 0];
      if (els[0] && els[0].isConnected) {
        const r = els[0].getBoundingClientRect();
        bouton = [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)];
      }
      window.__rythme = { ouvert, manche, motif, coups: motif.length + 1, tapes: coups.length, bouton };
    };

    const frapper = (i, couleur) => {
      boum();
      tambour?.jouer('Saut');
      onde.material.opacity = 0.9;
      onde.scale.setScalar(1);
      const d = disques[i];
      if (d) {
        d.material.color.set(couleur);
        d.scale.setScalar(1.35);
        api.tween(d.scale, { x: 1, y: 1, z: 1 }, 0.3, 'sortie');
      }
    };

    const jouerMotif = (p, couleur) => new Promise((ok) => {
      griser();
      let t = 0;
      for (let i = 0; i <= p.length; i++) {
        const k = i;
        api.apres(t, () => frapper(k, couleur));
        if (i < p.length) t += p[i] === 'l' ? LONG : COURT;
      }
      api.apres(t + 0.6, ok);
    });

    /** Lit le rythme tapé, sans tenir compte de la vitesse : seuls comptent les écarts longs et courts. */
    const lire = (ts, p) => {
      const ecarts = [];
      for (let i = 1; i < ts.length; i++) ecarts.push(Math.max(0.001, ts[i] - ts[i - 1]));
      if (!ecarts.length) return '';
      const min = Math.min(...ecarts), max = Math.max(...ecarts), ratio = max / min;
      if (!/l/.test(p)) return ratio < 1.7 ? 'c'.repeat(ecarts.length) : 'x';
      if (ratio < 1.25) return 'c'.repeat(ecarts.length);
      const seuil = Math.sqrt(min * max);
      return ecarts.map((g) => (g > seuil ? 'l' : 'c')).join('');
    };

    const finir = () => {
      ouvert = false;
      exposer();
      api.boutons([]);
      hud.consigne('');
      hud.question(IDEE);
      api.jouer(juste >= 4 ? 'Victory_Cheer' : 'Motivational_Cheer');
      tambour?.jouer('Danse');
      const s = juste > 1 ? 's' : '';
      api.terminer(juste >= 7 ? 3 : juste >= 4 ? 2 : 1, `Tu as répété ${juste} rythme${s} sur ${MANCHES}. Un rythme mêle sons courts et sons longs !`);
    };

    const ouvrir = () => {
      coups = [];
      silence = 0;
      attente = 0;
      griser();
      ouvert = true;
      hud.consigne('Touche le tambour ou le gros bouton.');
      hud.question('À toi ! Tape le même rythme.');
      api.dire('À toi !');
      api.jouer('Idle_11');
      exposer();
    };

    const nouvelle = () => {
      manche++;
      if (manche >= MANCHES) return finir();
      motif = motifs[manche];
      coups = [];
      preparer(motif);
      hud.consigne(`Rythme ${manche + 1} / ${MANCHES} — écoute bien`);
      hud.question('Écoute le tambour…');
      api.dire(manche === 0 ? 'Écoute bien le tambour.' : 'Écoute.');
      api.jouer('Listening_Gesture');
      exposer();
      api.apres(1.0, async () => { await jouerMotif(motif, '#E8731A'); ouvrir(); });
    };

    const evaluer = () => {
      const N = motif.length + 1, n = coups.length;
      let ok = false, raison = '';
      if (n !== N) {
        raison = `Il y avait ${N} coups, tu en as tapé ${n}.`;
      } else {
        ok = lire(coups, motif) === motif;
        if (!ok) raison = /l/.test(motif)
          ? 'Le nombre de coups est bon. Écoute bien les sons longs et les sons courts.'
          : 'Le nombre de coups est bon. Ici, les coups sont réguliers, tous à la même distance.';
      }
      hud.temps((manche + 1) / MANCHES);
      if (ok) {
        hud.score(++juste);
        for (const d of disques) d.material.color.set('#2E8B57');
        api.etinceler(new THREE.Vector3(XT, 1.9, 0.4));
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        hud.question(`Bravo ! ${texte(motif)}`);
        api.dire('Bravo, c\'est le même rythme !');
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        tambour?.reagir(true);
        api.apres(3.5, nouvelle);
      } else {
        hud.bandeau('Presque !', '#C0392B', 1600);
        hud.question(raison);
        api.dire(`${raison} Écoute encore le rythme.`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Listening_Gesture' });
        tambour?.reagir(false);
        api.apres(2.2, async () => {
          hud.question(texte(motif));
          await jouerMotif(motif, '#E8731A');
          api.apres(1.0, nouvelle);
        });
      }
    };

    const taper = () => {
      if (!ouvert) return;
      silence = 0;
      coups.push(performance.now() / 1000);
      frapper(coups.length - 1, '#2864B7');
      if (coups.length >= motif.length + 1) {
        ouvert = false;
        api.apres(0.35, evaluer);
      }
      exposer();
    };

    const reecouter = () => {
      if (!ouvert) return;
      ouvert = false;
      coups = [];
      exposer();
      hud.question('Écoute encore…');
      api.jouer('Listening_Gesture');
      void jouerMotif(motif, '#E8731A').then(ouvrir);
    };

    els = api.boutons([
      { html: '🥁 Tape !', classe: 'texte', action: taper, touche: ' ' },
      { html: '👂 Réécouter', classe: 'bleu texte', action: reecouter, touche: 'r' },
    ]);
    api.touchable(cible, taper);

    hud.consigne('Écoute le tambour, puis tape le même rythme.');
    hud.question(IDEE);
    hud.temps(0);
    hud.score(0);
    api.dire(`Le rythme du tambour ! ${IDEE}`);
    exposer();
    api.apres(6.5, nouvelle);

    return (dt) => {
      if (onde.material.opacity > 0) {
        onde.material.opacity = Math.max(0, onde.material.opacity - dt * 2.5);
        onde.scale.multiplyScalar(1 + dt * 0.8);
      }
      if (ouvert && coups.length) {
        silence += dt;
        if (silence > 3.2) { ouvert = false; exposer(); evaluer(); }
      } else if (ouvert) {
        attente += dt;
        if (attente > 9) { attente = -1000; api.dire('Touche le tambour quand tu es prêt.'); }
      }
    };
  },
};
