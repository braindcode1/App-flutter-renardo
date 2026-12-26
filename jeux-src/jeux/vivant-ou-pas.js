// jeux/vivant-ou-pas.js
// Jeu — Vivant ou pas ? (biologie, après la leçon 197 « Qu'est-ce qu'un être vivant ? »).
// Des éléments arrivent un par un sur un tapis roulant : animaux, fleur ou arbre, robot, voiture, crayon…
// L'enfant les range dans le panier vert « VIVANT » ou le panier bleu « NON VIVANT » (gros boutons ou paniers).
// Une erreur est toujours expliquée. Pas de chrono, pas de vies. 8 manches, environ une minute et demie.
// Modèles : animaux officiels, objets animés officiels, objets officiels. Tapis et paniers dessinés en code.

import { decorVivant } from '../decor-langues-studio.js';
const PLANTES = [
  { id: 'fleur', type: 'objet', taille: 1.2, vivant: true, nom: 'la fleur', fait: "La fleur est vivante : elle boit de l'eau, grandit et fait des graines." },
  { id: 'arbre', type: 'objet', taille: 1.45, vivant: true, nom: "l'arbre", fait: "L'arbre est vivant : il naît d'une graine, grandit et vieillit." },
];
const ANIMAUX = [
  { id: 'souris', type: 'animal', taille: 0.8, vivant: true, nom: 'la souris', fait: 'La souris est vivante : elle naît, mange, grandit et a des petits.' },
  { id: 'poule', type: 'animal', taille: 1.0, vivant: true, nom: 'la poule', fait: 'La poule est vivante : elle mange, respire et pond des œufs.' },
  { id: 'mouton', type: 'animal', taille: 0.95, vivant: true, nom: 'le mouton', fait: "Le mouton est vivant : il broute l'herbe, grandit et a des agneaux." },
  { id: 'vache', type: 'animal', taille: 1.05, vivant: true, nom: 'la vache', fait: 'La vache est vivante : elle mange, respire et a des veaux.' },
  { id: 'canard', type: 'animal', taille: 0.95, vivant: true, nom: 'le canard', fait: 'Le canard est vivant : il naît dans un œuf, puis il grandit.' },
  { id: 'tortue', type: 'animal', taille: 0.8, vivant: true, nom: 'la tortue', fait: 'La tortue est vivante : elle mange, grandit et pond des œufs.' },
  { id: 'cochon', type: 'animal', taille: 0.9, vivant: true, nom: 'le cochon', fait: 'Le cochon est vivant : il mange, respire et a des petits.' },
  { id: 'coccinelle', type: 'officiel', taille: 0.8, vivant: true, nom: 'la coccinelle', fait: 'La coccinelle est un petit animal : elle mange, grandit et pond des œufs.' },
  { id: 'papillon', type: 'officiel', taille: 0.9, vivant: true, nom: 'le papillon', fait: 'Le papillon est vivant : avant, c\'était une chenille qui a grandi.' },
  { id: 'poisson', type: 'officiel', taille: 1.0, vivant: true, nom: 'le poisson', fait: "Le poisson est vivant : il respire dans l'eau, mange et grandit." },
];
const OBJETS_FIXES = [
  { id: 'robot', type: 'objet', taille: 1.25, vivant: false, nom: 'le robot', fait: "Le robot bouge grâce à un moteur, mais il n'est pas vivant : il ne mange pas et ne grandit pas." },
  { id: 'voiture', type: 'officiel', taille: 1.1, vivant: false, nom: 'la voiture', fait: "La voiture roule, mais c'est un objet : elle ne grandit pas et n'a pas de petits." },
  { id: 'crayon', type: 'officiel', taille: 1.1, vivant: false, nom: 'le crayon', fait: "Le crayon est un objet fabriqué : il ne naît pas, il ne mange pas, il ne grandit pas." },
];
const OBJETS_AUTRES = [
  { id: 'train', type: 'objet', taille: 0.95, vivant: false, nom: 'le train', fait: "Le train avance grâce à un moteur, mais il ne mange pas et ne grandit pas." },
  { id: 'nuage', type: 'objet', taille: 0.9, vivant: false, nom: 'le nuage', fait: "Le nuage bouge avec le vent, mais il n'est pas vivant : il ne se nourrit pas et n'a pas de petits." },
  { id: 'bille', type: 'officiel', taille: 0.55, vivant: false, nom: 'la bille', fait: "La bille roule, mais c'est un objet : elle ne mange pas et ne grandit pas." },
  { id: 'gobelet', type: 'officiel', taille: 0.75, vivant: false, nom: 'le gobelet', fait: "Le gobelet est un objet fabriqué : il ne naît pas et ne grandit pas." },
];
const IDEE = 'Un être vivant naît, se nourrit, grandit et meurt. Les animaux et les plantes sont vivants.';
const Z_PANIER = 2.5;
const PANIERS = [
  { vivant: true, x: -0.9, couleur: '#2E8B57', fonce: '#1F5B45', texte: 'VIVANT' },
  { vivant: false, x: 0.9, couleur: '#2864B7', fonce: '#23324A', texte: 'NON VIVANT' },
];
const HAUT_TAPIS = 0.42;
const LOIN = 40; // les compagnons naissent hors de l'écran, puis sont posés sur le tapis
const Maj = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export default {
  id: 'vivant-ou-pas',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    decorVivant(api);
    api.cadrer({ debout: [[0, 3.4, 8], [0, 1.5, 0]], couche: [[0, 3.0, 7.6], [0, 1.1, 0]] });

    // ---------- étiquettes dessinées en code (canvas)
    const etiquette = (texte, fond, encre = '#FFF8EC') => {
      const c = document.createElement('canvas');
      c.width = 512; c.height = 160;
      const x = c.getContext('2d');
      x.fillStyle = fond; x.fillRect(0, 0, 512, 160);
      x.strokeStyle = '#FFF8EC'; x.lineWidth = 10; x.strokeRect(8, 8, 496, 144);
      let px = 88;
      do { x.font = `bold ${px}px sans-serif`; px -= 4; } while (x.measureText(texte).width > 450 && px > 30);
      x.fillStyle = encre; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText(texte, 256, 84);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    };

    // ---------- tapis roulant (de l'arrière vers le devant)
    const tapis = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.4, 9.9), new THREE.MeshLambertMaterial({ color: '#23324A' }));
    tapis.position.set(0, 0.2, -4.05);
    tapis.receiveShadow = true;
    scene.add(tapis);
    for (const x of [-0.8, 0.8]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 9.9), new THREE.MeshLambertMaterial({ color: '#E8731A' }));
      rail.position.set(x, 0.44, -4.05);
      scene.add(rail);
    }
    const rouleau = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 1.52, 20), new THREE.MeshLambertMaterial({ color: '#F2B33D' }));
    rouleau.rotation.z = Math.PI / 2;
    rouleau.position.set(0, 0.2, 0.9);
    scene.add(rouleau);
    const bandes = [];
    const matBande = new THREE.MeshLambertMaterial({ color: '#F2B33D' });
    for (let i = 0; i < 12; i++) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.02, 0.12), matBande);
      b.position.set(0, 0.41, 0.8 - i * 0.8);
      scene.add(b);
      bandes.push(b);
    }
    let vitesseTapis = 0;

    // ---------- deux paniers dessinés en code
    for (const p of PANIERS) {
      const g = new THREE.Group();
      g.position.set(p.x, 0, Z_PANIER);
      const corps = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.4, 0.65, 28, 1, true), new THREE.MeshLambertMaterial({ color: p.couleur, side: THREE.DoubleSide }));
      corps.position.y = 0.325;
      corps.castShadow = true;
      const fond = new THREE.Mesh(new THREE.CircleGeometry(0.4, 28), new THREE.MeshLambertMaterial({ color: p.fonce }));
      fond.rotation.x = -Math.PI / 2;
      fond.position.y = 0.03;
      const bord = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.05, 8, 32), new THREE.MeshLambertMaterial({ color: '#FFF8EC' }));
      bord.rotation.x = Math.PI / 2;
      bord.position.y = 0.65;
      g.add(corps, fond, bord);
      for (const [y, r] of [[0.2, 0.43], [0.44, 0.47]]) {
        const tresse = new THREE.Mesh(new THREE.TorusGeometry(r, 0.022, 6, 32), new THREE.MeshLambertMaterial({ color: p.fonce }));
        tresse.rotation.x = Math.PI / 2;
        tresse.position.y = y;
        g.add(tresse);
      }
      const panneau = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.28), new THREE.MeshBasicMaterial({ map: etiquette(p.texte, p.fonce), toneMapped: false }));
      panneau.position.set(0, 0.38, 0.55);
      g.add(panneau);
      scene.add(g);
      p.groupe = g;p.panneau=panneau;
      p.contenu = 0;
      api.touchable(g, () => choisir(p.vivant));
    }

    // ---------- Renardeau, à gauche du tapis
    renard.groupe.position.set(-1.55, 0, -1.0);
    renard.groupe.rotation.y = 0.45;
    api.touchable(renard.groupe, () => {
      if (ouvert && courant) { api.dire(`Voici ${courant.nom}. Vivant, ou non vivant ?`); api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' }); }
    });

    // ---------- les 8 éléments de la partie : une plante, trois animaux, robot, voiture, crayon, un autre objet
    const choix = api.melanger([
      api.melanger(PLANTES)[0],
      ...api.melanger(ANIMAUX).slice(0, 3),
      ...OBJETS_FIXES,
      api.melanger(OBJETS_AUTRES)[0],
    ]);
    const N = choix.length;

    const sansBloquer = (p, s) => Promise.race([
      Promise.resolve(p).catch(() => null),
      new Promise((ok) => setTimeout(() => ok(null), s * 1000)),
    ]);
    const caisse = (e) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), new THREE.MeshLambertMaterial({ map: etiquette(Maj(e.id), '#7754BC') }));
      m.position.y = 0.45;
      m.castShadow = true;
      return m;
    };
    const fabriquer = async (e) => {
      const g = new THREE.Group();
      g.visible = false;
      g.position.set(0, HAUT_TAPIS, -8);
      scene.add(g);
      let ami = null, modele = false;
      try {
        if (e.type === 'officiel') {
          const ok = await sansBloquer(api.chargerObjets([e.id], e.taille).then(() => true), 8);
          if (ok) { g.add(api.copie(e.id)); modele = true; }
        } else {
          const opts = { taille: e.taille, position: [LOIN, 0, 0], tourne: 0, toucher: false };
          const pending=e.type==='animal'?api.animal(e.id,opts):api.objet(e.id,opts);
          ami=await sansBloquer(pending,10);
          if(ami?.groupe){
            ami.groupe.position.set(0,0,0);g.add(ami.groupe);modele=true;
          }else if(!ami){pending.then(a=>{if(a?.groupe)scene.remove(a.groupe)}).catch(()=>{});}

        }
      } catch (err) { modele = false; }
      if (!modele) { ami = null; g.add(caisse(e)); }
      return { ...e, g, ami };
    };
    const liste = [];
    for (const e of choix) liste.push(await fabriquer(e));

    let manche = -1, juste = 0, ouvert = false, courant = null, t = 0, erreursManche=0;

    const projeter = (x, y, z) => {
      const v = new THREE.Vector3(x, y, z).project(camera);
      return [Math.round((v.x + 1) / 2 * innerWidth), Math.round((1 - v.y) / 2 * innerHeight)];
    };
    const exposer = () => {
      const d = {
        ouvert, manche, total: N, juste, erreurs:erreursManche, contenu:PANIERS.map(p=>p.contenu),
        vivant: courant ? courant.vivant : null,
        nom: courant ? courant.id : null,
        paniers: PANIERS.map((p) => projeter(p.x, 0.45, Z_PANIER + 0.3)),
      };
      window.__vivantOuPas = d;
      window['__vivant-ou-pas'] = d;
    };

    const ranger = (e, p, bravo) => {
      const n = p.contenu++;
      p.panneau.material.map.dispose();p.panneau.material.map=etiquette(p.texte+' · '+p.contenu,p.fonce);p.panneau.material.needsUpdate=true;
      const ox = [-0.15, 0.16, 0, -0.08, 0.12, 0.02, -0.14, 0.1][n % 8];
      const oz = [0.06, -0.08, 0.14, -0.16, 0.08, -0.02, -0.06, 0.12][n % 8];
      api.tween(e.g.scale, { x: 0.7, y: 0.7, z: 0.7 }, 0.45, 'sortie');
      api.tween(e.g.position, { x: p.x, y: 1.6, z: 1.8 }, 0.45, 'sortie').then(() => {
        api.tween(e.g.scale, { x: 0.36, y: 0.36, z: 0.36 }, 0.4, 'sortie');
        return api.tween(e.g.position, { x: p.x + ox, y: 0.28, z: Z_PANIER + oz }, 0.4, 'entreeSortie');
      }).then(() => {
        if (bravo) api.etinceler(new THREE.Vector3(p.x, 0.9, Z_PANIER), p.couleur === '#2E8B57' ? '#F2B33D' : '#F2B33D');
        api.tween(p.groupe.scale, { y: 0.85 }, 0.1, 'sortie').then(() => api.tween(p.groupe.scale, { y: 1 }, 0.5, 'elastique'));
      });
    };

    const finir = () => {
      courant = null;
      ouvert = false;
      exposer();
      hud.consigne('');
      hud.question(IDEE);
      api.jouer(juste >= 5 ? 'Victory_Cheer' : 'Motivational_Cheer');
      const s = juste > 1 ? 's' : '';
      api.dire(`${juste} sur ${N} ! Souviens-toi : ${IDEE}`);
      api.terminer(juste >= 7 ? 3 : juste >= 5 ? 2 : 1, `${juste} bonne${s} réponse${s} sur ${N} du premier coup. Un être vivant naît, se nourrit, grandit et meurt !`);
    };

    const nouvelle = () => {
      manche++;
      if (manche >= N) return finir();
      courant = liste[manche];erreursManche=0;
      const g = courant.g;
      g.position.set(0, HAUT_TAPIS, -8);
      g.rotation.set(0, 0, 0);
      g.scale.setScalar(1);
      g.visible = true;
      hud.consigne(`Élément ${manche + 1} / ${N} — vivant ou non vivant ?`);
      hud.question(`${Maj(courant.nom)} : vivant ou non vivant ?`);
      exposer();
      vitesseTapis = 1;
      api.jouer('Listening_Gesture', { boucle: false, puis: 'Idle_11' });
      api.tween(g.position, { z: 0.3 }, 1.6, 'entreeSortie').then(() => {
        vitesseTapis = 0;
        api.dire(`Voici ${courant.nom}. Vivant, ou non vivant ?`);
        api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' });
        ouvert = true;
        exposer();
      });
    };

    const choisir = (vivant) => {
      if (!ouvert || !courant) return;
      ouvert = false;
      exposer();
      const e = courant;
      const bon = PANIERS.find((p) => p.vivant === e.vivant);
      e.g.rotation.y = 0;
      if (vivant === e.vivant) {
        hud.temps((manche+1)/N);if(!erreursManche)hud.score(++juste);
        exposer();
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        hud.question(e.fait);
        api.dire(`Bravo ! ${e.fait}`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        e.ami?.reagir(true);
        api.apres(0.6, () => ranger(e, bon, true));
        api.apres(4.6, nouvelle);
      } else {
        erreursManche++;
        const faux = PANIERS.find((p) => p.vivant === vivant);
        api.tween(faux.groupe.rotation, { z: 0.15 }, 0.1, 'sortie').then(() => api.tween(faux.groupe.rotation, { z: 0 }, 0.6, 'elastique'));
        hud.bandeau('Essaie encore', '#C0392B', 2200);
        hud.question(e.fait);
        api.dire(`Pas tout à fait. ${e.fait}`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Talk_with_Left_Hand_Raised' });
        e.ami?.reagir(false);
        api.apres(5,()=>{hud.question(`${Maj(e.nom)} : vivant ou non vivant ?`);ouvert=true;exposer();});
      }
    };

    api.boutons([
      { html: '🌱 Vivant', classe: 'vert texte', action: () => choisir(true), touche: 'ArrowLeft' },
      { html: '⚙️ Non vivant', classe: 'bleu texte', action: () => choisir(false), touche: 'ArrowRight' },
    ]);

    hud.score(0);
    hud.temps(0);
    hud.consigne('Range chaque élément dans le bon panier.');
    hud.question(IDEE);
    api.dire(`Vivant ou pas ? ${IDEE} Range chaque élément dans le bon panier.`);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Talk_with_Hands_Open' });
    exposer();
    api.apres(7, nouvelle);

    return (dt) => {
      t += dt;
      for (const b of bandes) {
        b.position.z += vitesseTapis * dt * 5;
        if (b.position.z > 0.85) b.position.z -= 9.6;
      }
      rouleau.rotation.x += vitesseTapis * dt * 20;
      if (courant && ouvert) courant.g.rotation.y = Math.sin(t * 1.5) * 0.25;
    };
  },
};
