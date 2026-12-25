// jeux/glacon-fond.js
// Jeu — Le glaçon voyageur (chimie, après la leçon 218 « L'eau qui gèle et la glace qui fond »).
// Sur une table de laboratoire dessinée en code, une coupelle de verre contient de la glace, de l'eau liquide ou
// de la vapeur. Renardeau demande un état ; l'enfant appuie sur « Chauffer » ou « Refroidir ». Chaque appui fait
// changer l'eau d'un seul état (glace ⇄ eau ⇄ vapeur), le thermomètre montre la température (0 °C, 100 °C).
// Une erreur est toujours expliquée. Pas de chrono, pas de vies. 8 manches.
const NOMS = ['de la glace', "de l'eau liquide", 'de la vapeur'];
const ETIQ = [['GLACE', 'solide'], ['EAU', 'liquide'], ['VAPEUR', 'gaz']];
const COUL = ['#2864B7', '#2E8B57', '#7754BC'];
const TEMP = [-10, 20, 100];
const DEMANDES = [
  'Je voudrais de la glace, pour rafraîchir mon jus.',
  "Je voudrais de l'eau liquide, pour arroser une fleur.",
  "Je voudrais de la vapeur d'eau, toute légère.",
];
const EXPLIQUE = {
  '0+': "Au chaud, la glace fond : elle devient de l'eau liquide.",
  '1+': "À pression atmosphérique normale, l'eau bout vers 100 °C. La vapeur est invisible ; les petites gouttes du nuage la rendent visible.",
  '2-': "En refroidissant, la vapeur redevient de l'eau liquide.",
  '1-': "Sous 0 degré, l'eau gèle : elle devient de la glace.",
  '0-': "C'est déjà de la glace : le froid ne la fait pas fondre.",
  '2+': "C'est déjà de la vapeur : la chauffer encore ne la change pas.",
};
const IDEE = "Simulation : l'eau gèle vers 0 °C, la glace fond et l'eau bout vers 100 °C à pression normale. Le nuage blanc représente les gouttelettes condensées.";
const N = 8;
const UN = [[0, 1], [1, 0], [1, 2], [2, 1]];
const DEUX = [[0, 2], [2, 0]];
export const cibleChangement=(de,dir)=>Math.max(0,Math.min(2,de+dir));
export const tirageTransitions=(melanger)=>[...melanger(UN),...melanger([...DEUX,...melanger(UN).slice(0,2)])];

const arrondi = (g, x, y, w, h, r) => {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
};

