// Jeu — Devine ce que je décris : bien décrire pour être compris (l'idée du « prompt »).
// Renardeau décrit un objet en une phrase ; l'enfant touche le bon objet parmi trois.
import { matiere, solPrairie, eclairage, anneau as anneauDecorBrut, pastille } from './decor-studio-store.js';

const OBJETS = {
  papillon: { le: 'le papillon', phrase: "Je vole et j'ai de grandes ailes." },
  poisson: { le: 'le poisson', phrase: "Je nage dans l'eau." },
  voiture: { le: 'la voiture', phrase: "J'ai des roues et je roule." },
  crayon: { le: 'le crayon', phrase: 'Je sers à écrire et à dessiner.' },
  pomme: { le: 'la pomme', phrase: 'Je suis un fruit, on me croque.' },
  lampion: { le: 'le lampion', phrase: 'Je donne de la lumière pour la fête.' },
  coccinelle: { le: 'la coccinelle', phrase: 'Je suis un petit insecte à points.' },
  bille: { le: 'la bille', phrase: 'Je suis ronde et je roule dans la cour de récré.' },
  crepe: { le: 'la crêpe', phrase: 'On me fait sauter dans la poêle.' },
  gobelet: { le: 'le gobelet', phrase: 'On boit dedans.' },
  bonbon: { le: 'le bonbon', phrase: 'Je suis sucré, dans un papier brillant.' },
  champignon: { le: 'le champignon', phrase: 'Je pousse dans la forêt, avec un chapeau.' },
  domino: { le: 'le domino', phrase: "J'ai des points et on joue avec moi." },
};
// Table d'incompatibilités : pour l'objet décrit (clé), les objets qu'on ne propose JAMAIS à côté de lui,
// parce que sa phrase pourrait aussi les désigner (même en partie).
const INCOMPATIBLES = {
  papillon: ['coccinelle'], // elle vole aussi, elle a des ailes
  poisson: [],
  voiture: ['bille'], // elle roule aussi
  crayon: [],
  pomme: ['bonbon', 'crepe', 'champignon'], // on les croque aussi ; le champignon pousse comme un fruit
  lampion: ['bonbon'], // lui aussi est « pour la fête »
  coccinelle: ['domino', 'papillon'], // des points ; un autre insecte
  bille: ['voiture', 'pomme', 'crepe', 'bonbon', 'domino'], // roule ; ronds ; jeu de la cour de récré
  crepe: ['champignon', 'poisson', 'pomme'], // on les cuit aussi à la poêle
  gobelet: [],
  bonbon: ['pomme', 'crepe'], // sucrées aussi
  champignon: ['pomme'], // elle pousse aussi (sur un arbre)
  domino: ['coccinelle', 'bille', 'voiture'], // des points ; des jouets
};
const NOMS = Object.keys(OBJETS);
const MANCHES = 8;

