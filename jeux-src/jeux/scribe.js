// Jeu — L'atelier des scribes : l'écriture est née vers 3000 av. J.-C. ; chaque civilisation a son écriture et son support.
// Dans un atelier, trois grandes tables portent chacune une maquette : la Mésopotamie (le Tigre et l'Euphrate), l'Égypte
// (le Nil), la Grèce (la mer Égée). Huit objets arrivent un à un sur un tapis roulant ; l'enfant touche la bonne table
// (ou le gros bouton). Bonne réponse : l'objet s'illumine et va remplir la table. Erreur : l'objet revient doucement
// sur le tapis et Renardeau donne un indice. Dernière manche : remettre trois évènements dans l'ordre.
// Faits utilisés : uniquement ceux du programme (BO n° 22 du 28 mai 2026) fournis avec la mission.
// Images de l'application : /images/ecriture-*.webp (couleur de secours si elles manquent). Tout le reste est dessiné en code.
// Aucun personnage dessiné : Renardeau est le seul. Pas de chronomètre.

import { textureSol, enseigne } from '../decor-studio.js';

const CONSIGNE = 'L\'écriture est née vers 3000 av. J.-C. Aide-moi à ranger l\'atelier ! Chaque écriture va avec son pays et son support.';

const PAYS = [
  { nom: 'Mésopotamie', couleur: '#E8731A', ombre: '#a94f0c', classe: '' },
  { nom: 'Égypte', couleur: '#2E8B57', ombre: '#1c5a37', classe: 'vert' },
  { nom: 'Grèce', couleur: '#2864B7', ombre: '#183f77', classe: 'bleu' },
];

// image : fichier de l'application ; dessin : illustration tracée en code (formes simples, aucun personnage)
const OBJETS = [
  { nom: 'La tablette d\'argile', image: 'ecriture-tablette', secours: '#C9A46A', pays: 0,
    oui: 'Oui ! En Mésopotamie, le scribe trace les signes dans l\'argile.',
    indice: 'Les signes en forme de clous se tracent dans l\'argile… en Mésopotamie !' },
  { nom: 'L\'écriture cunéiforme', dessin: 'clous', pays: 0,
    oui: 'Oui ! L\'écriture cunéiforme, ce sont des signes en forme de clous, en Mésopotamie.',
    indice: 'Des signes en forme de clous : c\'est l\'écriture de la Mésopotamie, entre le Tigre et l\'Euphrate.' },
  { nom: 'La première écriture', dessin: 'date', pays: 0,
    oui: 'Oui ! La première écriture est née en Mésopotamie, vers 3000 av. J.-C.',
    indice: 'La première écriture est née vers 3000 av. J.-C., entre le Tigre et l\'Euphrate.' },
  { nom: 'Le papyrus', image: 'ecriture-papyrus', secours: '#E9D49A', pays: 1,
    oui: 'Oui ! En Égypte, au bord du Nil, on écrit sur du papyrus.',
    indice: 'Le papyrus, c\'est le support des scribes d\'Égypte, au bord du Nil.' },
  { nom: 'Les hiéroglyphes', dessin: 'hieroglyphes', pays: 1,
    oui: 'Oui ! Les hiéroglyphes, c\'est l\'écriture de l\'Égypte.',
    indice: 'Les hiéroglyphes, c\'est l\'écriture de l\'Égypte, au bord du Nil.' },
  { nom: 'Le roseau et l\'encre', image: 'ecriture-calame', secours: '#B8925A', pays: 1,
    oui: 'Oui ! En Égypte, le scribe trace les hiéroglyphes à l\'encre, avec un roseau.',
    indice: 'Avec un roseau et de l\'encre, le scribe égyptien écrit sur le papyrus.' },
  { nom: 'Le vase grec', image: 'ecriture-vase-grec', secours: '#D9793A', pays: 2,
    oui: 'Oui ! Ce vase peint vient de Grèce, au bord de la mer Égée.',
    indice: 'Ce vase peint vient de Grèce, au bord de la mer Égée.' },
  { nom: 'Les poèmes d\'Homère', dessin: 'rouleau', pays: 2,
    oui: 'Oui ! Les poèmes d\'Homère sont mis à l\'écrit en Grèce, au VIIIe siècle av. J.-C.',
    indice: 'Homère est un poète grec : ses poèmes sont mis à l\'écrit en Grèce.' },
];

