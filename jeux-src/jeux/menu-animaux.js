// jeux/menu-animaux.js
// Jeu — Le menu des animaux (biologie, après la leçon 202 « Que mangent les animaux ? »).
// Un animal officiel monte sur l'estrade. Il a faim. L'enfant lui donne de l'herbe, de la viande ou des graines,
// avec les trois gros boutons ou en touchant un bol. Herbivore, carnivore, granivore : chaque erreur est expliquée,
// puis on montre le bon repas. 8 manches, pas de chrono, pas de vies.
// Les bols, la nourriture et l'estrade sont des formes simples three.js. Les animaux sont les modèles officiels.
const ANIMAUX = [
  { id: 'vache', nom: 'la vache', regime: 'herbe', taille: 1.35, fait: "La vache broute l'herbe des prés. C'est un herbivore." },
  { id: 'mouton', nom: 'le mouton', regime: 'herbe', taille: 1.2, fait: "Le mouton broute l'herbe. C'est un herbivore." },
  { id: 'tortue', nom: 'la tortue', regime: 'herbe', taille: 0.85, fait: "Cette tortue de terre mange des plantes, comme l'herbe et les feuilles. C'est un herbivore." },
  { id: 'loup', nom: 'le loup', regime: 'viande', taille: 1.25, fait: "Le loup chasse d'autres animaux et mange leur viande. C'est un carnivore." },
  { id: 'lion', nom: 'le lion', regime: 'viande', taille: 1.35, fait: "Le lion chasse et mange de la viande. C'est un carnivore." },
  { id: 'poule', nom: 'la poule', regime: 'graines', taille: 1.0, fait: "La poule apprécie les graines, mais mange aussi des insectes : elle est omnivore." },
  { id: 'poussin', nom: 'le poussin', regime: 'graines', taille: 0.75, fait: "Le poussin picore de petites graines et d'autres aliments : il est omnivore." },
  { id: 'souris', nom: 'la souris', regime: 'graines', taille: 0.75, fait: "La souris aime les graines mais peut aussi manger des insectes : elle est omnivore." },
];
const REPAS = [
  { id: 'herbe', html: '🌿 Herbe', classe: 'vert', bord: '#2E8B57', groupe: 'herbivore' },
  { id: 'viande', html: '🍖 Viande', classe: 'rouge', bord: '#C0392B', groupe: 'carnivore' },
  { id: 'graines', html: '🌾 Graines', classe: '', bord: '#F2B33D', groupe: 'granivore' },
];
const MANCHES = 8;
const IDEE = "Chaque animal a ses préférences : herbivores, carnivores, granivores ou omnivores (qui mangent de plusieurs familles). Choisis le repas proposé qui lui convient.";
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);

