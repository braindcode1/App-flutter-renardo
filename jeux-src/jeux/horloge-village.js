// jeux/horloge-village.js
// Jeu — L'horloge du village (maths, après la leçon « Lire l'heure »).
// Une grande horloge à aiguilles est dessinée en code sur la tour du village. Renardeau dit une heure ;
// l'enfant règle l'horloge avec de gros boutons :
// - « − 1 h » et « + 1 h » (boutons foncés) font tourner la petite aiguille ;
// - « + 30 min » puis « + 15 min » (bouton bleu) font tourner la grande aiguille. La petite aiguille avance un peu
//   en même temps, comme sur une vraie horloge.
// Déroulé : 3 heures pile, puis des demi-heures (dont la durée du goûter de la leçon), puis des quarts.
// Le code calcule tout : l'heure demandée, la vérification et l'explication d'une erreur.
// Pas de chrono, pas de vies. Au 2e essai raté, Renardeau règle l'horloge avec l'enfant.
const MANCHES = 8;
const IDEE = "Sur une horloge, la petite aiguille montre l'heure et la grande aiguille montre les minutes.";
const Y = 3.5; // hauteur du centre de l'horloge

const mod = (v, n = 720) => ((v % n) + n) % n;
const nomH = (h) => mod(h, 12) || 12;
const heures = (h) => (nomH(h) === 1 ? '1 heure' : `${nomH(h)} heures`);
// nombre du cadran sous la grande aiguille selon les minutes
const POS_MIN = { 0: 12, 15: 3, 30: 6, 45: 9 };
/** Où se trouve (ou doit aller) la petite aiguille pour une heure donnée en minutes. */
const petite = (c, futur) => {
  const v = mod(c), h = Math.floor(v / 60), m = v % 60, verbe = futur ? 'va' : 'est';
  if (m === 0) return `${verbe} sur le ${nomH(h)}`;
  if (m === 45) return `${verbe} juste avant le ${nomH(h + 1)}`;
  return `${verbe} entre le ${nomH(h)} et le ${nomH(h + 1)}`;
};

