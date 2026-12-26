// Jeu — Le grand chemin de fer : au XIXe siècle, le chemin de fer relie les villes.
// L'enfant pose les rails morceau par morceau (tout droit, virage à gauche, virage à droite) jusqu'à la gare,
// puis une locomotive à vapeur dessinée en code roule sur la voie. À chaque gare, une question sur le XIXe siècle.
// Plateaux dessinés à la main : D = gare de départ, A = gare d'arrivée, U = usine, C = tas de charbon, . = libre.
// Seule image : /images/decor-industriel.webp (fond de décor) ; une couleur de secours la remplace si besoin.
import { textureSol } from '../decor-studio.js';

const ETAPES = [
  { plan: ['.....', '....A', '.....', '.UU..', 'D.U..'], cap: 0 },
  { plan: ['..A..', '.....', '.CUC.', '.....', '..D..'], cap: 0 },
  { plan: ['A....', '.UUU.', '.....', '..UUU', '....D'], cap: 3 },
];
const QUESTIONS = [
  {
    q: 'Au XIXe siècle, avec quoi fonctionne la machine à vapeur ?',
    rep: ['Le charbon', 'Le vent'], bonne: 0,
    expl: 'La machine à vapeur fonctionne au charbon. Elle fait avancer les locomotives !',
  },
  {
    q: 'Qui invente la locomotive, au début du XIXe siècle ?',
    rep: ['Pasteur', 'Stephenson'], bonne: 1,
    expl: 'C\'est Stephenson qui invente la locomotive. Pasteur, lui, invente le vaccin contre la rage.',
  },
  {
    q: 'Qui travaille très dur dans les usines et les mines ?',
    rep: ['Ouvriers, ouvrières et même des enfants', 'Seulement les adultes'], bonne: 0,
    expl: 'Ouvriers, ouvrières et même des enfants y travaillent très dur. Ils obtiennent le droit de grève, puis la liberté syndicale.',
  },
];
// caps : 0 = vers le haut (-z), 1 = droite (+x), 2 = vers le bas (+z), 3 = gauche (-x)
const DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const CASE = 0.92, ECART = 0.13, NB = 5;
const nb = (t) => t.replace(/ ([:!?])/g, '\u00a0$1');

