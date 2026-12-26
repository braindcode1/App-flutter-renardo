// jeux/fusee-tables.js
// Jeu — La fusée des tables (maths, après la leçon 139 « Le signe × »).
// Une multiplication s'affiche : tables de 2, 5 et 10, puis tables de 3 et 4. L'enfant touche le bon résultat
// parmi trois gros boutons. Chaque bon résultat remplit le réservoir dessiné à côté de la fusée (objet animé
// officiel « fusee »). À la fin, la fusée décolle. Une erreur est expliquée par l'addition répétée, et l'enfant
// réessaie. Pas de chrono, pas de vies. Les résultats et les pièges sont calculés par le code.
// État exposé pour le test : window.__fuseeTables = { ouvert, fini, manche, bon, choix }.
const MANCHES = 8;
const IDEE = "Quand on ajoute plusieurs fois le même nombre, on peut multiplier : 5 + 5 + 5, c'est 3 × 5 = 15.";
/** Pour la voix : les signes écrits en mots. */
const oral = (t) => t.replace(/×/g, ' fois ').replace(/=/g, ' égale ').replace(/\+/g, ' plus ').replace(/\s+/g, ' ');
/** « 4 + 4 + 4 » : le nombre `nombre` écrit `fois` fois. */
const somme = (nombre, fois) => Array(fois).fill(nombre).join(' + ');

