// jeux/chaine-alimentaire.js
// Jeu — Qui mange qui ? (biologie, après la leçon 212 « Les chaînes alimentaires »).
// Sur une grande estrade, trois places reliées par des flèches (« est mangé par »). Devant, trois êtres vivants
// mélangés, chacun sur un socle avec son nom. L'enfant les touche dans l'ordre : d'abord la plante, puis celui qui
// la mange, puis celui qui le mange. Une erreur est toujours expliquée, et l'enfant réessaie.
// Pas de chrono, pas de vies. Animaux : modèles officiels (api.animal). Pomme et poisson : objets officiels.
// L'herbe, les graines, les plantes d'eau, les socles, l'estrade et les flèches sont dessinés en code.
const ETRES = {
  herbe: { label: "l'herbe", le: "l'herbe", Le: "L'herbe", f: true, plante: true, fait: "L'herbe est une plante : elle pousse grâce à la lumière du soleil." },
  graines: { label: 'les graines', le: 'les graines', Le: 'Les graines', f: true, pl: true, plante: true, fait: 'Les graines viennent des plantes.' },
  pomme: { label: 'la pomme', le: 'la pomme', Le: 'La pomme', f: true, plante: true, debut: 'la pomme, le fruit du pommier', fait: 'La pomme est le fruit du pommier, une plante.' },
  plantesEau: { label: "plantes d'eau", le: "les plantes d'eau", Le: "Les plantes d'eau", f: true, pl: true, plante: true, fait: "Les plantes d'eau poussent grâce à la lumière du soleil." },
  mouton: { label: 'le mouton', le: 'le mouton', Le: 'Le mouton', animal: 'mouton', taille: 0.95 },
  vache: { label: 'la vache', le: 'la vache', Le: 'La vache', f: true, animal: 'vache', taille: 1 },
  souris: { label: 'la souris', le: 'la souris', Le: 'La souris', f: true, animal: 'souris', taille: 0.7 },
  poule: { label: 'la poule', le: 'la poule', Le: 'La poule', f: true, animal: 'poule', taille: 0.8 },
  cochon: { label: 'le cochon', le: 'le cochon', Le: 'Le cochon', animal: 'cochon', taille: 0.85 },
  canard: { label: 'le canard', le: 'le canard', Le: 'Le canard', animal: 'canard', taille: 0.8 },
  poisson: { label: 'le poisson', le: 'le poisson', Le: 'Le poisson' },
  loup: { label: 'le loup', le: 'le loup', Le: 'Le loup', animal: 'loup', taille: 1 },
  lion: { label: 'le lion', le: 'le lion', Le: 'Le lion', animal: 'lion', taille: 1 },
};
// ids : la chaîne dans l'ordre ; liens[k] : pourquoi ids[k] est mangé par ids[k + 1].
export const CHAINES = [
  { ids: ['herbe', 'mouton', 'loup'], liens: ["Le mouton broute l'herbe.", 'Le loup chasse le mouton.'] },
  { ids: ['herbe', 'vache', 'lion'], liens: ["La vache broute l'herbe.", 'Le lion peut chasser la vache.'] },
  { ids: ['graines', 'souris', 'loup'], liens: ['La souris grignote des graines.', 'Le loup attrape aussi de petits animaux, comme la souris.'] },
  { ids: ['graines', 'poule', 'loup'], liens: ['La poule picore des graines.', 'Le loup peut attraper la poule.'] },
  { ids: ['pomme', 'cochon', 'loup'], liens: ['Le cochon aime manger des pommes.', 'Le loup peut chasser le cochon.'] },
  { ids: ['graines', 'canard', 'loup'], liens: ['Le canard mange des graines.', 'Le loup peut attraper le canard.'] },
  { ids: ['plantesEau', 'poisson', 'canard'], liens: ["Le poisson mange des plantes d'eau.", 'Le canard attrape de petits poissons.'] },
];
const NB = CHAINES.length;
const IDEE = 'Dans une chaîne alimentaire, chacun est mangé par le suivant. Elle commence par une plante.';
const mange = (e) => (e.pl ? 'sont mangées' : e.f ? 'est mangée' : 'est mangé');

const HAUT = 2.54; // dessus de l'estrade
const Z_SLOT = -1;
const SLOTS = [-2.1, 0, 2.1];
const Z_ATT = 2.2;
const ATTENTE = [-1.8, 0, 1.8];

