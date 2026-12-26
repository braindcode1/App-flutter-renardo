// jeux/trois-etats.js
// Jeu — Solide, liquide ou gaz ? (chimie, après la leçon 217 « Solide, liquide ou gaz ? »).
// Un objet ou une substance apparaît sur l'estrade, à côté de Renardeau. L'enfant le range dans l'un des
// trois bocaux fermés : SOLIDE, LIQUIDE ou GAZ. Il touche le bocal ou le gros bouton. Neuf manches, trois de
// chaque sorte. Une erreur est toujours expliquée, et l'objet va quand même dans le bon bocal.
// Pas de chrono, pas de vies. Verres, ballon, bulles, pneu, glaçon et bocaux sont de simples formes three.js.
// Les objets solides viennent des objets officiels.
const ETATS = [
  { titre: 'SOLIDE', bouton: 'Solide', un: 'un solide', couleur: '#E8731A', classe: '' },
  { titre: 'LIQUIDE', bouton: 'Liquide', un: 'un liquide', couleur: '#2864B7', classe: 'bleu' },
  { titre: 'GAZ', bouton: 'Gaz', un: 'un gaz', couleur: '#7754BC', classe: 'violet' },
];
// etat : 0 solide, 1 liquide, 2 gaz. officiel : objet officiel ; sinon une forme dessinée en code.
export const CHOSES = [
  { id: 'bille', etat: 0, officiel: 'bille', nom: 'la bille', fait: 'La bille garde sa forme. On peut la prendre dans la main.' },
  { id: 'pomme', etat: 0, officiel: 'pomme', nom: 'la pomme', fait: 'La pomme garde sa forme, même posée dans un bol.' },
  { id: 'crayon', etat: 0, officiel: 'crayon', nom: 'le crayon', fait: 'Le crayon est dur et garde sa forme.' },
  { id: 'voiture', etat: 0, officiel: 'voiture', nom: 'la petite voiture', fait: 'La petite voiture garde sa forme, où que tu la poses.' },
  { id: 'glacon', etat: 0, nom: 'le glaçon', fait: "Le glaçon, c'est de l'eau devenue solide avec le froid. Il garde sa forme tant qu'il ne fond pas." },
  { id: 'eau', etat: 1, nom: "l'eau du verre", fait: "L'eau coule et prend la forme du verre." },
  { id: 'lait', etat: 1, nom: 'le lait', fait: 'Le lait coule. Dans un bol, il prend la forme du bol.' },
  { id: 'jus', etat: 1, nom: "le jus d'orange", fait: "Le jus d'orange coule et prend la forme de son récipient." },
  { id: 'huile', etat: 1, nom: "l'huile", fait: "L'huile coule doucement et prend la forme du verre." },
  { id: 'ballon', etat: 2, nom: "l'air du ballon", fait: "L'air est un gaz. Il remplit tout le ballon, jusqu'en haut." },
  { id: 'bulles', etat: 2, nom: "ce qu'il y a dans les bulles", fait: 'Les bulles de la limonade sont remplies de gaz. Elles montent et éclatent à la surface.' },
  { id: 'savon', etat: 2, nom: "l'air de la bulle de savon", fait: "Dans la bulle de savon, il y a de l'air. L'air est un gaz qu'on ne voit pas." },
  { id: 'pneu', etat: 2, nom: "l'air du pneu", fait: "Le pneu est gonflé d'air. L'air est un gaz : il remplit tout le pneu." },
];
const PAR_ETAT = 3;
const N = PAR_ETAT * 3;
const IDEE = "Un solide garde sa forme. Un liquide coule et prend la forme de son récipient. Un gaz s'étale partout où il peut.";
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);

