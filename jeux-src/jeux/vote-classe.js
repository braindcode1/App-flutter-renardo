// jeux/vote-classe.js
// Jeu — On vote ! (EMC, après la leçon 249 « Le vote et la majorité »).
// Les animaux de la classe votent pour une sortie. Renardeau ouvre l'urne et compte les bulletins un par un.
// Chaque bulletin, blanc dans l'urne (le vote est secret), prend la couleur de son choix et rejoint sa pile.
// L'enfant trouve la sortie qui gagne, ou compte les voix d'une pile, ou tous les bulletins. Toute erreur est
// expliquée. Il n'y a pas de chrono ni de vies. L'urne, les piles et les panneaux sont dessinés en code.
// Les animaux viennent des modèles officiels.
const SORTIES = [
  { nom: 'le parc', court: 'Parc' },
  { nom: 'la ferme', court: 'Ferme' },
  { nom: 'le musée', court: 'Musée' },
  { nom: 'la plage', court: 'Plage' },
  { nom: 'le zoo', court: 'Zoo' },
  { nom: 'la piscine', court: 'Piscine' },
  { nom: 'la forêt', court: 'Forêt' },
  { nom: 'le cirque', court: 'Cirque' },
];
const COULEURS = ['#E8731A', '#2E8B57', '#2864B7'];
const CLASSES = ['texte', 'vert texte', 'bleu texte'];
const CLASSES_NB = ['', 'vert', 'bleu'];
// gagne : quelle sortie gagne ; combien : voix d'une pile ; total : tous les bulletins
const TYPES = ['gagne', 'combien', 'gagne', 'total', 'gagne', 'combien', 'gagne', 'combien'];
const NB = [2, 2, 3, 2, 3, 3, 3, 2];
const MANCHES = TYPES.length;
const IDEE = 'Pour voter, chacun donne une seule voix. On compte les bulletins : le choix qui a le plus de voix gagne.';
const maj1 = (s) => s[0].toUpperCase() + s.slice(1);

