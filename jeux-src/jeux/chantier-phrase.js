// jeux/chantier-phrase.js
// Jeu « Le chantier de la phrase » (français, leçon 102 « La phrase »).
// Des mots sont écrits sur des briques mélangées. L'enfant les touche dans l'ordre pour construire la phrase sur
// l'échafaudage : le mot avec la majuscule au début, le point à la fin, et une phrase qui a un sens.
// Chaque brique touchée est vérifiée par le code : elle est acceptée si la phrase commencée correspond au début d'un
// des ordres corrects. Tous les ordres corrects sont acceptés (« Tom et Léa jouent. » comme « Léa et Tom jouent. »).
// Une erreur est toujours expliquée (majuscule, point, sens). Pas de chrono, pas de vies.
// Décor (sol, planches, cônes, grue, briques) dessiné en code avec des formes simples ; Renardeau est le seul personnage.

const MANCHES = 8;
const IDEE = 'Une phrase commence par une majuscule, finit par un signe de ponctuation et a un sens.';

// Chaque phrase : ses mots séparés par des espaces (le point est une brique à part) et tous ses ordres corrects.
export const PHRASES = [
  { genre: 'recit', ordres: ['Le chat dort .'] },
  { genre: 'recit', ordres: ['Le chien court vite .'] },
  { genre: 'recit', ordres: ['Le soleil brille fort .'] },
  { genre: 'recit', ordres: ['Mila mange une pomme .'] },
  { genre: 'negatif', ordres: ['Le chat ne dort pas .'] },
  { genre: 'negatif', ordres: ['Nina ne pleure pas .'] },
  { genre: 'negatif', ordres: ['Le bébé ne mange pas .'] },
  { genre: 'ordre', ordres: ['Ferme la porte .'] },
  { genre: 'ordre', ordres: ['Range ta chambre .'] },
  { genre: 'ordre', ordres: ['Lave tes mains .'] },
  { genre: 'question', ordres: ['Où est mon sac ?'] },
  { genre: 'question', ordres: ['Tu aimes les pommes ?'] },
  { genre: 'question', ordres: ['Qui a mangé la tarte ?'] },
  { genre: 'exclamation', ordres: ['Quelle belle fleur !'] },
  { genre: 'exclamation', ordres: ['Quel beau gâteau !'] },
  { genre: 'exclamation', ordres: ['Comme il fait chaud !'] },
  { genre: 'deux', ordres: ['Léo lit et Zoé chante .', 'Zoé chante et Léo lit .'] },
  { genre: 'deux', ordres: ['Tom et Léa jouent .', 'Léa et Tom jouent .'] },
  { genre: 'deux', ordres: ['Papi lit et Mamie dort .', 'Mamie dort et Papi lit .'] },
];

const EXPLICATIONS = {
  recit: { ecrit: 'Le point (.) sert à dire ou à raconter.', oral: 'Le point sert à dire ou à raconter.' },
  negatif: { ecrit: 'Forme négative : on a ajouté ne et pas.', oral: "C'est la forme négative : on a ajouté ne et pas." },
  ordre: { ecrit: "C'est un ordre. Il finit par un point (.).", oral: "C'est un ordre. Il finit par un point." },
  question: { ecrit: "Le point d'interrogation (?) pose une question.", oral: "Le point d'interrogation sert à poser une question." },
  exclamation: { ecrit: "Le point d'exclamation (!) montre une émotion forte.", oral: "Le point d'exclamation montre une émotion forte." },
};

