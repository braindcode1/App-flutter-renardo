// Jeu — Les paysages : un paysage, c'est ce qu'on voit d'un endroit.
// Renardeau lit un indice ; trois cartes postales sont proposées, l'enfant touche la bonne, puis son nom s'affiche.
// Les illustrations sont des fichiers de l'application (/images/paysage-*.webp) ; une couleur de secours les remplace
// si le chargement échoue. Les cadres des cartes postales sont dessinés en code.
const PAYSAGES = {
  montagne: {
    le: 'la montagne', secours: '#8FA3B8',
    vie: 'À la montagne, les villages sont souvent en bas, dans les vallées.',
    indices: [
      ['Ici, ça monte très haut : il y a des sommets et de la neige.', 'Des sommets très hauts et de la neige : c\'est la montagne.'],
      ['Ici, les pentes sont raides. En hiver, on y fait du ski.', 'Des pentes raides où l\'on skie : c\'est la montagne.'],
      ['Ici, on est tout en haut : l\'air est frais et on voit les vallées en bas.', 'Tout en haut, au-dessus des vallées : c\'est la montagne.'],
    ],
  },
  littoral: {
    le: 'le littoral', secours: '#3FA7D6',
    vie: 'Au bord de la mer, on vit près des ports et des plages.',
    indices: [
      ['Ici, la mer touche la terre : il y a une plage et un port.', 'Là où la mer touche la terre, c\'est le littoral.'],
      ['Ici, on voit des bateaux, un phare et des vagues.', 'Des bateaux, un phare, des vagues : c\'est le littoral, le bord de la mer.'],
      ['Ici, on pêche en mer et on se baigne en été.', 'On pêche en mer et on se baigne : c\'est le littoral, le bord de la mer.'],
    ],
  },
  campagne: {
    le: 'la campagne', secours: '#9CCB5A',
    vie: 'À la campagne, on vit dans des villages et des fermes.',
    indices: [
      ['Ici, il y a des champs, des fermes et un petit village.', 'Des champs, des fermes, un petit village : c\'est la campagne.'],
      ['Ici, les agriculteurs cultivent le blé et élèvent des vaches.', 'Là où l\'on cultive le blé et où l\'on élève des vaches, c\'est la campagne.'],
      ['Ici, il y a des prés pour les animaux, des champs dorés et peu de maisons.', 'Des prés, des champs, peu de maisons : c\'est la campagne.'],
    ],
  },
  ville: {
    le: 'la ville', secours: '#9AA0AD',
    vie: 'En ville, beaucoup de gens vivent dans des immeubles.',
    indices: [
      ['Ici, il y a des immeubles, des rues et un tramway.', 'Des immeubles, des rues, un tramway : c\'est la ville.'],
      ['Ici, beaucoup de gens habitent tout près les uns des autres.', 'Beaucoup de gens, tout près les uns des autres : c\'est la ville.'],
      ['Ici, on se déplace en tramway, en bus ou à pied, sur les trottoirs.', 'Le tramway, le bus, les trottoirs : c\'est la ville.'],
    ],
  },
  foret: {
    le: 'la forêt', secours: '#2E8B57',
    vie: 'Dans la forêt, il y a très peu de maisons.',
    indices: [
      ['Ici, il y a des arbres partout, serrés les uns contre les autres.', 'Des arbres partout, serrés les uns contre les autres : c\'est la forêt.'],
      ['Ici, on marche à l\'ombre, sous les feuilles, et on ramasse des champignons.', 'À l\'ombre, sous les feuilles des arbres : c\'est la forêt.'],
      ['Ici, on coupe du bois et on entend les oiseaux dans les branches.', 'Du bois à couper et des branches partout : c\'est la forêt.'],
    ],
  },
  desert: {
    le: 'le désert', secours: '#E8C16A',
    vie: 'Dans le désert, les gens vivent près des points d\'eau.',
    indices: [
      ['Ici, il ne pleut presque jamais : il y a du sable et des dunes.', 'Presque jamais de pluie, du sable et des dunes : c\'est le désert.'],
      ['Ici, il fait très chaud et très sec. L\'eau est rare : on la trouve dans une oasis.', 'Très chaud, très sec, de l\'eau seulement dans l\'oasis : c\'est le désert.'],
      ['Ici, presque personne n\'habite : il y a du sable à perte de vue.', 'Du sable à perte de vue et presque personne : c\'est le désert.'],
    ],
  },
};
const IDS = Object.keys(PAYSAGES);
const MANCHES = 10;
const nb = (t) => t.replace(/ ([:!?])/g, '\u00a0$1'); // pas de « : » ou « ? » seul en début de ligne

