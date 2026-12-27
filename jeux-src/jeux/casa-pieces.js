import { niveau, direEs, boutonEcoute, APRES } from '../langues.js';
import { matiere, solPrairie, eclairage, pastille } from './decor-studio-store.js';
// jeux/casa-pieces.js
// Jeu — Mi casa : les pièces de la maison en espagnol (leçon 184).
// Renardeau emménage. Une maison de poupée ouverte montre quatre pièces, chacune avec son panneau en espagnol :
// la cocina (la cuisine), el dormitorio (la chambre), el salón (le salon), el comedor (la salle à manger).
// À chaque manche, un objet animé officiel (lit, table, tasse, lampe…) apparaît à côté de Renardeau ; l'enfant
// touche la pièce où le ranger. La réponse, c'est la pièce (dessinée en code) : l'objet animé n'est qu'un compagnon
// qui part ensuite se ranger. Une erreur est toujours expliquée. Pas de chrono, pas de vies.
const PIECES = [
  { id: 'cocina', es: 'la cocina', fr: 'la cuisine', couleur: '#E8731A', clair: '#FBE3CC' },
  { id: 'dormitorio', es: 'el dormitorio', fr: 'la chambre', couleur: '#2864B7', clair: '#D6E2F5' },
  { id: 'salon', es: 'el salón', fr: 'le salon', couleur: '#2E8B57', clair: '#D3EBDD' },
  { id: 'comedor', es: 'el comedor', fr: 'la salle à manger', couleur: '#7754BC', clair: '#E4DCF3' },
];
// piece : la pièce attendue ; aussi : une autre pièce qu'on accepte (réponse raisonnable, expliquée).
const OBLIGES = [
  { nom: 'lit', es: 'la cama', fr: 'le lit', piece: 'dormitorio', aussi: [], taille: 0.9, pourquoi: 'On dort dans son lit, dans la chambre.' },
  { nom: 'table', es: 'la mesa', fr: 'la table', piece: 'comedor', aussi: ['cocina'], taille: 0.85, pourquoi: 'On mange autour de la table, dans la salle à manger.' },
  { nom: 'tasse', es: 'la taza', fr: 'la tasse', piece: 'cocina', aussi: ['comedor'], taille: 0.6, pourquoi: 'On range la tasse dans le placard de la cuisine.' },
  { nom: 'lampe', es: 'la lámpara', fr: 'la lampe', piece: 'salon', aussi: ['dormitorio'], taille: 0.8, pourquoi: 'La lampe éclaire le salon, près du canapé.' },
];
const AUTRES = [
  { nom: 'pain', es: 'el pan', fr: 'le pain', piece: 'cocina', aussi: ['comedor'], taille: 0.65, pourquoi: 'Le pain se range à la cuisine.' },
  { nom: 'banane', es: 'el plátano', fr: 'la banane', piece: 'cocina', aussi: ['comedor'], taille: 0.6, pourquoi: 'Les fruits se rangent à la cuisine.' },
  { nom: 'pantalon', es: 'el pantalón', fr: 'le pantalon', piece: 'dormitorio', aussi: [], taille: 0.7, pourquoi: "Les habits se rangent dans l'armoire de la chambre." },
  { nom: 'bonnet', es: 'el gorro', fr: 'le bonnet', piece: 'dormitorio', aussi: [], taille: 0.6, pourquoi: "Les habits se rangent dans l'armoire de la chambre." },
  { nom: 'tambour', es: 'el tambor', fr: 'le tambour', piece: 'salon', aussi: ['dormitorio'], taille: 0.6, pourquoi: 'On joue de la musique dans le salon.' },
];
const MANCHES = 8;
const IDEE = 'En espagnol, la maison se dit la casa, et chaque pièce a son nom.';
const LISTE = 'la cocina = la cuisine · el dormitorio = la chambre · el salón = le salon · el comedor = la salle à manger';
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export default {
  id: 'casa-pieces',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.foret(false);
    solPrairie(api,'#88A47B');eclairage(api,{ciel:'#E5EDF2',sol:'#C4BCA2',soleil:'#FFF2D4',amb:1.04,key:1.58});
    api.cadrer({ debout: [[0, 6, 11], [0, 2.4, 0]], couche: [[0, 4.4, 10.5], [0, 2.5, 0]] });

    const matMemo=new Map();
    const mat=c=>{if(!matMemo.has(c)){const bois=['#C99A6B','#8A5A33','#B07A4A','#E9D8B4'].includes(c),tissu=['#2E8B57','#1F5B45','#F2B33D'].includes(c);matMemo.set(c,bois||tissu?matiere(THREE,c,bois?'bois':'tissu',[3,3],.85):new THREE.MeshStandardMaterial({color:c,roughness:.83}));}return matMemo.get(c);};
    const boite = (l, h, p, c, x, y, z, parent = scene) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(l, h, p), mat(c));
      m.position.set(x, y, z);
      m.castShadow = m.receiveShadow = true;
      parent.add(m);
      return m;
    };
    const panneau = (texte, fond, encre, l = 2.2, h = 0.48) => {
      const c = document.createElement('canvas');
      c.width = 512; c.height = Math.round(512 * h / l);
      const g = c.getContext('2d');
      g.fillStyle = fond;
      g.fillRect(0, 0, c.width, c.height);
      g.strokeStyle = '#FFF8EC';
      g.lineWidth = 8;
      g.strokeRect(4, 4, c.width - 8, c.height - 8);
      let fs = Math.round(c.height * 0.66);
      const police = () => `800 ${fs}px sans-serif`;
      g.font = police();
      while (g.measureText(texte).width > c.width - 40 && fs > 24) { fs -= 3; g.font = police(); }
      g.fillStyle = encre;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(texte, c.width / 2, c.height / 2 + 3);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return new THREE.Mesh(new THREE.PlaneGeometry(l, h), new THREE.MeshBasicMaterial({ map: t }));
    };

    // ---------- la maison de poupée (ouverte vers la caméra), dessinée en code
    const sol = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 2.6), mat('#E9D8B4'));
    sol.rotation.x = -Math.PI / 2;
    sol.position.set(0, 0.01, 1.4);
    sol.receiveShadow = true;
    scene.add(sol);
    const CREME = '#F3E3C8';
    boite(5.5, 4.3, 0.1, '#FFF8EC', 0, 2.15, -1.7);           // mur du fond
    for (const x of [-2.65, 2.65]) boite(0.2, 4.3, 1.8, CREME, x, 2.15, -0.8);
    boite(0.3, 4.3, 1.8, CREME, 0, 2.15, -0.8);                // cloison du milieu
    boite(5.5, 0.15, 1.8, CREME, 0, 2.075, -0.8);              // plancher de l'étage
    boite(5.5, 0.15, 1.8, CREME, 0, 4.225, -0.8);              // plafond
    boite(5.7, 0.12, 0.3, '#D9CDB8', 0, 0.06, 0.2);            // marche
    const forme = new THREE.Shape();
    forme.moveTo(-3.05, 0); forme.lineTo(3.05, 0); forme.lineTo(0, 1.25); forme.lineTo(-3.05, 0);
    const toit = new THREE.Mesh(new THREE.ExtrudeGeometry(forme, { depth: 2.1, bevelEnabled: false }),matiere(THREE,'#B05A41','pierre',[5,4],.87));
    toit.position.set(0, 4.3, -1.9);
    toit.castShadow = true;
    scene.add(toit);
    boite(0.35, 0.8, 0.35, '#8A5A33', 1.6, 5.0, -1.0);         // cheminée
    const enseigne = panneau('Mi casa', '#FFF8EC', '#23324A', 1.5, 0.38);
    enseigne.position.set(0, 4.68, 0.22);
    scene.add(enseigne);

    // petits meubles d'indice, en code (le frigo, l'armoire, le canapé, les chaises)
    const DECORS = {
      cocina: (g) => {
        boite(0.5, 1.25, 0.45, '#F4F6F8', 0.85, 0.745, -1.3, g);
        boite(0.04, 0.35, 0.04, '#9AA3AF', 0.66, 0.95, -1.06, g);
        boite(0.55, 0.62, 0.45, '#D9DEE5', 0.25, 0.43, -1.3, g);
        for (const x of [0.12, 0.38]) {
          const f = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.02, 16), mat('#23324A'));
          f.position.set(x, 0.75, -1.3);
          g.add(f);
        }
      },
      dormitorio: (g) => {
        boite(0.75, 1.3, 0.42, '#8A5A33', 0.75, 0.77, -1.35, g);
        boite(0.02, 1.1, 0.01, '#5C3A1F', 0.75, 0.77, -1.135, g);
        const tapis = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.02, 24), mat('#F2B33D'));
        tapis.position.set(-0.3, 0.13, -0.85);
        g.add(tapis);
      },
      salon: (g) => {
        boite(1.1, 0.3, 0.5, '#2E8B57', 0.55, 0.27, -1.25, g);
        boite(1.1, 0.45, 0.14, '#1F5B45', 0.55, 0.55, -1.45, g);
        for (const x of [0.04, 1.06]) boite(0.14, 0.42, 0.5, '#1F5B45', x, 0.33, -1.25, g);
      },
      comedor: (g) => {
        for (const x of [0.35, 0.95]) {
          boite(0.42, 0.06, 0.42, '#B07A4A', x, 0.55, -1.2, g);
          boite(0.42, 0.5, 0.05, '#B07A4A', x, 0.83, -1.4, g);
          boite(0.08, 0.43, 0.08, '#8A5A33', x, 0.335, -1.2, g);
        }
      },
    };

    // quatre places (bas gauche, bas droite, haut gauche, haut droite), les pièces mélangées une fois par partie
    const POSITIONS = [{ x: -1.35, y0: 0 }, { x: 1.35, y0: 0 }, { x: -1.35, y0: 2.15 }, { x: 1.35, y0: 2.15 }];
    const SLOTS=[[-.62,-.48],[.05,-.43],[.62,-.48],[-.62,-1.03],[.05,-1.02],[.62,-1.02]];
    // CP et CE1 : la réponse en français ; CM1 : plus de français ; CM2 et 6e : on écoute le nom de l'objet sans le lire
    const niv = niveau(api);
    const places = api.melanger(PIECES).map((piece, i) => {
      const { x, y0 } = POSITIONS[i];
      const g = new THREE.Group();
      g.position.set(x, y0, 0);
      boite(2.4, 0.12, 1.6, '#C99A6B', 0, 0.06, -0.8, g);        // parquet
      boite(2.4, 1.88, 0.06, piece.clair, 0, 1.06, -1.57, g);     // mur du fond coloré
      for (const sx of [-1.16, 1.16]) boite(0.08, 1.88, 1.6, piece.clair, sx, 1.06, -0.8, g);
      DECORS[piece.id](g);
      // Fenêtre et rideaux, une maison habitable en miniature.
      boite(.63,.57,.035,'#FFF8EC',-.58,1.2,-1.52,g);
      boite(.51,.45,.04,'#8FC4D6',-.58,1.2,-1.49,g);
      boite(.035,.46,.045,'#FFF8EC',-.58,1.2,-1.46,g);boite(.51,.035,.045,'#FFF8EC',-.58,1.2,-1.46,g);
      for(const dx of [-.32,.32])boite(.12,.58,.055,piece.couleur,-.58+dx,1.2,-1.44,g);
      const tapis=new THREE.Mesh(new THREE.PlaneGeometry(1.02,.68),matiere(THREE,piece.couleur,'tissu',[2,2],.94));tapis.rotation.x=-Math.PI/2;tapis.position.set(-.42,.125,-.65);g.add(tapis);
      const pan = panneau(niv === 1 || niv === 2 ? `${piece.es} = ${piece.fr}` : piece.es, piece.couleur, '#FFF8EC');
      pan.position.set(0, 1.72, 0.04);
      g.add(pan);
      scene.add(g);
      const cadre=new THREE.Mesh(new THREE.BoxGeometry(2.36,.06,.03),new THREE.MeshStandardMaterial({color:'#F4CC72',emissive:'#BD8E34',emissiveIntensity:.3}));cadre.position.set(0,.13,.08);cadre.visible=false;g.add(cadre);
      const pl = { piece, x, y0, groupe: g, pan, n: 0, cadre };
      api.touchable(g, () => choisir(places.indexOf(pl)));
      return pl;
    });
    const placeDe = (id) => places.find((p) => p.piece.id === id);

    // ---------- Renardeau et son carton de déménagement
    renard.groupe.position.set(-1.1, 0, 4.5);
    renard.groupe.rotation.y = 0.35;
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Talk_with_Right_Hand_Open' });
    const DEPOT = { x: 1.05, z: 4.45 };
    const carton = new THREE.Group();
    boite(0.7, 0.45, 0.55, '#C99A6B', 0, 0.225, 0, carton);
    boite(0.72, 0.06, 0.12, '#E9D8B4', 0, 0.45, 0, carton);
    const r1 = boite(0.7, 0.03, 0.3, '#B07A4A', 0, 0.5, -0.38, carton); r1.rotation.x = -0.9;
    const r2 = boite(0.7, 0.03, 0.3, '#B07A4A', 0, 0.5, 0.38, carton); r2.rotation.x = 0.9;
    carton.position.set(1.85, 0, 3.75);
    scene.add(carton);
    api.boutons([]);

    const tirage = api.melanger([...OBLIGES, ...api.melanger(AUTRES).slice(0, MANCHES - OBLIGES.length)]);
    let manche = -1, juste = 0, ouvert = false, bon = -1, faux = -1, courant = [], ami = null;
    api.touchable(renard.groupe, () => {
      if (!ouvert) return;
      direEs(api, tirage[manche].es);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
    });

    const exposer = () => {
      window['__casa-pieces'] = {
        ouvert, manche, bon, faux, alternatives:tirage[manche]?places.map((p,i)=>tirage[manche].aussi.includes(p.piece.id)?i:-1).filter(i=>i>=0):[],
        pieces: places.map((p) => p.piece.id),
        points: places.map((p) => {
          const v = new THREE.Vector3(p.x, p.y0 + 0.75, 0).project(camera);
          return [Math.round((v.x + 1) / 2 * innerWidth), Math.round((1 - v.y) / 2 * innerHeight)];
        }),
      };
    };

    /** Fait apparaître l'objet animé à côté de Renardeau ; renvoie ce qu'il a ajouté à la scène (pour le déplacer). */
    const sortir = async (o) => {
      const avant = new Set(scene.children);
      ami = null;
      try { ami = await api.objet(o.nom, { taille: o.taille, position: [DEPOT.x, 0, DEPOT.z], tourne: 0, toucher: false }); } catch (e) { ami = null; }
      let morceaux = scene.children.filter((c) => !avant.has(c));
      if (!morceaux.length && ami) {
        const g = ami.groupe || ami.racine || ami.objet;
        if (g && g.isObject3D) morceaux = [g];
      }
      for (const m of morceaux) {
        const s = m.scale.clone();
        m.scale.multiplyScalar(0.01);
        api.tween(m.scale, { x: s.x, y: s.y, z: s.z }, 0.45, 'rebond');
      }
      ami?.jouer?.('Coucou');
      return morceaux;
    };

    /** L'objet saute du carton et va se ranger dans la pièce. */
    const ranger = (morceaux, pl) => {
      const slot = SLOTS[pl.n++ % SLOTS.length];
      const dx = pl.x + slot[0] - DEPOT.x, dy = pl.y0 + 0.12, dz = slot[1] - DEPOT.z;
      for (const m of morceaux) {
        const fin = { x: m.position.x + dx, y: m.position.y + dy, z: m.position.z + dz };
        const s=m.scale.clone().multiplyScalar(.72);api.tween(m.scale,{x:s.x,y:s.y,z:s.z},.64,'sortie');
        api.tween(m.position, { y: m.position.y + 1.4 }, 0.3, 'sortie')
          .then(() => api.tween(m.position, fin, 0.8, 'entreeSortie'));
      }
    };

    const finir = () => {
      api.boutons([]);
      hud.question(null);
      hud.consigne('');
      api.jouer(juste >= 5 ? 'Victory_Cheer' : 'Motivational_Cheer');
      api.terminer(juste >= 7 ? 3 : juste >= 5 ? 2 : 1,
        `${juste} objets bien rangés sur ${MANCHES}. La cocina, el dormitorio, el salón, el comedor : tu connais la casa !`);
    };

    const nouvelle = async () => {
      manche++;
      if (manche >= MANCHES) return finir();
      const o = tirage[manche];
      bon = places.findIndex((p) => p.piece.id === o.piece);
      faux = places.findIndex((p) => p.piece.id !== o.piece && !o.aussi.includes(p.piece.id));
      hud.consigne(`Objet ${manche + 1} / ${MANCHES} — touche la bonne pièce`);
      hud.question(niv >= 5 ? 'Écoute, puis range l\'objet : ¿dónde va?' : niv === 4 ? `¿Dónde va ${o.es}?` : `¿Dónde va ${o.es}? (${o.fr})`);
      direEs(api, o.es);
      api.boutons(boutonEcoute(() => ouvert && direEs(api, o.es)));
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      courant = await sortir(o);
      api.apres(0.4, () => { ouvert = true; exposer(); });
    };

    const choisir = (i) => {
      if (!ouvert || i < 0) return;
      ouvert = false;
      exposer();
      const o = tirage[manche];
      const pl = places[i];
      const bonne = placeDe(o.piece);
      const exact = pl === bonne;
      const accepte = o.aussi.includes(pl.piece.id);
      direEs(api, (accepte ? pl : bonne).piece.es, APRES);
      hud.temps((manche + 1) / MANCHES);
      api.tween(pl.pan.scale, { x: 1.15, y: 1.15 }, 0.15, 'sortie').then(() => api.tween(pl.pan.scale, { x: 1, y: 1 }, 0.4, 'rebond'));
      if (exact || accepte) {
        pl.cadre.visible=true;api.apres(2,()=>{pl.cadre.visible=false;});
        hud.score(++juste);
        api.etinceler(new THREE.Vector3(pl.x, pl.y0 + 0.9, 0.3));
        hud.bandeau('¡Muy bien!', '#2E8B57', 1100);
        ami?.reagir(true);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        ranger(courant, pl);
        if (exact) {
          hud.question(`${cap(pl.piece.es)} = ${pl.piece.fr}`);
          api.dire(`Bravo ! ${cap(pl.piece.es)}, c'est ${pl.piece.fr}. ${o.pourquoi}`);
        } else {
          hud.question(`${cap(pl.piece.es)} = ${pl.piece.fr}. Souvent : ${bonne.piece.es}`);
          api.dire(`Oui, ça marche aussi ! ${cap(pl.piece.es)}, c'est ${pl.piece.fr}. Souvent, on range ${o.fr} dans ${bonne.piece.es} : ${bonne.piece.fr}.`);
        }
        api.apres(exact ? 5.5 : 6.5, nouvelle);
      } else {
        api.tween(pl.pan.rotation, { z: 0.12 }, 0.1, 'sortie').then(() => api.tween(pl.pan.rotation, { z: 0 }, 0.5, 'elastique'));
        hud.bandeau(`C'était ${bonne.piece.es}`, '#C0392B', 2200);
        hud.question(`${cap(pl.piece.es)} = ${pl.piece.fr}. ${cap(o.es)} → ${bonne.piece.es} (${bonne.piece.fr})`);
        api.dire(`Pas tout à fait. ${cap(pl.piece.es)}, c'est ${pl.piece.fr}. ${cap(o.fr)} va dans ${bonne.piece.es} : ${bonne.piece.fr}. ${o.pourquoi}`);
        ami?.reagir(false);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        bonne.cadre.visible=true;api.apres(3.2,()=>{bonne.cadre.visible=false;});
        api.apres(1.2, () => { api.etinceler(new THREE.Vector3(bonne.x, bonne.y0 + 0.9, 0.3)); ranger(courant, bonne); });
        api.apres(7.5, nouvelle);
      }
    };

    hud.consigne('Lis les panneaux. Touche Riko pour réécouter.');
    hud.question(LISTE);
    hud.temps(0);
    hud.score(0);
    api.dire(`Mi casa ! Riko emménage. ${IDEE} La cuisine, c'est la cocina. La chambre, el dormitorio. Le salon, el salón. La salle à manger, el comedor.`);
    exposer();
    api.apres(9, nouvelle);

    let t = 0;
    return (dt) => {
      t += dt;
      // le carton se balance doucement, comme s'il attendait d'être vidé
      carton.rotation.z = Math.sin(t * 2) * 0.03;
    };
  },
};
