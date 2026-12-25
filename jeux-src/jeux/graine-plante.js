// jeux/graine-plante.js
// Jeu — De la graine à la fleur (biologie, après la leçon « De la graine à la plante »).
// Quatre pots sont posés en désordre sur une table de jardin : une graine, une pousse, une plante, une fleur,
// tous dessinés en code (formes simples three.js). L'enfant touche les étapes dans l'ordre de la croissance ;
// chaque étape touchée glisse à sa place (panneaux 1 à 4). Une erreur est toujours expliquée.
// 6 manches, une fleur différente à chaque fois. Pas de chrono, pas de vies.
const ETAPES = [
  { nom: 'la graine', mot: 'graine', explique: 'Tout commence par la graine, plantée dans la terre.', bravo: 'La graine, au début !' },
  { nom: 'la pousse', mot: 'pousse', explique: 'Après la graine vient la pousse : une petite tige sort de la terre.', bravo: 'Puis la pousse !' },
  { nom: 'la plante', mot: 'plante', explique: 'Puis la pousse grandit : la plante a une longue tige et des feuilles.', bravo: 'Puis la plante !' },
  { nom: 'la fleur', mot: 'fleur', explique: 'Enfin, la plante fait une fleur.', bravo: 'Et la fleur !' },
];
const FLEURS = [
  { nom: 'le coquelicot', petale: '#C0392B', coeur: '#23324A', graine: '#5A3D2B' },
  { nom: 'le tournesol', petale: '#F2B33D', coeur: '#6B4423', graine: '#4A4A4A', gros: true },
  { nom: 'la marguerite', petale: '#FFFFFF', coeur: '#F2B33D', graine: '#8B5A2B' },
  { nom: 'le bleuet', petale: '#2864B7', coeur: '#7754BC', graine: '#9C7A55' },
  { nom: 'la capucine', petale: '#E8731A', coeur: '#F2B33D', graine: '#7A6A3A' },
  { nom: 'la pensée', petale: '#7754BC', coeur: '#F2B33D', graine: '#8B5A2B' },
  { nom: 'la primevère', petale: '#F7E27A', coeur: '#E8731A', graine: '#6B4423' },
];
const MANCHES = 6;
export function ordreMelange(melanger) {
  for (let k=0;k<8;k++) { const o=melanger([0,1,2,3]); if (!o.every((v,i)=>v===i)) return o; }
  return [2,0,3,1];
}
const IDEE = "Tout commence par une graine. Dans la terre, avec de l'eau, elle germe : une pousse sort, grandit en plante, puis la plante fleurit.";
const TABLE = 1.3; // hauteur du plateau de la table
const X = [-1.92, -0.64, 0.64, 1.92]; // les quatre places, de 1 à 4
const SOL = 0.64; // hauteur de la terre dans le pot

