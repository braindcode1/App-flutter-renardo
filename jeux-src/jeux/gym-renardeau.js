// jeux/gym-renardeau.js
// Jeu — La gym de Renardeau (sport, après la leçon « Danser et suivre un rythme »).
// Renardeau montre un enchaînement de mouvements avec ses animations d'origine.
// Le tambour bat un coup à chaque mouvement, toujours au même rythme.
// L'enfant retient la suite, puis touche les cartes des mouvements dans l'ordre.
// Le public (un mouton et un cochon) regarde en silence et applaudit à la fin.
// Pas de chrono, pas de vies. Une erreur est toujours expliquée.
import { decorGym } from '../decor-exploration-studio.js';
const MOUVEMENTS = [
  { anim: 'Hop_with_Arms_Raised', nom: 'Sauter', mot: 'SAUTER', bouton: '🙌 Sauter', classe: '', couleur: '#E8731A', geste: "un saut, les bras en l'air" },
  { anim: 'Bubble_Dance', nom: 'Danser', mot: 'DANSER', bouton: '💃 Danser', classe: 'violet', couleur: '#7754BC', geste: 'une petite danse' },
  { anim: 'Clapping_Run', nom: 'Applaudir', mot: 'APPLAUDIR', bouton: '👏 Applaudir', classe: 'vert', couleur: '#2E8B57', geste: 'on tape dans ses mains' },
  { anim: 'Wave_One_Hand', nom: 'Saluer', mot: 'SALUER', bouton: '👋 Saluer', classe: 'bleu', couleur: '#2864B7', geste: 'un signe de la main' },
];
const LONGUEURS = [2, 2, 3, 3, 3, 4, 4];
const N = LONGUEURS.length;
const IDEE = "Une danse est une suite de mouvements qu'on peut répéter : c'est un enchaînement. Regarde Riko, puis refais son enchaînement dans l'ordre.";
const Y_CARTES = 3.4;