export default {
  id: 'menu-animaux',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 3.2, 9.5], [0, 1.5, 0]], couche: [[0, 2.8, 8.5], [0, 1.1, 0]] });
    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });

    // terre battue sous la scène
    const sol = new THREE.Mesh(new THREE.CircleGeometry(4.2, 48), mat('#F1D9A7'));
    sol.rotation.x = -Math.PI / 2;
    sol.position.set(0, 0.01, 0.6);
    sol.receiveShadow = true;
    scene.add(sol);
    // Cour de nourrissage : clôtures et allée gravillonnée, zone de repas en bois.
    const bois=mat('#946340'),claire=mat('#B88954');const box=(x,y,z,w,h,d,m)=>{const a=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);a.position.set(x,y,z);a.castShadow=true;scene.add(a);};
    for(let i=0;i<9;i++)box(-4+i, .49,-2.9,.12,.98,.14,bois);
    for(const y of [.35,.76])box(0,y,-2.9,8,.13,.1,claire);
    for(let i=0;i<8;i++){const b=new THREE.Mesh(new THREE.BoxGeometry(.97,.035,.56),claire);b.position.set(-3.43+i*.98,.035,3.15);b.receiveShadow=true;scene.add(b);}
    const gravel=new THREE.InstancedMesh(new THREE.SphereGeometry(.07,6,4),mat('#C8AF85'),54),d=new THREE.Object3D();
    for(let i=0;i<54;i++){const a=i*2.4,r=2.9+.45*Math.sin(i*3.35);d.position.set(r*Math.cos(a),.045,.6+r*Math.sin(a));d.scale.set(1,.28,.7);d.updateMatrix();gravel.setMatrixAt(i,d.matrix);}scene.add(gravel);

    // estrade de l'animal
    const POD = { x: 0.95, z: -0.9, h: 0.55 };
    const pied = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.95, POD.h, 32), mat('#D9CDB8'));
    pied.position.set(POD.x, POD.h / 2, POD.z);
    pied.castShadow = pied.receiveShadow = true;
    const dessus = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.08, 32), mat('#1F5B45'));
    dessus.position.set(POD.x, POD.h + 0.04, POD.z);
    dessus.receiveShadow = true;
    scene.add(pied, dessus);
    const HAUT = POD.h + 0.08;

    // trois bols : herbe, viande, graines (même ordre que les boutons)
    let graine = 7;
    const rnd = () => { graine = (graine * 9301 + 49297) % 233280; return graine / 233280; };
    const remplir = (id, g) => {
      if (id === 'herbe') {
        const verts = ['#2E8B57', '#3AA565', '#1F5B45', '#5BBF6A'];
        for (let i = 0; i < 16; i++) {
          const h = 0.32 + rnd() * 0.22;
          const brin = new THREE.Mesh(new THREE.ConeGeometry(0.04, h, 5), mat(verts[i % 4]));
          const r = 0.27 * Math.sqrt(rnd()), a = rnd() * Math.PI * 2;
          brin.position.set(Math.cos(a) * r, h / 2, Math.sin(a) * r);
          brin.rotation.set((rnd() - 0.5) * 0.5, 0, (rnd() - 0.5) * 0.5);
          brin.castShadow = true;
          g.add(brin);
        }
      } else if (id === 'viande') {
        const steak = new THREE.Mesh(new THREE.SphereGeometry(0.25, 24, 16), mat('#B5523B'));
        steak.scale.set(1.1, 0.42, 0.8);
        steak.position.y = 0.11;
        steak.castShadow = true;
        const os = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.72, 12), mat('#FFF8EC'));
        os.rotation.z = Math.PI / 2;
        os.position.y = 0.13;
        g.add(steak, os);
        for (const x of [-0.36, 0.36]) for (const z of [-0.045, 0.045]) {
          const bout = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), mat('#FFF8EC'));
          bout.position.set(x, 0.13, z);
          g.add(bout);
        }
      } else {
        const ors = ['#E3B04B', '#C9913A', '#F2D27A'];
        const geo = new THREE.SphereGeometry(0.045, 8, 6);
        for (let i = 0; i < 34; i++) {
          const s = new THREE.Mesh(geo, mat(ors[i % 3]));
          const r = 0.28 * Math.sqrt(rnd()), a = rnd() * Math.PI * 2;
          s.scale.set(1, 0.65, 0.7);
          s.rotation.y = rnd() * 3;
          s.position.set(Math.cos(a) * r, 0.03 + (0.28 - r) * 0.55 + rnd() * 0.03, Math.sin(a) * r);
          g.add(s);
        }
      }
    };
    const plats = REPAS.map((r, i) => {
      const g = new THREE.Group();
      g.position.set((i - 1) * 1.3, 0, 2.6);
      const bol = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.34, 0.16, 32), mat('#FFF8EC'));
      bol.position.y = 0.08;
      bol.castShadow = bol.receiveShadow = true;
      const bord = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.04, 8, 32), mat(r.bord));
      bord.rotation.x = Math.PI / 2;
      bord.position.y = 0.16;
      const nour = new THREE.Group();
      nour.position.y = 0.16;
      remplir(r.id, nour);
      g.add(bol, bord, nour);
      scene.add(g);
      api.touchable(g, () => choisir(i));
      return { g, nour };
    });

    // Renardeau, à gauche, tourné vers l'animal
    renard.groupe.position.set(-1.75, 0, -0.5);
    renard.groupe.scale.setScalar(0.85);
    renard.groupe.rotation.y = 0.3;
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });

    // animaux officiels : chargés une fois, loin de la scène et cachés, puis amenés sur l'estrade à leur tour
    const LOIN = new THREE.Vector3(40, 0, -20);
    const corps = {};
    for (const a of ANIMAUX) {
      const avant = new Set(scene.children);
      let ami = null;
      try { ami = await api.animal(a.id, { taille: a.taille, position: [LOIN.x, LOIN.y, LOIN.z], tourne: -0.25, toucher: false }); } catch (e) { ami = null; }
      const objs = scene.children.filter((c) => !avant.has(c)).map((o) => ({ o, p0: o.position.clone() }));
      for (const { o } of objs) o.visible = false;
      corps[a.id] = { ami, objs };
    }
    const montrer = (a, oui) => {
      const c = corps[a.id];
      const d = new THREE.Vector3(POD.x, HAUT, POD.z).sub(LOIN);
      for (const { o, p0 } of c.objs) {
        const y = p0.y + d.y;
        o.position.set(p0.x + d.x, y + (oui ? 1.4 : 0), p0.z + d.z);
        o.visible = oui;
        if (oui) api.tween(o.position, { y }, 0.6, 'rebond');
      }
    };

    const tirage = api.melanger(ANIMAUX).slice(0, MANCHES);
    let manche = -1, juste = 0, ouvert = false, bon = -1, actuel = null, erreur=false;

    const exposer = () => {
      window['__menu-animaux'] = {
        ouvert, manche, bon, erreur, total: MANCHES,
        points: plats.map((p) => {
          const v = new THREE.Vector3(p.g.position.x, 0.25, p.g.position.z).project(camera);
          return [Math.round((v.x + 1) / 2 * innerWidth), Math.round((1 - v.y) / 2 * innerHeight)];
        }),
      };
    };

    // la nourriture vole jusqu'à l'animal, puis le bol se remplit à nouveau
    const nourrir = (i) => {
      const p = plats[i], n = p.nour;
      const cible = { x: POD.x - p.g.position.x, y: HAUT + 0.5, z: POD.z - p.g.position.z + 0.6 };
      api.tween(n.scale, { x: 0.55, y: 0.55, z: 0.55 }, 0.6, 'sortie');
      api.tween(n.position, cible, 0.6, 'entreeSortie').then(() => {
        api.etinceler(new THREE.Vector3(POD.x, HAUT + 0.7, POD.z + 0.6));
        n.visible = false;
        n.position.set(0, 0.16, 0);
        return api.attendre(1.2);
      }).then(() => {
        n.visible = true;
        n.scale.setScalar(0.01);
        return api.tween(n.scale, { x: 1, y: 1, z: 1 }, 0.45, 'rebond');
      });
    };
    const sauter = (i) => {
      const g = plats[i].g;
      api.tween(g.position, { y: 0.35 }, 0.22, 'sortie').then(() => api.tween(g.position, { y: 0 }, 0.4, 'rebond'));
    };
    const secouer = (i) => {
      const g = plats[i].g;
      api.tween(g.rotation, { z: 0.22 }, 0.1, 'sortie').then(() => api.tween(g.rotation, { z: 0 }, 0.5, 'elastique'));
    };

    const finir = () => {
      ouvert = false;
      exposer();
      hud.question(null);
      hud.consigne('');
      hud.temps(1);
      api.jouer(juste >= 4 ? 'Victory_Cheer' : 'Motivational_Cheer');
      if (actuel) corps[actuel.id].ami?.jouer('Danse');
      const s = juste > 1 ? 's' : '';
      api.dire(`${juste} bon${s} repas sur ${MANCHES}. Plantes, viande, graines : chaque animal a ses préférences !`);
      api.terminer(juste >= 7 ? 3 : juste >= 4 ? 2 : 1, `${juste} bon${s} repas sur ${MANCHES}. Plantes, viande, graines : chacun son menu !`);
    };

    const question = () => `${cap(actuel.nom)} a faim ! Que lui donnes-tu ?`;

    const nouvelle = () => {
      manche++;
      if (manche >= MANCHES) return finir();
      const a = tirage[manche];
      if (actuel !== a) { if (actuel) montrer(actuel, false); actuel = a; montrer(a, true); }
      bon = REPAS.findIndex((r) => r.id === a.regime); erreur=false;
      hud.consigne(`Animal ${manche + 1} / ${MANCHES} — donne-lui son repas`);
      hud.question(question());
      api.dire(question());
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.apres(0.6, () => { ouvert = true; exposer(); });
    };

    const choisir = (i) => {
      if (!ouvert || i < 0) return;
      ouvert = false;
      exposer();
      const a = actuel, c = corps[a.id];
      hud.temps((manche + 1) / MANCHES);
      if (i === bon) {
        if(!erreur) hud.score(++juste);
        nourrir(i);
        api.apres(0.6, () => c.ami?.reagir(true));
        hud.bandeau('Miam ! Bravo !', '#2E8B57', 1100);
        hud.question(a.fait);
        api.dire(`Bravo ! ${a.fait}`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        api.apres(4.5, nouvelle);
      } else {
        secouer(i);
        sauter(bon);
        c.ami?.reagir(false);
        erreur=true; hud.bandeau('Essaie un autre repas', '#C0392B', 2200);
        const exp = `Ce n'est pas le bon repas pour ${a.nom}. ${a.fait}`;
        hud.question(exp);
        api.dire(`Pas tout à fait. ${exp}`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        api.apres(3.2, () => {hud.question(question()); ouvert=true; exposer();});
      }
    };

    api.boutons(REPAS.map((r, i) => ({ html: r.html, classe: `${r.classe} texte`, action: () => choisir(i), touche: String(i + 1) })));
    api.touchable(renard.groupe, () => { if (ouvert && actuel) { api.dire(question()); api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' }); } });

    hud.consigne('Donne à chaque animal le bon repas.');
    hud.question(IDEE);
    hud.temps(0);
    hud.score(0);
    api.dire(`Le menu des animaux ! ${IDEE}`);
    actuel = tirage[0];
    montrer(actuel, true);
    exposer();
    api.apres(6, nouvelle);

    return (dt) => {
      // les repas tournent doucement dans leurs bols
      for (const p of plats) p.nour.rotation.y += dt * 0.4;
    };
  },
};
