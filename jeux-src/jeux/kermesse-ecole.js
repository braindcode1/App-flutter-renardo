// jeux/kermesse-ecole.js
// Jeu — La kermesse de l'école (argent, leçon 386 « Organiser une kermesse »).
// L'enfant tient le stand de gâteaux de sa classe. Il choisit les achats, calcule les dépenses et fixe un prix juste.
// Il sert quatre animaux (prix à payer, monnaie à rendre), puis calcule les recettes et le bénéfice.
// Toutes les réponses sont calculées par le code. Les sommes sont montrées avec des pièces et des billets
// dessinés en code (formes simples) sur le tableau du stand. Pas de chrono, pas de vies.
// Une erreur est toujours expliquée.
const ANIMAUX = {
  souris: 'la souris', poule: 'la poule', poussin: 'le poussin', mouton: 'le mouton',
  cochon: 'le cochon', canard: 'le canard', tortue: 'la tortue', vache: 'la vache',
};
const MANCHES = 9;
const IDEE = "Ta classe vend des gâteaux à la kermesse. Les dépenses, c'est l'argent qui sort. Les recettes, c'est l'argent qui entre.";
const nb = (t) => t.replace(/ ([:!?;»€])/g, '\u00a0$1');
const aDire = (t) => t.replace(/ − /g, ' moins ').replace(/ \+ /g, ' plus ').replace(/ × /g, ' fois ');
const Maj = (t) => t[0].toUpperCase() + t.slice(1);

