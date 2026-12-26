// jeux/poulie-puits.js
// Jeu — La poulie du puits (technologie, leçon 290 « La poulie »).
// Un puits dessiné en code : un seau monte sans poulie, avec une poulie fixe, ou avec deux poulies dont une monte avec le seau.
// À chaque manche, Renardeau pose une question (sens de la traction, effort, longueur de corde). L'enfant répond avec de
// gros boutons. Ensuite, le seau monte : une flèche rouge montre le sens de la traction et la jauge montre l'effort.
// Pas de chrono, pas de vies. Les formes (puits, seau, roues, corde) sont des géométries three.js.
// Renardeau et le poussin sont des modèles officiels.
import { courTechnique } from '../decor-technique-studio.js';
import { materiauGrain } from '../decor-sciences-studio.js';
const QUESTIONS = [
  {
    vue: 'sans', demo: 'sans', r: 0,
    q: 'Sans poulie, dans quel sens tires-tu la corde pour monter le seau ?',
    choix: ['⬆ Vers le haut', '⬇ Vers le bas'],
    expl: 'Sans poulie, tu tires vers le haut, comme si tu soulevais le seau toi-même.',
  },
  {
    vue: 'fixe', demo: 'fixe', r: 0, option: true,
    q: "Voici une poulie. Qu'est-ce qui tourne quand on tire la corde ?",
    choix: ['La roue', 'Le puits'],
    expl: 'La poulie est une roue. La corde passe dans sa rainure et la fait tourner.',
  },
  {
    vue: 'fixe', demo: 'fixe', r: 1,
    q: 'Avec la poulie, dans quel sens tires-tu la corde ?',
    choix: ['⬆ Vers le haut', '⬇ Vers le bas'],
    expl: 'La corde passe sur la roue. Tu tires vers le bas et le seau monte !',
  },
  {
    vue: 'fixe', demo: 'fixe', r: 1,
    q: 'Avec une seule poulie, ton effort est…',
    choix: ['Plus petit', 'Pareil'],
    expl: "Une poulie seule ne rend pas le seau plus léger : l'effort est pareil. Mais tirer vers le bas, c'est plus pratique.",
  },
  {
    vue: 'palan', demo: 'palan', r: 0,
    q: 'Ici, une deuxième poulie monte avec le seau. Ton effort est…',
    choix: ['Plus petit', 'Pareil', 'Plus grand'],
    expl: 'Avec une poulie qui monte avec le seau, tu tires environ deux fois moins fort.',
  },
  {
    vue: 'palan', demo: 'palan', r: 0,
    q: 'Avec deux poulies, tu tires moins fort. Mais la corde à tirer est…',
    choix: ['Plus longue', 'Plus courte'],
    expl: 'Pour monter le seau d\'un mètre, tu tires deux mètres de corde. Moins d\'effort, mais plus de corde !',
  },
  {
    vue: 'sans', demo: 'palan', r: 2,
    q: "Le seau est très lourd. Quel montage demande le moins d'effort ?",
    choix: ['Sans poulie', '1 poulie', '2 poulies'],
    expl: "Avec deux poulies, dont une qui monte avec le seau, l'effort est deux fois plus petit.",
  },
  {
    vue: 'sans', demo: 'fixe', r: 1, option: true,
    q: 'Quel montage te fait tirer vers le bas, avec le même effort ?',
    choix: ['Sans poulie', '1 poulie', '2 poulies'],
    expl: "Une poulie seule change le sens : on tire vers le bas, avec le même effort.",
  },
  {
    vue: 'fixe', demo: 'fixe', r: 0, option: true,
    q: 'Sur un chantier, quelle machine utilise des poulies pour lever des charges ?',
    choix: ['Une grue', 'Une trottinette'],
    expl: 'Les grues utilisent des poulies et des câbles pour lever des charges très lourdes.',
  },
];
const EFFORT = {
  sans: { r: 1, txt: 'Sans poulie : effort 💪💪, vers le haut' },
  fixe: { r: 1, txt: '1 poulie : effort 💪💪, vers le bas' },
  palan: { r: 0.5, txt: '2 poulies : effort 💪, vers le bas' },
};
const IDEE = 'Une poulie est une roue où passe une corde. On tire vers le bas pour monter le seau. Avec deux poulies, on tire moins fort.';
const COULEURS = ['vert', 'bleu', 'violet'];
const mot = (c) => c.replace(/[⬆⬇]\uFE0F?\s*/g, '');

