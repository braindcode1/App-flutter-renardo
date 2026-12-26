// jeux/regles-classe.js
// Jeu — Les règles de la classe (EMC, après la leçon 239).
// Une salle de classe dessinée en code : un mur, un parquet et deux portes. La porte verte veut dire « respectueux »,
// la porte rouge « pas respectueux ». Renardeau lit une situation de classe. L'enfant touche une porte ou un gros bouton.
// Renardeau marche jusqu'à la porte choisie. Si la réponse est juste, la porte s'ouvre. Sinon, elle reste fermée et
// Renardeau explique pourquoi. Il y a 8 situations, sans chrono et sans vies. Une erreur est toujours expliquée.
const COMPORTEMENTS = [
  { t: 'Lina lève le doigt pour demander la parole.', ok: true, pourquoi: 'Lever le doigt, c\'est laisser chacun parler à son tour.' },
  { t: 'Hugo écoute quand un camarade parle.', ok: true, pourquoi: 'Écouter les autres, c\'est les respecter.' },
  { t: 'Inès range son matériel après le travail.', ok: true, pourquoi: 'Ranger aide toute la classe à bien travailler.' },
  { t: 'Tom prend soin des livres de la classe.', ok: true, pourquoi: 'Le matériel de la classe est à tout le monde : on en prend soin.' },
  { t: 'Jade demande avant d\'emprunter une gomme.', ok: true, pourquoi: 'Demander avant de prendre, c\'est respecter les affaires des autres.' },
  { t: 'Nolan aide un camarade qui a fait tomber ses crayons.', ok: true, pourquoi: 'S\'entraider, c\'est bien vivre ensemble.' },
  { t: 'Emma parle doucement pendant le travail de groupe.', ok: true, pourquoi: 'Parler doucement laisse les autres se concentrer.' },
  { t: 'Sami coupe la parole à un camarade.', ok: false, pourquoi: 'Couper la parole empêche l\'autre de s\'exprimer. On attend son tour.' },
  { t: 'Adam se moque d\'un élève qui se trompe.', ok: false, pourquoi: 'Tout le monde a le droit de se tromper : c\'est comme ça qu\'on apprend.' },
  { t: 'Zoé court dans la classe.', ok: false, pourquoi: 'Courir en classe peut faire tomber quelqu\'un. En classe, on marche.' },
  { t: 'Léo prend la trousse d\'un camarade sans demander.', ok: false, pourquoi: 'On ne prend pas les affaires des autres sans leur demander.' },
  { t: 'Maya crie pendant que la maîtresse explique.', ok: false, pourquoi: 'Crier empêche toute la classe d\'écouter et d\'apprendre.' },
  { t: 'Noé jette ses papiers par terre.', ok: false, pourquoi: 'Les papiers vont à la poubelle : la classe reste propre pour tous.' },
  { t: 'Chloé pousse pour passer devant dans le rang.', ok: false, pourquoi: 'Pousser peut faire mal. Chacun attend sa place dans le rang.' },
];
const MANCHES = 8;
const IDEE = 'Les règles de la classe permettent à chacun d\'apprendre, d\'être écouté et d\'être respecté.';

