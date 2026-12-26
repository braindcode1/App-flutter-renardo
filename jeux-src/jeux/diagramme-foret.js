// jeux/diagramme-foret.js
// Jeu — Le diagramme de la forêt (maths, leçon 151 « Les tableaux et les diagrammes »).
// Les animaux de la forêt votent pour leur goûter ; la poule a compté les votes dans un tableau.
// Manche « construire » : l'enfant lit le tableau et touche la bonne hauteur de chaque barre, puis « Vérifier ».
// Manche « lire » : les nombres du tableau sont cachés, l'enfant lit le diagramme (le plus, le moins, combien de plus).
// 4 votes × 2 manches = 8 manches. Pas de chrono, pas de vies ; une erreur est toujours expliquée puis corrigée.
// Tout est dessiné en formes simples three.js (panneau, barres, graduations) ; les goûters sont des objets officiels.
const GOUTERS = {
  pomme: { nom: 'Pomme', le: 'la pomme', de: 'de la pomme', couleur: '#C0392B', bouton: 'rouge' },
  crepe: { nom: 'Crêpe', le: 'la crêpe', de: 'de la crêpe', couleur: '#F2B33D', bouton: '' },
  bonbon: { nom: 'Bonbon', le: 'le bonbon', de: 'du bonbon', couleur: '#7754BC', bouton: 'violet' },
  champignon: { nom: 'Champignon', le: 'le champignon', de: 'du champignon', couleur: '#2864B7', bouton: 'bleu' },
};
const GROUPES = ['des souris', 'des canards', 'des cochons', 'des moutons', 'des poules', 'des tortues', 'des vaches', 'des poussins'];
const TOURS = 4;
const TOTAL = TOURS * 2;
const BASE = 0.8; // hauteur de la ligne du zéro
const U = 0.45; // hauteur d'un vote
const MAX = 6;
const XB = [-1.75, -0.5, 0.75]; // abscisses des trois barres
const ENCRE = '#23324A';
const IDEE = 'Un diagramme en barres montre des nombres : plus la barre est haute, plus le nombre est grand. Lis toujours le titre et les graduations !';

const maj = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const votes = (n) => `${n} vote${n > 1 ? 's' : ''}`;

