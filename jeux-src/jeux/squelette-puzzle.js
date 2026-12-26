// jeux/squelette-puzzle.js
// Jeu — Le puzzle du squelette (biologie, après la leçon 207 « Le squelette et les muscles »).
// Un squelette en formes simples, dessiné en code sur un tableau vert. Seule la colonne vertébrale est en place.
// À chaque manche, Renardeau présente un os (crâne, côtes, bassin, bras, jambe) sur une carte ronde.
// L'enfant touche le rond « ? » où il va. Une erreur est expliquée, puis l'os rejoint quand même sa place.
// Quand un bras est posé, un muscle rouge apparaît et plie le coude : les muscles font bouger les os.
// Pas de chrono, pas de vies : 7 manches.
const PIECES = {
  crane: { nom: 'le crâne', va: 'va', place: 'du crâne', ou: 'tout en haut, sur la colonne', fait: "Le crâne est une boîte d'os très dure. Il protège le cerveau." },
  cotes: { nom: 'les côtes', va: 'vont', place: 'des côtes', ou: 'dans la poitrine, autour de la colonne', fait: 'Les côtes forment une cage qui protège le cœur et les poumons.' },
  bassin: { nom: 'le bassin', va: 'va', place: 'du bassin', ou: 'en bas de la colonne, au-dessus des jambes', fait: 'Le bassin relie la colonne vertébrale aux jambes.' },
  bras: { nom: 'le bras', va: 'va', place: "d'un bras", ou: "sur le côté, sous l'épaule", fait: "Le bras se plie au coude : un muscle tire sur l'os pour le faire bouger." },
  jambe: { nom: 'la jambe', va: 'va', place: "d'une jambe", ou: 'tout en bas, sous le bassin', fait: "Dans la cuisse, il y a le fémur : c'est l'os le plus long du corps." },
};
const ORDRE = ['crane', 'cotes', 'bassin', 'bras', 'bras', 'jambe', 'jambe'];
const MANCHES = ORDRE.length;
const IDEE = 'Le squelette tient notre corps debout et protège nos organes. Les muscles font bouger les os.';
const cap = (s) => s[0].toUpperCase() + s.slice(1);

