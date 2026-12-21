// jeux/pont-contraires.js
// Jeu — Le pont des contraires (français, leçon 104 « Les contraires et les familles de mots »).
// Un mot est écrit sur le panneau de la rive. Trois planches flottent en bas de l'écran : l'enfant touche celle qui
// porte le CONTRAIRE du mot. La planche vole se poser sur le pont et Renardeau avance d'un pas au-dessus de la rivière.
// Les planches pièges sont des mots de la même famille, des mots en « re » (= encore) ou de sens proche :
// chaque erreur est expliquée. Pas de chrono, pas de vies. Décor, pont et planches dessinés en code.

const MANCHES = 8;
const IDEE = "Des mots contraires veulent dire l'inverse : lourd et léger. Un petit morceau au début peut fabriquer un contraire : invisible, décoller.";

// m : le mot de la rive ; c : son contraire ; p : deux pièges [mot, type, texte]. Types : f = même famille,
// re = « re » (encore), s = sens proche, a = autre (texte fourni). Aucun piège n'est un contraire du mot.
const ITEMS = [
  // contraires fabriqués avec un petit morceau au début du mot
  { m: 'visible', c: 'invisible', p: [['vision', 'f'], ['visibilité', 'f']] },
  { m: 'possible', c: 'impossible', p: [['possibilité', 'f'], ['facile', 'a', "« Facile » ne veut pas dire l'inverse de « possible »."]] },
  { m: 'heureux', c: 'malheureux', p: [['bonheur', 'f'], ['joyeux', 's']] },
  { m: 'content', c: 'mécontent', p: [['contenter', 'f'], ['ravi', 's']] },
  { m: 'poli', c: 'impoli', p: [['politesse', 'f'], ['merci', 'a', "« Merci » est un mot poli : ce n'est pas l'inverse."]] },
  { m: 'connu', c: 'inconnu', p: [['connaître', 'f'], ['célèbre', 's']] },
  { m: 'coller', c: 'décoller', p: [['recoller', 're'], ['colle', 'f']] },
  { m: 'faire', c: 'défaire', p: [['refaire', 're'], ['fabriquer', 's']] },
  { m: 'plier', c: 'déplier', p: [['replier', 're'], ['pli', 'f']] },
  { m: 'habiller', c: 'déshabiller', p: [['rhabiller', 're'], ['habit', 'f']] },
  { m: 'boutonner', c: 'déboutonner', p: [['reboutonner', 're'], ['bouton', 'f']] },
  // contraires qui ne se ressemblent pas
  { m: 'lourd', c: 'léger', p: [['lourdeur', 'f'], ['alourdir', 'f']] },
  { m: 'grand', c: 'petit', p: [['grandir', 'f'], ['immense', 's']] },
  { m: 'chaud', c: 'froid', p: [['chaleur', 'f'], ['brûlant', 's']] },
  { m: 'ouvrir', c: 'fermer', p: [['rouvrir', 're'], ['ouverture', 'f']] },
  { m: 'plein', c: 'vide', p: [['remplir', 'f'], ['complet', 's']] },
  { m: 'allumer', c: 'éteindre', p: [['rallumer', 're'], ['lumière', 'f']] },
  { m: 'jour', c: 'nuit', p: [['journée', 'f'], ['matin', 'a', "Le matin est un moment du jour : ce n'est pas l'inverse."]] },
  { m: 'monter', c: 'descendre', p: [['remonter', 're'], ['montée', 'f']] },
  { m: 'lent', c: 'rapide', p: [['lenteur', 'f'], ['ralentir', 'f']] },
  { m: 'propre', c: 'sale', p: [['propreté', 'f'], ['lavé', 'a', "Ce qui est lavé est propre : ce n'est pas l'inverse."]] },
];