export default {
  id: 'poulie-puits',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    courTechnique(api,'puits');
    api.cadrer({ debout: [[0, 3.0, 8.6], [0.1, 2.2, 0]], couche: [[0, 2.6, 8], [0.1, 1.9, 0]] });

    const WX = -0.75, R = 0.2, HX = 0.95, HZ = 0.3, YB = 3.25;
    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });

    // ---------- le puits
    const mur = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.95, 0.8, 32), materiauGrain(THREE,'#b7b0a5','#77746c','grain',4,2));
    mur.position.set(WX, 0.4, 0);
    mur.castShadow = mur.receiveShadow = true;
    const bord = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.09, 10, 36), mat('#8C8378'));
    bord.rotation.x = Math.PI / 2;
    bord.position.set(WX, 0.8, 0);
    const fond = new THREE.Mesh(new THREE.CircleGeometry(0.82, 32), new THREE.MeshBasicMaterial({ color: '#23324A' }));
    fond.rotation.x = -Math.PI / 2;
    fond.position.set(WX, 0.805, 0);
    scene.add(mur, bord, fond);
    for (let k = 0; k < 2; k++) {
      const ligne = new THREE.Mesh(new THREE.TorusGeometry(0.93 - k * 0.02, 0.015, 6, 36), mat('#9A9186'));
      ligne.rotation.x = Math.PI / 2;
      ligne.position.set(WX, 0.27 + k * 0.27, 0);
      scene.add(ligne);
    }
    // Joints verticaux alternés des pierres, autour du puits.
    const joint=mat('#777168');
    for(let r=0;r<3;r++)for(let i=0;i<12;i++){const a=(i+r*.5)/12*2*Math.PI;const j=new THREE.Mesh(new THREE.BoxGeometry(.025,.25,.018),joint);j.position.set(WX+Math.cos(a)*.924,.135+r*.265,Math.sin(a)*.924);j.rotation.y=Math.PI/2-a;scene.add(j);}
    for (const dx of [-1.0, 1.0]) {
      const poteau = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.4, 0.16), materiauGrain(THREE,'#a77b51','#6e4b31','bois'));
      poteau.position.set(WX + dx, 1.7, 0);
      poteau.castShadow = true;
      scene.add(poteau);
    }
    const barre = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.16, 0.16), materiauGrain(THREE,'#a77b51','#6e4b31','bois'));
    barre.position.set(WX, YB, 0);
    scene.add(barre);
    for (const s of [-1, 1]) {
      const toit = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.07, 0.9), materiauGrain(THREE,'#ab6350','#753f31','grain',4,2));
      toit.position.set(WX + s * 0.565, 3.535, 0);
      toit.rotation.z = -s * 0.3;
      toit.castShadow = true;
      scene.add(toit);
    }

    // ---------- le seau (origine au fond du seau)
    const seau = new THREE.Group();
    const corps = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.24, 0.45, 24), new THREE.MeshStandardMaterial({color:'#4c7796',metalness:.4,roughness:.38}));
    corps.position.y = 0.225;
    const eau = new THREE.Mesh(new THREE.CircleGeometry(0.27, 24), new THREE.MeshBasicMaterial({ color: '#7FC8FF' }));
    eau.rotation.x = -Math.PI / 2;
    eau.position.y = 0.4;
    const anse = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.025, 6, 20, Math.PI), mat('#23324A'));
    anse.position.y = 0.45;
    const cerclage=new THREE.Mesh(new THREE.TorusGeometry(.298,.025,8,32),new THREE.MeshStandardMaterial({color:'#bcc4c3',metalness:.65,roughness:.38}));cerclage.rotation.x=Math.PI/2;cerclage.position.y=.43;
    seau.add(corps,eau,anse,cerclage);
    seau.traverse((m) => { if (m.isMesh) m.castShadow = true; });
    seau.position.set(WX, 0.05, 0);
    scene.add(seau);

    // ---------- les poulies (roue qui tourne + chape)
    const poulie = (couleur, chapeEnHaut) => {
      const g = new THREE.Group();
      const disque = new THREE.Group();
      const roue = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.1, 28), mat(couleur));
      roue.rotation.x = Math.PI / 2;
      const gorge = new THREE.Mesh(new THREE.TorusGeometry(R, 0.025, 8, 28), mat('#23324A'));
      const rayon1 = new THREE.Mesh(new THREE.BoxGeometry(R * 1.7, 0.05, 0.12), mat('#F2B33D'));
      const rayon2 = rayon1.clone();
      rayon2.rotation.z = Math.PI / 2;
      const axe = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.14, 12), mat('#23324A'));
      axe.rotation.x = Math.PI / 2;
      disque.add(roue, gorge, rayon1, rayon2, axe);
      const chape = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.4, 0.04), mat('#5B6472'));
      chape.position.set(0, chapeEnHaut ? 0.2 : -0.2, -0.08);
      g.add(disque, chape);
      g.visible = false;
      scene.add(g);
      return { g, disque };
    };
    const fixe = poulie('#7754BC', true);
    const mobile = poulie('#2E8B57', false);

    // ---------- la corde : morceaux droits et arcs sur les roues
    const matCorde = mat('#7A5230');
    const geoCorde = new THREE.CylinderGeometry(0.028, 0.028, 1, 6);
    const morceaux = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(geoCorde, matCorde); m.visible = false; scene.add(m); return m; });
    const arcHaut = new THREE.Mesh(new THREE.TorusGeometry(R + 0.01, 0.03, 6, 16, Math.PI), matCorde);
    const arcBas = new THREE.Mesh(new THREE.TorusGeometry(R + 0.01, 0.03, 6, 16, Math.PI), matCorde);
    arcBas.rotation.z = Math.PI;
    scene.add(arcHaut, arcBas);
    const HAUT = new THREE.Vector3(0, 1, 0);
    const relier = (m, a, b) => {
      const d = b.clone().sub(a);
      const L = d.length();
      m.position.copy(a).addScaledVector(d, 0.5);
      m.scale.set(1, Math.max(L, 0.001), 1);
      m.quaternion.setFromUnitVectors(HAUT, d.normalize());
      m.visible = true;
    };
    const poignee = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.34, 12), mat('#E8731A'));
    poignee.rotation.z = Math.PI / 2;
    scene.add(poignee);

    // ---------- la flèche rouge : sens et taille de l'effort
    const fleche = new THREE.Group();
    const tige = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 10), mat('#C0392B'));
    const pointe = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.26, 14), mat('#C0392B'));
    fleche.add(tige, pointe);
    fleche.visible = false;
    scene.add(fleche);
    const majFleche = (L, versHaut, h) => {
      const l = Math.max(L - 0.26, 0.01);
      tige.scale.y = l;
      tige.position.y = l / 2;
      pointe.position.y = l + 0.13;
      fleche.rotation.z = versHaut ? 0 : Math.PI;
      // la pointe arrive à la poignée
      fleche.position.set(h.x + 0.27, versHaut ? h.y - L : h.y + L, h.z + 0.05);
      fleche.visible = L > 0.06;
    };

    // ---------- état du montage
    let mode = 'fixe', demoActif = false;
    const prog = { t: 0 };
    const montage = (m, t) => {
      const by = 0.05 + 1.1 * t;
      seau.position.y = by;
      const A = new THREE.Vector3(WX, by + 0.73, 0);
      for (const s of morceaux) s.visible = false;
      arcHaut.visible = arcBas.visible = false;
      fixe.g.visible = mobile.g.visible = false;
      let H;
      if (m === 'sans') {
        H = new THREE.Vector3(WX, A.y + 0.9, 0);
        relier(morceaux[0], A, H);
      } else if (m === 'fixe') {
        const F = new THREE.Vector3(WX + R, 2.85, 0);
        fixe.g.visible = true;
        fixe.g.position.copy(F);
        fixe.disque.rotation.z = -1.1 * t / R;
        arcHaut.visible = true;
        arcHaut.position.copy(F);
        H = new THREE.Vector3(HX, 2.5 - 1.1 * t, HZ);
        relier(morceaux[0], A, new THREE.Vector3(WX, 2.85, 0));
        relier(morceaux[1], new THREE.Vector3(F.x + R, 2.85, 0), H);
      } else {
        const M = new THREE.Vector3(WX, A.y + 0.25, 0);
        const F = new THREE.Vector3(WX + 2 * R, 2.85, 0);
        mobile.g.visible = fixe.g.visible = true;
        mobile.g.position.copy(M);
        mobile.disque.rotation.z = 1.1 * t / R;
        fixe.g.position.copy(F);
        fixe.disque.rotation.z = -2.2 * t / R;
        arcHaut.visible = arcBas.visible = true;
        arcHaut.position.copy(F);
        arcBas.position.copy(M);
        H = new THREE.Vector3(HX, 2.6 - 2.2 * t, HZ);
        relier(morceaux[0], A, M);
        relier(morceaux[1], new THREE.Vector3(WX - R, YB - 0.07, 0), new THREE.Vector3(WX - R, M.y, 0));
        relier(morceaux[2], new THREE.Vector3(WX + R, M.y, 0), new THREE.Vector3(WX + R, 2.85, 0));
        relier(morceaux[3], new THREE.Vector3(F.x + R, 2.85, 0), H);
      }
      poignee.position.copy(H);
      if (demoActif) {
        const e = EFFORT[m];
        majFleche(e.r * 0.95 * Math.min(1, t * 3), m === 'sans', H);
        // La jauge représente l'effort requis, pas la progression du seau.
        hud.jauge(e.txt, e.r);
      } else {
        fleche.visible = false;
      }
    };

    const demo = async (m) => {
      mode = m;
      prog.t = 0;
      demoActif = true;
      await api.tween(prog, { t: 1 }, 2, 'entreeSortie');
    };

    // ---------- Renardeau et un compagnon
    renard.groupe.position.set(1.8, 0, 0.3);
    renard.groupe.scale.setScalar(0.9);
    renard.groupe.rotation.y = -0.35;
    const ami = await api.animal('poussin', { taille: 0.42, position: [0.3, 0, 1.6], tourne: -0.3, toucher: true });
    api.boutons([]);

    // ---------- manches
    const options = QUESTIONS.map((q, i) => (q.option ? i : -1)).filter((i) => i >= 0);
    const retire = options[api.hasard(options.length)];
    const tirage = QUESTIONS.filter((_, i) => i !== retire);
    const MANCHES = tirage.length;
    let manche = -1, juste = 0, ouvert = false, bon = -1, nChoix = 0;

    const exposer = () => { window.__poulie = { ouvert, manche, bon, n: nChoix, fini: manche >= MANCHES }; };
    api.touchable(renard.groupe, () => { if (ouvert) { api.dire(tirage[manche].q); api.jouer('Talk_with_Right_Hand_Open'); } });

    const finir = () => {
      ouvert = false;
      demoActif = false;
      exposer();
      api.boutons([]);
      hud.question(null);
      hud.jauge(null);
      hud.consigne('');
      const bien = juste >= 5;
      api.jouer(bien ? 'Victory_Cheer' : 'Motivational_Cheer');
      if (bien) ami?.jouer('Danse');
      const s = juste > 1 ? 's' : '';
      const phrase = `${juste} bonne${s} réponse${s} sur ${MANCHES}. Une poulie change le sens de l'effort, et deux poulies le rendent plus petit !`;
      api.dire(phrase);
      api.terminer(juste >= 7 ? 3 : juste >= 4 ? 2 : 1, phrase);
    };

    const nouvelle = () => {
      manche++;
      if (manche >= MANCHES) return finir();
      const q = tirage[manche];
      demoActif = false;
      hud.jauge(null);
      mode = q.vue;
      prog.t = 0;
      bon = q.r;
      nChoix = q.choix.length;
      hud.consigne(`Question ${manche + 1} / ${MANCHES} — touche la bonne réponse`);
      hud.question(q.q);
      api.dire(q.q);
      api.jouer('Talk_with_Hands_Open');
      api.apres(3.5, () => { if (ouvert) api.jouer('Idle_11'); });
      api.boutons(q.choix.map((c, i) => ({ html: c, classe: `${COULEURS[i]} texte`, action: () => repondre(i) })));
      exposer();
      api.apres(0.5, () => { ouvert = true; exposer(); });
    };

    const repondre = async (i) => {
      if (!ouvert) return;
      ouvert = false;
      exposer();
      api.boutons([]);
      const q = tirage[manche];
      hud.temps((manche + 1) / MANCHES);
      const ok = i === q.r;
      hud.question(q.expl);
      if (ok) {
        hud.score(++juste);
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        api.dire(`Bravo ! ${q.expl}`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        ami?.reagir(true);
      } else {
        const bonne = mot(q.choix[q.r]);
        hud.bandeau(`C'était : ${bonne}`, '#C0392B', 2200);
        api.dire(`Pas tout à fait. La bonne réponse : ${bonne}. ${q.expl}`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        ami?.reagir(false);
      }
      await demo(q.demo);
      if (ok) api.etinceler(new THREE.Vector3(WX, seau.position.y + 0.6, 0.4));
      api.apres(ok ? 4 : 5.5, nouvelle);
    };

    // ---------- présentation
    hud.consigne('Écoute, puis touche la bonne réponse.');
    hud.question(IDEE);
    hud.temps(0);
    hud.score(0);
    api.dire(`La poulie ! ${IDEE}`);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Talk_with_Hands_Open' });
    montage(mode, 0);
    exposer();
    api.apres(1.5, () => demo('fixe'));
    api.apres(7.5, nouvelle);

    return () => {
      montage(mode, prog.t);
    };
  },
};
