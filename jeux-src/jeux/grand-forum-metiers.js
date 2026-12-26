// jeux/grand-forum-metiers.js
// Jeu — Le forum des métiers (leçon 404 « Les métiers qui soignent et protègent »).
// Quatre stands ont chacun un panneau. Un problème arrive, par exemple un mal de dents, un animal malade, de la fumée
// ou un nageur fatigué en mer. L'enfant touche le panneau du métier qui peut aider. Chaque métier est écrit et dit au
// féminin et au masculin. Ensuite, trois manches portent sur les numéros d'urgence (15, 17, 18, 112).
// Il n'y a ni chrono ni vies. Une erreur est toujours expliquée. Aucun accident n'est montré : les problèmes sont
// seulement racontés. Les stands, les panneaux et le mur sont dessinés en code. Renardeau et le poussin sont des
// modèles officiels.

const METIERS = {
  medecin: { f: 'la médecin', m: 'le médecin', role: 'examine les malades', couleur: '#2864B7' },
  infirmier: { f: "l'infirmière", m: "l'infirmier", role: 'fait les pansements et donne les soins', couleur: '#2E8B57' },
  pharmacien: { f: 'la pharmacienne', m: 'le pharmacien', role: 'délivre les médicaments', couleur: '#1F5B45' },
  dentiste: { f: 'la dentiste', m: 'le dentiste', role: 'soigne les dents', couleur: '#E8731A' },
  veterinaire: { f: 'la vétérinaire', m: 'le vétérinaire', role: 'soigne les animaux', couleur: '#7754BC' },
  pompier: { f: 'la pompière', m: 'le pompier', role: 'éteint les incendies et porte secours', couleur: '#C0392B' },
  policier: { f: 'la policière', m: 'le policier', role: 'veille à la sécurité de tous', couleur: '#23324A' },
  sauveteur: { f: 'la sauveteuse', m: 'le sauveteur', role: 'surveille la baignade et porte secours', couleur: '#F2B33D' },
};
// r : le bon métier ; exclu : les métiers qu'on ne propose pas, pour qu'il n'y ait qu'une seule bonne réponse.
const PROBLEMES = [
  { q: "Tom tousse et a de la fièvre. Qui va l'examiner ?", r: 'medecin', exclu: ['infirmier', 'pharmacien'] },
  { q: "Lina a mal au ventre depuis hier. Qui va l'examiner ?", r: 'medecin', exclu: ['infirmier', 'pharmacien'] },
  { q: "Mila s'est écorché le genou. Qui fait le pansement ?", r: 'infirmier', exclu: ['medecin', 'pompier', 'sauveteur'] },
  { q: "Papi a besoin de soins chaque matin à la maison. Qui vient l'aider ?", r: 'infirmier', exclu: ['medecin'] },
  { q: 'La médecin a écrit une ordonnance. Qui donne les médicaments ?', r: 'pharmacien', exclu: ['medecin', 'infirmier'] },
  { q: 'Sam a mal à une dent. Qui va la soigner ?', r: 'dentiste', exclu: ['medecin'] },
  { q: 'Le chat Moustache est malade, il ne mange plus. Qui va le soigner ?', r: 'veterinaire', exclu: [] },
  { q: 'Un mouton de la ferme a mal à la patte. Qui va le soigner ?', r: 'veterinaire', exclu: [] },
  { q: "De la fumée sort d'une poubelle. Les adultes s'éloignent. Qui éteint le feu ?", r: 'pompier', exclu: [] },
  { q: "Un chaton est coincé tout en haut d'un arbre. Qui vient l'aider à descendre ?", r: 'pompier', exclu: ['veterinaire', 'policier'] },
  { q: 'Au marché, un enfant a perdu ses parents. Qui veille sur lui ?', r: 'policier', exclu: ['pompier', 'sauveteur'] },
  { q: 'Les feux de la rue sont en panne. Qui aide les voitures à passer ?', r: 'policier', exclu: ['pompier'] },
  { q: 'En mer, un nageur fatigué fait de grands signes. Qui va le chercher ?', r: 'sauveteur', exclu: ['pompier'] },
  { q: 'Qui surveille la baignade à la piscine ou à la plage ?', r: 'sauveteur', exclu: [] },
];
const NUMEROS = {
  15: { qui: 'le SAMU', couleur: '#2864B7' },
  17: { qui: 'la police', couleur: '#23324A' },
  18: { qui: 'les pompiers', couleur: '#C0392B' },
  112: { qui: "le numéro d'urgence européen", couleur: '#2E8B57' },
};
// ok : toutes les réponses justes (le 112 marche aussi pour toutes les urgences).
const QNUM = [
  { q: 'Pour une vraie urgence de santé, on appelle le SAMU. Quel numéro ?', r: '15', ok: ['15', '112'] },
  { q: 'Pour appeler la police, quel numéro ?', r: '17', ok: ['17', '112'] },
  { q: 'Pour appeler les pompiers, quel numéro ?', r: '18', ok: ['18', '112'] },
  { q: "Quel numéro d'urgence marche dans toute l'Europe ?", r: '112', ok: ['112'] },
];
const N_METIERS = 6;
const TOTAL = 9;
const IDEE = "Certains métiers soignent, d'autres protègent. Ils sont ouverts aux filles comme aux garçons.";
const CLE = '__grand-forum-metiers';