export default {
  id: 'train',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    scene.background = new THREE.Color('#9cc6ea');
    scene.fog = null;
    api.cadrer({ debout: [[0, 8.2, 6.2], [0, 0, -1.35]], couche: [[0, 7, 7.5], [0, 0.4, -0.6]] });

    const mat = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: .8 });
    const gazon = textureSol(THREE,'#86b24e','#456b39');gazon.repeat.set(16,16);
    // sol pavé et fond de décor industriel (image autorisée), plaqué sur un grand panneau
    const sol = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({map:gazon,roughness:.98}));
    sol.rotation.x = -Math.PI / 2;
    sol.receiveShadow = true;
    scene.add(sol);
    const fondMat = new THREE.MeshBasicMaterial({ color: '#c9b591' });
    new THREE.TextureLoader().load('/images/decor-industriel.webp', (t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      fondMat.map = t;
      fondMat.color.set('#ffffff');
      fondMat.needsUpdate = true;
    }, undefined, () => {});
    // panneau carré (comme l'image), tourné vers la caméra, derrière Renardeau ; le bas s'enfonce dans le sol
    const fond = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), fondMat);
    fond.position.set(0, 0.82, -4.2);
    fond.rotation.x = -0.6;
    scene.add(fond);

    // Renardeau se tient derrière le plateau, devant le décor : il ne cache ni les rails ni les gares
    renard.groupe.scale.setScalar(0.9);
    renard.groupe.position.set(1.75, 0, -3.25);
    renard.groupe.rotation.y = -0.15;
    api.jouer('Idle_11');

    // ---------- dessin des voies : un morceau = une suite de points ; deux rails et des traverses
    const pos = (c, r) => new THREE.Vector3((c - (NB - 1) / 2) * CASE, 0, (r - (NB - 1) / 2) * CASE);
    const matRail = new THREE.MeshStandardMaterial({color:'#677382', roughness:.37, metalness:.3}), matTraverse = mat('#8a5a33');
    const briques = document.createElement('canvas');briques.width=briques.height=128;
    const bc=briques.getContext('2d');bc.fillStyle='#b49a7e';bc.fillRect(0,0,128,128);
    for(let r=0;r<8;r++)for(let c=-1;c<5;c++){bc.fillStyle=['#a45b40','#b5694b','#98513c'][(r*7+c+30)%3];bc.fillRect(c*32+(r%2)*16+1,r*16+1,30,14);}
    const brickMap=new THREE.CanvasTexture(briques);brickMap.colorSpace=THREE.SRGBColorSpace;
    const matBriques=new THREE.MeshStandardMaterial({map:brickMap,roughness:.98});
    const matArdoise=new THREE.MeshStandardMaterial({color:'#56575a',roughness:.92});
    const matGravier=new THREE.MeshStandardMaterial({map:textureSol(THREE,'#c7bca9','#776c5d'),roughness:1});
    /** Points du morceau posé sur la case (c, r), entré au cap h, sorti au cap h2. */
    const trace = (c, r, h, h2) => {
      const centre = pos(c, r);
      const entree = centre.clone().add(new THREE.Vector3(-DIR[h][0], 0, -DIR[h][1]).multiplyScalar(CASE / 2));
      const sortie = centre.clone().add(new THREE.Vector3(DIR[h2][0], 0, DIR[h2][1]).multiplyScalar(CASE / 2));
      const pts = [];
      if (h === h2) {
        for (let k = 0; k <= 4; k++) pts.push(entree.clone().lerp(sortie, k / 4));
        return pts;
      }
      const coin = entree.clone().add(new THREE.Vector3(DIR[h2][0], 0, DIR[h2][1]).multiplyScalar(CASE / 2));
      let a0 = Math.atan2(entree.z - coin.z, entree.x - coin.x);
      let a1 = Math.atan2(sortie.z - coin.z, sortie.x - coin.x);
      let d = a1 - a0;
      if (d > Math.PI) d -= Math.PI * 2;
      if (d < -Math.PI) d += Math.PI * 2;
      for (let k = 0; k <= 8; k++) {
        const a = a0 + (d * k) / 8;
        pts.push(new THREE.Vector3(coin.x + Math.cos(a) * CASE / 2, 0, coin.z + Math.sin(a) * CASE / 2));
      }
      return pts;
    };
    const barre = (a, b, larg, haut, y, m) => {
      const l = a.distanceTo(b);
      const o = new THREE.Mesh(new THREE.BoxGeometry(larg, haut, l + 0.012), m);
      o.position.copy(a).add(b).multiplyScalar(0.5).setY(y);
      o.rotation.y = Math.atan2(b.x - a.x, b.z - a.z);
      o.castShadow = true;
      return o;
    };
    const dessinerVoie = (pts) => {
      const g = new THREE.Group();
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const n = new THREE.Vector3(b.z - a.z, 0, -(b.x - a.x)).normalize();
        for (const s of [-1, 1]) {
          g.add(barre(a.clone().addScaledVector(n, s * ECART), b.clone().addScaledVector(n, s * ECART), 0.045, 0.05, 0.16, matRail));
        }
      }
      // Balast continu sous chaque morceau ; ne masque pas les cases.
      for(let i=0;i<pts.length-1;i++){const lit=barre(pts[i],pts[i+1],.44,.02,.112,matGravier);lit.castShadow=false;lit.receiveShadow=true;g.add(lit);}
      // traverses régulières le long du morceau
      const longueur = pts.reduce((s, p, i) => (i ? s + p.distanceTo(pts[i - 1]) : 0), 0);
      for (let k = 0; k < 3; k++) {
        const p = surChemin(pts, ((k + 0.5) / 3) * longueur);
        const t = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.09), matTraverse);
        t.position.set(p.x, 0.12, p.z);
        t.rotation.y = p.angle;
        t.receiveShadow = true;
        g.add(t);
      }
      return g;
    };
    /** Point situé à la distance d le long d'une suite de points, avec l'angle de la direction. */
    const surChemin = (pts, d) => {
      for (let i = 1; i < pts.length; i++) {
        const l = pts[i].distanceTo(pts[i - 1]);
        if (d <= l || i === pts.length - 1) {
          const k = Math.min(1, d / l);
          const p = pts[i - 1].clone().lerp(pts[i], k);
          p.angle = Math.atan2(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z);
          return p;
        }
        d -= l;
      }
      return pts[0].clone();
    };

    // ---------- décor du plateau : usines, tas de charbon, gares
    const usine = () => {
      const g = new THREE.Group();
      const murs = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.5, 0.7), matBriques);
      murs.position.y = 0.37;
      const toit = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.06, 0.76), matArdoise);
      toit.position.y = 0.66;
      const chem = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.75, 12), matBriques);
      chem.position.set(0.24, 0.95, -0.15);
      const fen = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.02), mat('#F2B33D'));
      fen.position.set(0, 0.42, 0.36);
      for (const m of [murs, toit, chem]) m.castShadow = true;
      g.add(murs, toit, chem, fen);
      const encad=mat('#403b36');
      for(const x of [-.22,0,.22]){const p=new THREE.Mesh(new THREE.BoxGeometry(.012,.13,.025),encad);p.position.set(x,.42,.377);g.add(p);}
      const porte=new THREE.Mesh(new THREE.BoxGeometry(.16,.22,.025),mat('#51443a'));porte.position.set(-.24,.23,.365);g.add(porte);
      const chapeau=new THREE.Mesh(new THREE.CylinderGeometry(.098,.098,.045,12),matArdoise);chapeau.position.set(.24,1.34,-.15);g.add(chapeau);
      g.userData.cheminee = new THREE.Vector3(0.24, 1.35, -0.15);
      return g;
    };
    const charbon = () => {
      const g = new THREE.Group();
      const m = mat('#2b2f36');
      for (let i = 0; i < 9; i++) {
        const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.11 + (i % 3) * 0.03, 0), m);
        b.position.set(Math.cos(i * 2.1) * 0.22 * (i % 4) / 3, 0.18 + (i > 5 ? 0.12 : 0), Math.sin(i * 2.1) * 0.22 * (i % 4) / 3);
        b.castShadow = true;
        g.add(b);
      }
      return g;
    };
    const panneau = (texte) => {
      const cv = document.createElement('canvas');
      cv.width = 256; cv.height = 80;
      const x = cv.getContext('2d');
      x.fillStyle = '#FFF8EC'; x.fillRect(0, 0, 256, 80);
      x.strokeStyle = '#23324A'; x.lineWidth = 8; x.strokeRect(4, 4, 248, 72);
      x.fillStyle = '#23324A'; x.font = 'bold 50px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText(texte, 128, 44);
      const t = new THREE.CanvasTexture(cv);
      t.colorSpace = THREE.SRGBColorSpace;
      return new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.22), new THREE.MeshBasicMaterial({ map: t }));
    };
    /** Gare : quai, auvent sur quatre poteaux et panneau, tournés selon le cap de la voie. */
    const gare = (texte, couleur) => {
      const g = new THREE.Group();
      const quai = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, CASE * 0.9), mat('#d8cdb8'));
      quai.position.set(0.36, 0.16, 0);
      quai.receiveShadow = true;
      g.add(quai);
      for (const [x, z] of [[0.26, -0.36], [0.46, -0.36], [0.26, 0.36], [0.46, 0.36]]) {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.7, 6), mat('#23324A'));
        p.position.set(x, 0.43, z);
        g.add(p);
      }
      // auvent au-dessus du quai seulement : la voie et la locomotive restent visibles
      const toit = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.07, CASE * 0.92), mat(couleur));
      toit.position.set(0.36, 0.8, 0);
      toit.castShadow = true;
      g.add(toit);
      const p = panneau(texte);
      p.position.set(0.36, 1.0, 0);
      g.add(p);
      g.userData.panneau = p;
      return g;
    };

    // ---------- locomotive dessinée en code : chaudière cylindrique, cheminée, cabine, roues, vapeur
    const loco = new THREE.Group();
    {
      const corps = new THREE.Group();
      const chaud = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.48, 16), mat('#2E8B57'));
      chaud.rotation.x = Math.PI / 2;
      chaud.position.set(0, 0.36, -0.08);
      const avant = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.04, 16), mat('#F2B33D'));
      avant.rotation.x = Math.PI / 2;
      avant.position.set(0, 0.36, -0.33);
      const chem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.045, 0.2, 10), mat('#23324A'));
      chem.position.set(0, 0.58, -0.22);
      const cabine = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.24), mat('#C0392B'));
      cabine.position.set(0, 0.42, 0.24);
      const toit = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.04, 0.3), mat('#23324A'));
      toit.position.set(0, 0.61, 0.24);
      const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.06, 0.74), mat('#23324A'));
      chassis.position.set(0, 0.22, 0);
      const tampon = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.06, 0.04), mat('#C0392B'));
      tampon.position.set(0, 0.22, -0.39);
      corps.add(chaud, avant, chem, cabine, toit, chassis, tampon);
      loco.userData.roues = [];
      for (const z of [-0.24, 0.0, 0.24]) {
        for (const x of [-0.16, 0.16]) {
          const r = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.04, 12), mat('#F2B33D'));
          r.rotation.z = Math.PI / 2;
          r.position.set(x, 0.2, z);
          corps.add(r);
          for(let k=0;k<4;k++){const rayon=new THREE.Mesh(new THREE.BoxGeometry(.014,.008,.105),mat('#665539'));rayon.position.y=.024;rayon.rotation.y=k*Math.PI/4;r.add(rayon);}
          const moyeu=new THREE.Mesh(new THREE.CylinderGeometry(.022,.022,.012,10),mat('#5f5242'));moyeu.position.y=.027;r.add(moyeu);
          loco.userData.roues.push(r);
        }
      }
      corps.traverse((m) => { if (m.isMesh) m.castShadow = true; });
      loco.add(corps);
      loco.scale.setScalar(1.15);
    }
    scene.add(loco);
    const fumees = [];
    const geoFumee = new THREE.SphereGeometry(0.07, 8, 6);
    const fumer = (p, force = 1) => {
      const m = new THREE.Mesh(geoFumee, new THREE.MeshLambertMaterial({ color: '#f4f1ea', transparent: true, opacity: 0.9 }));
      m.position.copy(p);
      scene.add(m);
      fumees.push({ m, t: 0, v: 0.5 + Math.random() * 0.3, dx: (Math.random() - 0.5) * 0.3, force });
    };
    const chemineeLoco = () => loco.localToWorld(new THREE.Vector3(0, 0.72, -0.22));

    // ---------- état de la partie
    let etape = -1, plateau = null, plan = null, cap = 0, curseur = null, morceaux = [], occupe = true;
    let bonnes = 0, refus = 0, usines = [], tempsFumee = 0, roule = false;
    // Repère de construction : indique seulement la prochaine case, jamais la réponse.
    const repere = new THREE.Mesh(new THREE.RingGeometry(.33,.39,4,1,Math.PI/4),new THREE.MeshBasicMaterial({color:'#2864B7',transparent:true,opacity:.85,depthWrite:false,side:THREE.DoubleSide}));
    repere.rotation.x=-Math.PI/2;repere.position.y=.125;scene.add(repere);
    const caseLibre = (c, r) => c >= 0 && r >= 0 && c < NB && r < NB && (plan[r][c] === '.' || plan[r][c] === 'A');
    const occupee = (c, r) => morceaux.some((m) => m.c === c && m.r === r) || plan[r][c] === 'D';

    const construire = () => {
      if (plateau) scene.remove(plateau);
      plateau = new THREE.Group();
      usines = [];
      const socle = new THREE.Mesh(new THREE.BoxGeometry(NB * CASE + 0.24, 0.1, NB * CASE + 0.24), mat('#1F5B45'));
      socle.position.y = 0.0;
      socle.receiveShadow = true;
      plateau.add(socle);
      const dalle = new THREE.BoxGeometry(CASE - 0.06, 0.06, CASE - 0.06);
      for (let r = 0; r < NB; r++) {
        for (let c = 0; c < NB; c++) {
          const t = plan[r][c];
          const p = pos(c, r);
          const d = new THREE.Mesh(dalle, mat(t === 'D' ? '#F7C79B' : t === 'A' ? '#FBE3A6' : (r + c) % 2 ? '#e9dcbf' : '#dfcfae'));
          d.position.set(p.x, 0.08, p.z);
          d.receiveShadow = true;
          plateau.add(d);
          if (t === 'U') { const u = usine(); u.position.copy(p); plateau.add(u); usines.push(u); }
          if (t === 'C') { const ch = charbon(); ch.position.copy(p); plateau.add(ch); }
          if (t === 'D') curseur = { c, r };
          if (t === 'A') {
            const g = gare('GARE', '#2864B7');
            g.position.copy(p);
            plateau.add(g);
            plateau.userData.arrivee = g;
          }
        }
      }
      // gare de départ, avec son premier morceau de voie déjà posé
      const pd = pos(curseur.c, curseur.r);
      const gd = gare('DÉPART', '#E8731A');
      gd.position.copy(pd);
      gd.rotation.y = -cap * Math.PI / 2;
      gd.userData.panneau.rotation.y = cap * Math.PI / 2;
      plateau.add(gd);
      const premier = trace(curseur.c, curseur.r, cap, cap);
      plateau.add(dessinerVoie(premier));
      scene.add(plateau);
      return premier;
    };

    let chemin = [];
    const placerLoco = () => {
      const p = surChemin(chemin, CASE * 0.5);
      loco.position.set(p.x, 0.1, p.z);
      loco.rotation.y = p.angle + Math.PI;
    };
    const boutonsRails = () => api.boutons([
      { html: '↰', action: () => poser(3), touche: 'ArrowLeft' },
      { html: '↑', action: () => poser(0), touche: 'ArrowUp' },
      { html: '↱', action: () => poser(1), touche: 'ArrowRight' },
      { html: '⌫', classe: 'encre', action: effacer, touche: 'Backspace' },
    ]);
    const aide = () => {
      const dernier=morceaux.at(-1)||{...curseur,h2:cap};
      const c=dernier.c+DIR[dernier.h2][0],r=dernier.r+DIR[dernier.h2][1];
      const dans=c>=0&&r>=0&&c<NB&&r<NB;
      const libre=dans&&caseLibre(c,r)&&!occupee(c,r);
      repere.visible=dans;
      if(dans){repere.position.copy(pos(c,r)).setY(.128);repere.material.color.set(libre?'#2864B7':'#C0392B');}
      hud.question(nb(libre?`Pose les rails jusqu'à la gare bleue ! (${morceaux.length} morceau${morceaux.length>1?'x':''})`:'La prochaine case est bloquée : efface le dernier morceau.'));
    };

    const ouvrir = () => {
      etape++;
      if (etape >= ETAPES.length) return finir();
      plan = ETAPES[etape].plan;
      cap = ETAPES[etape].cap;
      morceaux = [];
      chemin = construire();
      placerLoco();
      hud.consigne(`Gare ${etape + 1} / ${ETAPES.length} — Relie les deux gares !`);
      hud.temps(etape / ETAPES.length);
      boutonsRails();
      aide();
      api.jouer('Idle_11');
      occupe = false;
    };

    /** Pose un morceau : 0 = tout droit, 3 = virage à gauche, 1 = virage à droite. */
    const poser = (tourne) => {
      if (occupe) return;
      const dernier = morceaux.length ? morceaux[morceaux.length - 1] : { c: curseur.c, r: curseur.r, h2: cap };
      const h = dernier.h2;
      const c = dernier.c + DIR[h][0], r = dernier.r + DIR[h][1];
      const dehors = c < 0 || r < 0 || c >= NB || r >= NB;
      if (dehors || !caseLibre(c, r) || occupee(c, r)) {
        refus++;
        const quoi = dehors ? 'Pas de rails hors du plateau !' : plan[r][c] === 'U' ? 'Une usine bloque la voie !' : plan[r][c] === 'C' ? 'Un tas de charbon bloque la voie !' : 'Il y a déjà des rails ici !';
        hud.bandeau(quoi, '#C0392B', 1400);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        if (!dehors) api.etinceler(pos(c, r).setY(0.5), '#C0392B');
        return;
      }
      const arrivee = plan[r][c] === 'A';
      const h2 = arrivee ? h : (h + tourne) % 4; // dans la gare, la voie va tout droit le long du quai
      const pts = trace(c, r, h, h2);
      const voie = dessinerVoie(pts);
      voie.position.y = 0.5;
      plateau.add(voie);
      api.tween(voie.position, { y: 0 }, 0.22, 'rebond');
      morceaux.push({ c, r, h, h2, pts, voie });
      if (arrivee) {
        const g = plateau.userData.arrivee;
        g.rotation.y = -h * Math.PI / 2;
        g.userData.panneau.rotation.y = h * Math.PI / 2;
        return rouler();
      }
      aide();
    };
    const effacer = () => {
      if (occupe || !morceaux.length) return;
      const m = morceaux.pop();
      plateau.remove(m.voie);
      aide();
    };

    // la locomotive roule de la gare de départ jusqu'à la gare d'arrivée, puis question
    const rouler = async () => {
      occupe = true;
      repere.visible=false;
      hud.question(null);
      hud.bandeau('La voie est prête !', '#2E8B57', 1200);
      api.jouer('Clapping_Run');
      for (const m of morceaux) chemin = chemin.concat(m.pts.slice(1));
      const total = chemin.reduce((s, p, i) => (i ? s + p.distanceTo(chemin[i - 1]) : 0), 0);
      const debut = CASE * 0.5, finD = total - CASE * 0.5;
      roule = true;
      await new Promise((ok) => {
        let d = debut;
        rouler.pas = (dt) => {
          d = Math.min(finD, d + dt * 1.25);
          const p = surChemin(chemin, d);
          loco.position.set(p.x, 0.1, p.z);
          loco.rotation.y = p.angle + Math.PI;
          for (const r of loco.userData.roues) r.rotation.x -= dt * 12;
          if (d >= finD) { rouler.pas = null; ok(); }
        };
      });
      roule = false;
      api.etinceler(loco.position.clone().setY(0.9));
      for (let i = 0; i < 4; i++) fumer(chemineeLoco(), 1.4);
      await api.attendre(0.6);
      questionner();
    };

    const questionner = () => {
      const Q = QUESTIONS[etape];
      hud.consigne(`Gare ${etape + 1} / ${ETAPES.length} — Une question !`);
      hud.question(nb(Q.q));
      api.dire(Q.q);
      api.jouer('Talk_with_Hands_Open');
      let repondu = false;
      api.boutons(Q.rep.map((t, i) => ({
        html: t, classe: `texte ${i ? 'violet' : 'bleu'}`, touche: String(i + 1),
        action: () => { if (!repondu) { repondu = true; repondre(i === Q.bonne).catch(() => {}); } },
      })));
      occupe = false;
    };
    const repondre = async (juste) => {
      occupe = true;
      const Q = QUESTIONS[etape];
      api.boutons([]);
      if (juste) {
        hud.score(++bonnes);
        hud.bandeau('Bravo !', '#2E8B57', 1200);
        api.jouer('Hop_with_Arms_Raised', { boucle: false, puis: 'Idle_11' });
        api.etinceler(renard.groupe.position.clone().setY(1.2));
      } else {
        hud.bandeau('Pas tout à fait…', '#C0392B', 1200);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
      }
      hud.question(nb(Q.expl));
      api.dire(Q.expl);
      await api.attendre(Math.max(4.2, Q.expl.length * 0.065));
      ouvrir();
    };

    const finir = () => {
      hud.temps(1);
      hud.question(null);
      api.boutons([]);
      hud.consigne('Bravo, bâtisseur de chemin de fer !');
      api.jouer('Victory_Cheer');
      const etoiles = bonnes === 3 ? 3 : bonnes === 2 ? 2 : 1;
      api.terminer(etoiles, `${bonnes} bonne${bonnes > 1 ? 's' : ''} réponse${bonnes > 1 ? 's' : ''} sur 3 ! Au XIXe siècle, le chemin de fer relie les villes.`);
    };

    api.dire('Au dix-neuvième siècle, le chemin de fer relie les villes. Pose les rails jusqu\'à la gare, puis la locomotive roulera !');
    ouvrir();
    return (dt) => {
      if (rouler.pas) rouler.pas(dt);
      tempsFumee -= dt;
      if (tempsFumee <= 0) {
        tempsFumee = roule ? 0.12 : 0.45;
        fumer(chemineeLoco(), roule ? 1 : 0.6);
        const u = usines[Math.floor(Math.random() * Math.max(1, usines.length))];
        if (u && Math.random() < 0.5) fumer(u.localToWorld(u.userData.cheminee.clone()), 0.8);
      }
      for (let i = fumees.length - 1; i >= 0; i--) {
        const f = fumees[i];
        f.t += dt;
        f.m.position.y += f.v * dt;
        f.m.position.x += f.dx * dt;
        f.m.scale.setScalar((1 + f.t * 1.8) * f.force);
        f.m.material.opacity = Math.max(0, 0.9 - f.t / 1.4);
        if (f.t > 1.4) { scene.remove(f.m); f.m.material.dispose(); fumees.splice(i, 1); }
      }
    };
  },
};
