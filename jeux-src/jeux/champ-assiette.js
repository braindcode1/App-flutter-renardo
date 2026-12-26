// jeux/champ-assiette.js
// Jeu — Du champ à l'assiette (géographie, leçon 312).
// Un grand tableau du voyage montre les étapes d'un aliment, de la première (déjà posée) à l'assiette.
// L'enfant touche les gros boutons dans l'ordre : chaque bonne étape vole jusqu'à sa case.
// Une erreur est toujours expliquée (« Avant l'assiette, il y a le moulin : au moulin, le blé est moulu en farine. »).
// Pas de chrono, pas de vies. Panneaux, flèches et tableau sont dessinés en code. Les compagnons sont des modèles
// officiels (objets animés, animaux, objets).
import { decorChamp } from '../decor-exploration-studio.js';
const MAGASIN = { nom: 'Magasin', fait: 'Le magasin vend les aliments.' };
const ASSIETTE = { nom: 'Assiette', fait: 'Et voilà, il arrive dans ton assiette !' };

const CHAINES = [
  {
    id: 'pain', titre: 'le pain', de: 'du pain', comp: { type: 'objet', nom: 'pain' },
    depart: { nom: 'Champ de blé', fait: 'Le blé pousse dans le champ.' },
    etapes: [
      { nom: 'Récolte', fait: 'La moissonneuse récolte les grains de blé.' },
      { nom: 'Moulin', fait: 'Au moulin, le blé est moulu en farine.' },
      { nom: 'Boulangerie', fait: 'Le boulanger fait le pain avec la farine.' },
      ASSIETTE,
    ],
    fin: 'Le blé devient farine, puis pain : c\'est la transformation.',
  },
  {
    id: 'lait', titre: 'le lait', de: 'du lait', comp: { type: 'animal', nom: 'vache' },
    depart: { nom: 'Ferme', fait: 'À la ferme, on trait les vaches : c\'est l\'élevage.' },
    etapes: [
      { nom: 'Laiterie', fait: 'À la laiterie, le lait est préparé et conditionné. Une partie peut devenir yaourt ou fromage.' },
      MAGASIN,
      ASSIETTE,
    ],
    fin: 'Le lait vient de l’élevage. Il peut être consommé ou transformé.',
  },
  {
    id: 'banane', titre: 'la banane', de: 'de la banane', comp: { type: 'objet', nom: 'banane' },
    depart: { nom: 'Pays chaud', fait: 'La banane pousse dans les pays chauds.' },
    etapes: [
      { nom: 'Bateau', fait: 'Un bateau la transporte de très loin.' },
      MAGASIN,
      ASSIETTE,
    ],
    fin: 'Dans ce voyage, la banane arrive de loin par bateau.',
  },
  {
    id: 'chocolat', titre: 'le chocolat', de: 'du chocolat', comp: { type: 'objet', nom: 'chocolat' },
    depart: { nom: 'Cacaoyer', fait: 'Le cacao pousse sur le cacaoyer, dans les pays chauds.' },
    etapes: [
      { nom: 'Bateau', fait: 'Un bateau transporte les fèves de cacao.' },
      { nom: 'Usine', fait: 'À l\'usine, le cacao devient du chocolat.' },
      MAGASIN,
      ASSIETTE,
    ],
    fin: 'Le cacao est importé, puis transformé en chocolat.',
  },
  {
    id: 'poisson', titre: 'le poisson', de: 'du poisson', comp: { type: 'statique', nom: 'poisson' },
    depart: { nom: 'Mer', fait: 'Le pêcheur attrape le poisson en mer : c\'est la pêche.' },
    etapes: [
      { nom: 'Port', fait: 'Le bateau de pêche rentre au port.' },
      { nom: 'Poissonnerie', fait: 'Le poissonnier vend le poisson.' },
      ASSIETTE,
    ],
    fin: 'Le poisson vient de la pêche, puis il est vendu.',
  },
  {
    id: 'fraise', titre: 'les fraises', de: 'des fraises', comp: { type: 'objet', nom: 'fraise' },
    depart: { nom: 'Champ', fait: 'Les fraises poussent près de chez nous, à la belle saison.' },
    etapes: [
      { nom: 'Cueillette', fait: 'L\'agriculteur cueille les fraises.' },
      { nom: 'Marché', fait: 'Au marché, il les vend lui-même.' },
      ASSIETTE,
    ],
    fin: 'Acheter directement à l’agriculteur est un circuit court, sans intermédiaire.',
  },
  {
    id: 'oeufs', titre: 'les œufs', de: 'des œufs', comp: { type: 'animal', nom: 'poule' },
    depart: { nom: 'Poulailler', fait: 'Les poules pondent les œufs : c\'est l\'élevage.' },
    etapes: [
      { nom: 'Camion', fait: 'Un camion transporte les œufs.' },
      MAGASIN,
      ASSIETTE,
    ],
    fin: 'Les œufs viennent de l\'élevage, puis un camion les apporte au magasin.',
  },
];
const IDEE = 'Nos aliments sont produits, parfois transformés, puis transportés et vendus. Certains arrivent directement du producteur.';
const FONDS = ['#E8731A', '#2864B7', '#7754BC', '#2E8B57'];
const L = 3.0, H = 0.72, HAUT = 6.4, BAS = 1.8;
const POS_AMI = [-1.95, 0, 0.6];

