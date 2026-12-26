// jeux/tirelire-projet.js
// Jeu — La tirelire du projet (argent, leçon 381 « Épargner pour un projet »).
// Le projet est un cerf-volant à 12 €. Chaque semaine, l'enfant reçoit 2 € pour de faux. Il choisit :
// garder ses 2 € ou s'offrir une petite envie à 1 €. Les pièces tombent dans une tirelire en verre
// et la barre du projet avance. Une question de calcul suit chaque choix : le total, ou le nombre de semaines
// qui restent avec 2 € par semaine. Le code calcule toutes les réponses.
// Aucun choix n'est jugé : les étoiles ne dépendent que des calculs. Aucun argent réel, aucun achat.
// Tout est dessiné en code avec des formes simples (table, tirelire, pièces, cerf-volant), sauf Renardeau et
// les petites envies (objets officiels).
export const PRIX = 12;
export const PAR_SEMAINE = 2;
const MAX = 8;
const ENVIES = [
  { obj: 'bonbon', nom: 'un bonbon', court: '🍬 Bonbon' },
  { obj: 'bille', nom: 'une bille', court: '🔵 Bille' },
  { obj: 'crayon', nom: 'un crayon', court: '✏️ Crayon' },
  { obj: 'crepe', nom: 'une crêpe', court: '🥞 Crêpe' },
];
const IDEE = "Épargner, c'est mettre de l'argent de côté au lieu de le dépenser tout de suite.";
const nb = (t) => t.replace(/ ([:!?;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
const pl = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;

export const semainesRestantes=total=>Math.max(0,Math.ceil((PRIX-total)/PAR_SEMAINE));
export const bilanBudget=(semaine,total)=>({recu:semaine*PAR_SEMAINE,epargne:total,depense:semaine*PAR_SEMAINE-total});
export default {
  id: 'tirelire-projet',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 2.5, 7.5], [0, 1.7, 0]], couche: [[0, 2.4, 8], [0, 1.3, 0]] });
    await api.chargerObjets(ENVIES.map((e) => e.obj), 0.42);

    const mat = (c, plus = {}) => new THREE.MeshLambertMaterial({ color: c, ...plus });

    /** Petit panneau de texte dessiné dans un canvas (aucune image externe). */
    const etiquette = (texte, l, h, fond = '#FFF8EC', couleur = '#23324A') => {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = Math.round((256 * h) / l);
      const g = c.getContext('2d');
      g.fillStyle = fond;
      g.fillRect(0, 0, c.width, c.height);
      g.strokeStyle = couleur;
      g.lineWidth = 8;
      g.strokeRect(4, 4, c.width - 8, c.height - 8);
      g.fillStyle = couleur;
      g.font = `800 ${Math.round(c.height * 0.6)}px sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(texte, c.width / 2, c.height / 2 + 3);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return new THREE.Mesh(new THREE.PlaneGeometry(l, h), new THREE.MeshBasicMaterial({ map: t }));
    };

    // Atelier du projet : papier peint doux, panneau carnet de budget et étagère.
    const mur=new THREE.Mesh(new THREE.BoxGeometry(7,4.2,.18),mat('#D8E6E0'));mur.position.set(0,2.1,-1.55);scene.add(mur);
    for(let i=0;i<8;i++){const p=new THREE.Mesh(new THREE.BoxGeometry(.04,4.0,.04),mat('#BCD1C8'));p.position.set(-3.1+i*.82,2,-1.43);scene.add(p);}
    const carnet=document.createElement('canvas');carnet.width=640;carnet.height=154;const cg=carnet.getContext('2d');const ct=new THREE.CanvasTexture(carnet);ct.colorSpace=THREE.SRGBColorSpace;const tableau=new THREE.Mesh(new THREE.PlaneGeometry(3.7,.89),new THREE.MeshBasicMaterial({map:ct}));tableau.position.set(0,3.15,-1.3);scene.add(tableau);
    const afficherCarnet=(n,total)=>{const b=bilanBudget(n,total);cg.fillStyle='#F4EBD5';cg.fillRect(0,0,640,154);cg.fillStyle='#263D40';cg.font='bold 31px sans-serif';cg.textAlign='center';cg.fillText('CARNET DU PROJET · ARGENT FICTIF',320,38);cg.font='bold 30px sans-serif';cg.fillText(`Reçu ${b.recu} €  ·  Dépensé ${b.depense} €`,320,91);cg.font='bold 24px sans-serif';cg.fillText(`Mis de côté ${b.epargne} € / 12 €`,320,133);ct.needsUpdate=true;};afficherCarnet(0,0);
    // ---------- table et tirelire en verre (les pièces s'empilent dedans : c'est la barre du projet)
    const JX = 1.15, JZ = 0.3, HAUT_TABLE = 0.7, EP = 0.08;
    const table = new THREE.Mesh(new THREE.BoxGeometry(1.1, HAUT_TABLE, 0.9), mat('#C98B52'));
    table.position.set(JX, HAUT_TABLE / 2, JZ);
    table.castShadow = table.receiveShadow = true;
    const verre = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.38, 1.2, 36, 1, true),
      mat('#CFE8FF', { transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide }),
    );
    verre.position.set(JX, HAUT_TABLE + 0.6, JZ);
    const fond = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.04, 36), mat('#2864B7'));
    fond.position.set(JX, HAUT_TABLE + 0.02, JZ);
    const couvercle = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.41, 0.07, 36), mat('#E8731A'));
    couvercle.position.set(JX, HAUT_TABLE + 1.235, JZ);
    const fente = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.02, 0.07), mat('#23324A'));
    fente.position.set(JX, HAUT_TABLE + 1.28, JZ);
    const yBut = HAUT_TABLE + 0.04 + PRIX * EP;
    const anneau = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.025, 8, 40), mat('#2E8B57'));
    anneau.rotation.x = Math.PI / 2;
    anneau.position.set(JX, yBut, JZ);
    const etiquetteBut = etiquette('12 €', 0.42, 0.24, '#FFF8EC', '#2E8B57');
    etiquetteBut.position.set(JX - 0.64, yBut, JZ + 0.1);
    scene.add(table, verre, fond, couvercle, fente, anneau, etiquetteBut);

    // ---------- le cerf-volant du projet, sur un piquet (dessiné en code)
    const cerf = new THREE.Group();
    cerf.position.set(0.15, 0, -0.6);
    const piquet = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.55, 8), mat('#8A5A33'));
    piquet.position.set(0, 0.775, -0.05);
    const voile = new THREE.Group();
    voile.position.set(0, 1.85, 0);
    const tri = (pts, c) => {
      const s = new THREE.Shape();
      s.moveTo(pts[0][0], pts[0][1]);
      s.lineTo(pts[1][0], pts[1][1]);
      s.lineTo(pts[2][0], pts[2][1]);
      s.closePath();
      return new THREE.Mesh(new THREE.ShapeGeometry(s), mat(c, { side: THREE.DoubleSide }));
    };
    voile.add(
      tri([[0, 0.42], [0.32, 0.08], [0, 0.08]], '#E8731A'),
      tri([[0, 0.42], [-0.32, 0.08], [0, 0.08]], '#C0392B'),
      tri([[0, -0.38], [0.32, 0.08], [0, 0.08]], '#F2B33D'),
      tri([[0, -0.38], [-0.32, 0.08], [0, 0.08]], '#2864B7'),
    );
    const baguette1 = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.8, 0.02), mat('#23324A'));
    baguette1.position.set(0, 0.02, 0.01);
    const baguette2 = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.02, 0.02), mat('#23324A'));
    baguette2.position.set(0, 0.08, 0.01);
    voile.add(baguette1, baguette2);
    for (let k = 0; k < 3; k++) {
      const noeud = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.02), mat('#7754BC'));
      noeud.position.set(0.08 + k * 0.08, -0.5 - k * 0.15, 0.01);
      noeud.rotation.z = Math.PI / 4;
      voile.add(noeud);
    }
    const queue = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.55, 0.01), mat('#23324A'));
    queue.position.set(0.13, -0.62, 0.005);
    queue.rotation.z = 0.5;
    voile.add(queue);
    const prixCerf = etiquette('12 €', 0.46, 0.26, '#FFF8EC', '#E8731A');
    prixCerf.position.set(0, 1.0, 0.02);
    cerf.add(piquet, voile, prixCerf);
    scene.add(cerf);

    // ---------- présentoir des petites envies
    const SX = 0.15, SZ = 1.7, HAUT_SOCLE = 0.56;
    const socle = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, 0.5, 24), mat('#FFF8EC'));
    socle.position.set(SX, 0.25, SZ);
    socle.castShadow = socle.receiveShadow = true;
    const plateau = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.06, 24), mat('#7754BC'));
    plateau.position.set(SX, 0.53, SZ);
    const prixEnvie = etiquette('1 €', 0.34, 0.22, '#FFF8EC', '#7754BC');
    prixEnvie.position.set(SX + 0.5, 0.4, SZ);
    scene.add(socle, plateau, prixEnvie);

    // ---------- pièces (pour de faux) : disques dorés dessinés en code
    const geoPiece = new THREE.CylinderGeometry(0.24, 0.24, 0.07, 28);
    const matsPiece = [mat('#D99A22'), mat('#F2B33D'), mat('#F2B33D')];
    const pile = [];
    const pileY = (i) => HAUT_TABLE + 0.04 + 0.035 + i * EP;
    const nouvellesPieces = () => [0, 1].map((k) => {
      const m = new THREE.Mesh(geoPiece, matsPiece);
      m.castShadow = true;
      m.position.set(-1.5 + k * 0.6, 2.05, 0.7);
      m.rotation.set(Math.PI / 2, 0, 0);
      m.scale.setScalar(0.01);
      scene.add(m);
      api.tween(m.scale, { x: 1, y: 1, z: 1 }, 0.4, 'rebond');
      return m;
    });
    /** Une pièce vole jusqu'à la tirelire, passe par la fente et se pose sur la pile. */
    const versTirelire = async (m) => {
      const i = pile.length;
      pile.push(m);
      await api.tween(m.position, { x: JX, y: 2.2, z: JZ }, 0.45, 'sortie');
      api.tween(m.rotation, { x: 0 }, 0.25, 'sortie');
      await api.tween(m.position, { y: pileY(i) }, 0.4, 'entreeSortie');
    };

    // ---------- Renardeau
    renard.groupe.position.set(-1.2, 0, 0.3);
    renard.groupe.rotation.y = 0.2;
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    api.touchable(renard.groupe, () => { if (ouvert && questionCourante) { api.dire(questionCourante); api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' }); } });
    api.boutons([]);

    // ---------- état de la partie
    let semaine = 0, total = 0, affiche = 0, avant = 0, gain = 0;
    let bonnes = 0, calculs = 0, etape = 0, bon = -1, nbBoutons = 0;
    let ouvert = false, fini = false, phase = 'intro';
    let envie = null, envieMesh = null, pieces = [], calc = null, questionCourante = '';
    let temps = 0;

    const exposer = () => {
      window.__tirelire = { ouvert, fini, phase, semaine, etape, bon, nb: nbBoutons, total, bonnes, calculs, budget:bilanBudget(semaine,total), pile:pile.length };
    };
    const majConsigne = () => {
      hud.consigne(`Semaine ${Math.max(1, semaine)} / ${MAX} · tirelire : ${affiche} € / ${PRIX} €`);
      hud.temps(affiche / PRIX);
    };
    const etoiles = () => (calculs === 0 ? 1 : bonnes >= calculs * 0.75 ? 3 : bonnes >= calculs / 2 ? 2 : 1);
    const bilan = () => `${bonnes} calcul${bonnes > 1 ? 's' : ''} juste${bonnes > 1 ? 's' : ''} sur ${calculs}.`;

    const victoire = () => {
      phase = 'fin';
      fini = true;
      ouvert = false;
      exposer();
      api.boutons([]);
      const t = `Tu as ${total} € : assez pour le cerf-volant à 12 € ! Bravo pour ta patience.`;
      hud.question(nb(t));
      hud.consigne(`Projet réussi en ${pl(semaine, 'semaine')} !`);
      hud.temps(1);
      api.dire(t);
      api.jouer('Victory_Cheer');
      api.tween(prixCerf.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.3);
      api.tween(voile.position, { x: -0.7, y: 3.1 }, 2.2, 'entreeSortie');
      api.tween(voile.rotation, { z: 0.35 }, 2.2, 'entreeSortie');
      api.etinceler(new THREE.Vector3(0.15, 1.9, -0.3));
      api.apres(0.8, () => api.etinceler(new THREE.Vector3(JX, 1.9, JZ + 0.4)));
      api.apres(3.2, () => api.terminer(etoiles(),
        `Cerf-volant en ${pl(semaine, 'semaine')} ! ${bilan()} Épargner, c'est mettre de côté pour un projet.`));
    };

    const finir = () => {
      phase = 'fin';
      fini = true;
      ouvert = false;
      exposer();
      api.boutons([]);
      const manque = PRIX - total;
      const n = semainesRestantes(total);
      const t = `Il te manque ${manque} €. En mettant 2 € de côté chaque semaine, il faut encore ${pl(n, 'semaine')}. Chaque choix est permis !`;
      hud.question(nb(t));
      api.dire(t);
      api.jouer('Motivational_Cheer');
      api.apres(3.2, () => api.terminer(etoiles(),
        `Encore ${pl(n, 'semaine')} en économisant 2 € par semaine pour le cerf-volant. ${bilan()} Épargner, c'est mettre de côté pour un projet.`));
    };

    const suite = () => {
      if (total >= PRIX) return victoire();
      if (semaine >= MAX) return finir();
      nouvelleSemaine();
    };

    const repondre = (i) => {
      if (!ouvert || phase !== 'calcul') return;
      ouvert = false;
      phase = 'reponse';
      exposer();
      api.boutons([]);
      calculs++;
      affiche = total;afficherCarnet(semaine,total);
      majConsigne();
      if (i === bon) {
        hud.score(++bonnes);
        const t = calc.type === 'total' ? `Bravo ! ${total} € dans la tirelire.` : `Bravo ! Encore ${pl(calc.juste, 'semaine')}.`;
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        hud.question(nb(t));
        api.dire(t);
        api.etinceler(new THREE.Vector3(JX, 2.1, JZ + 0.4));
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        api.apres(2.8, suite);
      } else {
        hud.bandeau(`C'était ${calc.label(calc.juste)}`, '#C0392B', 2200);
        hud.question(nb(calc.explication));
        api.dire(`Pas tout à fait. ${calc.explication}`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        api.apres(5, suite);
      }
    };

    const poserCalcul = () => {
      const manque = PRIX - total;
      const type = semaine % 2 === 0 && manque > 0 ? 'reste' : 'total';
      let juste, cands, label, texte, explication;
      if (type === 'total') {
        juste = total;
        cands = [total - 1, total + 1, total - 2, total + 2, avant];
        label = (v) => `${v} €`;
        texte = "Combien d'euros y a-t-il dans la tirelire maintenant ?";
        explication = `Tu avais ${avant} €, tu as ajouté ${gain} €. ${avant} + ${gain} = ${total} €.`;
      } else {
        juste = Math.ceil(manque / PAR_SEMAINE);
        cands = [juste - 1, juste + 1, juste + 2, manque];
        label = (v) => pl(v, 'semaine');
        texte = `Il manque ${manque} € pour le cerf-volant. Avec 2 € par semaine, il faut encore combien de semaines ?`;
        if (manque % PAR_SEMAINE === 0) {
          explication = `Il manque ${manque} €. ${manque} €, c'est ${juste} fois 2 € : il faut ${pl(juste, 'semaine')}.`;
        } else if (juste === 1) {
          explication = `Il manque 1 €. Avec 2 € de plus, c'est assez : il faut 1 semaine.`;
        } else {
          explication = `Il manque ${manque} €. En ${pl(juste - 1, 'semaine')}, tu gardes ${PAR_SEMAINE * (juste - 1)} € : pas assez. Il faut ${pl(juste, 'semaine')}.`;
        }
      }
      const autres = [...new Set(cands.filter((v) => v >= (type === 'total' ? 0 : 1) && v !== juste))];
      const choix = api.melanger([juste, ...api.melanger(autres).slice(0, 2)]);
      bon = choix.indexOf(juste);
      nbBoutons = choix.length;
      calc = { type, juste, label, explication };
      questionCourante = texte;
      hud.question(nb(texte));
      api.dire(texte);
      api.jouer('Talk_with_Left_Hand_Raised', { boucle: false, puis: 'Idle_11' });
      api.boutons(choix.map((v, i) => ({ html: label(v), classe: 'bleu texte', action: () => repondre(i), touche: String(i + 1) })));
      phase = 'calcul';
      api.apres(0.4, () => { ouvert = true; etape++; exposer(); });
    };

    const choisir = async (garde) => {
      if (!ouvert || phase !== 'choix') return;
      ouvert = false;
      phase = 'pieces';
      exposer();
      api.boutons([]);
      avant = total;
      gain = garde ? 2 : 1;
      const [a, b] = pieces;
      pieces = [];
      const objet = envieMesh;
      if (garde) {
        const t = `Tu dis « pas maintenant » à ${envie.nom}. Tes 2 € vont dans la tirelire !`;
        hud.bandeau('+2 € pour le projet', '#2E8B57', 1200);
        hud.question(nb(t));
        api.dire(t);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        api.tween(objet.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.5, 'sortie');
        versTirelire(a);
        await api.attendre(0.3);
        await versTirelire(b);
      } else {
        const t = `Un petit plaisir, c'est permis ! 1 € pour ${envie.nom}, 1 € dans la tirelire.`;
        hud.bandeau('+1 € pour le projet', '#7754BC', 1200);
        hud.question(nb(t));
        api.dire(t);
        api.jouer('Hop_with_Arms_Raised', { boucle: false, puis: 'Idle_11' });
        api.tween(a.position, { x: SX, y: 1.0, z: SZ }, 0.45, 'sortie')
          .then(() => api.tween(a.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.25))
          .then(() => scene.remove(a));
        await api.attendre(0.4);
        api.tween(objet.position, { x: -0.95, y: 1.0, z: 0.9 }, 0.5, 'sortie')
          .then(() => api.tween(objet.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.35));
        await versTirelire(b);
      }
      total += gain;
      api.etinceler(new THREE.Vector3(JX, 2.0, JZ + 0.4));
      await api.attendre(1.4);
      if (!fini) poserCalcul();
    };

    const nouvelleSemaine = () => {
      semaine++;
      envie = ENVIES[(semaine - 1) % ENVIES.length];
      if (envieMesh) scene.remove(envieMesh);
      envieMesh = api.copie(envie.obj);
      envieMesh.position.set(SX, HAUT_SOCLE, SZ);
      envieMesh.scale.setScalar(0.01);
      scene.add(envieMesh);
      api.tween(envieMesh.scale, { x: 1, y: 1, z: 1 }, 0.5, 'rebond');
      pieces = nouvellesPieces();
      majConsigne();
      questionCourante = `Semaine ${semaine} : tu reçois 2 €. Tu gardes tout pour le cerf-volant, ou tu prends ${envie.nom} à 1 € ?`;
      hud.question(nb(questionCourante));
      api.dire(questionCourante);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.boutons([
        { html: '💰 Garder 2 €', classe: 'vert texte', action: () => choisir(true), touche: 'ArrowLeft' },
        { html: `${envie.court} 1 €`, classe: 'violet texte', action: () => choisir(false), touche: 'ArrowRight' },
      ]);
      phase = 'choix';
      bon = -1;
      nbBoutons = 2;
      exposer();
      api.apres(0.4, () => { ouvert = true; etape++; exposer(); });
    };

    // ---------- présentation
    hud.score(0);
    hud.temps(0);
    hud.consigne('La tirelire du projet');
    hud.question(nb(IDEE));
    api.dire(`La tirelire du projet ! ${IDEE} Ici, l'argent est pour de faux.`);
    exposer();
    api.apres(4.5, () => {
      const t = 'Ton projet : un cerf-volant à 12 €. Chaque semaine, tu choisis : garder ou dépenser un peu.';
      hud.question(nb(t));
      api.dire(t);
      api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' });
    });
    api.apres(9, nouvelleSemaine);

    return (dt) => {
      temps += dt;
      // les pièces de la semaine flottent au-dessus de Renardeau en attendant le choix
      pieces.forEach((p, k) => { p.position.y = 2.05 + Math.sin(temps * 3 + k * 1.3) * 0.05; });
      if (envieMesh) envieMesh.rotation.y += dt * 0.8;
      voile.rotation.z = Math.sin(temps * 1.4) * 0.06;
    };
  },
};
