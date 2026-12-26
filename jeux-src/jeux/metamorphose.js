import { decorApprentissage } from '../decor-apprentissages-studio.js';
// jeux/metamorphose.js
// Jeu — La métamorphose (biologie, leçon 205 « La métamorphose du papillon et de la grenouille »).
// Une frise à 4 cases est accrochée à un tableau. En dessous, des cartes à symboles simples (dessinées en code dans un
// canvas). L'enfant touche l'étape qui vient ensuite : œuf, chenille, chrysalide, papillon, puis œuf, têtard,
// têtard à pattes, grenouille. Une carte « intrus » (le petit de l'autre animal) se glisse parmi les cartes.
// Seul le papillon est un modèle 3D officiel (objet « papillon »). 8 manches, pas de chrono, pas de vies.
// Une erreur est toujours expliquée, puis l'enfant réessaie.

const IDEE = "Certains animaux changent complètement de forme en grandissant : c'est la métamorphose.";

const OEUF_P = { id: 'oeuf-p', nom: "l'œuf", label: 'œuf', fond: '#E6F4D9', dessin: 'oeufFeuille',
  q: 'Par quoi commence la vie du papillon ?', fait: 'Le papillon pond ses œufs sur une feuille.' };
const CHENILLE = { id: 'chenille', nom: 'la chenille', label: 'chenille', fond: '#EEF7DF', dessin: 'chenille',
  q: "Qui sort de l'œuf du papillon ?", fait: 'De chaque œuf sort une chenille. Elle mange beaucoup et grandit.' };
const CHRYSALIDE = { id: 'chrysalide', nom: 'la chrysalide', label: 'chrysalide', fond: '#F6EEDD', dessin: 'chrysalide',
  q: 'La chenille a bien grandi. Que devient-elle ?', fait: "La chenille s'immobilise : c'est une chrysalide. Dedans, son corps se transforme." };
const PAPILLON = { id: 'papillon', nom: 'le papillon', label: 'papillon', fond: '#FFF3D6', dessin: 'papillon',
  q: 'Qui sort de la chrysalide ?', fait: 'Un papillon adulte sort de la chrysalide.' };
const OEUF_G = { id: 'oeuf-g', nom: "l'œuf", label: 'œuf', fond: '#D6ECF8', dessin: 'oeufEau',
  q: 'Par quoi commence la vie de la grenouille ?', fait: "La grenouille pond ses œufs dans l'eau d'une mare." };
const TETARD = { id: 'tetard', nom: 'le têtard', label: 'têtard', fond: '#D6ECF8', dessin: 'tetard',
  q: "Qui sort de l'œuf de la grenouille ?", fait: "De chaque œuf sort un têtard. Il a une queue et respire dans l'eau avec des branchies." };
const TETARD_PATTES = { id: 'tetard-pattes', nom: 'le têtard à pattes', label: 'têtard à pattes', fond: '#D6ECF8', dessin: 'tetardPattes',
  q: 'Que se passe-t-il ensuite pour le têtard ?', fait: 'Ses pattes arrière poussent, puis ses pattes avant.' };
const GRENOUILLE = { id: 'grenouille', nom: 'la grenouille', label: 'grenouille', fond: '#E6F4D9', dessin: 'grenouille',
  q: 'Sa queue disparaît. Qui est-il devenu ?', fait: "C'est une grenouille ! Elle respire avec des poumons et vit dans l'eau et sur la terre." };

const CYCLES = [
  {
    titre: 'La vie du papillon', cadre: '#E8731A',
    etapes: [OEUF_P, CHENILLE, CHRYSALIDE, PAPILLON],
    intrus: { ...TETARD, id: 'intrus-tetard', explication: "Le têtard, c'est le petit de la grenouille. Il ne vient pas du papillon." },
    fin: "Œuf, chenille, chrysalide, papillon : c'est la métamorphose du papillon !",
  },
  {
    titre: 'La vie de la grenouille', cadre: '#2864B7',
    etapes: [OEUF_G, TETARD, TETARD_PATTES, GRENOUILLE],
    intrus: { ...CHENILLE, id: 'intrus-chenille', explication: "La chenille, c'est le petit du papillon. Elle ne vient pas de la grenouille." },
    fin: 'Œuf, têtard, têtard à pattes, grenouille : la grenouille aussi se métamorphose !',
  },
];
const TOTAL = 8;
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);

