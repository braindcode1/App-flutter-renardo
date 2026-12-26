import { matiere, solPrairie, eclairage, pastille } from './decor-studio-store.js';
// jeux/circuit-ampoule.js
// Jeu — Allume l'ampoule ! (technologie, leçon 282 « La pile et l'ampoule »).
// Un circuit est fixé sur un panneau : une pile, deux fils, une ampoule sur sa douille, parfois un interrupteur.
// Tout est dessiné en code. À chaque manche, le circuit est ouvert à un endroit (fil coupé, fil détaché de la pile,
// ficelle à la place d'un fil, ampoule dévissée, interrupteur ouvert). L'enfant touche ce qui ne va pas pour le
// réparer. Quand la boucle est fermée, l'ampoule s'allume et le courant fait le tour.
// Une erreur est toujours expliquée, et un rond jaune montre où chercher. Pas de chrono, pas de vies.
const MANCHES = 8;
const IDEE = "L'ampoule s'allume seulement si le circuit est fermé : le courant part de la pile, passe par un fil, traverse l'ampoule et revient à la pile par l'autre fil.";

const PANNES = {
  coupe: { indice: 'un fil est coupé.', fait: "Le fil était coupé : le courant ne passait plus. Tu l'as réparé." },
  detache: { indice: 'un fil ne touche pas la pile.', fait: "Le fil ne touchait pas la borne de la pile. Tu l'as rebranché." },
  ficelle: { indice: 'une ficelle remplace un fil.', fait: 'Une ficelle ne laisse pas passer le courant. Il faut un fil en métal.' },
  devissee: { indice: "l'ampoule n'est pas vissée.", fait: "L'ampoule était dévissée. Bien vissée, elle touche le circuit." },
  interrupteur: { indice: "l'interrupteur est ouvert.", fait: "L'interrupteur était ouvert. Fermé, il laisse passer le courant." },
};
const LEURRES = {
  pile: "La pile va bien : c'est elle qui donne le courant.",
  fil: 'Ce fil va bien : il est entier et bien branché.',
  ampoule: "L'ampoule est bien vissée.",
  interrupteur: "L'interrupteur est fermé : le courant passe.",
};

