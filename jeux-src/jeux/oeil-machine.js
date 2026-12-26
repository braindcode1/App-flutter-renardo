// jeux/oeil-machine.js
// Jeu — L'œil de la machine (leçon 5 « Comment l'IA reconnaît un chat »).
// Un objet officiel est caché dans une boîte, derrière une grille de 9 cases. L’enfant ouvre les cases une à une,
// comme des indices. L'enfant devine l'objet parmi 3 gros boutons. Moins il a fallu de cases, plus il gagne de
// points. Une erreur est toujours expliquée : avec peu d'indices, on peut se tromper, une IA aussi.
// Pas de vies et pas de chrono : quand toutes les cases sont ouvertes, le jeu attend la réponse.
import { decorOeil } from '../decor-exploration-studio.js';
const OBJETS = [
  { id: 'pomme', nom: 'la pomme', bouton: 'Pomme', indice: 'sa forme toute ronde', voisins: ['coccinelle', 'champignon'] },
  { id: 'champignon', nom: 'le champignon', bouton: 'Champignon', indice: 'son chapeau et son pied', voisins: ['pomme', 'coccinelle'] },
  { id: 'coccinelle', nom: 'la coccinelle', bouton: 'Coccinelle', indice: 'les points sur son dos', voisins: ['pomme', 'papillon'] },
  { id: 'crayon', nom: 'le crayon', bouton: 'Crayon', indice: 'sa pointe et son corps tout long', voisins: ['poisson', 'voiture'] },
  { id: 'etoile', nom: "l'étoile", bouton: 'Étoile', indice: 'ses pointes', voisins: ['papillon', 'champignon'] },
  { id: 'papillon', nom: 'le papillon', bouton: 'Papillon', indice: 'ses grandes ailes', voisins: ['coccinelle', 'etoile'] },
  { id: 'poisson', nom: 'le poisson', bouton: 'Poisson', indice: 'sa queue et ses nageoires', voisins: ['crayon', 'papillon'] },
  { id: 'voiture', nom: 'la voiture', bouton: 'Voiture', indice: 'ses roues', voisins: ['crayon', 'poisson'] },
];
const MANCHES = 8;
const CASES = 9;
const COULEURS = ['texte', 'bleu texte', 'violet texte'];
const IDEE = "Pour une IA, une image, ce sont de petits points de couleur. Elle y cherche des indices, et elle peut se tromper !";
const REGLE = "Ouvre un nouvel indice quand tu veux. Si tu n'es pas sûr, regarde encore avant de répondre !";