export default {
  id: 'devinette',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    await api.chargerObjets(NOMS, 1.05);
    api.foret(false);
    solPrairie(api,'#819E68');
    eclairage(api,{ciel:'#D9E7F5',sol:'#C3CB9D',soleil:'#FFF0D6',amb:1.04,key:1.58});
    // Salon de découverte de l'école : tapis tissé, plateforme de bois et bordures laiton.
    const tapisMusee = new THREE.Mesh(new THREE.CircleGeometry(3.55,48),matiere(THREE,'#CAD6BB','tissu',[7,7]));
    tapisMusee.rotation.x=-Math.PI/2;tapisMusee.position.set(0,.012,.6);tapisMusee.receiveShadow=true;scene.add(tapisMusee);
    const bordMusee=anneauDecorBrut(THREE,3.38,.025,'#C6A15F',.025,.18);bordMusee.position.z=.6;scene.add(bordMusee);

    api.cadrer({ debout: [[0, 5.0, 11], [0, 2.35, 0]], couche: [[0, 3.4, 8.2], [0, 1.5, 0]] });
    // une petite estrade dessinée en code : Renardeau reste visible derrière l'objet du milieu
    const EST = 0.85;
    const estrade = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.1, EST, 28), matiere(THREE,'#355E4B','bois',[3,1]));
    estrade.position.set(0, EST / 2, -1.5);
    estrade.castShadow = estrade.receiveShadow = true;
    const tapis = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.04, 28), matiere(THREE,'#BD7E45','tissu',[5,5]));
    tapis.position.set(0, EST + 0.02, -1.5);
    tapis.receiveShadow = true;
    scene.add(estrade, tapis);
    const bordEstrade=anneauDecorBrut(THREE,.96,.035,'#D6B566',EST+.018,.25);bordEstrade.position.z=-1.5;scene.add(bordEstrade);
    renard.groupe.position.set(0, EST + 0.04, -1.5);
    renard.groupe.scale.setScalar(1.15);
    api.jouer('Wave_One_Hand');

    // trois socles de couleur dessinés en code (charte : bleu, or, violet)
    const X = [-1.75, 0, 1.75], Z = 1.6, H = 0.5;
    const anneauDecor=(r,e,c,y)=>anneauDecorBrut(THREE,r,e,c,y,.25);
    const socles = X.map((x, i) => {
      const g = new THREE.Group();
      const pied = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.8, H, 28), matiere(THREE,['#2864B7','#C99D45','#7754BC'][i],'bois',[2,1],.58));
      pied.position.y = H / 2;
      pied.castShadow = pied.receiveShadow = true;
      const dessus = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.64, 0.04, 28), matiere(THREE,'#FFF1D8','pierre',[2,2],.72));
      dessus.position.y = H + 0.02;
      dessus.receiveShadow = true;
      // anneau qui s'allume pour montrer le bon objet
      const anneau = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.07, 10, 36), new THREE.MeshBasicMaterial({ color: '#2E8B57' }));
      anneau.rotation.x = Math.PI / 2;
      anneau.position.y = H + 0.03;
      anneau.visible = false;
      const haut=anneauDecor(.70,.032,'#E7BF72',H);
      const bas=anneauDecor(.79,.032,'#C8A56B',.055);
      const chiffre=pastille(api,String(i+1),.43,.27,'#23324A','#FFF8EC');
      chiffre.position.set(0,H*.46,.735);
      g.add(pied,dessus,anneau,haut,bas,chiffre);

      g.position.set(x, 0, Z);
      scene.add(g);
      api.touchable(g,()=>choisir(i));
      return { g, anneau };
    });

    hud.consigne('Écoute bien, puis touche le bon objet.');
    hud.temps(0);
    api.dire('Devine ce que je décris ! Plus on décrit avec précision, mieux une machine comprend ce qu\'on lui demande.');

    const cibles = api.melanger(NOMS).slice(0, MANCHES);
    let manche = -1, juste = 0, ouvert = false, bon = -1, phrase = '';
    let poses = []; // les trois objets de la manche

    const exposer = () => {
      // pour le scénario de test : où toucher, et quel est le bon objet
      window.__devinette = {
        ouvert, bon, manche,
        points: X.map((x) => {
          const p = new THREE.Vector3(x, H + 0.5, Z).project(camera);
          return [Math.round((p.x + 1) / 2 * innerWidth), Math.round((1 - p.y) / 2 * innerHeight)];
        }),
      };
    };

    const finir = () => {
      hud.question(null);
      hud.consigne('');
      api.boutons([]);
      api.jouer(juste >= 5 ? 'Victory_Cheer' : 'Motivational_Cheer');
      const s = juste > 1 ? 's' : '';
      api.terminer(juste >= 7 ? 3 : juste >= 5 ? 2 : 1, `${juste} objet${s} trouvé${s} du premier coup sur ${MANCHES}. Plus on décrit avec précision, mieux la machine comprend !`);
    };

    const nouvelle = async () => {
      // on range les objets de la manche d'avant
      const anciens = poses;
      poses = [];
      for (const o of anciens) { api.intouchable(o); api.tween(o.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.25, 'entreeSortie').then(() => scene.remove(o)); }
      for (const s of socles) {s.anneau.visible=false;s.anneau.material.color.set('#2E8B57');}
      manche++;
      if (manche >= MANCHES) return finir();
      if (anciens.length) await api.attendre(0.3);
      const cible = cibles[manche];
      const autres = api.melanger(NOMS.filter((n) => n !== cible && !INCOMPATIBLES[cible].includes(n))).slice(0, 2);
      const trio = api.melanger([cible, ...autres]);
      bon = trio.indexOf(cible);
      phrase = OBJETS[cible].phrase;
      poses = trio.map((nom, i) => {
        const o = api.copie(nom);
        o.position.set(X[i], H + 0.04, Z);
        o.scale.setScalar(0.01);
        scene.add(o);
        api.tween(o.scale, { x: 1, y: 1, z: 1 }, 0.45 + i * 0.1, 'rebond');
        api.touchable(o, () => choisir(i));
        return o;
      });
      hud.consigne(`Objet ${manche + 1} / ${MANCHES} — touche le bon objet`);
      hud.question(`«\u00a0${phrase}\u00a0»`);
      api.dire(phrase);
      api.jouer('Talk_with_Hands_Open');
      ouvert = true;
      exposer();
    };

    const choisir = (i) => {
      if (!ouvert) return;
      ouvert = false;
      exposer();
      const cible = cibles[manche];
      const o = poses[bon];
      hud.temps((manche + 1) / MANCHES);
      socles[bon].anneau.visible = true;
      if(i!==bon){socles[i].anneau.visible=true;socles[i].anneau.material.color.set('#C0392B');}
      // le bon objet saute, les deux autres se font petits
      api.tween(o.position, { y: H + 0.55 }, 0.25, 'sortie').then(() => api.tween(o.position, { y: H + 0.04 }, 0.35, 'rebond'));
      poses.forEach((p, k) => { if (k !== bon) api.tween(p.scale, { x: 0.55, y: 0.55, z: 0.55 }, 0.3, 'entreeSortie'); });
      if (i === bon) {
        hud.score(++juste);
        api.etinceler(new THREE.Vector3(X[bon], H + 0.8, Z));
        hud.bandeau('Bravo !', '#2E8B57', 900);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        api.apres(1.5, nouvelle);
      } else {
        // l'erreur est expliquée : on montre le bon objet et on redit la phrase
        const explication = `${phrase.replace(/\.$/, '')}\u00a0: c'était ${OBJETS[cible].le}.`;
        hud.question(explication);
        hud.bandeau(`C'était ${OBJETS[cible].le}`, '#C0392B', 1800);
        api.dire(explication);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        api.apres(3.6, nouvelle);
      }
    };

    const bouton = () => api.boutons([{ html: '🔊', classe: 'bleu', action: () => { if (ouvert) { api.dire(phrase); api.jouer('Talk_with_Hands_Open'); } }, touche: ' ' }, ...X.map((_,i)=>({html:String(i+1),classe:['bleu','or','violet'][i],action:()=>choisir(i),touche:String(i+1)}))]);
    bouton();
    exposer();
    // on laisse à Renardeau le temps de dire l'idée du jeu avant la première devinette
    api.apres(3.2, nouvelle);

    return (dt) => {
      for (const o of poses) o.rotation.y += dt * 0.7;
    };
  },
};
