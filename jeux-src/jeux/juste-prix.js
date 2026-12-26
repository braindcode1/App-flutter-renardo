// jeux/juste-prix.js
// Jeu — Le meilleur prix (argent, après la leçon « Comparer des prix »).
// Deux stands (bleu en haut, vert en bas) vendent le même produit. L'enfant touche le stand le moins cher.
// Manches 1 à 3 : même quantité. On compare les euros, puis les centimes si les euros sont pareils.
// Manches 4 à 8 : quantités différentes. Un dessin d'aide ajoute des sachets au plus petit lot pour avoir
// la même quantité des deux côtés. Tous les prix sont inventés et calculés par le code, sans marque.
// Le moins cher se calcule par produit en croix (entiers en centimes), et les égalités sont impossibles.
// Pas de chrono, pas de vies : une erreur est toujours expliquée.
export const PRODUITS = [
  { nom: 'pomme', un: 'pomme', des: 'pommes', lot: 'sachet' },
  { nom: 'bille', un: 'bille', des: 'billes', lot: 'sachet' },
  { nom: 'bonbon', un: 'bonbon', des: 'bonbons', lot: 'sachet' },
  { nom: 'crayon', un: 'crayon', des: 'crayons', lot: 'paquet' },
  { nom: 'crepe', un: 'crêpe', des: 'crêpes', lot: 'paquet' },
];
const STANDS = [{ nom: 'bleu', couleur: '#2864B7' }, { nom: 'vert', couleur: '#2E8B57' }];
const MANCHES = 8;
const IDEE = "Un prix se dit en euros et en centimes : 1 euro, c'est 100 centimes. Pour trouver le moins cher, compare les prix pour la même quantité.";
const NB = '\u00a0';

const deux = (c) => String(c).padStart(2, '0');
/** Prix écrit : « 2 € 50 c », « 3 € », « 50 c ». */
export const prix = (p) => {
  const e = Math.floor(p / 100), c = p % 100;
  if (e === 0) return `${c}${NB}c`;
  return c === 0 ? `${e}${NB}€` : `${e}${NB}€${NB}${deux(c)}${NB}c`;
};
const euros = (n) => `${n} euro${n > 1 ? 's' : ''}`;
/** Prix dit : « 2 euros 50 ». */
const prixDit = (p) => {
  const e = Math.floor(p / 100), c = p % 100;
  if (e === 0) return `${c} centimes`;
  return `${euros(e)}${c ? ` ${c}` : ''}`;
};
const majuscule = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const offre = (P, q, p) => (q === 1 ? `1 ${P.un} : ${prix(p)}` : `${majuscule(P.lot)} de ${q} ${P.des} : ${prix(p)}`);
const offreDit = (P, q, p) => (q === 1 ? `1 ${P.un} coûte ${prixDit(p)}` : `le ${P.lot} de ${q} ${P.des} coûte ${prixDit(p)}`);

export const COMBOS = [[1, 2], [1, 3], [2, 2], [2, 3], [3, 2]];
export function fabriquerOffre(type,P,h,combo){
      const ranger=(M,bas,haut)=>{const i=h(2);M.p[i]=bas;M.p[1-i]=haut;return M;};
      if (type === 'euros') {
        const q = 2 + h(3);
        const e = 1 + h(3);
        const bas = e * 100 + 55 + 5 * h(9);        // x € 55 c à x € 95 c
        const haut = (e + 1) * 100 + 10 + 5 * h(7); // (x+1) € 10 c à 40 c
        return ranger({ type, prod: P, q: [q, q], p: [0, 0] }, bas, haut);
      }
      if (type === 'centimes') {
        const q = 2 + h(3);
        const e = 1 + h(4);
        const ca = 10 + 5 * h(15);                  // 10 à 80 c
        const cb = ca + 5 * (1 + h(3));             // 5 à 15 c de plus
        return ranger({ type, prod: P, q: [q, q], p: [0, 0] }, e * 100 + ca, e * 100 + cb);
      }
      const [q1,k]=combo||COMBOS[h(COMBOS.length)];
      const p1 = 50 * (1 + h(q1 === 1 ? 2 : 4));
      const total = k * p1;
      let p2 = total + (h(2) ? 50 : -50) * (1 + h(2));
      if (p2 <= p1) p2 = total + 50;
      const i = h(2);
      const M = { type, prod: P, q: [0, 0], p: [0, 0], k, petit: i };
      M.q[i] = q1; M.p[i] = p1;
      M.q[1 - i] = q1 * k; M.p[1 - i] = p2;
      return M;
    }