const NOMS_POINTS = { '.': 'le point', '?': "le point d'interrogation", '!': "le point d'exclamation" };
const estPoint = (m) => Object.prototype.hasOwnProperty.call(NOMS_POINTS, m);
const majuscule = (t) => t.charAt(0).toUpperCase() + t.slice(1);
/** Espaces insécables : jamais de « ? », « ! », « : » ou « » » seul en début de ligne. */
const nb = (t) => t.replace(/ ([:!?;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
/** Écrit une phrase complète à partir de ses briques : « Le chat dort. », « Où est mon sac ? ». */
export const ecrire = (t) => {
  const p = t[t.length - 1];
  const mots = t.slice(0, -1).join(' ');
  return p === '.' ? `${mots}.` : `${mots}\u00a0${p}`;
};

const H = 0.6; // hauteur d'une brique (m)
const P = 0.4; // profondeur
const PXM = 200; // pixels de texture par mètre
const GP = 0.3; // écart entre briques du tas
const GR = 0.1; // écart entre briques posées
const Y_PLANCHE = 0.55; // dessus de la planche de l'échafaudage
const LARGEUR_RANG = 5.8; // largeur maximale de la phrase construite
const RANGS = [{ z: 2.6, max: 4.4 }, { z: 4.4, max: 3.5 }]; // deux rangées pour le tas de briques mélangées

function arrondi(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.lineTo(x + w - r, y);
  g.quadraticCurveTo(x + w, y, x + w, y + r);
  g.lineTo(x + w, y + h - r);
  g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  g.lineTo(x + r, y + h);
  g.quadraticCurveTo(x, y + h, x, y + h - r);
  g.lineTo(x, y + r);
  g.quadraticCurveTo(x, y, x + r, y);
  g.closePath();
}

export const prefixeValide=(ordres,debut)=>ordres.some(o=>debut.length<=o.length&&debut.every((w,i)=>o[i]===w));
export function melangerPhrase(ordres,melange){const base=ordres[0];for(let i=0;i<20;i++){const m=melange(base);if(!ordres.some(o=>o.join(' ')===m.join(' ')))return m;}const m=[...base];[m[0],m[m.length-1]]=[m[m.length-1],m[0]];return m;}
export default {
  id: 'chantier-phrase',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 5.5, 10], [0, 0.8, 0]], couche: [[0, 4.6, 9.5], [0, 1.2, 0.8]] });

    // police de l'application (attendue au plus 1,5 s)
    await Promise.race([document.fonts ? document.fonts.ready.catch(() => {}) : Promise.resolve(), new Promise((r) => setTimeout(r, 1500))]);
    const famille = getComputedStyle(document.body).fontFamily || 'sans-serif';
    const fonte = (px) => `800 ${px}px ${famille}`;
    const mesure = document.createElement('canvas').getContext('2d');

    // ---------- décor du chantier
    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
    const sable = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 6.5), mat('#E9D3A1'));
    sable.rotation.set(-Math.PI / 2, 0, 0);
    sable.position.set(0, 0.005, 3.1);
    sable.receiveShadow = true;
    scene.add(sable);

    const planche = new THREE.Mesh(new THREE.BoxGeometry(6.1, 0.12, 0.7), mat('#A9743F'));
    planche.position.set(0, Y_PLANCHE - 0.06, 0);
    planche.castShadow = planche.receiveShadow = true;
    scene.add(planche);
    for (const x of [-2.5, 0, 2.5]) {
      const pied = new THREE.Mesh(new THREE.BoxGeometry(0.16, Y_PLANCHE - 0.12, 0.55), mat('#7A5230'));
      pied.position.set(x, (Y_PLANCHE - 0.12) / 2, 0);
      pied.castShadow = true;
      scene.add(pied);
    }
    for (const x of [-2.45, 2.45]) {
      const cone = new THREE.Group();
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.42), mat('#E8731A'));
      base.position.set(0, 0.025, 0);
      const corps = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.5, 20), mat('#E8731A'));
      corps.position.set(0, 0.3, 0);
      const bande = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.125, 0.09, 20), mat('#FFF8EC'));
      bande.position.set(0, 0.3, 0);
      corps.castShadow = true;
      cone.add(base, corps, bande);
      cone.position.set(x, 0, 1.4);
      scene.add(cone);
    }
    // grue au fond (formes simples)
    const grue = new THREE.Group();
    const pylone = new THREE.Mesh(new THREE.BoxGeometry(0.35, 7, 0.35), mat('#F2B33D'));
    pylone.position.set(0, 3.5, 0);
    pylone.castShadow = true;
    grue.add(pylone);
    const fleche = new THREE.Group();
    fleche.position.set(0, 7, 0);
    const bras = new THREE.Mesh(new THREE.BoxGeometry(5, 0.25, 0.25), mat('#F2B33D'));
    bras.position.set(1.6, 0, 0);
    const contre = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.5, 0.5), mat('#23324A'));
    contre.position.set(-0.8, -0.1, 0);
    const cable = new THREE.Mesh(new THREE.BoxGeometry(0.03, 2.2, 0.03), mat('#23324A'));
    cable.position.set(3.4, -1.1, 0);
    const crochet = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.3, 0.3), mat('#C8622B'));
    crochet.position.set(3.4, -2.3, 0);
    fleche.add(bras, contre, cable, crochet);
    grue.add(fleche);
    grue.position.set(-3.2, 0, -9);
    scene.add(grue);

    // Palissade de chantier en bois bicolore, caisse et plan de construction (progression réellement mise à jour).
    for(let i=0;i<17;i++){const p=new THREE.Mesh(new THREE.BoxGeometry(.38,1.12,.11),mat(i%2?'#E7BF75':'#B98647'));p.position.set(-3.2+i*.4,.56,-2.9);scene.add(p);}
    const planC=document.createElement('canvas');planC.width=640;planC.height=144;const pg=planC.getContext('2d');const ptex=new THREE.CanvasTexture(planC);ptex.colorSpace=THREE.SRGBColorSpace;
    const pplan=new THREE.Mesh(new THREE.PlaneGeometry(3.2,.72),new THREE.MeshBasicMaterial({map:ptex}));pplan.position.set(0,2.3,-2.9);scene.add(pplan);
    for(const x of [-1.25,1.25]){const piedPlan=new THREE.Mesh(new THREE.BoxGeometry(.13,2.1,.14),mat('#725334'));piedPlan.position.set(x,1.05,-3.02);scene.add(piedPlan);}
    const afficherPlan=(pose,total)=>{pg.fillStyle='#174A74';pg.fillRect(0,0,640,144);pg.fillStyle='#F1E8D6';pg.font='bold 30px sans-serif';pg.textAlign='center';pg.fillText('PLAN DE LA PHRASE',320,40);for(let i=0;i<total;i++){pg.fillStyle=i<pose?'#F2B33D':'#5C7C96';const w=560/Math.max(1,total);pg.fillRect(40+i*w,70,w-5,43);}ptex.needsUpdate=true;};afficherPlan(0,4);
    // ---------- Renardeau, le maçon, derrière l'échafaudage
    renard.groupe.position.set(0, 0, -1.9);
    renard.groupe.scale.setScalar(1.1);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    api.touchable(renard.groupe, () => {
      if (!ouvert) return;
      api.dire('Commence par le mot avec une majuscule. La ponctuation va à la fin.');indice();
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
    });
    api.boutons([]);

    // ---------- briques
    function fabriquer(mot) {
      const px = estPoint(mot) ? 96 : 66;
      mesure.font = fonte(px);
      const larg = Math.max(0.5, (mesure.measureText(mot).width + 48) / PXM);
      const c = document.createElement('canvas');
      c.width = Math.round(larg * PXM);
      c.height = Math.round(H * PXM);
      const g = c.getContext('2d');
      g.fillStyle = '#C8622B';
      g.fillRect(0, 0, c.width, c.height);
      arrondi(g, 7, 7, c.width - 14, c.height - 14, 14);
      g.fillStyle = '#FFF8EC';
      g.fill();
      g.fillStyle = '#23324A';
      g.font = fonte(px);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(mot, c.width / 2, c.height / 2 + 4);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      const cote = new THREE.MeshLambertMaterial({ color: '#D9692A' });
      const face = new THREE.MeshBasicMaterial({ map: tex });
      const geo = new THREE.BoxGeometry(larg, H, P);
      const m = new THREE.Mesh(geo, [cote, cote, cote, cote, face, cote]);
      m.castShadow = true;
      const groupe = new THREE.Group();
      groupe.add(m);
      return { mot, groupe, larg, cote, face, tex, geo, place: false, s: 1, x0: 0, y0: 0, z0: 0, yr: 0 };
    }
    const jeter = (b) => {
      api.intouchable(b.groupe);
      api.tween(b.groupe.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.3, 'sortie').then(() => {
        scene.remove(b.groupe);
        b.geo.dispose();
        b.tex.dispose();
        b.cote.dispose();
        b.face.dispose();
      });
    };

    /** Répartit les briques mélangées sur deux rangées, sans rien couper à l'écran. */
    function disposerPile(liste) {
      const largeur = (l) => l.reduce((s, b) => s + b.larg, 0) + GP * (l.length - 1);
      let k0 = 1, cout = Infinity;
      for (let k = 1; k < liste.length; k++) {
        const c = Math.max(largeur(liste.slice(0, k)) / RANGS[0].max, largeur(liste.slice(k)) / RANGS[1].max);
        if (c < cout) { cout = c; k0 = k; }
      }
      [liste.slice(0, k0), liste.slice(k0)].forEach((rang, r) => {
        const w = largeur(rang);
        const s = Math.min(1, RANGS[r].max / w);
        let x = -(w * s) / 2;
        for (const b of rang) {
          b.s = s;
          b.x0 = x + (b.larg * s) / 2;
          b.y0 = (H * s) / 2;
          b.z0 = RANGS[r].z;
          x += (b.larg + GP) * s;
        }
      });
    }

    // ---------- état de la partie
    const parGenre = (g) => api.melanger(PHRASES.filter((p) => p.genre === g));
    const recits = parGenre('recit').filter((p) => p !== PHRASES[0]);
    const tirage = [PHRASES[0], ...api.melanger([
      recits[0], parGenre('negatif')[0], parGenre('ordre')[0], parGenre('question')[0],
      parGenre('exclamation')[0], ...parGenre('deux').slice(0, 2),
    ])];

    let manche = -1, juste = 0, erreurs = 0, erreursTotal = 0;
    let ouvert = false, fini = false, complet = false;
    let phrase = null, ordres = [], briques = [], construit = [];
    let curseur = 0, echelleRang = 1, temps = 0;

    const valide = (debut) => prefixeValide(ordres,debut);
    const ecran = (v) => {
      const p = v.clone().project(camera);
      return [Math.round(((p.x + 1) / 2) * innerWidth), Math.round(((1 - p.y) / 2) * innerHeight)];
    };
    const exposer = () => {
      afficherPlan(construit.length,briques.length);
      let attendu = -1, mauvais = -1;
      briques.forEach((b, i) => {
        if (b.place) return;
        const ok = valide([...construit, b.mot]);
        if (ok && attendu < 0) attendu = i;
        if (!ok && mauvais < 0) mauvais = i;
      });
      window.__chantier = {
        ouvert, fini, complet, manche, pose: construit.length, erreurs: erreursTotal, attendu, mauvais, ordres, construit:[...construit],
        briques: briques.map((b) => { const [x, y] = ecran(b.groupe.position); return { mot: b.mot, place: b.place, x, y }; }),
      };
    };

    const QUESTION = "Remets les briques dans l'ordre.";
    const QUESTION_1 = 'Commence par le mot avec une majuscule. La ponctuation va à la fin.';

    function expliquer(mot) {
      if (estPoint(mot)) return `${majuscule(NOMS_POINTS[mot])} va tout à la fin de la phrase.`;
      if (!construit.length) {
        return mot.charAt(0) !== mot.charAt(0).toUpperCase()
          ? `« ${mot} » n'a pas de majuscule. Une phrase commence par une majuscule.`
          : 'Cherche le mot qui commence la phrase.';
      }
      let t = `Après « ${construit.join(' ')} », ce n'est pas « ${mot} ». La phrase doit avoir un sens.`;
      if (phrase.genre === 'negatif') {
        const o = ordres[0];
        const i = o.indexOf('ne');
        if (i >= 0 && o[i + 1]) t += ` Pense à « ne ${o[i + 1]} pas ».`;
      }
      return t;
    }

    function indice() {
      const b = briques.find((x) => !x.place && valide([...construit, x.mot]));
      if (!b) return;
      api.tween(b.groupe.position, { y: b.y0 + 0.45 }, 0.22, 'sortie').then(() => api.tween(b.groupe.position, { y: b.y0 }, 0.4, 'rebond'));
    }

    function toucher(b) {
      if (!ouvert || b.place || complet || fini) return;
      const essai = [...construit, b.mot];
      if (valide(essai)) {
        b.place = true;
        construit.push(b.mot);
        api.intouchable(b.groupe);
        const xr = curseur + (b.larg * echelleRang) / 2;
        curseur += (b.larg + GR) * echelleRang;
        b.yr = Y_PLANCHE + (H * echelleRang) / 2;
        const g = b.groupe;
        api.tween(g.rotation, { y: 0, z: 0 }, 0.45, 'sortie');
        api.tween(g.scale, { x: echelleRang, y: echelleRang, z: echelleRang }, 0.45, 'sortie');
        api.tween(g.position, { x: xr, z: 0 }, 0.5, 'entreeSortie');
        api.tween(g.position, { y: 1.9 }, 0.25, 'sortie').then(() => api.tween(g.position, { y: b.yr }, 0.25, 'entreeSortie'));
        hud.question(nb(manche === 0 && construit.length === 1 ? 'Bien ! Quel mot vient ensuite ?' : QUESTION));
        if (construit.length === briques.length) {
          complet = true;
          ouvert = false;
          exposer();
          api.apres(0.6, reussir);
        } else exposer();
        return;
      }
      // erreur : la brique tremble, l'erreur est expliquée, puis on continue
      erreurs++;
      erreursTotal++;
      ouvert = false;
      exposer();
      const expl = expliquer(b.mot);
      hud.bandeau('Pas encore !', '#C0392B', 1200);
      hud.question(nb(expl));
      api.dire(expl);
      api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
      b.cote.emissive.set('#7A1A10');
      api.apres(0.7, () => b.cote.emissive.set('#000000'));
      api.tween(b.groupe.rotation, { z: 0.22 }, 0.08, 'sortie').then(() => api.tween(b.groupe.rotation, { z: 0 }, 0.5, 'elastique'));
      api.apres(1.2, () => {
        if (complet || fini) return;
        ouvert = true;
        if (erreurs >= 2) indice();
        exposer();
      });
    }

    function reussir() {
      const parfaite = erreurs === 0;
      if (parfaite) hud.score(++juste);
      hud.temps((manche + 1) / MANCHES);
      hud.bandeau(parfaite ? 'Bravo !' : 'Bien joué !', '#2E8B57', 1000);
      const t = ecrire(construit);
      let ex;
      if (phrase.genre === 'deux') {
        const autre = ordres.find((o) => o.join(' ') !== construit.join(' ')) || ordres[0];
        ex = { ecrit: `On peut aussi écrire « ${ecrire(autre)} »`, oral: `Tu pouvais aussi dire : ${ecrire(autre)}` };
      } else ex = EXPLICATIONS[phrase.genre];
      hud.question(nb(`« ${t} » ${ex.ecrit}`));
      api.dire(`${parfaite ? 'Bravo !' : 'Bien joué !'} ${t} ${ex.oral}`);
      api.jouer(parfaite && manche % 2 === 0 ? 'Hop_with_Arms_Raised' : 'Agree_Gesture', { boucle: false, puis: 'Idle_11' });
      api.etinceler(new THREE.Vector3(0, 1.4, 0.4));
      briques.forEach((b, i) => api.apres(i * 0.08, () => {
        api.tween(b.groupe.position, { y: b.yr + 0.3 }, 0.18, 'sortie').then(() => api.tween(b.groupe.position, { y: b.yr }, 0.35, 'rebond'));
      }));
      api.apres(5, nouvelle);
    }

    function nouvelle() {
      manche++;
      if (manche >= MANCHES) return finir();
      for (const b of briques) jeter(b);
      phrase = tirage[manche];
      ordres = phrase.ordres.map((o) => o.split(' '));
      const mots=melangerPhrase(ordres,api.melanger);
      briques = mots.map(fabriquer);
      const total = briques.reduce((s, b) => s + b.larg, 0) + GR * (briques.length - 1);
      echelleRang = Math.min(1, LARGEUR_RANG / total);
      curseur = -(total * echelleRang) / 2;
      disposerPile(briques);
      briques.forEach((b) => {
        b.groupe.position.set(b.x0, b.y0, b.z0);
        b.groupe.rotation.set(0, (Math.random() - 0.5) * 0.3, 0);
        b.groupe.scale.setScalar(0.01);
        scene.add(b.groupe);
        api.tween(b.groupe.scale, { x: b.s, y: b.s, z: b.s }, 0.45, 'rebond');
        api.touchable(b.groupe, () => toucher(b));
      });
      construit = [];
      erreurs = 0;
      complet = false;
      api.boutons([{html:"💡 Indice",classe:"bleu texte",touche:"a",action:()=>{if(ouvert)indice();}}]);
      hud.consigne(`Phrase ${manche + 1} / ${MANCHES}`);
      hud.question(nb(manche === 0 ? QUESTION_1 : QUESTION));
      api.dire(manche === 0 ? QUESTION_1 : 'Nouvelle phrase !');
      api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' });
      exposer();
      api.apres(0.7, () => { ouvert = true; exposer(); });
    }

    function finir() {
      fini = true;
      ouvert = false;
      exposer();
      hud.question(null);
      hud.consigne('');
      api.boutons([]);
      api.jouer(juste >= 4 ? 'Victory_Cheer' : 'Motivational_Cheer');
      const etoiles = juste >= 6 ? 3 : juste >= 4 ? 2 : 1;
      api.terminer(etoiles, `${MANCHES} phrases construites, ${juste} sans erreur. Une phrase : une majuscule, un signe de ponctuation et du sens !`);
    }

    // ---------- début : l'idée de la leçon
    hud.score(0);
    hud.temps(0);
    hud.consigne('Le chantier de la phrase');
    hud.question(nb(IDEE));
    api.dire(`Le chantier de la phrase ! ${IDEE} Remets les briques dans l'ordre.`);
    exposer();
    api.apres(6, nouvelle);

    return (dt) => {
      temps += dt;
      fleche.rotation.y = Math.sin(temps * 0.25) * 0.35;
    };
  },
};