export default {
  id: 'champ-assiette',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    decorChamp(api);
    api.cadrer({ debout: [[0, 4.5, 12], [0, 4.2, 0]], couche: [[0, 4.2, 10.5], [0, 3.9, 0]] });
    await api.chargerObjets(['poisson'], 0.7).catch(() => {});

    // ---------- le grand tableau du voyage (dessiné en code)
    const tableau = new THREE.Mesh(new THREE.BoxGeometry(3.4, 5.5, 0.1), new THREE.MeshLambertMaterial({ color: '#1F5B45' }));
    tableau.position.set(0, (HAUT + BAS) / 2, -0.12);
    tableau.castShadow = tableau.receiveShadow = true;
    scene.add(tableau);
    for (const x of [-1.5, 1.5]) {
      const pied = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 1.5, 12), new THREE.MeshLambertMaterial({ color: '#8a5a33' }));
      pied.position.set(x, 0.75, -0.14);
      pied.castShadow = true;
      scene.add(pied);
    }

    /** Texture d'un panneau : numéro dans un rond, puis le nom de l'étape. */
    const texture = (num, texte, fond, couleur) => {
      const c = document.createElement('canvas');
      c.width = 512; c.height = 128;
      const g = c.getContext('2d');
      g.fillStyle = fond; g.fillRect(0, 0, 512, 128);
      g.fillStyle = '#FFF8EC'; g.beginPath(); g.arc(64, 64, 44, 0, Math.PI * 2); g.fill();
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = '#23324A'; g.font = '800 54px sans-serif'; g.fillText(String(num), 64, 68);
      let t = 60;
      g.font = `800 ${t}px sans-serif`;
      while (g.measureText(texte).width > 370 && t > 24) { t -= 4; g.font = `800 ${t}px sans-serif`; }
      g.fillStyle = couleur; g.fillText(texte, 312, 68);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      return tex;
    };
    const panneau = (num, texte, fond, couleur) => {
      const cote = new THREE.MeshLambertMaterial({ color: fond });
      const face = new THREE.MeshBasicMaterial({ map: texture(num, texte, fond, couleur) });
      const m = new THREE.Mesh(new THREE.BoxGeometry(L, H, 0.12), [cote, cote, cote, cote, face, cote]);
      m.castShadow = true;
      return m;
    };
    const jeter = (o) => o.traverse((m) => {
      if (!m.isMesh) return;
      m.geometry.dispose();
      for (const x of Array.isArray(m.material) ? m.material : [m.material]) { x.map?.dispose(); x.dispose(); }
    });

    const objetsChaine = [];
    let cases = [];
    const vider = () => { for (const o of objetsChaine) { scene.remove(o); jeter(o); } objetsChaine.length = 0; };

    /** Les cases du voyage : la première est posée, les autres attendent (« ? »). */
    const construire = (ch) => {
      vider();
      const n = ch.etapes.length + 1;
      const s = Math.min(1.15, (HAUT - BAS - H) / (n - 1));
      const span = (n - 1) * s + H;
      const y0 = HAUT - (HAUT - BAS - span) / 2 - H / 2;
      cases = [];
      for (let i = 0; i < n; i++) {
        const y = y0 - i * s;
        const mesh = i === 0 ? panneau(1, ch.depart.nom, '#F2B33D', '#23324A') : panneau(i + 1, '?', '#E9DFCC', '#8A94A3');
        mesh.position.set(0, y, 0);
        mesh.scale.set(0.01, 0.01, 0.01);
        api.tween(mesh.scale, { x: 1, y: 1, z: 1 }, 0.4, 'rebond');
        scene.add(mesh);
        objetsChaine.push(mesh);
        cases.push({ y, mesh });
        if (i < n - 1) {
          const h = Math.min(0.22, (s - H) * 0.85);
          const fleche = new THREE.Mesh(new THREE.ConeGeometry(0.16, h, 16), new THREE.MeshLambertMaterial({ color: '#F2B33D' }));
          fleche.rotation.set(Math.PI, 0, 0);
          fleche.position.set(0, y - s / 2, 0.0);
          scene.add(fleche);
          objetsChaine.push(fleche);
        }
      }
    };

    /** La bonne étape vole jusqu'à sa case. */
    const placer = (i, e) => {
      const p = panneau(i + 1, e.nom, FONDS[(i - 1) % FONDS.length], '#FFFFFF');
      p.position.set(0, -0.6, 3);
      p.rotation.set(-0.8, 0, 0);
      scene.add(p);
      objetsChaine.push(p);
      const vieux = cases[i].mesh;
      const y = cases[i].y;
      api.tween(p.rotation, { x: 0 }, 0.45, 'sortie');
      return api.tween(p.position, { y, z: 0.04 }, 0.45, 'sortie').then(() => {
        scene.remove(vieux);
        cases[i].mesh = p;
        api.etinceler(new THREE.Vector3(1.2, y, 0.4));
      });
    };

    // ---------- compagnons (modèles officiels), un par voyage
    let compagnon = null;
    const changerCompagnon = async (ch) => {
      if (compagnon) for (const o of compagnon.noeuds) o.visible = false;
      const avant = new Set(scene.children);
      let ami = null;
      try {
        if (ch.comp.type === 'statique') {
          const g = api.copie(ch.comp.nom);
          g.position.set(...POS_AMI);
          g.rotation.set(0, 0.4, 0);
          scene.add(g);
          ami = { reagir: () => api.tween(g.position, { y: 0.5 }, 0.2, 'sortie').then(() => api.tween(g.position, { y: 0 }, 0.4, 'rebond')) };
        } else {
          ami = await api[ch.comp.type](ch.comp.nom, { taille: 0.8, position: POS_AMI, tourne: 0.3, toucher: true });
        }
      } catch (e) { ami = null; }
      const noeuds = scene.children.filter((o) => !avant.has(o));
      compagnon = { ami, noeuds };
      api.etinceler(new THREE.Vector3(POS_AMI[0], 0.6, POS_AMI[2]), '#FFF8EC');
    };

    // ---------- Renardeau
    renard.groupe.position.set(1.95, 0, 0.6);
    renard.groupe.scale.setScalar(0.85);
    renard.groupe.rotation.set(0, -0.35, 0);
    api.jouer('Wave_One_Hand');
    api.boutons([]);

    // ---------- déroulé
    const ordre = [CHAINES[0], ...api.melanger(CHAINES.slice(1))];
    const N = ordre.length;
    let m = -1, etape = 0, erreurs = 0, parfaits = 0, ouvert = false, fini = false, coup = 0;
    let ch = null, restants = [], consigneQ = '';

    api.touchable(renard.groupe, () => { if (ouvert && consigneQ) { api.dire(consigneQ); api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' }); } });

    const exposer = () => {
      window.__champ = {
        ouvert, fini, manche: m, etape, coup, nb: restants.length,
        bon: ch && etape < ch.etapes.length ? restants.indexOf(ch.etapes[etape]) : -1,
      };
    };

    const boutonsManche = () => {
      const bs=api.boutons(restants.map((e,i)=>({html:e.nom,classe:'bleu texte',action:()=>choisir(e),touche:String(i+1)})));
      const bas=document.querySelector('#bas');const grille=restants.length===4;
      bas.style.display=grille?'grid':'';bas.style.gridTemplateColumns=grille?'repeat(2,minmax(0,1fr))':'';
      if(grille)bs.forEach(b=>{b.style.height='48px';b.style.fontSize='22px';b.style.borderRadius='14px';});
    };

    const finir = () => {
      fini = true;
      ouvert = false;
      document.querySelector('#bas').style.display='';
      api.boutons([]);
      hud.question(null);
      hud.consigne('');
      exposer();
      api.jouer(parfaits >= 3 ? 'Victory_Cheer' : 'Motivational_Cheer');
      const s = parfaits > 1 ? 's' : '';
      api.terminer(parfaits >= 5 ? 3 : parfaits >= 3 ? 2 : 1,
        `${parfaits} voyage${s} parfait${s} sur ${N}. Nos aliments sont produits, parfois transformés, puis vendus !`);
    };

    const nouvelle = async () => {
      m++;
      if (m >= N) return finir();
      ch = ordre[m];
      etape = 0;
      erreurs = 0;
      construire(ch);
      await changerCompagnon(ch);
      let r = api.melanger(ch.etapes);
      if (r.every((e, i) => e === ch.etapes[i])) r = [...r.slice(1), r[0]];
      restants = r;
      consigneQ = `Remets dans l'ordre le voyage ${ch.de}.`;
      hud.consigne(`Voyage ${m+1}/${N} · ${ch.titre} · étape 1/${ch.etapes.length}`);
      hud.question(consigneQ);
      api.dire(`${ch.depart.fait} ${consigneQ}`);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      boutonsManche();
      exposer();
      api.apres(0.6, () => { ouvert = true; exposer(); });
    };
    const suivante = () => { nouvelle().catch(() => finir()); };

    function choisir(e) {
      if (!ouvert || fini) return;
      ouvert = false;
      coup++;
      const attendu = ch.etapes[etape];
      if (e === attendu) {
        restants = restants.filter((x) => x !== e);
        placer(etape + 1, e);
        etape++;
        if(etape<ch.etapes.length)hud.consigne(`Voyage ${m+1}/${N} · étape ${etape+1}/${ch.etapes.length}`);
        if (etape === ch.etapes.length) {
          // voyage terminé
          if (erreurs === 0) hud.score(++parfaits);
          hud.temps((m + 1) / N);
          hud.bandeau(erreurs === 0 ? 'Voyage parfait !' : 'Bien joué !', '#2E8B57', 1300);
          hud.question(ch.fin);
          api.dire(`${e.fait} ${ch.fin}`);
          api.jouer('Victory_Cheer', { boucle: false, puis: 'Idle_11' });
          compagnon?.ami?.reagir(true);
          api.boutons([]);
          exposer();
          api.apres(5, suivante);
          return;
        }
        hud.question(e.fait);
        api.dire(e.fait);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        boutonsManche();
        exposer();
        api.apres(0.55, () => { if (!fini) { ouvert = true; exposer(); } });
        return;
      }
      // erreur : expliquée, sans moquerie, puis on réessaie
      erreurs++;
      const explication = `Pas encore ! Avant « ${e.nom} », il y a « ${attendu.nom} ». ${attendu.fait}`;
      hud.bandeau('Pas encore !', '#C0392B', 1400);
      hud.question(explication);
      api.dire(explication);
      api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
      compagnon?.ami?.reagir(false);
      const vide = cases[etape + 1]?.mesh;
      if (vide) api.tween(vide.rotation, { z: 0.12 }, 0.1, 'sortie').then(() => api.tween(vide.rotation, { z: 0 }, 0.5, 'elastique'));
      exposer();
      api.apres(3, () => { if (fini) return; hud.question(consigneQ); ouvert = true; exposer(); });
    }

    hud.consigne('Du champ à l\'assiette');
    hud.question(IDEE);
    hud.temps(0);
    hud.score(0);
    api.dire(`Du champ à l'assiette ! ${IDEE}`);
    construire(ordre[0]);
    exposer();
    api.apres(5, suivante);

    return () => {};
  },
};