export default {
  id: 'horloge-village',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 3.3, 10.5], [0, 3.3, 0]], couche: [[0, 3.5, 11], [0, 3.3, 0]] });
    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });

    // ---------- le village : tour de l'horloge, maisons, chemin (formes simples)
    const tour = new THREE.Mesh(new THREE.BoxGeometry(4.4, 6, 2.4), mat('#E9DCC3'));
    tour.position.set(0, 3, 0);
    tour.castShadow = tour.receiveShadow = true;
    const toit = new THREE.Mesh(new THREE.ConeGeometry(3.4, 2.4, 4), mat('#C0392B'));
    toit.position.set(0, 7.2, 0);
    toit.rotation.y = Math.PI / 4;
    toit.castShadow = true;
    const porte = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.3, 0.1), mat('#8a5a33'));
    porte.position.set(0, 0.65, 1.22);
    const chemin = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 12), mat('#f1d9a7'));
    chemin.rotation.x = -Math.PI / 2;
    chemin.position.set(0, 0.01, 7.2);
    chemin.receiveShadow = true;
    scene.add(tour, toit, porte, chemin);
    for (const [x, z, c, t] of [[-3.8, -3.6, '#F2B33D', '#1F5B45'], [3.8, -3.6, '#FFF8EC', '#C0392B'], [-4.8, -7.5, '#E8731A', '#23324A'], [4.8, -7.5, '#2E8B57', '#C0392B']]) {
      const corps = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2, 2.2), mat(c));
      corps.position.set(x, 1, z);
      corps.castShadow = corps.receiveShadow = true;
      const t2 = new THREE.Mesh(new THREE.ConeGeometry(1.9, 1.4, 4), mat(t));
      t2.position.set(x, 2.7, z);
      t2.rotation.y = Math.PI / 4;
      const fen = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 0.05), mat('#2864B7'));
      fen.position.set(x, 1.2, z + 1.11);
      scene.add(corps, t2, fen);
    }

    // ---------- l'horloge : cadran (canvas), contour, deux aiguilles
    const c = document.createElement('canvas');
    c.width = c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#FFF8EC';
    g.beginPath(); g.arc(256, 256, 256, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#23324A';
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2, long = i % 5 === 0, r1 = long ? 212 : 228, r2 = 246;
      g.lineWidth = long ? 9 : 3;
      g.beginPath();
      g.moveTo(256 + Math.sin(a) * r1, 256 - Math.cos(a) * r1);
      g.lineTo(256 + Math.sin(a) * r2, 256 - Math.cos(a) * r2);
      g.stroke();
    }
    g.fillStyle = '#23324A';
    g.font = 'bold 68px sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    for (let i = 1; i <= 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      g.fillText(String(i), 256 + Math.sin(a) * 170, 256 - Math.cos(a) * 170 + 4);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const dos = new THREE.Mesh(new THREE.CylinderGeometry(1.88, 1.88, 0.14, 48), mat('#1F5B45'));
    dos.rotation.x = Math.PI / 2;
    dos.position.set(0, Y, 1.22);
    const cadran = new THREE.Mesh(new THREE.CircleGeometry(1.7, 64), new THREE.MeshBasicMaterial({ map: tex }));
    cadran.position.set(0, Y, 1.3);
    const bord = new THREE.Mesh(new THREE.TorusGeometry(1.76, 0.08, 12, 64), mat('#E8731A'));
    bord.position.set(0, Y, 1.3);
    scene.add(dos, cadran, bord);

    const aiguille = (long, large, couleur, z) => {
      const s = new THREE.Shape();
      s.moveTo(-large / 2, -0.2);
      s.lineTo(large / 2, -0.2);
      s.lineTo(large / 2, long - large * 1.3);
      s.lineTo(0, long);
      s.lineTo(-large / 2, long - large * 1.3);
      s.closePath();
      const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color: couleur, side: THREE.DoubleSide }));
      const pivot = new THREE.Group();
      pivot.position.set(0, Y, z);
      pivot.add(m);
      scene.add(pivot);
      return pivot;
    };
    const petiteA = aiguille(0.95, 0.22, '#23324A', 1.33);
    const grandeA = aiguille(1.45, 0.13, '#2864B7', 1.36);
    const axe = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.06, 24), mat('#F2B33D'));
    axe.rotation.x = Math.PI / 2;
    axe.position.set(0, Y, 1.4);
    scene.add(axe);

    // ---------- Renardeau et une poule du village (compagnon)
    renard.groupe.position.set(1.55, 0, 2.2);
    renard.groupe.rotation.y = -0.35;
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    const ami = await api.animal('poule', { taille: 0.65, position: [-1.6, 0, 2.4], tourne: 0.4, toucher: true });

    // ---------- les manches, calculées par le code
    const hs = api.melanger([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]).slice(0, 6);
    const debutSauf = (cible) => {
      let s;
      do { s = api.hasard(12) * 60; } while (s === Math.floor(mod(cible) / 60) * 60);
      return s;
    };
    const simple = (cible, pas, dit, num) => ({
      cible: mod(cible), pas, dit, debut: debutSauf(cible),
      phrase: `Il est ${dit}. Règle l'horloge !`,
      ecrit: `Règle l'horloge : ${dit} (${num}).`,
      consigne: pas ? 'Petite aiguille : boutons foncés. Grande : bleu.' : 'Petite aiguille : boutons foncés.',
    });
    const plan = [
      simple(hs[0] * 60, 0, heures(hs[0]), `${nomH(hs[0])} h`),
      simple(hs[1] * 60, 0, heures(hs[1]), `${nomH(hs[1])} h`),
      simple(hs[2] * 60, 0, heures(hs[2]), `${nomH(hs[2])} h`),
      simple(hs[3] * 60 + 30, 30, `${heures(hs[3])} et demie`, `${nomH(hs[3])} h 30`),
      {
        debut: 240, cible: 270, pas: 30, dit: '4 heures et demie',
        phrase: "Le goûter commence à 4 heures et dure 30 minutes. Règle l'heure où il finit !",
        ecrit: "Le goûter commence à 4 h et dure 30 minutes. Règle l'heure de la fin !",
        consigne: "L'horloge montre le début du goûter.",
        apres: '4 heures plus 30 minutes : le goûter finit à 4 h 30.',
      },
      simple(hs[4] * 60 + 15, 15, `${heures(hs[4])} et quart`, `${nomH(hs[4])} h 15`),
      simple(hs[5] * 60 - 15, 15, `${heures(hs[5])} moins le quart`, `${nomH(hs[5] - 1)} h 45`),
      {
        debut: 390, cible: 420, pas: 15, dit: '7 heures',
        phrase: "Le bain commence à 6 heures et demie et dure 30 minutes. Règle l'heure où il finit !",
        ecrit: "Le bain commence à 6 h 30 et dure 30 minutes. Règle l'heure de la fin !",
        consigne: "L'horloge montre le début du bain.",
        apres: '30 minutes plus 30 minutes, ça fait 60 minutes, donc 1 heure : il est 7 heures.',
      },
    ];

    let manche = -1, juste = 0, essai = 0, ouvert = false, fini = false, q = null, noms = [];
    let t = 0, tAff = 0; // heure montrée, en minutes (sans limite : les aiguilles tournent toujours dans le bon sens)

    const exposer = () => {
      window.__horloge = { ouvert, fini, manche, essai, t: mod(t), cible: q ? q.cible : -1, pas: q ? q.pas : 0, boutons: [...noms] };
    };

    const bouger = (d) => {
      if (!ouvert) return;
      t += d;
      exposer();
    };

    const finir = () => {
      ouvert = false;
      fini = true;
      noms = [];
      exposer();
      api.boutons([]);
      hud.question(null);
      hud.consigne('');
      api.jouer(juste >= 4 ? 'Victory_Cheer' : 'Motivational_Cheer');
      ami?.jouer('Danse');
      api.dire(`Bravo ! Tu as réglé l'horloge du village. ${IDEE}`);
      api.terminer(juste >= 7 ? 3 : juste >= 4 ? 2 : 1, `${juste} sur ${MANCHES} du premier coup ! La petite aiguille montre l'heure, la grande les minutes.`);
    };

    const nouvelle = () => {
      manche++;
      if (manche >= MANCHES) return finir();
      q = plan[manche];
      essai = 0;
      t = q.debut;
      tAff = t;
      api.etinceler(new THREE.Vector3(0, Y + 1.9, 1.6));
      noms = ['moins', 'plus', ...(q.pas ? ['min'] : []), 'ok'];
      const def = {
        moins: { html: '− 1 h', classe: 'encre texte', action: () => bouger(-60) },
        plus: { html: '+ 1 h', classe: 'encre texte', action: () => bouger(60) },
        min: { html: `+ ${q.pas} min`, classe: 'bleu texte', action: () => bouger(q.pas) },
        ok: { html: 'Vérifier', classe: 'vert texte', action: () => verifier() },
      };
      api.boutons(noms.map((n) => def[n]));
      hud.consigne(`Manche ${manche + 1} / ${MANCHES} — ${q.consigne}`);
      hud.question(q.ecrit);
      api.dire(q.phrase);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.apres(0.6, () => { ouvert = true; exposer(); });
    };

    const suivante = () => {
      hud.temps((manche + 1) / MANCHES);
      api.apres(q.apres ? 6.5 : 5, nouvelle);
    };

    function verifier() {
      if (!ouvert) return;
      ouvert = false;
      exposer();
      const cur = mod(t), mc = q.cible % 60;
      if (cur === q.cible) {
        if (essai === 0) hud.score(++juste);
        hud.bandeau(essai === 0 ? 'Bravo !' : 'Bien joué !', '#2E8B57', 1100);
        api.etinceler(new THREE.Vector3(0, Y, 1.6));
        const texte = `La petite aiguille ${petite(q.cible, false)}, la grande est sur le ${POS_MIN[mc]}. ${q.apres || `Il est ${q.dit}.`}`;
        hud.question(texte);
        api.dire(`Bravo ! ${texte}`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        ami?.reagir(true);
        suivante();
        return;
      }
      // erreur : on dit quelle aiguille est à corriger, et où elle doit aller
      essai++;
      const parts = [];
      if (cur % 60 !== mc) parts.push(`La grande aiguille montre les minutes : pour ${q.dit}, elle va sur le ${POS_MIN[mc]}.`);
      if (Math.floor(cur / 60) !== Math.floor(q.cible / 60)) parts.push(`La petite aiguille montre l'heure : elle ${petite(q.cible, true)}.`);
      api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
      ami?.reagir(false);
      if (essai >= 2) {
        const texte = `${parts.join(' ')} Regarde, je règle l'horloge avec toi.`;
        hud.bandeau('Regarde !', '#2864B7', 1400);
        hud.question(texte);
        api.dire(texte);
        let d = mod(q.cible - cur);
        if (d > 360) d -= 720;
        api.apres(1.2, () => { t += d; exposer(); });
        suivante();
        return;
      }
      const texte = `Pas encore ! ${parts.join(' ')}`;
      hud.bandeau('Pas encore !', '#C0392B', 1400);
      hud.question(texte);
      api.dire(`${texte} Essaie encore.`);
      api.apres(4.5, () => {
        if (fini) return;
        hud.question(q.ecrit);
        ouvert = true;
        exposer();
      });
    }

    // toucher Renardeau : il redit l'heure demandée
    api.touchable(renard.groupe, () => {
      if (ouvert && q) { api.dire(q.phrase); api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' }); }
    });

    api.boutons([]);
    hud.score(0);
    hud.temps(0);
    hud.consigne("L'horloge du village");
    hud.question(IDEE);
    api.dire(`L'horloge du village ! ${IDEE} Je dis une heure, et tu règles les aiguilles.`);
    // pendant la présentation, les aiguilles tournent jusqu'à 3 heures
    t = 180;
    exposer();
    api.apres(6.5, nouvelle);

    return (dt) => {
      tAff += (t - tAff) * Math.min(1, dt * 6);
      if (Math.abs(t - tAff) < 0.01) tAff = t;
      petiteA.rotation.z = -(tAff / 720) * Math.PI * 2;
      grandeA.rotation.z = -(tAff / 60) * Math.PI * 2;
    };
  },
};
