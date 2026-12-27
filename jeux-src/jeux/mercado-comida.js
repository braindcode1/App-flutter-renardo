import { niveau, direEs, APRES } from '../langues.js';
import { decorApprentissage } from '../decor-apprentissages-studio.js';
// jeux/mercado-comida.js
// Jeu — El mercado (espagnol, leçon 190 « La comida : ce que j'aime manger »).
// Au marché, six caisses dessinées en code portent chacune un aliment (objets animés officiels pain, orange, banane,
// citron, fraise ; la pomme est l'objet officiel « pomme »), avec son nom en français sur l'étiquette.
// Le cochon ou la poule dit en espagnol ce qu'il aime (« ¡Me gusta la fresa! »). L'enfant touche la bonne caisse :
// l'aliment file dans le panier du client. Une erreur est expliquée (« No me gusta el limón » : ici, c'est le citron).
// Pas de chrono, pas de vies. La voix du téléphone est française : on lui fait lire la prononciation de la leçon.
export const ALIMENTS = [
  { id: 'pan', es: 'el pan', son: 'èl pann', fr: 'le pain', modele: 'pain' },
  { id: 'manzana', es: 'la manzana', son: 'la mann-ssa-na', fr: 'la pomme', officiel: 'pomme' },
  { id: 'naranja', es: 'la naranja', son: 'la na-rann-kha', fr: "l'orange", modele: 'orange' },
  { id: 'platano', es: 'el plátano', son: 'èl pla-ta-no', fr: 'la banane', modele: 'banane' },
  { id: 'limon', es: 'el limón', son: 'èl li-monn', fr: 'le citron', modele: 'citron' },
  { id: 'fresa', es: 'la fresa', son: 'la fré-ssa', fr: 'la fraise', modele: 'fraise' },
];
const MANCHES = 8;
const IDEE_ECRITE = 'En espagnol, « j\'aime » se dit me gusta. Et « j\'adore », c\'est ¡me encanta!';
const IDEE_DITE = "En espagnol, pour dire j'aime, on dit : mé gouss-ta. Et pour dire j'adore : mé ènn-cann-ta !";
const nb = (t) => t.replace(/ ([:!?;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
const majuscule = (t) => t.charAt(0).toUpperCase() + t.slice(1);

export function tirageMarche(melanger){
 for(let essai=0;essai<30;essai++){const l=melanger([...ALIMENTS,...melanger(ALIMENTS).slice(0,2)]);if(l.every((a,i)=>i===0||a!==l[i-1]))return l;}
 return [...ALIMENTS,ALIMENTS[0],ALIMENTS[1]];
}
export default {
  id: 'mercado-comida',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.foret(false);
    decorApprentissage(api, 'mercado-comida');
    api.cadrer({ debout: [[0, 6.2, 11.5], [0, 1.3, 0]], couche: [[0, 5, 10.5], [0, 1.7, 0]] });

    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
    const boite = (l, h, p, c) => { const m = new THREE.Mesh(new THREE.BoxGeometry(l, h, p), mat(c)); m.castShadow = true; m.receiveShadow = true; return m; };
    /** Petit panneau de texte dessiné dans un canvas. */
    const etiquette = (texte, l, h, fond = '#FFF8EC', couleur = '#23324A') => {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = Math.max(32, Math.round((512 * h) / l));
      const g = c.getContext('2d');
      g.fillStyle = fond;
      g.fillRect(0, 0, c.width, c.height);
      let px = Math.round(c.height * 0.62);
      g.font = `800 ${px}px sans-serif`;
      while (g.measureText(texte).width > c.width * 0.88 && px > 10) { px -= 4; g.font = `800 ${px}px sans-serif`; }
      g.fillStyle = couleur;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(texte, c.width / 2, c.height / 2 + px * 0.05);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return new THREE.Mesh(new THREE.PlaneGeometry(l, h), new THREE.MeshBasicMaterial({ map: t }));
    };

    // ---------- le marché : sol pavé, deux étals en gradins, auvent rayé, enseigne
    const sol = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 6.4), mat('#EAD9B0'));
    sol.rotation.x = -Math.PI / 2;
    sol.position.set(0, 0.005, 1.6);
    sol.receiveShadow = true;
    scene.add(sol);

    const HAUT_DEVANT = 0.75, HAUT_DERRIERE = 1.7;
    const Z_DEVANT = 1.1, Z_DERRIERE = 0.1;
    const tableDevant = boite(5.0, HAUT_DEVANT, 1.0, '#C98B4E');
    tableDevant.position.set(0, HAUT_DEVANT / 2, Z_DEVANT);
    const tableDerriere = boite(5.0, HAUT_DERRIERE, 1.0, '#A86F3C');
    tableDerriere.position.set(0, HAUT_DERRIERE / 2, Z_DERRIERE);
    const nappe = boite(5.05, 0.12, 1.04, '#2E8B57');
    nappe.position.set(0, HAUT_DEVANT - 0.05, Z_DEVANT);
    scene.add(tableDevant, tableDerriere, nappe);

    for (const x of [-2.65, 2.65]) {
      for (const z of [-0.6, 1.7]) {
        const poteau = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 3.7, 10), mat('#FFF8EC'));
        poteau.position.set(x, 1.85, z);
        poteau.castShadow = true;
        scene.add(poteau);
      }
    }
    const BANDES = 8;
    for (let i = 0; i < BANDES; i++) {
      const l = 5.8 / BANDES;
      const b = boite(l, 0.1, 2.7, i % 2 ? '#FFF8EC' : '#E8731A');
      b.position.set(-2.9 + l / 2 + i * l, 3.72, 0.55);
      scene.add(b);
      const frange = boite(l, 0.26, 0.05, i % 2 ? '#E8731A' : '#FFF8EC');
      frange.position.set(-2.9 + l / 2 + i * l, 3.55, 1.9);
      scene.add(frange);
    }
    const enseigne = etiquette('EL MERCADO', 2.8, 0.6, '#1F5B45', '#FFF8EC');
    enseigne.position.set(0, 4.15, 1.75);
    enseigne.rotation.x = -0.25;
    scene.add(enseigne);

    // ---------- les six caisses (cachées pour le toucher par une grande boîte invisible)
    const PLACES = [
      { x: -1.6, y: HAUT_DERRIERE, z: Z_DERRIERE }, { x: 0, y: HAUT_DERRIERE, z: Z_DERRIERE }, { x: 1.6, y: HAUT_DERRIERE, z: Z_DERRIERE },
      { x: -1.6, y: HAUT_DEVANT, z: Z_DEVANT }, { x: 0, y: HAUT_DEVANT, z: Z_DEVANT }, { x: 1.6, y: HAUT_DEVANT, z: Z_DEVANT },
    ];
    const invisible = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
    await api.chargerObjets(['pomme'], 0.5);
    const disposition = api.melanger(ALIMENTS);
    const postes = await Promise.all(PLACES.map(async (pl, i) => {
      const a = disposition[i];
      const caisse = new THREE.Group();
      const bois = '#B07A45';
      const fond = boite(1.0, 0.05, 0.7, '#8A5A33'); fond.position.y = 0.025;
      const avant = boite(1.0, 0.42, 0.05, bois); avant.position.set(0, 0.21, 0.325);
      const arriere = boite(1.0, 0.42, 0.05, bois); arriere.position.set(0, 0.21, -0.325);
      const gauche = boite(0.05, 0.42, 0.7, bois); gauche.position.set(-0.475, 0.21, 0);
      const droite = boite(0.05, 0.42, 0.7, bois); droite.position.set(0.475, 0.21, 0);
      const nom = etiquette(a.fr, 0.86, 0.3);
      nom.position.set(0, 0.22, 0.356);
      caisse.add(fond, avant, arriere, gauche, droite, nom);
      caisse.position.set(pl.x, pl.y, pl.z);
      scene.add(caisse);

      const zone = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.05, 0.8), invisible);
      zone.position.set(pl.x, pl.y + 0.52, pl.z);
      scene.add(zone);
      api.touchable(zone, () => choisir(i));

      let objet = null;
      if (a.officiel) {
        objet = api.copie(a.officiel);
        objet.position.set(pl.x, pl.y + 0.05, pl.z);
        scene.add(objet);
      } else {
        objet = await api.objet(a.modele, { taille: 0.55, position: [pl.x, pl.y + 0.05, pl.z], tourne: 0, toucher: false }).catch(() => null);
      }
      return { ...pl, a, caisse, objet };
    }));
    const posteDe = (a) => postes.findIndex((p) => p.a === a);

    // ---------- les clients : le cochon et la poule, chacun avec son panier
    const panier = (x, z) => {
      const g = new THREE.Group();
      const corps = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.32, 0.3, 24, 1, true), new THREE.MeshLambertMaterial({ color: '#B07A45', side: THREE.DoubleSide }));
      corps.position.y = 0.15;
      corps.castShadow = true;
      const fondP = new THREE.Mesh(new THREE.CircleGeometry(0.32, 24), mat('#8A5A33'));
      fondP.rotation.x = -Math.PI / 2;
      fondP.position.y = 0.01;
      const bord = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.035, 8, 32), mat('#8A5A33'));
      bord.rotation.x = Math.PI / 2;
      bord.position.y = 0.3;
      const anse = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.03, 8, 24, Math.PI), mat('#8A5A33'));
      anse.position.y = 0.3;
      g.add(corps, fondP, bord, anse);
      g.position.set(x, 0, z);
      scene.add(g);
      return { groupe: g, x, z, n: 0 };
    };
    const CLIENTS = [
      { nom: 'Le cochon', animal: 'cochon', x: -1.95, z: 3.3, panier: panier(-1.2, 4.3) },
      { nom: 'La poule', animal: 'poule', x: 1.95, z: 3.3, panier: panier(1.2, 4.3) },
    ];
    await Promise.all(CLIENTS.map(async (c) => {
      c.ami = await api.animal(c.animal, { taille: 0.85, position: [c.x, 0, c.z], tourne: 0, toucher: false }).catch(() => null);
    }));
    const anneau = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.7, 36), new THREE.MeshBasicMaterial({ color: '#F2B33D', transparent: true, opacity: 0.9 }));
    anneau.rotation.x = -Math.PI / 2;
    anneau.position.set(0, -1, 0);
    scene.add(anneau);

    // ---------- Renardeau, au milieu, aide au marché
    renard.groupe.position.set(0, 0, 3.5);
    renard.groupe.scale.setScalar(0.8);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });

    // ---------- déroulé
    // CP et CE1 : l'aide en français ; CM1 : sans la prononciation écrite ; CM2 et 6e : on écoute sans lire
    const niv = niveau(api);
    const tirage=tirageMarche(api.melanger);
    let manche = -1, juste = 0, ouvert = false, fini = false, bon = -1, client = null, demande = null, temps = 0, erreur=false;

    const exposer = () => {
      camera.updateMatrixWorld();
      window.__mercado = {
        ouvert, fini, manche, bon, erreur,
        points: postes.map((p) => {
          const v = new THREE.Vector3(p.x, p.y + 0.24, p.z).project(camera);
          return [Math.round(((v.x + 1) / 2) * innerWidth), Math.round(((1 - v.y) / 2) * innerHeight)];
        }),
      };
    };

    const redire = () => {
      if (!ouvert || !demande) return;
      direEs(api, demande.es);
      client?.ami?.jouer('Coucou');
      api.jouer('Listening_Gesture', { boucle: false, puis: 'Idle_11' });
    };
    api.touchable(renard.groupe, redire);

    /** L'aliment file de sa caisse vers le panier du client, puis y apparaît. */
    const OFFSETS = [[-0.13, -0.05], [0.14, 0.02], [0, 0.14], [0.02, -0.16]];
    const livrer = (p, c) => {
      const boule = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 10), new THREE.MeshBasicMaterial({ color: '#F2B33D' }));
      boule.position.set(p.x, p.y + 0.5, p.z);
      scene.add(boule);
      const pa = c.panier;
      api.tween(boule.position, { x: pa.x, z: pa.z }, 0.7, 'lineaire');
      api.tween(boule.position, { y: 3.0 }, 0.35, 'sortie').then(() => api.tween(boule.position, { y: 0.4 }, 0.35, 'entreeSortie'));
      api.apres(0.72, () => {
        scene.remove(boule);
        const o = OFFSETS[pa.n % OFFSETS.length];
        pa.n++;
        const x = pa.x + o[0], z = pa.z + o[1];
        api.etinceler(new THREE.Vector3(pa.x, 0.5, pa.z));
        api.tween(pa.groupe.scale, { y: 0.8 }, 0.1, 'sortie').then(() => api.tween(pa.groupe.scale, { y: 1 }, 0.4, 'elastique'));
        if (p.a.officiel) {
          const pomme = api.copie(p.a.officiel);
          pomme.scale.setScalar(0.7);
          pomme.position.set(x, 0.1, z);
          scene.add(pomme);
        } else {
          Promise.resolve(api.objet(p.a.modele, { taille: 0.34, position: [x, 0.1, z], tourne: 0, toucher: false })).catch(() => null);
        }
      });
    };

    const finir = () => {
      fini = true;
      ouvert = false;
      exposer();
      hud.question(nb(`Me gusta = j'aime. Me encanta = j'adore !`));
      hud.consigne('');
      api.boutons([]);
      anneau.position.set(0, -1, 0);
      for (const c of CLIENTS) c.ami?.jouer('Danse');
      api.jouer(juste >= MANCHES / 2 ? 'Victory_Cheer' : 'Motivational_Cheer');
      api.dire("C'est fini ! Mé gouss-ta, ça veut dire j'aime. Bravo pour tes courses !");
      const s = juste > 1 ? 's' : '';
      api.terminer(juste >= 7 ? 3 : juste >= 4 ? 2 : 1, nb(`${juste} bonne${s} réponse${s} sur ${MANCHES}. Me gusta veut dire « j'aime » !`));
    };

    const nouvelle = () => {
      manche++; erreur=false;
      if (manche >= MANCHES) return finir();
      const a = tirage[manche];
      client = CLIENTS[manche % 2];
      bon = posteDe(a);
      const adore = manche % 3 === 2;
      const debut = adore ? '¡Me encanta' : '¡Me gusta';
      const sonDebut = adore ? 'mé ènn-cann-ta' : 'mé gouss-ta';
      demande = {
        a, es: `${debut} ${a.es}!`,
        ecrit: nb(niv >= 5 ? `${client.nom} parle. Écoute bien : que veut-il ?`.replace('La poule parle. Écoute bien : que veut-il', 'La poule parle. Écoute bien : que veut-elle')
          : `${client.nom} : « ${debut} ${a.es}! »${niv === 4 ? '' : niv && niv < 3 ? ` (${a.fr})` : ` (${sonDebut} ${a.son})`}`),
        dit: `${client.nom} dit : ${sonDebut}, ${a.son} !`,
      };
      anneau.position.set(client.x, 0.02, client.z);
      hud.consigne(`Client ${manche + 1} / ${MANCHES} : touche le bon aliment`);
      hud.question(demande.ecrit);
      direEs(api, demande.es);
      client.ami?.jouer('Coucou');
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.apres(0.6, () => { ouvert = true; exposer(); });
    };

    const choisir = (i) => {
      if (!ouvert || fini || i < 0) return;
      ouvert = false;
      exposer();
      const p = postes[bon];
      const a = p.a;
      const c = client;
      direEs(api, a.es, APRES);
      hud.temps((manche + 1) / MANCHES);
      api.tween(p.caisse.position, { y: p.y + 0.3 }, 0.2, 'sortie').then(() => api.tween(p.caisse.position, { y: p.y }, 0.4, 'rebond'));
      if (i === bon) {
        if(!erreur) hud.score(++juste);
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        hud.question(nb(`${majuscule(a.es)} (${a.son}), c'est ${a.fr}. Dans le panier !`));
        api.dire(`Bravo ! ${a.son}, c'est ${a.fr}.`);
        p.objet?.jouer?.('Saut');
        c.ami?.reagir(true);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        livrer(p, c);
        api.apres(4, nouvelle);
      } else {
        const faux = postes[i];
        faux.objet?.jouer?.('Gigote');
        api.tween(faux.caisse.rotation, { z: 0.18 }, 0.1, 'sortie').then(() => api.tween(faux.caisse.rotation, { z: 0 }, 0.6, 'elastique'));
        c.ami?.reagir(false);
        hud.bandeau(`C'était ${a.fr}`, '#C0392B', 1800);
        hud.question(nb(`« No me gusta ${faux.a.es}. » Ici, c'est ${faux.a.fr}. ${majuscule(a.es)}, c'est ${a.fr} !`));
        api.dire(`Ici, c'est ${faux.a.fr} : ${faux.a.son}. Et ${a.son}, c'est ${a.fr}. Regarde le panier !`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Talk_with_Left_Hand_Raised' });
        erreur=true;api.apres(3.4,()=>{hud.question(demande.ecrit);ouvert=true;exposer();});
      }
    };

    api.boutons([{ html: '🔊 Redire', classe: 'bleu texte', action: redire, touche: ' ' }]);
    hud.vies(null);
    hud.score(0);
    hud.temps(0);
    hud.consigne('El mercado : écoute, puis touche le bon aliment.');
    hud.question(nb(IDEE_ECRITE));
    api.dire(`Bienvenue au marché ! ${IDEE_DITE}`);
    exposer();
    api.apres(6, nouvelle);

    return (dt) => {
      temps += dt;
      // l'anneau doré sous le client qui parle respire doucement
      anneau.scale.setScalar(1 + Math.sin(temps * 4) * 0.06);
    };
  },
};