export default {
  id: 'graine-plante',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 3.5, 9.6], [0, 2.3, 0]], couche: [[0, 3.3, 9.8], [0, 2.1, 0]] });

    const M = (c) => new THREE.MeshLambertMaterial({ color: c });
    const mats = { pot: M('#C96A3D'), bord: M('#B65A2E'), terre: M('#6B4423'), tige: M('#2E8B57'), feuille: M('#3AA565'), jeune: M('#6CC24A') };
    const G = {
      pot: new THREE.CylinderGeometry(0.34, 0.25, 0.46, 24),
      bord: new THREE.CylinderGeometry(0.4, 0.38, 0.1, 24),
      terre: new THREE.SphereGeometry(0.35, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2),
      boule: new THREE.SphereGeometry(1, 18, 12),
    };
    const tigeGeo = (h) => new THREE.CylinderGeometry(0.04, 0.05, h, 10);
    const mesh = (geo, mat, x, y, z, sx = 1, sy = sx, sz = sx, rz = 0) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.scale.set(sx, sy, sz);
      m.rotation.z = rz;
      m.castShadow = true;
      return m;
    };

    /** Dessine une étape (0 graine, 1 pousse, 2 plante, 3 fleur) dans un pot, posé sur y = 0. */
    const fabriquer = (s, fl) => {
      const g = new THREE.Group();
      g.add(mesh(G.pot, mats.pot, 0, 0.23, 0));
      g.add(mesh(G.bord, mats.bord, 0, 0.51, 0));
      g.add(mesh(G.terre, mats.terre, 0, 0.54, 0, 1, 0.3, 1));
      const grains = new THREE.InstancedMesh(new THREE.SphereGeometry(.021,5,4), M('#9A6E48'), 25);
      const d=new THREE.Object3D();
      for(let i=0;i<25;i++){const a=i*2.39996,r=.28*Math.sqrt((i+.5)/25);d.position.set(r*Math.cos(a),.58+.036*(1-r/.28),r*Math.sin(a));d.scale.set(1,.4,.7);d.updateMatrix();grains.setMatrixAt(i,d.matrix);}
      g.add(grains);
      g.add(mesh(new THREE.TorusGeometry(.298,.019,6,24),mats.bord,0,.11,0)); g.children[g.children.length-1].rotation.x=Math.PI/2;
      const haut = new THREE.Group();
      haut.position.y = SOL;
      g.add(haut);
      g.userData.haut = haut;
      const matGraine = M(fl.graine);
      if (s === 0) {
        g.add(mesh(G.boule, matGraine, 0, 0.7, 0.12, 0.2, 0.13, 0.14, 0.35));
      } else if (s === 1) {
        haut.add(mesh(tigeGeo(0.42), mats.jeune, 0, 0.21, 0));
        haut.add(mesh(G.boule, mats.jeune, 0.15, 0.44, 0, 0.16, 0.08, 0.05, 0.4));
        haut.add(mesh(G.boule, mats.jeune, -0.15, 0.44, 0, 0.16, 0.08, 0.05, -0.4));
        g.add(mesh(G.boule, matGraine, 0.17, 0.66, 0.16, 0.08, 0.05, 0.06, 0.3)); // l'enveloppe vide de la graine
      } else {
        const h = s === 2 ? 1.05 : 1.32;
        haut.add(mesh(tigeGeo(h), mats.tige, 0, h / 2, 0));
        const niveaux = s === 2 ? [0.22, 0.42, 0.62, 0.82] : [0.22, 0.42, 0.62, 0.82, 1.0];
        niveaux.forEach((y, i) => {
          const c = i % 2 ? -1 : 1;
          haut.add(mesh(G.boule, mats.feuille, c * 0.2, y, 0, 0.22, 0.09, 0.05, c * 0.35));
        });
        if (s === 2) {
          haut.add(mesh(G.boule, mats.jeune, 0, h + 0.04, 0, 0.07, 0.1, 0.07)); // un bouton vert, pas encore de fleur
        } else {
          const tete = new THREE.Group();
          tete.position.set(0, h + 0.06, 0.05);
          const matP = M(fl.petale);
          const nb=fl.gros?17:fl.nom.includes('coquelicot')?5:fl.nom.includes('pensée')?5:11;
          for (let k = 0; k < nb; k++) {
            const a = (k / nb) * Math.PI * 2;
            tete.add(mesh(G.boule, matP, Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0, 0.14, 0.075, 0.04, a));
          }
          const r = fl.gros ? 0.15 : 0.1;
          tete.add(mesh(G.boule, M(fl.coeur), 0, 0, 0.03, r, r, 0.06));
          haut.add(tete);
          g.userData.tete = tete;
        }
      }
      return g;
    };

    // ---------- la table de jardin, ses panneaux numérotés et les flèches de l'ordre
    const bois = M('#B07A45'), boisF = M('#8A5A33');
    const plateau = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.12, 1.2), bois);
    plateau.position.set(0, TABLE - 0.06, 0.1);
    plateau.receiveShadow = plateau.castShadow = true;
    const tablier = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.42, 0.06), boisF);
    tablier.position.set(0, TABLE - 0.33, 0.67);
    scene.add(plateau, tablier);
    // Vraie serre pédagogique : armature, carreaux transparents, planches et bacs sur les côtés.
    const cadre=M('#527B69'), verre=new THREE.MeshBasicMaterial({color:'#D0EEE4',transparent:true,opacity:.22,depthWrite:false,side:THREE.DoubleSide});
    for(let i=0;i<6;i++){const x=-4+i*1.6;scene.add(mesh(new THREE.BoxGeometry(.08,4.7,.1),cadre,x,2.4,-2.8));
      if(i<5)scene.add(mesh(new THREE.PlaneGeometry(1.48,2.0),verre,x+.8,3.54,-2.85));}
    scene.add(mesh(new THREE.BoxGeometry(8.2,.09,.13),cadre,0,2.5,-2.8),mesh(new THREE.BoxGeometry(8.2,.09,.13),cadre,0,4.76,-2.8));
    for(let k=0;k<5;k++) scene.add(mesh(new THREE.BoxGeometry(4.87,.012,.014),boisF,0,TABLE+.003,-.38+k*.23));
    for(const x of [-3.15,3.15]){scene.add(mesh(new THREE.BoxGeometry(.7,.5,1.1),boisF,x,.25,-.6));
      for(let i=0;i<7;i++)scene.add(mesh(G.boule,mats.feuille,x+.24*Math.cos(i*2.4),.62+i%2*.08,-.55+.33*Math.sin(i*2.4),.12,.18,.07,.5*Math.sin(i)));}

    for (const x of [-2.3, 2.3]) for (const z of [-0.4, 0.6]) {
      const pied = new THREE.Mesh(new THREE.BoxGeometry(0.12, TABLE - 0.12, 0.12), boisF);
      pied.position.set(x, (TABLE - 0.12) / 2, z);
      pied.castShadow = true;
      scene.add(pied);
    }
    const panneaux = X.map((x, k) => {
      const c = document.createElement('canvas');
      c.width = 320;
      c.height = 104;
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.36), new THREE.MeshBasicMaterial({ map: tex }));
      m.position.set(x, TABLE - 0.33, 0.705);
      scene.add(m);
      const dessiner = (mot) => {
        const g = c.getContext('2d');
        g.fillStyle = mot ? '#2E8B57' : '#FFF8EC';
        g.fillRect(0, 0, 320, 104);
        g.strokeStyle = '#23324A';
        g.lineWidth = 8;
        g.strokeRect(4, 4, 312, 96);
        g.fillStyle = mot ? '#FFFFFF' : '#23324A';
        g.font = `bold ${mot ? 50 : 64}px sans-serif`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(mot ? `${k + 1}. ${mot}` : `${k + 1}`, 160, 56);
        tex.needsUpdate = true;
      };
      dessiner(null);
      return { dessiner };
    });
    for (let k = 0; k < 3; k++) {
      const fleche = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.16, 3), M('#E8731A'));
      fleche.rotation.z = -Math.PI / 2;
      fleche.position.set((X[k] + X[k + 1]) / 2, TABLE - 0.33, 0.72);
      scene.add(fleche);
    }

    // ---------- Renardeau et une fleur compagne
    renard.groupe.position.set(0, 0, 3);
    renard.groupe.scale.setScalar(0.85);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    const ami = await api.objet('fleur', { taille: 0.8, position: [1.45, 0, 2.6], tourne: -0.4 });
    api.boutons([]);

    const PAROLES = ['Talk_with_Hands_Open', 'Talk_with_Left_Hand_Raised', 'Talk_with_Right_Hand_Open'];
    let nParole = 0;
    const parler = () => api.jouer(PAROLES[nParole++ % 3], { boucle: false, puis: 'Idle_11' });

    const fleurs = api.melanger(FLEURS);
    let manche = -1, etape = 0, ouvert = false, juste = 0, erreur = false, temps = 0;
    let ordre = [0, 1, 2, 3]; // ordre[place] = étape posée à cette place
    let items = []; // items[étape] = groupe 3D
    let question = '';

    const exposer = (fini = false) => {
      window['__graine-plante'] = {
        ouvert, manche, etape, fini, ordre: [...ordre], bon: ordre.indexOf(etape),
        points: X.map((x) => {
          const v = new THREE.Vector3(x, TABLE + 0.28, 0).project(camera);
          return [Math.round(((v.x + 1) / 2) * innerWidth), Math.round(((1 - v.y) / 2) * innerHeight)];
        }),
      };
    };
    const poserQuestion = (t) => { question = t; hud.question(t); };
    api.touchable(renard.groupe, () => { if (ouvert && question) { api.dire(question); parler(); } });

    const vider = () => {
      for (const g of items) { api.intouchable(g); scene.remove(g); }
      items = [];
    };
    const montrer = (fl, o, touchables) => {
      vider();
      items = ETAPES.map((e, s) => {
        const g = fabriquer(s, fl);
        g.position.set(X[o.indexOf(s)], TABLE, 0);
        g.scale.setScalar(0.01);
        scene.add(g);
        api.tween(g.scale, { x: 1, y: 1, z: 1 }, 0.5, 'rebond');
        if (touchables) api.touchable(g, () => toucher(s));
        return g;
      });
    };

    /** L'étape choisie se soulève, avance un peu et glisse à sa place ; l'autre pot lui laisse la place. */
    const deplacer = async (g, x) => {
      await api.tween(g.position, { y: TABLE + 0.6, z: 0.45 }, 0.18, 'sortie');
      await api.tween(g.position, { x }, 0.3, 'entreeSortie');
      await api.tween(g.position, { y: TABLE, z: 0 }, 0.22, 'sortie');
    };
    const ecarter = async (g, x) => {
      await api.tween(g.position, { y: TABLE + 0.2 }, 0.18, 'sortie');
      await api.tween(g.position, { x }, 0.3, 'entreeSortie');
      await api.tween(g.position, { y: TABLE }, 0.22, 'sortie');
    };
    const sautiller = (g) => api.tween(g.position, { y: TABLE + 0.35 }, 0.2, 'sortie').then(() => api.tween(g.position, { y: TABLE }, 0.35, 'sortie'));

    const finir = () => {
      ouvert = false;
      exposer(true);
      hud.consigne('');
      hud.temps(1);
      const fin = 'Une graine germe, la pousse grandit en plante, puis la plante fleurit. Et dans la fleur se forment de nouvelles graines !';
      poserQuestion(fin);
      api.dire(fin);
      api.jouer(juste >= 11 ? 'Victory_Cheer' : 'Motivational_Cheer', { boucle: false, puis: 'Idle_11' });
      ami?.reagir(true);
      const s = juste > 1 ? 's' : '';
      api.terminer(juste >= 21 ? 3 : juste >= 12 ? 2 : 1, `${juste} étape${s} sur ${MANCHES * 4} du premier coup. Graine, pousse, plante, fleur !`);
    };

    const nouvelle = () => {
      manche++;
      if (manche >= MANCHES) return finir();
      const fl = fleurs[manche + 1];
      const o=ordreMelange(api.melanger);
      ordre = o;
      etape = 0;
      erreur = false;
      panneaux.forEach((p) => p.dessiner(null));
      montrer(fl, o, true);
      items.fleur = fl;
      hud.consigne(`Manche ${manche + 1} / ${MANCHES} — ordre de croissance`);
      hud.temps(manche / MANCHES);
      poserQuestion(`Comment pousse ${fl.nom} ? Touche les étapes dans l'ordre.`);
      api.dire(question);
      parler();
      api.apres(0.6, () => { ouvert = true; exposer(); });
      exposer();
    };

    const reussite = () => {
      const fl = items.fleur;
      const f = items[3];
      panneaux[3].dessiner('fleur');
      api.etinceler(new THREE.Vector3(X[3], TABLE + 2.1, 0.3));
      api.tween(f.scale, { x: 1.15, y: 1.15, z: 1.15 }, 0.2, 'sortie').then(() => api.tween(f.scale, { x: 1, y: 1, z: 1 }, 0.5, 'elastique'));
      hud.bandeau('Bravo !', '#2E8B57', 1000);
      hud.temps((manche + 1) / MANCHES);
      poserQuestion(`Graine, pousse, plante, fleur : voilà ${fl.nom} !`);
      api.dire(question);
      api.jouer(manche % 2 ? 'Victory_Cheer' : 'Agree_Gesture', { boucle: false, puis: 'Idle_11' });
      ami?.reagir(true);
      api.apres(3.6, nouvelle);
    };

    const toucher = (s) => {
      if (!ouvert || etape >= 4) return;
      const g = items[s];
      if (s < etape) { sautiller(g); return; } // déjà à sa place : rien ne change
      if (s === etape) {
        ouvert = false;
        if (!erreur) hud.score(++juste);
        erreur = false;
        const de = ordre.indexOf(s), vers = etape;
        const autre = ordre[vers];
        ordre[vers] = s;
        ordre[de] = autre;
        void deplacer(g, X[vers]);
        if (autre !== s) void ecarter(items[autre], X[de]);
        panneaux[vers].dessiner(ETAPES[s].mot);
        api.etinceler(new THREE.Vector3(X[vers], TABLE + 0.8, 0.4));
        hud.temps((manche + (etape + 1) / 4) / MANCHES);
        etape++;
        exposer();
        if (etape === 4) { // chaque étape, même la fleur, est réellement choisie
          exposer();
          api.apres(0.8, reussite);
        } else {
          api.dire(ETAPES[s].bravo);
          poserQuestion(`${ETAPES[s].bravo} Et après ${ETAPES[s].nom} ?`);
          api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
          api.apres(0.8, () => { ouvert = true; exposer(); });
        }
      } else {
        ouvert = false;
        erreur = true;
        exposer();
        api.tween(g.rotation, { z: 0.22 }, 0.1, 'sortie').then(() => api.tween(g.rotation, { z: 0 }, 0.6, 'elastique'));
        const e = ETAPES[etape];
        hud.bandeau(`D'abord ${e.nom}`, '#C0392B', 1800);
        const txt = `Tu as touché ${ETAPES[s].nom} : elle vient plus tard. ${e.explique}`;
        hud.question(txt);
        api.dire(`Pas encore ! ${txt}`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        ami?.reagir(false);
        api.apres(0.5, () => sautiller(items[etape])); // indice : la bonne étape saute
        api.apres(2.4, () => { hud.question(question); ouvert = true; exposer(); });
      }
    };

    // ---------- présentation : les quatre étapes déjà rangées, puis on mélange
    hud.consigne('Regarde bien les quatre étapes.');
    hud.question(IDEE);
    hud.temps(0);
    hud.score(0);
    api.dire(`De la graine à la fleur ! ${IDEE}`);
    montrer(fleurs[0], [0, 1, 2, 3], false);
    panneaux.forEach((p, k) => p.dessiner(ETAPES[k].mot));
    exposer();
    api.apres(7, nouvelle);
    api.boutons(X.map((_,i)=>({html:'Pot '+(i+1),classe:'texte',touche:String(i+1),action:()=>toucher(ordre[i])})));

    return (dt) => {
      temps += dt;
      // les plantes se balancent doucement dans le vent
      items.forEach((g, s) => { if (g.userData.haut) g.userData.haut.rotation.z = Math.sin(temps * 1.6 + s) * 0.035; });
    };
  },
};