export const meilleur=(M)=>Math.sign(M.p[0]*M.q[1]-M.p[1]*M.q[0]);
export default {
  id: 'juste-prix',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    const h = api.hasard;
    api.foret(false);
    api.cadrer({ debout: [[0, 3.4, 9.5], [0, 3.35, 0]], couche: [[0, 3.3, 10.5], [0, 3.0, 0]] });
    await api.chargerObjets(PRODUITS.map((p) => p.nom), 0.4);

    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
    const bois = mat('#B9835A');

    // ---------- étiquettes de prix (canvas dessiné en code)
    function etiquette(l, hh) {
      const c = document.createElement('canvas');
      c.width = 1024;
      c.height = Math.round((1024 * hh) / l);
      const ctx = c.getContext('2d');
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(l, hh), new THREE.MeshBasicMaterial({ map: tex }));
      m.userData.ecrire = (lignes) => {
        const H = c.height;
        ctx.clearRect(0, 0, 1024, H);
        ctx.fillStyle = '#FFF8EC';
        ctx.fillRect(0, 0, 1024, H);
        ctx.strokeStyle = '#23324A';
        ctx.lineWidth = 8;
        ctx.strokeRect(4, 4, 1016, H - 8);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        lignes.forEach((li, j) => {
          let t = lignes.length === 1 ? 82 : j === 0 ? 70 : 58;
          ctx.font = `bold ${t}px sans-serif`;
          while (ctx.measureText(li.t).width > 970 && t > 20) { t -= 4; ctx.font = `bold ${t}px sans-serif`; }
          ctx.fillStyle = li.c || '#23324A';
          const y = lignes.length === 1 ? H / 2 : H * (j === 0 ? 0.31 : 0.72);
          ctx.fillText(li.t, 512, y);
        });
        tex.needsUpdate = true;
      };
      return m;
    }

    // Marché pédagogique : pavés, caisse en bois et bannière neutre (prix fictifs).
    for(let i=0;i<10;i++)for(let j=0;j<3;j++){const b=new THREE.Mesh(new THREE.BoxGeometry(.48,.035,.43),mat((i+j)%2?'#CBB39A':'#E3D0B9'));b.position.set(-2.2+i*.49,.025,1.2+j*.45);scene.add(b);}
    const mur=new THREE.Mesh(new THREE.BoxGeometry(7.6,5.6,.15),mat('#E8D5B3'));mur.position.set(0,2.8,-1.6);scene.add(mur);
    // ---------- le marché : deux poteaux, un auvent rayé, deux stands l'un au-dessus de l'autre
    for (const x of [-2.45, 2.45]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 5.2, 10), bois);
      p.position.set(x, 2.6, -0.36);
      p.castShadow = true;
      scene.add(p);
    }
    for (let j = 0; j < 10; j++) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.28, 0.9), mat(j % 2 ? '#FFF8EC' : '#E8731A'));
      b.position.set(-2.25 + j * 0.5, 5.3, 0);
      b.castShadow = true;
      scene.add(b);
    }

    const stands = STANDS.map((s, i) => {
      const g = new THREE.Group();
      g.position.set(0, i === 0 ? 3.25 : 1.3, 0);
      const fond = new THREE.Mesh(new THREE.BoxGeometry(4.7, 1.72, 0.08), mat(s.couleur));
      fond.position.set(0, 0.86, -0.3);
      fond.receiveShadow = true;
      const planche = new THREE.Mesh(new THREE.BoxGeometry(4.7, 0.1, 0.75), bois);
      planche.position.set(0, 0.05, 0.05);
      planche.castShadow = planche.receiveShadow = true;
      const bord = new THREE.Mesh(new THREE.BoxGeometry(4.7, 0.12, 0.04), mat(s.couleur));
      bord.position.set(0, 0.05, 0.44);
      const eti = etiquette(4.4, 0.84);
      eti.position.set(0, 1.26, -0.25);
      eti.userData.ecrire([{ t: `Stand ${s.nom}`, c: s.couleur }]);
      g.add(fond, planche, bord, eti);
      scene.add(g);
      api.touchable(g, () => choisir(i));
      return { ...s, groupe: g, eti, packs: [] };
    });

    // un lot = un plateau crème et q objets officiels dessus
    const LARGE = 0.46;
    function paquet(P, q) {
      const g = new THREE.Group();
      const larg = q * LARGE + 0.1;
      const plateau = new THREE.Mesh(new THREE.BoxGeometry(larg, 0.05, 0.56), mat('#FFF8EC'));
      plateau.position.set(0, 0.125, 0.05);
      plateau.receiveShadow = true;
      g.add(plateau);
      for (let j = 0; j < q; j++) {
        const o = api.copie(P.nom);
        o.position.set(-larg / 2 + 0.05 + LARGE / 2 + j * LARGE, 0.15, 0.05);
        g.add(o);
      }
      g.userData = { larg, plateau };
      return g;
    }
    const places = (n, larg) => {
      const tot = n * larg + (n - 1) * 0.2;
      return Array.from({ length: n }, (_, j) => -tot / 2 + larg / 2 + j * (larg + 0.2));
    };
    function vider(st) {
      for (const p of st.packs) {
        st.groupe.remove(p);
        p.userData.plateau.geometry.dispose();
        p.userData.plateau.material.dispose();
      }
      st.packs = [];
    }
    function ajouter(st, P, q, x) {
      const p = paquet(P, q);
      p.position.set(x, 0, 0);
      p.scale.setScalar(0.01);
      st.groupe.add(p);
      st.packs.push(p);
      api.tween(p.scale, { x: 1, y: 1, z: 1 }, 0.45, 'rebond');
      return p;
    }
    function remplir(st, P, q) {
      vider(st);
      ajouter(st, P, q, 0);
    }
    /** Le dessin d'aide : le petit lot est répété k fois pour avoir la même quantité. */
    function aide(st, P, q, k) {
      const xs = places(k, st.packs[0].userData.larg);
      api.tween(st.packs[0].position, { x: xs[0] }, 0.4, 'sortie');
      for (let j = 1; j < k; j++) {
        api.apres(0.3 * j, () => {
          ajouter(st, P, q, xs[j]);
          api.etinceler(new THREE.Vector3(xs[j], st.groupe.position.y + 0.5, 0.4), '#E8731A');
        });
      }
    }

    // ---------- Renardeau et le cochon tirelire
    renard.groupe.position.set(-1.3, 0, 1);
    renard.groupe.scale.setScalar(0.72);
    renard.groupe.rotation.set(0, 0.35, 0);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    const ami = await api.animal('cochon', { taille: 0.75, position: [1.35, 0, 1], tourne: -0.4 });

    // ---------- les manches, toutes calculées
    const produits = api.melanger(PRODUITS);
    const combos=api.melanger(COMBOS);
    const types = ['euros', 'centimes', h(2) ? 'euros' : 'centimes', 'quantite', 'quantite', 'quantite', 'quantite', 'quantite'];
    const tirage = types.map((t, m) => {
      const M=fabriquerOffre(t,produits[m % produits.length],h,m>=3?combos[m-3]:null);
      // moins cher à l'unité : p0 / q0 < p1 / q1  ⇔  p0 × q1 < p1 × q0 (jamais égal par construction)
      const a = M.p[0] * M.q[1], b = M.p[1] * M.q[0];
      if (a === b) { M.p[1] += 50; }
      M.bon = M.p[0] * M.q[1] < M.p[1] * M.q[0] ? 0 : 1;
      return M;
    });

    function expliquer(M) {
      const g = STANDS[M.bon].nom;
      const pb = M.p[M.bon], pa = M.p[1 - M.bon];
      if (M.type === 'euros') {
        const eb = Math.floor(pb / 100), ea = Math.floor(pa / 100);
        return {
          court: `${prix(pa)}, c'est plus cher que ${prix(pb)}${NB}: ${euros(ea)}, c'est plus que ${euros(eb)}.`,
          long: `${prixDit(pa)}, c'est plus cher que ${prixDit(pb)}, car ${euros(ea)}, c'est plus que ${euros(eb)}. Le stand ${g} est le moins cher.`,
        };
      }
      if (M.type === 'centimes') {
        const cb = pb % 100, ca = pa % 100;
        return {
          court: `Les euros sont pareils. ${cb} centimes, c'est moins que ${ca}${NB}: le stand ${g} est moins cher.`,
          long: `Les euros sont pareils, alors on compare les centimes. ${cb} centimes, c'est moins que ${ca} centimes. Le stand ${g} est le moins cher.`,
        };
      }
      const i = M.petit, j = 1 - i, P = M.prod, total = M.k * M.p[i], Q = M.q[j];
      const si = STANDS[i].nom, sj = STANDS[j].nom;
      if (M.q[i] === 1) {
        return {
          court: `${Q} ${P.des}${NB}: ${prix(total)} au stand ${si}, ${prix(M.p[j])} au stand ${sj}. Le ${g} est moins cher.`,
          long: `Au stand ${si}, ${Q} ${P.des} coûtent ${prixDit(total)}. Au stand ${sj}, ${Q} ${P.des} coûtent ${prixDit(M.p[j])}. Le stand ${g} est le moins cher.`,
        };
      }
      return {
        court: `${M.k} ${P.lot}s ${si}s = ${Q} ${P.des} pour ${prix(total)}. Stand ${sj}${NB}: ${prix(M.p[j])}. Le ${g} est moins cher.`,
        long: `Avec ${M.k} ${P.lot}s du stand ${si}, j'ai ${Q} ${P.des} pour ${prixDit(total)}. Au stand ${sj}, ${Q} ${P.des} coûtent ${prixDit(M.p[j])}. Le stand ${g} est le moins cher.`,
      };
    }

    let manche = -1, juste = 0, ouvert = false, bon = -1;

    const exposer = () => {
      const etat = {
        ouvert, bon, manche, offre:tirage[manche],
        points: stands.map((s) => {
          const v = new THREE.Vector3(0, s.groupe.position.y + 0.86, -0.3).project(camera);
          return [Math.round(((v.x + 1) / 2) * innerWidth), Math.round(((1 - v.y) / 2) * innerHeight)];
        }),
      };
      window.__justePrix = etat;
      window['__juste-prix'] = etat;
    };

    const finir = () => {
      ouvert = false;
      exposer();
      hud.question(null);
      hud.consigne('');
      api.boutons([]);
      api.jouer(juste >= 4 ? 'Victory_Cheer' : 'Motivational_Cheer');
      ami?.reagir(true);
      const s = juste > 1 ? 's' : '';
      api.terminer(juste >= 7 ? 3 : juste >= 4 ? 2 : 1, `${juste} bonne${s} réponse${s} sur ${MANCHES}. Compare pour la même quantité, puis choisis seulement ce dont tu as besoin !`);
    };

    const nouvelle = () => {
      manche++;
      if (manche >= MANCHES) return finir();
      const M = tirage[manche];
      const P = M.prod;
      bon = M.bon;
      stands.forEach((st, i) => {
        remplir(st, P, M.q[i]);
        st.eti.userData.ecrire([{ t: offre(P, M.q[i], M.p[i]) }]);
      });
      hud.consigne(`Manche ${manche + 1} / ${MANCHES} — touche le moins cher`);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      if (M.type !== 'quantite') {
        hud.question(`Même quantité${NB}: quel stand est le moins cher${NB}?`);
        api.dire(`Au stand bleu, ${offreDit(P, M.q[0], M.p[0])}. Au stand vert, ${offreDit(P, M.q[1], M.p[1])}. Quel stand est le moins cher ?`);
        api.apres(0.6, () => { ouvert = true; exposer(); });
        return;
      }
      const i = M.petit, j = 1 - i, Q = M.q[j], total = M.k * M.p[i];
      hud.question(`Pas le même nombre de ${P.des}${NB}! Regarde bien.`);
      api.dire(`Attention, pas le même nombre de ${P.des} ! Regarde bien.`);
      api.apres(2.4, () => {
        if (manche >= MANCHES) return;
        aide(stands[i], P, M.q[i], M.k);
        const ligne2 = M.q[i] === 1 ? `${Q} ${P.des} : ${prix(total)}` : `${M.k} ${P.lot}s = ${Q} ${P.des} : ${prix(total)}`;
        stands[i].eti.userData.ecrire([{ t: offre(P, M.q[i], M.p[i]) }, { t: ligne2, c: '#E8731A' }]);
        hud.question(`Pour ${Q} ${P.des}${NB}: quel stand est le moins cher${NB}?`);
        const dessin = M.q[i] === 1
          ? `Regarde le dessin : au stand ${STANDS[i].nom}, ${Q} ${P.des} coûtent ${prixDit(total)}.`
          : `Regarde le dessin : avec ${M.k} ${P.lot}s du stand ${STANDS[i].nom}, j'ai ${Q} ${P.des} pour ${prixDit(total)}.`;
        api.dire(`${dessin} Au stand ${STANDS[j].nom}, ${Q} ${P.des} coûtent ${prixDit(M.p[j])}. Quel stand est le moins cher ?`);
        api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' });
        api.apres(0.5, () => { ouvert = true; exposer(); });
      });
    };

    const choisir = (i) => {
      if (!ouvert || i < 0 || i > 1) return;
      ouvert = false;
      exposer();
      const M = tirage[manche];
      const st = stands[bon];
      hud.temps((manche + 1) / MANCHES);
      for (const p of st.packs) api.tween(p.position, { y: 0.3 }, 0.2, 'sortie').then(() => api.tween(p.position, { y: 0 }, 0.4, 'rebond'));
      const ex = expliquer(M);
      if (i === bon) {
        hud.score(++juste);
        api.etinceler(new THREE.Vector3(0, st.groupe.position.y + 0.6, 0.5));
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        hud.question(ex.court);
        api.dire(`Bravo ! ${ex.long}`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        ami?.reagir(true);
        api.apres(4.5, nouvelle);
      } else {
        hud.bandeau(`C'était le stand ${st.nom}`, '#C0392B', 2200);
        hud.question(ex.court);
        api.dire(`Pas tout à fait. ${ex.long}`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        ami?.reagir(false);
        api.apres(7, nouvelle);
      }
    };

    api.boutons([
      { html: 'Stand bleu', classe: 'bleu texte', action: () => choisir(0), touche: 'ArrowUp' },
      { html: 'Stand vert', classe: 'vert texte', action: () => choisir(1), touche: 'ArrowDown' },
    ]);

    hud.consigne('Le meilleur prix');
    hud.question(IDEE);
    hud.temps(0);
    hud.score(0);
    hud.vies(null);
    api.dire(`Le meilleur prix ! ${IDEE}`);
    exposer();
    api.apres(6, nouvelle);

    return () => {};
  },
};
