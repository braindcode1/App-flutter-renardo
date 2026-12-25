// jeux/qui-dans-conte.js
// Jeu — Qui est-ce dans le conte ? (contes, après la leçon « Les contes de Perrault »).
// Renardeau donne un indice (une chaussure de verre, des bottes, des cailloux…). Quatre objets, un par conte, tournent
// sur des socles. L'enfant touche le bon objet, puis choisit le titre du conte avec les gros boutons.
// Tous les objets sont dessinés en code avec des formes simples : aucun personnage n'est dessiné.
// Pas de chrono, pas de vies ; une erreur est toujours expliquée.

const CONTES = [
  { id: 'chaperon', titre: 'Le Petit Chaperon rouge', bouton: 'Chaperon<br>rouge', classe: 'rouge', fait: 'La fillette porte une galette à sa grand-mère, mais elle parle au loup en chemin.' },
  { id: 'cendrillon', titre: 'Cendrillon', bouton: 'Cendrillon', classe: 'violet', fait: 'Cendrillon doit rentrer du bal avant minuit.' },
  { id: 'poucet', titre: 'Le Petit Poucet', bouton: 'Petit<br>Poucet', classe: 'bleu', fait: 'Le Petit Poucet est le plus petit de sept frères, et le plus malin.' },
  { id: 'chat', titre: 'Le Chat botté', bouton: 'Chat botté', classe: 'vert', fait: 'Ce chat très malin aide son maître grâce à ses ruses.' },
];

// Un objet par indice ; chacun appartient à un seul conte.
const OBJETS = [
  { id: 'chaperon', conte: 'chaperon', nom: 'le chaperon rouge', indice: 'Une petite capuche rouge, que porte une fillette.' },
  { id: 'galette', conte: 'chaperon', nom: 'la galette et le pot de beurre', indice: 'Une galette et un petit pot de beurre, pour la grand-mère.' },
  { id: 'pantoufle', conte: 'cendrillon', nom: 'la pantoufle de verre', indice: 'Une chaussure de verre, perdue en quittant le bal.' },
  { id: 'citrouille', conte: 'cendrillon', nom: 'la citrouille', indice: 'Une fée la change en carrosse.' },
  { id: 'cailloux', conte: 'poucet', nom: 'les petits cailloux blancs', indice: 'Des petits cailloux blancs, semés pour retrouver le chemin de la maison.' },
  { id: 'pain', conte: 'poucet', nom: 'le pain', indice: 'Du pain émietté sur le chemin. Mais les oiseaux le mangent !' },
  { id: 'bottes', conte: 'chat', nom: 'les bottes', indice: 'Des bottes, pour un chat très malin.' },
  { id: 'sac', conte: 'chat', nom: 'le sac', indice: 'Un sac, pour attraper un lapin et l\'offrir au roi.' },
];

const MANCHES = 8;
const IDEE = 'Charles Perrault a écrit ses contes en 1697. Ces histoires existaient déjà : on se les racontait à voix haute.';

