// jeux/wolf-time.js
// Jeu — What's the time, Mr Wolf? (anglais, leçon 87).
// Renardeau demande « What's the time? », le loup officiel répond une heure juste en anglais (« It's three o'clock. »).
// L'enfant touche la bonne horloge parmi 3 (dessinées en code : cadran, aiguilles, heure écrite) et Renardeau avance
// d'un pas vers le loup. À la fin, le loup crie « Dinner time! » et tout le monde court en riant : « Let's run! ».
// Pas de chrono ; une erreur est expliquée en français, puis l'anglais est rejoué (déroulé commun d'anglais.js).
import { outils, partie, cle, nb } from '../anglais.js';
import { POLICE } from '../textes.js';

const MOTS = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const FR = ['', 'une heure', 'deux heures', 'trois heures', 'quatre heures', 'cinq heures', 'six heures', 'sept heures',
  'huit heures', 'neuf heures', 'dix heures', 'onze heures', 'douze heures'];
const TOUTES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
// enregistrements présents dans assets/voix/ ; les autres phrases sont lues par la voix anglaise du téléphone
const DISPO = new Set(['en-whats-the-time', 'en-its-eight-oclock', 'en-lets-run', 'en-i-wake-up-at-7-oclock',
  'en-i-eat-lunch-at-noon', 'en-at-8-am']);
// les moments de la journée vus dans la leçon
const BONUS = {
  7: { en: "I wake up at 7 o'clock.", fr: 'Je me réveille à 7 heures.' },
  8: { en: 'At 8 a.m.', fr: "8 a.m., c'est 8 heures du matin : I go to school !" },
  12: { en: 'I eat lunch at noon.', fr: 'Je déjeune à midi.' },
};
const MANCHES = 8;
const COULEURS = ['#E8731A', '#2864B7', '#7754BC'];
const X = [-1.38, 0, 1.38];
const ZH = 5, YH = 1.25;
const DEPART = 0.3, PAS = 0.55, XR = -0.55;
const GESTES = ['Gigote', 'ClinOeil', 'Coucou'];
const IDEE = "Le loup dit l'heure en anglais. « It's eight o'clock », ça veut dire : il est huit heures !";

