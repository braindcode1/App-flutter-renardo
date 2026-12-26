// jeux/filtre-eau.js
// Jeu — L'eau propre : construire un filtre pour rendre claire de l'eau boueuse
// (sciences, leçon 224 « Filtrer l'eau boueuse »).
// Une bouteille retournée est posée sur un support, avec un verre dessous. L'enfant empile les couches de bas en haut :
// coton, sable, cailloux. On verse ensuite l'eau du bassin : la boue reste dans le filtre et l'eau coule plus claire.
// Manches : 2 constructions, 3 « couche manquante », 1 construction, puis « peut-on la boire ? » (non : les microbes
// restent). Une erreur est toujours expliquée. Pas de chrono, pas de vies. Tout le décor est dessiné en code.
import { bancSciences, materiauGrain } from '../decor-sciences-studio.js';
import { enseigne } from '../decor-studio.js';
const COUCHES = [
  { mot: 'Coton', Nom: 'Le coton', va: 'va', est: 'est', classe: 'bleu',
    role: 'Tout en bas, le coton retient les plus petites saletés et empêche le sable de couler.' },
  { mot: 'Sable', Nom: 'Le sable', va: 'va', est: 'est', classe: '',
    role: 'Au milieu, le sable : ses petits grains arrêtent la boue fine.' },
  { mot: 'Cailloux', Nom: 'Les cailloux', va: 'vont', est: 'sont', classe: 'encre',
    role: 'En haut, les cailloux arrêtent les feuilles et les gros morceaux.' },
];
const POS = ['tout en bas', 'au milieu', 'en haut'];
const EAUX = [
  { nom: "l'eau de la flaque", couleur: '#7A5230' },
  { nom: "l'eau pleine de terre", couleur: '#6B4423' },
  { nom: "l'eau de la mare", couleur: '#5F5A2A' },
  { nom: "l'eau du ruisseau après l'orage", couleur: '#7D5A36' },
  { nom: "l'eau boueuse du jardin", couleur: '#654321' },
  { nom: "l'eau de la flaque du chemin", couleur: '#73502E' },
  { nom: "l'eau filtrée", couleur: '#6B4423' },
];
const IDEE = "Pour nettoyer l'eau boueuse, on la fait passer dans des couches : cailloux, sable, puis coton. La boue reste coincée dedans.";

