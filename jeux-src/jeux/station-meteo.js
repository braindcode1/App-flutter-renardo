// jeux/station-meteo.js
// Jeu — La station météo (Terre et espace, leçon 326).
// Trois instruments dessinés en code : thermomètre (à l'ombre sous son petit toit), pluviomètre, girouette.
// Chaque jour, à 8 h, l'enfant choisit l'instrument utile, puis la caméra s'approche et il lit la mesure.
// Toutes les réponses sont calculées par le code. Une erreur est toujours expliquée. Pas de chrono, pas de vies.
import { decorMeteo } from '../decor-exploration-studio.js';
const MANCHES = 6;
const JOURS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
const IDEE = "Pour décrire le temps qu'il fait, on utilise des instruments de mesure. Chaque jour, à la même heure, on relève les mesures.";

const INSTRUMENTS = [
  { id: 'thermo', nom: 'le thermomètre', bouton: 'Thermomètre', classe: 'texte', mesure: "la température de l'air", oui: "Oui, le thermomètre ! On le place à l'ombre, sous son petit toit." },
  { id: 'pluvio', nom: 'le pluviomètre', bouton: 'Pluviomètre', classe: 'bleu texte', mesure: 'la pluie tombée', oui: 'Oui, le pluviomètre ! Il recueille la pluie.' },
  { id: 'girouette', nom: 'la girouette', bouton: 'Girouette', classe: 'vert texte', mesure: 'la direction du vent', oui: "Oui, la girouette ! L'anémomètre, lui, mesure la vitesse du vent." },
];
const QUESTIONS = {
  thermo: ['Fait-il chaud ou froid ce matin ?', "On veut connaître la température de l'air."],
  pluvio: ['Combien de pluie est tombée cette nuit ?', 'On veut mesurer la hauteur de pluie.'],
  girouette: ["D'où vient le vent ce matin ?", 'On veut connaître la direction du vent.'],
};
const LIRE = {
  thermo: 'Lis le thermomètre. Quelle est la température ?',
  pluvio: "Lis le pluviomètre. Quelle hauteur d'eau, en millimètres ?",
  girouette: "La flèche montre d'où vient le vent. Vers quelle lettre pointe-t-elle ?",
};
// angle : rotation de la flèche autour de y (0 = vers l'est, +x ; le nord est au fond, -z)
const VENTS = [
  { l: 'N', nom: 'Nord', de: 'du nord', angle: Math.PI / 2, pos: [0, -0.9] },
  { l: 'E', nom: 'Est', de: "de l'est", angle: 0, pos: [0.9, 0] },
  { l: 'S', nom: 'Sud', de: 'du sud', angle: -Math.PI / 2, pos: [0, 0.9] },
  { l: 'O', nom: 'Ouest', de: "de l'ouest", angle: Math.PI, pos: [-0.9, 0] },
];
const TAU = Math.PI * 2;
const majuscule = (s) => s[0].toUpperCase() + s.slice(1);

// thermomètre : planche de 1,2 m à 3,0 m ; 0 °C à 1,55 m, 4 cm par degré
const T_HAUT = 3.0, T0 = 1.55, TK = 0.04, T_BASE = 1.40;
const niveauT = (v) => T0 + v * TK;
// pluviomètre : échelle de 0,98 m à 2,08 m ; 0 mm à 1,02 m, 3,1 cm par millimètre
const P_HAUT = 2.08, P0 = 1.02, PK = 0.031;

const VUE_G = { px: 0, py: 3.2, pz: 12, tx: 0, ty: 2.2, tz: 0 };
const VUES = {
  thermo: { px: -2.2, py: 2.4, pz: 2.0, tx: -2.2, ty: 2.4, tz: -1 },
  pluvio: { px: 0, py: 1.85, pz: 1.4, tx: 0, ty: 1.85, tz: -1 },
  girouette: { px: 2.2, py: 5.65, pz: 2.3, tx: 2.2, ty: 3.0, tz: -1.2 },
};

