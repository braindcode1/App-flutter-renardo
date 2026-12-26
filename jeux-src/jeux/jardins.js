// Jeu — Les jardins du roi (histoire, CM1) : Renardeau se promène dans des jardins à la française, avec le château
// de Versailles au fond. Aux carrefours, l'enfant choisit une allée (gauche / tout droit / droite). Trois emblèmes sont
// cachés (salamandre de François Ier, parchemin de l'édit de Nantes d'Henri IV, Soleil de Louis XIV) : chacun ouvre
// une question. Les allées forment une grille sans cul-de-sac ; une flèche dorée aide l'enfant s'il tourne en rond.
// Faits utilisés (programme officiel, BO n° 22 du 28 mai 2026) : voir les explications ci-dessous, rien d'autre.
const ROIS = {
  louis: 'Louis XIV',
  francois: 'François<br>I<span style="font-size:.62em;vertical-align:.45em">er</span>',
  henri: 'Henri IV',
};
const ROIS_TEXTE = { louis: 'Louis XIV', francois: 'François Ier', henri: 'Henri IV' };
const EMBLEMES = [
  {
    id: 'soleil', image: 'symbole-louis', roi: 'louis', secours: '#F2B33D',
    question: 'Ce soleil est l\'emblème de… ?',
    explication: 'Le Soleil est l\'emblème de Louis XIV, le Roi-Soleil. Il règne de 1643 à 1715.',
  },
  {
    id: 'salamandre', image: 'symbole-francois', roi: 'francois', secours: '#C0392B',
    question: 'Cette salamandre est l\'emblème de… ?',
    explication: 'La salamandre est l\'emblème de François Ier, roi de la Renaissance. Il invite Léonard de Vinci en France.',
  },
  {
    id: 'parchemin', image: 'symbole-henri', roi: 'henri', secours: '#FFF8EC',
    question: 'Ce parchemin, c\'est l\'édit de Nantes, en 1598. C\'est le roi… ?',
    explication: 'Henri IV ramène la paix avec l\'édit de Nantes : les protestants peuvent pratiquer leur religion.',
  },
];
const CHATEAU = {
  question: 'Qui a fait construire le château de Versailles ?', roi: 'louis',
  explication: 'Louis XIV fait construire Versailles pour montrer sa puissance. Il a tous les pouvoirs : c\'est la monarchie absolue.',
};
const CONSIGNE = 'François Ier, Henri IV, Louis XIV : trois rois de France. Promène-toi dans les jardins du roi et trouve leurs trois symboles cachés !';

// grille des allées : 3 colonnes × 4 rangées de carrefours, toutes reliées (aucun cul-de-sac)
const XS = [-5, 0, 5], ZS = [0, -5, -10, -15];
const NC = XS.length, NR = ZS.length;
// caps : 0 = vers le château (−z), 1 = droite (+x), 2 = vers nous (+z), 3 = gauche (−x)
const PAS = [[0, 1], [1, 0], [0, -1], [-1, 0]]; // [dc, dr]
const VECT = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // [dx, dz]
const dedans = (c, r) => c >= 0 && c < NC && r >= 0 && r < NR;
const nb = (t) => t.replace(/ ([:!?])/g, '\u00a0$1');