export default {
  id: 'wolf-time',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 5.5, 12], [0, 1.2, -2]], couche: [[0, 4.6, 12], [0, 1.4, -2]] });
    const o = await outils(api);
    api.boutons([]);
    const anglais = (texte) => { const k = cle(texte); api.ecouter(DISPO.has(k) ? k : '', texte); };

    // ---------- décor : chemin de pierres jusqu'au loup, tapis, panneau
    const cheminGeo = new THREE.PlaneGeometry(1.3, 6.2);
    cheminGeo.rotateX(-Math.PI / 2);
    const chemin = new THREE.Mesh(cheminGeo, new THREE.MeshLambertMaterial({ color: '#f1d9a7' }));
    chemin.position.set(XR, 0.01, DEPART - 2.3);
    chemin.receiveShadow = true;
    scene.add(chemin);
    const pierreGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.05, 24);
    const pierres = [];
    for (let k = 0; k <= MANCHES; k++) {
      const p = new THREE.Mesh(pierreGeo, new THREE.MeshLambertMaterial({ color: k === 0 ? '#F2B33D' : '#FFF8EC' }));
      p.position.set(XR, 0.03, DEPART - k * PAS);
      p.receiveShadow = true;
      scene.add(p);
      pierres.push(p);
    }
    const tapis = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.1, 0.08, 32), new THREE.MeshLambertMaterial({ color: '#1F5B45' }));
    tapis.position.set(0.75, 0.04, -5.5);
    tapis.receiveShadow = true;
    scene.add(tapis);
    const poteau = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.3, 10), o.mat('#8a5a33'));
    poteau.position.set(-2.0, 0.65, -5.1);
    scene.add(poteau);
    const panneau = o.etiquette(['Mr Wolf'], 1.4, 0.45, { fond: '#FFF8EC' });
    panneau.position.set(-2.0, 1.45, -5.0);
    scene.add(panneau);

    // ---------- le loup (drôle, jamais effrayant) et une table pour le dîner
    const ami = await api.animal('loup', { taille: 1.7, position: [0.75, 0, -5.5], tourne: -0.2, toucher: true });
    await api.objet('table', { taille: 0.8, position: [2.1, 0, -5.7], tourne: -0.4 });

    // ---------- trois horloges dessinées en code
    const dessinerHorloge = (cv, h) => {
      const g = cv.getContext('2d'), c = 256;
      g.clearRect(0, 0, 512, 512);
      g.fillStyle = '#FFF8EC';
      g.beginPath(); g.arc(c, c, 256, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#23324A';
      g.lineCap = 'butt';
      for (let k = 0; k < 60; k++) {
        const a = (k * Math.PI) / 30, long = k % 5 === 0, r1 = long ? 222 : 234;
        g.lineWidth = long ? 8 : 3;
        g.beginPath(); g.moveTo(c + Math.sin(a) * r1, c - Math.cos(a) * r1); g.lineTo(c + Math.sin(a) * 248, c - Math.cos(a) * 248); g.stroke();
      }
      g.fillStyle = '#23324A';
      g.font = `800 62px ${POLICE}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      for (let n = 1; n <= 12; n++) {
        const a = (n * Math.PI) / 6;
        g.fillText(String(n), c + Math.sin(a) * 182, c - Math.cos(a) * 182 + 4);
      }
      const aiguille = (a, long, larg, coul) => {
        g.strokeStyle = coul; g.lineWidth = larg; g.lineCap = 'round';
        g.beginPath(); g.moveTo(c - Math.sin(a) * 22, c + Math.cos(a) * 22); g.lineTo(c + Math.sin(a) * long, c - Math.cos(a) * long); g.stroke();
      };
      aiguille(0, 148, 14, '#2864B7'); // grande aiguille sur le 12 : heure juste
      aiguille(((h % 12) * Math.PI) / 6, 104, 26, '#E8731A'); // petite aiguille : l'heure
      g.fillStyle = '#23324A';
      g.beginPath(); g.arc(c, c, 18, 0, Math.PI * 2); g.fill();
    };
    const dessinerPlaque = (cv, h) => {
      const g = cv.getContext('2d');
      g.fillStyle = '#FFF8EC';
      g.fillRect(0, 0, cv.width, cv.height);
      g.fillStyle = '#23324A';
      g.font = `800 78px ${POLICE}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(`${h}:00`, cv.width / 2, cv.height / 2 + 4);
    };

    let jeu = null;
    const horloges = X.map((x, i) => {
      const pied = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, YH, 12), o.mat('#8a5a33'));
      pied.position.set(x, YH / 2, ZH - 0.14);
      scene.add(pied);
      const g = new THREE.Group();
      const rimGeo = new THREE.CylinderGeometry(0.6, 0.6, 0.12, 48);
      rimGeo.rotateX(Math.PI / 2);
      const rimMat = o.mat(COULEURS[i]);
      const rim = new THREE.Mesh(rimGeo, rimMat);
      rim.castShadow = true;
      const c = document.createElement('canvas');
      c.width = c.height = 512;
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      const face = new THREE.Mesh(new THREE.CircleGeometry(0.52, 48), new THREE.MeshBasicMaterial({ map: tex }));
      face.position.set(0, 0, 0.065);
      const cp = document.createElement('canvas');
      cp.width = 256; cp.height = 112;
      const texP = new THREE.CanvasTexture(cp);
      texP.colorSpace = THREE.SRGBColorSpace;
      const plaque = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.29), new THREE.MeshBasicMaterial({ map: texP }));
      plaque.position.set(0, -0.8, 0.04);
      const fond = o.boite(0.78, 0.38, 0.05, COULEURS[i]);
      fond.position.set(0, -0.8, 0);
      g.add(rim, face, fond, plaque);
      g.position.set(x, YH, ZH);
      g.rotation.set(-0.22, 0, 0);
      scene.add(g);
      api.touchable(g, () => jeu?.toucher(i));
      return { g, rimMat, fondMat: fond.material, c, tex, cp, texP, face, h: 0 };
    });
    const montrer = (ho, h) => {
      ho.h = h;
      dessinerHorloge(ho.c, h);
      ho.tex.needsUpdate = true;
      dessinerPlaque(ho.cp, h);
      ho.texP.needsUpdate = true;
    };
    horloges.forEach((ho, i) => montrer(ho, [3, 6, 9][i]));

    // ---------- Renardeau
    renard.groupe.position.set(XR, 0, DEPART);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    ami?.jouer('Coucou');

    // ---------- tirage : 8 heures différentes, dont 7, 8 et 12 (les moments de la journée de la leçon)
    const forcees = [7, 8, 12];
    const heures = api.melanger([...forcees, ...api.melanger(TOUTES.filter((x) => !forcees.includes(x))).slice(0, MANCHES - 3)]);
    let h = 0, bon = -1, choix = [], pas = 0, geste = 0;

    const ecoute = () => {
      const hh = h;
      anglais("What's the time?");
      api.apres(1.7, () => { anglais(`It's ${MOTS[hh]} o'clock.`); ami?.jouer(GESTES[geste++ % GESTES.length]); });
    };

    const avancer = async () => {
      pas++;
      api.jouer('Walking');
      await api.tween(renard.groupe.rotation, { y: Math.PI }, 0.25);
      await api.tween(renard.groupe.position, { z: DEPART - pas * PAS }, 0.8, 'entreeSortie');
      pierres[pas]?.material.color.set('#F2B33D');
      await api.tween(renard.groupe.rotation, { y: 0 }, 0.25);
    };

    const diner = async () => {
      hud.question(nb("« Dinner time! » C'est l'heure du dîner : tout le monde court en riant ! « Let's run! »"));
      anglais('Dinner time!');
      ami?.jouer('Saut');
      await api.attendre(1.6);
      anglais("Let's run!");
      api.jouer('Running');
      api.tween(renard.groupe.rotation, { y: 0 }, 0.2);
      await api.tween(renard.groupe.position, { z: DEPART }, 1.6, 'entreeSortie');
      api.jouer('Idle_11');
      ami?.jouer('FouRire');
      await api.attendre(1.2);
    };

    const points = () => {
      camera.updateMatrixWorld();
      return horloges.map((ho) => o.ecran(ho.face.getWorldPosition(new THREE.Vector3())));
    };
    Object.defineProperty(window, '__wolfTime', { configurable: true, get: () => ({ ...(window.__anglais || {}), heure: h, choix }) });

    jeu = partie(api, {
      total: MANCHES,
      titre: 'Quelle heure ?',
      idee: IDEE,
      fin: (juste, total) => `${juste} sur ${total} du premier coup ! « It's eight o'clock » : il est huit heures.`,
      manche: async (m) => {
        if (m === 0) await api.attendre(1.2);
        h = heures[m];
        choix = api.melanger([h, ...api.melanger(TOUTES.filter((x) => x !== h)).slice(0, 2)]);
        bon = choix.indexOf(h);
        horloges.forEach((ho, i) => {
          montrer(ho, choix[i]);
          ho.rimMat.color.set(COULEURS[i]);
          ho.fondMat.color.set(COULEURS[i]);
          ho.g.scale.setScalar(0.01);
          api.tween(ho.g.scale, { x: 1, y: 1, z: 1 }, 0.45, 'rebond');
        });
        await api.attendre(0.5);
        return { consigne: "« What's the time, Mr Wolf? » Écoute le loup, puis touche la bonne horloge.", ecoute };
      },
      verifier: (i) => ({
        juste: i === bon,
        fini: true,
        explication: `Le loup a dit « ${MOTS[h]} » : ${FR[h]}. Cette horloge montre ${FR[choix[i]]}. Écoute encore !`,
      }),
      bien: async (i) => {
        const ho = horloges[i];
        api.etinceler(ho.face.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.3, 0.4)));
        api.tween(ho.g.position, { y: YH + 0.25 }, 0.2).then(() => api.tween(ho.g.position, { y: YH }, 0.4, 'rebond'));
        hud.question(nb(`« It's ${MOTS[h]} o'clock. » Il est ${FR[h]} !`));
        ami?.reagir(true);
        await avancer();
      },
      mal: async (i) => {
        const ho = horloges[i];
        ho.rimMat.color.set('#9AA3AF');
        ho.fondMat.color.set('#9AA3AF');
        ami?.reagir(false);
        await api.tween(ho.g.rotation, { z: 0.22 }, 0.1);
        await api.tween(ho.g.rotation, { z: 0 }, 0.5, 'elastique');
      },
      reussie: async (m) => {
        const b = BONUS[h];
        if (b) {
          await api.attendre(0.9);
          hud.question(nb(`« ${b.en} » ${b.fr}`));
          anglais(b.en);
          await api.attendre(2.8);
        } else {
          await api.attendre(0.8);
        }
        if (m === MANCHES - 1) await diner();
      },
      points,
      bonne: () => bon,
    });

    return () => {};
  },
};