export default {
  id: 'gym-renardeau',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;

    api.cadrer({ debout: [[0, 3.0, 9.5], [0, 2.0, 0]], couche: [[0, 2.6, 9], [0, 1.9, 0]] });

    // ---------- décor dessiné en code : mur crème, estrade dorée, anneau qui marque chaque coup de tambour
    const mur = new THREE.Mesh(new THREE.BoxGeometry(7, 5.4, 0.2), new THREE.MeshLambertMaterial({ color: '#FFF8EC' }));
    mur.position.set(0, 2.7, -2.4);
    mur.receiveShadow = true;
    const bande = new THREE.Mesh(new THREE.BoxGeometry(7, 0.5, 0.22), new THREE.MeshLambertMaterial({ color: '#1F5B45' }));
    bande.position.set(0, 0.25, -2.38);
    const estrade = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.35, 0.16, 40), new THREE.MeshLambertMaterial({ color: '#F2B33D' }));
    estrade.position.set(0, 0.08, 0);
    estrade.receiveShadow = true;
    const anneauMat = new THREE.MeshBasicMaterial({ color: '#FFF8EC', transparent: true, opacity: 0.25 });
    const anneau = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.12, 48), anneauMat);
    anneau.rotation.set(-Math.PI / 2, 0, 0);
    anneau.position.set(0, 0.17, 0);
    scene.add(mur, bande, estrade, anneau);decorGym(api,estrade,mur);

    const battement = () => {
      anneau.scale.set(1.3, 1.3, 1.3);
      anneauMat.opacity = 0.95;
      api.tween(anneau.scale, { x: 1, y: 1, z: 1 }, 0.5, 'sortie');
      api.tween(anneauMat, { opacity: 0.25 }, 0.5, 'sortie');
    };

    // ---------- cartes au-dessus de Renardeau : « ? » numérotés, ou le mouvement (mot écrit sur la couleur du bouton)
    const texture = (fond, haut, grand, couleur = '#FFFFFF') => {
      const c = document.createElement('canvas');
      c.width = c.height = 256;
      const g = c.getContext('2d');
      g.fillStyle = fond;
      g.fillRect(0, 0, 256, 256);
      g.fillStyle = couleur;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = 'bold 46px sans-serif';
      g.fillText(haut, 128, 50);
      let t = 110;
      g.font = `bold ${t}px sans-serif`;
      while (g.measureText(grand).width > 228 && t > 24) { t -= 4; g.font = `bold ${t}px sans-serif`; }
      g.fillText(grand, 128, 156);
      const tx = new THREE.CanvasTexture(c);
      tx.colorSpace = THREE.SRGBColorSpace;
      return tx;
    };
    const attente = [0, 1, 2, 3].map((i) => texture('#FFF8EC', `${i + 1}`, '?', '#23324A'));
    const cartes = [0, 1, 2, 3].map((i) => MOUVEMENTS.map((M) => texture(M.couleur, `${i + 1}`, M.mot)));

    const cadreGeo = new THREE.BoxGeometry(0.97, 0.97, 0.06);
    const faceGeo = new THREE.PlaneGeometry(0.85, 0.85);
    const cases = [0, 1, 2, 3].map((i) => {
      const g = new THREE.Group();
      const cadreMat = new THREE.MeshLambertMaterial({ color: '#23324A' });
      const faceMat = new THREE.MeshBasicMaterial({ map: attente[i] });
      const face = new THREE.Mesh(faceGeo, faceMat);
      face.position.set(0, 0, 0.04);
      g.add(new THREE.Mesh(cadreGeo, cadreMat), face);
      g.visible = false;
      scene.add(g);
      return { g, cadreMat, faceMat };
    });
    const placer = (n) => cases.forEach((c, i) => {
      c.g.visible = i < n;
      c.g.position.set((i - (n - 1) / 2) * 1.0, Y_CARTES, -0.4);
      c.cadreMat.color.set('#23324A');
      c.faceMat.map = attente[i];
      c.faceMat.needsUpdate = true;
    });
    const montrer = (i, tx, pop = true) => {
      const c = cases[i];
      c.faceMat.map = tx;
      c.faceMat.needsUpdate = true;
      if (pop) { c.g.scale.set(0.6, 0.6, 0.6); api.tween(c.g.scale, { x: 1, y: 1, z: 1 }, 0.45, 'rebond'); }
    };

    // ---------- Renardeau sur l'estrade, le tambour à côté, le public devant
    renard.groupe.position.set(0, 0.16, 0);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    const [tambour, mouton, cochon] = await Promise.all([
      api.objet('tambour', { taille: 0.6, position: [1.45, 0, -0.5], tourne: -0.3 }),
      api.animal('mouton', { taille: 0.7, position: [-1.3, 0, 2.2], tourne: 0.9 }),
      api.animal('cochon', { taille: 0.65, position: [1.3, 0, 2.2], tourne: -0.9 }),
    ]);

    // ---------- état de la partie
    let manche = -1, juste = 0, ouvert = false, fini = false, pos = 0, suite = [];
    const els = api.boutons(MOUVEMENTS.map((M, k) => ({ html: M.bouton, classe: `${M.classe} texte`, action: () => choisir(k), touche: String(k + 1) })));

    const exposer = () => {
      window['__gym-renardeau'] = {
        ouvert, fini, manche, pos, erreurs:erreursManche, longueur: suite.length,
        attendu: ouvert ? suite[pos] : -1,
        boutons: els.map((b) => { const r = b.getBoundingClientRect(); return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)]; }),
      };
    };

    /** Une suite au hasard, sans le même mouvement deux fois de suite (plus facile à voir). */
    const tirer = (n) => {
      const s = [];
      while (s.length < n) {
        const k = api.hasard(MOUVEMENTS.length);
        if (k !== s[s.length - 1]) s.push(k);
      }
      return s;
    };

    const finir = () => {
      fini = true;
      ouvert = false;
      exposer();
      api.boutons([]);
      hud.consigne('');
      hud.question('Le public applaudit ta danse !');
      mouton?.reagir(true);
      cochon?.reagir(true);
      api.jouer(juste >= N / 2 ? 'Victory_Cheer' : 'Motivational_Cheer');
      const s = juste > 1 ? 's' : '';
      api.dire("Le public applaudit à la fin de la danse. Une danse, c'est une suite de mouvements qu'on peut répéter !");
      api.terminer(juste >= 6 ? 3 : juste >= 4 ? 2 : 1, `${juste} enchaînement${s} sur ${N} ! Une danse, c'est une suite de mouvements qu'on peut répéter.`);
    };

    let erreursManche=0;
    const nouvelle = async () => {
      manche++;
      if (manche >= N) { finir(); return; }
      suite = tirer(LONGUEURS[manche]);erreursManche=0;
      pos = 0;
      ouvert = false;
      placer(suite.length);
      exposer();
      hud.consigne(`Manche ${manche + 1} / ${N} — regarde bien`);
      hud.question(`Regarde bien : ${suite.length} mouvements.`);
      api.dire(`Regarde bien : ${suite.length} mouvements.`);
      api.jouer('Idle_11');
      await api.attendre(1.4);
      for (let k = 0; k < suite.length; k++) {
        const M = MOUVEMENTS[suite[k]];
        battement();
        tambour?.jouer('Saut');
        montrer(k, cartes[k][suite[k]]);
        api.jouer(M.anim, { boucle: false });
        await api.attendre(1.7);
        api.jouer('Idle_11');
        await api.attendre(0.35);
      }
      if (fini) return;
      for (let k = 0; k < suite.length; k++) montrer(k, attente[k], false);
      hud.consigne(`Manche ${manche + 1} / ${N} — à toi !`);
      hud.question("À toi ! Touche les mouvements dans l'ordre.");
      api.dire('À toi !');
      api.jouer('Listening_Gesture');
      ouvert = true;
      exposer();
    };

    const choisir = (k) => {
      if (!ouvert) return;
      const attendu = suite[pos];
      const c = cases[pos];
      if (k === attendu) {
        const M = MOUVEMENTS[k];
        montrer(pos, cartes[pos][k]);c.cadreMat.color.set('#2E8B57');
        api.etinceler(new THREE.Vector3(c.g.position.x, Y_CARTES, 0.2), M.couleur);
        battement();
        tambour?.jouer('Saut');
        api.jouer(M.anim, { boucle: false, puis: 'Listening_Gesture' });
        pos++;
        if (pos < suite.length) { exposer(); return; }
        ouvert = false;
        exposer();
        if(!erreursManche)hud.score(++juste);
        hud.temps((manche + 1) / N);
        hud.bandeau('Bravo !', '#2E8B57', 1100);
        hud.question("Bravo ! Tu as refait tout l'enchaînement.");
        api.dire("Bravo ! Tout l'enchaînement est juste.");
        api.apres(1.6, () => api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' }));
        api.apres(3.4, nouvelle);
        return;
      }
      // erreur : on explique le mouvement et laisse l'enfant compléter sa suite
      ouvert = false;
      exposer();
      erreursManche++;
      const M = MOUVEMENTS[attendu];
      c.cadreMat.color.set('#C0392B');
      montrer(pos,cartes[pos][attendu]);
      const phrase = `Presque ! Le mouvement ${pos + 1}, c'était « ${M.nom} » : ${M.geste}.`;
      hud.bandeau(`C'était ${M.nom}`, '#C0392B', 2000);
      hud.question(phrase);
      api.dire(`${phrase} Réessaie ce mouvement.`);
      api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
      api.apres(4.0,()=>{montrer(pos,attente[pos],false);c.cadreMat.color.set('#23324A');hud.question('À toi ! Continue dans l’ordre.');ouvert=true;exposer();});
    };

    hud.consigne('La gym de Riko');
    hud.question(IDEE);
    hud.temps(0);
    hud.score(0);
    api.dire(`La gym de Riko ! ${IDEE}`);
    exposer();
    api.apres(6.5, nouvelle);

    return () => {};
  },
};