export default {
  id: 'filtre-eau',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    bancSciences(api,{titre:'ATELIER DE FILTRATION',accent:'#577e68',theme:'filtre',sol:'#cbd1c5'});
    api.cadrer({ debout: [[0, 3.4, 11], [0, 2.9, 0]], couche: [[0, 3.2, 9], [0, 2.5, 0]] });

    const FX = 0.5, R = 0.68, H = 0.55, Y0 = 1.6, HAUT = Y0 + 3 * H;
    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
    const vitre = (c, o) => new THREE.MeshLambertMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide });

    // ---------- étiquettes écrites (canvas dessiné en code)
    const rr = (g, x, y, w, h, r) => {
      g.beginPath();
      g.moveTo(x + r, y);
      g.arcTo(x + w, y, x + w, y + h, r);
      g.arcTo(x + w, y + h, x, y + h, r);
      g.arcTo(x, y + h, x, y, r);
      g.arcTo(x, y, x + w, y, r);
      g.closePath();
    };
    const etiquette = (texte, fond = '#FFF8EC', encre = '#23324A') => {
      const c = document.createElement('canvas');
      const police = 'bold 54px "Nunito", "Arial Rounded MT Bold", sans-serif';
      let g = c.getContext('2d');
      g.font = police;
      const w = Math.max(120, Math.ceil(g.measureText(texte).width) + 56);
      c.width = w;
      c.height = 96;
      g = c.getContext('2d');
      g.font = police;
      g.fillStyle = fond;
      rr(g, 4, 4, w - 8, 88, 30);
      g.fill();
      g.lineWidth = 5;
      g.strokeStyle = '#23324A';
      g.stroke();
      g.fillStyle = encre;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(texte, w / 2, 50);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
      s.scale.set((w / 96) * 0.33, 0.33, 1);
      s.renderOrder = 10;
      return s;
    };

    // ---------- support en bois
    const bois = materiauGrain(THREE,'#a47950','#6a4e37','bois');
    for (const s of [-1, 1]) {
      const poteau = new THREE.Mesh(new THREE.BoxGeometry(0.14, 4.0, 0.14), bois);
      poteau.position.set(FX + s * 1.1, 2.0, 0);
      poteau.castShadow = true;
      const pied = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.6), bois);
      pied.position.set(FX + s * 1.1, 0.04, 0);
      const bras = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.08, 0.08), bois);
      bras.position.set(FX + s * 0.94, 3.9, 0);
      scene.add(poteau, pied, bras);
    }
    const anneau = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.05, 8, 48), bois);
    anneau.rotation.x = Math.PI / 2;
    anneau.position.set(FX, 3.9, 0);
    scene.add(anneau);
    enseigne(THREE,scene,'CLAIRE ≠ POTABLE',FX,.48,.75,1.95,.42,'#9b4537');

    // ---------- le filtre : bouteille retournée (transparente), couches, eau boueuse en haut
    const filtre = new THREE.Group();
    filtre.position.x = FX;
    scene.add(filtre);
    const bouteille = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 2.6, 40, 1, true), vitre('#D8F0FF', 0.26));
    bouteille.position.y = Y0 + 1.3;
    const goulot = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.14, 0.45, 40, 1, true), vitre('#D8F0FF', 0.3));
    goulot.position.y = Y0 - 0.225;
    const bec = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.16, 20, 1, true), vitre('#D8F0FF', 0.45));
    bec.position.y = Y0 - 0.53;
    const bord = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.035, 8, 48), mat('#FFFFFF'));
    bord.rotation.x = Math.PI / 2;
    bord.position.y = Y0 + 2.6;
    filtre.add(bouteille, goulot, bec, bord);

    const matEauHaut = new THREE.MeshLambertMaterial({ color: EAUX[0].couleur, transparent: true, opacity: 0.92 });
    const eauHaut = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 1, 36), matEauHaut);
    eauHaut.visible = false;
    filtre.add(eauHaut);

    // place libre qui clignote (là où va la prochaine couche)
    const fente = new THREE.Mesh(
      new THREE.CylinderGeometry(R + 0.03, R + 0.03, H, 36, 1, true),
      new THREE.MeshBasicMaterial({ color: '#E8731A', transparent: true, opacity: 0.4, side: THREE.DoubleSide, depthWrite: false }),
    );
    fente.visible = false;
    filtre.add(fente);

    // saletés retenues en haut du filtre (terre et feuilles)
    const saletes = new THREE.Group();
    saletes.position.y = HAUT;
    for (let k = 0; k < 11; k++) {
      const a = k * 2.4, r = 0.12 + (k % 4) * 0.12;
      const m = k % 3 === 0
        ? new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.02, 0.12), mat('#4E7A2E'))
        : new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), mat('#5C3B1E'));
      m.position.set(Math.cos(a) * r, 0.12, Math.sin(a) * r);
      m.rotation.y = a;
      saletes.add(m);
    }
    saletes.visible = false;
    filtre.add(saletes);

    const pierres = ['#9AA3AF', '#7E8794', '#B5BCC6', '#6B7380'].map(mat);
    const creerCouche = (i) => {
      const g = new THREE.Group();
      if (i === 0) {
        const base = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H * 0.8, 36), materiauGrain(THREE,'#f1eee8','#bab7ad'));
        base.position.y = H * 0.4;
        g.add(base);
        const blanc = mat('#FFFFFF');
        for (let k = 0; k < 10; k++) {
          const a = (k / 7) * Math.PI * 2, r = k < 7 ? 0.5 : 0.18;
          const b = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), blanc);
          b.position.set(Math.cos(a + k) * r, H * 0.8, Math.sin(a + k) * r);
          g.add(b);
        }
      } else if (i === 1) {
        const base = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H, 36), materiauGrain(THREE,'#e4c384','#9a763f'));
        base.position.y = H / 2;
        g.add(base);
        const grain = mat('#C49A52');
        for (let k = 0; k < 22; k++) {
          const a = Math.random() * Math.PI * 2;
          const dessus = k < 12;
          const r = dessus ? Math.random() * 0.6 : R - 0.01;
          const p = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 5), grain);
          p.position.set(Math.cos(a) * r, dessus ? H : 0.05 + Math.random() * (H - 0.1), Math.sin(a) * r);
          g.add(p);
        }
      } else {
        const base = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H * 0.75, 36), materiauGrain(THREE,'#7c8790','#424b53'));
        base.position.y = H * 0.375;
        g.add(base);
        for (let k = 0; k < 18; k++) {
          const bord = k < 8;
          const a = bord ? (k / 8) * Math.PI * 2 : Math.random() * Math.PI * 2;
          const r = bord ? 0.56 : Math.random() * 0.42;
          const rad = 0.1 + Math.random() * 0.07;
          const p = new THREE.Mesh(new THREE.DodecahedronGeometry(rad, 0), pierres[k % 4]);
          p.position.set(Math.cos(a) * r, bord ? 0.12 + (k % 2) * 0.22 : 0.4 + Math.random() * 0.08, Math.sin(a) * r);
          p.rotation.set(Math.random() * 3, Math.random() * 3, 0);
          p.castShadow = true;
          g.add(p);
        }
      }
      return g;
    };

    // étiquettes des couches, à gauche du filtre
    const labels = COUCHES.map((c, i) => {
      const s = etiquette(c.mot);
      s.position.set(FX - 1.85, Y0 + i * H + H / 2, 0);
      s.visible = false;
      scene.add(s);
      return s;
    });
    const labelQ = etiquette('?', '#E8731A', '#FFFFFF');
    labelQ.position.set(FX - 1.85, Y0, 0);
    labelQ.visible = false;
    scene.add(labelQ);

    // ---------- le verre sous le filtre
    const verreCote = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.5, 0.95, 36, 1, true), vitre('#E6F6FF', 0.3));
    verreCote.position.set(FX, 0.475, 0);
    const verreFond = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.05, 36), vitre('#E6F6FF', 0.4));
    verreFond.position.set(FX, 0.025, 0);
    const eauVerre = new THREE.Mesh(
      new THREE.CylinderGeometry(0.49, 0.47, 1, 36),
      new THREE.MeshLambertMaterial({ color: '#8FD3FF', transparent: true, opacity: 0.8, depthWrite: false }),
    );
    eauVerre.position.x = FX;
    eauVerre.visible = false;
    scene.add(verreCote, verreFond, eauVerre);
    const gGoutte = new THREE.SphereGeometry(0.05, 8, 6);
    const matGoutte = new THREE.MeshLambertMaterial({ color: '#8FD3FF' });

    // ---------- le bassin d'eau boueuse
    const bassin = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.46, 0.45, 32), mat('#C98B4E'));
    bassin.position.set(2.3, 0.225, -0.2);
    bassin.castShadow = true;
    const boue = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.02, 32), new THREE.MeshLambertMaterial({ color: EAUX[0].couleur }));
    boue.position.set(2.3, 0.46, -0.2);
    const labelBassin = etiquette('Eau boueuse');
    labelBassin.position.set(2.3, 1.15, -0.2);
    scene.add(bassin, boue, labelBassin);
    const gBoule = new THREE.SphereGeometry(0.11, 10, 8);
    const matBoue = new THREE.MeshLambertMaterial({ color: EAUX[0].couleur });

    // ---------- Renardeau et un canard compagnon
    renard.groupe.position.set(-2.0, 0, 1.2);
    renard.groupe.scale.setScalar(0.85);
    renard.groupe.rotation.y = 0.35;
    const ami = await api.animal('canard', { taille: 0.55, position: [2.4, 0, 1.4], tourne: -0.4, toucher: true });

    // ---------- état de la partie
    const plan = [
      { type: 'construire' }, { type: 'construire' },
      ...api.melanger([0, 1, 2]).map((m) => ({ type: 'manque', manque: m })),
      { type: 'construire' }, { type: 'boire' },
    ];
    const N = plan.length;
    let manche = -1, juste = 0, ouvert = false, etape = 0, niveau = 0, premierCoup = true, verse = false;
    let temps = 0, tGoutte = 0, ordre = [0, 1, 2], qCourante = IDEE, eau = EAUX[0];
    const couches = [null, null, null];
    const niv = { verre: 0, haut: 0 };
    const gouttes = [];

    const exposer = () => {
      const p = plan[manche];
      const type = p ? p.type : null;
      window['__filtre-eau'] = {
        ouvert, manche, etape, type, fini: api.etat.fini,
        attendu: type === 'boire' ? 1 : ordre.indexOf(niveau),
        nb: type === 'boire' ? 2 : 3,
      };
    };

    api.touchable(renard.groupe, () => { if (ouvert) { api.dire(qCourante); api.jouer('Talk_with_Hands_Open'); } });

    let controles=[];
    const verrouiller=oui=>controles.forEach(b=>b.disabled=oui);
    const boutonsCouches = () => {
      ordre = api.melanger([0, 1, 2]);
      controles=api.boutons(ordre.map((i) => ({ html: COUCHES[i].mot, classe: `texte ${COUCHES[i].classe}`, action: () => choisir(i) })));
    };

    const ouvrir = (texte, parler = true) => {
      qCourante = texte;
      hud.question(texte);
      if (parler) api.dire(texte);
      if (plan[manche].type !== 'boire') {
        fente.position.y = Y0 + niveau * H + H / 2;
        fente.visible = true;
        labelQ.position.y = Y0 + niveau * H + H / 2;
        labelQ.visible = true;
      }
      ouvert = true;verrouiller(false);
      etape++;
      exposer();
    };

    const placer = (i, tombe) => {
      const c = creerCouche(i);
      const y = Y0 + i * H;
      couches[i] = c;
      filtre.add(c);
      if (tombe) {
        c.position.y = HAUT + 1.2;
        api.tween(c.position, { y }, 0.45, 'sortie');
      } else {
        c.position.y = y;
        c.scale.setScalar(0.01);
        api.tween(c.scale, { x: 1, y: 1, z: 1 }, 0.45, 'rebond');
      }
      labels[i].visible = true;
    };

    const vider = () => {
      for (let i = 0; i < 3; i++) {
        if (couches[i]) filtre.remove(couches[i]);
        couches[i] = null;
        labels[i].visible = false;
      }
      saletes.visible = false;
      niv.verre = 0;
      niv.haut = 0;
    };

    const lancerBoue = () => {
      const b = new THREE.Mesh(gBoule, matBoue);
      b.position.set(2.3, 0.5, -0.2);
      scene.add(b);
      api.tween(b.position, { x: FX, z: 0 }, 0.6, 'lineaire');
      api.tween(b.position, { y: 4.7 }, 0.3, 'sortie')
        .then(() => api.tween(b.position, { y: HAUT + 0.5 }, 0.3, 'lineaire'))
        .then(() => scene.remove(b));
    };

    const verser = async () => {
      hud.question(`On verse ${eau.nom} dans le filtre…`);
      api.jouer('Talk_with_Right_Hand_Open');
      for (let k = 0; k < 7; k++) api.apres(k * 0.08, lancerBoue);
      await api.attendre(0.75);
      await api.tween(niv, { haut: 0.75 }, 0.45, 'sortie');
      verse = true;
      saletes.visible = true;
      saletes.scale.setScalar(0.01);
      api.tween(saletes.scale, { x: 1, y: 1, z: 1 }, 0.6, 'sortie');
      api.tween(niv, { verre: 0.72 }, 2.4, 'lineaire');
      await api.tween(niv, { haut: 0 }, 2.2, 'lineaire');
      await api.attendre(0.3);
      verse = false;
      if (premierCoup) hud.score(++juste);
      hud.bandeau('Plus claire, pas potable !', '#2864B7', 1100);
      api.etinceler(new THREE.Vector3(FX, 1.0, 0.6), '#8FD3FF');
      ami?.reagir(true);
      api.jouer('Hop_with_Arms_Raised', { boucle: false, puis: 'Idle_11' });
      const detail = manche === 0;
      const t = detail
        ? "La boue est restée dans les couches. L'eau qui coule en bas est bien plus claire !"
        : "La boue reste dans le filtre : l'eau est claire !";
      hud.question(t);
      api.dire(t);
      api.apres(detail ? 4.5 : 2.8, nouvelle);
    };

    const repondreBoire = (i) => {
      let t;
      if (i === 1) {
        hud.score(++juste);
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        api.etinceler(new THREE.Vector3(FX, 1.0, 0.6));
        api.jouer('Victory_Cheer', { boucle: false, puis: 'Idle_11' });
        ami?.reagir(true);
        t = "Bravo ! Le filtre enlève la boue, mais pas les microbes, trop petits pour être vus. On ne boit pas cette eau.";
      } else {
        hud.bandeau('Pas tout de suite !', '#C0392B', 1800);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        ami?.reagir(false);
        t = "Pas tout à fait : l'eau est plus claire, mais des microbes invisibles peuvent rester. On ne boit pas cette eau.";
      }
      hud.question(t);
      api.dire(t);
      api.apres(6, nouvelle);
    };

    const choisir = (i) => {
      if (!ouvert) return;
      const p = plan[manche];
      ouvert = false;verrouiller(true);
      fente.visible = false;
      labelQ.visible = false;
      exposer();
      if (p.type === 'boire') return repondreBoire(i);
      if (i === niveau) {
        placer(i, p.type === 'construire');
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        api.etinceler(new THREE.Vector3(FX, Y0 + i * H + H, 0.8));
        if (p.type === 'construire' && niveau < 2) {
          niveau++;
          hud.bandeau(`${COUCHES[i].mot} ${POS[i]} !`, '#2E8B57', 900);
          const detail = manche === 0;
          if (detail) { hud.question(COUCHES[i].role); api.dire(COUCHES[i].role); }
          api.apres(detail ? 3.4 : 1.2, () => ouvrir(`Quelle couche va ${POS[niveau]} ?`));
        } else {
          hud.bandeau('Filtre prêt !', '#2E8B57', 1000);
          api.apres(1.0, verser);
        }
      } else {
        premierCoup = false;
        const C = COUCHES[i], A = COUCHES[niveau];
        const t = couches[i]
          ? `${C.Nom} ${C.est} déjà dans le filtre. ${A.role}`
          : `${C.Nom} ne ${C.va} pas ${POS[niveau]}. ${A.role}`;
        hud.bandeau(`Pas ${POS[niveau]} !`, '#C0392B', 1800);
        hud.question(t);
        api.dire(t);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        api.etinceler(new THREE.Vector3(FX, Y0 + niveau * H + H / 2, 0.8), '#C0392B');
        // la mauvaise couche s'envole, la bouteille tremble
        const fantome = creerCouche(i);
        fantome.scale.setScalar(0.6);
        fantome.position.set(0, HAUT + 1.0, 0);
        filtre.add(fantome);
        api.tween(fantome.position, { x: 1.6, y: HAUT + 0.2 }, 0.7, 'sortie');
        api.tween(fantome.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.7, 'entreeSortie').then(() => filtre.remove(fantome));
        api.tween(filtre.position, { x: FX + 0.08 }, 0.08, 'sortie').then(() => api.tween(filtre.position, { x: FX }, 0.5, 'elastique'));
        api.apres(4.2, () => ouvrir(t, false));
      }
    };

    const finir = () => {
      hud.temps(1);
      hud.consigne('');
      api.boutons([]);
      const etoiles = juste >= 6 ? 3 : juste >= 4 ? 2 : 1;
      api.jouer(juste >= 4 ? 'Victory_Cheer' : 'Motivational_Cheer', { boucle: false, puis: 'Idle_11' });
      const fin = `${juste} sur ${N} du premier coup ! Cailloux, sable, coton : l'eau ressort claire, mais on ne la boit pas.`;
      hud.question(fin);
      api.dire(fin);
      api.terminer(etoiles, `${juste} sur ${N} ! Le filtre rend l'eau claire, mais pas buvable.`);
      exposer();
    };

    const nouvelle = () => {
      manche++;
      if (manche >= N) return finir();
      const p = plan[manche];
      vider();
      eau = EAUX[manche % EAUX.length];
      matBoue.color.set(eau.couleur);
      matEauHaut.color.set(eau.couleur);
      boue.material.color.set(eau.couleur);
      premierCoup = true;
      hud.temps(manche / N);
      hud.consigne(`Manche ${manche + 1} / ${N} — ${p.type === 'boire' ? 'réfléchis bien' : 'touche la bonne couche'}`);
      api.jouer('Talk_with_Hands_Open');
      if (p.type === 'construire') {
        niveau = 0;
        boutonsCouches();
        ouvrir(`Voici ${eau.nom}. Construis le filtre de bas en haut : quelle couche va tout en bas ?`);
      } else if (p.type === 'manque') {
        boutonsCouches();
        for (let i = 0; i < 3; i++) if (i !== p.manque) placer(i, false);
        niveau = p.manque;verrouiller(true);
        exposer();
        api.apres(0.6, () => ouvrir(`Voici ${eau.nom}. Il manque une couche ${POS[niveau]} du filtre. Laquelle ?`));
      } else {
        for (let i = 0; i < 3; i++) placer(i, false);
        niv.verre = 0.72;
        saletes.visible = true;
        saletes.scale.setScalar(1);
        controles=api.boutons([
          { html: 'Oui', classe: 'texte violet', action: () => choisir(0) },
          { html: 'Non', classe: 'texte bleu', action: () => choisir(1) },
        ]);
        ouvrir("L'eau qui sort du filtre est claire. Peut-on la boire tout de suite ?");
      }
    };

    // ---------- début : Renardeau présente l'idée de la leçon
    api.boutons([]);
    hud.score(0);
    hud.temps(0);
    hud.consigne('Écoute Riko…');
    hud.question(IDEE);
    api.dire(`L'eau propre ! ${IDEE}`);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Talk_with_Hands_Open' });
    exposer();
    api.apres(6.5, nouvelle);

    return (dt) => {
      temps += dt;
      fente.material.opacity = 0.32 + 0.22 * Math.sin(temps * 5);
      eauHaut.visible = niv.haut > 0.01;
      eauHaut.scale.y = Math.max(niv.haut, 0.001);
      eauHaut.position.y = HAUT + niv.haut / 2;
      eauVerre.visible = niv.verre > 0.01;
      eauVerre.scale.y = Math.max(niv.verre, 0.001);
      eauVerre.position.y = 0.06 + niv.verre / 2;
      if (verse) {
        tGoutte -= dt;
        if (tGoutte <= 0) {
          tGoutte = 0.06;
          const g = new THREE.Mesh(gGoutte, matGoutte);
          g.position.set(FX, 1.0, 0);
          scene.add(g);
          gouttes.push(g);
        }
      }
      for (let k = gouttes.length - 1; k >= 0; k--) {
        const g = gouttes[k];
        g.position.y -= dt * 4;
        if (g.position.y < 0.08 + niv.verre) { scene.remove(g); gouttes.splice(k, 1); }
      }
      boue.rotation.y += dt * 0.3;
    };
  },
};