export function melangerChaine(ids,melanger){
  const r=melanger(ids.slice());return r.every((v,i)=>v===ids[i])?[ids[2],ids[0],ids[1]]:r;
}
export default {
  id: 'chaine-alimentaire',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 5, 12], [0, 1.6, 0]], couche: [[0, 4.2, 12.5], [0, 1.7, 0]] });
    api.boutons([]);

    // ---------- textes dessinés sur une toile (noms, panneau, point d'interrogation)
    const texture = (texte, { l = 512, h = 140, fond = '#FFF8EC', encre = '#23324A', bord = '#E8731A', police = 72 } = {}) => {
      const c = document.createElement('canvas');
      c.width = l; c.height = h;
      const g = c.getContext('2d');
      const r = h * 0.3;
      g.fillStyle = fond; g.strokeStyle = bord; g.lineWidth = 8;
      g.beginPath();
      g.moveTo(r + 4, 4); g.lineTo(l - r - 4, 4); g.quadraticCurveTo(l - 4, 4, l - 4, r + 4);
      g.lineTo(l - 4, h - r - 4); g.quadraticCurveTo(l - 4, h - 4, l - r - 4, h - 4);
      g.lineTo(r + 4, h - 4); g.quadraticCurveTo(4, h - 4, 4, h - r - 4);
      g.lineTo(4, r + 4); g.quadraticCurveTo(4, 4, r + 4, 4);
      g.closePath(); g.fill(); g.stroke();
      let p = police;
      g.font = `bold ${p}px sans-serif`;
      while (g.measureText(texte).width > l - 40 && p > 16) { p -= 2; g.font = `bold ${p}px sans-serif`; }
      g.fillStyle = encre; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(texte, l / 2, h / 2 + 2);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    };

    // ---------- l'estrade de la chaîne, avec ses flèches
    const estrade = new THREE.Mesh(new THREE.BoxGeometry(6.2, 2.5, 1.6), new THREE.MeshLambertMaterial({ color: '#1F5B45' }));
    estrade.position.set(0, 1.25, Z_SLOT);
    estrade.castShadow = estrade.receiveShadow = true;
    const dessus = new THREE.Mesh(new THREE.BoxGeometry(6.3, 0.08, 1.7), new THREE.MeshLambertMaterial({ color: '#2E8B57' }));
    dessus.position.set(0, 2.5, Z_SLOT);
    dessus.receiveShadow = true;
    scene.add(estrade, dessus);
    // Galerie de sciences naturelles : panneau bois et empreintes d'herbes, sous les flèches.
    const bois=new THREE.MeshLambertMaterial({color:'#936A47'}),plante=new THREE.MeshLambertMaterial({color:'#59905B'});
    for(let i=0;i<12;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(.45,1.05,.045),bois);m.position.set(-2.78+i*.505,.52,Z_SLOT+.825);scene.add(m);}
    const touffes=new THREE.InstancedMesh(new THREE.ConeGeometry(.05,.4,5),plante,48),d=new THREE.Object3D();
    for(let i=0;i<48;i++){const x=i<24?-3.25:3.25;d.position.set(x+.38*Math.sin(i*2.39),.17,1.2+.65*Math.cos(i*2.39));d.rotation.z=.23*Math.sin(i*1.7);d.updateMatrix();touffes.setMatrixAt(i,d.matrix);}scene.add(touffes);
    // Trois rôles, repérés uniquement sur les places à construire.
    for(let i=0;i<3;i++){const badge=new THREE.Mesh(new THREE.PlaneGeometry(1.7,.32),new THREE.MeshBasicMaterial({map:texture(['1. Producteur','2. Consommateur','3. Consommateur'][i],{police:49})}));badge.position.set(SLOTS[i],2.20,Z_SLOT+.86);scene.add(badge);}
    const panneau = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 5.6 * 150 / 1024),
      new THREE.MeshBasicMaterial({ map: texture('→  veut dire  « est mangé par »', { l: 1024, h: 150, police: 64 }) }));
    panneau.position.set(0, 1.55, Z_SLOT + 0.81);
    scene.add(panneau);
    for (const x of SLOTS) {
      const pastille = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.03, 32), new THREE.MeshLambertMaterial({ color: '#3aa565' }));
      pastille.position.set(x, HAUT + 0.005, Z_SLOT);
      scene.add(pastille);
    }
    const matFleche = new THREE.MeshLambertMaterial({ color: '#E8731A' });
    const fleches = [-1.05, 1.05].map((x) => {
      const g = new THREE.Group();
      const tige = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.4, 12), matFleche);
      tige.rotation.z = Math.PI / 2; tige.position.x = -0.1;
      const tete = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.28, 16), matFleche);
      tete.rotation.z = -Math.PI / 2; tete.position.x = 0.22;
      tige.castShadow = tete.castShadow = true;
      g.add(tige, tete);
      g.position.set(x, HAUT + 0.35, Z_SLOT);
      scene.add(g);
      return g;
    });
    // point d'interrogation doré au-dessus de la prochaine place à remplir
    const marque = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture('?', { l: 140, h: 140, fond: '#F2B33D', police: 100 }), depthWrite: false }));
    marque.scale.set(0.55, 0.55, 1);
    marque.visible = false;
    scene.add(marque);

    // ---------- plantes dessinées en code
    const herbe = () => {
      const g = new THREE.Group();
      const terre = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.38, 0.06, 20), new THREE.MeshLambertMaterial({ color: '#8a5a33' }));
      terre.position.y = 0.03;
      g.add(terre);
      const verts = ['#2E8B57', '#3aa565', '#5cbf6a'];
      for (let i = 0; i < 14; i++) {
        const h = 0.45 + ((i * 37) % 10) / 40;
        const brin = new THREE.Mesh(new THREE.ConeGeometry(0.05, h, 6), new THREE.MeshLambertMaterial({ color: verts[i % 3] }));
        const a = i * 2.4, r = 0.27 * Math.sqrt((i + 0.5) / 14);
        brin.position.set(Math.cos(a) * r, 0.05 + h / 2, Math.sin(a) * r);
        brin.rotation.set(Math.sin(a) * 0.25, 0, Math.cos(a) * 0.25);
        brin.castShadow = true;
        g.add(brin);
      }
      return g;
    };
    const graines = () => {
      const g = new THREE.Group();
      const assiette = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.34, 0.07, 24), new THREE.MeshLambertMaterial({ color: '#FFF8EC' }));
      assiette.position.y = 0.035;
      g.add(assiette);
      const geo = new THREE.SphereGeometry(0.055, 8, 6);
      const mats = [new THREE.MeshLambertMaterial({ color: '#D9A441' }), new THREE.MeshLambertMaterial({ color: '#C48A2C' })];
      for (let i = 0; i < 34; i++) {
        const r = 0.3 * Math.sqrt(i / 34), a = i * 2.4;
        const s = new THREE.Mesh(geo, mats[i % 2]);
        s.scale.set(1, 0.7, 0.7);
        s.rotation.y = a;
        s.position.set(Math.cos(a) * r, 0.1 + (0.3 - r) * 0.55, Math.sin(a) * r);
        s.castShadow = true;
        g.add(s);
      }
      return g;
    };
    const plantesEau = () => {
      const g = new THREE.Group();
      const eau = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 24), new THREE.MeshLambertMaterial({ color: '#2864B7' }));
      eau.position.y = 0.025;
      g.add(eau);
      const mats = [new THREE.MeshLambertMaterial({ color: '#2E8B57' }), new THREE.MeshLambertMaterial({ color: '#3aa565' })];
      for (let k = 0; k < 6; k++) {
        const a = k * 1.05, r = 0.2;
        let y = 0.05;
        for (let j = 0; j < 4; j++) {
          const m = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.04), mats[(k + j) % 2]);
          m.position.set(Math.cos(a) * r + (j % 2 ? 0.04 : -0.04), y + 0.11, Math.sin(a) * r);
          m.rotation.z = j % 2 ? -0.3 : 0.3;
          m.castShadow = true;
          g.add(m);
          y += 0.2;
        }
      }
      return g;
    };
    await api.chargerObjets(['pomme'], 0.5);
    await api.chargerObjets(['poisson'], 0.8);
    const poisson = () => {
      const g = new THREE.Group();
      const eau = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.05, 24), new THREE.MeshLambertMaterial({ color: '#2864B7' }));
      eau.position.y = 0.025;
      const o = api.copie('poisson');
      const t = new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3());
      if (t.z > t.x) o.rotation.y = Math.PI / 2; // on le voit de profil
      o.position.y = 0.06;
      g.add(eau, o);
      return g;
    };
    const FAB = { herbe, graines, plantesEau, poisson, pomme: () => api.copie('pomme') };

    // ---------- les pions : socle + nom + être vivant (un pion par être, réutilisé d'une chaîne à l'autre)
    const P0 = new THREE.Vector3(60, 0, 0); // lieu de naissance des animaux, hors de l'écran
    const adopter = async (porteur, nom, taille) => {
      const avant = new Set(scene.children);
      let ami = null;
      try { ami = await api.animal(nom, { taille, position: [P0.x, P0.y, P0.z], tourne: 0, toucher: false }); } catch (e) { ami = null; }
      for (const o of scene.children.filter((c) => !avant.has(c))) {
        const dec = o.position.clone().sub(P0);
        if (Math.abs(dec.y) > 0.5) dec.y = 0;
        porteur.add(o);
        o.position.copy(dec);
      }
      return ami;
    };
    const matSocle = new THREE.MeshLambertMaterial({ color: '#FFF8EC' });
    const matBord = new THREE.MeshLambertMaterial({ color: '#E8731A' });
    const matCache = new THREE.MeshBasicMaterial({ visible: false });
    const PIONS = {};
    for (const [id, e] of Object.entries(ETRES)) {
      const groupe = new THREE.Group();
      groupe.visible = false;
      const socle = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.6, 0.3, 28), matSocle);
      socle.position.y = 0.15;
      socle.castShadow = socle.receiveShadow = true;
      const bord = new THREE.Mesh(new THREE.CylinderGeometry(0.565, 0.565, 0.05, 28), matBord);
      bord.position.y = 0.3;
      const zone = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 1.4, 12), matCache);
      zone.position.y = 1.0;
      const porteur = new THREE.Group();
      porteur.position.y = 0.33;
      const nom = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture(e.label), depthWrite: false }));
      nom.scale.set(1.25, 1.25 * 140 / 512, 1);
      nom.position.set(0, 0.2, 0.68);
      groupe.add(socle, bord, zone, porteur, nom);
      scene.add(groupe);
      const pion = { id, e, groupe, ami: null, place: false };
      if (e.animal) pion.ami = await adopter(porteur, e.animal, e.taille);
      else porteur.add(FAB[id]());
      api.touchable(groupe, () => choisir(pion));
      PIONS[id] = pion;
    }

    // ---------- Renardeau, devant, qui guide
    renard.groupe.position.set(0, 0, 6.3);
    renard.groupe.scale.setScalar(0.85);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });

    const tirage = api.melanger(CHAINES);
    let manche = -1, etape = 0, ouvert = false, tour = 0, parfaites = 0, erreurs = 0, chaine = null, affiches = [], temps = 0;
    const attendu = () => (chaine ? PIONS[chaine.ids[etape]] : null);

    const exposer = () => {
      camera.updateMatrixWorld();
      const d = {
        ouvert, manche, etape, tour,
        bon: affiches.indexOf(attendu()),
        places: affiches.map((p) => p.place),
        points: affiches.map((p) => {
          const v = new THREE.Vector3(p.groupe.position.x, p.groupe.position.y + 0.75, p.groupe.position.z).project(camera);
          return [Math.round((v.x + 1) / 2 * innerWidth), Math.round((1 - v.y) / 2 * innerHeight)];
        }),
      };
      window.__chaine = d;
      window['__chaine-alimentaire'] = d;
    };

    const question = () => {
      if (etape > 0) return `Qui mange ${PIONS[chaine.ids[etape - 1]].e.le} ?`;
      return manche < 2 ? 'Par quoi commence la chaîne ? Touche la plante.' : 'Par quoi commence la chaîne ?';
    };

    const ouvrir = () => {
      ouvert = true;
      tour++;
      marque.position.set(SLOTS[etape], HAUT + 1.0, Z_SLOT);
      marque.visible = true;
      exposer();
    };

    const finir = () => {
      ouvert = false;
      marque.visible = false;
      exposer();
      hud.consigne('');
      hud.question('Une chaîne alimentaire commence par une plante.');
      hud.temps(1);
      api.jouer(parfaites >= 4 ? 'Victory_Cheer' : 'Motivational_Cheer');
      api.dire('Bravo ! Une chaîne alimentaire commence par une plante. Ensuite, chacun est mangé par le suivant.');
      const s = parfaites > 1 ? 's' : '';
      api.terminer(parfaites >= 6 ? 3 : parfaites >= 4 ? 2 : 1, `${parfaites} chaîne${s} parfaite${s} sur ${NB}. Chaque chaîne commence par une plante !`);
    };

    const nouvelle = () => {
      const anciens = affiches;
      affiches = [];
      for (const p of anciens) {
        api.tween(p.groupe.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.35, 'sortie').then(() => { if (!affiches.includes(p)) p.groupe.visible = false; });
      }
      manche++;
      if (manche >= NB) { api.apres(0.4, finir); return; }
      chaine = tirage[manche];
      etape = 0;
      erreurs = 0;
      api.apres(0.45, () => {
        affiches = melangerChaine(chaine.ids,api.melanger).map((id, i) => {
          const p = PIONS[id];
          p.place = false;
          const g = p.groupe;
          g.position.set(ATTENTE[i], 0, Z_ATT);
          g.rotation.set(0, 0, 0);
          g.scale.setScalar(0.01);
          g.visible = true;
          api.tween(g.scale, { x: 1, y: 1, z: 1 }, 0.5, 'rebond');
          return p;
        });
        hud.consigne(`Chaîne ${manche + 1} / ${NB} — touche dans l'ordre`);
        hud.question(question());
        api.dire(question());
        api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
        api.apres(0.6, ouvrir);
      });
    };

    const complete = () => {
      if (erreurs === 0) hud.score(++parfaites);
      const [a, b, c] = chaine.ids.map((id) => PIONS[id].e);
      const phrase = `${a.Le} ${mange(a)} par ${b.le}. ${b.Le} ${mange(b)} par ${c.le}.`;
      hud.question(phrase);
      hud.bandeau(erreurs === 0 ? 'Chaîne parfaite !' : 'Chaîne complète !', '#2E8B57', 1400);
      api.dire(`Bravo ! ${phrase}`);
      api.jouer('Hop_with_Arms_Raised', { boucle: false, puis: 'Idle_11' });
      for (const f of fleches) api.tween(f.scale, { x: 1.5, y: 1.5, z: 1.5 }, 0.2, 'sortie').then(() => api.tween(f.scale, { x: 1, y: 1, z: 1 }, 0.5, 'elastique'));
      hud.temps((manche + 1) / NB);
      api.apres(5, nouvelle);
    };

    const reussir = (p) => {
      ouvert = false;
      p.place = true;
      marque.visible = false;
      exposer();
      const k = etape;
      const x = SLOTS[k];
      const g = p.groupe;
      api.tween(g.position, { x, z: Z_SLOT }, 0.7, 'entreeSortie');
      api.tween(g.position, { y: HAUT + 1.1 }, 0.35, 'sortie').then(() => api.tween(g.position, { y: HAUT }, 0.35, 'sortie'));
      etape++;
      hud.temps((manche + etape / 3) / NB);
      api.apres(0.75, () => {
        api.etinceler(new THREE.Vector3(x, HAUT + 0.7, Z_SLOT + 0.5));
        p.ami?.reagir(true);
        if (etape >= 3) { complete(); return; }
        const fait = k === 0 ? p.e.fait : chaine.liens[k - 1];
        hud.bandeau('Oui !', '#2E8B57', 800);
        hud.question(`${fait} ${question()}`);
        api.dire(`Oui ! ${fait} ${question()}`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        api.apres(0.35, ouvrir);
      });
    };

    const rater = (p) => {
      ouvert = false;
      exposer();
      erreurs++;
      const g = p.groupe;
      api.tween(g.rotation, { z: 0.3 }, 0.1, 'sortie').then(() => api.tween(g.rotation, { z: 0 }, 0.6, 'elastique'));
      p.ami?.reagir(false);
      const e = attendu().e;
      const expl = etape === 0
        ? `${p.e.Le} est un animal. Une chaîne commence par une plante : ici, ${e.debut || e.le}.`
        : `On cherche qui mange ${PIONS[chaine.ids[etape - 1]].e.le}. ${chaine.liens[etape - 1]}`;
      hud.bandeau('Essaie encore !', '#C0392B', 1600);
      hud.question(expl);
      api.dire(`Pas tout à fait. ${expl}`);
      api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
      api.apres(2.2, ouvrir);
    };

    const choisir = (p) => {
      if (!ouvert || p.place || !affiches.includes(p)) return;
      if (p === attendu()) reussir(p); else rater(p);
    };

    hud.score(0);
    hud.temps(0);
    hud.consigne('Écoute Riko.');
    hud.question(IDEE);
    api.dire(`Qui mange qui ? ${IDEE} La flèche veut dire : est mangé par. Touche les êtres vivants dans le bon ordre.`);
    exposer();
    api.apres(7, nouvelle);
    api.boutons(ATTENTE.map((_,i)=>({html:'Pion '+(i+1),classe:'texte',touche:String(i+1),action:()=>{if(affiches[i])choisir(affiches[i]);}})));

    return (dt) => {
      temps += dt;
      if (marque.visible) marque.position.y = HAUT + 1.0 + Math.sin(temps * 3) * 0.08;
    };
  },
};