export default {
  id: 'fusee-tables',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 2.6, 9.5], [0, 2.3, 0]], couche: [[0, 2.4, 9], [0, 1.6, 0]] });

    const mat = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });

    // ---------- aire de lancement dessinée en code
    const sol = new THREE.Mesh(new THREE.CircleGeometry(2.5, 40), mat('#D9CDB8'));
    sol.rotation.set(-Math.PI / 2, 0, 0);
    sol.position.set(0.6, 0.01, 0);
    sol.receiveShadow = true;
    scene.add(sol);

    const PAD = 0.3, RX = 0.35, RZ = 0;
    const pas = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.85, PAD, 32), mat('#23324A'));
    pas.position.set(RX, PAD / 2, RZ);
    pas.castShadow = pas.receiveShadow = true;
    const anneau = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.04, 8, 32), mat('#F2B33D'));
    anneau.rotation.set(Math.PI / 2, 0, 0);
    anneau.position.set(RX, PAD + 0.01, RZ);
    scene.add(pas, anneau);
    // Balises du pas de tir : elles s'allument à chaque résultat juste.
    const balises=[];
    for(let i=0;i<MANCHES;i++){const a=i/ MANCHES*Math.PI*2;const m=new THREE.Mesh(new THREE.CylinderGeometry(.065,.085,.12,8),new THREE.MeshBasicMaterial({color:'#7a8795'}));m.position.set(RX+Math.cos(a)*1.02,.08,RZ+Math.sin(a)*1.02);scene.add(m);balises.push(m);}

    // ---------- réservoir : tube transparent, carburant orange qui monte, une graduation par manche
    const TX = 1.85, TZ = 0.2, BASE = 0.22, H = 1.8;
    const socle = new THREE.Mesh(new THREE.BoxGeometry(0.7, BASE, 0.7), mat('#23324A'));
    socle.position.set(TX, BASE / 2, TZ);
    socle.castShadow = true;
    const liquide = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, H - 0.04, 24), mat('#E8731A', { emissive: '#7a3300', emissiveIntensity: 0.25 }));
    liquide.geometry.translate(0, (H - 0.04) / 2, 0);
    liquide.position.set(TX, BASE + 0.02, TZ);
    liquide.scale.set(1, 0.001, 1);
    const verre = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, H, 24, 1, true), mat('#FFF8EC', { transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide }));
    verre.position.set(TX, BASE + H / 2, TZ);
    const chapeau = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.14, 24), mat('#2864B7'));
    chapeau.position.set(TX, BASE + H + 0.07, TZ);
    chapeau.castShadow = true;
    scene.add(socle, liquide, verre, chapeau);
    for (let k = 1; k < MANCHES; k++) {
      const g = new THREE.Mesh(new THREE.TorusGeometry(0.295, 0.012, 6, 28), mat('#23324A'));
      g.rotation.set(Math.PI / 2, 0, 0);
      g.position.set(TX, BASE + (H * k) / MANCHES, TZ);
      scene.add(g);
    }
    const tuyau = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.12, 0.12), mat('#9AA3AF'));
    tuyau.position.set((TX + RX + 0.5) / 2, 0.55, TZ * 0.5);
    tuyau.castShadow = true;
    scene.add(tuyau);

    // ---------- la fusée (objet animé officiel) ; on retient ce qu'elle ajoute à la scène pour la faire décoller
    const avant = new Set(scene.children);
    const fusee = await api.objet('fusee', { taille: 2.1, position: [RX, PAD, RZ], tourne: 0, toucher: false });
    const corps = scene.children.filter((c) => !avant.has(c)).filter((c) => new THREE.Box3().setFromObject(c).getSize(new THREE.Vector3()).y > 0.1);
    const boiteFusee = new THREE.Box3();
    corps.forEach((c) => boiteFusee.expandByObject(c));
    const baseFusee = corps.length ? boiteFusee.getCenter(new THREE.Vector3()).setY(boiteFusee.min.y) : new THREE.Vector3(RX, PAD, RZ);

    // flamme dessinée en code, cachée dans le pas de tir jusqu'au décollage
    const flamme = new THREE.Group();
    const f1 = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.9, 16), new THREE.MeshBasicMaterial({ color: '#E8731A' }));
    const f2 = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.6, 16), new THREE.MeshBasicMaterial({ color: '#F2B33D' }));
    f1.rotation.set(Math.PI, 0, 0);
    f2.rotation.set(Math.PI, 0, 0);
    f1.position.set(0, -0.45, 0);
    f2.position.set(0, -0.3, 0.02);
    flamme.add(f1, f2);
    flamme.position.copy(baseFusee);
    flamme.scale.set(0.01, 0.01, 0.01);
    flamme.visible = false;
    scene.add(flamme);

    // ---------- Renardeau, à gauche, tourné vers la fusée
    renard.groupe.position.set(-1.5, 0, 0.8);
    renard.groupe.scale.setScalar(0.85);
    renard.groupe.rotation.set(0, 0.35, 0);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    api.boutons([]);

    // ---------- les multiplications : tables de 2, 5 et 10, puis tables de 3 et 4 (aucune en double)
    const tables = [...api.melanger([2, 5, 10, [2, 5, 10][api.hasard(3)]]), ...api.melanger([3, 4, 3, 4])];
    const vus = new Set();
    const tirage = tables.map((t) => {
      let n;
      do { n = 2 + api.hasard(8); } while (vus.has(`${n}x${t}`));
      vus.add(`${n}x${t}`);
      return { n, t, r: n * t };
    });

    /** Deux pièges calculés : une fois de trop, une fois de moins, l'addition n + t ; jamais la bonne réponse. */
    const pieges = ({ n, t, r }) => {
      const liste = [];
      for (const v of [...api.melanger([t * (n + 1), t * (n - 1), n + t]), r + 1, r - 1, r + 2, r + 10]) {
        if (v > 0 && v !== r && !liste.includes(v)) liste.push(v);
        if (liste.length === 2) break;
      }
      return liste;
    };

    /** L'erreur expliquée par l'addition répétée (et l'ordre qui ne change rien, pour les longues additions). */
    const explication = ({ n, t, r }, v) => {
      let debut = '';
      if (v === n + t) debut = `${v}, c'est ${n} + ${t}. Ici, on ne fait pas une addition. `;
      else if (v === t * (n + 1)) debut = `${v}, c'est ${n + 1} fois ${t} : un ${t} de trop. `;
      else if (v === t * (n - 1)) debut = `${v}, c'est ${n - 1} fois ${t} : il manque un ${t}. `;
      const fond = n <= 5 || t >= n
        ? `${n} × ${t}, c'est ${n} fois ${t} : ${somme(t, n)} = ${r}.`
        : `${n} × ${t} = ${t} × ${n}, l'ordre ne change pas le résultat : ${somme(n, t)} = ${r}.`;
      return debut + fond;
    };

    let manche = -1, juste = 0, plein = 0, erreurs = 0, ouvert = false, fini = false, choix = [],indices=0,indiceDonne=false;
    const exposer = () => {
      window.__fuseeTables = { ouvert, fini, manche, bon: manche >= 0 && manche < MANCHES ? tirage[manche].r : -1, choix: [...choix],indices,balises:balises.filter(x=>x.material.color.getHexString()==='f2b33d').length };
    };
    const COULEURS = ['bleu', 'vert', 'violet'];
    const montrerBoutons=()=>api.boutons([...choix.map((v,i)=>({html:String(v),classe:COULEURS[i],action:()=>choisir(v),touche:String(i+1)})),{html:'<span style="font-size:13px">Indice</span>',classe:'texte violet',action:()=>{if(!ouvert||indiceDonne)return;indiceDonne=true;indices++;const q=tirage[manche];const texte=`${q.n} groupes de ${q.t} : ${somme(q.t,q.n)}.`;hud.question(texte);api.dire(oral(texte));exposer();}}]);
    const jauge = () => hud.jauge(`Réservoir : ${plein} / ${MANCHES}`, plein / MANCHES);

    api.touchable(renard.groupe, () => {
      if (!ouvert) return;
      const q = tirage[manche];
      api.dire(oral(`Combien font ${q.n} × ${q.t} ?`));
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
    });

    const decoller = async () => {
      fini = true;
      ouvert = false;
      choix = [];
      exposer();
      api.boutons([]);
      hud.consigne('Le réservoir est plein !');
      hud.question('3… 2… 1… Décollage !');
      api.dire('Le réservoir est plein ! 3, 2, 1, décollage !');
      api.jouer('Hop_with_Arms_Raised', { boucle: false, puis: 'Idle_11' });
      fusee?.jouer('Gigote');
      for (const c of ['3', '2', '1']) {
        hud.bandeau(c, '#2864B7', 700);
        await api.attendre(0.8);
      }
      flamme.visible = true;
      api.tween(flamme.scale, { x: 1, y: 1, z: 1 }, 0.3, 'rebond');
      hud.bandeau('Décollage !', '#E8731A', 1500);
      for (let k = 0; k < 3; k++) api.apres(k * 0.25, () => api.etinceler(new THREE.Vector3(RX + (k - 1) * 0.4, 0.4, RZ + 0.5), '#D9CDB8'));
      for (const o of [...corps, flamme]) api.tween(o.position, { y: o.position.y + 16 }, 3.2, 'entreeSortie');
      api.jouer('Victory_Cheer', { boucle: false, puis: 'Idle_11' });
      await api.attendre(2.2);
      const phrase = `${juste} sur ${MANCHES} du premier coup ! Multiplier, c'est ajouter plusieurs fois le même nombre.`;
      hud.question(phrase);
      hud.consigne('');
      api.terminer(juste >= 7 ? 3 : juste >= 4 ? 2 : 1, phrase);
    };

    const nouvelle = () => {
      manche++;
      if (manche >= MANCHES) { void decoller(); return; }
      erreurs = 0;indiceDonne=false;
      const q = tirage[manche];
      choix = api.melanger([q.r, ...pieges(q)]);
      hud.consigne(`Multiplication ${manche + 1} / ${MANCHES}`);
      hud.question(`${q.n} × ${q.t} = ?`);
      api.dire(oral(`Combien font ${q.n} × ${q.t} ?`));
      api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' });
      montrerBoutons();
      api.apres(0.3, () => { ouvert = true; exposer(); });
    };

    const choisir = (v) => {
      if (!ouvert || fini) return;
      ouvert = false;
      exposer();
      const q = tirage[manche];
      if (v === q.r) {
        if (erreurs === 0) hud.score(++juste);
        balises[plein].material.color.set('#F2B33D');plein++;
        jauge();
        hud.temps(plein / MANCHES);
        api.boutons([]);
        api.tween(liquide.scale, { y: plein / MANCHES }, 0.6, 'sortie');
        api.etinceler(new THREE.Vector3(TX, BASE + (H * plein) / MANCHES, TZ + 0.35));
        hud.bandeau(erreurs === 0 ? 'Bravo !' : 'Bien joué !', '#2E8B57', 900);
        hud.question(`${q.n} × ${q.t} = ${q.r}`);
        api.dire(oral(`Bravo ! ${q.n} × ${q.t} = ${q.r}.`));
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        if (plein === MANCHES / 2) fusee?.reagir(true);
        api.apres(2.4, nouvelle);
      } else {
        erreurs++;
        choix = choix.filter((c) => c !== v);
        const e = explication(q, v);
        api.boutons([]);
        hud.bandeau('Pas tout à fait', '#C0392B', 1400);
        hud.question(e);
        api.dire(oral(`Pas tout à fait. ${e}`));
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        api.apres(3.8, () => {
          if (fini) return;
          hud.consigne('Choisis le bon résultat.');
          montrerBoutons();
          ouvert = true;
          exposer();
        });
      }
    };

    hud.consigne('La fusée des tables');
    hud.question(IDEE);
    hud.score(0);
    hud.temps(0);
    jauge();
    api.dire(oral(`La fusée des tables ! ${IDEE} Trouve les bons résultats pour remplir le réservoir.`));
    exposer();
    api.apres(5.5, nouvelle);

    let temps = 0;
    return (dt) => {
      temps += dt;
      // le carburant scintille un peu, la flamme vacille pendant le vol
      liquide.material.emissiveIntensity = 0.2 + 0.08 * Math.sin(temps * 4);
      if (flamme.visible) { const s = 1 + 0.15 * Math.sin(temps * 30); f1.scale.set(1, s, 1); }
    };
  },
};