export default {
  id: 'diagramme-foret',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 4.0, 11], [0, 4.0, 0]], couche: [[0, 3.2, 10], [0, 3.0, 0]] });
    await api.chargerObjets(Object.keys(GOUTERS), 0.42);

    // ---------- textes dans des canvas
    const ecrire = (g, t, x, y, largeur, px, couleur = ENCRE) => {
      let p = px;
      g.font = `800 ${p}px sans-serif`;
      while (g.measureText(t).width > largeur && p > 14) { p -= 2; g.font = `800 ${p}px sans-serif`; }
      g.fillStyle = couleur;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(t, x, y);
    };
    const panneau = (l, h, ppm = 220) => {
      const c = document.createElement('canvas');
      c.width = Math.round(l * ppm);
      c.height = Math.round(h * ppm);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(l, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
      m.userData.ecrire = (t, couleur = ENCRE) => {
        const g = c.getContext('2d');
        g.clearRect(0, 0, c.width, c.height);
        ecrire(g, t, c.width / 2, c.height / 2 + 2, c.width * 0.94, c.height * 0.8, couleur);
        tex.needsUpdate = true;
      };
      return m;
    };

    // ---------- le tableau des votes (titre + 2 lignes × 4 colonnes)
    const tab = document.createElement('canvas');
    tab.width = 1160;
    tab.height = 340;
    const ctx = tab.getContext('2d');
    const texTab = new THREE.CanvasTexture(tab);
    texTab.colorSpace = THREE.SRGBColorSpace;
    const tableau = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 1.7), new THREE.MeshBasicMaterial({ map: texTab }));
    tableau.position.set(0, 4.6, 0.1);
    scene.add(tableau);
    const dessinerTableau = (r, cacher) => {
      ctx.fillStyle = '#FFF8EC';
      ctx.fillRect(0, 0, 1160, 340);
      ctx.strokeStyle = ENCRE;
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, 1152, 332);
      if (!r) {
        ecrire(ctx, 'Le diagramme de la forêt', 580, 170, 1060, 90, '#1F5B45');
        texTab.needsUpdate = true;
        return;
      }
      ecrire(ctx, maj(r.titre), 580, 52, 1100, 58, '#1F5B45');
      ctx.fillStyle = '#F7E6C8';
      ctx.fillRect(8, 100, 1144, 120);
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(4, 100); ctx.lineTo(1156, 100);
      ctx.moveTo(4, 220); ctx.lineTo(1156, 220);
      for (let c = 1; c < 4; c++) { ctx.moveTo(c * 290, 100); ctx.lineTo(c * 290, 336); }
      ctx.stroke();
      ecrire(ctx, 'Goûter', 145, 160, 250, 56);
      ecrire(ctx, 'Votes', 145, 280, 250, 56);
      r.g.forEach((g, i) => {
        const x = 290 * (i + 1) + 145;
        ecrire(ctx, GOUTERS[g].nom, x, 156, 250, 56);
        ctx.fillStyle = GOUTERS[g].couleur;
        ctx.fillRect(x - 70, 196, 140, 10);
        ecrire(ctx, cacher ? '?' : String(r.v[i]), x, 280, 250, 72, cacher ? '#7754BC' : ENCRE);
      });
      texTab.needsUpdate = true;
    };

    // ---------- le diagramme : panneau, axe gradué, colonnes, barres, noms et goûters
    const fond = new THREE.Mesh(new THREE.BoxGeometry(4.35, 3.65, 0.1), new THREE.MeshLambertMaterial({ color: '#FFFDF6' }));
    fond.position.set(-0.825, 1.825, -0.3);
    fond.receiveShadow = true;
    scene.add(fond);
    // Tableau d'observation encadré par deux montants de bois.
    const montant=[];
    for(const x of [-3.03,1.38]){const a=new THREE.Mesh(new THREE.BoxGeometry(.14,3.8,.18),new THREE.MeshLambertMaterial({color:'#a5875d'}));a.position.set(x,1.9,-.31);scene.add(a);montant.push(a);}
    const axe = new THREE.Mesh(new THREE.PlaneGeometry(0.05, MAX * U + 0.2), new THREE.MeshBasicMaterial({ color: ENCRE }));
    axe.position.set(-2.4, BASE + (MAX * U + 0.2) / 2, -0.235);
    scene.add(axe);
    for (let k = 0; k <= MAX; k++) {
      const ligne = new THREE.Mesh(
        new THREE.PlaneGeometry(3.65, k === 0 ? 0.05 : 0.025),
        new THREE.MeshBasicMaterial({ color: ENCRE, transparent: true, opacity: k === 0 ? 1 : 0.4 }),
      );
      ligne.position.set(-0.575, BASE + k * U, -0.235);
      scene.add(ligne);
      const n = panneau(0.4, 0.4);
      n.userData.ecrire(String(k));
      n.position.set(-2.68, BASE + k * U, -0.23);
      scene.add(n);
    }
    const geoBarre = new THREE.BoxGeometry(0.8, 1, 0.3);
    geoBarre.translate(0, 0.5, 0);
    const barres = [], noms = [], objetsTour = [];
    XB.forEach((x) => {
      const colonne = new THREE.Mesh(new THREE.PlaneGeometry(0.8, MAX * U), new THREE.MeshBasicMaterial({ color: '#DDEBFA' }));
      colonne.position.set(x, BASE + (MAX * U) / 2, -0.245);
      scene.add(colonne);
      const b = new THREE.Mesh(geoBarre, new THREE.MeshLambertMaterial({ color: '#E8731A' }));
      b.position.set(x, BASE, -0.05);
      b.scale.set(1, 0.001, 1);
      b.castShadow = true;
      scene.add(b);
      barres.push(b);
      const nom = panneau(1.2, 0.28);
      nom.position.set(x, 0.6, -0.22);
      scene.add(nom);
      noms.push(nom);
    });

    // ---------- Renardeau et la poule qui a compté les votes
    renard.groupe.position.set(1.95, 0, 0.45);
    renard.groupe.scale.setScalar(0.85);
    renard.groupe.rotation.set(0, -0.35, 0);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    const ami = await api.animal('poule', { taille: 0.6, position: [2.75, 0, -0.2], tourne: -0.4, toucher: false });

    // ---------- les votes, calculés au hasard (trois nombres différents : un seul plus grand, un seul plus petit)
    const groupes = api.melanger(GROUPES).slice(0, TOURS);
    const types = api.melanger(['plus', 'moins', 'ecart', 'ecart']);
    const tours = groupes.map((gr, t) => ({
      titre: `goûter préféré ${gr}`,
      g: api.melanger(Object.keys(GOUTERS)).slice(0, 3),
      v: api.melanger([1, 2, 3, 4, 5, 6]).slice(0, 3),
      type: types[t],
    }));

    let m = -1, tour = -1, juste = 0, ouvert = false, phase = 'intro', bon = -1, nbChoix = 0,reprise=false,reprises=0;
    const hauteurs = [0, 0, 0];

    const ecran = (v) => {
      camera.updateMatrixWorld();
      const p = v.clone().project(camera);
      return [Math.round(((p.x + 1) / 2) * innerWidth), Math.round(((1 - p.y) / 2) * innerHeight)];
    };
    const exposer = () => {
      window.__diagramme = {
        ouvert, phase, manche: m, bon, choix: nbChoix,reprise,reprises,montants:montant.length,
        valeurs: tour >= 0 && tour < TOURS ? [...tours[tour].v] : [],
        niveaux: XB.map((x) => Array.from({ length: MAX + 1 }, (_, k) => ecran(new THREE.Vector3(x, BASE + k * U, 0.1)))),
      };
    };

    // ---------- toucher une hauteur : on lit le point touché sur le plan du diagramme
    const rayon = new THREE.Raycaster();
    const PLAN = new THREE.Plane(new THREE.Vector3(0, 0, 1), -0.1);
    const monter = (b, k) => {
      hauteurs[b] = k;
      api.tween(barres[b].scale, { y: Math.max(0.001, k * U) }, 0.3, 'sortie');
    };
    let appui = null;
    addEventListener('pointerdown', (e) => { appui = [e.clientX, e.clientY]; });
    addEventListener('pointerup', (e) => {
      const a = appui;
      appui = null;
      if (!a || !ouvert || phase !== 'construire' || api.etat.enPause || api.etat.fini) return;
      if (e.target && e.target.closest && e.target.closest('button')) return;
      if (Math.hypot(e.clientX - a[0], e.clientY - a[1]) > 30) return;
      rayon.setFromCamera(new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1), camera);
      const p = rayon.ray.intersectPlane(PLAN, new THREE.Vector3());
      if (!p) return;
      const b = XB.findIndex((x) => Math.abs(p.x - x) < 0.62);
      const k = Math.round((p.y - BASE) / U);
      if (b < 0 || k < 0 || k > MAX) return;
      monter(b, k);
    });

    // ---------- fin
    const finir = () => {
      phase = 'fin';
      ouvert = false;
      exposer();
      hud.question(null);
      hud.consigne('');
      api.boutons([]);
      api.jouer(juste >= TOTAL / 2 ? 'Victory_Cheer' : 'Motivational_Cheer');
      const s = juste > 1 ? 's' : '';
      api.terminer(juste >= 7 ? 3 : juste >= 4 ? 2 : 1, `${juste} réussite${s} sur ${TOTAL}. Plus la barre est haute, plus le nombre est grand !`);
    };
    const suite = () => (tour + 1 < TOURS ? construire() : finir());

    // ---------- manche 1 : construire le diagramme
    const construire = () => {
      tour++;
      m++;
      const r = tours[tour];
      phase = 'construire';reprise=false;
      bon = -1;
      nbChoix = 0;
      hauteurs.fill(0);
      r.g.forEach((g, b) => {
        barres[b].material.color.set(GOUTERS[g].couleur);
        barres[b].scale.set(1, 0.001, 1);
        noms[b].userData.ecrire(GOUTERS[g].nom);
        if (objetsTour[b]) scene.remove(objetsTour[b]);
        const o = api.copie(g);
        o.position.set(XB[b], 0, 0.4);
        o.scale.setScalar(0.01);
        scene.add(o);
        api.tween(o.scale, { x: 1, y: 1, z: 1 }, 0.5, 'rebond');
        objetsTour[b] = o;
      });
      dessinerTableau(r, false);
      hud.consigne(`Manche ${m + 1} / ${TOTAL} · monte les barres`);
      hud.question('Touche la bonne hauteur pour chaque barre.');
      api.dire(`${maj(r.titre)}. Lis le tableau des votes, puis touche la bonne hauteur pour chaque barre. Appuie ensuite sur Vérifier.`);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.boutons([{ html: '✔ Vérifier', classe: 'vert texte', action: verifier, touche: 'Enter' }]);
      exposer();
      api.apres(0.6, () => { ouvert = true; exposer(); });
    };

    const verifier = () => {
      if (!ouvert || phase !== 'construire') return;
      ouvert = false;
      api.boutons([]);
      exposer();
      const r = tours[tour];
      const faux = [0, 1, 2].filter((b) => hauteurs[b] !== r.v[b]);
      hud.temps((m + 1) / TOTAL);
      if (!faux.length) {
        if(!reprise)hud.score(++juste);else reprises++;
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        hud.question('Chaque barre montre le bon nombre de votes.');
        api.dire("Bravo ! Chaque barre monte jusqu'au bon nombre de votes.");
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        ami?.reagir(true);
        XB.forEach((x, b) => api.etinceler(new THREE.Vector3(x, BASE + r.v[b] * U, 0.3)));
        api.apres(3, lire);
      } else {
        const b = faux[0];
        const g = GOUTERS[r.g[b]];
        const txt = `La barre ${g.de} doit monter jusqu'à ${r.v[b]}, comme dans le tableau.${faux.length > 1 ? ' Vérifie aussi les autres barres.' : ''}`;
        hud.bandeau('Pas tout à fait', '#C0392B', 1400);
        hud.question(txt);
        api.dire(txt);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        ami?.reagir(false);
        if(!reprise){reprise=true;faux.forEach(f=>api.etinceler(new THREE.Vector3(XB[f],BASE+r.v[f]*U,.3),'#F2B33D'));api.apres(4,()=>{hud.question('Réessaie : touche la bonne hauteur.');api.boutons([{html:'✔ Vérifier',classe:'vert texte',action:verifier,touche:'Enter'}]);ouvert=true;exposer();});return;}
        faux.forEach((f) => {
          hauteurs[f] = r.v[f];
          api.tween(barres[f].scale, { y: r.v[f] * U }, 0.6, 'rebond');
          api.etinceler(new THREE.Vector3(XB[f], BASE + r.v[f] * U, 0.3), '#C0392B');
        });
        api.apres(5, lire);
      }
    };

    // ---------- manche 2 : lire le diagramme (les nombres du tableau sont cachés)
    let explication = '', choix = [], cibleBarre = 0;
    const lire = () => {
      m++;
      const r = tours[tour];
      phase = 'lire';
      dessinerTableau(r, true);
      const le = (i) => GOUTERS[r.g[i]].le;
      let q;
      if (r.type === 'ecart') {
        let [a, c] = api.melanger([0, 1, 2]).slice(0, 2);
        if (r.v[a] < r.v[c]) [a, c] = [c, a];
        const d = r.v[a] - r.v[c];
        const autres = api.melanger([...new Set([d - 1, d + 1, d + 2, d + 3, r.v[a]])].filter((n) => n >= 0 && n !== d)).slice(0, 3);
        const nombres = [d, ...autres].sort((x, y) => x - y);
        choix = nombres.map((n) => ({ html: String(n), classe: 'bleu' }));
        bon = nombres.indexOf(d);
        cibleBarre = a;
        q = `Combien de votes de plus pour ${le(a)} que pour ${le(c)} ?`;
        explication = `${maj(le(a))} a ${votes(r.v[a])} et ${le(c)} en a ${r.v[c]} : ${r.v[a]} moins ${r.v[c]}, ça fait ${d} de plus.`;
      } else {
        const plus = r.type === 'plus';
        const val = plus ? Math.max(...r.v) : Math.min(...r.v);
        bon = r.v.indexOf(val);
        cibleBarre = bon;
        choix = r.g.map((g) => ({ html: GOUTERS[g].nom, classe: `${GOUTERS[g].bouton} texte` }));
        q = `Quel goûter a eu le ${plus ? 'plus' : 'moins'} de votes ?`;
        explication = `La barre ${GOUTERS[r.g[bon]].de} est la plus ${plus ? 'haute' : 'basse'} : ${votes(val)}.`;
      }
      nbChoix = choix.length;
      hud.consigne(`Manche ${m + 1} / ${TOTAL} · lis le diagramme`);
      hud.question(q);
      api.dire(`Regarde le diagramme et ses graduations. ${q}`);
      api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' });
      api.boutons(choix.map((c, i) => ({ ...c, action: () => repondre(i), touche: String(i + 1) })));
      exposer();
      api.apres(0.5, () => { ouvert = true; exposer(); });
    };

    const repondre = (i) => {
      if (!ouvert || phase !== 'lire') return;
      ouvert = false;
      api.boutons([]);
      exposer();
      const r = tours[tour];
      hud.temps((m + 1) / TOTAL);
      dessinerTableau(r, false);
      const haut = new THREE.Vector3(XB[cibleBarre], BASE + r.v[cibleBarre] * U, 0.3);
      if (i === bon) {
        hud.score(++juste);
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        hud.question(explication);
        api.dire(`Bravo ! ${explication}`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        ami?.reagir(true);
        api.etinceler(haut);
        api.apres(3.2, suite);
      } else {
        let txt = explication;
        if (r.type !== 'ecart') txt = `Tu as choisi ${GOUTERS[r.g[i]].le} : sa barre monte à ${r.v[i]}. ${explication}`;
        hud.bandeau(`La réponse : ${choix[bon].html}`, '#C0392B', 1800);
        hud.question(txt);
        api.dire(`Pas tout à fait. ${txt}`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        ami?.reagir(false);
        api.etinceler(haut, '#C0392B');
        api.apres(5.5, suite);
      }
    };

    // ---------- présentation
    hud.consigne('Le diagramme de la forêt');
    hud.question(IDEE);
    hud.temps(0);
    hud.score(0);
    api.boutons([]);
    dessinerTableau(null);
    api.dire(`Les animaux de la forêt votent pour leur goûter, et la poule a compté les votes. ${IDEE}`);
    exposer();
    api.apres(6, construire);

    return (dt) => {
      // les goûters tournent doucement sous leur barre
      for (const o of objetsTour) if (o) o.rotation.y += dt * 0.7;
    };
  },
};