export default {
  id: 'paysages',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 4.1, 12.5], [0, 3.75, 0]], couche: [[0, 4.2, 14], [0, 3.9, 0]] });
    // Office de tourisme : panneau de bois et six tampons du carnet de
    // voyage. Les images des réponses restent les illustrations officielles.
    const bois=new THREE.MeshLambertMaterial({color:'#b89869'});
    const panneau=new THREE.Mesh(new THREE.BoxGeometry(7.7,7.8,.22),new THREE.MeshLambertMaterial({color:'#e4d1ad'}));panneau.position.set(0,4.0,-.55);scene.add(panneau);
    for(const y of [.35,3.8,7.85]){const traverse=new THREE.Mesh(new THREE.BoxGeometry(8,.20,.25),bois);traverse.position.set(0,y,-.4);scene.add(traverse);}
    const tampons=IDS.map((_,i)=>{const m=new THREE.Mesh(new THREE.CircleGeometry(.17,24),new THREE.MeshBasicMaterial({color:'#b4b2a1'}));m.position.set(-1.32+i*.53,.22,1.15);scene.add(m);return m;});
    const visites=new Set();
    renard.groupe.position.set(1.75, 0, 1.6);
    renard.groupe.scale.setScalar(1.3);
    api.jouer('Wave_One_Hand');
    // la vache de la campagne accompagne Renardeau et réagit aux réponses
    const ami = await api.animal('vache', { taille: 1.0, position: [0.35, 0, 2.3], tourne: 0.25 });

    // dimensions d'une carte postale : image carrée (comme les illustrations), large bord bas pour écrire le nom
    const LI = 2.7, HI = 2.7, BORD = 0.13, BAS = 0.5, EP = 0.16;
    const LC = LI + 2 * BORD, HC = HI + BORD + BAS;

    // les six illustrations, chargées depuis les fichiers de l'application ; couleur unie de secours en cas d'échec
    const images = {};
    await Promise.all(IDS.map((id) => new Promise((ok) => {
      const m = new THREE.MeshBasicMaterial({ color: PAYSAGES[id].secours });
      images[id] = m;
      new THREE.TextureLoader().load(`/images/paysage-${id}.webp`, (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 4;
        // l'image remplit la carte sans être déformée (on rogne ce qui dépasse)
        const r = (t.image.width / t.image.height) / (LI / HI);
        if (r > 1) { t.repeat.set(1 / r, 1); t.offset.set((1 - 1 / r) / 2, 0); } else { t.repeat.set(1, r); t.offset.set(0, (1 - r) / 2); }
        m.map = t;
        m.color.set('#ffffff');
        m.needsUpdate = true;
        ok();
      }, undefined, () => ok());
    })));

    // les noms, écrits en code (police de l'application)
    try { await document.fonts.load('800 80px Baloo2'); } catch (e) { /* police par défaut */ }
    const noms = {};
    for (const id of IDS) {
      const c = document.createElement('canvas');
      c.width = 780; c.height = 120;
      const g = c.getContext('2d');
      g.fillStyle = '#23324A';
      g.font = '800 96px Baloo2, system-ui, sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(PAYSAGES[id].le, 390, 64);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      noms[id] = new THREE.MeshBasicMaterial({ map: t, transparent: true });
    }

    // deux poteaux en bois portent les trois cartes postales : deux en haut, une en bas à gauche (Renardeau est à droite)
    const PLACES = [[-1.68, 5.75], [1.68, 5.75], [-1.68, 2.05]];
    for (const x of [-1.68, 1.68]) {
      const poteau = new THREE.Mesh(new THREE.BoxGeometry(0.24, 7.3, 0.16), new THREE.MeshLambertMaterial({ color: '#8a5a33' }));
      poteau.position.set(x, 3.65, -0.2);
      poteau.castShadow = true;
      scene.add(poteau);
    }
    const COULEURS = ['#2864B7', '#E8731A', '#7754BC'];
    const depart = api.melanger(IDS);
    const cartes = PLACES.map(([x, y], i) => {
      const g = new THREE.Group();
      const cadre = new THREE.Mesh(new THREE.BoxGeometry(LC + 0.16, HC + 0.16, EP * 0.6), new THREE.MeshLambertMaterial({ color: COULEURS[i] }));
      cadre.position.z = -EP * 0.3;
      cadre.castShadow = true;
      const carton = new THREE.Mesh(new THREE.BoxGeometry(LC, HC, EP), new THREE.MeshLambertMaterial({ color: '#FFF8EC' }));
      const image = new THREE.Mesh(new THREE.PlaneGeometry(LI, HI), images[depart[i]]);
      image.position.set(0, (BAS - BORD) / 2, EP / 2 + 0.01);
      const nom = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 0.385), noms.montagne);
      nom.position.set(0, -HC / 2 + BAS / 2, EP / 2 + 0.012);
      nom.visible = false;
      g.add(cadre, carton, image, nom);
      g.position.set(x, y, 0);
      g.rotation.z = [0.025, -0.03, 0.02][i]; // posées un peu de travers, comme de vraies cartes postales
      scene.add(g);
      api.touchable(g, () => choisir(i));
      return { g, cadre, image, nom, x, y, id: depart[i] };
    });

    const IDEE = nb('Un paysage, c\'est ce qu\'on voit d\'un endroit. Écoute l\'indice, puis touche la bonne carte postale !');
    const dire = (t) => api.dire(t.replace(/\u00a0/g, ' '));
    hud.consigne('Les paysages');
    hud.question(IDEE);
    hud.temps(0);
    dire(IDEE);

    // dix questions : les six paysages une fois chacun, puis quatre encore ; jamais deux fois de suite le même,
    // et jamais deux fois le même indice
    let cibles = api.melanger(IDS);
    const suite = api.melanger(IDS).slice(0, MANCHES - IDS.length);
    if (suite[0] === cibles[cibles.length - 1]) suite.reverse();
    cibles = [...cibles, ...suite];
    const tirages = Object.fromEntries(IDS.map((id) => [id, api.melanger([0, 1, 2])]));
    let manche = -1, juste = 0, ouvert = false, bon = -1, indice = null, autre=null, indicesUtilises=0;

    const ecran = (v) => { const p = v.clone().project(camera); return [Math.round(((p.x + 1) / 2) * innerWidth), Math.round(((1 - p.y) / 2) * innerHeight)]; };
    // pour le scénario de test : où toucher, quelle est la bonne carte
    const exposer = () => { window.__paysages = { ouvert, manche, bon, indicesUtilises, visites:visites.size, decor:'carnet-voyage', trio: cartes.map((c) => c.id), points: cartes.map((c) => ecran(new THREE.Vector3(c.x, c.y, 0))) }; };
    const redire = () => { if (ouvert) { dire(indice[0]); api.jouer('Talk_with_Hands_Open'); } };

    const indiceBis=()=>{if(!ouvert||!autre)return;const phrase=autre[0];autre=null;indicesUtilises++;hud.question(nb(phrase));dire(phrase);exposer();};
    const finir = () => {
      hud.question(null);
      hud.consigne('');
      api.boutons([]);
      api.jouer(juste >= 5 ? 'Victory_Cheer' : 'Motivational_Cheer');
      const s = juste > 1 ? 's' : '';
      api.terminer(juste >= 8 ? 3 : juste >= 5 ? 2 : 1, `${juste} paysage${s} reconnu${s} du premier coup sur ${MANCHES}. On ne vit pas de la même façon à la montagne, au bord de la mer, à la campagne ou en ville !`);
    };

    const nouvelle = async () => {
      manche++;
      if (manche >= MANCHES) return finir();
      const cible = cibles[manche];
      const trio = api.melanger([cible, ...api.melanger(IDS.filter((id) => id !== cible)).slice(0, 2)]);
      bon = trio.indexOf(cible);
      indice = PAYSAGES[cible].indices[tirages[cible].pop()];
      autre = PAYSAGES[cible].indices.find(x=>x!==indice);
      // les cartes se retournent : la nouvelle image arrive quand la carte est de profil
      await Promise.all(cartes.map(async (c, i) => {
        await api.attendre(i * 0.08);
        await api.tween(c.g.rotation, { y: Math.PI / 2 }, 0.22, 'entreeSortie');
        c.id = trio[i];
        c.image.material = images[c.id];
        c.nom.material = noms[c.id];
        c.nom.visible = false;
        c.cadre.material.color.set(COULEURS[i]);
        c.g.scale.setScalar(1);
        c.image.visible = true;
        c.g.rotation.y = -Math.PI / 2;
        await api.tween(c.g.rotation, { y: 0 }, 0.28, 'sortie');
      }));
      hud.consigne(`Paysage ${manche + 1} / ${MANCHES} — touche la bonne carte postale`);
      hud.question(nb(indice[0]));
      dire(indice[0]);
      api.jouer('Talk_with_Hands_Open');
      ouvert = true;
      exposer();
    };

    const choisir = (i) => {
      if (!ouvert) return;
      ouvert = false;
      exposer();
      const idBon=cartes[bon].id,p = PAYSAGES[idBon];
      visites.add(idBon);tampons[IDS.indexOf(idBon)].material.color.set('#2E8B57');
      hud.temps((manche + 1) / MANCHES);
      // les noms s'affichent sous les trois cartes ; la bonne grandit, son cadre devient vert, les autres rapetissent
      cartes.forEach((c, k) => {
        c.nom.visible = true;
        if (k === bon) { c.cadre.material.color.set('#2E8B57'); api.tween(c.g.scale, { x: 1.05, y: 1.05, z: 1.05 }, 0.35, 'rebond'); }
        else api.tween(c.g.scale, { x: 0.86, y: 0.86, z: 0.86 }, 0.3, 'entreeSortie');
      });
      ami?.reagir(i === bon);
      if (i === bon) {
        hud.score(++juste);
        api.etinceler(new THREE.Vector3(cartes[bon].x, cartes[bon].y, 0.6));
        hud.bandeau('Bravo !', '#2E8B57', 900);
        const texte = `Oui, c'est ${p.le} ! ${p.vie}`;
        hud.question(nb(texte));
        dire(p.vie);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        api.apres(3.4, nouvelle);
      } else {
        // l'erreur est expliquée : on montre la bonne carte et on redit l'indice avec le nom du paysage
        hud.question(nb(indice[1]));
        dire(indice[1]);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        api.apres(4.6, nouvelle);
      }
    };

    api.boutons([{ html: '🔊', classe: 'bleu', action: redire, touche: ' ' },{html:'Autre indice',classe:'texte violet',action:indiceBis,touche:'i'}]);
    exposer();
    // on laisse à Renardeau le temps de dire l'idée du jeu avant le premier indice
    api.apres(4.2, nouvelle);

    // les cartes se balancent un tout petit peu, comme accrochées au panneau
    let t = 0;
    return (dt) => {
      t += dt;
      cartes.forEach((c, i) => { c.g.position.y = c.y + Math.sin(t * 1.3 + i * 2) * 0.025; });
    };
  },
};