// ---------- symboles simples, dessinés dans un canvas (zone haute 0..190, nom en bas)
function rond(g, x, y, r, fond, trait, ep = 3) {
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2);
  if (fond) { g.fillStyle = fond; g.fill(); }
  if (trait) { g.strokeStyle = trait; g.lineWidth = ep; g.stroke(); }
}
function ovale(g, x, y, rx, ry, fond, trait, ep = 3, angle = 0) {
  g.beginPath(); g.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
  if (fond) { g.fillStyle = fond; g.fill(); }
  if (trait) { g.strokeStyle = trait; g.lineWidth = ep; g.stroke(); }
}
function ligne(g, pts, couleur, ep) {
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (const p of pts.slice(1)) g.lineTo(p[0], p[1]);
  g.strokeStyle = couleur; g.lineWidth = ep; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke();
}
function corpsTetard(g, queue) {
  g.beginPath(); g.moveTo(132, 100); g.quadraticCurveTo(165, 66 + (1 - queue) * 30, 132 + 80 * queue, 100);
  g.strokeStyle = '#4A4A3A'; g.lineWidth = 12; g.lineCap = 'round'; g.stroke();
  ovale(g, 104, 100, 34, 27, '#4A4A3A');
  rond(g, 88, 92, 5, '#FFF8EC');
}
const DESSINS = {
  oeufFeuille(g) {
    ovale(g, 128, 100, 104, 54, '#3AA565', '#2E8B57', 4, -0.3);
    ligne(g, [[40, 128], [216, 72]], '#2E8B57', 4);
    for (const [x, y] of [[98, 96], [126, 86], [154, 98], [116, 116], [146, 116]]) rond(g, x, y, 13, '#FFF8EC', '#C9B98F', 3);
  },
  chenille(g) {
    ligne(g, [[30, 150], [226, 150]], '#8A5A33', 8);
    for (let i = 0; i < 7; i++) {
      const x = 52 + i * 26, y = 112 + Math.sin(i * 1.1) * 14;
      rond(g, x, y, i === 6 ? 22 : 18, i % 2 ? '#7CC843' : '#3AA565', '#1F5B45', 3);
    }
  },
  chrysalide(g) {
    ligne(g, [[36, 30], [220, 30]], '#8A5A33', 10);
    ligne(g, [[128, 30], [128, 50]], '#8A5A33', 4);
    ovale(g, 128, 112, 32, 62, '#B08A4A', '#7A5A2A', 4);
    for (const y of [92, 116, 140]) ligne(g, [[104, y], [152, y - 6]], '#7A5A2A', 3);
  },
  papillon(g, sansModele) {
    rond(g, 128, 98, 78, '#FCE7A8');
    if (sansModele) {
      ovale(g, 92, 78, 34, 42, '#E8731A', '#23324A', 3, -0.4);
      ovale(g, 164, 78, 34, 42, '#E8731A', '#23324A', 3, 0.4);
      ovale(g, 98, 132, 24, 28, '#7754BC', '#23324A', 3, 0.3);
      ovale(g, 158, 132, 24, 28, '#7754BC', '#23324A', 3, -0.3);
      ovale(g, 128, 104, 8, 50, '#23324A');
    }
  },
  oeufEau(g) {
    for (const y of [40, 170]) ligne(g, [[20, y], [70, y - 10], [120, y], [170, y - 10], [236, y]], '#9CC6DF', 5);
    for (const [x, y] of [[128, 104], [96, 96], [160, 96], [112, 130], [146, 130], [112, 74], [146, 74]]) {
      rond(g, x, y, 17, 'rgba(255,255,255,0.9)', '#9CC6DF', 3);
      rond(g, x, y, 6, '#23324A');
    }
  },
  tetard(g) {
    ligne(g, [[20, 170], [80, 160], [140, 170], [236, 160]], '#9CC6DF', 5);
    corpsTetard(g, 1);
  },
  tetardPattes(g) {
    ligne(g, [[20, 170], [80, 160], [140, 170], [236, 160]], '#9CC6DF', 5);
    corpsTetard(g, 0.75);
    ligne(g, [[120, 120], [138, 146], [156, 144]], '#4A4A3A', 7);
    ligne(g, [[120, 80], [138, 56], [156, 58]], '#4A4A3A', 7);
    ligne(g, [[88, 122], [80, 140]], '#4A4A3A', 6);
  },
  grenouille(g) {
    g.fillStyle = '#CFE8F7'; g.fillRect(0, 0, 256, 100);
    g.fillStyle = '#BFE3A8'; g.fillRect(0, 100, 256, 90);
    ligne(g, [[84, 122], [52, 148], [80, 160]], '#2E8B57', 10);
    ligne(g, [[172, 122], [204, 148], [176, 160]], '#2E8B57', 10);
    ligne(g, [[104, 138], [96, 166]], '#2E8B57', 9);
    ligne(g, [[152, 138], [160, 166]], '#2E8B57', 9);
    ovale(g, 128, 112, 56, 38, '#2E8B57', '#1F5B45', 3);
    for (const x of [104, 152]) { rond(g, x, 80, 14, '#2E8B57', '#1F5B45', 3); rond(g, x, 78, 8, '#FFF8EC'); rond(g, x, 78, 4, '#23324A'); }
  },
};

