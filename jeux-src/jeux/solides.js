// Jeu — Les solides : reconnaître le cube, le pavé droit, la boule, le cylindre, le cône et la pyramide
// (programme de mathématiques du CP et du CE1 : « reconnaître et nommer quelques solides »).
// Quatre solides dessinés en code tournent doucement sur des socles ; Renardeau donne un nom ou un indice
// (« il roule et n'a aucun sommet »), l'enfant touche le bon solide. Une erreur est toujours expliquée.
// Pas de chrono, pas de vies. Les formes sont des géométries three.js : aucun personnage n'est dessiné en code.
import { decorSolides } from '../decor-langues-studio.js';
import { enseigne } from '../decor-studio.js';
const SOLIDES = [
  { id: 'cube', nom: 'le cube', couleur: '#E8731A', fait: 'Le cube a 6 faces carrées, toutes pareilles, 8 sommets et 12 arêtes.' },
  { id: 'pave', nom: 'le pavé droit', couleur: '#2864B7', fait: 'Le pavé droit a 6 faces rectangulaires, 8 sommets et 12 arêtes. Une boîte à chaussures est un pavé.' },
  { id: 'boule', nom: 'la boule', couleur: '#C0392B', fait: "La boule n'a ni face plate, ni sommet, ni arête. Elle roule dans tous les sens." },
  { id: 'cylindre', nom: 'le cylindre', couleur: '#2E8B57', fait: 'Le cylindre a deux disques plats et une face courbe. Couché, il roule tout droit.' },
  { id: 'cone', nom: 'le cône', couleur: '#7754BC', fait: 'Le cône a un disque plat, une face courbe et un seul sommet, sa pointe.' },
  { id: 'pyramide', nom: 'la pyramide', couleur: '#F2B33D', fait: 'Cette pyramide a une base carrée et 4 faces triangulaires qui se rejoignent au sommet.' },
];
// q : ce que dit Renardeau ; r : le bon solide.
const QUESTIONS = [
  { q: 'Touche le cube.', r: 'cube' },
  { q: 'Toutes ses faces sont des carrés pareils. Qui est-ce ?', r: 'cube' },
  { q: 'Un dé à jouer a cette forme. Laquelle ?', r: 'cube' },
  { q: 'Touche le pavé droit.', r: 'pave' },
  { q: 'Ses six faces sont des rectangles, mais pas toutes des carrés. Qui est-ce ?', r: 'pave' },
  { q: 'Une brique a cette forme. Laquelle ?', r: 'pave' },
  { q: 'Touche la boule.', r: 'boule' },
  { q: "Il n'a aucune face plate et roule partout. Qui est-ce ?", r: 'boule' },
  { q: 'Un ballon a cette forme. Laquelle ?', r: 'boule' },
  { q: 'Touche le cylindre.', r: 'cylindre' },
  { q: 'Il a deux disques plats, un en haut et un en bas. Qui est-ce ?', r: 'cylindre' },
  { q: 'Une boîte de conserve a cette forme. Laquelle ?', r: 'cylindre' },
  { q: 'Touche le cône.', r: 'cone' },
  { q: 'Il a un disque plat et une seule pointe. Qui est-ce ?', r: 'cone' },
  { q: 'Un cornet de glace a cette forme. Laquelle ?', r: 'cone' },
  { q: 'Touche la pyramide.', r: 'pyramide' },
  { q: 'Ses faces triangulaires se rejoignent en haut. Qui est-ce ?', r: 'pyramide' },
  { q: 'Les grandes pyramides de Gizeh ont cette forme. Laquelle ?', r: 'pyramide' },
];
const MANCHES = 10;
const IDEE = 'Un solide, ça se touche et ça prend de la place. Certains roulent, d\'autres ont des faces plates et des pointes.';