export default {
  id: 'oeil-machine',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    decorOeil(api);
    api.cadrer({ debout: [[0, 2.4, 7], [0, 2.4, 0]], couche: [[0, 2.5, 8.6], [0, 2.3, 0]] });
    await api.chargerObjets(OBJETS.map((o) => o.id), 2.0);

    const YB = 2.36; // centre de la grille
    const ZC = 1.2; // plan des cases
    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
    const piece = (l, h, p, c, x, y, z) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(l, h, p), mat(c));
      m.position.set(x, y, z);
      m.receiveShadow = true;
      scene.add(m);
      return m;
    };

    // la boîte où se cache l'objet (fond crème, parois claires), sur deux pieds
    piece(2.9, 2.9, 0.1, '#FFF8EC', 0, YB, -1.4);
    piece(0.1, 2.9, 2.6, '#E9DFC9', -1.4, YB, -0.1);
    piece(0.1, 2.9, 2.6, '#E9DFC9', 1.4, YB, -0.1);
    piece(2.9, 0.1, 2.6, '#E9DFC9', 0, YB + 1.4, -0.1);
    piece(2.9, 0.1, 2.6, '#E9DFC9', 0, YB - 1.4, -0.1);
    // cadre de la grille (sapin)
    piece(2.84, 0.22, 0.2, '#1F5B45', 0, YB + 1.31, ZC);
    piece(2.84, 0.22, 0.2, '#1F5B45', 0, YB - 1.31, ZC);
    piece(0.22, 2.4, 0.2, '#1F5B45', -1.31, YB, ZC);
    piece(0.22, 2.4, 0.2, '#1F5B45', 1.31, YB, ZC);
    for (const x of [-1.0, 1.0]) {
      const pied = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, YB - 1.4, 10), mat('#23324A'));
      pied.position.set(x, (YB - 1.4) / 2, -0.1);
      scene.add(pied);
    }

    // les 9 cases « ? », comme de gros points d'image
    const texture = (fond, bord) => {
      const c = document.createElement('canvas');
      c.width = c.height = 128;
      const g = c.getContext('2d');
      g.fillStyle = fond;
      g.fillRect(0, 0, 128, 128);
      g.strokeStyle = bord;
      g.lineWidth = 8;
      g.strokeRect(4, 4, 120, 120);
      g.fillStyle = '#FFF8EC';
      g.font = 'bold 78px sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('?', 64, 70);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    };
    const matCases = [
      new THREE.MeshLambertMaterial({ map: texture('#2864B7', '#1B4A8C') }),
      new THREE.MeshLambertMaterial({ map: texture('#7754BC', '#5A3E94') }),
    ];
    const geoCase = new THREE.BoxGeometry(0.8, 0.8, 0.06);
    const cases = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const m = new THREE.Mesh(geoCase, matCases[(r + c) % 2]);
        m.position.set((c - 1) * 0.8, YB + (1 - r) * 0.8, ZC);
        scene.add(m);
        cases.push(m);
      }
    }

    // Renardeau devant la boîte, assez petit pour ne pas cacher la rangée du bas
    renard.groupe.position.set(0, 0, 2.6);
    renard.groupe.scale.setScalar(0.7);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    api.boutons([]);

    const tirage = api.melanger(OBJETS).slice(0, MANCHES);
    let manche = -1, total = 0, trouves = 0, ouvert = false, enCours = false, ouverts = 0, bon = -1;
    let ordre = [], choix = [], objet = null, t = 0, erreursManche=0;

    const exposer = () => {
      const d = { ouvert, manche, bon, ouverts, score: total, erreurs:erreursManche};
      window.__oeilMachine = d;
      window['__oeil-machine'] = d;
    };

    window.__oeilVisuels=()=>cases.filter(m=>!m.visible).length;
    const ouvrirCase = (k) => {
      const m = cases[k];
      if (!m || !m.visible) return;
      api.tween(m.rotation, { x: -Math.PI / 2 }, 0.35, 'sortie');
      api.tween(m.scale, { x: 0.2, y: 0.2, z: 0.2 }, 0.35, 'sortie').then(() => { m.visible = false; });
    };

    const ouvrir = () => {
      if(!enCours||ouverts>=CASES)return;
      ouvrirCase(ordre[ouverts]);
      ouverts++;
      const s = ouverts > 1 ? 's' : '';
      hud.consigne(`Image ${manche + 1} / ${MANCHES} — ${ouverts} case${s} ouverte${s}`);
      if (ouverts === 1) ouvert = true;
      if(ouverts===CASES){const b=document.querySelectorAll('#bas button')[3];if(b)b.disabled=true;}
      if (ouverts === CASES) hud.question("Tout est ouvert. Qu'est-ce que c'est ?");
      exposer();
    };

    const finir = () => {
      ouvert = false;
      enCours = false;
      exposer();
      hud.question(null);
      hud.consigne('');
      document.querySelector('#bas').style.display='';api.boutons([]);
      api.jouer(total >= 10 ? 'Victory_Cheer' : 'Motivational_Cheer');
      api.terminer(total >= 18 ? 3 : total >= 10 ? 2 : 1,
        `${total} points ! Comme une IA, tu as cherché des indices dans l'image.`);
    };

    const nouvelle = () => {
      manche++;
      if (manche >= MANCHES) return finir();
      const o = tirage[manche];erreursManche=0;
      if (objet) scene.remove(objet);
      objet = api.copie(o.id);
      const h = new THREE.Box3().setFromObject(objet).getSize(new THREE.Vector3()).y;
      objet.position.set(0, YB - h / 2, -0.2);
      scene.add(objet);
      for (const m of cases) { m.visible = true; m.rotation.set(0, 0, 0); m.scale.set(1, 1, 1); }
      ordre = api.melanger([...Array(CASES).keys()]);
      ouverts = 0;

      // le bon objet, un objet qui lui ressemble, et un autre au hasard (trois choix différents)
      const idVoisin = api.melanger(o.voisins)[0];
      const voisin = OBJETS.find((x) => x.id === idVoisin && x !== o)
        || api.melanger(OBJETS.filter((x) => x !== o))[0];
      const autre = api.melanger(OBJETS.filter((x) => x !== o && x !== voisin))[0];
      choix = api.melanger([o, voisin, autre]);
      bon = choix.indexOf(o);
      boutonsChoix();
      hud.consigne(`Image ${manche + 1} / ${MANCHES}`);
      hud.question("Qu'est-ce qui se cache ?");
      if (manche === 0) api.dire(REGLE);
      else api.dire("Qu'est-ce qui se cache ?");
      api.jouer('Listening_Gesture');
      enCours = true;
      ouvrir();
      exposer();
    };

    const boutonsChoix=()=>{
      const bs=api.boutons([...choix.map((c,i)=>({html:c.bouton,classe:COULEURS[i],action:()=>repondre(i),touche:String(i+1)})),{html:'＋ Indice',classe:'bleu texte',action:()=>ouvrir(),touche:' '}]);
      const bas=document.querySelector('#bas');bas.style.display='grid';bas.style.gridTemplateColumns='repeat(2,minmax(0,1fr))';
      bs.forEach(b=>{b.style.height='48px';b.style.fontSize='22px';b.style.borderRadius='14px';});bs[3].setAttribute('aria-label','Ouvrir un indice');bs[3].title='Ouvrir un indice';bs[3].disabled=ouverts>=CASES;
    };
    const repondre = (i) => {
      if (!ouvert) return;
      ouvert = false;
      enCours = false;
      const o = choix[bon];
      const n = ouverts;
      document.querySelector('#bas').style.display='';api.boutons([]);
      if (i === bon) {
        ordre.slice(ouverts).forEach((k,j)=>api.apres(j*.08,()=>ouvrirCase(k)));hud.temps((manche+1)/MANCHES);
        const pts = erreursManche?0:n<=3?3:n<=6?2:1;
        total += pts;
        trouves++;
        hud.score(total);
        hud.bandeau(`Bravo ! +${pts}`, '#2E8B57', 1100);
        api.etinceler(new THREE.Vector3(0, YB, ZC + 0.3));
        const s = n > 1 ? 's' : '';
        hud.question(`C'est ${o.nom} ! Trouvé avec ${n} case${s}.`);
        api.dire(`Bravo, c'est ${o.nom} ! Tu as repéré ${o.indice}.`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        api.apres(4, nouvelle);
      } else {
        const f = choix[i];
        erreursManche++;hud.bandeau('Cherche encore','#C0392B',2000);
        hud.question(`Regarde ${o.indice}. Ouvre un indice de plus si tu hésites.`);
        api.dire(`Ce n'est pas ${f.nom}. Regarde ${o.indice}. Une IA aussi peut se tromper avec peu d'indices.`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        api.apres(4.5,()=>{enCours=true;ouvert=true;boutonsChoix();ouvrir();exposer();});
      }
      exposer();
    };

    hud.consigne("L'œil de la machine");
    hud.question(IDEE);
    hud.temps(0);
    hud.score(0);
    api.dire(`L'œil de la machine ! ${IDEE}`);
    exposer();
    api.apres(7, nouvelle);

    return (dt) => {
      t += dt;
      if (objet) objet.rotation.y = Math.sin(t * 0.8) * 0.3;

    };
  },
};