export default {
  id: 'regles-classe',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 2.4, 8.5], [0, 2.2, 0]], couche: [[0, 3.2, 11], [0, 1.6, 0]] });

    // ---------- la salle de classe (formes simples)
    const sol = new THREE.Mesh(new THREE.PlaneGeometry(16, 14), new THREE.MeshLambertMaterial({ color: '#D7A86E' }));
    sol.rotation.x = -Math.PI / 2;
    sol.position.set(0, 0.01, 5.6);
    sol.receiveShadow = true;
    scene.add(sol);
    const matLatte = new THREE.MeshBasicMaterial({ color: '#B8864F' });
    for (let k = 0; k < 14; k++) {
      const l = new THREE.Mesh(new THREE.PlaneGeometry(16, 0.03), matLatte);
      l.rotation.x = -Math.PI / 2;
      l.position.set(0, 0.015, -1 + k * 0.9);
      scene.add(l);
    }
    const mur = new THREE.Mesh(new THREE.BoxGeometry(16, 7, 0.2), new THREE.MeshLambertMaterial({ color: '#F6E7C8' }));
    mur.position.set(0, 3.5, -1.45);
    mur.receiveShadow = true;
    scene.add(mur);
    const plinthe = new THREE.Mesh(new THREE.BoxGeometry(16, 0.2, 0.05), new THREE.MeshLambertMaterial({ color: '#C9A27A' }));
    plinthe.position.set(0, 0.1, -1.33);
    scene.add(plinthe);
    // Épis de parquet et banc de rangement de la classe, sans gêner les deux portes.
    const banquette=new THREE.Group(),boisR=new THREE.MeshLambertMaterial({color:'#b48b60'});
    const assise=new THREE.Mesh(new THREE.BoxGeometry(1.0,.10,.45),boisR);assise.position.y=.35;banquette.add(assise);
    for(const x of [-.40,.40]){const p=new THREE.Mesh(new THREE.BoxGeometry(.09,.35,.34),boisR);p.position.set(x,.175,0);banquette.add(p);}
    banquette.position.set(0,0,-1.03);scene.add(banquette);
    // frise colorée en haut du mur
    const couleursFrise = ['#E8731A', '#2E8B57', '#2864B7', '#7754BC', '#F2B33D', '#C0392B'];
    for (let k = 0; k < 16; k++) {
      const c = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.5), new THREE.MeshLambertMaterial({ color: couleursFrise[k % 6] }));
      c.position.set(-7.5 + k * 1.0, 4.3, -1.34);
      scene.add(c);
    }

    // ---------- textures dessinées en code (panneaux, symboles)
    const texture = (canvas) => {
      const t = new THREE.CanvasTexture(canvas);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    };
    const arrondi = (g, x, y, w, h, r) => {
      g.beginPath();
      g.moveTo(x + r, y);
      g.arcTo(x + w, y, x + w, y + h, r);
      g.arcTo(x + w, y + h, x, y + h, r);
      g.arcTo(x, y + h, x, y, r);
      g.arcTo(x, y, x + w, y, r);
      g.closePath();
    };
    const panneau = (txt, couleur) => {
      const c = document.createElement('canvas');
      c.width = 512; c.height = 160;
      const g = c.getContext('2d');
      g.fillStyle = '#23324A';
      arrondi(g, 4, 4, 504, 152, 34); g.fill();
      g.fillStyle = couleur;
      arrondi(g, 14, 14, 484, 132, 26); g.fill();
      g.fillStyle = '#FFFFFF';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      let px = 64;
      do { g.font = `bold ${px}px sans-serif`; px -= 2; } while (g.measureText(txt).width > 450 && px > 20);
      g.fillText(txt, 256, 84);
      return new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.66), new THREE.MeshBasicMaterial({ map: texture(c), transparent: true }));
    };
    const symbole = (oui, couleur) => {
      const c = document.createElement('canvas');
      c.width = c.height = 256;
      const g = c.getContext('2d');
      g.fillStyle = '#FFF8EC';
      g.beginPath(); g.arc(128, 128, 118, 0, Math.PI * 2); g.fill();
      g.strokeStyle = couleur;
      g.lineWidth = 30;
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.beginPath();
      if (oui) { g.moveTo(66, 134); g.lineTo(112, 180); g.lineTo(192, 82); } else { g.moveTo(76, 76); g.lineTo(180, 180); g.moveTo(180, 76); g.lineTo(76, 180); }
      g.stroke();
      return new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.85), new THREE.MeshBasicMaterial({ map: texture(c), transparent: true }));
    };

    // ---------- les deux portes
    const L = 1.4, H = 2.3, ZP = -1.3;
    const matCadre = new THREE.MeshLambertMaterial({ color: '#23324A' });
    const portes = [
      { x: -1.25, ok: true, couleur: '#2E8B57', texte: 'Respectueux' },
      { x: 1.25, ok: false, couleur: '#C0392B', texte: 'Pas respectueux' },
    ].map((p, i) => {
      const trou = new THREE.Mesh(new THREE.PlaneGeometry(L, H), new THREE.MeshBasicMaterial({ color: '#FFE9A8' }));
      trou.position.set(p.x, H / 2, -1.34);
      scene.add(trou);
      for (const s of [-1, 1]) {
        const montant = new THREE.Mesh(new THREE.BoxGeometry(0.14, H + 0.14, 0.16), matCadre);
        montant.position.set(p.x + s * (L / 2 + 0.07), (H + 0.14) / 2, ZP);
        montant.castShadow = true;
        scene.add(montant);
      }
      const linteau = new THREE.Mesh(new THREE.BoxGeometry(L + 0.28, 0.14, 0.16), matCadre);
      linteau.position.set(p.x, H + 0.07, ZP);
      scene.add(linteau);
      // battant, charnière à gauche
      const pivot = new THREE.Group();
      pivot.position.set(p.x - L / 2, 0, ZP);
      const battant = new THREE.Mesh(new THREE.BoxGeometry(L - 0.04, H - 0.02, 0.08), new THREE.MeshLambertMaterial({ color: p.couleur }));
      battant.position.set(L / 2, H / 2, 0);
      battant.castShadow = true;
      pivot.add(battant);
      const rond = symbole(p.ok, p.couleur);
      rond.position.set(L / 2, H * 0.62, 0.045);
      pivot.add(rond);
      const poignee = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), new THREE.MeshLambertMaterial({ color: '#F2B33D' }));
      poignee.position.set(L - 0.2, H * 0.45, 0.08);
      pivot.add(poignee);
      scene.add(pivot);
      const pan = panneau(p.texte, p.couleur);
      pan.position.set(p.x, H + 0.55, -1.28);
      scene.add(pan);
      api.touchable(pivot, () => choisir(i));
      return { ...p, pivot, pan };
    });

    // ---------- Renardeau
    const BASE = { x: 0, z: 2.8 };
    renard.groupe.position.set(BASE.x, 0, BASE.z);
    renard.groupe.scale.setScalar(0.9);
    renard.groupe.rotation.y = 0;
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });

    api.boutons([
      { html: '<span style="font-size:clamp(17px,5vw,25px)">✓ Respectueux</span>', classe: 'vert texte', action: () => choisir(0), touche: 'ArrowLeft' },
      { html: '<span style="font-size:clamp(17px,5vw,25px)">✗ Pas respectueux</span>', classe: 'rouge texte', action: () => choisir(1), touche: 'ArrowRight' },
    ]);

    // 4 situations respectueuses et 4 qui ne le sont pas, dans le désordre
    const tirage = api.melanger([
      ...api.melanger(COMPORTEMENTS.filter((c) => c.ok)).slice(0, MANCHES / 2),
      ...api.melanger(COMPORTEMENTS.filter((c) => !c.ok)).slice(0, MANCHES / 2),
    ]);
    let manche = -1, juste = 0, ouvert = false, temps = 0,reprises=0,reprise=false;

    const exposer = () => {
      window.__reglesClasse = {
        ouvert, manche, juste,reprise,reprises,banquette:banquette.children.length,
        bon: tirage[manche] ? (tirage[manche].ok ? 0 : 1) : -1,
        points: portes.map((p) => {
          const v = new THREE.Vector3(p.x, 1.1, ZP).project(camera);
          return [Math.round((v.x + 1) / 2 * innerWidth), Math.round((1 - v.y) / 2 * innerHeight)];
        }),
      };
    };

    const finir = () => {
      hud.question(null);
      hud.consigne('');
      api.jouer(juste >= 5 ? 'Victory_Cheer' : 'Motivational_Cheer', { boucle: false, puis: 'Idle_11' });
      const s = juste > 1 ? 's' : '';
      api.terminer(juste >= 7 ? 3 : juste >= 5 ? 2 : 1, `${juste} bonne${s} réponse${s} sur ${MANCHES}. Les règles aident chacun à apprendre et à être respecté !`);
      exposer();
    };

    const nouvelle = () => {
      manche++;
      if (manche >= MANCHES) return finir();
      reprise=false;const q = tirage[manche];
      hud.consigne(`Situation ${manche + 1} / ${MANCHES} : choisis la bonne porte`);
      hud.question(q.t);
      api.dire(`${q.t} Est-ce respectueux ?`);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.apres(0.6, () => { ouvert = true; exposer(); });
    };

    const choisir = async (i) => {
      if (!ouvert || manche < 0 || manche >= MANCHES) return;
      ouvert = false;
      exposer();
      const q = tirage[manche];
      const p = portes[i];
      const bonne = p.ok === q.ok;
      // Renardeau marche jusqu'à la porte choisie
      const dx = p.x - BASE.x, dz = -0.4 - BASE.z;
      api.jouer('Walking');
      api.tween(renard.groupe.rotation, { y: Math.atan2(dx, dz) }, 0.3);
      await api.tween(renard.groupe.position, { x: p.x, z: -0.4 }, 1.3, 'entreeSortie');
      hud.temps((manche + 1) / MANCHES);
      api.tween(renard.groupe.rotation, { y: 0 }, 0.4);
      const verdict = q.ok ? 'C\'est respectueux' : 'Ce n\'est pas respectueux';
      if (bonne) {
        if(!reprise)hud.score(++juste);else reprises++;
        api.tween(p.pivot.rotation, { y: -1.75 }, 0.6, 'sortie');
        api.etinceler(new THREE.Vector3(p.x, 2.0, -0.9));
        api.jouer('Victory_Cheer', { boucle: false, puis: 'Idle_11' });
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        hud.question(`${verdict}. ${q.pourquoi}`);
        api.dire(`Bravo ! ${verdict}. ${q.pourquoi}`);
      } else {
        // la porte reste fermée et tremble ; la bonne porte scintille
        api.tween(p.pivot.rotation, { y: -0.12 }, 0.1, 'sortie').then(() => api.tween(p.pivot.rotation, { y: 0 }, 0.5, 'elastique'));
        const autre = portes[1 - i];
        api.etinceler(new THREE.Vector3(autre.x, 2.0, -0.9));
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        hud.bandeau(q.ok ? 'C\'était respectueux' : 'Ce n\'était pas respectueux', '#C0392B', 2200);
        hud.question(`${verdict}. ${q.pourquoi}`);
        api.dire(`Pas tout à fait. ${verdict}. ${q.pourquoi}`);
      }
      await api.attendre(bonne ? 4.5 : 6);
      // la porte se referme, Renardeau revient au milieu
      api.tween(p.pivot.rotation, { y: 0 }, 0.5, 'entreeSortie');
      api.jouer('Walking');
      api.tween(renard.groupe.rotation, { y: Math.atan2(-dx, -dz) }, 0.3);
      await api.tween(renard.groupe.position, { x: BASE.x, z: BASE.z }, 1.2, 'entreeSortie');
      await api.tween(renard.groupe.rotation, { y: 0 }, 0.25);
      api.jouer('Idle_11');
      if(!bonne&&!reprise){reprise=true;hud.question('Réessaie : '+q.t);api.dire('Choisis la porte correcte.');ouvert=true;exposer();}else nouvelle();
    };

    hud.consigne('Écoute, puis choisis la bonne porte.');
    hud.question(IDEE);
    hud.temps(0);
    hud.score(0);
    api.dire(`Les règles de la classe ! ${IDEE} Porte verte : c'est respectueux. Porte rouge : ce n'est pas respectueux.`);
    exposer();
    api.apres(7, nouvelle);

    return (dt) => {
      temps += dt;
      // les panneaux respirent doucement
      portes.forEach((p, k) => p.pan.scale.setScalar(1 + 0.03 * Math.sin(temps * 2.2 + k * Math.PI)));
    };
  },
};