// la dernière manche, dans l'ordre du temps
const EVENEMENTS = [
  { titre: ['Naissance', 'de l\'écriture'], date: ['vers 3000', 'av. J.-C.'], bouton: 'Naissance de<br>l\'écriture', couleur: '#E8731A',
    fait: 'D\'abord, l\'écriture naît, vers 3000 av. J.-C.' },
  { titre: ['Bible', 'hébraïque', 'commencée'], date: ['IXe siècle', 'av. J.-C.'], bouton: 'Bible<br>hébraïque', couleur: '#7754BC',
    fait: 'Puis la Bible hébraïque est commencée, au IXe siècle av. J.-C.' },
  { titre: ['Poèmes', 'd\'Homère', 'mis à l\'écrit'], date: ['VIIIe siècle', 'av. J.-C.'], bouton: 'Poèmes<br>d\'Homère', couleur: '#2864B7',
    fait: 'Enfin, les poèmes d\'Homère sont mis à l\'écrit, au VIIIe siècle av. J.-C.' },
];
const TOTAL = OBJETS.length + EVENEMENTS.length - 1; // le dernier évènement se place tout seul : 10 réponses
const IDEE = 'L\'écriture, née vers 3000 avant Jésus-Christ, marque le début de l\'Antiquité.';

// la voix lit les abréviations en toutes lettres
const PAROLE = [
  [/av\. J\.-C\./g, 'avant Jésus-Christ'],
  [/VIIIe siècle/g, 'huitième siècle'],
  [/IXe siècle/g, 'neuvième siècle'],
  [/\u00a0/g, ' '],
];
const parle = (t) => PAROLE.reduce((s, [a, b]) => s.replace(a, b), t);
const nb = (t) => t.replace(/ ([:!?])/g, '\u00a0$1').replace(/av\. J\.-C\./g, 'av.\u00a0J.\u2011C.'); // pas de « ! » seul en début de ligne

