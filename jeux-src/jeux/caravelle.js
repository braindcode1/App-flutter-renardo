// Jeu — La caravelle : apprendre à naviguer avec une boussole (activité « Les grands voyages », CM1).
// Renardeau est à bord d'une caravelle dessinée en code. Une consigne donne un cap (« Cap à l'est ! ») ; l'enfant tourne
// le bateau avec ↺ / ↻ jusqu'à ce que la flèche orange de la boussole montre ce cap, puis appuie sur ⛵ : une île apparaît
// droit devant, le bateau y va et Renardeau ramasse une étoile. Aucune arme, aucun débarquement, aucune rencontre.
// Images de l'application : /images/decor-ocean.webp (fond), /images/objet-boussole.webp (boussole) ; secours en code.
const DIRECTIONS = ['nord', 'nord-est', 'est', 'sud-est', 'sud', 'sud-ouest', 'ouest', 'nord-ouest']; // tous les 45°
const CAP_TEXTE = { nord: 'Cap au nord !', est: "Cap à l'est !", sud: 'Cap au sud !', ouest: "Cap à l'ouest !" };
const VERS = { nord: 'le nord', 'nord-est': 'le nord-est', est: "l'est", 'sud-est': 'le sud-est', sud: 'le sud', 'sud-ouest': 'le sud-ouest', ouest: "l'ouest", 'nord-ouest': 'le nord-ouest' };
const AIDE = {
  nord: 'Le nord est en haut de la boussole.',
  est: "L'est est à droite du nord.",
  sud: 'Le sud est en bas, à l’opposé du nord.',
  ouest: "L'ouest est à gauche du nord.",
};
const INDEX = { nord: 0, est: 2, sud: 4, ouest: 6 };
const NB_CAPS = 5;
const DIST = 3.6; // distance jusqu'à chaque île

/** Suite de 5 caps : jamais deux fois le même d'affilée, et le premier n'est pas le nord (cap de départ). */
export function tirerCaps(alea = Math.random) {
  const caps = [];
  let avant = 'nord';
  while (caps.length < NB_CAPS) {
    const possibles = ['nord', 'est', 'sud', 'ouest'].filter((c) => c !== avant && !caps.slice(-3).includes(c));
    const c = possibles[Math.floor(alea() * possibles.length)];
    caps.push(c);
    avant = c;
  }
  return caps;
}