export function choixEquilibre(melanger){
  return melanger([0,1,2].flatMap(e=>melanger(CHOSES.filter(c=>c.etat===e)).slice(0,PAR_ETAT)));
}
export default {
  id: 'trois-etats',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 3.9, 11], [0, 2.6, 0]], couche: [[0, 3.4, 11], [0, 2.0, 0]] });
    await api.chargerObjets(['bille', 'pomme', 'crayon', 'voiture'], 0.72);

    const lam = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
    const ombre = (o) => o.traverse((m) => { if (m.isMesh && !m.material.transparent) m.castShadow = true; });

    // ---------- estrade : Renardeau et l'objet à ranger
    const HAUT = 1.5;
    const estrade = new THREE.Mesh(new THREE.BoxGeometry(5.8, 1.4, 2.6), lam('#C9A77C'));
    estrade.position.set(0, 0.7, -2.4);
    estrade.castShadow = estrade.receiveShadow = true;
    const bord = new THREE.Mesh(new THREE.BoxGeometry(5.9, 0.12, 2.7), lam('#1F5B45'));
    bord.position.set(0, 1.44, -2.4);
    bord.receiveShadow = true;
    const socle = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.6, 0.12, 32), lam('#23324A'));
    socle.position.set(1.05, HAUT + 0.06, -2.0);
    socle.receiveShadow = true;
    scene.add(estrade, bord, socle);
    // Paillasse avec carreaux, étagère graduée et matériel derrière le présentoir.
    const cadre=lam('#607887'),carreau=lam('#E4EEF1'),joint=lam('#AFC6CE');
    const box=(x,y,z,w,h,d,m)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);scene.add(b);return b;};
    box(0,3,-4.05,6,2.4,.08,carreau);for(let i=0;i<11;i++)box(-3+i*.60,3,-3.99,.019,2.4,.015,joint);
    for(let i=0;i<5;i++)box(0,1.8+i*.6,-3.99,6,.019,.015,joint);
    box(0,3.85,-3.87,5.5,.11,.42,cadre);
    for(let i=0;i<4;i++){const a=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.43,16,1,true),new THREE.MeshPhongMaterial({color:'#BDD7EA',transparent:true,opacity:.45,side:THREE.DoubleSide}));a.position.set(-2.2+i*.45,4.11,-3.8);scene.add(a);}
    const P0 = new THREE.Vector3(1.05, HAUT + 0.12, -2.0);

    renard.groupe.position.set(-1.35, HAUT, -2.3);
    renard.groupe.scale.setScalar(0.9);
    renard.groupe.rotation.y = 0.3;
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Talk_with_Hands_Open' });

    // ---------- les trois bocaux fermés
    const Z = 1.3;
    const etiquette = (texte, couleur) => {
      const c = document.createElement('canvas');
      c.width = 256; c.height = 96;
      const x = c.getContext('2d');
      x.fillStyle = couleur;
      x.fillRect(0, 0, 256, 96);
      x.fillStyle = '#FFF8EC';
      x.fillRect(6, 6, 244, 4);
      x.fillRect(6, 86, 244, 4);
      x.font = 'bold 54px sans-serif';
      const l = x.measureText(texte).width;
      const t = Math.min(54, Math.floor(54 * 226 / Math.max(l, 1)));
      x.font = `bold ${t}px sans-serif`;
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillText(texte, 128, 50);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return new THREE.Mesh(new THREE.PlaneGeometry(0.98, 0.37), new THREE.MeshBasicMaterial({ map: tex }));
    };
    const bocaux = ETATS.map((e, k) => {
      const x = [-1.68, 0, 1.68][k];
      const g = new THREE.Group();
      const verre = new THREE.Mesh(
        new THREE.CylinderGeometry(0.58, 0.55, 1.3, 40, 1, true),
        new THREE.MeshPhongMaterial({ color: '#e3f4ff', transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false, shininess: 90 }),
      );
      verre.position.y = 0.65;
      const fond = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.05, 40), lam(e.couleur));
      fond.position.y = 0.025;
      const col = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.05, 10, 40), lam('#FFF8EC'));
      col.rotation.x = Math.PI / 2;
      col.position.y = 1.3;
      const couvercle = new THREE.Group();
      const disque = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.12, 40), lam(e.couleur));
      const bouton = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.1, 20), lam('#FFF8EC'));
      bouton.position.y = 0.1;
      couvercle.add(disque, bouton);
      couvercle.position.y = 1.36;
      const plaque = etiquette(e.titre, e.couleur);
      plaque.position.set(0, 1.08, 0.62);
      g.add(fond, verre, col, couvercle, plaque);
      ombre(g);
      g.position.set(x, 0, Z);
      scene.add(g);
      const b = { x, g, couvercle, rempli: 0 };
      api.touchable(g, () => choisir(k));
      return b;
    });
    const PLACES = [[-0.22, 0.06, 0.12], [0.22, 0.06, 0.02], [0, 0.46, -0.16]];

    // ---------- les choses à ranger (base à y = 0)
    const verreDe = (couleur, opacite = 1) => {
      const g = new THREE.Group();
      const liquide = new THREE.Mesh(new THREE.CylinderGeometry(0.305, 0.27, 0.52, 32), lam(couleur, { transparent: opacite < 1, opacity: opacite }));
      liquide.position.y = 0.3;
      const fond = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.04, 32), new THREE.MeshPhongMaterial({ color: '#eaf6ff', transparent: true, opacity: 0.5 }));
      fond.position.y = 0.02;
      const paroi = new THREE.Mesh(
        new THREE.CylinderGeometry(0.33, 0.27, 0.85, 32, 1, true),
        new THREE.MeshPhongMaterial({ color: '#eaf6ff', transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false, shininess: 90 }),
      );
      paroi.position.y = 0.425;
      g.add(liquide, fond, paroi);
      return g;
    };
    const FORMES = {
      glacon: () => {
        const g = new THREE.Group();
        const geo = new THREE.BoxGeometry(0.55, 0.55, 0.55);
        const m = new THREE.Mesh(geo, new THREE.MeshPhongMaterial({ color: '#BEE7FA', transparent: true, opacity: 0.85, shininess: 100 }));
        const a = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: '#ffffff' }));
        m.position.y = a.position.y = 0.275;
        g.add(m, a);
        return g;
      },
      eau: () => verreDe('#6EC6F0', 0.75),
      lait: () => verreDe('#FFFFFF'),
      jus: () => verreDe('#F39C1F'),
      huile: () => verreDe('#E9C23A', 0.85),
      bulles: () => {
        const g = verreDe('#F3EFB0', 0.7);
        const geo = new THREE.SphereGeometry(0.032, 10, 8);
        g.userData.bulles = [];
        for (let i = 0; i < 10; i++) {
          const b = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9 }));
          const a = i * 2.4;
          b.position.set(Math.cos(a) * 0.16 * ((i % 3) / 2), 0.1, Math.sin(a) * 0.12);
          b.userData.p = i / 10;
          g.add(b);
          g.userData.bulles.push(b);
        }
        return g;
      },
      ballon: () => {
        const g = new THREE.Group();
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.36, 32, 24), new THREE.MeshPhongMaterial({ color: '#C0392B', shininess: 80 }));
        b.scale.set(1, 1.18, 1);
        b.position.y = 0.86;
        const noeud = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.1, 12), lam('#C0392B'));
        noeud.position.y = 0.42;
        const fil = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.38, 6), lam('#23324A'));
        fil.position.y = 0.19;
        g.add(b, noeud, fil);
        return g;
      },
      savon: () => {
        const g = new THREE.Group();
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.4, 32, 24), new THREE.MeshPhongMaterial({ color: '#CDEBFF', emissive: '#3a2a6a', transparent: true, opacity: 0.38, shininess: 120, depthWrite: false }));
        b.position.y = 0.55;
        const reflet = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8 }));
        reflet.position.set(-0.17, 0.72, 0.3);
        g.add(b, reflet);
        g.userData.bob = b;
        return g;
      },
      pneu: () => {
        const g = new THREE.Group();
        const pneu = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.12, 16, 40), lam('#2b2b2b'));
        const jante = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.03, 8, 32), lam('#9AA3AF'));
        const moyeu = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.1, 16), lam('#9AA3AF'));
        moyeu.rotation.x = Math.PI / 2;
        g.add(pneu, jante, moyeu);
        for (let i = 0; i < 4; i++) {
          const r = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.02, 0.02), lam('#9AA3AF'));
          r.rotation.z = (i * Math.PI) / 4;
          g.add(r);
        }
        g.children.forEach((m) => { m.position.y = 0.47; });
        return g;
      },
    };
    const construire = (c) => {
      let g;
      if (c.officiel) { g = new THREE.Group(); g.add(api.copie(c.officiel)); } else g = FORMES[c.id]();
      ombre(g);
      return g;
    };
    const animes = [];

    // ---------- déroulé
    const tirage=choixEquilibre(api.melanger);
    let manche = -1, juste = 0, ouvert = false, chose = null, courant = null, temps = 0, erreur=false;

    const exposer = () => {
      camera.updateMatrixWorld();
      window['__trois-etats'] = {
        ouvert, manche, total: N, erreur, remplis:bocaux.map(b=>b.rempli),
        bon: chose ? chose.etat : -1,
        points: bocaux.map((b) => {
          const v = new THREE.Vector3(b.x, 0.6, Z + 0.3).project(camera);
          return [Math.round((v.x + 1) / 2 * innerWidth), Math.round((1 - v.y) / 2 * innerHeight)];
        }),
      };
    };

    api.boutons(ETATS.map((e, k) => ({ html: e.bouton, classe: `${e.classe} texte`, action: () => choisir(k), touche: String(k + 1) })));
    api.touchable(renard.groupe, () => {
      if (ouvert && chose) { api.dire(`Où ranger ${chose.nom} ? Solide, liquide ou gaz ?`); api.jouer('Talk_with_Hands_Open'); }
    });

    const finir = () => {
      chose = null;
      exposer();
      hud.question(null);
      hud.consigne('');
      api.jouer(juste >= 5 ? 'Victory_Cheer' : 'Motivational_Cheer', { boucle: false, puis: 'Idle_11' });
      const phrase = `${juste} sur ${N} bien rangés ! Un solide garde sa forme, un liquide coule, un gaz s'étale partout.`;
      api.dire(phrase);
      api.terminer(juste >= 8 ? 3 : juste >= 5 ? 2 : 1, phrase);
    };

    const nouvelle = () => {
      manche++; erreur=false;
      if (manche >= N) return finir();
      chose = tirage[manche];
      courant = construire(chose);
      courant.position.copy(P0);
      courant.scale.setScalar(0.01);
      scene.add(courant);
      if (courant.userData.bulles || courant.userData.bob) animes.push(courant);
      api.tween(courant.scale, { x: 1, y: 1, z: 1 }, 0.5, 'rebond');
      api.etinceler(new THREE.Vector3(P0.x, P0.y + 0.5, P0.z + 0.4), '#FFF8EC');
      hud.consigne(`Manche ${manche + 1} / ${N} — solide, liquide ou gaz ?`);
      hud.question(`Où ranger ${chose.nom} ?`);
      api.dire(`Où ranger ${chose.nom} ? Solide, liquide ou gaz ?`);
      api.jouer('Talk_with_Hands_Open');
      api.apres(0.6, () => { ouvert = true; exposer(); });
    };

    /** L'objet vole jusqu'au bon bocal : le couvercle s'ouvre, l'objet entre en rapetissant, le couvercle se ferme. */
    const ranger = (obj, k) => {
      const b = bocaux[k];
      const [sx, sy, sz] = PLACES[Math.min(b.rempli++, PLACES.length - 1)];
      api.tween(b.couvercle.position, { y: 2.0 }, 0.35, 'sortie');
      api.tween(obj.scale, { x: 0.42, y: 0.42, z: 0.42 }, 0.8, 'sortie');
      api.tween(obj.position, { x: b.x, y: 2.5, z: Z }, 0.5, 'entreeSortie')
        .then(() => api.tween(obj.position, { x: b.x + sx, y: sy, z: Z + sz }, 0.45, 'sortie'))
        .then(() => api.tween(b.couvercle.position, { y: 1.36 }, 0.35, 'rebond'));
    };

    const choisir = (k) => {
      if (!ouvert || !chose) return;
      ouvert = false;
      exposer();
      const bon = chose.etat;
      const obj = courant;
      const e = ETATS[bon];
      if (k === bon) {
        courant=null;hud.temps((manche+1)/N);ranger(obj,bon);if(!erreur) hud.score(++juste);
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        hud.question(chose.fait);
        api.dire(`Bravo ! ${cap(chose.nom)}, c'est ${e.un}. ${chose.fait}`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        api.apres(1, () => {
          api.etinceler(new THREE.Vector3(bocaux[bon].x, 1.6, Z + 0.3));
          api.tween(bocaux[bon].g.scale, { y: 1.08 }, 0.15, 'sortie').then(() => api.tween(bocaux[bon].g.scale, { y: 1 }, 0.5, 'elastique'));
        });
        api.apres(4.8, nouvelle);
      } else {
        const faux = bocaux[k].g;
        api.tween(faux.rotation, { z: 0.12 }, 0.1, 'sortie').then(() => api.tween(faux.rotation, { z: 0 }, 0.6, 'elastique'));
        hud.bandeau(`C'était ${e.un}`, '#C0392B', 2200);
        hud.question(`${cap(chose.nom)}, c'est ${e.un}. ${chose.fait}`);
        api.dire(`Pas tout à fait. ${cap(chose.nom)}, c'est ${e.un}, pas ${ETATS[k].un}. ${chose.fait}`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Talk_with_Left_Hand_Raised' });
        erreur=true;api.apres(3.4,()=>{hud.question('À toi de ranger '+chose.nom+'.');ouvert=true;exposer();});
      }
    };

    hud.score(0);
    hud.temps(0);
    hud.consigne('Écoute, puis range dans le bon bocal.');
    hud.question(IDEE);
    api.dire(`Solide, liquide ou gaz ? ${IDEE} À toi de ranger !`);
    exposer();
    api.apres(7, nouvelle);

    return (dt) => {
      temps += dt;
      if (courant) courant.rotation.y += dt * 0.7;
      for (const g of animes) {
        if (g.userData.bulles) for (const b of g.userData.bulles) b.position.y = 0.08 + ((temps * 0.35 + b.userData.p) % 1) * 0.46;
        if (g.userData.bob) g.userData.bob.position.y = 0.55 + Math.sin(temps * 2.2) * 0.04;
      }
    };
  },
};