export default {
  id: 'solides',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    decorSolides(api);
    api.cadrer({ debout: [[0, 4.6, 13], [0, 3.1, 0]], couche: [[0, 3.6, 13.5], [0, 2.4, 0]] });

    // une géométrie par solide (tailles proches de 1,3 m pour qu'ils se comparent bien)
    const geo = {
      cube: () => new THREE.BoxGeometry(1.25, 1.25, 1.25),
      pave: () => new THREE.BoxGeometry(1.7, 0.9, 1.0),
      boule: () => new THREE.SphereGeometry(0.72, 40, 28),
      cylindre: () => new THREE.CylinderGeometry(0.6, 0.6, 1.4, 40),
      cone: () => new THREE.ConeGeometry(0.72, 1.5, 40),
      pyramide: () => new THREE.ConeGeometry(0.95, 1.45, 4),
    };
    const hauteur = { cube: 1.25, pave: 0.9, boule: 1.44, cylindre: 1.4, cone: 1.5, pyramide: 1.45 };

    const PLACES = [
      { x: -1.55, z: -1.2, socle: 3.2 }, { x: 1.55, z: -1.2, socle: 3.2 },
      { x: -1.55, z: 1.0, socle: 0.5 }, { x: 1.55, z: 1.0, socle: 0.5 },
    ];
    const postes = PLACES.map((pl,k) => {
      const pied = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, pl.socle, 32), new THREE.MeshLambertMaterial({ color: '#D9CDB8' }));
      pied.position.set(pl.x, pl.socle / 2, pl.z);
      pied.castShadow = pied.receiveShadow = true;
      const disque = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.08, 0.12, 32), new THREE.MeshLambertMaterial({ color: '#23324A' }));
      disque.position.set(pl.x, pl.socle + 0.06, pl.z);
      disque.receiveShadow = true;
      scene.add(pied, disque);
      enseigne(THREE,scene,String(k+1),pl.x,pl.socle>1?pl.socle-.35:.25,pl.z+1.10,.77,.34,'#23324A');
      return { ...pl, solide: null, mesh: null, mat: null, y0: 0 };
    });

    /** Pose un solide sur un socle (remplace l'ancien). Les arêtes sont soulignées pour bien voir faces et sommets. */
    const poser = (poste, s) => {
      if (poste.mesh) { api.intouchable(poste.mesh); scene.remove(poste.mesh);poste.mesh.traverse(o=>{o.geometry?.dispose();o.material?.dispose();}); }
      const g = new THREE.Group();
      const mat = new THREE.MeshLambertMaterial({ color: s.couleur });
      const m = new THREE.Mesh(geo[s.id](), mat);
      m.castShadow = true;
      g.add(m);
      if (s.id === 'cube' || s.id === 'pave' || s.id === 'pyramide') {
        g.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color: '#23324A' })));
      }
      if (s.id === 'pyramide') g.rotation.y = Math.PI / 4;
      poste.y0 = poste.socle + 0.12 + hauteur[s.id] / 2;
      g.position.set(poste.x, poste.y0, poste.z);
      g.scale.setScalar(0.01);
      scene.add(g);
      api.tween(g.scale, { x: 1, y: 1, z: 1 }, 0.5, 'rebond');
      api.touchable(g, () => choisir(postes.indexOf(poste)));
      Object.assign(poste, { solide: s, mesh: g, mat });
    };

    renard.groupe.position.set(0, 0, 4.4);
    renard.groupe.scale.setScalar(0.9);
    api.jouer('Wave_One_Hand');
    api.touchable(renard.groupe, () => { if (ouvert) { api.dire(tirage[manche].q); api.jouer('Talk_with_Hands_Open'); } });
    api.boutons(PLACES.map((_,i)=>({html:String(i+1),classe:'bleu',action:()=>choisir(i),touche:String(i+1)})));

    const obligatoires=SOLIDES.map(s=>api.melanger(QUESTIONS.filter(q=>q.r===s.id))[0]);
    const tirage=api.melanger([...obligatoires,...api.melanger(QUESTIONS.filter(q=>!obligatoires.includes(q))).slice(0,MANCHES-obligatoires.length)]);
    let manche = -1, juste = 0, ouvert = false, bon = -1, temps = 0, erreursManche=0;

    const exposer = () => {
      window.__solides = {
        ouvert, bon, manche, juste, erreurs:erreursManche, cible:tirage[manche]?.r, choix:postes.map(p=>p.solide?.id),
        points: postes.map((p) => {
          const v = new THREE.Vector3(p.x, p.y0, p.z).project(camera);
          return [Math.round((v.x + 1) / 2 * innerWidth), Math.round((1 - v.y) / 2 * innerHeight)];
        }),
      };
    };

    const finir = () => {
      hud.question(null);
      hud.consigne('');
      api.jouer(juste >= 5 ? 'Victory_Cheer' : 'Motivational_Cheer');
      const s = juste > 1 ? 's' : '';
      api.terminer(juste >= 8 ? 3 : juste >= 5 ? 2 : 1, `${juste} bonne${s} réponse${s} sur ${MANCHES} du premier coup. Tu sais reconnaître les solides !`);
    };

    const nouvelle = () => {
      manche++;
      if (manche >= MANCHES) return finir();
      const q = tirage[manche];erreursManche=0;
      // le bon solide et trois autres, à des places au hasard
      const juste1 = SOLIDES.find((s) => s.id === q.r);
      const choix = api.melanger([juste1, ...api.melanger(SOLIDES.filter((s) => s !== juste1)).slice(0, 3)]);
      choix.forEach((s, i) => poser(postes[i], s));
      bon = choix.indexOf(juste1);
      hud.consigne(`Question ${manche + 1} / ${MANCHES} — touche le bon solide`);
      hud.question(q.q);
      api.dire(q.q);
      api.jouer('Talk_with_Hands_Open');
      api.apres(0.55, () => { ouvert = true; exposer(); });
    };

    const choisir = (i) => {
      if (!ouvert || i < 0 || i>=postes.length) return;
      ouvert = false;
      exposer();
      const p = postes[bon];

      if (i === bon) {
        hud.temps((manche+1)/MANCHES);if(!erreursManche)hud.score(++juste);
        api.tween(p.mesh.position,{y:p.y0+.5},.25,'sortie').then(()=>api.tween(p.mesh.position,{y:p.y0},.4,'rebond'));
        api.etinceler(new THREE.Vector3(p.x, p.y0 + 0.4, p.z + 0.5));
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        hud.question(p.solide.fait);
        api.dire(`Bravo ! C'est ${p.solide.nom}. ${p.solide.fait}`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Talk_with_Right_Hand_Open' });
        api.apres(5, nouvelle);
      } else {
        erreursManche++;
        const faux = postes[i];
        faux.mat.color.set('#9AA3AF');
        api.tween(faux.mesh.rotation, { z: 0.25 }, 0.1, 'sortie').then(() => api.tween(faux.mesh.rotation, { z: 0 }, 0.5, 'elastique'));
        hud.bandeau('Essaie encore', '#C0392B', 2200);
        hud.question(`Ici, c'est ${faux.solide.nom}. ${p.solide.fait}`);
        api.dire(`Pas tout à fait : tu as touché ${faux.solide.nom}. La bonne réponse, c'était ${p.solide.nom}. ${p.solide.fait}`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Talk_with_Left_Hand_Raised' });
        api.apres(5,()=>{faux.mat.color.set(faux.solide.couleur);hud.question(tirage[manche].q);ouvert=true;exposer();});
      }
    };

    hud.consigne('Écoute, puis touche le bon solide.');
    hud.question(IDEE);
    hud.temps(0);
    hud.score(0);
    api.dire(`Les solides ! ${IDEE}`);
    // quatre solides pour commencer, qui tournent pendant que Renardeau présente le jeu
    api.melanger(SOLIDES).slice(0, 4).forEach((s, i) => poser(postes[i], s));
    exposer();
    api.apres(6, nouvelle);

    return (dt) => {
      temps += dt;
      // les solides tournent lentement pour montrer toutes leurs faces
      for (const p of postes) if (p.mesh) p.mesh.rotation.y += dt * 0.6;
    };
  },
};