// planches de choix : fixées à l'écran (coordonnées normalisées), en bas, sous la scène
const NIV = [-0.36, -0.52, -0.68]; // centre vertical de chaque planche
const DEMI = 0.065; // demi-hauteur d'une planche
const LARG = 0.78; // demi-largeur d'une planche
const D = 5; // distance à la caméra (m)

// la rivière et le pont
const BORD_PRES = -1.6, BORD_LOIN = -7.2, EAU = -0.35, PAS = 0.7;
const slotZ = (k) => BORD_PRES - PAS / 2 - PAS * k;
const X_RENARD = -0.5;
const POLICE = '"Baloo 2", "Nunito", "Trebuchet MS", system-ui, sans-serif';

/** Espaces insécables du français. */
const nb = (t) => t.replace(/ ([:!?;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');

export default {
  id: 'pont-contraires',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.cadrer({ debout: [[0, 9, 7], [0, 0, -2.5]], couche: [[0, 7.5, 8.5], [0, 0, -3.5]] });
    api.boutons([]);

    const lambert = (c) => new THREE.MeshLambertMaterial({ color: c });

    // ---------- textes écrits dans un canvas (planches et panneau)
    function ardoise(largeur, hauteur) {
      const c = document.createElement('canvas');
      c.width = largeur;
      c.height = hauteur;
      const g = c.getContext('2d');
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      const arrondi = (x, y, w, h, r) => {
        g.beginPath();
        g.moveTo(x + r, y);
        g.arcTo(x + w, y, x + w, y + h, r);
        g.arcTo(x + w, y + h, x, y + h, r);
        g.arcTo(x, y + h, x, y, r);
        g.arcTo(x, y, x + w, y, r);
        g.closePath();
      };
      const ecrire = (texte, s) => {
        const W = c.width, H = c.height, e = Math.round(H * (s.epais || 0.08));
        g.clearRect(0, 0, W, H);
        g.fillStyle = s.bord;
        g.fillRect(0, 0, W, H);
        if (s.bois) {
          const d = g.createLinearGradient(0, 0, 0, H);
          d.addColorStop(0, '#E6B87F');
          d.addColorStop(1, '#C68A4E');
          g.fillStyle = d;
        } else g.fillStyle = s.fond;
        arrondi(e, e, W - 2 * e, H - 2 * e, e);
        g.fill();
        if (s.bois) {
          g.strokeStyle = 'rgba(110,65,25,0.22)';
          g.lineWidth = 3;
          for (let k = 1; k < 4; k++) {
            const y = e + (k * (H - 2 * e)) / 4;
            g.beginPath();
            g.moveTo(e * 2, y);
            g.bezierCurveTo(W * 0.3, y - 5, W * 0.6, y + 5, W - e * 2, y);
            g.stroke();
          }
        }
        let px = Math.round(H * 0.56);
        g.font = `800 ${px}px ${POLICE}`;
        while (px > 12 && g.measureText(texte).width > W - 5 * e) {
          px -= 2;
          g.font = `800 ${px}px ${POLICE}`;
        }
        g.fillStyle = s.couleur;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(texte, W / 2, H / 2 + px * 0.05);
        tex.needsUpdate = true;
      };
      return { tex, ecrire };
    }
    const STYLES = {
      bois: { bois: true, bord: '#7A4A22', couleur: '#23324A' },
      or: { bois: true, bord: '#F2B33D', couleur: '#23324A', epais: 0.14 },
      gris: { fond: '#D5D9DF', bord: '#9AA3AF', couleur: '#6B7480' },
      panneau: { fond: '#FFF8EC', bord: '#E8731A', couleur: '#23324A', epais: 0.07 },
    };

    // ---------- décor : deux rives, la rivière, des sapins, des roseaux, des fleurs (formes simples)
    const herbe = lambert('#8fd16a'), terre = lambert('#A9784A');
    const rive = (prof, z) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(40, 1, prof), [terre, terre, herbe, terre, terre, terre]);
      m.position.set(0, -0.5, z);
      m.receiveShadow = true;
      scene.add(m);
    };
    rive(20, BORD_PRES + 10);
    rive(30, BORD_LOIN - 15);
    const eau = new THREE.Mesh(new THREE.PlaneGeometry(40, BORD_PRES - BORD_LOIN), lambert('#4C9BE0'));
    eau.rotation.x = -Math.PI / 2;
    eau.position.set(0, EAU, (BORD_PRES + BORD_LOIN) / 2);
    eau.receiveShadow = true;
    scene.add(eau);

    // petites rides blanches qui suivent le courant
    const rides = [];
    for (let i = 0; i < 16; i++) {
      const r = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.06), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.55 }));
      r.rotation.x = -Math.PI / 2;
      r.position.set(-7 + Math.random() * 14, EAU + 0.01, BORD_LOIN + 0.3 + Math.random() * (BORD_PRES - BORD_LOIN - 0.6));
      r.userData.v = 0.35 + Math.random() * 0.4;
      scene.add(r);
      rides.push(r);
    }

    const sapin = (x, z, s) => {
      const a = new THREE.Group();
      const t = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.9, 8), lambert('#8a5a33'));
      t.position.y = 0.45;
      a.add(t);
      ['#2e8b57', '#3aa565', '#1f5b45'].forEach((c, k) => {
        const f = new THREE.Mesh(new THREE.ConeGeometry(0.8 - k * 0.17, 1.3, 9), lambert(c));
        f.position.y = 1.2 + k * 0.6;
        f.castShadow = true;
        a.add(f);
      });
      a.position.set(x, 0, z);
      a.scale.setScalar(s);
      scene.add(a);
    };
    [[-3.3, -8.7, 1], [-1.9, -11, 1.2], [3.1, -9.8, 1.1], [1, -13, 1.3], [-4.6, -12, 1.2], [4.7, -12.6, 1.3]].forEach(([x, z, s]) => sapin(x, z, s));

    const roseau = new THREE.CylinderGeometry(0.03, 0.04, 0.7, 5);
    for (let i = 0; i < 18; i++) {
      const x = (i % 2 ? 1 : -1) * (1.5 + ((i * 7) % 9) * 0.5);
      const z = i < 9 ? BORD_PRES - 0.1 : BORD_LOIN + 0.1;
      const r = new THREE.Mesh(roseau, lambert(i % 3 ? '#3aa565' : '#2e8b57'));
      r.position.set(x, EAU + 0.3, z);
      r.rotation.z = ((i % 5) - 2) * 0.08;
      scene.add(r);
    }
    const fleurGeo = new THREE.SphereGeometry(0.09, 8, 6);
    const couleursFleurs = ['#F2B33D', '#C0392B', '#7754BC', '#ffffff', '#E8731A'];
    for (let i = 0; i < 22; i++) {
      const loin = i % 2 === 0;
      const x = -4 + ((i * 37) % 80) / 10;
      if (Math.abs(x) < 1.3) continue;
      const z = loin ? BORD_LOIN - 0.4 - ((i * 13) % 30) / 10 : BORD_PRES + 0.3 + ((i * 17) % 20) / 10;
      const f = new THREE.Mesh(fleurGeo, new THREE.MeshLambertMaterial({ color: couleursFleurs[i % 5] }));
      f.position.set(x, 0.09, z);
      scene.add(f);
    }

    // ---------- le pont : pilotis visibles dès le début, une planche par bonne réponse
    const boisFonce = lambert('#6B4423');
    const pilier = new THREE.CylinderGeometry(0.07, 0.08, 0.6, 8);
    const pont = [];
    for (let k = 0; k < MANCHES; k++) {
      for (const x of [-0.8, 0.8]) {
        const p = new THREE.Mesh(pilier, boisFonce);
        p.position.set(x, -0.38, slotZ(k));
        scene.add(p);
      }
      const g = new THREE.Group();
      const planche = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.12, PAS - 0.06), lambert(k % 2 ? '#A86B34' : '#B7793F'));
      planche.position.set(0, -0.06, slotZ(k));
      planche.castShadow = planche.receiveShadow = true;
      g.add(planche);
      for (const x of [-0.98, 0.98]) {
        const poteau = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.55, 6), boisFonce);
        poteau.position.set(x, 0.27, slotZ(k) - PAS / 2 + 0.05);
        const corde = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, PAS), lambert('#8a5a33'));
        corde.position.set(x, 0.5, slotZ(k));
        g.add(poteau, corde);
      }
      g.visible = false;
      scene.add(g);
      pont.push(g);
    }

    // ---------- le panneau de la rive, qui porte le mot
    const pan = ardoise(512, 240);
    const panneau = new THREE.Group();
    const poteau = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.4, 10), boisFonce);
    poteau.position.set(0, 0.7, 0);
    const bordPan = lambert('#E8731A');
    const tab = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.7, 0.06), [bordPan, bordPan, bordPan, bordPan, new THREE.MeshBasicMaterial({ map: pan.tex }), bordPan]);
    tab.position.set(0, 1.65, 0);
    camera.updateMatrixWorld(true);
    tab.quaternion.copy(camera.quaternion);
    panneau.add(poteau, tab);
    panneau.position.set(-1.95, 0, -0.9);
    scene.add(panneau);
    pan.ecrire('Contraires', STYLES.panneau);

    // ---------- les trois planches de choix, posées face à la caméra en bas de l'écran
    const boisPl = lambert('#9C6233');
    const planches = NIV.map(() => {
      const groupe = new THREE.Group();
      groupe.visible = false;
      scene.add(groupe);
      return { groupe, mesh: null, ard: null, base: new THREE.Vector3(), actif: false, choix: null };
    });
    const tanV = () => Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    {
      const W = 2 * LARG * D * tanV() * camera.aspect, H = 2 * DEMI * D * tanV();
      for (const p of planches) {
        p.ard = ardoise(768, Math.max(64, Math.round((768 * H) / W)));
        p.mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), [boisPl, boisPl, boisPl, boisPl, new THREE.MeshBasicMaterial({ map: p.ard.tex }), boisPl]);
        p.groupe.add(p.mesh);
      }
    }
    const placer = () => {
      camera.updateMatrixWorld(true);
      const dir = camera.getWorldDirection(new THREE.Vector3());
      const W = 2 * LARG * D * tanV() * camera.aspect, H = 2 * DEMI * D * tanV();
      planches.forEach((p, i) => {
        const v = new THREE.Vector3(0, NIV[i], 0.5).unproject(camera).sub(camera.position).normalize();
        p.base.copy(camera.position).addScaledVector(v, D / v.dot(dir));
        p.groupe.position.copy(p.base);
        p.groupe.quaternion.copy(camera.quaternion);
        p.mesh.scale.set(W, H, H * 0.25);
      });
      tab.quaternion.copy(camera.quaternion);
    };
    placer();
    addEventListener('resize', () => { placer(); exposer(); });

    // ---------- compagnons (décor vivant, jamais une réponse)
    const [mouton, canard] = await Promise.all([
      api.animal('mouton', { taille: 0.75, position: [1.6, 0, BORD_LOIN - 0.7], tourne: 0, toucher: true }),
      api.animal('canard', { taille: 0.55, position: [1.8, 0, -0.7], tourne: 0, toucher: true }),
    ]);

    // ---------- Renardeau sur la rive
    renard.groupe.position.set(X_RENARD, 0, -1.0);
    renard.groupe.scale.setScalar(0.9);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });

    // ---------- déroulé
    const avec = ITEMS.filter((it) => it.c.endsWith(it.m));
    const sans = ITEMS.filter((it) => !it.c.endsWith(it.m));
    const tirage = api.melanger([...api.melanger(avec).slice(0, 4), ...api.melanger(sans).slice(0, 4)]);
    let manche = -1, juste = 0, erreurs = 0, ouvert = false, fini = false, bon = -1;

    const exposer = () => {
      window['__pont-contraires'] = {
        ouvert, fini, manche, bon,
        actifs: planches.map((p) => p.actif),
        points: NIV.map((cy) => [Math.round(innerWidth / 2), Math.round(((1 - cy) / 2) * innerHeight)]),
      };
    };

    const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
    /** Phrase de bravo, calculée : le petit morceau du début est retrouvé par le code. */
    const bravo = (it) => {
      const morceau = it.c.endsWith(it.m) ? it.c.slice(0, it.c.length - it.m.length) : '';
      return morceau
        ? `Bravo ! Avec le petit morceau « ${morceau} » au début, « ${it.m} » devient « ${it.c} ».`
        : `Bravo ! « ${cap(it.m)} » et « ${it.c} » veulent dire l'inverse.`;
    };
    /** Explication d'une erreur, selon le piège touché. */
    const pourquoi = (it, c) => {
      const debut = c.type === 'f' ? `« ${cap(c.m)} » est de la même famille que « ${it.m} » : ces mots se ressemblent et parlent de la même chose.`
        : c.type === 're' ? `« ${cap(c.m)} », c'est ${it.m} encore.`
        : c.type === 's' ? `« ${cap(c.m)} » veut presque dire la même chose que « ${it.m} ».`
        : c.txt;
      return `${debut} Le contraire de « ${it.m} », c'est « ${it.c} ».`;
    };

    const montrer = (i, c) => {
      const p = planches[i];
      p.choix = c;
      p.actif = true;
      p.ard.ecrire(c.m, STYLES.bois);
      p.groupe.position.copy(p.base);
      p.groupe.scale.setScalar(0.01);
      p.groupe.visible = true;
      p.mesh.rotation.z = 0;
      api.tween(p.groupe.scale, { x: 1, y: 1, z: 1 }, 0.45 + i * 0.08, 'rebond');
    };

    /** Renardeau se retourne, marche jusqu'à z, puis refait face. */
    const avancer = async (z) => {
      await api.tween(renard.groupe.rotation, { y: Math.PI }, 0.3, 'sortie');
      api.jouer('Walking');
      const d = Math.abs(renard.groupe.position.z - z);
      await api.tween(renard.groupe.position, { z }, Math.max(0.5, d / 1.1), 'lineaire');
      api.jouer('Idle_11');
      await api.tween(renard.groupe.rotation, { y: 0 }, 0.3, 'sortie');
    };

    const finir = async () => {
      fini = true;
      ouvert = false;
      exposer();
      hud.question(null);
      hud.consigne('Le pont est fini !');
      pan.ecrire('Bravo !', STYLES.panneau);
      await avancer(BORD_LOIN - 0.6);
      api.jouer(juste >= 4 ? 'Victory_Cheer' : 'Motivational_Cheer');
      api.etinceler(new THREE.Vector3(X_RENARD, 1.2, BORD_LOIN - 0.6));
      mouton?.reagir(true);
      const phrase = `Pont fini ! ${juste} sur ${MANCHES} du premier coup. Les contraires veulent dire l'inverse.`;
      api.dire(phrase);
      api.terminer(juste >= 7 ? 3 : juste >= 4 ? 2 : 1, phrase);
    };

    const nouvelle = () => {
      if (fini) return;
      manche++;
      if (manche >= MANCHES) return finir();
      const it = tirage[manche];
      erreurs = 0;
      const vus = new Set([it.c]);
      const pieges = it.p.filter(([m]) => !vus.has(m) && vus.add(m)).map(([m, type, txt]) => ({ m, type, txt, bon: false }));
      const choix = api.melanger([{ m: it.c, bon: true }, ...pieges]);
      bon = choix.findIndex((c) => c.bon);
      choix.forEach((c, i) => montrer(i, c));
      pan.ecrire(it.m, STYLES.panneau);
      hud.consigne(`Planche ${manche + 1} / ${MANCHES} : touche le contraire`);
      hud.question(nb(`Quel est le contraire de « ${it.m} » ?`));
      api.dire(`Quel est le contraire de ${it.m} ?`);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.apres(0.6, () => { if (!fini) { ouvert = true; exposer(); } });
    };

    const choisir = async (i) => {
      const p = planches[i];
      if (!ouvert || fini || !p.actif) return;
      ouvert = false;
      exposer();
      const it = tirage[manche];
      if (i === bon) {
        if (erreurs === 0) hud.score(++juste);
        hud.temps((manche + 1) / MANCHES);
        hud.bandeau(erreurs === 0 ? 'Bravo !' : 'Bien joué !', '#2E8B57', 1000);
        const txt = bravo(it);
        hud.question(nb(txt));
        api.dire(txt);
        planches.forEach((q, j) => { if (j !== i) { q.actif = false; api.tween(q.groupe.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.3, 'sortie'); } });
        p.actif = false;
        exposer();
        // la planche s'envole et se pose sur le pont
        const z = slotZ(manche);
        api.tween(p.groupe.scale, { x: 0.35, y: 0.35, z: 0.35 }, 0.55, 'entreeSortie');
        await api.tween(p.groupe.position, { x: 0, y: 1.2, z }, 0.55, 'entreeSortie');
        p.groupe.visible = false;
        const b = pont[manche];
        b.position.y = 1.2;
        b.visible = true;
        await api.tween(b.position, { y: 0 }, 0.45, 'rebond');
        api.etinceler(new THREE.Vector3(0, 0.3, z));
        mouton?.reagir(true);
        await avancer(z);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        api.apres(2.2, nouvelle);
      } else {
        erreurs++;
        p.actif = false;
        p.ard.ecrire(p.choix.m, STYLES.gris);
        api.tween(p.mesh.rotation, { z: 0.06 }, 0.08, 'sortie').then(() => api.tween(p.mesh.rotation, { z: 0 }, 0.5, 'elastique'));
        planches[bon].ard.ecrire(it.c, STYLES.or);
        const txt = pourquoi(it, p.choix);
        hud.bandeau('Pas tout à fait', '#C0392B', 1600);
        hud.question(nb(txt));
        api.dire(`Pas tout à fait. ${txt}`);
        hud.consigne(nb(`Essaie encore : le contraire de « ${it.m} »`));
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        canard?.reagir(false);
        exposer();
        api.apres(2.5, () => { if (!fini) { ouvert = true; exposer(); } });
      }
    };

    // toucher une planche : test en coordonnées d'écran (les planches sont fixées à l'écran)
    document.querySelector('#scene').addEventListener('pointerdown', (e) => {
      if (!ouvert || fini || api.etat.enPause || api.etat.fini) return;
      const nx = (e.clientX / innerWidth) * 2 - 1, ny = -(e.clientY / innerHeight) * 2 + 1;
      if (Math.abs(nx) > LARG + 0.06) return;
      const i = NIV.findIndex((cy) => Math.abs(ny - cy) <= 0.08);
      if (i >= 0) choisir(i);
    });
    // toucher le panneau fait relire la question
    api.touchable(panneau, () => {
      if (ouvert && tirage[manche]) { api.dire(`Quel est le contraire de ${tirage[manche].m} ?`); api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' }); }
    });

    hud.consigne('Le pont des contraires');
    hud.question(nb(IDEE));
    hud.temps(0);
    hud.score(0);
    api.dire(`Le pont des contraires ! ${IDEE}`);
    exposer();
    api.apres(6.5, nouvelle);

    return (dt) => {
      for (const r of rides) {
        r.position.x += dt * r.userData.v;
        if (r.position.x > 7) r.position.x = -7;
      }
    };
  },
};