export default {
  id: 'circuit-ampoule',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.foret(false);
    solPrairie(api,'#849E77');eclairage(api,{ciel:'#E8F0F6',sol:'#C0BFA0',soleil:'#FFF1D8',amb:1.04,key:1.52});
    api.cadrer({ debout: [[0, 3.7, 10.5], [0, 3.7, 0]], couche: [[0, 3.2, 9.5], [0, 2.8, 0]] });

    // ---------- repères du circuit (plan vertical z = Z, devant le panneau)
    const Z = 0.35, YP = 1.4, YB = 3.4, XW = 1.7, SW0 = 2.05, SW1 = 2.75;
    const P_MOINS = [-0.86, YP], P_PLUS = [0.97, YP];
    const mat = (c) => new THREE.MeshStandardMaterial({ color:c,roughness:.7,metalness:['#B8BEC6','#AEB6BF','#8C96A0','#D9822B'].includes(c)?.65:0 });
    const INVISIBLE = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false });

    /** Mot écrit (canvas dessiné en code, aucune image externe). */
    const etiquette = (texte, h = 0.3, couleur = '#23324A') => {
      const c = document.createElement('canvas');
      let ctx = c.getContext('2d');
      ctx.font = 'bold 96px sans-serif';
      const w = Math.ceil(ctx.measureText(texte).width) + 24;
      c.width = w; c.height = 128;
      ctx = c.getContext('2d');
      ctx.font = 'bold 96px sans-serif';
      ctx.fillStyle = couleur;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(texte, w / 2, 68);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return new THREE.Mesh(new THREE.PlaneGeometry((h * w) / 128, h), new THREE.MeshBasicMaterial({ map: t, transparent: true }));
    };

    // ---------- panneau en bois, cadre vert sapin, deux pieds
    const planche = new THREE.Mesh(new THREE.BoxGeometry(4.9, 4.9, 0.15), matiere(THREE,'#EBD9B4','bois',[1,3],.85));
    planche.material.bumpScale=.003;
    planche.position.set(0, 2.95, 0);
    planche.castShadow = planche.receiveShadow = true;
    scene.add(planche);
    for (const [w, h, x, y] of [[5.05, 0.14, 0, 5.4], [5.05, 0.14, 0, 0.5], [0.14, 4.9, -2.47, 2.95], [0.14, 4.9, 2.47, 2.95]]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.2), matiere(THREE,'#1F5B45','bois',[2,4],.72));
      b.position.set(x, y, 0.02);
      scene.add(b);
    }
    for (const x of [-1.9, 1.9]) {
      const pied = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.5, 0.18), mat('#8a5a33'));
      pied.position.set(x, 0.25, 0);
      pied.castShadow = true;
      scene.add(pied);
    }
    // Vis de fixation et embouts isolants : une maquette d'atelier, pas un appareil branché au secteur.
    const visMat=new THREE.MeshStandardMaterial({color:'#BBA46F',metalness:.7,roughness:.45});
    for(const x of [-2.32,2.32])for(const y of [.64,5.25]){
      const v=new THREE.Mesh(new THREE.CylinderGeometry(.065,.065,.028,10),visMat);v.rotation.x=Math.PI/2;v.position.set(x,y,.135);scene.add(v);
    }
    const titre=etiquette('ATELIER • PETITE PILE',.23,'#255842');titre.position.set(0,5.08,.12);scene.add(titre);
    const mot = (texte, x, y, h) => { const m = etiquette(texte, h); m.position.set(x, y, 0.09); scene.add(m); return m; };
    mot('pile', 0, 0.78, 0.3);
    mot('ampoule', 1.05, 4.25, 0.26);
    mot('fil', -2.08, 2.4, 0.26);
    const motInter = mot('interrupteur', XW - 0.92, 2.4, 0.2);

    // ---------- la pile (couchée), bornes + et −
    const pile = new THREE.Group();
    const cylX = (r, l, couleur, x) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, l, 32), mat(couleur));
      m.rotation.z = Math.PI / 2;
      m.position.x = x;
      m.castShadow = true;
      pile.add(m);
      return m;
    };
    cylX(0.32, 1.6, '#E8731A', 0);
    cylX(0.325, 0.3, '#23324A', -0.65);
    cylX(0.3, 0.03, '#B8BEC6', 0.81);
    cylX(0.11, 0.15, '#B8BEC6', 0.875);
    cylX(0.3, 0.04, '#B8BEC6', -0.82);
    const plus = etiquette('+', 0.42, '#FFF8EC');
    plus.position.set(0.45, 0, 0.325);
    const moins = etiquette('−', 0.42, '#FFF8EC');
    moins.position.set(-0.28, 0, 0.325);
    pile.add(plus, moins);
    pile.position.set(0, YP, Z);
    scene.add(pile);

    // ---------- douille et ampoule
    const douille = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.3, 0.45), mat('#5E6B78'));
    douille.position.set(0, YB, Z);
    douille.castShadow = true;
    scene.add(douille);
    for (const sx of [-1, 1]) {
      const vis = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), mat('#B8BEC6'));
      vis.position.set(sx * 0.44, YB, Z);
      scene.add(vis);
    }
    const ampoule = new THREE.Group();
    ampoule.position.set(0, YB + 0.15, Z);
    const culot = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.15, 0.32, 24), mat('#AEB6BF'));
    culot.position.y = 0.16;
    ampoule.add(culot);
    for (const y of [0.06, 0.16, 0.26]) {
      const pas = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.025, 8, 24), mat('#8C96A0'));
      pas.rotation.x = Math.PI / 2;
      pas.position.y = y;
      ampoule.add(pas);
    }
    const verreMat = new THREE.MeshStandardMaterial({ color:'#FFF8EC',transparent:true,opacity:.32,roughness:.18,metalness:.04,depthWrite:false,emissive:'#FFC93C',emissiveIntensity:0 });
    const verre = new THREE.Mesh(new THREE.SphereGeometry(0.45, 32, 24), verreMat);
    verre.position.y = 0.7;
    ampoule.add(verre);
    const filMat = new THREE.MeshBasicMaterial({ color: '#6B5B4B' });
    const filament = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.018, 8, 16, Math.PI), filMat);
    filament.position.y = 0.66;
    ampoule.add(filament);
    for (const sx of [-0.1, 0.1]) {
      const tige = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.36, 6), filMat);
      tige.position.set(sx, 0.48, 0);
      ampoule.add(tige);
    }
    const haloMat = new THREE.MeshBasicMaterial({ color: '#FFE36E', transparent: true, opacity: 0, depthWrite: false });
    const halo = new THREE.Mesh(new THREE.SphereGeometry(0.8, 24, 16), haloMat);
    halo.position.y = 0.7;
    ampoule.add(halo);
    const lumiere = new THREE.PointLight('#FFD54A', 0, 5);
    lumiere.position.y = 0.7;
    ampoule.add(lumiere);
    scene.add(ampoule);
    const FIL_OFF = new THREE.Color('#6B5B4B'), FIL_ON = new THREE.Color('#FFF6C0');

    // ---------- interrupteur (sur le fil rouge, à droite)
    const inter = new THREE.Group();
    inter.position.set(XW, SW0, Z);
    const socle = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.95, 0.08), mat('#F4F1EA'));
    socle.position.set(0, 0.35, -0.12);
    inter.add(socle);
    for (const y of [0, SW1 - SW0]) {
      const plot = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), mat('#B8BEC6'));
      plot.position.set(0, y, 0);
      inter.add(plot);
    }
    const levier = new THREE.Group();
    levier.position.z = 0.06;
    const barre = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.74, 0.06), mat('#B8BEC6'));
    barre.position.y = 0.37;
    const poignee = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), mat('#C0392B'));
    poignee.position.set(0, 0.55, 0.06);
    levier.add(barre, poignee);
    inter.add(levier);
    const zoneInter = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.1, 0.9), INVISIBLE);
    zoneInter.position.set(0, 0.35, 0.1);
    inter.add(zoneInter);
    scene.add(inter);

    // ---------- fils (redessinés à chaque manche et à chaque réparation)
    const fils = new THREE.Group();
    scene.add(fils);
    const MAT_FIL = { L: mat('#23324A'), R: mat('#C0392B') };
    const MAT_CUIVRE = mat('#D9822B');
    const MAT_FICELLE = matiere(THREE,'#CDB07A','tissu',[1,6],.97);
    const GEO_BOULE = new THREE.SphereGeometry(0.06, 12, 10);
    const tactilesFils = [];
    const tactile = (o, f) => { api.touchable(o, f); tactilesFils.push(o); };
    const dir = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return [dx / l, dy / l, l]; };
    const baton = (a, b, m, r = 0.06) => {
      const [dx, dy, l] = dir(a, b);
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, l, 12), m);
      mesh.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Z);
      mesh.rotation.z = -Math.atan2(dx, dy);
      mesh.castShadow = true;
      return mesh;
    };
    const boule = (p, m, s = 1) => { const b = new THREE.Mesh(GEO_BOULE, m); b.position.set(p[0], p[1], Z); b.scale.setScalar(s); return b; };
    const zone = (p, l = 0.55) => { const m = new THREE.Mesh(new THREE.BoxGeometry(l, l, 0.9), INVISIBLE); m.position.set(p[0], p[1], Z + 0.15); return m; };
    const ficelle = (a, b) => {
      const [dx, dy, l] = dir(a, b);
      const pts = [];
      for (let i = 0; i <= 40; i++) {
        const t = i / 40;
        const w = Math.sin(t * Math.PI * 8) * 0.05 * Math.sin(t * Math.PI);
        pts.push(new THREE.Vector3(a[0] + dx * l * t - dy * w, a[1] + dy * l * t + dx * w, Z));
      }
      const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.04, 8), MAT_FICELLE);
      m.castShadow = true;
      return m;
    };

    let avecInter = false, pannes = [];
    const segments = (cote) => {
      const s = cote === 'L' ? -1 : 1;
      const borne = cote === 'L' ? P_MOINS : P_PLUS;
      const c1 = [s * XW, YP], c2 = [s * XW, YB], vis = [s * 0.48, YB];
      if (cote === 'R' && avecInter) return [{ id: 0, a: borne, b: c1 }, { id: 1, a: c1, b: [XW, SW0] }, { id: '1b', a: [XW, SW1], b: c2 }, { id: 2, a: c2, b: vis }];
      return [{ id: 0, a: borne, b: c1 }, { id: 1, a: c1, b: c2 }, { id: 2, a: c2, b: vis }];
    };

    const dessinerFils = () => {
      for (const o of tactilesFils) api.intouchable(o);
      tactilesFils.length = 0;
      while (fils.children.length) {
        const o = fils.children.pop();
        if (o.geometry && o.geometry !== GEO_BOULE) o.geometry.dispose();
      }
      for (const cote of ['L', 'R']) {
        const m = MAT_FIL[cote];
        let branche = true;
        for (const sg of segments(cote)) {
          const p = pannes.find((q) => !q.ok && q.cote === cote && q.seg === sg.id);
          if (!p) {
            const b = baton(sg.a, sg.b, m);
            fils.add(b, boule(sg.a, m), boule(sg.b, m));
            tactile(b, () => toucher('fil'));
            continue;
          }
          const [dx, dy] = dir(sg.a, sg.b);
          const mil = [(sg.a[0] + sg.b[0]) / 2, (sg.a[1] + sg.b[1]) / 2];
          if (p.type === 'coupe') {
            const g1 = [mil[0] - dx * 0.22, mil[1] - dy * 0.22], g2 = [mil[0] + dx * 0.22, mil[1] + dy * 0.22];
            const b1 = baton(sg.a, g1, m), b2 = baton(g2, sg.b, m);
            const z = zone(mil);
            fils.add(b1, b2, z, boule(sg.a, m), boule(sg.b, m), boule(g1, MAT_CUIVRE, 1.3), boule(g2, MAT_CUIVRE, 1.3));
            for (const o of [b1, b2, z]) tactile(o, () => reparer(p));
            p.point = mil;
          } else if (p.type === 'ficelle') {
            const f = ficelle(sg.a, sg.b);
            const z = zone(mil, 0.45);
            fils.add(f, z, boule(sg.a, MAT_FICELLE, 1.2), boule(sg.b, MAT_FICELLE, 1.2));
            for (const o of [f, z]) tactile(o, () => reparer(p));
            p.point = mil;
          } else if (p.type === 'detache') {
            const s = cote === 'L' ? -1 : 1;
            const lache = [sg.a[0] + s * 0.12, YP - 0.42];
            const b = baton(lache, sg.b, m);
            const z = zone(lache);
            fils.add(b, z, boule(sg.b, m), boule(lache, MAT_CUIVRE, 1.4));
            for (const o of [b, z]) tactile(o, () => reparer(p));
            p.point = lache;
            branche = false;
          }
        }
        // pinces en cuivre : sur la borne de la pile (si le fil y est) et sur la vis de la douille
        if (branche) fils.add(boule(cote === 'L' ? P_MOINS : P_PLUS, MAT_CUIVRE, 1.5));
        fils.add(boule([cote === 'L' ? -0.48 : 0.48, YB], MAT_CUIVRE, 1.3));
      }
    };

    // ---------- le courant qui fait le tour quand l'ampoule est allumée
    const CHEMIN = [P_PLUS, [XW, YP], [XW, YB], [0.48, YB], [-0.48, YB], [-XW, YB], [-XW, YP], P_MOINS, P_PLUS];
    const morceaux = [];
    let LONGUEUR = 0;
    for (let i = 0; i < CHEMIN.length - 1; i++) {
      const a = CHEMIN[i], b = CHEMIN[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      morceaux.push({ a, b, l, s: LONGUEUR });
      LONGUEUR += l;
    }
    const surChemin = (s) => {
      for (const m of morceaux) if (s <= m.s + m.l) { const t = (s - m.s) / m.l; return [m.a[0] + (m.b[0] - m.a[0]) * t, m.a[1] + (m.b[1] - m.a[1]) * t]; }
      return CHEMIN[0];
    };
    const courant = [];
    const geoCourant = new THREE.SphereGeometry(0.075, 10, 8);
    const matCourant = new THREE.MeshBasicMaterial({ color: '#FFE36E' });
    for (let i = 0; i < 14; i++) { const c = new THREE.Mesh(geoCourant, matCourant); c.visible = false; scene.add(c); courant.push(c); }

    // rond jaune qui montre où chercher après une erreur
    const anneau = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.045, 10, 32), new THREE.MeshBasicMaterial({ color: '#F2B33D' }));
    anneau.visible = false;
    anneau.userData.base = 1;
    scene.add(anneau);

    // ---------- Renardeau et la lampe compagnon
    renard.groupe.position.set(-1.4, 0, 3.5);
    renard.groupe.scale.setScalar(0.85);
    renard.groupe.rotation.y = 0.35;
    api.jouer('Wave_One_Hand');
    const ami = await api.objet('lampe', { taille: 0.75, position: [1.45, 0, 3.5], tourne: -0.35, toucher: true });
    api.boutons([]);

    let manche = -1, juste = 0, erreurs = 0, ouvert = false, texteManche = '';
    let lum = 0, cibleLum = 0, avance = 0, temps = 0;
    // Le statut du circuit est écrit (pas seulement une couleur) et l'enfant peut réécouter la consigne.
    const etatFerme=etiquette('CIRCUIT FERMÉ',.26,'#285E42');
    const etatOuvert=etiquette('CIRCUIT OUVERT',.26,'#913B2A');
    for(const b of [etatFerme,etatOuvert]){b.position.set(0,4.7,.15);scene.add(b);}
    api.boutons([{html:'🔊 Réécouter',classe:'texte bleu',action:()=>{if(ouvert&&texteManche)api.dire(texteManche);}}]);

    api.touchable(renard.groupe, () => { if (ouvert && texteManche) { api.dire(texteManche); api.jouer('Talk_with_Hands_Open'); } });
    api.touchable(pile, () => toucher('pile'));
    api.touchable(verre, () => { const p = pannes.find((q) => !q.ok && q.type === 'devissee'); if (p) reparer(p); else toucher('ampoule'); });
    api.touchable(inter, () => { const p = pannes.find((q) => !q.ok && q.type === 'interrupteur'); if (p) reparer(p); else toucher('interrupteur'); });

    // ---------- état exposé pour le test
    const pointPanne = (p) => {
      if (p.type === 'devissee') { ampoule.updateWorldMatrix(true, true); return verre.getWorldPosition(new THREE.Vector3()); }
      if (p.type === 'interrupteur') return new THREE.Vector3(XW, (SW0 + SW1) / 2, Z);
      return new THREE.Vector3(p.point[0], p.point[1], Z);
    };
    const ecran = (v3) => {
      camera.updateMatrixWorld();
      const v = v3.clone().project(camera);
      return [Math.round(((v.x + 1) / 2) * innerWidth), Math.round(((1 - v.y) / 2) * innerHeight)];
    };
    const exposer = () => {
      const reste = pannes.filter((q) => !q.ok);
      window['__circuit-ampoule'] = {
        ouvert, manche, reste: reste.length, juste, circuitFerme:reste.length===0,
        cibles: reste.map((p) => ecran(pointPanne(p))),
        leurre: ecran(new THREE.Vector3(0, YP, Z + 0.32)),
      };
    };

    // ---------- manches : une ou deux pannes
    const AUTRES = ['coupe', 'detache', 'ficelle'];
    const plan = [
      ['coupe'],
      ...api.melanger(['interrupteur', 'devissee', 'detache', 'ficelle']).map((t) => [t]),
      [AUTRES[api.hasard(3)]],
      ['interrupteur', api.hasard(2) ? 'coupe' : 'ficelle'],
      ['devissee', AUTRES[api.hasard(3)]],
    ];

    const creerPanne = (type, deja) => {
      const p = { type, ok: false };
      if (type === 'coupe' || type === 'ficelle') {
        const choix = [];
        for (const cote of ['L', 'R']) for (const seg of [1, 2]) {
          if (cote === 'R' && seg === 1 && avecInter) continue;
          if (deja.some((q) => q.cote === cote && q.seg === seg)) continue;
          choix.push({ cote, seg });
        }
        Object.assign(p, choix[api.hasard(choix.length)]);
      } else if (type === 'detache') {
        const cotes = ['L', 'R'].filter((c) => !deja.some((q) => q.cote === c && q.seg === 0));
        Object.assign(p, { cote: cotes[api.hasard(cotes.length)], seg: 0 });
      }
      return p;
    };

    const preparer = (types, avecI) => {
      avecInter = avecI;
      pannes = [];
      for (const t of types) pannes.push(creerPanne(t, pannes));
      inter.visible = avecInter;
      motInter.visible = avecInter;
      levier.rotation.z = types.includes('interrupteur') ? -0.75 : 0;
      const dev = types.includes('devissee');
      ampoule.position.y = YB + 0.15 + (dev ? 0.3 : 0);
      ampoule.rotation.set(0, 0, dev ? 0.3 : 0);
      anneau.visible = false;
      dessinerFils();
    };

    const finir = () => {
      ouvert = false;
      exposer();
      hud.consigne('');
      hud.question('Circuit fermé = ampoule allumée !');
      api.jouer(juste >= 4 ? 'Victory_Cheer' : 'Motivational_Cheer', { boucle: false, puis: 'Idle_11' });
      ami?.jouer('Danse');
      api.dire(`Tu as rallumé l'ampoule ${MANCHES} fois ! Retiens : l'ampoule s'allume quand le circuit est fermé, sans aucun trou. Et attention : on fait ces expériences avec une petite pile, jamais avec une prise de la maison.`);
      const s = juste > 1 ? 's' : '';
      api.terminer(juste >= 7 ? 3 : juste >= 4 ? 2 : 1, `${juste} circuit${s} réparé${s} du premier coup. Circuit fermé, ampoule allumée !`);
    };

    const nouvelle = () => {
      manche++;
      if (manche >= MANCHES) return finir();
      const types = plan[manche];
      preparer(types, types.includes('interrupteur') || (manche >= 2 && api.hasard(2) === 1));
      cibleLum = 0;
      erreurs = 0;
      texteManche = types.length > 1
        ? "Deux choses empêchent l'ampoule de s'allumer. Trouve-les !"
        : manche === 0 ? "Le circuit est ouvert : l'ampoule s'éteint. Touche ce qui ne va pas." : "L'ampoule est éteinte. Qu'est-ce qui ne va pas ?";
      hud.consigne(`Circuit ${manche + 1} / ${MANCHES} : touche ce qui ne va pas`);
      hud.question(texteManche);
      api.dire(texteManche);
      api.jouer('Talk_with_Hands_Open');
      exposer();
      api.apres(0.6, () => { ouvert = true; exposer(); });
    };

    const montrerAnneau = (p) => {
      if (!p) return;
      anneau.position.copy(pointPanne(p));
      anneau.position.z = Z + 0.5;
      anneau.userData.base = p.type === 'devissee' ? 1.55 : p.type === 'interrupteur' ? 1.45 : 1;
      anneau.visible = true;
    };

    const toucher = (quoi) => {
      if (!ouvert) return;
      ouvert = false;
      erreurs++;
      const p = pannes.find((q) => !q.ok);
      montrerAnneau(p);
      const indice = p ? PANNES[p.type].indice : '';
      hud.bandeau('Cherche ailleurs !', '#C0392B', 1600);
      hud.question(`${LEURRES[quoi]} Regarde le rond jaune : ${indice}`);
      api.dire(`${LEURRES[quoi]} Le problème est ailleurs. Regarde le rond jaune : ${indice}`);
      api.jouer('Confused_Scratch', { boucle: false, puis: 'Talk_with_Left_Hand_Raised' });
      ami?.reagir(false);
      exposer();
      api.apres(1.2, () => { ouvert = true; exposer(); });
    };

    const reparer = (p) => {
      if (!ouvert || p.ok) return;
      ouvert = false;
      const ici = pointPanne(p);
      p.ok = true;
      anneau.visible = false;
      if (p.type === 'devissee') {
        api.tween(ampoule.position, { y: YB + 0.15 }, 0.6, 'sortie');
        api.tween(ampoule.rotation, { z: 0, y: ampoule.rotation.y + Math.PI * 4 }, 0.6, 'sortie');
      } else if (p.type === 'interrupteur') {
        api.tween(levier.rotation, { z: 0 }, 0.35, 'rebond');
      } else {
        dessinerFils();
      }
      api.etinceler(new THREE.Vector3(ici.x, ici.y, Z + 0.4));
      const info = PANNES[p.type];
      if (pannes.some((q) => !q.ok)) {
        hud.bandeau('Bien vu ! Il reste 1 panne.', '#7754BC', 1400);
        hud.question(info.fait+' Mais le circuit est encore ouvert.');
        api.dire(`${info.fait} Il reste encore un problème.`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        exposer();
        api.apres(0.6, () => { ouvert = true; exposer(); });
        return;
      }
      exposer();
      api.apres(0.55, () => {
        cibleLum = 1;
        const premier = erreurs === 0;
        if (premier) hud.score(++juste);
        hud.temps((manche + 1) / MANCHES);
        hud.bandeau(premier ? "Bravo ! Elle s'allume !" : "Elle s'allume !", '#2E8B57', 1300);
        hud.question(`${info.fait} Circuit fermé !`);
        api.dire(`${premier ? 'Bravo ! ' : ''}${info.fait} Le circuit est fermé : l'ampoule s'allume !`);
        api.jouer(premier ? 'Hop_with_Arms_Raised' : 'Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        ami?.reagir(true);
        api.etinceler(new THREE.Vector3(0, YB + 0.85, Z + 0.5));
        api.apres(5, nouvelle);
      });
    };

    // ---------- présentation : un circuit fermé, l'ampoule allumée
    preparer([], false);
    cibleLum = 1;
    hud.score(0);
    hud.temps(0);
    hud.consigne("Regarde : le courant fait le tour.");
    hud.question("Circuit fermé : l'ampoule s'allume !");
    api.dire(`Allume l'ampoule ! ${IDEE}`);
    exposer();
    api.apres(6.5, nouvelle);

    return (dt) => {
      temps += dt;
      lum += (cibleLum - lum) * Math.min(1, dt * 5);
      verreMat.emissiveIntensity = lum * 1.4;
      verreMat.opacity = 0.32 + 0.35 * lum;
      etatFerme.visible=cibleLum===1;etatOuvert.visible=cibleLum===0;
      filMat.color.copy(FIL_OFF).lerp(FIL_ON, lum);
      haloMat.opacity = lum * 0.16;
      lumiere.intensity = lum * 10;
      const voir = lum > 0.4;
      avance = (avance + dt * 1.1) % LONGUEUR;
      courant.forEach((c, i) => {
        c.visible = voir;
        if (voir) { const [x, y] = surChemin((avance + (i * LONGUEUR) / courant.length) % LONGUEUR); c.position.set(x, y, Z + 0.03); }
      });
      if (anneau.visible) anneau.scale.setScalar(anneau.userData.base * (1 + 0.12 * Math.sin(temps * 7)));
    };
  },
};
