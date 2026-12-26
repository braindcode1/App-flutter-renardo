// jeux/petit-paleontologue.js
// Le petit paléontologue : l'enfant frotte le sable pour dégager un fossile, puis choisit son nom.
// Leçon 334 « Les fossiles racontent le passé ». Pas de chrono, pas de vies ; une erreur est toujours expliquée.
// Les fossiles sont dessinés en code avec des formes simples (spirale, feuille, empreinte de pas, coquille, dent, os).

import { decorFouille } from '../decor-exploration-studio.js';
const FOSSILES = [
  { id: 'ammonite', bouton: 'Ammonite', nom: 'une ammonite',
    desc: "Une coquille enroulée en spirale : c'est une ammonite.",
    fait: 'Les ammonites vivaient dans la mer. Elles ont disparu : on les connaît grâce aux fossiles.' },
  { id: 'feuille', bouton: 'Feuille', nom: 'une feuille',
    desc: "Une forme plate avec des nervures : c'est l'empreinte d'une feuille.",
    fait: 'La feuille a disparu, mais sa forme est restée marquée dans la roche.' },
  { id: 'pas', bouton: 'Empreinte', nom: 'une empreinte de pas',
    desc: "Trois gros doigts marqués dans la pierre : c'est une empreinte de pas.",
    fait: "Un dinosaure a marché dans la boue, qui est devenue roche. Les grands dinosaures ont disparu il y a environ 66 millions d'années." },
  { id: 'coquillage', bouton: 'Coquillage', nom: 'un coquillage',
    desc: "Une coquille en éventail, avec des côtes : c'est un coquillage.",
    fait: 'La coquille est dure : elle reste, alors que les parties molles disparaissent.' },
  { id: 'dent', bouton: 'Dent', nom: 'une dent',
    desc: "Une pointe en triangle, très dure : c'est une dent.",
    fait: 'Les dents sont très dures : elles se conservent bien dans la roche.' },
  { id: 'os', bouton: 'Os', nom: 'un os',
    desc: "Un long bâton avec une bosse à chaque bout : c'est un os.",
    fait: "L'animal a vite été recouvert de sable ou de boue. En millions d'années, ces sédiments sont devenus roche." },
];
const N = 6;
const IDEE = "Un fossile est un reste ou une trace d'un être vivant très ancien, conservé dans la roche.";
const CLE = '__petit-paleontologue';

