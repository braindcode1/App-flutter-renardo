// jeux/palais-memoire.js
// Jeu — Le palais de la mémoire (apprendre à apprendre, après la leçon « Je retiens en me posant des questions »).
// Renardeau range des objets dans les pièces d'une maison dessinée en code. L'enfant regarde, puis appuie sur
// « J'ai retenu » : les toits se ferment, comme on ferme son cahier. Renardeau demande où est chaque objet.
// L'enfant répond de mémoire, puis on vérifie : le toit de la bonne pièce se soulève. D'abord 3 objets, puis 5.
// Pas de chrono, pas de vies. Une erreur est toujours expliquée.

const PIECES = [
  { nom: 'la cuisine', titre: 'Cuisine', fort: '#E8731A', clair: '#F7D3AE', classe: '', x: -1.2, z: -1.2 },
  { nom: 'la chambre', titre: 'Chambre', fort: '#2864B7', clair: '#BCD0F0', classe: 'bleu', x: 1.2, z: -1.2 },
  { nom: 'le salon', titre: 'Salon', fort: '#2E8B57', clair: '#B9E3C8', classe: 'vert', x: -1.2, z: 1.2 },
  { nom: 'le bureau', titre: 'Bureau', fort: '#7754BC', clair: '#D8CCF1', classe: 'violet', x: 1.2, z: 1.2 },
];
const OBJETS = [
  { n: 'pomme', nom: 'la pomme' }, { n: 'bonbon', nom: 'le bonbon' }, { n: 'etoile', nom: "l'étoile" },
  { n: 'poisson', nom: 'le poisson' }, { n: 'voiture', nom: 'la voiture' }, { n: 'coccinelle', nom: 'la coccinelle' },
  { n: 'gobelet', nom: 'le gobelet' }, { n: 'champignon', nom: 'le champignon' }, { n: 'papillon', nom: 'le papillon' },
  { n: 'lampion', nom: 'le lampion' },
];
const TOURS = [3, 5];
const TOTAL = 8;
const IDEE = 'Pour bien retenir, on se teste : on cache, on cherche dans sa mémoire, puis on vérifie.';
const PAROLES = ['Talk_with_Hands_Open', 'Talk_with_Right_Hand_Open', 'Talk_with_Left_Hand_Raised'];
const Y_SOL = 0.06, Y_TOIT = 0.96, Y_HAUT = 2.6, MUR = 0.9;
const cap = (s) => s[0].toUpperCase() + s.slice(1);

