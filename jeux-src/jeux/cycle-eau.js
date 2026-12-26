// jeux/cycle-eau.js
// Jeu — Le voyage de la goutte : le cycle de l'eau dans la nature (leçon 230).
// Un petit paysage est dessiné en code : la mer, la vapeur qui monte au soleil, le nuage, la pluie, la rivière
// qui descend de la montagne. Une goutte d'eau (forme simple, sans visage) voyage d'étape en étape :
// l'enfant touche l'endroit où elle va ensuite. Deux tours du cycle : 1er tour « où va-t-elle ? »,
// 2e tour avec un indice sur ce qui se passe (chaleur, froid, poids, pente). Pas de chrono, pas de vies.
// Une erreur est toujours expliquée, puis la goutte montre le bon chemin.
import { materiauGrain, eauOndulee } from '../decor-sciences-studio.js';
const ETAPES = [
  {
    id: 'mer', nom: 'la mer', mot: 'Mer',
    centre: [-1.35, 0.45, 0.4], boite: [2.2, 0.9, 2.0], goutte: [-0.95, 0.5, 1.0], etiquette: [-1.75, 0.62, 1.5],
    q1: 'La goutte est dans la mer. Où va-t-elle ensuite ?',
    q2: 'Le soleil chauffe fort la mer. Où part la goutte ?',
    fait: "Le soleil chauffe la mer. La goutte devient de la vapeur d'eau, invisible, et monte : c'est l'évaporation.",
    indice: "Depuis la mer, la goutte est chauffée par le soleil : elle s'évapore et monte dans l'air.",
  },
  {
    id: 'vapeur', nom: "l'évaporation", mot: 'Évaporation',
    centre: [-1.6, 2.0, 0.3], boite: [1.6, 2.0, 1.0], goutte: [-1.35, 2.3, 1.0], etiquette: [-1.55, 3.3, 0.6],
    q1: 'La goutte est devenue vapeur. Où va-t-elle ensuite ?',
    q2: "La vapeur monte haut, là où l'air est froid. Que devient-elle ?",
    fait: "En haut, l'air est froid. La vapeur redevient de minuscules gouttes : ensemble, elles forment un nuage.",
    indice: "La vapeur monte dans le ciel froid : elle forme d'abord un nuage.",
  },
  {
    id: 'nuage', nom: 'le nuage', mot: 'Nuage',
    centre: [0.1, 5.15, 0.2], boite: [2.4, 1.4, 1.2], goutte: [0.15, 5.05, 1.0], etiquette: [0.1, 4.3, 0.8],
    q1: 'La goutte est dans le nuage. Et ensuite ?',
    q2: 'Dans le nuage, les gouttes grossissent et deviennent lourdes. Que se passe-t-il ?',
    fait: "Les gouttes du nuage se rassemblent et grossissent. Trop lourdes, elles tombent : c'est la pluie.",
    indice: "Les gouttes du nuage grossissent, puis elles tombent : c'est la pluie.",
  },
  {
    id: 'pluie', nom: 'la pluie', mot: 'Pluie',
    centre: [1.6, 3.0, 0.2], boite: [1.8, 2.2, 1.0], goutte: [1.45, 2.7, 1.0], etiquette: [2.0, 4.45, 0.5],
    q1: 'La goutte tombe en pluie sur la montagne. Où coule-t-elle ?',
    q2: "L'eau de pluie coule sur la pente de la montagne. Où va-t-elle ?",
    fait: "La pluie tombe sur la montagne. L'eau coule sur la pente et rejoint la rivière.",
    indice: "Sur la montagne, l'eau de pluie coule d'abord jusqu'à la rivière.",
  },
  {
    id: 'riviere', nom: 'la rivière', mot: 'Rivière',
    centre: [1.35, 0.6, 0.0], boite: [2.0, 1.2, 1.6], goutte: [0.85, 0.38, 1.1], etiquette: [1.6, 0.45, 1.5],
    q1: 'La goutte coule dans la rivière. Où va-t-elle ?',
    q2: 'La rivière descend toujours. Où arrive-t-elle ?',
    fait: "La rivière coule jusqu'à la mer. Et le voyage de la goutte recommence !",
    indice: "La rivière descend toujours, jusqu'à la mer.",
  },
];
const MANCHES = 10;
const IDEE = "L'eau voyage sans fin : de la mer au ciel, puis du ciel à la mer. C'est le cycle de l'eau.";