export default {
  id: 'kermesse-ecole',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 4.2, 12], [0, 2.4, 0]], couche: [[0, 3.6, 10.5], [0, 2.2, 0]] });

    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
    const bloc = (l, h, p, c, x, y, z) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(l, h, p), mat(c));
      m.position.set(x, y, z);
      m.castShadow = true;
      m.receiveShadow = true;
      scene.add(m);
      return m;
    };

    /** Panneau de texte dessiné dans un canvas (l × h mètres). */
    function plaque(lignes, l, h, { fond = null, couleur = '#23324A' } = {}) {
      const ppm = Math.min(300, 1024 / l);
      const c = document.createElement('canvas');
      c.width = Math.round(l * ppm);
      c.height = Math.round(h * ppm);
      const g = c.getContext('2d');
      if (fond) { g.fillStyle = fond; g.fillRect(0, 0, c.width, c.height); }
      g.fillStyle = couleur;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      const hl = c.height / lignes.length;
      let taille = hl * 0.72;
      const police = (t) => `800 ${t}px sans-serif`;
      g.font = police(taille);
      while (taille > 8 && Math.max(...lignes.map((t) => g.measureText(t).width)) > c.width * 0.92) {
        taille -= 2;
        g.font = police(taille);
      }
      lignes.forEach((t, i) => g.fillText(t, c.width / 2, (i + 0.5) * hl));
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(l, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
      m.userData.jetable = true;
      return m;
    }

    // ---------- décor : cour de l'école, stand avec comptoir, auvent rayé et tableau de caisse
    const cour = new THREE.Mesh(new THREE.PlaneGeometry(9, 6.5), mat('#f1d9a7'));
    cour.rotation.set(-Math.PI / 2, 0, 0);
    cour.position.set(0, 0.01, 1.2);
    cour.receiveShadow = true;
    scene.add(cour);

    bloc(3.9, 1.0, 0.9, '#FFF8EC', 0, 0.5, 0);
    bloc(3.92, 0.72, 0.02, '#E8731A', 0, 0.5, 0.46);
    bloc(4.0, 0.06, 1.0, '#8a5a33', 0, 1.03, 0);
    const allergies = plaque(['Ingrédients : farine, œufs,', 'beurre, sucre, lait'], 2.6, 0.5, { fond: '#FFF8EC' });
    allergies.position.set(0, 0.5, 0.48);
    scene.add(allergies);
    for (const x of [-1.95, 1.95]) {
      const poteau = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.4, 12), mat('#1F5B45'));
      poteau.position.set(x, 2.26, 0.4);
      scene.add(poteau);
    }
    for (let i = 0; i < 8; i++) bloc(4.2 / 8, 0.2, 1.3, i % 2 ? '#FFF8EC' : '#C0392B', -2.1 + 4.2 / 16 + (i * 4.2) / 8, 3.55, 0.1);
    const enseigne = plaque(['Gâteaux maison'], 2.4, 0.45, { fond: '#E8731A', couleur: '#FFF8EC' });
    enseigne.position.set(0, 3.92, 0.6);
    scene.add(enseigne);
    const fanions=[];
    for(let i=0;i<8;i++){const m=new THREE.Mesh(new THREE.ConeGeometry(.15,.24,3),mat(['#e8731a','#2e8b57','#2864b7','#f2b33d'][i%4]));m.rotation.z=Math.PI;m.position.set(-1.75+i*.5,3.38,.8);scene.add(m);fanions.push(m);}
    bloc(3.62, 2.02, 0.05, '#1F5B45', 0, 2.25, -0.42);
    const fondTableau = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 1.9), new THREE.MeshBasicMaterial({ color: '#FFF8EC' }));
    fondTableau.position.set(0, 2.25, -0.39);
    scene.add(fondTableau);

    // gâteaux (formes simples) et gobelets officiels sur le comptoir
    for (const x of [-1.5, -0.95]) {
      const assiette = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.02, 24), mat('#FFFFFF'));
      assiette.position.set(x, 1.07, 0.15);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.14, 24), mat('#C68A4E'));
      base.position.set(x, 1.15, 0.15);
      const creme = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.205, 0.04, 24), mat('#FFF8EC'));
      creme.position.set(x, 1.24, 0.15);
      const cerise = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), mat('#C0392B'));
      cerise.position.set(x, 1.3, 0.15);
      scene.add(assiette, base, creme, cerise);
    }
    await api.chargerObjets(['gobelet'], 0.22);
    for (const x of [1.05, 1.35, 1.65]) {
      const g = api.copie('gobelet');
      g.position.set(x, 1.06, 0.15);
      scene.add(g);
    }

    // ---------- pièces et billets (dessinés en code) sur le tableau
    const argent = new THREE.Group();
    scene.add(argent);
    const matPieces = {}, matBillets = {};
    const geoBord = new THREE.CylinderGeometry(0.15, 0.15, 0.04, 28);
    const geoFace = new THREE.CircleGeometry(0.15, 28);
    const geoBillet = new THREE.PlaneGeometry(0.6, 0.32);
    const geoDos = new THREE.BoxGeometry(0.63, 0.35, 0.02);
    const matBord = mat('#C98F1E');
    const matDos = mat('#23324A');
    function materiau(v) {
      const billet = v >= 5;
      const cache = billet ? matBillets : matPieces;
      if (cache[v]) return cache[v];
      const c = document.createElement('canvas');
      c.width = billet ? 256 : 128;
      c.height = billet ? 136 : 128;
      const g = c.getContext('2d');
      if (billet) {
        g.fillStyle = { 5: '#2E8B57', 10: '#C0392B', 20: '#2864B7' }[v];
        g.fillRect(0, 0, 256, 136);
        g.strokeStyle = '#FFF8EC';
        g.lineWidth = 6;
        g.strokeRect(10, 10, 236, 116);
        g.fillStyle = '#FFF8EC';
        g.font = '800 66px sans-serif';
      } else {
        g.fillStyle = '#F2B33D';
        g.fillRect(0, 0, 128, 128);
        g.strokeStyle = '#C98F1E';
        g.lineWidth = 8;
        g.beginPath(); g.arc(64, 64, 54, 0, Math.PI * 2); g.stroke();
        g.fillStyle = '#23324A';
        g.font = '800 44px sans-serif';
      }
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(`${v} €`, c.width / 2, c.height / 2 + 2);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      cache[v] = new THREE.MeshBasicMaterial({ map: tex });
      return cache[v];
    }
    function monnaie(v) {
      const g = new THREE.Group();
      if (v >= 5) {
        const dos = new THREE.Mesh(geoDos, matDos);
        dos.position.set(0, 0, -0.012);
        g.add(dos, new THREE.Mesh(geoBillet, materiau(v)));
        g.userData.l = 0.6;
      } else {
        const bord = new THREE.Mesh(geoBord, matBord);
        bord.rotation.set(Math.PI / 2, 0, 0);
        const face = new THREE.Mesh(geoFace, materiau(v));
        face.position.set(0, 0, 0.021);
        g.add(bord, face);
        g.userData.l = 0.3;
      }
      return g;
    }
    const decomposer = (m) => { const r = []; for (const v of [20, 10, 5, 2, 1]) while (m >= v) { r.push(v); m -= v; } return r; };
    function vider() {
      for (const c of [...argent.children]) {
        c.traverse((o) => { if (o.userData.jetable) { o.geometry.dispose(); o.material.map?.dispose(); o.material.dispose(); } });
        argent.remove(c);
      }
    }
    const pop = (o, retard) => {
      o.scale.setScalar(0.01);
      api.apres(retard, () => api.tween(o.scale, { x: 1, y: 1, z: 1 }, 0.4, 'rebond'));
    };
    /** Montre des sommes côte à côte : [{ label, montant, cache, pop }] ; renvoie le centre x de chaque somme. */
    function montrer(groupes) {
      vider();
      const larg = 3.3 / groupes.length;
      return groupes.map((gr, gi) => {
        const cx = -1.65 + larg * (gi + 0.5);
        const cont = new THREE.Group();
        argent.add(cont);
        if (gr.cache) {
          const q = plaque(['?'], 0.55, 0.55, { couleur: '#7754BC' });
          q.position.set(cx, 2.5, -0.3);
          cont.add(q);
          if (gr.pop) pop(q, 0);
        } else {
          const lignes = [];
          let ligne = [], w = 0;
          for (const it of decomposer(gr.montant).map(monnaie)) {
            const l = it.userData.l;
            if (ligne.length && w + 0.06 + l > larg - 0.06) { lignes.push([ligne, w]); ligne = []; w = 0; }
            w += (ligne.length ? 0.06 : 0) + l;
            ligne.push(it);
          }
          if (ligne.length) lignes.push([ligne, w]);
          let k = 0;
          lignes.forEach(([rang, lw], ri) => {
            let x = cx - lw / 2;
            for (const it of rang) {
              it.position.set(x + it.userData.l / 2, 2.92 - ri * 0.44, -0.3);
              x += it.userData.l + 0.06;
              cont.add(it);
              if (gr.pop) pop(it, k++ * 0.07);
            }
          });
        }
        const etiq = plaque([gr.label, gr.cache ? '? €' : `${gr.montant} €`], larg - 0.08, 0.42, { couleur: gr.cache ? '#7754BC' : '#23324A' });
        etiq.position.set(cx, 1.58, -0.33);
        cont.add(etiq);
        return cx;
      });
    }
    function ecrire(lignes) {
      vider();
      const p = plaque(lignes, 3.2, 1.6, { couleur: '#1F5B45' });
      p.position.set(0, 2.25, -0.33);
      argent.add(p);
      pop(p, 0);
    }

    // ---------- Renardeau tient le stand, les animaux font la queue
    renard.groupe.position.set(-2.3, 0, 1.3);
    renard.groupe.scale.setScalar(0.85);
    renard.groupe.rotation.set(0, 0.4, 0);
    api.jouer('Wave_One_Hand');
    api.boutons([]);

    const noms = api.melanger(Object.keys(ANIMAUX)).slice(0, 4);
    const PLACES = [-1.0, 0.1, 1.2, 2.25];
    const amis = await Promise.all(noms.map((n, i) => api.animal(n, { taille: 0.65, position: [PLACES[i], 0, 2.5], tourne: 0, toucher: true })));
    const anneau = new THREE.Mesh(new THREE.RingGeometry(0.34, 0.44, 32), new THREE.MeshBasicMaterial({ color: '#F2B33D' }));
    anneau.rotation.set(-Math.PI / 2, 0, 0);
    anneau.position.set(0, 0.03, 2.5);
    anneau.visible = false;
    scene.add(anneau);

    // ---------- budget : tout est calculé ici
    const X = api.melanger([12, 14, 15, 18])[0];
    const Y = api.melanger([4, 5, 6])[0];
    const D = X + Y;
    const N = api.melanger([20, 30, 40])[0];
    const P = Math.floor(D / N) + 1; // plus petit prix entier qui rapporte plus que les dépenses
    const R = N * P;
    const BEN = R - D;

    const nombres = (bon, pieges, suffixe = ' €') => {
      const s = new Set([bon]);
      for (const c of [...pieges, bon + 1, bon - 1, bon + 2, bon + 10, bon + 3, bon + 4]) {
        if (s.size >= 4) break;
        if (Number.isInteger(c) && c > 0) s.add(c);
      }
      const v = [...s].sort((a, b) => a - b);
      return { choix: v.map((x) => ({ t: `${x}${suffixe}`, d: `${x}${suffixe}` })), bon: v.indexOf(bon) };
    };

    const plan = [];
    // 1. les achats
    const achats = api.melanger([
      { t: 'De la farine', d: 'de la farine', ok: true },
      { t: 'Un ballon', d: 'un ballon' },
      { t: 'Des feutres', d: 'des feutres' },
      { t: 'Un vélo', d: 'un vélo' },
    ]);
    plan.push({
      titre: 'Les achats', q: 'Pour faire les gâteaux, que faut-il acheter ?',
      choix: achats, bon: achats.findIndex((a) => a.ok),
      tableau: ['Que faut-il acheter', 'pour les gâteaux ?'], revele: ['Farine, œufs,', 'beurre, sucre'],
      bien: 'Oui ! Farine, œufs, beurre et sucre. On affiche les ingrédients pour protéger les personnes allergiques.',
      mal: (i) => `${Maj(achats[i].d)}, ça ne sert pas à faire un gâteau. Il faut de la farine. On affiche aussi les ingrédients, pour les personnes allergiques.`,
    });
    // 2. les dépenses
    const dep = nombres(D, [X, Y, D + 10]);
    plan.push({
      titre: 'Les dépenses', q: `Ingrédients : ${X} €. Gobelets : ${Y} €. Combien d'argent sort ?`,
      ...dep,
      groupes: [{ label: 'ingrédients', montant: X }, { label: 'gobelets', montant: Y }, { label: 'dépenses', montant: D, cache: true }],
      bien: `Oui : ${X} + ${Y} = ${D} €. Ce sont les dépenses, l'argent qui sort.`,
      mal: () => `Les dépenses, c'est tout ce qu'on paie : ${X} + ${Y} = ${D} €.`,
    });
    // 3. le prix juste
    const prix = [1, 2, 3, 4];
    plan.push({
      titre: 'Le prix juste', q: `Tu as ${N} parts. Quel est le plus petit prix qui rapporte plus que les ${D} € de dépenses ?`,
      choix: prix.map((v) => ({ t: `${v} € la part`, d: `${v} € la part` })), bon: prix.indexOf(P),
      groupes: [{ label: 'dépenses', montant: D }, { label: "prix d'une part", montant: P, cache: true }],
      bien: `Oui ! À ${P} €, ${N} parts rapportent ${R} €, plus que ${D} €. C'est un prix juste.${P > 1 ? ` À ${P - 1} €, ce ne serait pas assez.` : ''}`,
      mal: (i) => {
        const c = prix[i];
        if (c > P) return `${c} €, c'est plus cher que nécessaire. À ${P} €, ${N} parts rapportent déjà ${R} €, plus que les ${D} € de dépenses.`;
        const debut = N * c === D
          ? `À ${c} €, ${N} parts rapportent ${N * c} € : juste les dépenses, il ne resterait rien.`
          : `À ${c} €, ${N} parts rapportent ${N * c} € : moins que les ${D} € de dépenses.`;
        return `${debut} Le prix juste, c'est ${P} € : ${R} €.`;
      },
    });
    // 4 à 7. servir les animaux
    noms.forEach((n, i) => {
      const qui = ANIMAUX[n];
      const k = i === 0 ? 2 + api.hasard(2) : 1 + api.hasard(3);
      const parts = `${k} part${k > 1 ? 's' : ''}`;
      const cout = k * P;
      if (i === 0) {
        const somme = Array(k).fill(P).join(' + ');
        const r = nombres(cout, [cout + P, k + P, cout - 1]);
        plan.push({
          titre: 'Au stand', client: 0, q: `${Maj(qui)} prend ${parts} à ${P} €. Combien ça coûte ?`, ...r,
          groupes: [...Array(k).fill({ label: '1 part', montant: P }), { label: 'à payer', montant: cout, cache: true }],
          bien: `Oui : ${somme} = ${cout} €.`,
          mal: () => `${parts} à ${P} € : ${somme} = ${cout} €.`,
        });
        return;
      }
      const billet = cout < 5 && api.hasard(2) ? 5 : 10;
      const rendu = billet - cout;
      const r = nombres(rendu, [cout, billet, rendu + 1, rendu - 1]);
      plan.push({
        titre: 'Rendre la monnaie', client: i,
        q: `${Maj(qui)} prend ${parts} : ${cout} €. Il paie avec un billet de ${billet} €. Combien rends-tu ?`, ...r,
        groupes: [{ label: 'billet', montant: billet }, { label: 'prix', montant: cout }, { label: 'à rendre', montant: rendu, cache: true }],
        bien: `Oui : ${billet} − ${cout} = ${rendu} €. Tu rends ${rendu} €.`,
        mal: () => `${Maj(qui)} doit ${cout} € et donne ${billet} € : ${billet} − ${cout} = ${rendu} €. On rend ${rendu} €.`,
      });
    });
    // 8. les recettes
    const calculR = P === 1 ? `${N} parts à 1 €, ça fait ${R} €.` : `${N} parts à ${P} € : ${N} × ${P} = ${R} €.`;
    plan.push({
      titre: 'Les recettes', q: `Tu as vendu les ${N} parts à ${P} €. Combien d'argent est entré ?`,
      ...nombres(R, [N + P, R + 10, R - 10]),
      groupes: [{ label: '1 part', montant: P }, { label: `${N} parts`, montant: R, cache: true }],
      bien: `Oui ! ${calculR} Ce sont les recettes, l'argent qui entre.`,
      mal: () => `${calculR} Ce sont les recettes.`,
    });
    // 9. le bénéfice
    plan.push({
      titre: 'Le bénéfice', q: `Recettes : ${R} €. Dépenses : ${D} €. Combien reste-t-il pour la sortie ?`,
      ...nombres(BEN, [R + D, BEN + 10, BEN - 1]),
      groupes: [{ label: 'recettes', montant: R }, { label: 'dépenses', montant: D }, { label: 'bénéfice', montant: BEN, cache: true }],
      bien: `Oui ! ${R} − ${D} = ${BEN} €. C'est le bénéfice de la classe.`,
      mal: () => `Le bénéfice, ce sont les recettes moins les dépenses : ${R} − ${D} = ${BEN} €.`,
    });

    // ---------- déroulé
    let manche = -1, juste = 0, ouvert = false, fini = false, cx = [],reprise=false,reprises=0;
    const exposer = () => {
      const m = plan[manche];
      window.__kermesse = { ouvert, fini, manche, bon: ouvert && m ? m.bon : -1, n: m ? m.choix.length : 0,reprise,reprises,fanions:fanions.length };
    };
    const COULEURS = ['texte', 'vert texte', 'bleu texte', 'violet texte'];

    const finir = () => {
      fini = true;
      ouvert = false;
      api.boutons([]);
      anneau.visible = false;
      montrer([{ label: 'pour la sortie', montant: BEN, pop: true }]);
      hud.consigne('');
      hud.question(nb(`Bénéfice : ${R} − ${D} = ${BEN} € pour la sortie !`));
      api.dire(aDire(`Bravo, ta classe garde ${BEN} € pour la sortie. Le bénéfice, ce sont les recettes moins les dépenses.`));
      api.jouer(juste >= 5 ? 'Victory_Cheer' : 'Motivational_Cheer');
      amis.forEach((a) => a?.jouer('Danse'));
      exposer();
      api.terminer(juste >= 7 ? 3 : juste >= 5 ? 2 : 1, `${juste} sur ${MANCHES} ! Recettes moins dépenses : ${BEN} € pour la sortie.`);
    };

    const nouvelle = () => {
      manche++;reprise=false;
      if (manche >= MANCHES) return finir();
      const m = plan[manche];
      if (m.groupes) cx = montrer(m.groupes.map((g) => ({ ...g, pop: true })));
      else { ecrire(m.tableau); cx = [0]; }
      if (m.client !== undefined) {
        anneau.visible = true;
        anneau.position.set(PLACES[m.client], 0.03, 2.5);
        amis[m.client]?.jouer('Coucou');
      } else anneau.visible = false;
      hud.consigne(`Manche ${manche + 1} / ${MANCHES} — ${m.titre}`);
      hud.question(nb(m.q));
      api.dire(aDire(m.q));
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.boutons(m.choix.map((c, i) => ({ html: `<span style="font-size:clamp(15px,4.7vw,23px);line-height:1.04;display:block;overflow-wrap:anywhere">${c.t}</span>`, classe: COULEURS[i], action: () => choisir(i) })));
      api.apres(0.5, () => { ouvert = true; exposer(); });
    };

    const choisir = (i) => {
      if (!ouvert || fini) return;
      ouvert = false;
      exposer();
      const m = plan[manche];
      hud.temps((manche + 1) / MANCHES);
      if (m.groupes) cx = montrer(m.groupes.map((g) => ({ ...g, cache: false, pop: !!g.cache })));
      else ecrire(m.revele);
      const ici = new THREE.Vector3(cx[cx.length - 1], 2.5, 0);
      const client = m.client !== undefined ? amis[m.client] : null;
      if (i === m.bon) {
        if(!reprise)hud.score(++juste);else reprises++;
        api.etinceler(ici);
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        hud.question(nb(m.bien));
        api.dire(aDire(m.bien));
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        client?.reagir(true);
        api.apres(4.5, nouvelle);
      } else {
        hud.bandeau(`C'était ${m.choix[m.bon].d}`, '#C0392B', 2200);
        const texte = m.mal(i);
        hud.question(nb(texte));
        api.dire(aDire(`Pas tout à fait. ${texte}`));
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        if(!reprise){reprise=true;api.apres(5,()=>{hud.question(nb('Réessaie : '+m.q));api.dire(aDire('Réessaie : '+m.q));ouvert=true;exposer();});}else api.apres(7,nouvelle);
      }
    };

    api.touchable(renard.groupe, () => {
      if (ouvert && plan[manche]) { api.dire(aDire(plan[manche].q)); api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' }); }
    });

    hud.consigne("La kermesse de l'école");
    hud.question(nb(IDEE));
    hud.temps(0);
    hud.score(0);
    ecrire(['Stand de gâteaux', 'pour la sortie']);
    api.dire(`${IDEE} La cuisson au four se fait toujours avec un adulte.`);
    exposer();
    api.apres(7, nouvelle);

    let t = 0;
    return (dt) => {
      t += dt;
      if (anneau.visible) anneau.scale.setScalar(1 + Math.sin(t * 4) * 0.08);
    };
  },
};