export default {
  id: 'station-meteo',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    decorMeteo(api);
    api.cadrer({ debout: [[0, 3.2, 12], [0, 2.2, 0]], couche: [[0, 3.2, 12], [0, 2.2, 0]] });
    const vue = { ...VUE_G };

    // ---------- outils de dessin
    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
    const bloc = (geo, m, x, y, z, parent) => {
      const o = new THREE.Mesh(geo, typeof m === 'string' ? mat(m) : m);
      o.position.set(x, y, z);
      o.castShadow = true;
      o.receiveShadow = true;
      parent.add(o);
      return o;
    };
    const texture = (l, h, dessin) => {
      const c = document.createElement('canvas');
      c.width = l;
      c.height = h;
      dessin(c.getContext('2d'));
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      return t;
    };
    const geoBase = (r) => new THREE.CylinderGeometry(r, r, 1, 20).translate(0, 0.5, 0);
    const verre = new THREE.MeshLambertMaterial({ color: '#ffffff', transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide });

    // ---------- sol de la station et barrière du fond
    const gravier = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 3.4), mat('#E3D3B0'));
    gravier.rotation.x = -Math.PI / 2;
    gravier.position.set(0, 0.015, -1);
    gravier.receiveShadow = true;
    scene.add(gravier);
    const barriere = new THREE.Group();
    for (let i = 0; i < 17; i++) bloc(new THREE.BoxGeometry(0.1, 0.6, 0.05), '#FFFFFF', -3.2 + i * 0.4, 0.3, -2.7, barriere);
    bloc(new THREE.BoxGeometry(6.6, 0.07, 0.04), '#FFFFFF', 0, 0.42, -2.66, barriere);
    scene.add(barriere);

    // ---------- thermomètre, sur sa planche, à l'ombre d'un petit toit
    const planche = texture(280, 720, (g) => {
      g.fillStyle = '#FFF8EC';
      g.fillRect(0, 0, 280, 720);
      g.textBaseline = 'middle';
      g.textAlign = 'left';
      for (let t = 0; t <= 30; t++) {
        const y = (T_HAUT - niveauT(t)) * 400;
        const major = t % 5 === 0;
        const c = t === 0 ? '#2864B7' : '#23324A';
        g.strokeStyle = c;
        g.lineWidth = major ? 5 : 2;
        g.beginPath();
        g.moveTo(125, y);
        g.lineTo(major ? 168 : 148, y);
        g.stroke();
        if (major) {
          g.fillStyle = c;
          g.font = 'bold 42px sans-serif';
          g.fillText(String(t), 176, y + 2);
        }
      }
      g.fillStyle = '#C0392B';
      g.font = 'bold 46px sans-serif';
      g.textAlign = 'center';
      g.fillText('°C', 140, 46);
    });
    const gT = new THREE.Group();
    gT.position.set(-2.2, 0, -1);
    bloc(new THREE.BoxGeometry(0.12, 1.25, 0.12), '#8A5A33', 0, 0.62, -0.02, gT);
    bloc(new THREE.BoxGeometry(0.8, 1.9, 0.06), '#FFFFFF', 0, 2.1, -0.02, gT);
    const vueT = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1.8), new THREE.MeshBasicMaterial({ map: planche }));
    vueT.position.set(0, 2.1, 0.015);
    gT.add(vueT);
    const toit = bloc(new THREE.BoxGeometry(1.0, 0.08, 0.6), '#E8731A', 0, 3.12, 0.12, gT);
    toit.rotation.x = 0.18;
    bloc(new THREE.CylinderGeometry(0.045, 0.045, 1.45, 16), verre, -0.1, 2.125, 0.07, gT).castShadow = false;
    bloc(new THREE.SphereGeometry(0.075, 20, 14), '#C0392B', -0.1, 1.37, 0.07, gT);
    const liquide = bloc(geoBase(0.028), '#C0392B', -0.1, T_BASE, 0.07, gT);
    liquide.scale.set(1, niveauT(10) - T_BASE, 1);
    scene.add(gT);

    // ---------- pluviomètre : entonnoir, tube gradué en millimètres
    const echelle = texture(136, 440, (g) => {
      g.fillStyle = '#FFF8EC';
      g.fillRect(0, 0, 136, 440);
      g.textBaseline = 'middle';
      g.textAlign = 'left';
      g.strokeStyle = g.fillStyle = '#23324A';
      for (let mm = 0; mm <= 30; mm++) {
        const y = (P_HAUT - (P0 + mm * PK)) * 400;
        const major = mm % 5 === 0;
        g.lineWidth = major ? 5 : 2;
        g.beginPath();
        g.moveTo(0, y);
        g.lineTo(major ? 38 : 20, y);
        g.stroke();
        if (major) {
          g.font = 'bold 36px sans-serif';
          g.fillText(String(mm), 46, y + 2);
        }
      }
      g.fillStyle = '#2864B7';
      g.font = 'bold 28px sans-serif';
      g.textAlign = 'center';
      g.fillText('mm', 68, 20);
    });
    const gP = new THREE.Group();
    gP.position.set(0, 0, -1);
    bloc(new THREE.CylinderGeometry(0.05, 0.06, 1.0, 16), '#9AA3AF', 0, 0.5, 0, gP);
    bloc(new THREE.CylinderGeometry(0.17, 0.17, 0.04, 24), '#23324A', 0, 1.0, 0, gP);
    bloc(new THREE.CylinderGeometry(0.13, 0.13, 1.0, 32, 1, true), verre, 0, 1.52, 0, gP).castShadow = false;
    bloc(new THREE.CylinderGeometry(0.3, 0.13, 0.25, 32, 1, true), new THREE.MeshLambertMaterial({ color: '#2864B7', side: THREE.DoubleSide }), 0, 2.145, 0, gP);
    const eau = bloc(geoBase(0.118), '#4F8FE0', 0, P0, 0, gP);
    eau.scale.set(1, 0.001, 1);
    const vueP = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 1.1), new THREE.MeshBasicMaterial({ map: echelle }));
    vueP.position.set(0.31, P_HAUT - 0.55, 0);
    gP.add(vueP);
    scene.add(gP);

    // ---------- girouette : mât, croix des points cardinaux, flèche qui tourne
    const gG = new THREE.Group();
    gG.position.set(2.2, 0, -1);
    bloc(new THREE.BoxGeometry(0.3, 0.12, 0.3), '#9AA3AF', 0, 0.06, 0, gG);
    bloc(new THREE.CylinderGeometry(0.04, 0.05, 2.9, 12), '#23324A', 0, 1.45, 0, gG);
    bloc(new THREE.BoxGeometry(1.8, 0.04, 0.04), '#23324A', 0, 2.45, 0, gG);
    bloc(new THREE.BoxGeometry(0.04, 0.04, 1.8), '#23324A', 0, 2.45, 0, gG);
    const lettres = VENTS.map((v) => {
      bloc(new THREE.CylinderGeometry(0.015, 0.015, 0.16, 8), '#23324A', v.pos[0], 2.53, v.pos[1], gG);
      const t = texture(128, 128, (g) => {
        g.fillStyle = '#FFF8EC';
        g.beginPath();
        g.arc(64, 64, 58, 0, TAU);
        g.fill();
        g.lineWidth = 7;
        g.strokeStyle = '#23324A';
        g.stroke();
        g.fillStyle = v.l === 'N' ? '#C0392B' : '#23324A';
        g.font = 'bold 80px sans-serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(v.l, 64, 69);
      });
      const p = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.3), new THREE.MeshBasicMaterial({ map: t, transparent: true }));
      p.position.set(v.pos[0], 2.75, v.pos[1]);
      gG.add(p);
      return p;
    });
    const fleche = new THREE.Group();
    fleche.position.set(0, 2.75, 0);
    bloc(new THREE.BoxGeometry(0.7, 0.05, 0.05), '#E8731A', -0.1, 0, 0, fleche);
    bloc(new THREE.ConeGeometry(0.11, 0.24, 16).rotateZ(-Math.PI / 2), '#C0392B', 0.37, 0, 0, fleche);
    bloc(new THREE.BoxGeometry(0.28, 0.24, 0.02), '#F2B33D', -0.5, 0, 0, fleche);
    gG.add(fleche);
    bloc(new THREE.SphereGeometry(0.06, 14, 10), '#F2B33D', 0, 2.93, 0, gG);
    fleche.rotation.set(0, 0.7, 0);
    scene.add(gG);

    const groupes = [gT, gP, gG];
    const HAUTS = [new THREE.Vector3(-2.2, 3.3, -0.6), new THREE.Vector3(0, 2.4, -0.6), new THREE.Vector3(2.2, 3.1, -0.6)];

    // ---------- Renardeau et un petit nuage compagnon (décor)
    renard.groupe.position.set(-1.1, 0, 3.6);
    renard.groupe.scale.setScalar(0.8);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    let nuage = null;
    try { nuage = await api.objet('nuage', { taille: 1.0, position: [-0.9, 3.9, -5] }); } catch (e) { nuage = null; }

    // Carnet de relevés réel : chaque mesure est conservée et visible au retour à la vue générale.
    const relevés=Array(MANCHES).fill('—');
    const carnet=document.createElement('canvas');carnet.width=768;carnet.height=280;
    const cv=carnet.getContext('2d'),ct=new THREE.CanvasTexture(carnet);ct.colorSpace=THREE.SRGBColorSpace;
    const dessinerCarnet=()=>{
      cv.fillStyle='#F9F3DF';cv.fillRect(0,0,768,280);cv.strokeStyle='#6C8E92';cv.lineWidth=8;cv.strokeRect(4,4,760,272);
      cv.fillStyle='#355D68';cv.textAlign='center';cv.textBaseline='middle';cv.font='bold 34px sans-serif';cv.fillText('CARNET DES RELEVÉS · 8 H',384,36);
      for(let i=0;i<6;i++){const x=18+(i%3)*246,y=68+Math.floor(i/3)*99;cv.fillStyle=relevés[i]==='—'?'#D8E0C9':'#B7D7CA';cv.fillRect(x,y,238,88);cv.fillStyle='#294F59';cv.font='bold 23px sans-serif';cv.fillText(JOURS[i],x+119,y+21);cv.font='bold 36px sans-serif';cv.fillText(relevés[i],x+119,y+59);}
      ct.needsUpdate=true;
    };
    dessinerCarnet();
    const carnet3D=new THREE.Mesh(new THREE.PlaneGeometry(5.35,1.78),new THREE.MeshBasicMaterial({map:ct}));carnet3D.position.set(0,4.72,-3.15);scene.add(carnet3D);

    // ---------- la partie : 6 jours, 2 instruments de chaque sorte, jamais deux fois de suite
    let types = [];
    for (let k = 0; k < 60; k++) {
      types = api.melanger(['thermo', 'thermo', 'pluvio', 'pluvio', 'girouette', 'girouette']);
      if (types.every((x, i) => i === 0 || x !== types[i - 1])) break;
    }
    // un jour froid et un jour plus chaud, pour comparer
    const temperatures = api.melanger([api.melanger([0, 5])[0], api.melanger([15, 20, 25])[0]]);
    const pluies = api.melanger([5, 10, 15, 20, 25]);
    const vents = api.melanger(VENTS);
    const compte = { thermo: 0, pluvio: 0, girouette: 0 };
    const tirage = types.map((type) => {
      const k = compte[type]++;
      return { type, phrase: QUESTIONS[type][k], valeur: type === 'thermo' ? temperatures[k] : type === 'pluvio' ? pluies[k] : vents[k] };
    });

    let erreursInstrument=0,erreursLecture=0;
    let manche = -1, etape = -1, phase = 'intro', ouvert = false, bon = -1, score = 0, fini = false;
    let q = null, courante = IDEE;

    const exposer = () => {
      const s = { ouvert, phase, manche, etape, bon, fini, erreurs:phase==='lecture'?erreursLecture:erreursInstrument, score,releves:[...relevés],type: q ? q.type : null };
      window.__stationMeteo = s;
      window['__station-meteo'] = s;
    };
    const parler = (texte) => { courante = texte; hud.question(texte); api.dire(texte); };

    const ouvrir = (ph, liste, juste) => {
      if (fini) return;
      if(phase!==ph)etape++;
      phase = ph;
      bon = juste;
      api.boutons(liste.map((b, i) => ({ ...b, action: () => (ph === 'instrument' ? choisirInstrument(i) : lire(i)),touche:String(i+1) })));
      ouvert = true;
      exposer();
    };

    const sauter = (g) => {
      api.tween(g.scale, { x: 1.06, y: 1.06, z: 1.06 }, 0.18, 'sortie').then(() => api.tween(g.scale, { x: 1, y: 1, z: 1 }, 0.5, 'elastique'));
    };

    const choixNombres = (v, liste) => {
      const autres = api.melanger(liste.filter((x) => x !== v)).sort((a, b) => Math.abs(a - v) - Math.abs(b - v)).slice(0, 3);
      return [v, ...autres].sort((a, b) => a - b);
    };

    const finir = () => {
      fini = true;
      phase = 'fin';
      ouvert = false;
      api.boutons([]);
      hud.consigne('');
      exposer();
      const total = MANCHES * 2;
      const s = score > 1 ? 's' : '';
      const phrase = `${score} bonne${s} réponse${s} sur ${total}. Chaque jour, à la même heure, on relève la météo !`;
      hud.question(phrase);
      api.dire(phrase);
      api.jouer(score >= total / 2 ? 'Victory_Cheer' : 'Motivational_Cheer');
      nuage?.jouer('Danse');
      api.terminer(score >= 10 ? 3 : score >= 6 ? 2 : 1, phrase);
    };

    const nouvelle = () => {
      manche++;
      if (manche >= MANCHES) return finir();
      q = tirage[manche];erreursInstrument=erreursLecture=0;
      phase = 'attente';
      exposer();
      hud.consigne(`${JOURS[manche]}, 8 h · relevé ${manche + 1} / ${MANCHES}`);
      parler(`${q.phrase} Quel instrument faut-il ?`);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      const juste = INSTRUMENTS.findIndex((x) => x.id === q.type);
      api.apres(0.5, () => ouvrir('instrument', INSTRUMENTS.map((x) => ({ html: x.bouton, classe: x.classe })), juste));
    };

    const choisirInstrument = (i) => {
      if (!ouvert || phase !== 'instrument') return;
      ouvert = false;
      api.boutons([]);
      exposer();
      const b = INSTRUMENTS[bon];
      sauter(groupes[bon]);
      if (i === bon) {
        if(!erreursInstrument)hud.score(++score);
        api.etinceler(HAUTS[bon]);
        hud.bandeau('Bravo !', '#2E8B57', 900);
        parler(b.oui);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        api.apres(3, lecture);
      } else {
        erreursInstrument++;
        const f = INSTRUMENTS[i];
        hud.bandeau(`C'était ${b.nom}`, '#C0392B', 1800);
        parler(`${majuscule(f.nom)} mesure ${f.mesure}. Pour ${b.mesure}, c'est ${b.nom}.`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        api.apres(5,()=>{parler(`${q.phrase} Quel instrument faut-il ?`);ouvrir('instrument',INSTRUMENTS.map(x=>({html:x.bouton,classe:x.classe})),INSTRUMENTS.findIndex(x=>x.id===q.type));});
      }
    };

    const montrer = () => {
      if (q.type === 'thermo') return api.tween(liquide.scale, { y: niveauT(q.valeur) - T_BASE }, 1.4, 'entreeSortie');
      if (q.type === 'pluvio') {
        eau.scale.set(1, 0.001, 1);
        return api.tween(eau.scale, { y: Math.max(0.001, q.valeur * PK) }, 1.6, 'entreeSortie');
      }
      const cur = ((fleche.rotation.y % TAU) + TAU) % TAU;
      fleche.rotation.set(0, cur, 0);
      const cible = ((q.valeur.angle % TAU) + TAU) % TAU + 2 * TAU;
      return api.tween(fleche.rotation, { y: cible }, 2.2, 'elastique');
    };

    const lecture = async () => {
      if (fini) return;
      phase = 'zoom';
      exposer();
      hud.question(null);
      await api.tween(vue, VUES[q.type], 1.2, 'entreeSortie');
      parler(LIRE[q.type]);
      await montrer();
      if (q.type === 'girouette') {
        ouvrir('lecture', VENTS.map((v) => ({ html: v.nom, classe: 'encre texte' })), VENTS.indexOf(q.valeur));
      } else {
        const unite = q.type === 'thermo' ? '°C' : 'mm';
        q.choix = choixNombres(q.valeur, [0, 5, 10, 15, 20, 25, 30]);
        ouvrir('lecture', q.choix.map((n) => ({ html: `${n}&nbsp;${unite}`, classe: 'violet texte' })), q.choix.indexOf(q.valeur));
      }
    };

    const lire = (i) => {
      if (!ouvert || phase !== 'lecture') return;
      ouvert = false;
      api.boutons([]);
      exposer();
      const juste = i === bon;
      const v = q.valeur;
      let texte, ecrit, point;
      if (q.type === 'thermo') {
        const gel = v === 0 ? " L'eau gèle à 0\u00a0°C." : v <= 5 ? ' Il fait froid.' : v >= 25 ? ' Il fait chaud.' : '';
        ecrit = `${v}\u00a0°C`;
        texte = juste ? `Bravo ! Il fait ${ecrit}.${gel} Je le note dans le tableau.`
          : `Regarde bien : le liquide rouge s'arrête au trait ${v}. Il fait ${ecrit}.${gel}`;
        point = new THREE.Vector3(-2.3, niveauT(v), -0.85);
      } else if (q.type === 'pluvio') {
        ecrit = `${v}\u00a0mm`;
        texte = juste ? `Bravo ! Il est tombé ${v} millimètres de pluie. Je le note dans le tableau.`
          : `Regarde bien : l'eau monte jusqu'au trait ${v}. Il est tombé ${v} millimètres de pluie.`;
        point = new THREE.Vector3(0, P0 + v * PK, -0.8);
      } else {
        ecrit = v.nom;
        texte = juste ? `Bravo ! Le vent vient ${v.de}. Je le note dans le tableau.`
          : `Regarde bien : la flèche pointe vers ${v.l}, comme ${v.nom}. Le vent vient ${v.de}.`;
        point = new THREE.Vector3(2.2 + v.pos[0] * 0.6, 2.75, -1 + v.pos[1] * 0.6);
      }
      if (juste) {
        relevés[manche]=ecrit;dessinerCarnet();
        hud.temps((manche + 1) / MANCHES);if(!erreursLecture)hud.score(++score);
        api.etinceler(point);
        hud.bandeau('Bravo !', '#2E8B57', 900);
        api.jouer('Clapping_Run', { boucle: false, puis: 'Idle_11' });
      } else {
        erreursLecture++;
        hud.bandeau(`C'était ${ecrit}`, '#C0392B', 1800);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
      }
      nuage?.reagir(juste);
      parler(texte);
      if(juste)api.apres(4.2,retour);
      else api.apres(6,()=>{parler(LIRE[q.type]);if(q.type==='girouette')ouvrir('lecture',VENTS.map(v=>({html:v.nom,classe:'encre texte'})),VENTS.indexOf(q.valeur));else {const unite=q.type==='thermo'?'°C':'mm';ouvrir('lecture',q.choix.map(n=>({html:`${n}&nbsp;${unite}`,classe:'violet texte'})),q.choix.indexOf(q.valeur));}});
    };

    const retour = async () => {
      if (fini) return;
      phase = 'retour';
      exposer();
      // après le relevé, on vide le pluviomètre pour le lendemain
      if (q.type === 'pluvio') api.tween(eau.scale, { y: 0.001 }, 1.2, 'entreeSortie');
      await api.tween(vue, VUE_G, 1.1, 'entreeSortie');
      nouvelle();
    };

    groupes.forEach((g, i) => api.touchable(g, () => { if (ouvert && phase === 'instrument') choisirInstrument(i); }));
    api.touchable(renard.groupe, () => { if (courante) { api.dire(courante); api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' }); } });

    api.boutons([]);
    hud.consigne('La station météo');
    hud.score(0);
    hud.temps(0);
    hud.question(IDEE);
    api.dire(`La station météo ! ${IDEE}`);
    exposer();
    api.apres(6, nouvelle);

    return () => {
      camera.position.set(vue.px, vue.py, vue.pz);
      camera.lookAt(vue.tx, vue.ty, vue.tz);
      for (const p of lettres) p.lookAt(camera.position);
    };
  },
};
