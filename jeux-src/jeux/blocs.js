// Jeu — Les briques de Renardeau : des pièces de cubes tombent dans un puits ; une ligne pleine disparaît.
// Idée sur l'IA : un programme suit des règles simples, toujours les mêmes — c'est avec elles qu'on fabrique un jeu.
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { matiere, solPrairie, eclairage } from './decor-studio-store.js';

export default {
  id: 'blocs',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    const COLS = 6, RANGS = 10, C = 0.48, DUREE = 90;
    const X0 = -2.02, Y0 = 0.16;                      // coin bas-gauche de l'intérieur du puits
    const LARGEUR = COLS * C, HAUTEUR = RANGS * C;
    const centre = (x, y) => [X0 + (x + 0.5) * C, Y0 + (y + 0.5) * C];

    api.foret(false);
    solPrairie(api,'#819D72');eclairage(api,{ciel:'#DDE9EF',sol:'#A8B88A',soleil:'#FFF0D5',amb:1.04,key:1.55});
    api.cadrer({ debout: [[0, 3.1, 8.5], [0, 2.55, 0]], couche: [[0, 2.8, 10.7], [0, 2.25, 0]] });
    renard.groupe.position.set(1.62, 0, -0.2);
    renard.groupe.rotation.y = -0.3;
    api.jouer('Idle_11');

    // ----- le puits, dessiné en code : fond crème quadrillé, cadre sapin
    const boite = (l, h, p, couleur, x, y, z) => {
      const m = new THREE.Mesh(new RoundedBoxGeometry(l,h,p,1,Math.min(.035,l*.22,h*.22,p*.22)),matiere(THREE,couleur,couleur==='#FFF8EC'?'tissu':'bois',[3,3]));
      m.position.set(x, y, z);
      m.castShadow = true;
      scene.add(m);
      return m;
    };
    const xm = X0 + LARGEUR / 2;
    boite(LARGEUR, HAUTEUR, 0.06, '#FFF8EC', xm, Y0 + HAUTEUR / 2, -C / 2 - 0.05);
    boite(LARGEUR + 0.28, 0.16, C + 0.2, '#1F5B45', xm, 0.08, 0);
    boite(0.14, HAUTEUR + 0.1, C + 0.2, '#1F5B45', X0 - 0.07, Y0 + HAUTEUR / 2 + 0.05, 0);
    boite(0.14, HAUTEUR + 0.1, C + 0.2, '#1F5B45', X0 + LARGEUR + 0.07, Y0 + HAUTEUR / 2 + 0.05, 0);
    // Incrustations de laiton sur le cadre, sans masquer le puits ni ses cases.
    boite(.045,HAUTEUR,.045,'#CDA966',X0-.075,Y0+HAUTEUR/2,.355);
    boite(.045,HAUTEUR,.045,'#CDA966',X0+LARGEUR+.075,Y0+HAUTEUR/2,.355);
    const trait = new THREE.MeshBasicMaterial({ color: '#23324A', transparent: true, opacity: 0.1 });
    for (let i = 1; i < COLS; i++) {
      const t = new THREE.Mesh(new THREE.PlaneGeometry(0.02, HAUTEUR), trait);
      t.position.set(X0 + i * C, Y0 + HAUTEUR / 2, -C / 2 - 0.015);
      scene.add(t);
    }
    for (let j = 1; j < RANGS; j++) {
      const t = new THREE.Mesh(new THREE.PlaneGeometry(LARGEUR, 0.02), trait);
      t.position.set(xm, Y0 + j * C, -C / 2 - 0.015);
      scene.add(t);
    }

    // ----- les cubes : une couleur de la charte par forme, une pastille claire devant pour bien les lire
    const COULEURS = ['#E8731A', '#2E8B57', '#2864B7', '#7754BC', '#F2B33D'];
    const geoCube = new RoundedBoxGeometry(C*.92,C*.92,C*.92,1,.045);
    const geoFace = new RoundedBoxGeometry(C*.56,C*.56,.03,1,.012);
    const matieres = COULEURS.map((c) => ({
      corps: new THREE.MeshStandardMaterial({ color: c,roughness:.51,metalness:.06 }),
      face: new THREE.MeshStandardMaterial({color:new THREE.Color(c).lerp(new THREE.Color('#ffffff'),.38),roughness:.64,metalness:.02}),
    }));
    const cube = (forme) => {
      const g = new THREE.Group();
      const corps = new THREE.Mesh(geoCube, matieres[forme].corps);
      corps.castShadow = true;
      const face = new THREE.Mesh(geoFace, matieres[forme].face);
      face.position.z = C * 0.46;
      g.add(corps, face);
      return g;
    };

    // ----- les pièces (2 à 4 cubes) et leurs positions tournées, calculées une fois
    const tourne = (cases) => {
      const t = cases.map(([x, y]) => [y, -x]);
      const mx = Math.min(...t.map((c) => c[0])), my = Math.min(...t.map((c) => c[1]));
      return t.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    };
    const FORMES = [
      [[0, 0], [1, 0]],                 // le duo
      [[0, 0], [1, 0], [2, 0]],         // la barre de trois
      [[0, 0], [1, 0], [0, 1]],         // le coin
      [[0, 0], [1, 0], [0, 1], [1, 1]], // le pavé
      [[0, 0], [1, 0], [2, 0], [0, 1]], // la grande marche
    ].map((base) => {
      const rots = [base.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1])];
      for (let i = 0; i < 3; i++) {
        const t = tourne(rots[rots.length - 1]);
        if (JSON.stringify(t) === JSON.stringify(rots[0])) break;
        rots.push(t);
      }
      return rots;
    });

    // ----- le panneau « Après » au-dessus de Renardeau : la pièce suivante
    const PX = 1.68, PY = 3.02;
    boite(1.14, 1.3, 0.08, '#1F5B45', PX, PY, -0.3);
    boite(1.0, 1.16, 0.08, '#FFF8EC', PX, PY, -0.27);
    const toile = document.createElement('canvas');
    toile.width = 256; toile.height = 64;
    const ctx = toile.getContext('2d');
    ctx.fillStyle = '#1F5B45';
    ctx.font = '800 46px Baloo2, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Après', 128, 34);
    const titre = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.23), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(toile), transparent: true }));
    titre.position.set(PX, PY + 0.4, -0.22);
    scene.add(titre);
    const apercu = new THREE.Group();
    apercu.position.set(PX, PY - 0.14, -0.1);
    apercu.scale.setScalar(0.56);
    scene.add(apercu);

    // ----- l'ombre : où la pièce va se poser
    const geoOmbre = new THREE.BoxGeometry(C * 0.9, C * 0.9, C * 0.5);
    const bords = new THREE.EdgesGeometry(geoOmbre);
    const ombres = [0, 1, 2, 3].map(() => {
      const g = new THREE.Group();
      const m = new THREE.Mesh(geoOmbre, new THREE.MeshBasicMaterial({ color: '#23324A', transparent: true, opacity: 0.3, depthWrite: false }));
      g.add(m, new THREE.LineSegments(bords, new THREE.LineBasicMaterial({ color: '#23324A' })));
      g.visible = false;
      scene.add(g);
      return g;
    });

    // ----- état de la partie
    const grille = Array.from({ length: RANGS }, () => Array(COLS).fill(null));
    let piece = null, suivante = null, sac = [], temps = 0, chute = 0, lignes = 0, numero = 0, alerte = false, verrou=-1, corrections=0;
    const aide = (window.__blocs = { cols: COLS, rangs: RANGS, grille: [], rots: null, rot: 0, x: 0, y: 0, numero: 0, lignes: 0, libre: false });
    const pas = () => 0.9 - 0.3 * Math.min(1, temps / DUREE);   // une rangée toutes les 0,9 s au début, 0,6 s à la fin
    const tirer = () => { if (!sac.length) sac = api.melanger([0, 1, 2, 3, 4]); return sac.pop(); };
    const cases = (p = piece, rot = p.rot) => FORMES[p.forme][rot];
    const libre = (cs, x, y) => cs.every(([cx, cy]) => {
      const gx = x + cx, gy = y + cy;
      return gx >= 0 && gx < COLS && gy >= 0 && gy < RANGS && !grille[gy][gx];
    });
    const fond = () => { let y = piece.y; while (libre(cases(), piece.x, y - 1)) y--; return y; };
    const hauteurRemplie=()=>grille.reduce((h,r,i)=>r.some(Boolean)?i+1:h,0);
    const publier = () => {
      aide.grille = grille.map((r) => r.map((c) => (c ? 1 : 0)));
      aide.libre = !!piece;
      aide.lignes = lignes;
      if (piece) Object.assign(aide, { rots: FORMES[piece.forme], rot: piece.rot, x: piece.x, y: piece.y, numero });
    };
    const montrerOmbre = () => {
      const cs = piece ? cases() : [], y = piece ? fond() : 0;
      ombres.forEach((o, i) => {
        o.visible = i < cs.length && y < piece.y;
        if (i < cs.length) { const [X, Y] = centre(piece.x + cs[i][0], y + cs[i][1]); o.position.set(X, Y, 0); }
      });
      publier();
    };
    const montrerSuivante = () => {
      apercu.clear();
      const cs = FORMES[suivante][0];
      const l = Math.max(...cs.map((c) => c[0])) + 1, h = Math.max(...cs.map((c) => c[1])) + 1;
      for (const [x, y] of cs) {
        const m = cube(suivante);
        m.position.set((x + 0.5 - l / 2) * C, (y + 0.5 - h / 2) * C, 0);
        apercu.add(m);
      }
    };

    const finir = (plein) => {
      piece = null;
      ombres.forEach((o) => { o.visible = false; });
      publier();
      const s = lignes > 1 ? 's' : '';
      const etoiles = lignes >= 4 ? 3 : lignes >= 2 ? 2 : 1;
      const regle = "Un jeu, c'est un programme qui suit des règles simples, toujours les mêmes.";
      if (plein) {
        api.jouer('Confused_Scratch');
        hud.bandeau('Le puits est plein !', '#7754BC', 1500);
        hud.consigne('Plus de place pour une pièce !');
        api.terminer(etoiles, `Le puits est plein : il n'y a plus de place pour une pièce. Tu as complété ${lignes} ligne${s}. ${regle}`);
      } else {
        api.jouer(lignes ? 'Victory_Cheer' : 'Clapping_Run');
        hud.bandeau('Bien joué !', '#2E8B57', 1500);
        api.terminer(etoiles, `Tu as complété ${lignes} ligne${s} ! ${regle}`);
      }
    };

    const nouvelle = () => {
      if (api.etat.fini) return;
      const forme = suivante === null ? tirer() : suivante;
      suivante = tirer();
      montrerSuivante();
      const rots = FORMES[forme];
      const l = Math.max(...rots[0].map((c) => c[0])) + 1, h = Math.max(...rots[0].map((c) => c[1])) + 1;
      const p = { forme, rot: 0, x: Math.floor((COLS - l) / 2), y: RANGS - h, cubes: [] };
      if (!libre(rots[0], p.x, p.y)) return finir(true);
      for (const [cx, cy] of rots[0]) {
        const m = cube(forme);
        const [X, Y] = centre(p.x + cx, p.y + cy);
        m.position.set(X, Y + 0.5, 0);
        scene.add(m);
        p.cubes.push(m);
      }
      piece = p;
      numero++;
      chute = 0;verrou=-1;corrections=0;
      montrerOmbre();
    };

    // la règle du jeu : une ligne pleine disparaît, et tout ce qui est au-dessus descend
    const poser = () => {
      const p = piece;
      piece = null;
      cases(p).forEach(([cx, cy], i) => {
        const [X, Y] = centre(p.x + cx, p.y + cy);
        p.cubes[i].position.set(X, Y, 0);
        grille[p.y + cy][p.x + cx] = p.cubes[i];
      });
      ombres.forEach((o) => { o.visible = false; });
      const pleines = [];
      for (let y = 0; y < RANGS; y++) if (grille[y].every(Boolean)) pleines.push(y);
      publier();
      if (!pleines.length) {
        const haut = hauteurRemplie();
        if (haut >= 7 && !alerte) { alerte = true; hud.consigne('Ça monte ! Remplis une ligne en entier.'); }
        if(!alerte){const proche=Math.max(...grille.map(r=>r.filter(Boolean).length));hud.consigne(proche>=4?`Encore ${COLS-proche} cube${COLS-proche===1?'':'s'} pour une ligne !`:'Une ligne pleine disparaît !');}
        return api.apres(0.12, nouvelle);
      }
      lignes += pleines.length;
      hud.score(lignes);
      hud.bandeau(pleines.length > 1 ? `${pleines.length} lignes d'un coup !` : 'Ligne complète !', '#2E8B57', 900);
      api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
      for (const y of pleines) {
        for (let x = 0; x < COLS; x++) {
          api.tween(grille[y][x].scale, { x: 0.05, y: 0.05, z: 0.05 }, 0.28, 'entreeSortie');
          if (x % 2 === 0) { const [X, Y] = centre(x, y); api.etinceler(new THREE.Vector3(X, Y, 0.4)); }
        }
      }
      api.apres(0.32, () => {
        for (const y of pleines.reverse()) {
          for (const m of grille[y]) scene.remove(m);
          grille.splice(y, 1);
          grille.push(Array(COLS).fill(null));
        }
        for (let y = 0; y < RANGS; y++) {
          for (let x = 0; x < COLS; x++) if (grille[y][x]) api.tween(grille[y][x].position, { y: centre(x, y)[1] }, 0.22, 'rebond');
        }
        if (alerte && hauteurRemplie() < 6) { alerte = false; hud.consigne('Une ligne pleine disparaît !'); }
        publier();
        api.apres(0.28, nouvelle);
      });
    };

    const bouger = (dx) => {
      if (!piece || !libre(cases(), piece.x + dx, piece.y)) return;
      piece.x += dx;
      if(verrou>=0&&corrections++<3)verrou=0;
      montrerOmbre();
    };
    const tourner = () => {
      if (!piece) return;
      const n = FORMES[piece.forme].length;
      if (n === 1) { for (const m of piece.cubes) { m.scale.setScalar(0.8); api.tween(m.scale, { x: 1, y: 1, z: 1 }, 0.2, 'rebond'); } return; }
      const rot = (piece.rot + 1) % n, cs = FORMES[piece.forme][rot];
      // si un mur ou un cube gêne, la pièce se décale un peu pour pouvoir tourner
      for (const [dx, dy] of [[0, 0], [-1, 0], [1, 0], [-2, 0], [0, 1], [-1, 1]]) {
        if (libre(cs, piece.x + dx, piece.y + dy)) {
          piece.rot = rot; piece.x += dx; piece.y += dy;
          if(verrou>=0&&corrections++<3)verrou=0;
          return montrerOmbre();
        }
      }
    };
    const descendre = () => {
      if (!piece) return;
      piece.y = fond();
      poser();
    };
    api.boutons([
      { html: '◀', classe: 'bleu', action: () => bouger(-1), touche: 'ArrowLeft' },
      { html: '⟳', classe: 'violet', action: tourner, touche: 'ArrowUp' },
      { html: '▶', classe: 'bleu', action: () => bouger(1), touche: 'ArrowRight' },
      { html: '▼', action: descendre, touche: 'ArrowDown' },
    ]);
    api.glisser((sens) => (sens === 'gauche' ? bouger(-1) : sens === 'droite' ? bouger(1) : sens === 'bas' ? descendre() : tourner()));

    hud.consigne('Une ligne pleine disparaît !');
    api.dire("Un programme suit des règles simples, toujours les mêmes. Ici, la règle, c'est : une ligne pleine disparaît. C'est avec des règles comme celle-là qu'on fabrique un jeu ! Range les pièces pour remplir des lignes.");
    nouvelle();

    return (dt) => {
      temps += dt;
      hud.temps(1 - temps / DUREE);
      if (temps >= DUREE) return finir(false);
      if (!piece) return;
      chute += dt;
      if(verrou>=0){
        if(libre(cases(),piece.x,piece.y-1)){verrou=-1;chute=0;}
        else if((verrou+=dt)>.34)return poser();
      }
      if (chute >= pas()&&verrou<0) {
        chute = 0;
        if (libre(cases(), piece.x, piece.y - 1)) { piece.y--; montrerOmbre(); } else verrou=0;
      }

      // les cubes glissent vers leur case (mouvement doux, la case reste la vérité)
      const k = Math.min(1, dt * 18);
      cases().forEach(([cx, cy], i) => {
        const [X, Y] = centre(piece.x + cx, piece.y + cy);
        const p = piece.cubes[i].position;
        p.x += (X - p.x) * k;
        p.y += (Y - p.y) * k;
      });
    };
  },
};