export default {
  id: 'metamorphose',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.foret(false);
    decorApprentissage(api, 'metamorphose');
    // caméra horizontale : frise en haut, cartes au milieu, Renardeau en bas, au premier plan
    api.cadrer({ debout: [[0, 2.4, 11], [0, 2.4, 0]], couche: [[0, 2.6, 8.5], [0, 2.3, 0]] });

    // le papillon officiel (seul modèle 3D d'animal du jeu) ; si le fichier manque, la carte garde un symbole
    let aModele = false;
    try { await api.chargerObjets(['papillon'], 0.55); aModele = true; } catch (e) { aModele = false; }

    const texture = (etape) => {
      const c = document.createElement('canvas');
      c.width = c.height = 256;
      const g = c.getContext('2d');
      g.fillStyle = etape.fond; g.fillRect(0, 0, 256, 256);
      DESSINS[etape.dessin](g, !aModele);
      g.fillStyle = 'rgba(255,248,236,0.95)'; g.fillRect(0, 192, 256, 64);
      g.fillStyle = '#23324A'; g.textAlign = 'center'; g.textBaseline = 'middle';
      for (let t = 42; t >= 18; t -= 2) {
        g.font = `800 ${t}px system-ui, sans-serif`;
        if (g.measureText(etape.label).width <= 236) break;
      }
      g.fillText(etape.label, 128, 225);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    };

    // ---------- décor : tableau de la frise, flèche du temps, table des cartes
    const lambert = (couleur) => new THREE.MeshLambertMaterial({ color: couleur });
    const FRISE_Y = 3.43, FRISE_Z = -0.74, SLOTS_X = [-2.1, -0.7, 0.7, 2.1];
    const CHOIX_X = [-2.4, -1.2, 0, 1.2, 2.4], CHOIX_Y = 1.68, CHOIX_Z = -0.4;

    const tableau = new THREE.Mesh(new THREE.BoxGeometry(5.9, 1.7, 0.1), lambert('#1F5B45'));
    tableau.position.set(0, FRISE_Y, -0.85);
    tableau.castShadow = true;
    scene.add(tableau);
    for (const x of [-2.8, 2.8]) {
      const pied = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.7, 0.12), lambert('#8A5A33'));
      pied.position.set(x, 1.35, -0.95);
      scene.add(pied);
    }
    for (let i = 0; i < 4; i++) {
      const c = document.createElement('canvas');
      c.width = c.height = 128;
      const g = c.getContext('2d');
      g.fillStyle = '#2A6B53'; g.fillRect(0, 0, 128, 128);
      g.setLineDash([12, 8]); g.strokeStyle = '#FFF8EC'; g.lineWidth = 5; g.strokeRect(6, 6, 116, 116);
      g.fillStyle = 'rgba(255,248,236,0.7)'; g.font = '800 64px system-ui, sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(i + 1), 64, 68);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      const case_ = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), new THREE.MeshBasicMaterial({ map: t }));
      case_.position.set(SLOTS_X[i], FRISE_Y, -0.79);
      scene.add(case_);
    }
    const fleche = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.07, 0.04), lambert('#F2B33D'));
    fleche.position.set(-0.1, 2.72, -0.78);
    const pointe = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.24, 12), lambert('#F2B33D'));
    pointe.rotation.set(0, 0, -Math.PI / 2);
    pointe.position.set(2.62, 2.72, -0.78);
    scene.add(fleche, pointe);

    const table = new THREE.Mesh(new THREE.BoxGeometry(6.0, 1.1, 0.8), lambert('#D9CDB8'));
    table.position.set(0, 0.55, CHOIX_Z);
    table.castShadow = table.receiveShadow = true;
    const plateau = new THREE.Mesh(new THREE.BoxGeometry(6.1, 0.06, 0.9), lambert('#23324A'));
    plateau.position.set(0, 1.1, CHOIX_Z);
    scene.add(table, plateau);

    // ---------- Renardeau, au premier plan, sous les cartes
    renard.groupe.position.set(0, 0, 4);
    renard.groupe.scale.setScalar(0.78);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });

    // ---------- état
    let cycle = 0, k = 0, manche = 0, juste = 0, erreurs = 0, ouvert = false, temps = 0;
    let cartes = [];
    let papillons = [];

    const ecran = (o) => {
      const v = o.getWorldPosition(new THREE.Vector3()).project(camera);
      return [Math.round(((v.x + 1) / 2) * innerWidth), Math.round(((1 - v.y) / 2) * innerHeight)];
    };
    const attendue = () => CYCLES[cycle].etapes[k];
    const exposer = () => {
      const bon = cartes.findIndex((c) => !c.place && c.etape === attendue());
      const faux = cartes.findIndex((c) => !c.place && c.etape !== attendue());
      window.__metamorphose = { ouvert, manche, cycle, etape: k, bon, faux, erreurs, points: cartes.map((c) => (c.place ? null : ecran(c.groupe))) };
    };

    const creerCarte = (etape, i, couleur) => {
      const g = new THREE.Group();
      const cadre = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.12, 0.06), lambert(couleur));
      cadre.castShadow = true;
      const mat = new THREE.MeshBasicMaterial({ map: texture(etape) });
      const face = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
      face.position.set(0, 0, 0.035);
      g.add(cadre, face);
      let porte = null;
      if (etape.dessin === 'papillon' && aModele) {
        const modele = api.copie('papillon');
        const h = new THREE.Box3().setFromObject(modele).getSize(new THREE.Vector3()).y;
        modele.position.set(0, -h / 2, 0);
        porte = new THREE.Group();
        porte.add(modele);
        porte.position.set(0, 0.1, 0.18);
        porte.rotation.set(0.7, 0, 0);
        g.add(porte);
        papillons.push(porte);
      }
      g.position.set(CHOIX_X[i], CHOIX_Y, CHOIX_Z);
      g.scale.setScalar(0.01);
      scene.add(g);
      api.tween(g.scale, { x: 1, y: 1, z: 1 }, 0.5, 'rebond');
      const carte = { etape, groupe: g, mat, porte, place: false };
      api.touchable(g, () => choisir(carte));
      return carte;
    };

    const preparerCycle = (c) => {
      for (const ancienne of cartes) {
        api.intouchable(ancienne.groupe);
        api.tween(ancienne.groupe.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.35, 'sortie').then(() => scene.remove(ancienne.groupe));
      }
      papillons = [];
      const cy = CYCLES[c];
      cartes = api.melanger([...cy.etapes, cy.intrus]).map((e, i) => creerCarte(e, i, cy.cadre));
      hud.consigne(`${cy.titre} : remets les étapes dans l'ordre.`);
    };

    const poserQuestion = () => {
      erreurs = 0;
      const e = attendue();
      hud.consigne(`${CYCLES[cycle].titre} — étape ${k + 1} / 4`);
      hud.question(e.q);
      api.dire(e.q);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.apres(0.5, () => { ouvert = true; exposer(); });
    };

    const repeter = () => {
      if (!ouvert) return;
      api.dire(attendue().q);
      api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' });
    };
    api.touchable(renard.groupe, repeter);
    api.boutons([{ html: '🔊 Répéter', classe: 'bleu texte', action: repeter, touche: ' ' },
      {html:'Indice',classe:'texte',touche:'i',action:()=>{
        if(!ouvert)return;const e=attendue();const cy=CYCLES[cycle];const t=k===0?'Tout commence par un œuf.':'Après '+cy.etapes[k-1].nom+', '+e.q;
        hud.question(t);api.dire(t);
      }}]);

    const finir = () => {
      ouvert = false;
      exposer();
      hud.question(null);
      hud.consigne('');
      api.boutons([]);
      api.jouer(juste >= 4 ? 'Victory_Cheer' : 'Motivational_Cheer', { boucle: false, puis: 'Idle_11' });
      api.terminer(juste >= 7 ? 3 : juste >= 4 ? 2 : 1,
        `${juste} sur ${TOTAL} du premier coup ! Le papillon et la grenouille changent de forme en grandissant : c'est la métamorphose.`);
    };

    const finCycle = () => {
      const cy = CYCLES[cycle];
      hud.question(cy.fin);
      api.dire(cy.fin);
      hud.bandeau(cycle === 0 ? 'Le papillon est là !' : 'La grenouille est là !', '#2E8B57', 1400);
      api.jouer('Clapping_Run', { boucle: false, puis: 'Idle_11' });
      for (const c of cartes) if (c.place) api.etinceler(c.groupe.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0, 0.4)));
      for (const p of papillons) api.tween(p.position, { y: 0.45 }, 0.35, 'sortie').then(() => api.tween(p.position, { y: 0.1 }, 0.5, 'rebond'));
      if (cycle === 0) {
        api.apres(5, () => {
          cycle = 1;
          k = 0;
          preparerCycle(1);
          api.apres(1, poserQuestion);
        });
      } else {
        api.apres(4.5, finir);
      }
    };

    function choisir(carte) {
      if (!ouvert || carte.place) return;
      ouvert = false;
      const e = attendue();
      if (carte.etape === e) {
        if (erreurs === 0) hud.score(++juste);
        manche++;
        hud.temps(manche / TOTAL);
        carte.place = true;
        exposer();
        api.intouchable(carte.groupe);
        api.tween(carte.groupe.position, { x: SLOTS_X[k], y: FRISE_Y, z: FRISE_Z }, 0.6, 'entreeSortie');
        api.etinceler(new THREE.Vector3(SLOTS_X[k], FRISE_Y, FRISE_Z + 0.5));
        hud.bandeau(erreurs === 0 ? 'Bravo !' : 'Bien joué !', '#2E8B57', 900);
        hud.question(e.fait);
        api.dire(`${erreurs === 0 ? 'Bravo !' : 'Oui !'} ${e.fait}`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        k++;
        api.apres(3.8, k >= 4 ? finCycle : poserQuestion);
        return;
      }
      // erreur : toujours expliquée, puis on réessaie la même étape
      erreurs++;
      exposer();
      const cy = CYCLES[cycle];
      let explication;
      if (carte.etape === cy.intrus) explication = cy.intrus.explication;
      else explication = `Pas encore ! ${cap(carte.etape.nom)} vient plus tard. ${k === 0 ? 'Tout commence par un œuf.' : `Cherche ce qui vient juste après ${cy.etapes[k - 1].nom}.`}`;
      carte.mat.color.set('#9AA3AF');
      api.tween(carte.groupe.rotation, { z: 0.22 }, 0.1, 'sortie').then(() => api.tween(carte.groupe.rotation, { z: 0 }, 0.5, 'elastique'));
      hud.bandeau('Essaie encore', '#C0392B', 1100);
      hud.question(explication);
      api.dire(explication);
      api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
      api.apres(4, () => {
        carte.mat.color.set('#ffffff');
        hud.question(e.q);
        ouvert = true;
        exposer();
      });
    }

    // ---------- début : l'idée de la leçon, pendant que les cartes du papillon apparaissent
    hud.score(0);
    hud.temps(0);
    hud.question(IDEE);
    api.dire(`La métamorphose ! ${IDEE} Remets les étapes dans l'ordre.`);
    preparerCycle(0);
    hud.consigne('Touche les étapes dans le bon ordre.');
    exposer();
    api.apres(6, poserQuestion);

    return (dt) => {
      temps += dt;
      // le papillon bat doucement des ailes en se balançant
      papillons.forEach((p, i) => p.rotation.set(0.7 + Math.sin(temps * 6 + i) * 0.12, Math.sin(temps * 1.8 + i) * 0.6, 0));
    };
  },
};