export default {
  id: 'vote-classe',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    scene.fog=null;scene.background=new THREE.Color('#e1d5bc');
    api.cadrer({ debout: [[0, 4.6, 13], [0, 2.6, 0]], couche: [[0, 3.8, 12], [0, 1.6, 0]] });
    const lambert = (c) => new THREE.MeshLambertMaterial({ color: c });

    /** Panneau avec un texte (texture dessinée en code). */
    const etiquette = (texte, fond, l, h, encre = '#FFFFFF') => {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = Math.round((512 * h) / l);
      const g = c.getContext('2d');
      g.fillStyle = fond;
      g.beginPath();
      if (g.roundRect) g.roundRect(6, 6, c.width - 12, c.height - 12, 36); else g.rect(6, 6, c.width - 12, c.height - 12);
      g.fill();
      g.lineWidth = 10;
      g.strokeStyle = '#23324A';
      g.stroke();
      g.fillStyle = encre;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      let px = Math.round(c.height * 0.6);
      g.font = `bold ${px}px sans-serif`;
      while (g.measureText(texte).width > c.width - 60 && px > 20) { px -= 4; g.font = `bold ${px}px sans-serif`; }
      g.fillText(texte, c.width / 2, c.height / 2 + px * 0.06);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return new THREE.Mesh(new THREE.PlaneGeometry(l, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
    };

    // Salle de vote : parquet et paroi de mairie, plutôt qu'une clairière.
    const solVote=new THREE.Mesh(new THREE.PlaneGeometry(18,18),lambert('#c9ac83'));solVote.rotation.x=-Math.PI/2;solVote.position.y=.016;solVote.receiveShadow=true;scene.add(solVote);
    const murVote=new THREE.Mesh(new THREE.BoxGeometry(15,9,.18),lambert('#e1d5bc'));murVote.position.set(0,4.5,-4);scene.add(murVote);
    const friseVote=new THREE.InstancedMesh(new THREE.BoxGeometry(.32,.23,.06),lambert('#b39667'),24);const vm=new THREE.Matrix4();for(let i=0;i<24;i++)friseVote.setMatrixAt(i,vm.makeTranslation(-6+i*.52,4.25,-3.88));scene.add(friseVote);
    // estrade où se forment les piles de bulletins
    const estrade = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.6, 1.6), lambert('#D9CDB8'));
    estrade.position.set(0, 0.3, -1.2);
    estrade.castShadow = estrade.receiveShadow = true;
    const bord = new THREE.Mesh(new THREE.BoxGeometry(5.84, 0.1, 0.06), lambert('#1F5B45'));
    bord.position.set(0, 0.55, -0.38);
    scene.add(estrade, bord);

    // l'urne : boîte transparente, couvercle bleu avec une fente
    const urne = new THREE.Group();
    urne.position.set(0, 0, 2.2);
    const verre = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.7, 0.6), new THREE.MeshLambertMaterial({ color: '#dff1ff', transparent: true, opacity: 0.35, depthWrite: false }));
    verre.position.y = 0.35;
    const aretes = new THREE.LineSegments(new THREE.EdgesGeometry(verre.geometry), new THREE.LineBasicMaterial({ color: '#23324A' }));
    aretes.position.y = 0.35;
    const couvercle = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.07, 0.68), lambert('#2864B7'));
    couvercle.position.y = 0.735;
    couvercle.castShadow = true;
    const fente = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.02, 0.08), new THREE.MeshBasicMaterial({ color: '#23324A' }));
    fente.position.y = 0.775;
    const plaque = etiquette('URNE', '#FFF8EC', 0.5, 0.16, '#23324A');
    plaque.position.set(0, 0.6, 0.31);
    const dedans = new THREE.Group();
    urne.add(verre, aretes, couvercle, fente, plaque, dedans);
    scene.add(urne);
    const geoPli = new THREE.BoxGeometry(0.42, 0.03, 0.28);
    const matPli = lambert('#FFFFFF');
    const remplir = (n) => {
      while (dedans.children.length) dedans.remove(dedans.children[0]);
      for (let i = 0; i < n; i++) {
        const p = new THREE.Mesh(geoPli, matPli);
        p.position.set((Math.random() - 0.5) * 0.24, 0.04 + i * 0.045, (Math.random() - 0.5) * 0.16);
        p.rotation.y = Math.random() * 1.2 - 0.6;
        dedans.add(p);
      }
    };

    // Renardeau et les animaux électeurs
    renard.groupe.position.set(-1.9, 0, 3.0);
    renard.groupe.scale.setScalar(0.85);
    renard.groupe.rotation.y = 0.35;
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    const amis = (await Promise.all([
      api.animal('mouton', { taille: 0.75, position: [1.3, 0, 3.6], tourne: -0.3, toucher: true }),
      api.animal('poule', { taille: 0.6, position: [2.1, 0, 2.9], tourne: -0.4, toucher: true }),
      api.animal('canard', { taille: 0.55, position: [-0.9, 0, 4.0], tourne: 0.2, toucher: true }),
    ].map((p) => p.catch(() => null)))).filter(Boolean);
    const amisReagir = (j) => amis.forEach((a, i) => api.apres(i * 0.15, () => a?.reagir(j)));
    api.boutons([]);

    // piles de bulletins de la manche
    const geoCarte = new THREE.BoxGeometry(0.9, 0.12, 0.6);
    const geoArete = new THREE.EdgesGeometry(geoCarte);
    const matArete = new THREE.LineBasicMaterial({ color: '#23324A' });
    let bureau = null, colonnes = [];
    const preparer = (sorties, voix) => {
      if (bureau) scene.remove(bureau);
      bureau = new THREE.Group();
      scene.add(bureau);
      const xs = sorties.length === 2 ? [-1.1, 1.1] : [-1.8, 0, 1.8];
      colonnes = sorties.map((s, i) => {
        const x = xs[i];
        const tapis = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.08, 0.9), lambert(COULEURS[i]));
        tapis.position.set(x, 0.64, -1.2);
        tapis.receiveShadow = true;
        const mat = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.6, 8), lambert('#8a5a33'));
        mat.position.set(x, 1.9, -1.75);
        const panneau = etiquette(s.court, COULEURS[i], 1.55, 0.55);
        panneau.position.set(x, 3.15, -1.65);
        panneau.rotation.x = -0.08;
        panneau.scale.setScalar(0.01);
        api.tween(panneau.scale, { x: 1, y: 1, z: 1 }, 0.45, 'rebond');
        bureau.add(tapis, mat, panneau);
        return { x, s, v: voix[i], cartes: 0, couleur: COULEURS[i], panneau };
      });
    };

    /** Un bulletin sort de l'urne, se déplie (sa couleur) et rejoint la pile de son choix. */
    const tirer = async (choix) => {
      const col = colonnes[choix];
      const mat = lambert('#FFFFFF');
      const carte = new THREE.Mesh(geoCarte, mat);
      carte.castShadow = true;
      carte.add(new THREE.LineSegments(geoArete, matArete));
      carte.position.set(0, 0.8, 2.2);
      carte.scale.setScalar(0.5);
      bureau.add(carte);
      const n = dedans.children.length;
      if (n) dedans.remove(dedans.children[n - 1]);
      api.tween(urne.rotation, { z: 0.08 }, 0.08).then(() => api.tween(urne.rotation, { z: 0 }, 0.3, 'elastique'));
      const y = 0.76 + col.cartes * 0.2;
      col.cartes++;
      await api.tween(carte.position, { y: 2.0 }, 0.2, 'sortie');
      mat.color.set(col.couleur);
      api.tween(carte.scale, { x: 1, y: 1, z: 1 }, 0.25);
      await api.tween(carte.position, { x: col.x, y, z: -1.2 }, 0.3, 'entreeSortie');
    };

    const voixAuHasard = (n) => {
      if (n === 2) {
        const t = [5, 7, 9][api.hasard(3)];
        const a = (t + 1) / 2 + api.hasard(Math.min((t - 1) / 2, 3));
        return api.melanger([a, t - a]);
      }
      for (;;) {
        const v = [1 + api.hasard(5), 1 + api.hasard(5), 1 + api.hasard(5)];
        const m = Math.max(...v);
        const s = v[0] + v[1] + v[2];
        if (v.filter((x) => x === m).length === 1 && s >= 6 && s <= 10) return v;
      }
    };

    const tirage = api.melanger(SORTIES);
    let iSortie = 0, manche = -1, juste = 0, ouvert = false, nb = 0, temps = 0,indices=0,indiceDonne=false;
    const ronde = { type: '', bon: -1, gagnant: 0, cible: 0, total: 0, valeurs: [] };

    const exposer = () => {
      window['__vote-classe'] = { ouvert, manche, bon: ronde.bon, nb,indices,decor:'salle-de-vote', fini: api.etat.fini };
    };

    const finir = () => {
      hud.consigne('');
      hud.temps(1);
      api.jouer(juste >= 5 ? 'Victory_Cheer' : 'Motivational_Cheer');
      amis.forEach((a, i) => api.apres(i * 0.2, () => a?.jouer('Danse')));
      const s = juste > 1 ? 's' : '';
      const phrase = `${juste} bonne${s} réponse${s} sur ${MANCHES}. Le choix qui a le plus de voix gagne !`;
      hud.question(phrase);
      api.dire(phrase);
      exposer();
      api.terminer(juste >= 7 ? 3 : juste >= 4 ? 2 : 1, phrase);
    };

    const nouvelle = () => {
      manche++;
      if (manche >= MANCHES) return finir();
      const n = NB[manche];
      const sorties = [];
      for (let k = 0; k < n; k++) sorties.push(tirage[iSortie++ % tirage.length]);
      const voix = voixAuHasard(n);
      Object.assign(ronde, {
        type: TYPES[manche], bon: -1, valeurs: voix, total: voix.reduce((a, b) => a + b, 0),
        gagnant: voix.indexOf(Math.max(...voix)), cible: api.hasard(n),
      });
      nb = 0;indiceDonne=false;
      exposer();
      preparer(sorties, voix);
      remplir(ronde.total);
      api.boutons([]);
      hud.temps(manche / MANCHES);
      hud.consigne(`Vote ${manche + 1} / ${MANCHES} — on compte les bulletins`);
      const qui = sorties.map((s) => s.nom).join(n === 2 ? ' ou ' : ', ').replace(/, ([^,]*)$/, ' ou $1');
      hud.question(`Sortie : ${qui} ? On ouvre l'urne !`);
      api.dire(`Les animaux ont voté. ${maj1(qui)} ? On compte !`);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Listening_Gesture' });
      // dépouillement : les bulletins dans un ordre au hasard
      const bulletins = api.melanger(voix.flatMap((v, i) => new Array(v).fill(i)));
      bulletins.forEach((c, k) => api.apres(1.2 + k * 0.45, () => tirer(c)));
      api.apres(1.2 + bulletins.length * 0.45 + 0.6, poser);
    };

    const poser = () => {
      let q, choix;
      if (ronde.type === 'gagne') {
        q = 'Quelle sortie gagne le vote ?';
        choix = colonnes.map((c, i) => ({ html: c.s.court, classe: CLASSES[i] }));
        ronde.bon = ronde.gagnant;
      } else {
        const v = ronde.type === 'combien' ? colonnes[ronde.cible].v : ronde.total;
        q = ronde.type === 'combien' ? `Combien de voix pour ${colonnes[ronde.cible].s.nom} ?` : 'Combien de bulletins en tout ?';
        const depart = Math.max(1, v - api.hasard(3));
        const nombres = [depart, depart + 1, depart + 2];
        const classe = ronde.type === 'combien' ? CLASSES_NB[ronde.cible] : 'violet';
        choix = nombres.map((x) => ({ html: String(x), classe }));
        ronde.bon = nombres.indexOf(v);
      }
      nb = choix.length;
      const boutons=api.boutons([...choix.map((c,i)=>({...c,html:`<span style="font-size:${ronde.type==='gagne'?'clamp(13px,4.4vw,24px)':'clamp(22px,7vw,34px)'}">${c.html}</span>`,action:()=>repondre(i)})),{html:'<span style="font-size:13px">Compter</span>',classe:'texte violet',action:()=>{if(!ouvert||indiceDonne)return;indiceDonne=true;indices++;boutons[nb].disabled=true;const e=colonnes.map(c=>{const a=etiquette(String(c.v),'#23324A',.55,.45);a.position.set(c.x,.68+c.v*.2+.3,-.9);bureau.add(a);return a;});api.dire('Regarde les nombres sur les piles.');api.apres(3.2,()=>e.forEach(a=>a.removeFromParent()));exposer();}}]);
      hud.consigne(`Vote ${manche + 1} / ${MANCHES} — choisis en bas`);
      hud.question(q);
      api.dire(q);
      api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' });
      ouvert = true;
      exposer();
    };

    const repondre = (i) => {
      if (!ouvert) return;
      ouvert = false;
      exposer();
      api.boutons([]);
      const bien = i === ronde.bon;
      // le nombre de voix s'affiche au-dessus de chaque pile
      colonnes.forEach((c) => {
        const e = etiquette(String(c.v), '#23324A', 0.55, 0.45);
        e.position.set(c.x, 0.68 + c.v * 0.2 + 0.3, -0.9);
        e.scale.setScalar(0.01);
        api.tween(e.scale, { x: 1, y: 1, z: 1 }, 0.4, 'rebond');
        bureau.add(e);
      });
      const w = colonnes[ronde.gagnant];
      const t = ronde.total;
      const gagne = colonnes.length === 2
        ? `${maj1(w.s.nom)} a ${w.v} voix sur ${t} : plus de la moitié, c'est la majorité.`
        : `${maj1(w.s.nom)} a ${w.v} voix, c'est le plus : elle gagne.`;
      let texte;
      if (ronde.type === 'gagne') {
        const c = colonnes[i];
        texte = bien ? gagne : `${maj1(c.s.nom)} n'a que ${c.v} voix. ${gagne}`;
      } else if (ronde.type === 'combien') {
        const c = colonnes[ronde.cible];
        texte = bien
          ? `Oui, ${c.v} bulletins pour ${c.s.nom}. ${maj1(w.s.nom)} gagne.`
          : `Il y a ${c.v} bulletins pour ${c.s.nom} : compte les cartes de la pile. ${maj1(w.s.nom)} gagne.`;
      } else {
        texte = `${ronde.valeurs.join(' + ')} = ${t}. ${t} animaux ont voté, une voix chacun. ${maj1(w.s.nom)} gagne.`;
      }
      hud.question(texte);
      api.etinceler(new THREE.Vector3(w.x, 0.68 + w.v * 0.2 + 0.4, -0.9), bien ? '#F2B33D' : '#2E8B57');
      api.tween(w.panneau.scale, { x: 1.2, y: 1.2 }, 0.2).then(() => api.tween(w.panneau.scale, { x: 1, y: 1 }, 0.5, 'elastique'));
      amisReagir(bien);
      if (bien) {
        hud.score(++juste);
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        api.dire(`Bravo ! ${texte}`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        api.apres(4.5, nouvelle);
      } else {
        hud.bandeau('Regarde bien !', '#C0392B', 1800);
        api.dire(`Pas tout à fait. ${texte}`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Talk_with_Left_Hand_Raised' });
        api.apres(6.5, () => { api.jouer('Idle_11'); nouvelle(); });
      }
    };

    hud.consigne('Compte les bulletins, puis réponds.');
    hud.question(IDEE);
    hud.temps(0);
    hud.score(0);
    api.dire(`On vote ! ${IDEE} C'est la règle de la majorité.`);
    remplir(8);
    exposer();
    api.apres(6, nouvelle);

    return (dt) => {
      temps += dt;
      for (const c of colonnes) c.panneau.rotation.z = Math.sin(temps * 1.5 + c.x) * 0.03;
    };
  },
};