const nb = (t) => t.replace(/ ([:!?;»])/g, '\u00a0$1');
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const nom = (id) => `${METIERS[id].f} ou ${METIERS[id].m}`;

export default {
  id: 'grand-forum-metiers',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    scene.fog=null;scene.background=new THREE.Color('#F1D9A7');
    api.cadrer({ debout: [[0, 4, 10.5], [0, 2.6, 0]], couche: [[0, 3.4, 11], [0, 2.2, 0]] });
    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });

    // ---------- décor du forum : sol, grand mur, bande orange, fanions
    const sol = new THREE.Mesh(new THREE.PlaneGeometry(18, 18), mat('#F1D9A7'));
    sol.rotation.set(-Math.PI / 2, 0, 0);
    sol.position.set(0, 0.01, 1.4);
    sol.receiveShadow = true;
    scene.add(sol);
    // Dalles de circulation entre les stands, sans modifier les contenus d'urgence.
    const dalles=new THREE.InstancedMesh(new THREE.BoxGeometry(.25,.02,.22),mat('#d6b98a'),36);const a=new THREE.Matrix4();for(let i=0;i<36;i++)dalles.setMatrixAt(i,a.makeTranslation(-1.88+(i%12)*.34,.023,1.6+Math.floor(i/12)*.31));scene.add(dalles);
    const mur = new THREE.Mesh(new THREE.BoxGeometry(7.5, 4.3, 0.3), mat('#FFF8EC'));
    mur.position.set(0, 2.15, -2.2);
    mur.receiveShadow = true;
    scene.add(mur);
    const bande = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.35, 0.36), mat('#E8731A'));
    bande.position.set(0, 4.2, -2.2);
    scene.add(bande);
    const fanions = [];
    const couleursFanions = ['#E8731A', '#2E8B57', '#2864B7', '#7754BC', '#F2B33D', '#C0392B'];
    for (let i = 0; i < 14; i++) {
      const f = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.34, 3), mat(couleursFanions[i % 6]));
      f.rotation.set(Math.PI, 0, 0);
      f.position.set(-3.38 + i * 0.52, 3.86, -1.98);
      scene.add(f);
      fanions.push(f);
    }

    // ---------- les quatre stands : un comptoir et un panneau dont le texte change à chaque manche
    const PLACES = [
      { x: -1.2, z: -1.5, y: 3.3 }, { x: 1.2, z: -1.5, y: 3.3 },
      { x: -1.2, z: 1.5, y: 1.5 }, { x: 1.2, z: 1.5, y: 1.5 },
    ];
    const postes = PLACES.map((pl) => {
      const g = new THREE.Group();
      g.position.set(pl.x, 0, pl.z);
      const comptoir = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.8, 0.6), mat('#D9CDB8'));
      comptoir.position.set(0, 0.4, 0);
      comptoir.castShadow = comptoir.receiveShadow = true;
      const jupe = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.5, 0.62), mat('#2864B7'));
      jupe.position.set(0, 0.3, 0);
      g.add(comptoir, jupe);
      const bas = pl.y - 0.6;
      for (const sx of [-0.95, 0.95]) {
        const pied = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, bas, 10), mat('#8a5a33'));
        pied.position.set(sx, bas / 2, -0.12);
        g.add(pied);
      }
      const panneau = new THREE.Group();
      panneau.position.set(0, pl.y, 0);
      const cadre = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.3, 0.08), mat('#2864B7'));
      cadre.castShadow = true;
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 280;
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      const face = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.2), new THREE.MeshBasicMaterial({ map: tex }));
      face.position.set(0, 0, 0.045);
      panneau.add(cadre, face);
      g.add(panneau);
      scene.add(g);
      return { g, panneau, cadre, face, jupe, ctx: c.getContext('2d'), tex, y0: pl.y, contenu: null };
    });

    /** Écrit les lignes sur le panneau (texte réduit jusqu'à tenir dans la largeur). */
    const ecrire = (p, lignes, couleur) => {
      const g = p.ctx, W = 512, H = 280;
      g.fillStyle = '#FFF8EC';
      g.fillRect(0, 0, W, H);
      g.fillStyle = couleur;
      g.fillRect(0, 0, W, 28);
      g.fillRect(0, H - 28, W, 28);
      g.fillStyle = '#23324A';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      const max = lignes.length === 1 ? 160 : 76;
      const pas = (H - 56) / lignes.length;
      lignes.forEach((l, k) => {
        let t = max;
        g.font = `800 ${t}px sans-serif`;
        while (g.measureText(l).width > 470 && t > 20) { t -= 2; g.font = `800 ${t}px sans-serif`; }
        g.fillText(l, W / 2, 28 + pas * (k + 0.5) + 2);
      });
      p.tex.needsUpdate = true;
      p.cadre.material.color.set(couleur);
      p.jupe.material.color.set(couleur);
    };
    const montrer = (p, contenu) => {
      p.contenu = contenu;
      if (contenu.type === 'metier') {
        const mt = METIERS[contenu.id];
        ecrire(p, [mt.f, `ou ${mt.m}`], mt.couleur);
      } else {
        ecrire(p, [contenu.id], NUMEROS[contenu.id].couleur);
      }
    };
    /** Le panneau se retourne pour montrer un nouveau contenu. */
    const changer = async (p, contenu) => {
      await api.tween(p.panneau.scale, { y: 0.05 }, 0.15, 'sortie');
      montrer(p, contenu);
      await api.tween(p.panneau.scale, { y: 1 }, 0.35, 'rebond');
    };

    // ---------- Renardeau et le poussin compagnon
    renard.groupe.position.set(0, 0, 3.6);
    renard.groupe.scale.setScalar(0.9);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    const ami = await api.animal('poussin', { taille: 0.45, position: [1.4, 0, 3.6], tourne: 0, toucher: true });
    api.boutons([]);

    // ---------- tirage des manches : 6 métiers différents, puis 3 numéros (dont toujours le 112, en dernier)
    const metiersTires = api.melanger(Object.keys(METIERS)).slice(0, N_METIERS);
    const manches = metiersTires.map((id) => {
      const liste = PROBLEMES.filter((p) => p.r === id);
      return { type: 'metier', ...liste[api.hasard(liste.length)] };
    });
    const q112 = QNUM.find((q) => q.r === '112');
    manches.push(...[...api.melanger(QNUM.filter((q) => q !== q112)).slice(0, 2), q112].map((q) => ({ type: 'numero', ...q })));

    let manche = -1, juste = 0, ouvert = false, fini = false, introNumeros = false,reprise=false,reprises=0;
    let choix = [], bons = [], bon = -1, temps = 0;

    const exposer = () => {
      window[CLE] = {
        ouvert, fini, manche, bon, bons: [...bons],reprise,reprises,dalles:dalles.count,
        points: postes.map((p) => {
          const v = p.face.getWorldPosition(new THREE.Vector3()).project(camera);
          return [Math.round(((v.x + 1) / 2) * innerWidth), Math.round(((1 - v.y) / 2) * innerHeight)];
        }),
      };
    };

    api.touchable(renard.groupe, () => {
      if (ouvert) { api.dire(manches[manche].q); api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' }); }
    });

    const finir = () => {
      fini = true;
      ouvert = false;
      hud.consigne('');
      hud.question(nb('Soigner, protéger : des métiers pour les filles comme pour les garçons !'));
      exposer();
      api.jouer(juste >= 5 ? 'Victory_Cheer' : 'Motivational_Cheer');
      ami?.jouer('Danse');
      api.dire(`${juste} bonnes réponses sur ${TOTAL}. ${IDEE} En vraie urgence, on appelle le 15, le 17, le 18 ou le 112.`);
      api.terminer(juste >= 8 ? 3 : juste >= 5 ? 2 : 1, `${juste} sur ${TOTAL} ! Ces métiers soignent et protègent, pour les filles comme les garçons.`);
    };

    const nouvelle = async () => {
      manche++;reprise=false;
      if (manche >= TOTAL) return finir();
      const q = manches[manche];
      if (q.type === 'numero' && !introNumeros) {
        // petite pause pour présenter les numéros d'urgence
        introNumeros = true;
        manche--;
        const t = "Maintenant, les numéros d'urgence. On les appelle seulement pour une vraie urgence, jamais pour jouer.";
        hud.consigne("Les numéros d'urgence");
        hud.question(nb(t));
        api.dire(t);
        api.jouer('Talk_with_Left_Hand_Raised', { boucle: false, puis: 'Idle_11' });
        await Promise.all(api.melanger(['15', '17', '18', '112']).map((n, i) => changer(postes[i], { type: 'numero', id: n })));
        api.apres(5, nouvelle);
        return;
      }
      if (q.type === 'metier') {
        const autres = api.melanger(Object.keys(METIERS).filter((id) => id !== q.r && !q.exclu.includes(id))).slice(0, 3);
        choix = api.melanger([q.r, ...autres]);
        bons = [choix.indexOf(q.r)];
        hud.consigne(nb(`Manche ${manche + 1} / ${TOTAL} : appelle le bon métier`));
      } else {
        choix = api.melanger(['15', '17', '18', '112']);
        bons = q.ok.map((n) => choix.indexOf(n));
        hud.consigne(nb(`Manche ${manche + 1} / ${TOTAL} : touche le bon numéro`));
      }
      bon = choix.indexOf(q.r);
      hud.question(nb(q.q));
      api.dire(q.q);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      await Promise.all(choix.map((id, i) => changer(postes[i], { type: q.type, id })));
      api.apres(0.3, () => { if (!fini) { ouvert = true; exposer(); } });
    };

    const sauter = (p) => api.tween(p.panneau.position, { y: p.y0 + 0.25 }, 0.2, 'sortie')
      .then(() => api.tween(p.panneau.position, { y: p.y0 }, 0.4, 'rebond'));

    const choisir = (i) => {
      if (!ouvert || fini || i < 0) return;
      ouvert = false;
      exposer();
      hud.temps((manche + 1) / TOTAL);
      const q = manches[manche];
      const p = postes[i];
      const centre = p.face.getWorldPosition(new THREE.Vector3());
      if (bons.includes(i)) {
        if(!reprise)hud.score(++juste);else reprises++;
        sauter(p);
        api.etinceler(centre.clone().add(new THREE.Vector3(0, 0.3, 0.4)));
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        let t;
        if (q.type === 'metier') t = `${cap(nom(q.r))} ${METIERS[q.r].role}.`;
        else if (choix[i] === q.r) t = `Oui, le ${q.r}, c'est ${NUMEROS[q.r].qui}.`;
        else t = `Oui, le 112 marche aussi ! Et ${NUMEROS[q.r].qui}, c'est le ${q.r}.`;
        hud.question(nb(t));
        api.dire(`Bravo ! ${t}`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        ami?.reagir(true);
        api.apres(4.5, nouvelle);
      } else {
        const pb = postes[bon];
        api.tween(p.panneau.rotation, { z: 0.12 }, 0.1, 'sortie').then(() => api.tween(p.panneau.rotation, { z: 0 }, 0.5, 'elastique'));
        sauter(pb);
        api.etinceler(pb.face.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.3, 0.4)));
        hud.bandeau('Pas tout à fait', '#C0392B', 1400);
        let t;
        if (q.type === 'metier') {
          const faux = choix[i];
          t = `${cap(nom(faux))} ${METIERS[faux].role}. Ici, il fallait ${nom(q.r)} : elle ou il ${METIERS[q.r].role}.`;
        } else {
          t = `Le ${choix[i]}, c'est ${NUMEROS[choix[i]].qui}. Ici, c'était le ${q.r}.`;
        }
        hud.question(nb(t));
        api.dire(`Pas tout à fait. ${t}`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        ami?.reagir(false);
        if(!reprise){reprise=true;api.apres(5.5,()=>{hud.question(nb('Réessaie : '+q.q));api.dire(q.q);ouvert=true;exposer();});}else api.apres(7,nouvelle);
      }
    };
    postes.forEach((p, i) => api.touchable(p.g, () => choisir(i)));

    // ---------- présentation
    hud.consigne('Le forum des métiers');
    hud.question(nb(IDEE));
    hud.temps(0);
    hud.score(0);
    api.dire(`Bienvenue au forum des métiers ! ${IDEE} Un problème arrive : touche le bon métier.`);
    api.melanger(Object.keys(METIERS)).slice(0, 4).forEach((id, i) => montrer(postes[i], { type: 'metier', id }));
    exposer();
    api.apres(7, nouvelle);

    return (dt) => {
      temps += dt;
      fanions.forEach((f, k) => { f.rotation.z = Math.sin(temps * 2 + k) * 0.12; });
    };
  },
};