export default {
  id: 'qui-dans-conte',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 4.6, 13], [0, 3.1, 0]], couche: [[0, 3.6, 13.5], [0, 2.4, 0]] });

    // ---------- petites aides de dessin
    const M = (c) => new THREE.MeshLambertMaterial({ color: c });
    const piece = (geo, mat, x = 0, y = 0, z = 0) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.castShadow = true;
      return m;
    };

    // ---------- les objets des contes, dessinés en code
    const dessins = {
      chaperon() {
        const g = new THREE.Group();
        const bois = M('#8A5A33');
        const rouge = new THREE.MeshLambertMaterial({ color: '#C0392B', side: THREE.DoubleSide });
        g.add(piece(new THREE.CylinderGeometry(0.35, 0.4, 0.06, 24), bois, 0, 0.03, 0));
        g.add(piece(new THREE.CylinderGeometry(0.04, 0.04, 1.4, 10), bois, 0, 0.73, 0));
        g.add(piece(new THREE.ConeGeometry(0.5, 0.9, 28, 1, true), rouge, 0, 0.95, 0));
        g.add(piece(new THREE.SphereGeometry(0.22, 20, 14), rouge, 0, 1.38, -0.03));
        const creux = piece(new THREE.CircleGeometry(0.13, 20), M('#7A1F16'), 0, 1.36, 0.19);
        g.add(creux);
        // petit ruban doré
        g.add(piece(new THREE.SphereGeometry(0.06, 10, 8), M('#F2B33D'), 0, 1.2, 0.2));
        return g;
      },
      galette() {
        const g = new THREE.Group();
        g.add(piece(new THREE.BoxGeometry(1.3, 0.03, 0.9), M('#FFF8EC'), 0, 0.015, 0));
        g.add(piece(new THREE.CylinderGeometry(0.4, 0.4, 0.1, 32), M('#E9B44C'), -0.2, 0.08, 0));
        const trait = M('#B9822C');
        for (const a of [-0.5, 0.5]) {
          for (const d of [-0.13, 0.13]) {
            const t = piece(new THREE.BoxGeometry(0.6, 0.01, 0.03), trait, -0.2 + d * Math.cos(a + Math.PI / 2), 0.135, d * Math.sin(a + Math.PI / 2));
            t.rotation.set(0, a, 0);
            g.add(t);
          }
        }
        g.add(piece(new THREE.CylinderGeometry(0.16, 0.19, 0.34, 20), M('#B5643A'), 0.42, 0.2, 0.12));
        g.add(piece(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 20), M('#F7DC6F'), 0.42, 0.39, 0.12));
        return g;
      },
      pantoufle() {
        const g = new THREE.Group();
        const verre = new THREE.MeshPhongMaterial({ color: '#CFEFFF', specular: '#ffffff', shininess: 120, transparent: true, opacity: 0.6, side: THREE.DoubleSide });
        const semelle = piece(new THREE.BoxGeometry(1.2, 0.06, 0.42), verre, 0, 0.2, 0);
        semelle.rotation.set(0, 0, -0.25);
        g.add(semelle);
        g.add(piece(new THREE.CylinderGeometry(0.06, 0.09, 0.34, 12), verre, -0.5, 0.17, 0));
        const bout = piece(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), verre, 0.3, 0.13, 0);
        bout.scale.set(0.32, 0.24, 0.22);
        bout.rotation.set(0, 0, -0.25);
        g.add(bout);
        const talon = piece(new THREE.CylinderGeometry(0.2, 0.2, 0.2, 18, 1, true, Math.PI, Math.PI), verre, -0.36, 0.42, 0);
        talon.rotation.set(0, 0, -0.25);
        g.add(talon);
        g.add(piece(new THREE.SphereGeometry(0.06, 10, 8), M('#F2B33D'), 0.42, 0.3, 0));
        return g;
      },
      citrouille() {
        const g = new THREE.Group();
        const orange = M('#E8731A');
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          const l = piece(new THREE.SphereGeometry(0.3, 18, 14), orange, Math.cos(a) * 0.26, 0.38, Math.sin(a) * 0.26);
          l.scale.set(1, 1.25, 1);
          g.add(l);
        }
        g.add(piece(new THREE.CylinderGeometry(0.05, 0.08, 0.24, 10), M('#2E8B57'), 0, 0.82, 0));
        return g;
      },
      cailloux() {
        const g = new THREE.Group();
        const places = [[-0.3, 0.12, 0], [0, 0.12, 0.05], [0.3, 0.12, -0.02], [-0.15, 0.31, 0.02], [0.15, 0.31, 0], [0, 0.49, 0.01]];
        places.forEach(([x, y, z], i) => {
          const c = piece(new THREE.SphereGeometry(0.17, 16, 12), M(i % 2 ? '#FFFFFF' : '#ECE8DF'), x, y, z);
          c.scale.set(1, 0.75, 0.9);
          g.add(c);
        });
        return g;
      },
      pain() {
        const g = new THREE.Group();
        const miche = piece(new THREE.SphereGeometry(0.5, 24, 16), M('#C98A45'), 0, 0.27, 0);
        miche.scale.set(1, 0.55, 0.6);
        g.add(miche);
        for (const x of [-0.22, 0, 0.22]) {
          const e = piece(new THREE.BoxGeometry(0.05, 0.03, 0.34), M('#8E5A26'), x, 0.54, 0);
          e.rotation.set(0, 0.5, 0);
          g.add(e);
        }
        const mie = M('#E2B77A');
        const miettes = [[0.62, 0.3], [0.75, -0.1], [-0.65, 0.25], [0.5, -0.38], [-0.55, -0.3], [0.2, 0.45]];
        for (const [x, z] of miettes) g.add(piece(new THREE.SphereGeometry(0.045, 8, 6), mie, x, 0.04, z));
        return g;
      },
      bottes() {
        const g = new THREE.Group();
        const cuir = M('#8A5A33'), fonce = M('#5E3A1C'), or = M('#F2B33D');
        for (const z of [-0.22, 0.22]) {
          const b = new THREE.Group();
          b.add(piece(new THREE.CylinderGeometry(0.17, 0.15, 0.75, 16), cuir, 0, 0.5, 0));
          b.add(piece(new THREE.BoxGeometry(0.5, 0.2, 0.3), cuir, 0.15, 0.1, 0));
          const bout = piece(new THREE.SphereGeometry(0.15, 14, 10), cuir, 0.4, 0.1, 0);
          bout.scale.set(1, 0.66, 1);
          b.add(bout);
          b.add(piece(new THREE.CylinderGeometry(0.25, 0.2, 0.2, 16), fonce, 0, 0.93, 0));
          b.add(piece(new THREE.BoxGeometry(0.04, 0.1, 0.12), or, 0.17, 0.4, 0));
          b.position.set(0, 0, z);
          b.rotation.set(0, z > 0 ? -0.15 : 0.1, 0);
          g.add(b);
        }
        return g;
      },
      sac() {
        const g = new THREE.Group();
        const toile = M('#C8A36A');
        const corps = piece(new THREE.SphereGeometry(0.45, 22, 16), toile, 0, 0.5, 0);
        corps.scale.set(1, 1.15, 0.9);
        g.add(corps);
        g.add(piece(new THREE.CylinderGeometry(0.14, 0.22, 0.25, 16), toile, 0, 1.0, 0));
        const corde = piece(new THREE.TorusGeometry(0.15, 0.03, 8, 20), M('#7A4A26'), 0, 0.98, 0);
        corde.rotation.set(Math.PI / 2, 0, 0);
        g.add(corde);
        g.add(piece(new THREE.CylinderGeometry(0.24, 0.14, 0.15, 16), toile, 0, 1.17, 0));
        return g;
      },
    };

    /** Met un dessin à la bonne taille, posé sur y = 0 et centré, avec une zone de toucher généreuse. */
    const ajuster = (inner, max = 1.4) => {
      const t = new THREE.Box3().setFromObject(inner).getSize(new THREE.Vector3());
      inner.scale.setScalar(max / Math.max(t.x, t.y, t.z));
      const b = new THREE.Box3().setFromObject(inner);
      const c = b.getCenter(new THREE.Vector3());
      inner.position.set(-c.x, -b.min.y, -c.z);
      const groupe = new THREE.Group();
      groupe.add(inner);
      const h = b.max.y - b.min.y;
      const zone = new THREE.Mesh(new THREE.BoxGeometry(1.5, h + 0.2, 1.5), new THREE.MeshBasicMaterial({ visible: false }));
      zone.position.set(0, (h + 0.2) / 2, 0);
      groupe.add(zone);
      return { groupe, h };
    };
    const objets = OBJETS.map((o) => ({ ...o, ...ajuster(dessins[o.id]()) }));

    // ---------- décor : un grand livre ouvert derrière les socles
    const livre = new THREE.Group();
    livre.add(piece(new THREE.BoxGeometry(6.6, 3.8, 0.1), M('#E8731A'), 0, 0, -0.1));
    for (const s of [-1, 1]) {
      const page = new THREE.Group();
      page.add(piece(new THREE.BoxGeometry(3.1, 3.5, 0.1), M('#FFF8EC'), 0, 0, 0));
      for (let k = 0; k < 7; k++) page.add(piece(new THREE.BoxGeometry(2.3, 0.06, 0.02), M('#D9CDB8'), 0, 1.2 - k * 0.4, 0.06));
      page.position.set(s * 1.6, 0, 0.1);
      page.rotation.set(0, -s * 0.15, 0);
      livre.add(page);
    }
    livre.position.set(0, 4.0, -4.6);
    scene.add(livre);
    const marquePages=[];
    for(const x of [-1.6,1.6]){const a=piece(new THREE.BoxGeometry(.20,.75,.035),M('#d9a64a'),x,3.8,-4.43);scene.add(a);marquePages.push(a);}

    // ---------- socles (même plan que les solides : deux rangées de deux)
    const PLACES = [
      { x: -1.55, z: -1.2, socle: 3.2 }, { x: 1.55, z: -1.2, socle: 3.2 },
      { x: -1.55, z: 1.0, socle: 0.5 }, { x: 1.55, z: 1.0, socle: 0.5 },
    ];
    const postes = PLACES.map((pl) => {
      const pied = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, pl.socle, 32), M('#D9CDB8'));
      pied.position.set(pl.x, pl.socle / 2, pl.z);
      pied.castShadow = pied.receiveShadow = true;
      const disque = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.08, 0.12, 32), M('#7754BC'));
      disque.position.set(pl.x, pl.socle + 0.06, pl.z);
      disque.receiveShadow = true;
      scene.add(pied, disque);
      return { ...pl, y0: pl.socle + 0.12, objet: null };
    });

    const vider = () => {
      for (const p of postes) {
        if (p.objet) { api.intouchable(p.objet.groupe); scene.remove(p.objet.groupe); p.objet = null; }
      }
    };
    const poser = (poste, o) => {
      const g = o.groupe;
      g.position.set(poste.x, poste.y0, poste.z);
      g.rotation.set(0, Math.random() * Math.PI * 2, 0);
      g.scale.setScalar(0.01);
      scene.add(g);
      api.tween(g.scale, { x: 1, y: 1, z: 1 }, 0.5, 'rebond');
      api.touchable(g, () => choisirObjet(postes.indexOf(poste)));
      poste.objet = o;
    };

    // ---------- Renardeau
    renard.groupe.position.set(0, 0, 4.4);
    renard.groupe.scale.setScalar(0.9);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    let phrase = IDEE;
    api.touchable(renard.groupe, () => { if (ouvert) { api.dire(phrase); api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' }); } });
    api.boutons([]);

    // ---------- déroulé
    const tirage = api.melanger(objets).slice(0, MANCHES);
    let etape = 'intro', ouvert = false, manche = -1, bon = -1, bonTitre = -1, juste = 0, cible = null, btns = [],repriseObjet=false,repriseTitre=false,reprises=0;

    const ecran = (x, y, z) => {
      const v = new THREE.Vector3(x, y, z).project(camera);
      return [Math.round(((v.x + 1) / 2) * innerWidth), Math.round(((1 - v.y) / 2) * innerHeight)];
    };
    const exposer = () => {
      const e = {
        etape, ouvert, manche, bon, bonTitre,repriseObjet,repriseTitre,reprises,marquePages:marquePages.length,
        points: postes.map((p) => ecran(p.x, p.y0 + (p.objet ? p.objet.h / 2 : 0.6), p.z)),
      };
      window.__quiDansConte = e;
      window['__qui-dans-conte'] = e;
    };
    const sauter = (p) => {
      const g = p.objet.groupe;
      api.tween(g.position, { y: p.y0 + 0.5 }, 0.25, 'sortie').then(() => api.tween(g.position, { y: p.y0 }, 0.4, 'rebond'));
    };

    const finir = () => {
      etape = 'fin';
      ouvert = false;
      api.boutons([]);
      hud.question(null);
      hud.consigne('');
      exposer();
      const total = MANCHES * 2;
      api.jouer(juste >= total / 2 ? 'Victory_Cheer' : 'Motivational_Cheer');
      const s = juste > 1 ? 's' : '';
      api.terminer(juste >= 13 ? 3 : juste >= 8 ? 2 : 1, `${juste} bonne${s} réponse${s} sur ${total}. Tu connais les contes de Perrault, écrits en 1697 !`);
    };

    const nouvelle = () => {
      manche++;repriseObjet=false;repriseTitre=false;
      if (manche >= MANCHES) return finir();
      etape = 'objet';
      api.boutons([]);
      cible = tirage[manche];
      // le bon objet et un objet de chacun des trois autres contes : une seule bonne réponse
      const autres = CONTES.filter((c) => c.id !== cible.conte).map((c) => {
        const liste = objets.filter((o) => o.conte === c.id);
        return liste[api.hasard(liste.length)];
      });
      const choix = api.melanger([cible, ...autres]);
      vider();
      choix.forEach((o, i) => poser(postes[i], o));
      bon = choix.indexOf(cible);
      bonTitre = CONTES.findIndex((c) => c.id === cible.conte);
      hud.consigne(`Conte ${manche + 1} / ${MANCHES} — touche le bon objet`);
      phrase = `Indice : ${cible.indice}`;
      hud.question(phrase);
      api.dire(phrase);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.apres(0.6, () => { ouvert = true; exposer(); });
      exposer();
    };

    const demanderTitre = () => {
      etape = 'titre';
      hud.consigne(`Conte ${manche + 1} / ${MANCHES} — choisis le titre`);
      phrase = `Dans quel conte trouve-t-on ${cible.nom} ?`;
      hud.question(phrase);
      api.dire(phrase);
      api.jouer('Talk_with_Left_Hand_Raised', { boucle: false, puis: 'Idle_11' });
      btns = api.boutons(CONTES.map((c, i) => ({ html: `<span style="font-size:clamp(12px,4vw,20px);line-height:1.04;display:block;overflow-wrap:anywhere">${c.bouton}</span>`, classe: `${c.classe} texte`, action: () => choisirTitre(i) })));
      api.apres(0.5, () => { ouvert = true; exposer(); });
      exposer();
    };

    function choisirObjet(i) {
      if (!ouvert || etape !== 'objet' || i < 0) return;
      ouvert = false;
      exposer();
      const p = postes[bon];
      sauter(p);
      if (i === bon) {
        if(!repriseObjet)hud.score(++juste);else reprises++;
        api.etinceler(new THREE.Vector3(p.x, p.y0 + p.objet.h / 2 + 0.3, p.z + 0.6));
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        hud.question(`Oui ! C'est ${cible.nom}.`);
        api.dire(`Bravo ! C'est ${cible.nom}.`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        api.apres(2.4, demanderTitre);
      } else {
        const faux = postes[i];
        const g = faux.objet.groupe;
        api.tween(g.rotation, { z: 0.25 }, 0.1, 'sortie').then(() => api.tween(g.rotation, { z: 0 }, 0.5, 'elastique'));
        hud.bandeau(`C'était ${cible.nom}`, '#C0392B', 2200);
        const explication = `Ici, c'est ${faux.objet.nom}. Le bon objet, c'était ${cible.nom}.`;
        hud.question(explication);
        api.dire(`Pas tout à fait. ${explication}`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        if(!repriseObjet){repriseObjet=true;api.apres(4,()=>{hud.question('Réessaie : '+cible.indice);api.dire(cible.indice);ouvert=true;exposer();});}else api.apres(4.5,demanderTitre);
      }
    }

    function choisirTitre(i) {
      if (!ouvert || etape !== 'titre') return;
      ouvert = false;
      exposer();
      hud.temps((manche + 1) / MANCHES);
      const c = CONTES[bonTitre];
      if (btns[bonTitre]) btns[bonTitre].style.outline = '5px solid #F2B33D';
      const p = postes[bon];
      if (i === bonTitre) {
        if(!repriseTitre)hud.score(++juste);else reprises++;
        if (p.objet) api.etinceler(new THREE.Vector3(p.x, p.y0 + p.objet.h / 2 + 0.3, p.z + 0.6));
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        hud.question(`Oui : ${c.titre} ! ${c.fait}`);
        api.dire(`Oui, c'est ${c.titre} ! ${c.fait}`);
        api.jouer('Clapping_Run', { boucle: false, puis: 'Idle_11' });
        api.apres(4.2, nouvelle);
      } else {
        hud.bandeau(`C'était ${c.titre}`, '#C0392B', 2200);
        hud.question(`C'était ${c.titre}. ${c.fait}`);
        api.dire(`Pas tout à fait. On trouve ${cible.nom} dans ${c.titre}. ${c.fait}`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        if(!repriseTitre){repriseTitre=true;api.apres(4,()=>{hud.question('Réessaie : quel est le titre du conte ?');api.dire('Quel est le titre du conte ?');ouvert=true;exposer();});}else api.apres(5.5,nouvelle);
      }
    }

    // ---------- présentation
    hud.consigne('Écoute l\'indice, puis touche le bon objet.');
    hud.question(IDEE);
    hud.temps(0);
    hud.score(0);
    api.dire(`Qui est-ce dans le conte ? ${IDEE} Écoute l'indice et touche le bon objet.`);
    api.melanger(CONTES).forEach((c, i) => {
      const liste = objets.filter((o) => o.conte === c.id);
      poser(postes[i], liste[api.hasard(liste.length)]);
    });
    exposer();
    api.apres(6.5, nouvelle);

    return (dt) => {
      // les objets tournent doucement pour être bien vus
      for (const p of postes) if (p.objet) p.objet.groupe.rotation.y += dt * 0.5;
    };
  },
};