export default {
  id: 'glacon-fond',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 4.4, 11.5], [0, 2.4, 0]], couche: [[0, 3.4, 10], [0, 2.2, 0]] });

    // ---------- table de laboratoire
    const BX = 0.35;
    const bois = new THREE.MeshLambertMaterial({ color: '#C98B4E' });
    const plateau = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.12, 1.5), bois);
    plateau.position.set(0.3, 1.44, 0);
    plateau.castShadow = plateau.receiveShadow = true;
    scene.add(plateau);
    // Laboratoire de démonstration : surface carrelée, protection transparente et petits boutons lumineux.
    const acier=new THREE.MeshStandardMaterial({color:'#BCCBD1',metalness:.4,roughness:.4}),fondMat=new THREE.MeshLambertMaterial({color:'#CFE1E4'});
    const box=(x,y,z,w,h,d,m)=>{const a=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);a.position.set(x,y,z);scene.add(a);return a;};
    box(.30,1.507,0,2.73,.014,1.43,fondMat);
    for(let i=0;i<7;i++)box(-.98+i*.42,1.516,0,.011,.004,1.4,acier);
    for(let i=0;i<4;i++)box(.3,1.516,-.60+i*.40,2.69,.004,.012,acier);
    for(const x of [-.94,1.56])box(x,2.12,-.66,.08,1.24,.08,acier);
    const ecran=box(.3,2.11,-.68,2.5,1.17,.03,new THREE.MeshBasicMaterial({color:'#D0F1FF',opacity:.17,transparent:true,depthWrite:false}));
    box(.3,2.73,-.68,2.58,.055,.05,acier);

    for (const [x, z] of [[-0.95, -0.62], [1.55, -0.62], [-0.95, 0.62], [1.55, 0.62]]) {
      const pied = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.38, 0.12), bois);
      pied.position.set(x, 0.69, z);
      pied.castShadow = true;
      scene.add(pied);
    }

    // plaque qui chauffe (orange) ou refroidit (bleu)
    const plaqueMat = new THREE.MeshLambertMaterial({ color: '#5B6577', emissive: '#E8731A', emissiveIntensity: 0 });
    const plaque = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 1.02, 0.14, 40), plaqueMat);
    plaque.position.set(BX, 1.57, 0);
    plaque.castShadow = plaque.receiveShadow = true;
    scene.add(plaque);
    const Y0 = 1.64;

    // coupelle de verre
    const verre = new THREE.MeshPhongMaterial({ color: '#DFF3FF', transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false, shininess: 80 });
    const paroi = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.72, 0.7, 40, 1, true), verre);
    paroi.position.set(BX, Y0 + 0.35, 0);
    paroi.renderOrder = 3;
    const fond = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.03, 40), verre);
    fond.position.set(BX, Y0 + 0.015, 0);
    const bord = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.03, 8, 48), new THREE.MeshPhongMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.75 }));
    bord.rotation.x = Math.PI / 2;
    bord.position.set(BX, Y0 + 0.7, 0);
    scene.add(paroi, fond, bord);

    // eau liquide
    const eauGeo = new THREE.CylinderGeometry(0.85, 0.7, 0.56, 40);
    eauGeo.translate(0, 0.28, 0);
    const eau = new THREE.Mesh(eauGeo, new THREE.MeshPhongMaterial({ color: '#2864B7', transparent: true, opacity: 0.72, shininess: 90 }));
    eau.position.set(BX, Y0 + 0.03, 0);
    eau.renderOrder = 1;
    scene.add(eau);

    // glaçons (cubes dessinés en code)
    const glaceMat = new THREE.MeshPhongMaterial({ color: '#CDEEFF', transparent: true, opacity: 0.9, shininess: 120, specular: '#FFFFFF' });
    const glace = new THREE.Group();
    for (const [c, x, z, r] of [[0.62, -0.18, 0.08, 0.4], [0.46, 0.26, -0.15, -0.35]]) {
      const geo = new THREE.BoxGeometry(c, c, c);
      geo.translate(0, c / 2, 0);
      const m = new THREE.Mesh(geo, glaceMat);
      m.castShadow = true;
      m.renderOrder = 2;
      m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: '#FFFFFF' })));
      m.position.set(x, 0, z);
      m.rotation.y = r;
      glace.add(m);
    }
    glace.position.set(BX, Y0 + 0.03, 0);
    scene.add(glace);

    // vapeur : bouffées blanches qui montent
    const bouffees = [];
    for (let i = 0; i < 8; i++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), new THREE.MeshLambertMaterial({ color: '#FFFFFF', transparent: true, opacity: 0, depthWrite: false }));
      m.renderOrder = 4;
      m.visible = false;
      scene.add(m);
      bouffees.push({ m, p: i / 8, dx: ((i * 37) % 10) / 10 - 0.5 });
    }

    // flocons qui tombent quand on refroidit
    const flocons = [];
    const flocGeo = new THREE.OctahedronGeometry(0.08);
    const flocMat = new THREE.MeshLambertMaterial({ color: '#FFFFFF', emissive: '#BFE6FF', emissiveIntensity: 0.4 });
    const neiger = () => {
      for (let i = 0; i < 18; i++) {
        const m = new THREE.Mesh(flocGeo, flocMat);
        m.position.set(BX + (Math.random() - 0.5) * 1.8, 3.4 + Math.random() * 0.8, (Math.random() - 0.5) * 0.8 + 0.3);
        scene.add(m);
        flocons.push({ m, v: 1.2 + Math.random() * 0.8 });
      }
    };

    // étiquette de l'état, accrochée devant la table
    const cEtiq = document.createElement('canvas');
    cEtiq.width = 512; cEtiq.height = 192;
    const texEtiq = new THREE.CanvasTexture(cEtiq);
    texEtiq.colorSpace = THREE.SRGBColorSpace;
    const panneau = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.5625), new THREE.MeshBasicMaterial({ map: texEtiq, transparent: true }));
    panneau.position.set(BX, 1.12, 0.78);
    scene.add(panneau);
    const etiquette = (i) => {
      const g = cEtiq.getContext('2d');
      g.clearRect(0, 0, 512, 192);
      arrondi(g, 6, 6, 500, 180, 36);
      g.fillStyle = '#FFF8EC'; g.fill();
      g.lineWidth = 10; g.strokeStyle = COUL[i]; g.stroke();
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = '#23324A'; g.font = 'bold 84px sans-serif';
      g.fillText(ETIQ[i][0], 256, 80);
      g.fillStyle = COUL[i]; g.font = 'bold 44px sans-serif';
      g.fillText(ETIQ[i][1], 256, 150);
      texEtiq.needsUpdate = true;
    };

    // thermomètre (dessiné sur une toile, redessiné quand la température change)
    const cTh = document.createElement('canvas');
    cTh.width = 200; cTh.height = 720;
    const texTh = new THREE.CanvasTexture(cTh);
    texTh.colorSpace = THREE.SRGBColorSpace;
    const thermo = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 3.24), new THREE.MeshBasicMaterial({ map: texTh, transparent: true }));
    thermo.position.set(2.25, 2.27, 0.2);
    thermo.rotation.y = -0.15;
    const poteau = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.66, 12), new THREE.MeshLambertMaterial({ color: '#23324A' }));
    poteau.position.set(2.25, 0.33, 0.2);
    const socle = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.4, 0.08, 24), new THREE.MeshLambertMaterial({ color: '#23324A' }));
    socle.position.set(2.25, 0.04, 0.2);
    scene.add(thermo, poteau, socle);
    const Yt = (t) => 590 - (Math.max(-20, Math.min(110, t)) + 20) / 130 * 520;
    const dessinerThermo = (T) => {
      const g = cTh.getContext('2d');
      const X = 52;
      g.clearRect(0, 0, 200, 720);
      arrondi(g, 6, 6, 188, 708, 30);
      g.fillStyle = '#FFF8EC'; g.fill();
      g.lineWidth = 6; g.strokeStyle = '#23324A'; g.stroke();
      arrondi(g, X - 14, 40, 28, 590, 14);
      g.fillStyle = '#FFFFFF'; g.fill();
      g.lineWidth = 4; g.stroke();
      g.beginPath(); g.arc(X, 650, 34, 0, Math.PI * 2);
      g.fillStyle = '#C0392B'; g.fill(); g.stroke();
      const y = Yt(T);
      g.fillStyle = '#C0392B';
      g.fillRect(X - 8, y, 16, 640 - y);
      g.strokeStyle = '#23324A';
      for (let t = -20; t <= 110; t += 10) {
        const long = t % 50 === 0 || t === 0;
        g.lineWidth = long ? 4 : 2;
        g.beginPath(); g.moveTo(X + 16, Yt(t)); g.lineTo(X + (long ? 38 : 28), Yt(t)); g.stroke();
      }
      g.fillStyle = '#23324A'; g.font = 'bold 28px sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle';
      g.fillText('100 °C', X + 42, Yt(100));
      g.fillText('0 °C', X + 42, Yt(0));
      g.fillStyle = '#C0392B'; g.font = 'bold 30px sans-serif';
      g.fillText(`${Math.round(T)} °C`, X + 40, 655);
      texTh.needsUpdate = true;
    };

    // ---------- Renardeau et sa tasse compagnon
    renard.groupe.position.set(-1.85, 0, 2.2);
    renard.groupe.rotation.y = 0.35;
    let tasse = null;
    try { tasse = await api.objet('tasse', { taille: 0.4, position: [-0.72, 1.5, 0.3], tourne: 0.4, toucher: true }); } catch (e) { tasse = null; }

    // ---------- état du jeu
    const niv = { g: 1, e: 0, v: 0 };
    const th = { t: TEMP[0] };
    const tirage=tirageTransitions(api.melanger);
    let manche = -1, juste = 0, ouvert = false, etatEau = 0, cible = 0, sansFaute = true, temps = 0, derniere = IDEE, dernierT = null;

    const exposer = () => {
      window['__glacon-fond'] = { ouvert, manche, etat: etatEau, cible, besoin: Math.sign(cible - etatEau), juste, fini: api.etat.fini };
    };
    const parler = (t, dit = t) => { derniere = t; hud.question(t); api.dire(dit); };

    const changer = (vers, duree = 1) => {
      etatEau = vers;
      api.tween(niv, { g: vers === 0 ? 1 : 0, e: vers === 1 ? 1 : 0, v: vers === 2 ? 1 : 0 }, duree, 'entreeSortie');
      api.tween(th, { t: TEMP[vers] }, duree, 'entreeSortie');
      api.apres(duree * 0.6, () => etiquette(vers));
    };
    const effet = (dir) => {
      plaqueMat.emissive.set(dir > 0 ? '#E8731A' : '#2864B7');
      plaqueMat.emissiveIntensity = 0.9;
      api.tween(plaqueMat, { emissiveIntensity: 0 }, 1.6, 'entreeSortie');
      if (dir > 0) {
        api.etinceler(new THREE.Vector3(BX - 0.6, Y0, 0.75), '#E8731A');
        api.apres(0.3, () => api.etinceler(new THREE.Vector3(BX + 0.6, Y0, 0.75), '#C0392B'));
      } else neiger();
    };
    // l'eau est déjà au bout (glace qu'on refroidit, vapeur qu'on chauffe) : elle ne change pas d'état
    const bloque = (de, dir) => {
      api.tween(th, { t: TEMP[de] + dir * 12 }, 0.5, 'sortie').then(() => api.tween(th, { t: TEMP[de] }, 0.6, 'entreeSortie'));
      if (de === 0) api.tween(glace.rotation, { z: 0.15 }, 0.1, 'sortie').then(() => api.tween(glace.rotation, { z: 0 }, 0.6, 'elastique'));
      else api.tween(niv, { v: 1.4 }, 0.4, 'sortie').then(() => api.tween(niv, { v: 1 }, 0.6, 'entreeSortie'));
    };

    const rouvrir = () => { ouvert = true; exposer(); };

    const finir = () => {
      ouvert = false;
      hud.consigne('');
      parler("Le chaud fait fondre la glace et bouillir l'eau. Le froid fait geler l'eau.");
      api.jouer(juste >= 4 ? 'Victory_Cheer' : 'Motivational_Cheer');
      tasse?.jouer('Danse');
      api.terminer(juste >= 7 ? 3 : juste >= 4 ? 2 : 1, `${juste} sur ${N} du premier coup. Le chaud fait fondre la glace, le froid fait geler l'eau !`);
      exposer();
    };

    const nouvelle = () => {
      manche++;
      hud.temps(manche / N);
      if (manche >= N) return finir();
      const [de, vers] = tirage[manche];
      cible = vers;
      sansFaute = true;
      changer(de, 0.6);
      hud.consigne(`Manche ${manche + 1} / ${N} : chauffer ou refroidir ?`);
      parler(`Voici ${NOMS[de]}. ${DEMANDES[vers]}`);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      exposer();
      api.apres(1.2, rouvrir);
    };

    const reussir = (expl) => {
      if (sansFaute) hud.score(++juste);
      hud.bandeau(sansFaute ? 'Bravo !' : 'Tu y es arrivé !', '#2E8B57', 1200);
      api.etinceler(new THREE.Vector3(BX, Y0 + 0.8, 0.8));
      parler(expl, `Bravo ! ${expl}`);
      api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
      tasse?.reagir(true);
      hud.temps((manche + 1) / N);
      api.apres(3.8, nouvelle);
    };

    const agir = async (dir) => {
      if (!ouvert) return;
      ouvert = false;
      exposer();
      const de = etatEau;
      const besoin = Math.sign(cible - de);
      const vers = cibleChangement(de,dir);
      const expl = EXPLIQUE[`${de}${dir > 0 ? '+' : '-'}`];
      effet(dir);
      if (vers !== de) changer(vers, 1); else bloque(de, dir);
      await api.attendre(1.1);
      if (dir === besoin) {
        if (vers === cible) return reussir(expl);
        hud.bandeau('Bien !', '#2E8B57', 900);
        parler(`${expl} Ce n'est pas encore ${NOMS[cible]}.`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        api.apres(2, rouvrir);
      } else {
        sansFaute = false;
        const il = besoin > 0 ? 'chauffer' : 'refroidir';
        hud.bandeau(`Il fallait ${il}`, '#C0392B', 2000);
        const t = `${expl} Pour obtenir ${NOMS[cible]}, il faut ${il}.`;
        parler(t, `Pas tout à fait. ${t}`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        tasse?.reagir(false);
        api.apres(3, rouvrir);
      }
    };

    api.boutons([
      { html: '🔥 Chauffer', classe: 'texte', action: () => agir(1), touche: 'c' },
      { html: '❄️ Refroidir', classe: 'bleu texte', action: () => agir(-1), touche: 'r' },
    ]);
    api.touchable(renard.groupe, () => { api.dire(derniere); api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' }); });

    // ---------- présentation
    etiquette(0);
    dessinerThermo(th.t);
    hud.score(0);
    hud.temps(0);
    hud.consigne('Simulation du laboratoire : chauffe ou refroidis.');
    hud.question(IDEE);
    api.dire(`Le glaçon voyageur ! ${IDEE}`);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    exposer();
    api.apres(6, nouvelle);

    return (dt) => {
      temps += dt;
      // glace et eau
      glace.visible = niv.g > 0.02;
      const sg = 0.45 + 0.55 * niv.g;
      glace.scale.set(sg, Math.max(0.02, niv.g), sg);
      eau.visible = niv.e > 0.02;
      const se = 0.86 + 0.14 * niv.e;
      eau.scale.set(se, Math.max(0.02, niv.e), se);
      // vapeur
      bouffees.forEach((b, i) => {
        b.p = (b.p + dt * 0.45) % 1;
        const op = Math.min(1, niv.v * 0.85 * Math.sin(Math.PI * b.p));
        b.m.visible = op > 0.01;
        if (!b.m.visible) return;
        b.m.material.opacity = op;
        b.m.position.set(BX + b.dx * 0.5 + Math.sin(temps * 1.5 + i) * 0.12, Y0 + 0.55 + b.p * 1.7, 0.1 + b.dx * 0.2);
        b.m.scale.setScalar(0.6 + b.p);
      });
      // flocons
      for (let i = flocons.length - 1; i >= 0; i--) {
        const f = flocons[i];
        f.m.position.y -= f.v * dt;
        f.m.rotation.y += dt * 3;
        if (f.m.position.y < Y0 + 0.2) { scene.remove(f.m); flocons.splice(i, 1); }
      }
      // thermomètre
      const r = Math.round(th.t);
      if (r !== dernierT) { dernierT = r; dessinerThermo(th.t); }
    };
  },
};