export default {
  id: 'squelette-puzzle',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 3.5, 6.9], [0, 3.5, 0]], couche: [[0, 2.9, 8.2], [0, 2.6, 0]] });

    const CX = -0.45; // axe du squelette
    const os = new THREE.MeshLambertMaterial({ color: '#F6EEDC' });
    const sombre = new THREE.MeshLambertMaterial({ color: '#23324A' });
    const maille = (geo, mat = os) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; return m; };
    const cyl = (r1, r2, h) => maille(new THREE.CylinderGeometry(r1, r2, h, 14));
    const boule = (r, mat = os) => maille(new THREE.SphereGeometry(r, 18, 14), mat);
    const boite = (x, y, z, mat = os) => maille(new THREE.BoxGeometry(x, y, z), mat);

    // ---------- tableau vert avec cadre en bois
    const bois = new THREE.MeshLambertMaterial({ color: '#8a5a33' });
    const tableau = new THREE.Mesh(new THREE.BoxGeometry(2.4, 4.8, 0.08), new THREE.MeshLambertMaterial({ color: '#1F5B45' }));
    tableau.position.set(CX, 2.55, -0.3);
    tableau.receiveShadow = true;
    scene.add(tableau);
    // Salle d'anatomie : quadrillage discret gradué et rail d'atelier.
    const ligne=new THREE.MeshBasicMaterial({color:'#4C805F',transparent:true,opacity:.48});
    for(let i=0;i<9;i++){const b=boite(2.36,.009,.012,ligne);b.position.set(CX,.35+i*.55,-.25);scene.add(b);}
    for(let i=0;i<5;i++){const b=boite(.009,4.7,.012,ligne);b.position.set(CX-1.08+i*.54,2.55,-.25);scene.add(b);}
    const rail=boite(2.8,.12,.32,bois);rail.position.set(CX,.16,.02);scene.add(rail);
    for (const [w, h, x, y] of [[2.6, 0.1, CX, 4.98], [2.6, 0.1, CX, 0.12], [0.1, 4.96, CX - 1.25, 2.55], [0.1, 4.96, CX + 1.25, 2.55]]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.12), bois);
      b.position.set(x, y, -0.27);
      scene.add(b);
    }

    // ---------- colonne vertébrale, toujours en place
    for (let y = 3.88; y >= 2.2; y -= 0.15) {
      const v = boite(0.17, 0.11, 0.14);
      v.position.set(CX, y, -0.04);
      scene.add(v);
    }

    // ---------- les os à placer (chaque groupe est centré sur son origine)
    const construire = {
      crane() {
        const g = new THREE.Group();
        const tete = boule(0.33);
        tete.scale.set(0.92, 1, 0.95);
        tete.position.y = 0.07;
        const machoire = boite(0.34, 0.13, 0.26);
        machoire.position.set(0, -0.3, 0.06);
        g.add(tete, machoire);
        for (const x of [-0.12, 0.12]) { const o = boule(0.075, sombre); o.position.set(x, 0.02, 0.27); g.add(o); }
        const nez = boule(0.04, sombre);
        nez.position.set(0, -0.1, 0.3);
        g.add(nez);
        return g;
      },
      cotes() {
        const g = new THREE.Group();
        for (const [y, R] of [[0.36, 0.38], [0.12, 0.43], [-0.12, 0.44], [-0.36, 0.39]]) {
          const c = maille(new THREE.TorusGeometry(R, 0.04, 8, 40));
          c.scale.y = 0.34;
          c.position.y = y;
          g.add(c);
        }
        const sternum = boite(0.09, 0.75, 0.05);
        sternum.position.set(0, 0.05, 0.05);
        g.add(sternum);
        for (const s of [-1, 1]) {
          const clavicule = cyl(0.035, 0.035, 0.42);
          clavicule.rotation.z = Math.PI / 2 + s * 0.12;
          clavicule.position.set(s * 0.25, 0.52, 0.02);
          g.add(clavicule);
        }
        return g;
      },
      bassin() {
        const g = new THREE.Group();
        const anneau = maille(new THREE.TorusGeometry(0.3, 0.09, 10, 28));
        anneau.scale.set(1.3, 0.7, 0.6);
        g.add(anneau);
        for (const x of [-0.23, 0.23]) { const h = boule(0.08); h.position.set(x, -0.2, 0); g.add(h); }
        return g;
      },
      bras() {
        const g = new THREE.Group();
        const humerus = cyl(0.06, 0.055, 0.75);
        humerus.position.y = 0.42;
        const epaule = boule(0.09);
        epaule.position.y = 0.8;
        const coude = boule(0.08);
        coude.position.y = 0.03;
        g.add(humerus, epaule, coude);
        const avant = new THREE.Group();
        avant.position.y = 0.03;
        for (const x of [-0.035, 0.035]) { const c = cyl(0.035, 0.03, 0.62); c.position.set(x, -0.34, 0); avant.add(c); }
        const main = boite(0.17, 0.2, 0.06);
        main.position.y = -0.76;
        avant.add(main);
        for (let i=0;i<4;i++){const d=boite(.026,.11+.025*Math.sin(i*Math.PI/3),.038);d.position.set(-.057+i*.038,-.92,0);avant.add(d);}
        const pouce=boite(.030,.10,.04);pouce.position.set(.085,-.79,0);pouce.rotation.z=.55;avant.add(pouce);
        g.add(avant);
        // le muscle (rouge) qui apparaîtra une fois le bras posé
        const muscle = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 14), new THREE.MeshLambertMaterial({ color: '#C0392B' }));
        muscle.position.set(0, 0.42, 0.07);
        muscle.scale.setScalar(0.001);
        muscle.visible = false;
        g.add(muscle);
        g.userData = { avant, muscle };
        return g;
      },
      jambe() {
        const g = new THREE.Group();
        const femur = cyl(0.075, 0.06, 0.75);
        femur.position.y = 0.4;
        const hanche = boule(0.09);
        hanche.position.y = 0.78;
        const genou = boule(0.095);
        const tibia = cyl(0.06, 0.05, 0.65);
        tibia.position.y = -0.36;
        const perone = cyl(0.03, 0.03, 0.6);
        perone.position.set(0.075, -0.36, -0.02);
        const pied = boite(0.17, 0.08, 0.3);
        pied.position.set(0, -0.74, 0.1);
        g.add(femur, hanche, genou, tibia, perone, pied);
        return g;
      },
    };

    // ---------- places sur le squelette, marquées d'un rond « ? »
    const texte = (() => {
      const c = document.createElement('canvas');
      c.width = c.height = 128;
      const g = c.getContext('2d');
      g.fillStyle = '#F2B33D';
      g.beginPath(); g.arc(64, 64, 62, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#23324A';
      g.font = 'bold 88px sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('?', 64, 70);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    })();
    const slots = [
      { kind: 'crane', x: CX, y: 4.3, z: 0.05, rz: 0 },
      { kind: 'cotes', x: CX, y: 3.15, z: 0.08, rz: 0 },
      { kind: 'bassin', x: CX, y: 2.05, z: 0.05, rz: 0 },
      { kind: 'bras', x: CX - 0.67, y: 2.83, z: 0.12, rz: -0.15, cote: -1 },
      { kind: 'bras', x: CX + 0.67, y: 2.83, z: 0.12, rz: 0.15, cote: 1 },
      { kind: 'jambe', x: CX - 0.27, y: 1.12, z: 0.05, rz: -0.05 },
      { kind: 'jambe', x: CX + 0.27, y: 1.12, z: 0.05, rz: 0.05 },
    ];
    slots.forEach((s, i) => {
      const m = new THREE.Group();
      const disque = new THREE.Mesh(new THREE.CircleGeometry(0.2, 32), new THREE.MeshBasicMaterial({ map: texte, transparent: true }));
      const anneau = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.03, 8, 36), new THREE.MeshBasicMaterial({ color: '#E8731A' }));
      m.add(disque, anneau);
      m.position.set(s.x, s.y, 0.45);
      scene.add(m);
      Object.assign(s, { libre: true, marque: m, disque, anneau, phase: i * 0.9, piece: null });
      api.touchable(m, () => choisir(i));
    });

    // ---------- Renardeau et la carte où il présente l'os
    renard.groupe.position.set(1.18, 0, 0.5);
    renard.groupe.scale.setScalar(0.72);
    renard.groupe.rotation.y = -0.35;
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    const P = new THREE.Vector3(1.18, 2.25, 0.65);
    const carte = new THREE.Group();
    carte.add(new THREE.Mesh(new THREE.CircleGeometry(0.5, 40), new THREE.MeshLambertMaterial({ color: '#FFF8EC' })));
    carte.add(new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.035, 8, 48), new THREE.MeshLambertMaterial({ color: '#E8731A' })));
    carte.position.set(P.x, P.y, 0.4);
    scene.add(carte);
    api.boutons([]);

    const tirage = api.melanger(ORDRE);
    let manche = -1, juste = 0, ouvert = false, t = 0, enAttente = null, erreur=false;
    api.touchable(renard.groupe, () => {
      if (ouvert) { api.dire(`Où ${PIECES[tirage[manche]].va} ${PIECES[tirage[manche]].nom} ? Touche sa place.`); api.jouer('Talk_with_Hands_Open'); }
    });

    const exposer = () => {
      window['__squelette-puzzle'] = {
        ouvert, manche, erreur, piece: manche >= 0 && manche < MANCHES ? tirage[manche] : null,
        points: slots.map((s) => {
          const v = new THREE.Vector3(s.x, s.y, 0.45).project(camera);
          return { kind: s.kind, libre: s.libre, xy: [Math.round((v.x + 1) / 2 * innerWidth), Math.round((1 - v.y) / 2 * innerHeight)] };
        }),
      };
    };

    /** Le muscle du bras se contracte et plie le coude, puis le relâche. */
    const plier = async (piece, cote) => {
      const { avant, muscle } = piece.userData;
      if (!avant) return;
      muscle.visible = true;
      await api.tween(muscle.scale, { x: 0.085, y: 0.25, z: 0.07 }, 0.4, 'rebond');
      api.tween(muscle.scale, { x: 0.12, y: 0.19, z: 0.1 }, 0.5, 'entreeSortie');
      await api.tween(avant.rotation, { z: -cote * 1.25 }, 0.5, 'entreeSortie');
      await api.attendre(0.4);
      api.tween(muscle.scale, { x: 0.085, y: 0.25, z: 0.07 }, 0.5, 'entreeSortie');
      await api.tween(avant.rotation, { z: 0 }, 0.5, 'entreeSortie');
    };

    /** L'os vole jusqu'à sa place ; le rond « ? » disparaît. */
    const placer = (piece, s) => {
      s.libre = false;
      s.piece = piece;
      api.intouchable(s.marque);
      api.tween(s.marque.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.3, 'sortie').then(() => { s.marque.visible = false; });
      if (enAttente === piece) enAttente = null;
      api.tween(piece.rotation, { y: 0, z: s.rz }, 0.6, 'entreeSortie');
      api.tween(piece.scale, { x: 1, y: 1, z: 1 }, 0.6, 'entreeSortie');
      return api.tween(piece.position, { x: s.x, y: s.y, z: s.z }, 0.6, 'entreeSortie').then(() => {
        api.etinceler(new THREE.Vector3(s.x, s.y, 0.6));
        if (s.kind === 'bras') void plier(piece, s.cote);
        exposer();
      });
    };

    const finir = () => {
      ouvert = false;
      exposer();
      hud.consigne('');
      hud.question('Le squelette est complet !');
      hud.temps(1);
      api.jouer(juste >= 4 ? 'Victory_Cheer' : 'Motivational_Cheer');
      api.dire('Le squelette est complet ! Il tient le corps debout et protège les organes. Les muscles tirent sur les os pour les faire bouger.');
      for (const s of slots) if (s.kind === 'bras' && s.piece) void plier(s.piece, s.cote);
      const pl = juste > 1 ? 's' : '';
      api.apres(3.5, () => api.terminer(juste >= 6 ? 3 : juste >= 4 ? 2 : 1,
        `${juste} os bien placé${pl} sur ${MANCHES}. Les os tiennent le corps, les muscles le font bouger !`));
    };

    const nouvelle = () => {
      manche++; erreur=false;
      if (manche >= MANCHES) return finir();
      const k = tirage[manche], p = PIECES[k];
      const piece = construire[k]();
      const taille = new THREE.Box3().setFromObject(piece).getSize(new THREE.Vector3());
      const fit = Math.min(1, 0.8 / Math.max(taille.x, taille.y));
      piece.position.copy(P);
      piece.scale.setScalar(0.01);
      scene.add(piece);
      api.tween(piece.scale, { x: fit, y: fit, z: fit }, 0.5, 'rebond');
      enAttente = piece;
      hud.consigne(`Os ${manche + 1} / ${MANCHES} — touche sa place`);
      hud.question(`Où ${p.va} ${p.nom} ?`);
      api.dire(`Où ${p.va} ${p.nom} ? Touche sa place sur le squelette.`);
      api.jouer('Talk_with_Right_Hand_Open');
      api.apres(2.5, () => { if (ouvert) api.jouer('Idle_11'); });
      api.apres(0.6, () => { ouvert = true; exposer(); });
    };

    const choisir = (i) => {
      const s = slots[i];
      if (!ouvert || !s.libre || !enAttente) return;
      ouvert = false;
      exposer();
      const k = tirage[manche], p = PIECES[k], piece = enAttente;
      hud.temps((manche + 1) / MANCHES);
      if (s.kind === k) {
        if(!erreur) hud.score(++juste);
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        hud.question(p.fait);
        api.dire(`Bravo ! ${cap(p.nom)} ${p.va} là. ${p.fait}`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        placer(piece, s);
        api.apres(4.8, nouvelle);
      } else {
        const bon = slots.find((x) => x.libre && x.kind === k);
        s.disque.material.color.set('#ff8a80');
        s.anneau.material.color.set('#C0392B');
        api.tween(s.marque.rotation, { z: 0.35 }, 0.1, 'sortie').then(() => api.tween(s.marque.rotation, { z: 0 }, 0.5, 'elastique'));
        api.apres(1.4, () => { s.disque.material.color.set('#ffffff'); s.anneau.material.color.set('#E8731A'); });
        const explication = `Ici, c'est la place ${PIECES[s.kind].place}. ${cap(p.nom)} ${p.va} ${p.ou}.`;
        hud.bandeau('Pas tout à fait', '#C0392B', 1800);
        hud.question(explication);
        api.dire(`${explication} ${p.fait}`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        erreur=true;
        bon.anneau.material.color.set('#9BE7B8');
        api.apres(3.5, () => {bon.anneau.material.color.set('#E8731A');hud.question('À toi de replacer '+p.nom+'.');ouvert=true;exposer();});
      }
    };

    hud.consigne('Remets chaque os à sa place.');
    hud.question(IDEE);
    hud.temps(0);
    hud.score(0);
    api.dire(`Le puzzle du squelette ! ${IDEE} Aide-moi à remettre chaque os à sa place.`);
    exposer();
    api.apres(6, nouvelle);

    return (dt) => {
      t += dt;
      for (const s of slots) if (s.libre) s.marque.scale.setScalar(1 + 0.08 * Math.sin(t * 4 + s.phase));
      if (enAttente) enAttente.rotation.y = Math.sin(t * 1.4) * 0.5;
    };
  },
};