export default {
  id: 'caravelle',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    await api.chargerObjets(['etoile'], 0.75);
    scene.fog = null;
    scene.background = new THREE.Color('#bfe6ff');

    const texte = (t, w, h, dessin) => {
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      dessin(c.getContext('2d'), c);
      const tx = new THREE.CanvasTexture(c);
      tx.colorSpace = THREE.SRGBColorSpace;
      return tx;
    };
    const charger = (url, materiau, ajuster) => new Promise((ok) => {
      new THREE.TextureLoader().load(url, (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 4;
        materiau.map = t;
        materiau.color.set('#ffffff');
        materiau.needsUpdate = true;
        if (ajuster) ajuster(t);
        ok();
      }, undefined, () => ok());
    });

    // ---------- la mer, dessinée en code : vagues claires sur un bleu profond
    const vagues = texte(256, 256, 256, (g) => {
      g.fillStyle = '#2f7fc4'; g.fillRect(0, 0, 256, 256);
      g.strokeStyle = 'rgba(255,255,255,0.32)'; g.lineWidth = 6; g.lineCap = 'round';
      for (const [x, y] of [[40, 50], [170, 30], [110, 120], [220, 160], [30, 200], [150, 225]]) {
        g.beginPath(); g.arc(x, y, 22, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
      }
    });
    vagues.wrapS = vagues.wrapT = THREE.RepeatWrapping;
    vagues.repeat.set(60, 60);
    const mer = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), new THREE.MeshLambertMaterial({ map: vagues }));
    mer.rotation.x = -Math.PI / 2;
    mer.receiveShadow = true;
    scene.add(mer);

    // ---------- fond : le ciel et les îles lointaines de l'illustration de l'océan, posés sur l'horizon.
    // Seule la moitié haute de l'image est montrée (au-dessus de sa ligne d'horizon) : la mer, devant, est dessinée en code.
    const HORIZON = 0.488; // hauteur de la ligne d'horizon dans l'image (depuis le bas)
    const LF = 60, HF = LF * (1 - HORIZON);
    const fondMat = new THREE.MeshBasicMaterial({ color: '#8fc8ee', fog: false });
    const fond = new THREE.Mesh(new THREE.PlaneGeometry(LF, HF), fondMat);
    const placerFond = () => fond.position.set(bateau.position.x, HF / 2 - 0.4, bateau.position.z - 40);
    scene.add(fond);
    const chargementFond = charger('/images/decor-ocean.webp', fondMat, (t) => {
      t.repeat.set(1, 1 - HORIZON);
      t.offset.set(0, HORIZON);
    });

    // ---------- la caravelle, dessinée en code (l'avant du bateau est vers -z)
    const bateau = new THREE.Group();
    const bois = new THREE.MeshLambertMaterial({ color: '#8a5a33' });
    const boisClair = new THREE.MeshLambertMaterial({ color: '#c08a52' });
    const forme = new THREE.Shape();
    forme.moveTo(-0.62, 1.45); forme.lineTo(0.62, 1.45); forme.lineTo(0.72, 0.2);
    forme.quadraticCurveTo(0.62, -1.1, 0, -1.85); forme.quadraticCurveTo(-0.62, -1.1, -0.72, 0.2); forme.lineTo(-0.62, 1.45);
    const coqueGeo = new THREE.ExtrudeGeometry(forme, { depth: 0.75, bevelEnabled: false });
    coqueGeo.rotateX(Math.PI / 2); // la forme s'étend en z, l'épaisseur vers le bas
    const coque = new THREE.Mesh(coqueGeo, bois);
    coque.position.y = 0.6;
    coque.castShadow = true;
    const pontGeo = new THREE.ShapeGeometry(forme);
    pontGeo.rotateX(Math.PI / 2);
    const pont = new THREE.Mesh(pontGeo, boisClair);
    pont.position.y = 0.61;
    pont.scale.set(0.9, 1, 0.92);
    // bande dorée le long de la coque
    const bande = new THREE.Mesh(coqueGeo, new THREE.MeshLambertMaterial({ color: '#F2B33D' }));
    bande.scale.set(1.02, 0.12, 1.01);
    bande.position.y = 0.5;
    // château arrière : Renardeau y est debout, au-dessus des voiles qui sont devant lui
    const chateau = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.42, 0.95), bois);
    chateau.position.set(0, 0.81, 0.95);
    chateau.castShadow = true;
    const dessusChateau = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.02, 0.9), boisClair);
    dessusChateau.position.set(0, 1.03, 0.95);
    bateau.add(coque, pont, bande, chateau, dessusChateau);
    // deux mâts : une voile carrée (gonflée) à l'avant, une voile triangulaire à l'arrière
    const voileMat = new THREE.MeshLambertMaterial({ color: '#FFF8EC', side: THREE.DoubleSide, transparent: true });
    const mat = (z, h) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, h, 8), bois);
      m.position.set(0, 0.6 + h / 2, z);
      m.castShadow = true;
      bateau.add(m);
      return m;
    };
    mat(-0.75, 3.1);
    mat(0.25, 2.5);
    const carree = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 1.25, 16, 1, true, -0.36, 0.72), voileMat);
    carree.rotation.y = Math.PI; // le ventre de la voile est poussé vers l'avant
    carree.position.set(0, 2.55, -0.75 + 1.52);
    carree.castShadow = true;
    const bandeVoile = new THREE.Mesh(new THREE.CylinderGeometry(1.605, 1.605, 0.18, 16, 1, true, -0.36, 0.72), new THREE.MeshLambertMaterial({ color: '#E8731A', side: THREE.DoubleSide, transparent: true }));
    bandeVoile.rotation.y = Math.PI;
    bandeVoile.position.set(0, 2.55, -0.75 + 1.52);
    const vergue = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.3, 6), bois);
    vergue.rotation.z = Math.PI / 2;
    vergue.position.set(0, 3.2, -0.75 - 0.08);
    const tri = new THREE.Shape();
    tri.moveTo(0, 0); tri.lineTo(0, 1.55); tri.lineTo(-1.0, 0.1); tri.lineTo(0, 0);
    const latine = new THREE.Mesh(new THREE.ShapeGeometry(tri), voileMat);
    latine.rotation.y = Math.PI / 2; // dans l'axe du bateau, vers l'arrière
    latine.position.set(0.02, 1.35, 0.25);
    latine.castShadow = true;
    // fanion orange en haut du grand mât
    const fanion = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.24), new THREE.MeshLambertMaterial({ color: '#E8731A', side: THREE.DoubleSide }));
    fanion.rotation.y = Math.PI / 2;
    fanion.position.set(0, 3.55, -0.75 + 0.22);
    bateau.add(carree, bandeVoile, vergue, latine, fanion);
    scene.add(bateau);
    // Sillage léger du navire, orienté avec la coque et visible sur les vagues.
    const sillage=new THREE.Group();
    const ecume=new THREE.MeshBasicMaterial({color:'#e4faff',transparent:true,opacity:.48,depthWrite:false,side:THREE.DoubleSide});
    for(let i=0;i<12;i++){
      const m=new THREE.Mesh(new THREE.CircleGeometry(.23+i*.026,12),ecume);
      m.rotation.x=-Math.PI/2;m.scale.set(1.1,.38,1);m.position.set((i%2?1:-1)*(.35+i*.035),.025,1.42+i*.23);sillage.add(m);
    }scene.add(sillage);
    // Renardeau, debout sur le château arrière, toujours tourné vers l'enfant
    bateau.add(renard.groupe);
    renard.groupe.scale.setScalar(0.72);
    renard.groupe.position.set(0, 1.03, 0.95);
    api.jouer('Wave_One_Hand');

    // ---------- caméra qui suit le bateau (le nord est vers l'horizon, l'est à droite)
    let ile = null;
    const vise = new THREE.Vector3();
    const suivre = (immediat) => {
      // pendant une traversée, la caméra vise entre le bateau et l'île pour garder les deux à l'écran
      const cible = bateau.position.clone();
      if (ile) {
        cible.lerp(ile.position, 0.5);
        if (ile.position.z > bateau.position.z + 1) cible.z += 2; // île au sud : on recule pour qu'elle reste au-dessus des boutons
      }
      cible.y = 0;
      if (immediat) vise.copy(cible); else vise.lerp(cible, 0.06);
      api.cadrer({
        debout: [[vise.x, 4.3, vise.z + 8.5], [vise.x, 0.9, vise.z - 4.5]],
        couche: [[vise.x, 4.0, vise.z + 8.0], [vise.x, 1.3, vise.z - 4.0]],
      });
      placerFond();
    };
    suivre(true);

    // ---------- la boussole : image de l'application (son aiguille rouge montre le nord), fixée à l'écran en haut à
    // droite, le nord en haut. Autour, un anneau dessiné en code porte les lettres N, E, S, O.
    // La flèche orange, dessinée en code par-dessus, montre le cap du bateau.
    scene.add(camera);
    const boussole = new THREE.Group();
    const surDessus = (o) => ({ transparent: true, depthTest: false, depthWrite: false, fog: false, ...o });
    try { await document.fonts.load('800 60px Baloo2'); } catch (e) { /* police par défaut */ }
    const anneau = new THREE.Mesh(new THREE.CircleGeometry(0.5, 48), new THREE.MeshBasicMaterial(surDessus({
      map: texte(256, 256, 256, (g) => {
        g.fillStyle = '#FFF8EC'; g.beginPath(); g.arc(128, 128, 122, 0, Math.PI * 2); g.fill();
        g.lineWidth = 8; g.strokeStyle = '#8a5a33'; g.stroke();
        g.fillStyle = '#23324A'; g.font = '800 36px Baloo2, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText('N', 128, 25); g.fillText('S', 128, 234); g.fillText('E', 232, 131); g.fillText('O', 24, 131);
      }),
    })));
    anneau.renderOrder = 19;
    // le cadran de l'image (centre ≈ 255, 298 sur 512 px, rayon ≈ 112 px avec le bord doré), découpé en rond
    const cadranMat = new THREE.MeshBasicMaterial(surDessus({ color: '#efe3c4' }));
    const rose = new THREE.Mesh(new THREE.CircleGeometry(0.32, 48), cadranMat);
    rose.renderOrder = 20;
    await charger('/images/objet-boussole.webp', cadranMat, (t) => {
      const R = 112 / 512;
      t.repeat.set(2 * R, 2 * R);
      t.offset.set(255 / 512 - R, 1 - 298 / 512 - R);
    });
    const fleche = new THREE.Group();
    const fShape = new THREE.Shape();
    fShape.moveTo(0, 0.3); fShape.lineTo(0.08, 0.14); fShape.lineTo(0.03, 0.14); fShape.lineTo(0.03, -0.06);
    fShape.lineTo(-0.03, -0.06); fShape.lineTo(-0.03, 0.14); fShape.lineTo(-0.08, 0.14); fShape.lineTo(0, 0.3);
    const flecheMat = new THREE.MeshBasicMaterial({ color: '#E8731A', transparent: true, depthTest: false, depthWrite: false, fog: false });
    const contourMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthTest: false, depthWrite: false, fog: false });
    const fMesh = new THREE.Mesh(new THREE.ShapeGeometry(fShape), flecheMat);
    fMesh.renderOrder = 22;
    const fContour = new THREE.Mesh(new THREE.ShapeGeometry(fShape), contourMat);
    fContour.scale.setScalar(1.22);
    fContour.position.y = -0.035;
    fContour.renderOrder = 21;
    const moyeu = new THREE.Mesh(new THREE.CircleGeometry(0.05, 16), flecheMat);
    moyeu.renderOrder = 23;
    fleche.add(fContour, fMesh, moyeu);
    boussole.add(anneau, rose, fleche);
    camera.add(boussole);
    // placement en pixels, recalculé à chaque image (marche aussi si l'écran tourne)
    const placerBoussole = () => {
      const d = 3, H = innerHeight, W = innerWidth;
      const demiH = Math.tan((camera.fov * Math.PI) / 360) * d, parPx = (2 * demiH) / H;
      const diam = Math.min(190, W * 0.44, H * 0.26);
      const cx = W - 16 - diam / 2, cy = 162 + diam / 2;
      boussole.position.set((cx - W / 2) * parPx, (H / 2 - cy) * parPx, -d);
      boussole.scale.setScalar(diam * parPx);
    };
    placerBoussole();

    // ---------- îles, dessinées en code (sable, herbe, un petit palmier), avec une étoile à ramasser
    const sable = new THREE.MeshLambertMaterial({ color: '#f1d9a7' });
    const herbe = new THREE.MeshLambertMaterial({ color: '#3aa565' });
    const nouvelleIle = () => {
      const g = new THREE.Group();
      const s = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.25, 0.3, 24), sable);
      s.position.y = 0.05;
      s.receiveShadow = true;
      const h = new THREE.Mesh(new THREE.SphereGeometry(0.62, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), herbe);
      h.position.set(-0.25, 0.18, -0.2);
      h.scale.y = 0.6;
      const tronc = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 1.2, 6), bois);
      tronc.position.set(0.35, 0.75, -0.1);
      tronc.rotation.z = -0.15;
      tronc.castShadow = true;
      g.add(s, h, tronc);
      for (let k = 0; k < 5; k++) {
        const f = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.7, 5), new THREE.MeshLambertMaterial({ color: '#2E8B57' }));
        f.position.set(0.44, 1.35, -0.1);
        f.rotation.set(0, (k / 5) * Math.PI * 2, 1.9);
        f.translateY(0.3);
        g.add(f);
      }
      const etoile = api.copie('etoile');
      etoile.position.set(0, 1.0, 0.35);
      g.add(etoile);
      g.userData.etoile = etoile;
      g.scale.setScalar(0.01);
      scene.add(g);
      return g;
    };

    // ---------- partie
    const caps = tirerCaps();
    let manche = 0, score = 0, erreurs = 0, indice = 0; // indice = cap du bateau, 0 = nord, de 45° en 45° (sens des aiguilles)
    let attend = false, tourne = false;
    let angle = 0; // angle affiché (suit indice en douceur)
    const bonne = () => INDEX[caps[manche]];
    const ecrire = () => hud.consigne(`Cap : ${caps[manche]} · actuel : ${DIRECTIONS[indice]}`);

    const tourner = (sens) => {
      if (!attend || tourne) return;
      indice = (indice + sens + 8) % 8;
      ecrire();
      tourne = true;
      api.apres(0.22, () => { tourne = false; });
    };

    const naviguer = async () => {
      if (!attend || tourne) return;
      if (indice !== bonne()) {
        erreurs++;
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        hud.bandeau(`Ça, c’est ${VERS[DIRECTIONS[indice]]}`, '#C0392B', 1700);
        api.dire(`Là, le bateau va vers ${VERS[DIRECTIONS[indice]]}. ${AIDE[caps[manche]]}`);
        return;
      }
      attend = false;
      api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
      hud.bandeau('Bon cap ! Terre en vue !', '#2E8B57', 1100);
      // l'île apparaît droit devant
      const a = (indice * Math.PI) / 4;
      const dir = new THREE.Vector3(Math.sin(a), 0, -Math.cos(a));
      ile = nouvelleIle();
      ile.position.copy(bateau.position).addScaledVector(dir, DIST);
      await api.tween(ile.scale, { x: 1, y: 1, z: 1 }, 0.5, 'rebond');
      // le bateau avance jusqu'au bord de l'île
      const arrivee = bateau.position.clone().addScaledVector(dir, DIST - 1.9);
      await api.tween(bateau.position, { x: arrivee.x, z: arrivee.z }, 1.6, 'entreeSortie');
      // Renardeau ramasse l'étoile
      const e = ile.userData.etoile;
      const pos = e.getWorldPosition(new THREE.Vector3());
      api.etinceler(pos);
      ile.remove(e);
      hud.score(++score);
      api.jouer('Victory_Cheer', { boucle: false, puis: 'Idle_11' });
      hud.bandeau('Une étoile !', '#1F5B45', 900);
      await api.attendre(1.1);
      manche++;
      if (manche >= NB_CAPS) {
        api.jouer('Victory_Cheer');
        hud.consigne('Bravo, capitaine !');
        return api.terminer(erreurs <= 1 ? 3 : erreurs <= 3 ? 2 : 1,
          `Bravo, capitaine ! ${NB_CAPS} étoiles. La boussole indique le nord : elle aidait les marins à trouver leur route au grand large.`);
      }
      // on repart : l'île s'efface doucement derrière le bateau
      const ancienne = ile;
      ile = null;
      api.tween(ancienne.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.6, 'entreeSortie').then(() => scene.remove(ancienne));
      ecrire();
      api.dire(CAP_TEXTE[caps[manche]]);
      attend = true;
    };

    api.boutons([
      { html: '↺', classe: 'bleu', action: () => tourner(-1), touche: 'ArrowLeft' },
      { html: '⛵', classe: 'vert', action: () => naviguer(), touche: 'Enter' },
      { html: '↻', classe: 'bleu', action: () => tourner(1), touche: 'ArrowRight' },
    ]);

    await chargementFond;
    ecrire();
    api.dire('Au quinzième siècle, les marins partent au grand large sur des caravelles. La boussole indique le nord : elle les aide à trouver leur route. Tourne, puis touche le bateau pour naviguer.');
    attend = true;
    api.apres(7, () => { if (manche === 0 && attend) api.dire(CAP_TEXTE[caps[0]]); }); // après la phrase d'accueil

    // état lisible par le test
    window.__caravelle = () => {
      return { manche, cap: caps[manche], indice, bon: manche < NB_CAPS ? bonne() : null, attend: attend && !tourne, score, erreurs, fini: api.etat.fini, caps, sillage:sillage.children.length, capActuel:VERS[DIRECTIONS[indice]] };
    };

    let t = 0;
    return (dt) => {
      t += dt;
      // le bateau tourne en douceur vers le cap choisi (par le plus court chemin)
      const vise2 = (indice * Math.PI) / 4;
      let ecart = vise2 - angle;
      ecart = Math.atan2(Math.sin(ecart), Math.cos(ecart));
      angle += ecart * Math.min(1, dt * 12);
      bateau.rotation.y = -angle;
      sillage.rotation.y=-angle;sillage.position.set(bateau.position.x,0,bateau.position.z);ecume.opacity=attend ? .20 : .50;
      bateau.rotation.z = Math.sin(t * 1.6) * 0.03; // il se balance sur les vagues
      bateau.position.y = Math.sin(t * 2.1) * 0.04;
      renard.groupe.rotation.y = angle; // Renardeau regarde toujours l'enfant
      fleche.rotation.z = -angle;
      // cap au sud : les voiles passent devant Renardeau, on les rend un peu transparentes pour le voir
      voileMat.opacity = 1 - 0.5 * Math.max(0, -Math.cos(angle));
      bandeVoile.material.opacity = voileMat.opacity;
      fanion.rotation.x = Math.sin(t * 6) * 0.15;
      vagues.offset.x = Math.sin(t * 0.3) * 0.05;
      vagues.offset.y = t * 0.02;
      if (ile && ile.userData.etoile.parent) ile.userData.etoile.rotation.y += dt * 2;
      placerBoussole();
      suivre(false);
    };
  },
};