export default {
  id: 'jardins',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    scene.fog = new THREE.Fog('#bfe6ff', 30, 70);

    const mat = (couleur) => new THREE.MeshLambertMaterial({ color: couleur });
    const boite = (l, h, p, couleur) => { const m = new THREE.Mesh(new THREE.BoxGeometry(l, h, p), mat(couleur)); m.castShadow = true; m.receiveShadow = true; return m; };

    // ---------- sol : pelouse et allées de gravier
    const herbe = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), mat('#8fd16a'));
    herbe.rotation.x = -Math.PI / 2;
    herbe.receiveShadow = true;
    scene.add(herbe);
    const gravier = mat('#EEDDB4');
    const allee = (l, p, x, z) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(l, p), gravier);
      m.rotation.x = -Math.PI / 2;
      m.position.set(x, 0.012, z);
      m.receiveShadow = true;
      scene.add(m);
    };
    // Médaillons en marbre aux intersections : repères stables pour se rappeler les chemins.
    const medaillons = new THREE.InstancedMesh(new THREE.CircleGeometry(.33,12),mat('#dac798'),XS.length*ZS.length);
    const poseMed=new THREE.Object3D();poseMed.rotation.x=-Math.PI/2;
    let nbMed=0;for(const x of XS) for(const z of ZS){poseMed.position.set(x,.019,z);poseMed.updateMatrix();medaillons.setMatrixAt(nbMed++,poseMed.matrix);}
    scene.add(medaillons);
    const LA = 1.7; // largeur des allées
    for (const x of XS) allee(LA, 21, x, -7.5);
    for (const z of ZS) allee(10 + LA, LA, 0, z);
    allee(LA, 12, 0, -21.5); // grande allée vers le château

    // ---------- parterres : haies taillées, broderies, cônes d'if, bassins
    const haie = '#2F7D4A', haieFoncee = '#1F5B45';
    const cone = new THREE.ConeGeometry(0.34, 1.0, 10);
    const parterre = (cx, cz, avecBassin) => {
      const g = new THREE.Group();
      const T = 5 - LA - 0.2; // taille intérieure
      for (const [l, p, x, z] of [[T, 0.35, 0, -T / 2], [T, 0.35, 0, T / 2], [0.35, T, -T / 2, 0], [0.35, T, T / 2, 0]]) {
        const h = boite(l, 0.7, p, haie);
        h.position.set(x, 0.35, z);
        g.add(h);
      }
      for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const c = new THREE.Mesh(cone, mat(haieFoncee));
        c.position.set(x * (T / 2), 0.7 + 0.5, z * (T / 2));
        c.castShadow = true;
        g.add(c);
      }
      if (avecBassin) {
        const eau = new THREE.Mesh(new THREE.CircleGeometry(1.05, 32), new THREE.MeshLambertMaterial({ color: '#5FB4E6' }));
        eau.rotation.x = -Math.PI / 2;
        eau.position.y = 0.16;
        const bord = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.13, 8, 32), mat('#E9E2D0'));
        bord.rotation.x = Math.PI / 2;
        bord.position.y = 0.16;
        const jet = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.12, 1.3, 8), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.7 }));
        jet.position.y = 0.8;
        g.add(eau, bord, jet);
        g.userData.jet = jet;
      } else {
        // broderie : une croix de buis bas et quatre carrés de fleurs
        for (const [l, p] of [[T * 0.7, 0.22], [0.22, T * 0.7]]) {
          const b = boite(l, 0.35, p, haie);
          b.position.y = 0.17;
          g.add(b);
        }
        const fleurs = ['#E8731A', '#C0392B', '#F2B33D', '#7754BC'];
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z], i) => {
          const f = new THREE.Mesh(new THREE.BoxGeometry(T * 0.26, 0.18, T * 0.26), mat(fleurs[(i + Math.round(cx + cz)) & 3]));
          f.position.set(x * T * 0.22, 0.09, z * T * 0.22);
          g.add(f);
        });
      }
      g.position.set(cx, 0, cz);
      scene.add(g);
      return g;
    };
    const jets = [];
    for (const cx of [-2.5, 2.5]) {
      for (const cz of [-2.5, -7.5, -12.5]) {
        const p = parterre(cx, cz, cz === -7.5);
        if (p.userData.jet) jets.push(p.userData.jet);
      }
    }
    // longues haies de bordure, à gauche et à droite, et cônes le long de la grande allée
    for (const x of [-7.4, 7.4]) {
      const h = boite(0.5, 0.9, 20, haie);
      h.position.set(x, 0.45, -7.5);
      scene.add(h);
    }
    for (const x of [-1.6, 1.6]) {
      for (let i = 0; i < 4; i++) {
        const c = new THREE.Mesh(cone, mat(haieFoncee));
        c.position.set(x, 0.5, -18 - i * 2.4);
        c.castShadow = true;
        scene.add(c);
      }
    }
    // bosquets d'arbres ronds autour des jardins (on les voit quand Renardeau tourne)
    const tronc = new THREE.CylinderGeometry(0.18, 0.24, 1.4, 8);
    const houppe = new THREE.SphereGeometry(1.25, 12, 10);
    const verts = ['#2E8B57', '#3AA565', '#1F5B45'];
    const arbre = (x, z, i) => {
      const a = new THREE.Group();
      const tr = new THREE.Mesh(tronc, mat('#8A5A33'));
      tr.position.y = 0.7;
      const h = new THREE.Mesh(houppe, mat(verts[i % 3]));
      h.position.y = 2.2;
      h.castShadow = true;
      a.add(tr, h);
      a.position.set(x, 0, z);
      a.scale.setScalar(0.9 + ((i * 7) % 5) / 10);
      scene.add(a);
    };
    let ia = 0;
    for (const cote of [-1, 1]) {
      for (let z = 4; z >= -26; z -= 2.6) {
        arbre(cote * 9.6, z, ia++);
        arbre(cote * (12.4 + (ia % 2) * 0.8), z - 1.3, ia++);
      }
    }
    for (let x = -7.5; x <= 7.5; x += 2.5) arbre(x, 5.5 + (ia % 2) * 0.6, ia++);

    // grand bassin devant le château
    const grandBassin = new THREE.Mesh(new THREE.CircleGeometry(2.6, 40), new THREE.MeshLambertMaterial({ color: '#5FB4E6' }));
    grandBassin.rotation.x = -Math.PI / 2;
    grandBassin.position.set(0, 0.03, -24.5);
    scene.add(grandBassin);
    const grandBord = new THREE.Mesh(new THREE.TorusGeometry(2.65, 0.16, 8, 40), mat('#E9E2D0'));
    grandBord.rotation.x = Math.PI / 2;
    grandBord.position.set(0, 0.05, -24.5);
    scene.add(grandBord);

    // ---------- images de l'application (couleur unie de secours en cas d'échec)
    const chargerImage = (nom, secours) => new Promise((ok) => {
      const m = new THREE.MeshBasicMaterial({ color: secours });
      new THREE.TextureLoader().load(`/images/${nom}.webp`, (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 4;
        m.map = t;
        m.color.set('#ffffff');
        m.needsUpdate = true;
        ok({ m, ratio: t.image.width / t.image.height });
      }, undefined, () => ok({ m, ratio: 1 }));
    });
    const [imgChateau, ...imgEmblemes] = await Promise.all([
      chargerImage('decor-versailles', '#E9D7A8'),
      ...EMBLEMES.map((e) => chargerImage(e.image, e.secours)),
    ]);

    // le château, au bout de la grande allée
    // on garde le haut de l'image (ciel, château, haies) : le bas, une allée de gravier, prolonge la nôtre
    const GARDE = 0.6, LCH = 34, HCH = (LCH / imgChateau.ratio) * GARDE;
    if (imgChateau.m.map) { imgChateau.m.map.repeat.set(1, GARDE); imgChateau.m.map.offset.set(0, 1 - GARDE); }
    const chateau = new THREE.Mesh(new THREE.PlaneGeometry(LCH, HCH), imgChateau.m);
    chateau.position.set(0, HCH / 2 - 0.3, -30);
    scene.add(chateau);

    // ---------- les emblèmes : une étoile dorée flotte au-dessus de chaque cachette
    await api.chargerObjets(['etoile'], 0.75);
    const tous = [];
    for (let c = 0; c < NC; c++) for (let r = 0; r < NR; r++) tous.push([c, r]);
    const depart = [1, 0];
    const dist = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
    // trois cachettes loin du départ et loin les unes des autres
    let cachettes = [];
    for (let essai = 0; essai < 200 && cachettes.length < 3; essai++) {
      cachettes = [];
      for (const n of api.melanger(tous)) {
        if (dist(n, depart) >= 2 && cachettes.every((m) => dist(m, n) >= 2)) cachettes.push(n);
        if (cachettes.length === 3) break;
      }
    }
    const ordreEmblemes = api.melanger(EMBLEMES.map((_, i) => i));
    const caches = cachettes.map((n, i) => {
      const etoile = api.copie('etoile');
      etoile.position.set(XS[n[0]], 2.3, ZS[n[1]]);
      scene.add(etoile);
      const halo = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.75, 28), new THREE.MeshBasicMaterial({ color: '#F2B33D', transparent: true, opacity: 0.8 }));
      halo.rotation.x = -Math.PI / 2;
      halo.position.set(XS[n[0]], 0.03, ZS[n[1]]);
      scene.add(halo);
      return { n, e: EMBLEMES[ordreEmblemes[i]], img: imgEmblemes[ordreEmblemes[i]], etoile, halo, trouve: false };
    });

    // le tableau qui montre l'emblème trouvé (cadre doré, image)
    const tableau = new THREE.Group();
    const TA = 1.9;
    const cadreT = boite(TA + 0.3, TA + 0.3, 0.1, '#F2B33D');
    cadreT.position.z = -0.06;
    const fondT = new THREE.Mesh(new THREE.PlaneGeometry(TA + 0.1, TA + 0.1), new THREE.MeshBasicMaterial({ color: '#FFF8EC' }));
    fondT.position.z = 0.001;
    const imageT = new THREE.Mesh(new THREE.PlaneGeometry(TA, TA), imgEmblemes[0].m);
    imageT.position.z = 0.01;
    tableau.add(cadreT, fondT, imageT);
    tableau.visible = false;
    scene.add(tableau);

    // flèche dorée au sol (indice)
    const forme = new THREE.Shape();
    forme.moveTo(0, 0.95); forme.lineTo(0.55, 0.25); forme.lineTo(0.2, 0.25); forme.lineTo(0.2, -0.6);
    forme.lineTo(-0.2, -0.6); forme.lineTo(-0.2, 0.25); forme.lineTo(-0.55, 0.25); forme.lineTo(0, 0.95);
    const fleche = new THREE.Mesh(new THREE.ShapeGeometry(forme), new THREE.MeshBasicMaterial({ color: '#F2B33D', side: THREE.DoubleSide }));
    fleche.visible = false;
    scene.add(fleche);

    // ---------- Renardeau
    let noeud = [...depart], cap = 0, lacet = Math.PI;
    const lacetDe = (k) => Math.atan2(VECT[k][0], VECT[k][1]);
    renard.groupe.position.set(XS[noeud[0]], 0, ZS[noeud[1]]);
    renard.groupe.rotation.y = lacet;
    api.jouer('Wave_One_Hand');

    // caméra derrière Renardeau, qui suit son regard
    const vue = { recul: 6.4, haut: 4.3, avant: 5, cibleY: 0.6 };
    const vueChateau = { recul: 6.4, haut: 3.8, avant: 8, cibleY: 2.5 };
    let vueCible = vue;
    const vueAct = { ...vue };
    const placerCamera = (dt) => {
      const k = dt === null ? 1 : Math.min(1, dt * 4);
      for (const p in vueAct) vueAct[p] += (vueCible[p] - vueAct[p]) * k;
      const a = renard.groupe.rotation.y, fx = Math.sin(a), fz = Math.cos(a);
      const p = renard.groupe.position;
      camera.position.set(p.x - fx * vueAct.recul, vueAct.haut, p.z - fz * vueAct.recul);
      camera.lookAt(p.x + fx * vueAct.avant, vueAct.cibleY, p.z + fz * vueAct.avant);
    };
    api.cadrer({ debout: [[0, vue.haut, vue.recul], [0, vue.cibleY, -vue.avant]], couche: [[0, vue.haut, vue.recul], [0, vue.cibleY, -vue.avant]] });
    placerCamera(null);

    // ---------- état de la partie
    let trouves = 0, justes = 0, deplacements = 0, phase = 'intro', options = [], conseil = -1, bonne = -1, aide = false; let indicesChoisis=0; let aideDemandee=false;
    const pub = () => { window.__jardins = { phase, noeud: [...noeud], cap, options: [...options], conseil, bonne, trouves, justes, aide, indicesChoisis, medaillons:nbMed }; };
    pub();

    // distance (en allées) de chaque carrefour à l'emblème le plus proche encore caché
    const distances = () => {
      const d = {}, file = [];
      for (const c of caches) if (!c.trouve) { d[c.n] = 0; file.push(c.n); }
      while (file.length) {
        const n = file.shift();
        for (const [dc, dr] of PAS) {
          const m = [n[0] + dc, n[1] + dr];
          if (dedans(...m) && d[m] === undefined) { d[m] = d[n] + 1; file.push(m); }
        }
      }
      return d;
    };

    let els = [];
    const SENS = [3, 0, 1]; // gauche, tout droit, droite (ajoutés au cap)
    const choixMarche = () => {
      phase = 'marche';
      hud.question(null);
      const d = distances();
      options = SENS.map((s) => {
        const k = (cap + s) % 4;
        return dedans(noeud[0] + PAS[k][0], noeud[1] + PAS[k][1]);
      });
      let mieux = Infinity;
      conseil = -1;
      SENS.forEach((s, i) => {
        if (!options[i]) return;
        const k = (cap + s) % 4;
        const v = d[[noeud[0] + PAS[k][0], noeud[1] + PAS[k][1]]];
        if (v < mieux) { mieux = v; conseil = i; }
      });
      els = api.boutons([
        { html: '◀', classe: 'bleu', action: () => marcher(0), touche: 'ArrowLeft' },
        { html: '▲', classe: 'vert', action: () => marcher(1), touche: 'ArrowUp' },
        { html: '▶', classe: 'bleu', action: () => marcher(2), touche: 'ArrowRight' },
      ]);
      els.forEach((el, i) => { el.setAttribute('aria-label',['Tourner à gauche','Tout droit','Tourner à droite'][i]); if (!options[i]) { el.disabled=true;el.style.opacity = '0.25'; el.style.boxShadow = 'none'; } });
      // indice : l'enfant cherche depuis un moment → flèche dorée et bouton doré
      aide = (deplacements >= 4 || aideDemandee) && conseil >= 0;
      fleche.visible = aide;
      if (aide) {
        const k = (cap + SENS[conseil]) % 4;
        // tout droit, la flèche est posée plus loin pour ne pas être cachée par Renardeau
        const loin = conseil === 1 ? 4.3 : 2.1;
        fleche.position.set(XS[noeud[0]] + VECT[k][0] * loin, 0.06, ZS[noeud[1]] + VECT[k][1] * loin);
        fleche.rotation.set(-Math.PI / 2, 0, lacetDe(k) + Math.PI);
        els[conseil].style.background = '#F2B33D';
        els[conseil].style.boxShadow = '0 8px 0 #b07a17';
        hud.consigne('Suis la flèche dorée !');
        if (deplacements === 4) api.dire('Suis la flèche dorée !');
      } else {
        hud.consigne(`Symboles trouvés : ${trouves} / 3`);
      }
      pub();
      // Aide volontaire disponible en plus de la flèche automatique.
      if (!aide && conseil>=0) {
        const el=document.createElement('button'); el.textContent='Indice ?';
        el.type='button'; el.style.cssText='position:fixed;right:10px;bottom:104px;z-index:20;background:#fff8dc;color:#23324a;border:2px solid #c69b42;border-radius:20px;padding:8px 13px;font-weight:bold';
        el.onclick=()=>{if(phase!=='marche')return;indicesChoisis++;aideDemandee=true;el.remove();choixMarche();};
        document.getElementById('jardins-indice')?.remove();el.id='jardins-indice';document.body.appendChild(el);
      }
    };

    const marcher = async (i) => {
      if (phase !== 'marche' || !options[i]) return;
      document.getElementById('jardins-indice')?.remove();
      aideDemandee=false;phase = 'pas';
      pub();
      fleche.visible = false;
      cap = (cap + SENS[i]) % 4;
      // Renardeau se tourne, puis marche jusqu'au carrefour suivant
      let cible = lacetDe(cap), dep = renard.groupe.rotation.y;
      while (cible - dep > Math.PI) cible -= 2 * Math.PI;
      while (cible - dep < -Math.PI) cible += 2 * Math.PI;
      api.jouer('Walking');
      if (Math.abs(cible - dep) > 0.01) await api.tween(renard.groupe.rotation, { y: cible }, 0.45, 'entreeSortie');
      noeud = [noeud[0] + PAS[cap][0], noeud[1] + PAS[cap][1]];
      deplacements++;
      api.jouer('Running');
      await api.tween(renard.groupe.position, { x: XS[noeud[0]], z: ZS[noeud[1]] }, 1.25, 'entreeSortie');
      const c = caches.find((k) => !k.trouve && k.n[0] === noeud[0] && k.n[1] === noeud[1]);
      if (c) return decouvrir(c);
      api.jouer('Idle_11');
      choixMarche();
    };

    // une question à trois rois ; renvoie après le bouton « On continue »
    const questionner = (texte, roi, explication) => new Promise((fini) => {
      phase = 'question';
      const ordre = api.melanger(Object.keys(ROIS));
      bonne = ordre.indexOf(roi);
      hud.question(nb(texte));
      api.dire(texte.replace('…', ''));
      const couleurs = ['bleu', 'violet', ''];
      let repondu = false;
      els = api.boutons(ordre.map((r, i) => ({
        html: `<b style="display:block;font-size:clamp(16px,5.2vw,25px);line-height:1.05;overflow-wrap:anywhere">${ROIS[r]}</b>`, classe: `texte ${couleurs[i]}`, touche: String(i + 1),
        action: () => {
          if (repondu) return;
          repondu = true;
          const ok = r === roi;
          if (ok) {
            hud.score(++justes);
            hud.bandeau('Bravo !', '#2E8B57');
            api.etinceler(renard.groupe.position.clone().setY(1.6));
            api.jouer('Hop_with_Arms_Raised', { puis: 'Idle_11' });
          } else {
            hud.bandeau(`C'était ${ROIS_TEXTE[roi]}`, '#C0392B', 1700);
            api.jouer('Confused_Scratch', { puis: 'Idle_11' });
          }
          els.forEach((el, j) => { el.style.opacity = j === bonne ? '1' : '0.3'; });
          hud.question(nb(explication));
          api.dire(explication);
          phase = 'explication';
          pub();
          api.apres(0.9, () => {
            els = api.boutons([{ html: '<b>On continue !</b>', classe: 'texte vert', touche: 'Enter', action: () => { phase = 'suite'; pub(); fini(ok); } }]);
            phase = 'continuer';
            pub();
          });
        },
      })));
      pub();
    });

    const montrerTableau = async (img, devant) => {
      const a = renard.groupe.rotation.y, p = renard.groupe.position;
      imageT.material = img.m;
      // l'image remplit le cadre sans être déformée
      const t = img.m.map;
      if (t) {
        const r = img.ratio;
        if (r > 1) { t.repeat.set(1 / r, 1); t.offset.set((1 - 1 / r) / 2, 0); } else { t.repeat.set(1, r); t.offset.set(0, (1 - r) / 2); }
      }
      tableau.position.set(p.x + Math.sin(a) * devant, 2.75, p.z + Math.cos(a) * devant);
      tableau.rotation.y = a + Math.PI;
      tableau.scale.setScalar(0.01);
      tableau.visible = true;
      await api.tween(tableau.scale, { x: 1, y: 1, z: 1 }, 0.5, 'rebond');
    };

    const decouvrir = async (c) => {
      c.trouve = true;
      trouves++;
      deplacements = 0;
      phase = 'trouve';
      pub();
      api.boutons([]);
      hud.consigne(`Symboles trouvés : ${trouves} / 3`);
      hud.temps(1 - trouves / 4);
      api.etinceler(c.etoile.position.clone(), '#F2B33D');
      c.halo.visible = false;
      api.tween(c.etoile.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.35).then(() => { c.etoile.visible = false; });
      api.jouer('Clapping_Run', { puis: 'Idle_11' });
      hud.bandeau('Un symbole !', '#E8731A');
      await montrerTableau(c.img, 2.6);
      await questionner(c.e.question, c.e.roi, c.e.explication);
      await api.tween(tableau.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.3);
      tableau.visible = false;
      if (trouves < 3) return choixMarche();
      return finale();
    };

    const finale = async () => {
      phase = 'finale';
      pub();
      api.boutons([]);
      hud.consigne('Regarde le château, au bout des jardins !');
      // Renardeau se tourne vers le château
      let cible = Math.PI, dep = renard.groupe.rotation.y;
      while (cible - dep > Math.PI) cible -= 2 * Math.PI;
      while (cible - dep < -Math.PI) cible += 2 * Math.PI;
      api.jouer('Walking');
      await api.tween(renard.groupe.rotation, { y: cible }, 0.6, 'entreeSortie');
      api.jouer('Talk_with_Hands_Open');
      vueCible = vueChateau;
      await api.attendre(1.2);
      await questionner(CHATEAU.question, CHATEAU.roi, CHATEAU.explication);
      api.boutons([]);
      hud.question(null);
      hud.temps(0);
      hud.consigne('Les jardins du roi');
      api.jouer('Victory_Cheer');
      const fin = 'La salamandre de François Ier, l\'édit de Nantes d\'Henri IV, le Soleil de Louis XIV : trois rois, trois symboles !';
      api.dire(fin);
      phase = 'fin';
      pub();
      api.terminer(justes >= 4 ? 3 : justes >= 2 ? 2 : 1, `Trois rois, trois symboles ! ${justes} bonnes réponses sur 4.`);
    };

    hud.score(0);
    hud.temps(1);
    hud.consigne('Les jardins du roi');
    hud.question(nb('Trouve les trois symboles cachés sous les étoiles dorées !'));
    api.dire(CONSIGNE);
    api.apres(2.2, () => { api.jouer('Idle_11'); choixMarche(); });

    let t = 0;
    return (dt) => {
      t += dt;
      placerCamera(dt);
      for (const c of caches) if (c.etoile.visible) { c.etoile.rotation.y += dt * 1.8; c.etoile.position.y = 2.3 + Math.sin(t * 2.2 + c.n[0]) * 0.15; }
      for (const j of jets) j.scale.y = 1 + Math.sin(t * 6) * 0.08;
      if (fleche.visible) fleche.scale.setScalar(1.3 + Math.sin(t * 5) * 0.12);
    };
  },
};
