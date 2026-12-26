// Jeu — Attrape les lucioles : touche les lucioles, laisse voler les papillons.
// Idée sur l'IA : pour reconnaître une chose, une machine doit bien regarder ce qui la rend différente des autres.
import { solPrairie, eclairage, anneau, galets } from './decor-studio-store.js';

export default {
  id: 'lucioles',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    const TAILLE = 1.05; // plus grande dimension d'une bête, en mètres (assez grosse pour un petit doigt)
    await api.chargerObjets(['luciole', 'papillon'], TAILLE);
    await api.chargerObjets(['bocal-ouvert'], 1.15);
    api.foret(false);
    // Clairière au crépuscule : contraste naturel des insectes lumineux et végétation basse.
    scene.background = new THREE.Color('#446583');
    scene.fog = new THREE.Fog('#446583', 11, 34);
    solPrairie(api,'#547D60');
    eclairage(api,{ciel:'#A3C5E8',sol:'#709173',soleil:'#FFDDB2',amb:1.04,key:1.55});
    const lune = new THREE.Mesh(new THREE.SphereGeometry(.65,20,16),new THREE.MeshBasicMaterial({color:'#E6F0D8'}));
    lune.position.set(3.9,6.8,-13);scene.add(lune);
    galets(api,[[-2.8,2,.34],[2.5,2.1,.42],[-3.4,-1.7,.5],[3.1,-.8,.46],[-1.9,-4,.32],[2.7,-5,.5]]);
    // Bouquet d'herbes à trois feuilles, une seule instanciation : hors zone de jeu.
    const brin = new THREE.ConeGeometry(.035,.48,5), herbe = new THREE.InstancedMesh(brin,new THREE.MeshStandardMaterial({color:'#446C4C',roughness:1}),42), pose = new THREE.Object3D();
    for(let i=0;i<42;i++){const cote=i%2?1:-1;pose.position.set(cote*(2.6+(i%7)*.15),.17,((i*37)%77)/10-4);pose.rotation.set(.13*Math.sin(i),i*.7,.22*Math.cos(i));pose.scale.setScalar(.7+(i%4)*.17);pose.updateMatrix();herbe.setMatrixAt(i,pose.matrix);}
    scene.add(herbe);
    const haloCanvas=document.createElement('canvas');haloCanvas.width=haloCanvas.height=128;
    const ctx=haloCanvas.getContext('2d'),rad=ctx.createRadialGradient(64,64,5,64,64,64);
    rad.addColorStop(0,'rgba(255,244,148,.94)');rad.addColorStop(.28,'rgba(255,213,94,.46)');rad.addColorStop(1,'rgba(255,180,61,0)');
    ctx.fillStyle=rad;ctx.fillRect(0,0,128,128);
    const haloTexture=new THREE.CanvasTexture(haloCanvas);haloTexture.colorSpace=THREE.SRGBColorSpace;
    const haloMat=new THREE.SpriteMaterial({map:haloTexture,transparent:true,depthWrite:false,opacity:.8,blending:THREE.AdditiveBlending});

    api.cadrer({ debout: [[0, 4.4, 10.5], [0, 1.2, 0]], couche: [[0, 3.4, 11.5], [0, 1.4, 0]] });

    // Renardeau et son bocal, en bas de l'écran (il n'y a pas de boutons : on touche les bêtes)
    renard.groupe.position.set(-0.85, 0, 4.2);
    renard.groupe.rotation.y = 0.25;
    api.jouer('Idle_11');
    const bocal = api.copie('bocal-ouvert');
    bocal.position.set(0.95, 0, 4.4);
    scene.add(bocal);
    // bocal en verre : on le rend un peu transparent pour voir les lumières des lucioles attrapées
    bocal.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); m.material.transparent = true; m.material.opacity = 0.48; m.material.depthWrite = false; if('roughness' in m.material)m.material.roughness=.18; } });
    bocal.add(anneau(THREE,.36,.025,'#D6E4D6',.98,.2),anneau(THREE,.36,.022,'#B3CAB7',.08,.12));
    const fondBocal=new THREE.Sprite(new THREE.SpriteMaterial({map:haloTexture,transparent:true,opacity:.35,depthWrite:false,blending:THREE.AdditiveBlending}));
    fondBocal.scale.set(1.12,1.12,1);fondBocal.position.set(0,.35,0);bocal.add(fondBocal);

    const entree = new THREE.Vector3(0.95, 1.2, 4.4); // au-dessus de l'ouverture du bocal
    // petites lumières dorées dans le bocal : une par luciole attrapée (formes simples)
    const lumiere = new THREE.SphereGeometry(0.07, 8, 8), matLumiere = new THREE.MeshBasicMaterial({ color: '#FFE183' });
    const ajouterLumiere = (n) => {
      if (n > 14) return;
      const m = new THREE.Mesh(lumiere, matLumiere);
      const a = n * 2.4;
      m.position.set(Math.cos(a) * 0.2, 0.18 + ((n * 5) % 7) * 0.1, Math.sin(a) * 0.2);
      bocal.add(m);
    };

    const DUREE = 45, MAX = 5, SEUIL3 = 15, SEUIL2 = 8;
    let temps = 0, score = 0, vies = 3, papillonDit = false, prochaine = 0.2;
    const betes = [];
    hud.vies(vies);
    hud.temps(1);
    hud.consigne('Touche les lucioles qui brillent !');
    api.dire('Pour reconnaître une chose, une machine doit bien regarder ce qui la rend différente des autres. Toi aussi, regarde bien avant de toucher ! Touche les lucioles, et laisse voler les papillons.');
    api.boutons([]);

    // La zone de vol est définie sur l'ÉCRAN (jamais sous le score ni la consigne, jamais sur Renardeau ni tout en bas),
    // puis reportée dans la scène sur un plan vertical : les bêtes restent donc toujours dans l'écran, debout ou couché.
    const rayon = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const versScene = (u, v, z, cible) => {
      const L = innerWidth, H = innerHeight, debout = L < H;
      const marge = Math.min(56, L*.12, H*.12);
      const haut = Math.min(150 + marge,H*.36), bas = Math.max(haut+30,debout ? H * 0.55 : H - 60 - marge);
      const gauche = debout ? marge : L * 0.36, droite = L - marge;
      ndc.set(((gauche + u * (droite - gauche)) / L) * 2 - 1, -((haut + v * (bas - haut)) / H) * 2 + 1);
      rayon.setFromCamera(ndc, camera);
      const k = (z - rayon.ray.origin.z) / rayon.ray.direction.z;
      return cible.copy(rayon.ray.origin).addScaledVector(rayon.ray.direction, k);
    };

    const estFini = () => api.etat.fini;
    const etoiles = () => (score >= SEUIL3 ? 3 : score >= SEUIL2 ? 2 : 1);
    const finir = (victoire) => {
      for (const b of betes) api.intouchable(b.o);
      api.jouer(victoire && score >= SEUIL2 ? 'Victory_Cheer' : 'Motivational_Cheer');
      const mot = score > 1 ? 'lucioles' : 'luciole';
      api.terminer(etoiles(), `Tu as attrapé ${score} ${mot} ! Comme une machine qui apprend, tu as bien regardé ce qui les rend différentes.`);
    };

    const pe = new THREE.Vector3();
    const ecran = (b) => { pe.copy(b.o.position).project(camera); return { x: (pe.x + 1) / 2 * innerWidth, y: (1 - pe.y) / 2 * innerHeight }; };
    const toucher = (b) => {
      if (b.pris || b.sortie || estFini()) return;
      if (b.luciole) {
        b.pris = true;
        api.intouchable(b.o);
        b.numeroCapture=++score;
        hud.score(score);
        api.etinceler(b.o.position);
        if (score % 4 === 0) hud.bandeau('Bien vu !', '#2E8B57', 700);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        // la luciole file dans le bocal
        b.de = b.o.position.clone();
        b.t = 0;
      } else {
        // une luciole collée au papillon à l'écran ? Le doute profite à l'enfant : c'est elle qu'il attrape.
        const pb = ecran(b);
        const voisine = betes.find((a) => a.luciole && !a.pris && !a.sortie && Math.hypot(ecran(a).x - pb.x, ecran(a).y - pb.y) < 62);
        if (voisine) return toucher(voisine);
        if (b.repos > 0) return;
        b.repos = 1.2;
        hud.vies(--vies);
        hud.bandeau("C'est un papillon !", '#C0392B', 1400);
        hud.consigne('Le papillon, on le laisse voler.');
        api.apres(2.5, () => { if (!estFini()) hud.consigne('Touche les lucioles qui brillent !'); });
        if (!papillonDit) { papillonDit = true; api.dire("C'est un papillon ! Lui, on le laisse voler."); }
        api.etinceler(b.o.position, '#C0392B');
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        if (vies <= 0) finir(false);
      }
    };

    const creerBete = () => {
      const nbPapillons = betes.filter((b) => !b.luciole && !b.sortie).length;
      const nbLucioles = betes.filter((b) => b.luciole && !b.pris && !b.sortie).length;
      // 3 lucioles et 2 papillons au plus : on complète l'espèce qui manque le plus (lucioles d'abord)
      const luciole = 3 - nbLucioles >= 2 - nbPapillons;
      const modele = api.copie(luciole ? 'luciole' : 'papillon');
      // pivot au centre de la bête (les objets officiels sont posés sur y = 0)
      const boite = new THREE.Box3().setFromObject(modele);
      modele.position.y = -(boite.max.y - boite.min.y) / 2;
      const o = new THREE.Group();
      o.add(modele);
      if(luciole){
        const halo=new THREE.Sprite(haloMat);halo.position.set(0,-.10,-.18);halo.scale.set(1.28,1.28,1);
        // Le halo est une indication lumineuse, jamais une cible distincte.
        o.add(halo);
      }
      o.scale.setScalar(0.01);
      scene.add(o);
      const b = {
        o, luciole, pris: false, sortie: false, repos: 0, age: 0, vie: 7 + Math.random() * 5, ech: 0.01,
        cu: 0.5, cv: 0.5, au: 0.28 + Math.random() * 0.2, av: 0.25 + Math.random() * 0.22,
        wu: 0.45 + Math.random() * 0.5, wv: 0.55 + Math.random() * 0.55,
        pu: Math.random() * 6.28, pv: Math.random() * 6.28, z: 1.2 + Math.random() * 1.6, ph: Math.random() * 6.28,
      };
      // évite d'apparaître sur une autre bête : on choisit la phase la plus éloignée parmi quelques essais
      let mieux = -1;
      for (let i = 0; i < 6; i++) {
        const pu = Math.random() * 6.28, pv = Math.random() * 6.28;
        const u = 0.5 + b.au * Math.sin(pu), v = 0.5 + b.av * Math.sin(pv);
        let d = 9;
        for (const a of betes) d = Math.min(d, Math.hypot(u - a.u, v - a.v));
        if (d > mieux) { mieux = d; b.pu = pu; b.pv = pv; }
      }
      b.u = 0.5; b.v = 0.5;
      api.touchable(o, () => toucher(b));
      betes.push(b);
    };

    // pour le scénario de test : positions à l'écran des bêtes que l'on peut toucher
    window.__lucioles = () => betes.filter((b) => !b.pris && !b.sortie && b.ech > 0.8).map((b) => ({ luciole: b.luciole, ...ecran(b) }));

    return (dt) => {
      temps += dt;
      hud.temps(1 - temps / DUREE);
      const vitesse = 1 + Math.min(temps, DUREE) / DUREE * 0.7; // la vitesse augmente doucement
      prochaine -= dt;
      if (betes.length < MAX && prochaine <= 0) { creerBete(); prochaine = 0.3; }
      bocal.scale.setScalar(bocal.scale.x + (1 - bocal.scale.x) * Math.min(1, dt * 8));
      fondBocal.material.opacity=Math.min(.70,.28+score*.025);
      for (let i = betes.length - 1; i >= 0; i--) {
        const b = betes[i];
        if (b.pris) {
          // vol en cloche vers le bocal, en rapetissant
          b.t += dt * 2.4;
          const k = Math.min(1, b.t);
          b.o.position.lerpVectors(b.de, entree, k * k * (3 - 2 * k));
          b.o.position.y += Math.sin(k * Math.PI) * 0.9;
          b.o.scale.setScalar(1 - k * 0.75);
          b.o.rotation.z += dt * 9;
          if (k >= 1) {
            scene.remove(b.o);
            betes.splice(i, 1);
            ajouterLumiere(b.numeroCapture);
            bocal.scale.setScalar(1.18);
            api.etinceler(entree);
          }
          continue;
        }
        b.age += dt;
        b.repos -= dt;
        b.pu += dt * b.wu * vitesse;
        b.pv += dt * b.wv * vitesse;
        b.u = b.cu + b.au * Math.sin(b.pu);
        b.v = b.cv + b.av * Math.sin(b.pv);
        versScene(b.u, b.v, b.z, b.o.position);
        // apparition et départ en douceur
        if (!b.sortie && b.age > b.vie) { b.sortie = true; api.intouchable(b.o); }
        b.ech += ((b.sortie ? 0 : 1) - b.ech) * Math.min(1, dt * 6);
        const bat = b.luciole ? 1 + Math.sin(temps * 6 + b.ph) * 0.05 : 1;
        b.o.scale.setScalar(Math.max(0.01, b.ech) * bat);
        // petit balancement ; le papillon bat doucement des ailes
        b.o.rotation.z = Math.sin(temps * 2.2 + b.ph) * 0.18;
        b.o.rotation.y = b.luciole ? Math.sin(temps * 1.6 + b.ph) * 0.35 : Math.sin(temps * 7 + b.ph) * 0.55;
        if (b.sortie && b.ech < 0.05) { scene.remove(b.o); betes.splice(i, 1); }
      }
      if (temps >= DUREE) finir(true);
    };
  },
};