export default {
  id: 'palais-memoire',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 9, 7.5], [0, 0, -1]], couche: [[0, 9.5, 7], [0, 0, -0.5]] });

    const tirage = api.melanger(OBJETS).slice(0, TOTAL);
    await api.chargerObjets(tirage.map((o) => o.n), 0.62);

    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
    const bloc = (l, h, p, c, x, y, z, parent = scene) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(l, h, p), mat(c));
      m.position.set(x, y, z);
      m.castShadow = true;
      m.receiveShadow = true;
      parent.add(m);
      return m;
    };
    /** Plaque de texte posée à plat (dessinée dans un canvas). */
    const ecriteau = (texte, encre, l, h) => {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = Math.round((512 * h) / l);
      const g = c.getContext('2d');
      g.clearRect(0, 0, c.width, c.height);
      let px = Math.round(c.height * 0.7);
      g.font = `800 ${px}px sans-serif`;
      while (g.measureText(texte).width > c.width * 0.9 && px > 20) { px -= 4; g.font = `800 ${px}px sans-serif`; }
      g.fillStyle = encre;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(texte, c.width / 2, c.height / 2 + px * 0.05);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(l, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
      m.rotation.set(-Math.PI / 2, 0, 0);
      return m;
    };

    // ---------- la maison : quatre pièces, des murs crème, un meuble par pièce
    PIECES.forEach((p) => {
      bloc(2.38, 0.06, 2.38, p.clair, p.x, 0.03, p.z);
      const nom = ecriteau(p.titre, p.fort, 1.5, 0.34);
      nom.position.set(p.x, 0.065, p.z - 0.38);
      scene.add(nom);
    });
    const pasJardin=[];
    for(let i=0;i<5;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(.37,.03,.24),new THREE.MeshLambertMaterial({color:'#b8b2a1'}));m.position.set(0,.02,3.04+i*.28);scene.add(m);pasJardin.push(m);}
    const creme = '#FFF8EC';
    bloc(4.92, MUR, 0.12, creme, 0, MUR / 2, -2.4);
    bloc(4.92, MUR, 0.12, creme, 0, MUR / 2, 2.4);
    bloc(0.12, MUR, 4.92, creme, -2.4, MUR / 2, 0);
    bloc(0.12, MUR, 4.92, creme, 2.4, MUR / 2, 0);
    bloc(0.12, MUR, 4.8, creme, 0, MUR / 2, 0);
    bloc(4.8, MUR, 0.12, creme, 0, MUR / 2, 0);

    const meubles = [
      (g) => { bloc(1.7, 0.55, 0.45, '#FFFFFF', 0, 0.28, 0, g); bloc(1.72, 0.06, 0.5, '#23324A', 0, 0.58, 0, g); bloc(0.32, 0.02, 0.3, '#9AA3AF', -0.45, 0.62, 0, g); bloc(0.32, 0.02, 0.3, '#9AA3AF', 0.05, 0.62, 0, g); },
      (g) => { bloc(1.5, 0.26, 0.55, '#FFFFFF', 0, 0.13, 0, g); bloc(1.0, 0.06, 0.57, '#2864B7', 0.25, 0.29, 0, g); bloc(0.36, 0.12, 0.42, '#FFF8EC', -0.5, 0.32, 0, g); },
      (g) => { bloc(1.5, 0.28, 0.5, '#1F5B45', 0, 0.14, 0.04, g); bloc(1.5, 0.42, 0.14, '#1F5B45', 0, 0.21, -0.2, g); bloc(0.14, 0.38, 0.5, '#1F5B45', -0.75, 0.19, 0.04, g); bloc(0.14, 0.38, 0.5, '#1F5B45', 0.75, 0.19, 0.04, g); },
      (g) => { bloc(1.3, 0.07, 0.5, '#8A5A33', 0, 0.55, 0, g); bloc(0.07, 0.52, 0.46, '#8A5A33', -0.6, 0.26, 0, g); bloc(0.07, 0.52, 0.46, '#8A5A33', 0.6, 0.26, 0, g); bloc(0.3, 0.08, 0.22, '#F2B33D', 0.3, 0.63, 0, g); },
    ];
    PIECES.forEach((p, i) => {
      const g = new THREE.Group();
      meubles[i](g);
      g.position.set(p.x, Y_SOL, p.z - 0.85);
      scene.add(g);
    });

    // ---------- les toits : ils cachent les pièces (comme on ferme son cahier) ; on peut aussi les toucher pour répondre
    const toits = PIECES.map((p, i) => {
      const g = new THREE.Group();
      const dalle = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.1, 2.38), mat(p.fort));
      dalle.castShadow = true;
      const nom = ecriteau(p.titre, '#FFFFFF', 2.0, 0.6);
      nom.position.set(0, 0.053, 0.05);
      g.add(dalle, nom);
      g.position.set(p.x, Y_TOIT, p.z);
      scene.add(g);
      api.touchable(g, () => choisir(i));
      return g;
    });
    const ouvrirToit = (i) => {
      const t = toits[i];
      if (!t.visible) return Promise.resolve();
      return api.tween(t.position, { y: Y_HAUT }, 0.35, 'entreeSortie').then(() => { t.visible = false; });
    };
    const fermerToit = (i) => {
      const t = toits[i];
      t.position.setY(Y_HAUT);
      t.visible = true;
      return api.tween(t.position, { y: Y_TOIT }, 0.45, 'sortie');
    };

    // ---------- Renardeau devant la maison
    renard.groupe.position.set(0, 0, 3.4);
    renard.groupe.scale.setScalar(0.85);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });

    // ---------- état
    let phase = 'intro', tour = 0, manche = -1, bon = -1, ouvert = false, juste = 0,repetitions=0;
    let repondre = null, pret = null, questionCourante = '', poses = [];
    const exposer = () => { window['__palais-memoire'] = { phase, tour, manche, bon, ouvert, juste,repetitions,pasJardin:pasJardin.length }; };

    api.touchable(renard.groupe, () => {
      if (ouvert && questionCourante) { api.dire(questionCourante); api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' }); }
    });

    const choisir = (i) => {
      if (!ouvert || !repondre) return;
      const r = repondre;
      repondre = null;
      ouvert = false;
      exposer();
      r(i);
    };
    const boutonsPieces = () => api.boutons(PIECES.map((p, i) => ({
      html: `<span style="display:block;font-size:clamp(13px,4.2vw,20px);line-height:1.04;overflow-wrap:anywhere">${p.titre}</span>`, classe: `${p.classe} texte`, action: () => choisir(i), touche: String(i + 1),
    })));

    /** Renardeau range les objets : chaque pièce reçoit au plus deux objets, toutes sont utilisées dès 4 objets. */
    async function ranger(objs) {
      const n = objs.length;
      let lieux = api.melanger([0, 1, 2, 3]).slice(0, Math.min(n, 4));
      if (n > 4) lieux.push(api.hasard(4));
      lieux = api.melanger(lieux);
      const compte = [0, 0, 0, 0];
      lieux.forEach((l) => compte[l]++);
      const deja = [0, 0, 0, 0];
      poses = [];
      for (let k = 0; k < n; k++) {
        const o = objs[k], l = lieux[k], p = PIECES[l];
        const dx = compte[l] === 1 ? 0 : (deja[l]++ === 0 ? -0.5 : 0.5);
        const x = p.x + dx, z = p.z + 0.25;
        const mesh = api.copie(o.n);
        mesh.position.set(0, 1.1, 3.1);
        mesh.scale.setScalar(0.3);
        scene.add(mesh);
        api.tween(mesh.position, { x, z }, 0.8, 'entreeSortie');
        api.tween(mesh.scale, { x: 1, y: 1, z: 1 }, 0.8, 'sortie');
        api.tween(mesh.position, { y: 2.3 }, 0.4, 'sortie')
          .then(() => api.tween(mesh.position, { y: Y_SOL }, 0.4, 'sortie'))
          .then(() => api.etinceler(new THREE.Vector3(x, 0.5, z)));
        const phrase = `${cap(o.nom)} va dans ${p.nom}.`;
        hud.question(phrase);
        api.dire(phrase);
        api.jouer(PAROLES[k % 3], { boucle: false, puis: 'Idle_11' });
        poses.push({ ...o, piece: l, mesh });
        await api.attendre(2.4);
      }
    }

    /** On a répondu de mémoire : maintenant, on vérifie en soulevant le toit de la bonne pièce. */
    async function verifier(q, choix) {
      phase = 'verifie';
      exposer();
      const p = PIECES[q.piece], dit = PIECES[choix];
      const reussi = choix === q.piece;
      hud.question('Vérifions !');
      if (!reussi) {
        const r = toits[choix].rotation;
        api.tween(r, { z: 0.08 }, 0.1, 'sortie').then(() => api.tween(r, { z: 0 }, 0.5, 'elastique'));
      }
      await ouvrirToit(q.piece);
      api.tween(q.mesh.position, { y: Y_SOL + 0.5 }, 0.25, 'sortie').then(() => api.tween(q.mesh.position, { y: Y_SOL }, 0.35, 'sortie'));
      hud.temps((manche + 1) / TOTAL);
      if (reussi) {
        hud.score(++juste);
        api.etinceler(new THREE.Vector3(q.mesh.position.x, 1.0, q.mesh.position.z));
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        hud.question(`Oui ! ${cap(q.nom)} est dans ${p.nom}.`);
        api.dire(`Bravo ! ${cap(q.nom)} est bien dans ${p.nom}.`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        await api.attendre(2.6);
      } else {
        hud.bandeau(`C'était ${p.nom}`, '#C0392B', 2000);
        const t = `${cap(q.nom)} est dans ${p.nom}, pas dans ${dit.nom}.`;
        hud.question(t);
        api.dire(`Pas tout à fait. ${t} Tu as vérifié : maintenant, tu le sais !`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        await api.attendre(4.2);
      }
      await fermerToit(q.piece);
    }

    let termine = false;
    const finir = () => {
      if (termine) return;
      termine = true;
      phase = 'fin';
      ouvert = false;
      exposer();
      hud.question(null);
      hud.consigne('');
      api.boutons([]);
      api.jouer(juste >= 4 ? 'Victory_Cheer' : 'Motivational_Cheer');
      const s = juste > 1 ? 's' : '';
      api.terminer(juste >= 7 ? 3 : juste >= 4 ? 2 : 1,
        `${juste} objet${s} sur ${TOTAL} retrouvé${s} de mémoire. Se tester aide à retenir !`);
    };

    async function deroule() {
      hud.consigne('Le palais de la mémoire');
      hud.question(IDEE);
      hud.temps(0);
      hud.score(0);
      api.boutons([]);
      exposer();
      api.dire(`Le palais de la mémoire ! Relire plusieurs fois ne suffit pas. ${IDEE}`);
      await api.attendre(6);
      hud.question('Voici la cuisine, la chambre, le salon et le bureau.');
      api.dire('Voici la maison : la cuisine, la chambre, le salon et le bureau.');
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      await Promise.all(toits.map((_, i) => ouvrirToit(i)));
      await api.attendre(3);

      for (tour = 0; tour < TOURS.length; tour++) {
        const objs = tour === 0 ? tirage.slice(0, TOURS[0]) : tirage.slice(TOURS[0], TOURS[0] + TOURS[1]);
        phase = 'range';
        exposer();
        hud.consigne(tour === 0 ? 'Regarde bien : 3 objets' : 'Plus dur : 5 objets');
        await ranger(objs);

        // l'enfant regarde aussi longtemps qu'il veut, puis ferme lui-même la maison
        phase = 'regarde';
        hud.question(`Retiens où sont les ${objs.length} objets. Prends ton temps.`);
        api.dire(`Regarde bien où sont les ${objs.length} objets. Quand tu as retenu, appuie sur « J'ai retenu ».`);
        api.boutons([{html:'<span style="font-size:18px">J’ai retenu</span>',classe:'vert texte',touche:' ',action:()=>{if(pret){const r=pret;pret=null;r();}}},{html:'<span style="font-size:17px">🔁 Réviser</span>',classe:'texte violet',action:()=>{if(!pret)return;repetitions++;const texte=poses.map(o=>`${cap(o.nom)} : ${PIECES[o.piece].nom}`).join('. ')+'.';hud.question(texte);api.dire(texte);exposer();}}]);
        await new Promise((ok) => { pret = ok; exposer(); });

        phase = 'ferme';
        exposer();
        api.boutons([]);
        hud.question('Je ferme la maison, comme on ferme son cahier.');
        api.dire('Je ferme la maison, comme on ferme son cahier. Maintenant, cherche dans ta mémoire !');
        api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' });
        await Promise.all(toits.map((_, i) => fermerToit(i)));
        await api.attendre(2.4);

        boutonsPieces();
        for (const q of api.melanger(poses)) {
          manche++;
          bon = q.piece;
          phase = 'question';
          hud.consigne(`Question ${manche + 1} / ${TOTAL} — réponds de mémoire`);
          questionCourante = `Où est ${q.nom} ?`;
          hud.question(questionCourante);
          api.dire(`${questionCourante} Cherche dans ta tête, puis réponds.`);
          api.jouer('Talk_with_Left_Hand_Raised', { boucle: false, puis: 'Idle_11' });
          await api.attendre(0.5);
          const choix = await new Promise((ok) => { repondre = ok; ouvert = true; exposer(); });
          await verifier(q, choix);
        }

        // fin du tour : on rouvre toute la maison pour tout vérifier
        phase = 'bilan';
        questionCourante = '';
        exposer();
        api.boutons([]);
        await Promise.all(toits.map((_, i) => ouvrirToit(i)));
        if (tour === 0) {
          const t = 'Chaque fois que tu cherches dans ta mémoire, le chemin vers le souvenir devient plus solide.';
          hud.question(t);
          api.dire(`${t} Maintenant, cinq objets !`);
          api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
          await api.attendre(5);
          for (const q of poses) api.tween(q.mesh.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.4, 'sortie').then(() => scene.remove(q.mesh));
          await api.attendre(0.6);
        } else {
          hud.question('Voilà toute la maison !');
          await api.attendre(1.5);
        }
      }
      finir();
    }
    deroule().catch(() => finir());

    return (dt) => {
      // les objets tournent doucement pour bien les montrer
      for (const q of poses) q.mesh.rotation.y += dt * 0.5;
    };
  },
};