export default {
  id: 'cycle-eau',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    scene.background=new THREE.Color('#a9d1e4');scene.fog=new THREE.Fog('#a9d1e4',14,36);
    const terrain=new THREE.Mesh(new THREE.PlaneGeometry(28,28),materiauGrain(THREE,'#8ba873','#567d4d','grain',9,9));terrain.rotation.x=-Math.PI/2;terrain.receiveShadow=true;scene.add(terrain);
    // Relief lointain indépendant des étapes cliquables.
    for(let i=0;i<4;i++){const m=new THREE.Mesh(new THREE.IcosahedronGeometry(1,1),new THREE.MeshStandardMaterial({color:['#78998b','#809c85','#94aca2','#79908e'][i],roughness:1}));m.scale.set(2.4,1.7+i%2*.6,.9);m.position.set(-4.5+i*3,1.0,-5);scene.add(m);}
    api.cadrer({ debout: [[0, 4.4, 10.6], [0, 3.65, 0]], couche: [[0, 3.6, 11.5], [0, 2.9, 0]] });
    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
    const V = (a) => new THREE.Vector3(a[0], a[1], a[2]);

    // ---------- étiquettes (panneaux crème écrits en code)
    const etiquette = (texte) => {
      const mesure = document.createElement('canvas').getContext('2d');
      mesure.font = 'bold 70px sans-serif';
      const cw = Math.ceil(mesure.measureText(texte).width + 70);
      const c = document.createElement('canvas');
      c.width = cw; c.height = 128;
      const g = c.getContext('2d');
      const r = 40, w = cw - 6, h = 122;
      g.beginPath();
      g.moveTo(6 + r, 6);
      g.arcTo(w, 6, w, h, r); g.arcTo(w, h, 6, h, r); g.arcTo(6, h, 6, 6, r); g.arcTo(6, 6, w, 6, r);
      g.closePath();
      g.fillStyle = '#FFF8EC'; g.fill();
      g.lineWidth = 8; g.strokeStyle = '#23324A'; g.stroke();
      g.fillStyle = '#23324A'; g.font = 'bold 70px sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(texte, cw / 2, 68);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
      const H = 0.46;
      sp.scale.set(H * cw / 128, H, 1);
      sp.renderOrder = 10;
      return sp;
    };

    // ---------- les cinq étapes : chacune un groupe touchable (zone invisible généreuse + dessin + étiquette)
    const stations = ETAPES.map((e, idx) => {
      const g = new THREE.Group();
      g.position.set(...e.centre);
      g.add(new THREE.Mesh(new THREE.BoxGeometry(...e.boite), new THREE.MeshBasicMaterial({ visible: false })));
      scene.add(g);
      const poser = (o, p) => { o.position.set(p[0] - e.centre[0], p[1] - e.centre[1], p[2] - e.centre[2]); g.add(o); return o; };
      poser(etiquette(e.mot), e.etiquette);
      api.touchable(g, () => choisir(idx));
      return { e, g, poser };
    });

    // la mer (plage de sable dessous, vagues blanches)
    const sable = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.06, 2.3), materiauGrain(THREE,'#e1c596','#ac9061'));
    sable.position.set(-1.35, 0.03, 0.4);
    scene.add(sable);
    const ondes=eauOndulee(THREE,'#4e9dc0');
    stations[0].poser(new THREE.Mesh(new THREE.BoxGeometry(2.1,0.24,1.9),new THREE.MeshStandardMaterial({map:ondes,roughness:.43,metalness:.07})),[-1.35,.14,.4]);
    const vagues = [[-2.0, 0.6], [-1.3, 1.0], [-0.75, 0.3], [-1.7, -0.2]].map(([x, z], i) => {
      const v = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.035, 6, 14, Math.PI), new THREE.MeshBasicMaterial({ color: '#FFFFFF' }));
      stations[0].poser(v, [x, 0.26, z]);
      return { v, y: v.position.y, p: i * 1.7 };
    });

    // le soleil (décor) et la vapeur qui monte au-dessus de la mer
    const soleil = new THREE.Group();
    soleil.add(new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 16), new THREE.MeshBasicMaterial({ color: '#F2B33D' })));
    for (let i = 0; i < 8; i++) {
      const rayonS = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.25, 8), new THREE.MeshBasicMaterial({ color: '#F2B33D' }));
      const a = (i / 8) * Math.PI * 2;
      rayonS.position.set(Math.cos(a) * 0.6, Math.sin(a) * 0.6, 0);
      rayonS.rotation.z = a - Math.PI / 2;
      soleil.add(rayonS);
    }
    soleil.position.set(-2.1, 5.3, -1.5);
    scene.add(soleil);
    const vapeur = [];
    for (let i = 0; i < 14; i++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, depthWrite: false }));
      scene.add(m);
      vapeur.push({ m, x: -1.6 + ((i % 4) - 1.5) * 0.28, p: i / 14 });
    }

    // le nuage blanc
    const boules = (groupe, centre, liste, couleur) => {
      for (const [x, y, z, r] of liste) {
        const b = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), mat(couleur));
        groupe.poser(b, [centre[0] + x, centre[1] + y, centre[2] + z]);
      }
    };
    boules(stations[2], [0.1, 5.2, 0], [[-0.7, 0, 0, 0.45], [-0.2, 0.22, 0, 0.56], [0.4, 0.12, 0, 0.52], [0.85, -0.05, 0, 0.4], [0.1, -0.15, 0.2, 0.45]], '#FFFFFF');

    // le nuage gris de pluie et ses gouttes qui tombent
    boules(stations[3], [1.6, 3.7, 0], [[-0.5, 0, 0, 0.38], [0, 0.16, 0, 0.46], [0.5, 0, 0, 0.38], [0.05, -0.12, 0.2, 0.36]], '#9AA3AF');
    const pluie = [];
    for (let i = 0; i < 16; i++) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.24, 6), new THREE.MeshBasicMaterial({ color: '#2864B7' }));
      scene.add(m);
      pluie.push({ m, x: 1.6 + ((i % 6) - 2.5) * 0.2, z: 0.25 + (i % 2) * 0.15, p: (i * 0.37) % 1 });
    }

    // la montagne (sapin, neige au sommet) et la rivière qui descend jusqu'à la mer
    stations[4].poser(new THREE.Mesh(new THREE.ConeGeometry(1.0, 1.8, 28), materiauGrain(THREE,'#738e79','#506a57')), [1.7, 0.9, -1.0]);
    stations[4].poser(new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.6, 28), mat('#FFFFFF')), [1.7, 1.51, -1.0]);
    // Mini forêt et galets à la base de la montagne, hors objets touchables.
    for(const [x,z,h] of [[2.55,-.9,.65],[2.28,-1.7,.8],[.8,-1.75,.7]]){const tronc=new THREE.Mesh(new THREE.CylinderGeometry(.035,.05,.22,8),mat('#745b43'));tronc.position.set(x,.11,z);scene.add(tronc);for(let i=0;i<2;i++){const f=new THREE.Mesh(new THREE.ConeGeometry(.20-i*.04,h*.65,16),mat('#52795c'));f.position.set(x,.18+h*.23+i*h*.25,z);scene.add(f);}}
    const lit = new THREE.CatmullRomCurve3([
      V([1.65, 1.2, -0.55]), V([1.5, 0.5, -0.25]), V([1.2, 0.06, 0.35]), V([0.5, 0.05, 0.75]), V([-0.2, 0.06, 0.7]), V([-0.45, 0.1, 0.6]),
    ]);
    const riviere = new THREE.Mesh(new THREE.TubeGeometry(lit,48,.11,10),new THREE.MeshStandardMaterial({map:ondes,roughness:.42}));
    stations[4].poser(riviere, [1.35, 0.6, 0.0]);
    riviere.position.set(-1.35, -0.6, 0); // le tube est déjà en coordonnées du monde
    const flots = [];
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), new THREE.MeshBasicMaterial({ color: '#BFE3FF' }));
      scene.add(m);
      flots.push({ m, p: i / 6 });
    }

    // ---------- la goutte (forme simple, sans visage)
    const gMat = new THREE.MeshStandardMaterial({ color:'#3c8de0', roughness:.25, metalness:.02, emissive:'#0d2a55',transparent:true,opacity:1 });
    const goutte = new THREE.Group();
    const boule = new THREE.Mesh(new THREE.SphereGeometry(0.2, 28, 20), gMat);
    const pointe = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.34, 28), gMat);
    pointe.position.y = 0.25;
    const eclat = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.9 }));
    eclat.position.set(-0.08, 0.07, 0.15);
    goutte.add(boule, pointe, eclat);
    goutte.scale.setScalar(1.4);
    scene.add(goutte);
    const base = V(ETAPES[0].goutte);
    goutte.position.copy(base);
    let voyage = null;
    const voler = async (vers) => {
      const fin = V(ETAPES[vers].goutte);
      voyage = { de: goutte.position.clone(), fin, k: 0 };
      api.tween(gMat, { opacity: vers === 1 ? 0.4 : 1 }, 1.2);
      api.tween(eclat.material, { opacity: vers === 1 ? 0.3 : 0.9 }, 1.2);
      await api.tween(voyage, { k: 1 }, 1.3, 'entreeSortie');
      voyage = null;
      base.copy(fin);
    };

    // ---------- Renardeau, en bas au milieu, devant le paysage
    renard.groupe.position.set(0, 0, 2.6);
    renard.groupe.scale.setScalar(0.75);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Talk_with_Hands_Open' });
    api.boutons([]);

    let manche = -1, juste = 0, ouvert = false, bon = -1, ici = 0, t = 0;

    const exposer = () => {
      camera.updateMatrixWorld();
      const o = {
        ouvert, bon, manche,
        points: stations.map((s) => {
          const v = s.g.position.clone().project(camera);
          return [Math.round((v.x + 1) / 2 * innerWidth), Math.round((1 - v.y) / 2 * innerHeight)];
        }),
      };
      window.__cycleEau = o;
      window['__cycle-eau'] = o;
    };

    const pulser = (i) => {
      const g = stations[i].g;
      api.tween(g.scale, { x: 1.1, y: 1.1, z: 1.1 }, 0.2, 'sortie').then(() => api.tween(g.scale, { x: 1, y: 1, z: 1 }, 0.45, 'rebond'));
    };

    const finir = () => {
      hud.question(null);
      hud.consigne('');
      api.jouer(juste >= 5 ? 'Victory_Cheer' : 'Motivational_Cheer', { boucle: false, puis: 'Idle_11' });
      api.etinceler(goutte.position.clone());
      const s = juste > 1 ? 's' : '';
      api.terminer(juste >= 8 ? 3 : juste >= 5 ? 2 : 1,
        `${juste} bonne${s} réponse${s} sur ${MANCHES}. Mer, vapeur, nuage, pluie, rivière : c'est le cycle de l'eau !`);
    };

    const nouvelle = () => {
      manche++;
      if (manche >= MANCHES) return finir();
      ici = manche % 5;
      bon = (ici + 1) % 5;
      const e = ETAPES[ici];
      const q = manche < 5 ? e.q1 : e.q2;
      if (manche === 5) hud.bandeau('Un nouveau tour !', '#7754BC', 1200);
      hud.consigne(`Tour ${manche<5?1:2}/2 · ${e.mot} → quelle étape ?`);
      pulser(ici);
      hud.question(q);
      api.dire(q);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.apres(0.5, () => { ouvert = true; exposer(); });
    };

    const choisir = (i) => {
      if (!ouvert) return;
      ouvert = false;
      exposer();
      hud.temps((manche + 1) / MANCHES);
      const depart = ETAPES[ici];
      const suite = ETAPES[bon];
      if (i === bon) {
        hud.score(++juste);
        pulser(bon);
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        hud.question(depart.fait);
        api.dire(`Bravo ! ${depart.fait}`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Talk_with_Right_Hand_Open' });
        void voler(bon).then(() => api.etinceler(V(suite.goutte)));
        api.apres(5.5, nouvelle);
      } else {
        const faux = stations[i].g;
        api.tween(faux.rotation, { z: 0.12 }, 0.1, 'sortie').then(() => api.tween(faux.rotation, { z: 0 }, 0.6, 'elastique'));
        hud.bandeau(`La suite : ${suite.nom}`, '#C0392B', 2200);
        hud.question(`Ici, c'est ${ETAPES[i].nom}. ${depart.indice}`);
        api.dire(`Pas tout à fait : ici, c'est ${ETAPES[i].nom}. ${depart.indice}`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Talk_with_Left_Hand_Raised' });
        api.apres(1.4, () => { pulser(bon); void voler(bon); });
        api.apres(7.5, nouvelle);
      }
    };

    api.touchable(renard.groupe,()=>{if(ouvert)api.dire(manche<5?ETAPES[ici].q1:ETAPES[ici].q2);});
    hud.vies(null);
    hud.score(0);
    hud.temps(0);
    hud.consigne('Suis la goutte : touche où elle va.');
    hud.question(IDEE);
    api.dire(`Le voyage de la goutte ! ${IDEE}`);
    exposer();
    api.apres(6.5, nouvelle);

    return (dt) => {
      t += dt;ondes.offset.x+=dt*.04;
      soleil.rotation.z += dt * 0.4;
      for (const w of vagues) w.v.position.y = w.y + Math.sin(t * 2.2 + w.p) * 0.03;
      for (const v of vapeur) {
        const k = (t * 0.32 + v.p) % 1;
        v.m.position.set(v.x + Math.sin(k * 7 + v.p * 12) * 0.13, 0.35 + k * 2.7, 0.3);
        v.m.material.opacity = 0.65 * Math.sin(Math.PI * k);
      }
      for (const r of pluie) {
        const k = (t * 1.3 + r.p) % 1;
        r.m.position.set(r.x, 3.35 - k * 1.45, r.z);
      }
      for (const f of flots) f.m.position.copy(lit.getPointAt((t * 0.18 + f.p) % 1)).add(new THREE.Vector3(0, 0.08, 0));
      if (voyage) {
        const k = voyage.k;
        goutte.position.lerpVectors(voyage.de, voyage.fin, k);
        goutte.position.y += Math.sin(Math.PI * k) * 0.5;
        goutte.position.z += Math.sin(Math.PI * k) * 0.5;
      } else {
        goutte.position.set(base.x, base.y + Math.sin(t * 3) * 0.06, base.z);
      }
      goutte.rotation.y += dt * 0.8;
    };
  },
};