export default {
  id: 'petit-paleontologue',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;

    api.cadrer({ debout: [[0, 7, 5.6], [0, 1.0, -0.3]], couche: [[0, 6.5, 6.5], [0, 0.8, -0.2]] });

    const M = (c) => new THREE.MeshLambertMaterial({ color: c });
    const piece = (geo, couleur, g) => {
      const m = new THREE.Mesh(geo, M(couleur));
      m.castShadow = true;
      m.receiveShadow = true;
      g.add(m);
      return m;
    };
    const aplat = (forme, epaisseur, couleur, g, biseau = false) => {
      const geo = new THREE.ExtrudeGeometry(forme, { depth: epaisseur, bevelEnabled: biseau, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2, curveSegments: 24 });
      const m = piece(geo, couleur, g);
      m.rotation.set(-Math.PI / 2, 0, 0);
      return m;
    };

    // ---------- chantier de fouille : sol de sable, couches de roche, dalle, planches
    const sol = new THREE.Mesh(new THREE.PlaneGeometry(9, 7), M('#E2C690'));
    sol.rotation.set(-Math.PI / 2, 0, 0);
    sol.position.set(0, 0.006, 0.2);
    sol.receiveShadow = true;
    scene.add(sol);decorFouille(api,sol);

    const ZC = 0.6; // centre du carré de fouille
    // couches de roche : la plus profonde (en bas) est la plus ancienne, la plus foncée
    [['#7D5A3C', 0.08], ['#A7774A', 0.24], ['#C9A36B', 0.40]].forEach(([c, y]) => {
      const couche = piece(new THREE.BoxGeometry(3.6, 0.16, 2.8), c, scene);
      couche.position.set(0, y, ZC);
    });
    const Y0 = 0.52; // dessus de la dalle
    const dalle = piece(new THREE.BoxGeometry(3.3, 0.04, 2.5), '#B5A68A', scene);
    dalle.position.set(0, 0.5, ZC);
    for (const dz of [-1.33, 1.33]) {
      const p = piece(new THREE.BoxGeometry(3.7, 0.14, 0.12), '#8A5A33', scene);
      p.position.set(0, 0.55, ZC + dz);
    }
    for (const dx of [-1.79, 1.79]) {
      const p = piece(new THREE.BoxGeometry(0.12, 0.14, 2.78), '#8A5A33', scene);
      p.position.set(dx, 0.55, ZC);
    }
    // outils (formes simples) derrière le chantier
    const seau = piece(new THREE.CylinderGeometry(0.28, 0.22, 0.45, 20), '#E8731A', scene);
    seau.position.set(-1.4, 0.225, -1.7);
    const sableSeau = piece(new THREE.CylinderGeometry(0.25, 0.25, 0.04, 20), '#E9C98B', scene);
    sableSeau.position.set(-1.4, 0.43, -1.7);
    const poignee = piece(new THREE.BoxGeometry(0.5, 0.06, 0.08), '#8A5A33', scene);
    poignee.position.set(1.35, 0.05, -1.6);
    const poils = piece(new THREE.BoxGeometry(0.18, 0.08, 0.24), '#F2B33D', scene);
    poils.position.set(1.05, 0.05, -1.6);

    // ---------- sable : 4 × 3 petits tas qui recouvrent le fossile
    const X = [-1.2, -0.4, 0.4, 1.2];
    const Z = [ZC - 0.8, ZC, ZC + 0.8];
    const H = 0.3;
    const geoCase = new THREE.BoxGeometry(0.84, H, 0.84);
    geoCase.translate(0, H / 2, 0);
    const geoBosse = new THREE.SphereGeometry(0.3, 12, 8);
    const CASES = [];
    Z.forEach((z, r) => X.forEach((x, c) => {
      const g = new THREE.Group();
      piece(geoCase, (r + c) % 2 ? '#E9C98B' : '#E3BF7E', g);
      const b = piece(geoBosse, '#EDCF95', g);
      b.scale.set(1, 0.35, 1);
      b.position.set(((r * 3 + c) % 3 - 1) * 0.12, H, ((r + c * 2) % 3 - 1) * 0.1);
      g.position.set(x, Y0, z);
      scene.add(g);
      CASES.push({ g, x, z, sable: 1 });
    }));

    // ---------- fossiles en formes simples
    function construire(id) {
      const g = new THREE.Group();
      if (id === 'ammonite') {
        const pts = [];
        for (let i = 0; i <= 120; i++) {
          const t = (i / 120) * 3, a = t * Math.PI * 2, r = 0.1 + (0.68 * t) / 3;
          pts.push(new THREE.Vector3(r * Math.cos(a), 0.07, r * Math.sin(a)));
        }
        piece(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 240, 0.07, 8, false), '#7A5C3E', g);
        for (let a = 1.2 * Math.PI; a < 6 * Math.PI; a += 0.42) {
          const r = 0.1 + (0.68 * (a / (2 * Math.PI))) / 3;
          const cote = piece(new THREE.BoxGeometry(0.19, 0.12, 0.035), '#5E452D', g);
          cote.position.set(r * Math.cos(a), 0.07, r * Math.sin(a));
          cote.rotation.set(0, -a, 0);
        }
        const centre = piece(new THREE.SphereGeometry(0.1, 12, 8), '#5E452D', g);
        centre.scale.set(1, 0.6, 1);
        centre.position.set(0, 0.05, 0);
      } else if (id === 'feuille') {
        const f = new THREE.Group();
        const s = new THREE.Shape();
        s.moveTo(0, -0.85);
        s.quadraticCurveTo(0.95, -0.2, 0, 0.95);
        s.quadraticCurveTo(-0.95, -0.2, 0, -0.85);
        aplat(s, 0.035, '#4F4434', f);
        const nervure = piece(new THREE.BoxGeometry(0.045, 0.02, 1.75), '#9C8C70', f);
        nervure.position.set(0, 0.045, -0.05);
        for (const k of [-0.35, 0, 0.35]) {
          for (const sd of [-1, 1]) {
            const v = piece(new THREE.BoxGeometry(0.035, 0.02, 0.4), '#9C8C70', f);
            v.position.set(sd * 0.13, 0.045, -k - 0.17);
            v.rotation.set(0, -sd * 0.64, 0);
          }
        }
        const tige = piece(new THREE.BoxGeometry(0.05, 0.03, 0.4), '#4F4434', f);
        tige.position.set(0, 0.015, 1.03);
        f.position.set(0, 0, -0.12);
        g.add(f);
      } else if (id === 'pas') {
        const geoS = new THREE.SphereGeometry(1, 16, 10);
        const empreinte = (x, z) => {
          const e = new THREE.Group();
          const plante = piece(geoS, '#5B4A37', e);
          plante.scale.set(0.3, 0.03, 0.33);
          plante.position.set(0, 0.02, 0.25);
          for (const a of [-0.5, 0, 0.5]) {
            const doigt = piece(geoS, '#5B4A37', e);
            doigt.scale.set(0.11, 0.03, 0.38);
            doigt.position.set(Math.sin(a) * 0.5, 0.02, 0.25 - Math.cos(a) * 0.55);
            doigt.rotation.set(0, -a, 0);
            const griffe = piece(geoS, '#3E3226', e);
            griffe.scale.set(0.06, 0.035, 0.06);
            griffe.position.set(Math.sin(a) * 0.95, 0.02, 0.25 - Math.cos(a) * 1.0);
          }
          e.scale.setScalar(0.8);
          e.position.set(x, 0, z);
          g.add(e);
        };
        empreinte(-0.55, 0.45);
        empreinte(0.55, -0.4);
      } else if (id === 'coquillage') {
        const f = new THREE.Group();
        const s = new THREE.Shape();
        s.moveTo(0, 0);
        s.absarc(0, 0, 0.9, Math.PI * 0.12, Math.PI * 0.88, false);
        s.lineTo(0, 0);
        aplat(s, 0.09, '#E3CFA8', f);
        for (let k = 0; k <= 8; k++) {
          const ang = Math.PI * (0.16 + (0.68 * k) / 8);
          const cote = piece(new THREE.BoxGeometry(0.04, 0.03, 0.8), '#8C7458', f);
          cote.position.set(Math.cos(ang) * 0.48, 0.1, -Math.sin(ang) * 0.48);
          cote.rotation.set(0, Math.atan2(-Math.cos(ang), Math.sin(ang)), 0);
        }
        const oreilles = piece(new THREE.BoxGeometry(0.45, 0.09, 0.18), '#D2BC92', f);
        oreilles.position.set(0, 0.045, -0.06);
        f.position.set(0, 0, 0.45);
        g.add(f);
      } else if (id === 'dent') {
        const f = new THREE.Group();
        const s = new THREE.Shape();
        s.moveTo(-0.5, 0);
        s.quadraticCurveTo(-0.2, 0.6, 0.08, 1.25);
        s.quadraticCurveTo(0.2, 0.6, 0.5, 0);
        s.lineTo(-0.5, 0);
        aplat(s, 0.12, '#F4EEDF', f, true);
        const racine = piece(new THREE.BoxGeometry(1.1, 0.1, 0.3), '#8C6A4A', f);
        racine.position.set(0, 0.05, 0.15);
        f.position.set(0, 0, 0.5);
        g.add(f);
      } else {
        const tige = piece(new THREE.CylinderGeometry(0.12, 0.12, 1.5, 16), '#F1E7D0', g);
        tige.rotation.set(0, 0, Math.PI / 2);
        tige.position.set(0, 0.13, 0);
        for (const sx of [-0.8, 0.8]) {
          for (const sz of [-0.15, 0.15]) {
            const bosse = piece(new THREE.SphereGeometry(0.2, 16, 10), '#F1E7D0', g);
            bosse.scale.set(1, 0.65, 1);
            bosse.position.set(sx, 0.13, sz);
          }
        }
      }
      g.position.set(0, Y0, ZC);
      g.rotation.set(0, (Math.random() - 0.5) * 0.6, 0);
      return g;
    }

    // ---------- Renardeau derrière le chantier
    renard.groupe.position.set(0, 0, -2.2);
    renard.groupe.scale.setScalar(0.85);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    api.boutons([]);

    const ordre = api.melanger(FOSSILES);
    let manche = -1, juste = 0, phase = 'intro', ouvert = false, bon = -1, choix = [];
    let nettoyees = 0, attente = 0, indice = false, fossile = null, poussiere = 0;

    const ecran = (x, y, z) => {
      camera.updateMatrixWorld();
      const v = new THREE.Vector3(x, y, z).project(camera);
      return [Math.round(((v.x + 1) / 2) * innerWidth), Math.round(((1 - v.y) / 2) * innerHeight)];
    };
    const exposer = () => {
      window[CLE] = {
        phase, manche, ouvert, bon, nettoyees, erreurs:erreursNom,
        noms: choix.map((f) => f.bouton),
        rangs: Z.map((z) => [ecran(X[0], Y0 + H, z), ecran(X[3], Y0 + H, z)]),
        fossile: ecran(0, Y0, ZC),
      };
    };

    // ---------- frotter le sable avec le doigt
    const toile = document.querySelector('#scene');
    if (toile) toile.style.touchAction = 'none';
    const rayon = new THREE.Raycaster();
    const plan = new THREE.Plane(new THREE.Vector3(0, 1, 0), -(Y0 + H));
    let appui = false, dernier = null;
    const pointSable = (e) => {
      rayon.setFromCamera(new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1), camera);
      return rayon.ray.intersectPlane(plan, new THREE.Vector3());
    };
    const surBouton = (e) => e.target && e.target.closest && e.target.closest('button');
    const R = 0.62, K = 1.4;

    const vider = (c) => {
      c.sable = 0;
      c.g.visible = false;
      nettoyees++;
      api.etinceler(new THREE.Vector3(c.x, Y0 + 0.25, c.z), '#E9C98B');
      if (nettoyees === 1) api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
      exposer();
      if (nettoyees >= 9 && phase === 'fouille') reveler();
    };
    const brosser = (p, s) => {
      if (phase !== 'fouille' || api.etat.enPause || api.etat.fini || !p) return;
      for (const c of CASES) {
        if (phase !== 'fouille') break;
        if (c.sable <= 0) continue;
        const d = Math.hypot(c.x - p.x, c.z - p.z);
        if (d >= R) continue;
        c.sable -= s * K * (1 - d / R);
        if (c.sable <= 0.08) vider(c);
        else c.g.scale.set(1, c.sable, 1);
      }
      if (api.etat.temps - poussiere > 0.25) {
        poussiere = api.etat.temps;
        api.etinceler(new THREE.Vector3(p.x, Y0 + 0.2, p.z), '#EDCF95');
      }
    };
    addEventListener('pointerdown', (e) => {
      if (surBouton(e)) return;
      appui = true;
      dernier = pointSable(e);
      brosser(dernier, 0.25);
    });
    addEventListener('pointermove', (e) => {
      if (!appui) return;
      const p = pointSable(e);
      if (p && dernier) brosser(p, Math.min(p.distanceTo(dernier), 0.6));
      dernier = p;
    });
    const lacher = () => { appui = false; dernier = null; };
    addEventListener('pointerup', lacher);
    addEventListener('pointercancel', lacher);

    // ---------- déroulé
    const finir = () => {
      phase = 'fin';
      ouvert = false;
      exposer();
      document.querySelector('#bas').style.display='';api.boutons([]);
      hud.consigne('');
      hud.question(null);
      api.jouer(juste >= 3 ? 'Victory_Cheer' : 'Motivational_Cheer');
      api.dire('Comme un paléontologue, tu as étudié des fossiles. Ils nous racontent les êtres vivants disparus !');
      const s = juste > 1 ? 's' : '';
      api.terminer(juste >= 5 ? 3 : juste >= 3 ? 2 : 1, `${juste} fossile${s} reconnu${s} sur ${N}. Les fossiles racontent la vie d'autrefois !`);
    };

    const nouvelle = () => {
      manche++;
      if (manche >= N) return finir();
      phase = 'prepare';
      ouvert = false;
      choix = [];
      bon = -1;
      if (fossile) scene.remove(fossile);
      fossile = construire(ordre[manche].id);
      fossile.visible = false;
      scene.add(fossile);
      for (const c of CASES) {
        c.sable = 1;
        c.g.visible = true;
        c.g.scale.set(1, 0.02, 1);
        api.tween(c.g.scale, { y: 1 }, 0.45, 'rebond');
      }
      nettoyees = 0;
      attente = 0;
      indice = false;
      document.querySelector('#bas').style.display='';api.boutons([]);
      hud.consigne(`Fouille ${manche + 1} / ${N} : frotte le sable`);
      hud.question('Frotte le sable pour découvrir le fossile.');
      api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' });
      if (manche === 0) api.dire('Frotte le sable avec ton doigt, comme un pinceau.');
      api.apres(0.6, () => { if (fossile) fossile.visible = true; phase = 'fouille'; exposer(); });
      exposer();
    };

    let erreursNom=0;
    const demander = (reprise=false) => {
      const f = ordre[manche];
      if(!reprise){erreursNom=0;const autres=api.melanger(FOSSILES.filter(x=>x!==f)).slice(0,3);choix=api.melanger([f,...autres]);bon=choix.indexOf(f);}
      const COUL = ['bleu', 'vert', 'violet', ''];
      api.boutons(choix.map((x, i) => ({ html: x.bouton, classe: `${COUL[i]} texte`.trim(), action: () => repondre(i), touche: String(i + 1) })));
      const bas=document.querySelector('#bas');bas.style.display='grid';bas.style.gridTemplateColumns='repeat(2,minmax(0,1fr))';
      bas.querySelectorAll('button').forEach(b=>{b.style.height='48px';b.style.fontSize='22px';b.style.borderRadius='14px';});
      hud.consigne(`Fouille ${manche + 1} / ${N} : quel est son nom ?`);
      phase = 'nom';
      ouvert = true;
      exposer();
    };

    function reveler() {
      phase = 'revele';
      exposer();
      for (const c of CASES) {
        if (c.sable > 0) api.tween(c.g.scale, { y: 0.02 }, 0.35).then(() => { c.g.visible = false; c.sable = 0; });
      }
      api.etinceler(new THREE.Vector3(0, Y0 + 0.4, ZC));
      const f = fossile;
      api.tween(f.scale, { x: 1.12, y: 1.12, z: 1.12 }, 0.2).then(() => api.tween(f.scale, { x: 1, y: 1, z: 1 }, 0.4, 'rebond'));
      hud.bandeau('Un fossile !', '#2864B7', 1000);
      hud.question('Quel est ce fossile ?');
      api.dire('Tu as trouvé un fossile ! Quel est son nom ?');
      api.jouer('Hop_with_Arms_Raised', { boucle: false, puis: 'Idle_11' });
      api.apres(1.1, demander);
    }

    function repondre(i) {
      if (!ouvert) return;
      ouvert = false;
      phase = 'explication';
      const f = choix[bon];
      document.querySelector('#bas').style.display='';api.boutons([]);
      if (i === bon) {
        hud.temps((manche+1)/N);if(!erreursNom)hud.score(++juste);
        api.etinceler(new THREE.Vector3(0, Y0 + 0.5, ZC + 0.3));
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        hud.question(f.fait);
        api.dire(`Bravo ! C'est ${f.nom}. ${f.fait}`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Talk_with_Hands_Open' });
        exposer();
        api.apres(5.5, nouvelle);
      } else {
        erreursNom++;
        hud.bandeau(`C'était ${f.nom}`, '#C0392B', 2200);
        hud.question(f.desc);
        api.dire(`Ce n'était pas ${choix[i].nom}. ${f.desc} ${f.fait}`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Talk_with_Left_Hand_Raised' });
        exposer();
        api.apres(7.5,()=>{hud.question('Quel est ce fossile ?');demander(true);});
      }
    }

    hud.score(0);
    hud.temps(0);
    hud.consigne('Le petit paléontologue');
    hud.question(IDEE);
    api.dire(`Le petit paléontologue ! ${IDEE} Les roches se forment en couches : en général, les plus profondes sont les plus anciennes.`);
    exposer();
    api.apres(8, nouvelle);

    return (dt) => {
      if (phase === 'fouille') {
        attente += dt;
        if (attente > 10 && !indice && nettoyees === 0) {
          indice = true;
          api.dire('Pose ton doigt sur le sable et frotte, comme un pinceau.');
          api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
        }
      }
    };
  },
};