export default {
  id: 'scribe',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    scene.fog = null;
    scene.background = new THREE.Color('#F3E3C3');
    api.cadrer({ debout: [[0, 8.6, 7.6], [0, 0.75, -0.05]], couche: [[0, 6.4, 9.2], [0, 1.0, 0.2]] });

    await Promise.race([
      document.fonts && document.fonts.load ? document.fonts.load('800 64px Baloo2').catch(() => {}) : Promise.resolve(),
      new Promise((ok) => setTimeout(ok, 1500)),
    ]);

    const dire = (t) => api.dire(parle(t));
    const texture = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
    const toile = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
    const police = (px) => `800 ${px}px Baloo2, system-ui, sans-serif`;
    /** écrit des lignes centrées ; la police rétrécit (par pas, nombre de pas borné) jusqu'à tenir dans la largeur */
    const ecrire = (g, lignes, x, y, large, taille, interligne = 1.05) => {
      let t = taille;
      for (let essai = 0; essai < 30; essai++) {
        g.font = police(t);
        if (Math.max(...lignes.map((l) => g.measureText(l).width)) <= large || t <= 24) break;
        t -= 4;
      }
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      lignes.forEach((l, i) => g.fillText(l, x, y + (i - (lignes.length - 1) / 2) * t * interligne));
      return t;
    };
    const boite = (l, h, p, couleur) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(l, h, p), new THREE.MeshStandardMaterial({ color: couleur,roughness:.8 }));
      m.castShadow = true;
      m.receiveShadow = true;
      return m;
    };

    // ---------- l'atelier : plancher, mur du fond
    const [cp, gp] = toile(256, 256);
    gp.fillStyle = '#C99A62'; gp.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 8; i++) {
      gp.fillStyle = i % 2 ? '#BF8E55' : '#D3A66E'; gp.fillRect(0, i * 32, 256, 30);
      gp.fillStyle = '#9C6C38'; gp.fillRect((i * 97) % 256, i * 32, 3, 30);
    }
    const tp = texture(cp); tp.wrapS = THREE.RepeatWrapping; tp.wrapT = THREE.RepeatWrapping; tp.repeat.set(5, 5);
    const bois=textureSol(THREE,'#cca778','#8f683f','bois');bois.repeat.set(10,10);
    const sol = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ map: bois,roughness:.9 }));
    sol.rotation.x = -Math.PI / 2;
    sol.receiveShadow = true;
    scene.add(sol);
    const platre=textureSol(THREE,'#ead7b2','#b9ac92');platre.repeat.set(6,3);
    const mur = new THREE.Mesh(new THREE.PlaneGeometry(30, 12), new THREE.MeshStandardMaterial({ map:platre,roughness:.98 }));
    mur.position.set(0, 6, -2.6);
    mur.receiveShadow = true;
    scene.add(mur);
    // Mobilier d'atelier, en arrière des maquettes et hors zones tactiles.
    const corniche=boite(8,.12,.2,'#9b7954');corniche.position.set(0,2.45,-2.43);scene.add(corniche);
    for(const x of [-3.6,3.6]){const e=boite(1.05,1.55,.22,'#97744e');e.position.set(x,.85,-2.32);scene.add(e);
      for(let j=0;j<3;j++){const s=boite(1.02,.08,.28,'#bb9366');s.position.set(x,.35+j*.48,-2.15);scene.add(s);
        for(let k=0;k<4;k++){const b=boite(.13,.21+(k%2)*.08,.17,['#be8457','#dfc492','#758c82','#a2664e'][k]);b.position.set(x-.35+k*.23,.49+j*.48,-1.99);scene.add(b);}
      }
    }
    enseigne(THREE,scene,'ATELIER DES SCRIBES',0,2.88,-2.39,3.1,.48,'#725237');

    // ---------- les trois tables et leurs maquettes
    const X_TABLES = [-1.98, 0, 1.98], Z_TABLE = -0.9, H_TABLE = 0.9;
    const tables = PAYS.map((p, k) => {
      const g = new THREE.Group();
      g.position.set(X_TABLES[k], 0, Z_TABLE);
      const plateau = boite(1.86, 0.1, 1.4, '#8A5A33');
      plateau.position.y = H_TABLE;
      g.add(plateau);
      for (const [x, z] of [[-0.83, -0.6], [0.83, -0.6], [-0.83, 0.6], [0.83, 0.6]]) {
        const pied = boite(0.1, H_TABLE, 0.1, '#6B4223');
        pied.position.set(x, H_TABLE / 2, z);
        g.add(pied);
      }
      const socle = boite(1.66, 0.05, 1.2, k === 2 ? '#3F86C9' : '#E6C98F');
      socle.position.y = H_TABLE + 0.075;
      g.add(socle);
      // le panneau du pays, debout au fond de la table
      const [c, gc] = toile(560, 170);
      gc.fillStyle = p.couleur; gc.beginPath(); gc.roundRect(0, 0, 560, 170, 34); gc.fill();
      gc.fillStyle = '#FFFFFF';
      ecrire(gc, [p.nom], 280, 92, 520, 112);
      const panneau = new THREE.Mesh(new THREE.PlaneGeometry(1.84, 1.84 * 170 / 560), new THREE.MeshBasicMaterial({ map: texture(c), transparent: true }));
      panneau.position.set(0, H_TABLE + 0.72, -0.66);
      panneau.rotation.x = -0.45;
      g.add(panneau);
      for (const s of [-1, 1]) {
        const mat = boite(0.05, 0.62, 0.05, '#6B4223');
        mat.position.set(s * 0.8, H_TABLE + 0.36, -0.68);
        g.add(mat);
      }
      // Compteur d'inventaire : toutes les tables restent lisibles, sans donner la prochaine réponse.
      const [cc,gc2]=toile(220,70);const tc=texture(cc);
      const inventaire=new THREE.Mesh(new THREE.PlaneGeometry(.72,.23),new THREE.MeshBasicMaterial({map:tc}));inventaire.position.set(0,H_TABLE-.19,.76);g.add(inventaire);
      const total=OBJETS.filter(o=>o.pays===k).length;
      const compter=(n)=>{gc2.fillStyle='#fff5dc';gc2.fillRect(0,0,220,70);gc2.fillStyle=p.couleur;ecrire(gc2,[n+' / '+total+' objets'],110,35,208,37);tc.needsUpdate=true;};compter(0);
      scene.add(g);
      return { g, socle, panneau, poses: 0, compter };
    });
    const yMaquette = H_TABLE + 0.1;
    const eau = new THREE.MeshStandardMaterial({ color: '#3F9BD8',roughness:.32,metalness:.1 });
    const riviere = (points, rayon = 0.035) => {
      const courbe = new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, yMaquette + 0.005, z)));
      const m = new THREE.Mesh(new THREE.TubeGeometry(courbe, 40, rayon, 6, false), eau);
      m.scale.y = 0.3;
      m.position.y = yMaquette * 0.7;
      return m;
    };
    // Mésopotamie : deux fleuves, le Tigre et l'Euphrate, qui se rejoignent
    tables[0].g.add(
      riviere([[-0.55, -0.5], [-0.35, -0.2], [-0.1, 0.05], [0.2, 0.3], [0.45, 0.5]]),
      riviere([[-0.1, -0.52], [0.05, -0.3], [0.2, -0.05], [0.3, 0.2], [0.45, 0.5]]),
    );
    // Égypte : le Nil, bordé de champs verts, dans le désert
    const rives = boite(0.34, 0.012, 1.15, '#7DB85A');
    rives.position.set(0, yMaquette, 0);
    tables[1].g.add(rives, riviere([[0.02, -0.56], [-0.05, -0.25], [0.04, 0.05], [-0.04, 0.3], [0.02, 0.56]], 0.045));
    // Grèce : la mer Égée et ses îles, une côte de chaque côté
    for (const [x, z, r] of [[-0.25, -0.2, 0.09], [0.15, 0.05, 0.07], [0.35, -0.3, 0.06], [-0.05, 0.3, 0.06]]) {
      const ile = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.2, 0.04, 10), new THREE.MeshLambertMaterial({ color: '#9BB86A' }));
      ile.position.set(x, yMaquette + 0.01, z);
      tables[2].g.add(ile);
    }
    for (const s of [-1, 1]) {
      const cote = boite(0.3, 0.03, 1.2, '#D8C08A');
      cote.position.set(s * 0.68, yMaquette + 0.005, 0);
      tables[2].g.add(cote);
    }

    // ---------- le tapis roulant, au premier plan
    const Z_TAPIS = 2.35, H_TAPIS = 0.42;
    const tapis = boite(7.2, 0.1, 0.95, '#4A3A2A');
    tapis.material.map=textureSol(THREE,'#a49482','#4a443e');tapis.material.map.repeat.set(8,1);tapis.material.roughness=.92;
    tapis.position.set(0, H_TAPIS, Z_TAPIS);
    scene.add(tapis);
    for (const s of [-1, 1]) {
      const bord = boite(7.2, 0.12, 0.08, '#8C93A8');
      bord.position.set(0, H_TAPIS + 0.04, Z_TAPIS + s * 0.5);
      scene.add(bord);
    }
    for (const x of [-3, -1.5, 0, 1.5, 3]) {
      const pied = boite(0.1, H_TAPIS, 0.7, '#6F7F73');
      pied.position.set(x, H_TAPIS / 2, Z_TAPIS);
      scene.add(pied);
    }
    const bandes = [];
    for (let i = 0; i < 18; i++) {
      const b = boite(0.06, 0.012, 0.9, '#6B5640');
      b.position.set(-3.6 + i * 0.4, H_TAPIS + 0.056, Z_TAPIS);
      scene.add(b);
      bandes.push(b);
    }
    let vitesseTapis = 0;

    // ---------- Renardeau, à droite du tapis
    renard.groupe.position.set(2.05, 0, 3.35);
    renard.groupe.rotation.y = -0.45;
    renard.groupe.scale.setScalar(0.95);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    // la plume, compagne de Renardeau à l'atelier des scribes (on peut la toucher)
    const ami = await api.objet('plume', { taille: 1.0, position: [0.8, 0, 4.3], tourne: -0.2, toucher: true });

    // ---------- les cartes-objets : illustration carrée et nom en dessous
    const images = {};
    await Promise.all(OBJETS.filter((o) => o.image).map((o) => new Promise((ok) => {
      const m = new THREE.MeshBasicMaterial({ color: o.secours });
      images[o.image] = m;
      const fini = () => ok();
      new THREE.TextureLoader().load(`/images/${o.image}.webp`, (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 4;
        m.map = t;
        m.color.set('#ffffff');
        m.needsUpdate = true;
        fini();
      }, undefined, fini);
      setTimeout(fini, 5000);
    })));

    const dessins = {
      clous(g) {
        g.fillStyle = '#C9A46A'; g.beginPath(); g.roundRect(40, 40, 432, 432, 50); g.fill();
        g.fillStyle = '#8A6A3A';
        for (let l = 0; l < 6; l++) {
          for (let k = 0; k < 5; k++) {
            const x = 90 + k * 78 + (l % 2) * 18, y = 95 + l * 64;
            g.beginPath(); g.moveTo(x, y); g.lineTo(x + 34, y + 8); g.lineTo(x, y + 16); g.closePath(); g.fill();
            g.fillRect(x + 22, y + 6, 26, 4);
          }
        }
      },
      date(g) {
        g.fillStyle = '#FFF8EC'; g.beginPath(); g.roundRect(30, 30, 452, 452, 50); g.fill();
        g.strokeStyle = '#E8731A'; g.lineWidth = 14; g.stroke();
        g.fillStyle = '#23324A';
        ecrire(g, ['vers'], 256, 140, 400, 80);
        ecrire(g, ['3000'], 256, 250, 420, 150);
        g.fillStyle = '#7754BC';
        ecrire(g, ['av. J.-C.'], 256, 370, 400, 90);
      },
      hieroglyphes(g) {
        g.fillStyle = '#E9D49A'; g.beginPath(); g.roundRect(40, 30, 432, 452, 30); g.fill();
        g.strokeStyle = '#23324A'; g.lineWidth = 10; g.lineCap = 'round';
        for (let c = 0; c < 2; c++) {
          const x = 150 + c * 210;
          g.beginPath(); g.arc(x, 105, 38, 0, Math.PI * 2); g.stroke();                       // cercle
          g.beginPath(); g.arc(x, 105, 8, 0, Math.PI * 2); g.fillStyle = '#23324A'; g.fill();
          for (let v = 0; v < 3; v++) {                                                         // vagues
            g.beginPath();
            for (let i = 0; i <= 8; i++) g.lineTo(x - 64 + i * 16, 205 + v * 26 + (i % 2 ? -10 : 10));
            g.stroke();
          }
          g.beginPath(); g.moveTo(x, 440); g.lineTo(x, 330); g.stroke();                       // roseau
          g.beginPath(); g.ellipse(x + 12, 322, 14, 30, 0.4, 0, Math.PI * 2); g.stroke();
        }
      },
      rouleau(g) {
        g.fillStyle = '#F6E7C4'; g.fillRect(90, 70, 332, 372);
        g.fillStyle = '#B8925A';
        g.beginPath(); g.roundRect(60, 40, 392, 50, 25); g.fill();
        g.beginPath(); g.roundRect(60, 422, 392, 50, 25); g.fill();
        g.fillStyle = '#7A5A3A';
        for (let l = 0; l < 8; l++) g.fillRect(125, 118 + l * 38, 262 - (l % 3) * 40, 9);
      },
    };
    const illustration = (o) => {
      if (o.image) return images[o.image];
      const [c, g] = toile(512, 512);
      dessins[o.dessin](g);
      return new THREE.MeshBasicMaterial({ map: texture(c), transparent: true });
    };

    /** coupe un nom long en deux lignes, au milieu */
    const deuxLignes = (t) => {
      if (t.length < 14) return [t];
      const mots = t.split(' ');
      let mieux = [t], ecart = Infinity;
      for (let i = 1; i < mots.length; i++) {
        const a = mots.slice(0, i).join(' '), b = mots.slice(i).join(' ');
        if (Math.abs(a.length - b.length) < ecart) { ecart = Math.abs(a.length - b.length); mieux = [a, b]; }
      }
      return mieux;
    };
    const ECH = 1.5; // taille de la carte sur le tapis
    const LI = 1.05, BAS = 0.46, BORD = 0.07;
    const LC = LI + 2 * BORD, HC = LI + BORD + BAS;
    const fabriquerCarte = (o) => {
      const g = new THREE.Group();
      const cadre = new THREE.Mesh(new THREE.BoxGeometry(LC + 0.1, HC + 0.1, 0.05), new THREE.MeshLambertMaterial({ color: '#E8731A', emissive: '#000000' }));
      cadre.position.z = -0.04;
      const carton = new THREE.Mesh(new THREE.BoxGeometry(LC, HC, 0.06), new THREE.MeshLambertMaterial({ color: '#FFF8EC' }));
      const image = new THREE.Mesh(new THREE.PlaneGeometry(LI, LI), illustration(o));
      image.position.set(0, (BAS - BORD) / 2, 0.035);
      const [c, gc] = toile(720, 240);
      gc.fillStyle = '#23324A';
      ecrire(gc, deuxLignes(o.nom), 360, 124, 690, 104, 0.98);
      const nom = new THREE.Mesh(new THREE.PlaneGeometry(BAS * 3 * 0.98, BAS * 0.98), new THREE.MeshBasicMaterial({ map: texture(c), transparent: true }));
      nom.position.set(0, -HC / 2 + BAS / 2 + 0.01, 0.036);
      g.add(cadre, carton, image, nom);
      // carte debout sur le tapis : le bas de la carte touche la bande
      const support = new THREE.Group();
      g.position.y = HC / 2 + 0.06;
      support.add(g);
      return { support, carte: g, cadre };
    };

    // ---------- déroulement
    const INCLINE = -0.75; // les cartes se penchent vers l'enfant (la caméra regarde d'en haut)
    const X_CARTE = -0.45, X_ENTREE = -4.4;
    const ordre = api.melanger(OBJETS.map((_, i) => i));
    let n = -1, points = 0, premier = true, ouvert = false, coup = 0, phase = 'intro';
    let courant = null, boutonsEls = [], essayes = new Set();
    const restants = [0, 1, 2];
    let places = 0;

    const ecran = (v) => { const p = v.clone().project(camera); return [Math.round(((p.x + 1) / 2) * innerWidth), Math.round(((1 - p.y) / 2) * innerHeight)]; };
    const centreTable = (k) => tables[k].g.localToWorld(new THREE.Vector3(0, H_TABLE + 0.3, 0.1));
    const exposer = () => {
      let bon = -1;
      if (phase === 'objets' && courant) bon = OBJETS[courant.i].pays;
      if (phase === 'ordre') bon = restants.indexOf(Math.min(...restants));
      window.__scribe = { phase, ouvert, coup, manche: n, bon, n: boutonsEls.length, tables: PAYS.map((_, k) => ecran(centreTable(k))), inventaire:tables.map(t=>t.poses) };
      if(phase==='objets')boutonsEls.forEach((b,k)=>{b.disabled=!ouvert||essayes.has(k);});
    };

    hud.vies(null);
    hud.score(0);
    hud.temps(0);
    hud.consigne('L\'atelier des scribes');

    const boutonsPays = () => {
      essayes = new Set();
      boutonsEls = api.boutons(PAYS.map((p, k) => ({
        html: `<span style="font-size:clamp(12px,3.8vw,19px);line-height:1.1;display:block;overflow-wrap:anywhere">${p.nom}</span>`,
        classe: p.classe,
        action: () => choisirTable(k),
      })));
    };
    tables.forEach((t, k) => api.touchable(t.g, () => choisirTable(k)));

    const objetSuivant = async () => {
      n++;
      if (n >= OBJETS.length) { manchOrdre().catch(() => {}); return; }
      phase = 'objets';
      premier = true;
      const i = ordre[n];
      const c = fabriquerCarte(OBJETS[i]);
      courant = { i, ...c };
      c.support.position.set(X_ENTREE, H_TAPIS + 0.05, Z_TAPIS);
      c.support.scale.setScalar(ECH);
      c.support.rotation.x = INCLINE;
      scene.add(c.support);
      boutonsPays();
      hud.consigne(`Objet ${n + 1} / ${OBJETS.length}`);
      hud.question(nb(`${OBJETS[i].nom} : sur quelle table ?`));
      vitesseTapis = 1;
      await api.tween(c.support.position, { x: X_CARTE }, 1.3, 'sortie');
      vitesseTapis = 0;
      dire(`${OBJETS[i].nom} : sur quelle table ?`);
      api.jouer('Listening_Gesture', { boucle: false, puis: 'Idle_11' });
      ouvert = true;
      coup++;
      exposer();
    };

    const choisirTable = (k) => {
      if (!ouvert || phase !== 'objets' || essayes.has(k)) return;
      const o = OBJETS[courant.i];
      ouvert = false;
      if (k === o.pays) {
        if (premier) points++;
        hud.score(points);
        hud.temps((n + 1) / TOTAL);
        hud.bandeau(premier ? 'Bravo !' : 'C\'est ça !', '#2E8B57', 1000);
        hud.question(nb(o.oui));
        dire(o.oui);
        api.jouer('Clapping_Run', { boucle: false, puis: 'Idle_11' });
        ami?.reagir(true);
        api.boutons([]);
        boutonsEls = [];
        exposer();
        poser(courant, k).catch(() => {});
        api.apres(3.4, () => { objetSuivant().catch(() => {}); });
      } else {
        premier = false;
        essayes.add(k);
        const el = boutonsEls[k];
        if (el) { el.disabled = true; el.style.opacity = '0.35'; }
        hud.bandeau('Pas tout à fait…', '#7754BC', 1000);
        hud.question(nb(o.indice));
        dire(o.indice);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        ami?.reagir(false);
        const panneau = tables[k].panneau;
        api.tween(panneau.scale, { x: 0.92, y: 0.92 }, 0.12).then(() => api.tween(panneau.scale, { x: 1, y: 1 }, 0.3, 'rebond')).catch(() => {});
        exposer();
        revenir(courant).catch(() => {});
        api.apres(3.2, () => { ouvert = true; coup++; exposer(); });
      }
    };

    /** l'objet recule doucement sur le tapis, puis revient devant l'enfant */
    const revenir = async (c) => {
      const p = c.support.position;
      await api.tween(c.carte.rotation, { z: 0.12 }, 0.1);
      await api.tween(c.carte.rotation, { z: -0.12 }, 0.14);
      await api.tween(c.carte.rotation, { z: 0 }, 0.1);
      vitesseTapis = -0.6;
      await api.tween(p, { x: X_CARTE - 1.6 }, 0.9, 'entreeSortie');
      vitesseTapis = 0.6;
      await api.tween(p, { x: X_CARTE }, 1.0, 'entreeSortie');
      vitesseTapis = 0;
    };

    /** l'objet s'illumine, vole jusqu'à sa table et s'y pose, un peu penché, à côté des autres */
    const poser = async (c, k) => {
      const t = tables[k];
      const place = t.poses++;
      t.compter(t.poses);
      c.cadre.material.color.set('#F2B33D');
      c.cadre.material.emissive.set('#7a5200');
      api.etinceler(c.support.position.clone().add(new THREE.Vector3(0, 1, 0.3)));
      const cible = t.g.localToWorld(new THREE.Vector3(-0.52 + place * 0.52, H_TABLE + 0.12, 0.28));
      const p = c.support.position;
      const s = 0.3;
      await Promise.all([
        api.tween(p, { x: cible.x, z: cible.z }, 0.8, 'entreeSortie'),
        api.tween(p, { y: 2.6 }, 0.4, 'sortie').then(() => api.tween(p, { y: cible.y }, 0.4, 'entreeSortie')),
        api.tween(c.support.scale, { x: s, y: s, z: s }, 0.8, 'entreeSortie'),
        api.tween(c.support.rotation, { x: -1.0 }, 0.8, 'entreeSortie'),
      ]);
      api.etinceler(cible.clone().add(new THREE.Vector3(0, 0.2, 0)), PAYS[k].couleur);
      api.apres(0.6, () => c.cadre.material.emissive.set('#000000'));
    };

    // ---------- dernière manche : trois évènements à remettre dans l'ordre
    const cartesEv = EVENEMENTS.map((e) => {
      const [c, g] = toile(600, 500);
      g.fillStyle = '#FFF8EC'; g.beginPath(); g.roundRect(0, 0, 600, 500, 40); g.fill();
      g.strokeStyle = e.couleur; g.lineWidth = 18; g.stroke();
      g.fillStyle = '#23324A';
      ecrire(g, e.titre, 300, 150, 550, 72, 1.0);
      g.fillStyle = e.couleur;
      ecrire(g, e.date, 300, 375, 550, 72, 1.0);
      const m = new THREE.Mesh(new THREE.BoxGeometry(1.62, 1.5, 0.05), [
        null, null, null, null, new THREE.MeshBasicMaterial({ map: texture(c), transparent: true }), null,
      ].map((x) => x || new THREE.MeshLambertMaterial({ color: e.couleur })));
      m.visible = false;
      scene.add(m);
      return m;
    });
    const casesOrdre = [-1.75, 0, 1.75].map((x, i) => {
      const [c, g] = toile(300, 200);
      g.fillStyle = 'rgba(35,50,74,0.18)'; g.beginPath(); g.roundRect(0, 0, 300, 200, 30); g.fill();
      g.fillStyle = '#23324A';
      ecrire(g, [`${i + 1}`], 150, 108, 260, 130);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1.66, 1.54), new THREE.MeshBasicMaterial({ map: texture(c), transparent: true }));
      m.position.set(x, H_TAPIS + 0.7, Z_TAPIS + 0.05);
      m.rotation.x = INCLINE;
      m.visible = false;
      scene.add(m);
      return m;
    });

    const boutonsOrdre = () => {
      boutonsEls = api.boutons(restants.map((k) => ({
        html: `<span style="font-size:18px;line-height:1.1;display:block">${EVENEMENTS[k].bouton}</span>`,
        classe: ['', 'violet', 'bleu'][k],
        action: () => choisirEvenement(k),
      })));
    };

    const placerEvenement = async (k) => {
      const m = cartesEv[k];
      const cible = casesOrdre[places].position;
      places++;
      await api.tween(m.position, { x: cible.x, y: cible.y, z: cible.z + 0.04 }, 0.7, 'entreeSortie');
      api.etinceler(cible.clone(), EVENEMENTS[k].couleur);
    };

    const manchOrdre = async () => {
      phase = 'ordre-intro';
      courant = null;
      api.boutons([]);
      boutonsEls = [];
      hud.consigne('1 = le plus ancien, 3 = le plus récent');
      // les tables pleines s'illuminent une dernière fois
      tables.forEach((t, k) => api.apres(0.2 + k * 0.3, () => api.etinceler(centreTable(k), PAYS[k].couleur)));
      const t = 'Remets ces trois évènements dans l\'ordre : du plus ancien au plus récent.';
      hud.question(nb(t));
      dire(t);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      for (const c of casesOrdre) c.visible = true;
      const desordre = [1, 2, 0];
      await Promise.all(cartesEv.map(async (m, k) => {
        m.visible = true;
        m.position.set([-1.75, 0, 1.75][desordre.indexOf(k)], 2.3, 0.2);
        m.rotation.x = INCLINE;
        m.scale.setScalar(0.01);
        await api.attendre(k * 0.15);
        await api.tween(m.scale, { x: 1, y: 1, z: 1 }, 0.5, 'rebond');
      }));
      await api.attendre(0.8);
      questionOrdre();
    };

    const questionOrdre = () => {
      phase = 'ordre';
      premier = true;
      const t = places === 0 ? 'Lequel vient en premier ?' : 'Et ensuite ?';
      hud.question(nb(t));
      dire(t);
      boutonsOrdre();
      ouvert = true;
      coup++;
      exposer();
    };

    const choisirEvenement = (k) => {
      if (!ouvert || phase !== 'ordre') return;
      const bon = Math.min(...restants);
      ouvert = false;
      if (k === bon) {
        if (premier) points++;
        hud.score(points);
        hud.temps((OBJETS.length + places + 1) / TOTAL);
        hud.bandeau(premier ? 'Bravo !' : 'C\'est ça !', '#2E8B57', 900);
        hud.question(nb(EVENEMENTS[k].fait));
        dire(EVENEMENTS[k].fait);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        ami?.reagir(true);
        restants.splice(restants.indexOf(k), 1);
        api.boutons([]);
        boutonsEls = [];
        exposer();
        placerEvenement(k).catch(() => {});
        if (restants.length > 1) {
          api.apres(3.6, questionOrdre);
        } else {
          api.apres(3.6, () => {
            const dernier = restants[0];
            hud.question(nb(EVENEMENTS[dernier].fait));
            dire(EVENEMENTS[dernier].fait);
            placerEvenement(dernier).catch(() => {});
            api.apres(4.2, finir);
          });
        }
      } else {
        premier = false;
        const i = restants.indexOf(k);
        if (boutonsEls[i]) { boutonsEls[i].disabled = true; boutonsEls[i].style.opacity = '0.35'; }
        const explication = bon === 0
          ? 'Il faut d\'abord l\'écriture pour écrire un livre ! Elle naît vers 3000 av. J.-C.'
          : 'Avant Jésus-Christ, plus le siècle est grand, plus c\'est ancien : le IXe siècle vient avant le VIIIe.';
        hud.bandeau('Pas tout à fait…', '#7754BC', 1000);
        hud.question(nb(explication));
        dire(explication);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        ami?.reagir(false);
        const m = cartesEv[k];
        api.tween(m.rotation, { z: 0.1 }, 0.1).then(() => api.tween(m.rotation, { z: -0.1 }, 0.14)).then(() => api.tween(m.rotation, { z: 0 }, 0.1)).catch(() => {});
        exposer();
        api.apres(3.6, () => { ouvert = true; coup++; exposer(); });
      }
    };

    const finir = () => {
      phase = 'fin';
      exposer();
      hud.temps(1);
      hud.question(nb(IDEE));
      dire(IDEE);
      api.jouer(points >= 6 ? 'Victory_Cheer' : 'Motivational_Cheer');
      hud.bandeau('Atelier rangé !', '#2E8B57', 1600);
      let etoiles = 1;
      if (points >= 9) etoiles = 3;
      else if (points >= 6) etoiles = 2;
      const s = points > 1 ? 's' : '';
      api.terminer(etoiles, `${points} bonne${s} réponse${s} du premier coup sur ${TOTAL}. ${IDEE}`);
    };

    api.boutons([]);
    hud.question(nb(CONSIGNE));
    dire(CONSIGNE);
    exposer();
    api.apres(6, () => { objetSuivant().catch(() => {}); });

    // le tapis roule quand un objet arrive ou repart
    return (dt) => {
      if (!vitesseTapis) return;
      for (const b of bandes) {
        b.position.x += vitesseTapis * dt * 2.6;
        if (b.position.x > 3.6) b.position.x -= 7.2;
        if (b.position.x < -3.6) b.position.x += 7.2;
      }
    };
  },
};
