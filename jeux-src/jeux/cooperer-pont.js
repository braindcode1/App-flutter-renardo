// jeux/cooperer-pont.js
// Jeu — Le pont de la coopération (EMC, après la leçon 247 « Coopérer pour réussir »).
// Cinq amis construisent un pont au-dessus de la rivière. À chaque manche, l'un d'eux a besoin d'aide.
// L'enfant choisit l'ami dont la force convient. Les deux amis posent alors une planche ensemble.
// Une erreur est toujours expliquée, et la planche est quand même posée avec le bon ami.
// Il n'y a ni chrono ni vies. Le pont, la rivière, les anneaux et les étiquettes sont dessinés en code.
// Les animaux sont les modèles officiels (api.animal).
const AMIS = {
  vache: { nom: 'la vache', Nom: 'La vache', bouton: 'Vache', emoji: '🐄', atout: 'est très forte', etiquette: 'Très forte', classe: 'bleu', couleur: '#2864B7', taille: 0.95, pos: [-1.9, 1.5], tourne: 0.35 },
  canard: { nom: 'le canard', Nom: 'Le canard', bouton: 'Canard', emoji: '🦆', atout: 'sait nager', etiquette: 'Nage', classe: 'vert', couleur: '#2E8B57', taille: 0.6, pos: [-0.95, 2.6], tourne: 0.2 },
  souris: { nom: 'la souris', Nom: 'La souris', bouton: 'Souris', emoji: '🐭', atout: 'est toute petite', etiquette: 'Toute petite', classe: 'violet', couleur: '#7754BC', taille: 0.45, pos: [0, 3.0], tourne: 0 },
  poule: { nom: 'la poule', Nom: 'La poule', bouton: 'Poule', emoji: '🐔', atout: 'peut voler un peu', etiquette: 'Vole un peu', classe: 'encre', couleur: '#23324A', taille: 0.6, pos: [0.95, 2.6], tourne: -0.2 },
  lion: { nom: 'le lion', Nom: 'Le lion', bouton: 'Lion', emoji: '🦁', atout: 'a une très grosse voix', etiquette: 'Grosse voix', classe: '', couleur: '#E8731A', taille: 0.85, pos: [1.9, 1.5], tourne: -0.35 },
};
const ORDRE = ['vache', 'canard', 'souris', 'poule', 'lion'];
// qui : l'ami qui demande de l'aide ; aide : l'ami dont la force convient ; besoin : pour expliquer une erreur.
const SITUATIONS = [
  { qui: 'souris', dit: 'Cette planche est trop lourde pour moi !', besoin: 'il faut porter du lourd', aide: 'vache' },
  { qui: 'poule', dit: 'Cette grosse planche ne bouge pas, elle est si lourde !', besoin: 'il faut porter du lourd', aide: 'vache' },
  { qui: 'vache', dit: 'Le bout de la planche doit être tenu dans l\'eau.', besoin: 'il faut aller dans l\'eau', aide: 'canard' },
  { qui: 'lion', dit: 'Mon marteau est tombé dans la rivière !', besoin: 'il faut aller dans l\'eau', aide: 'canard' },
  { qui: 'vache', dit: 'Un clou a roulé dans un tout petit trou.', besoin: 'il faut passer par un tout petit trou', aide: 'souris' },
  { qui: 'canard', dit: 'La corde doit passer dans une fente toute fine.', besoin: 'il faut se glisser dans une fente fine', aide: 'souris' },
  { qui: 'canard', dit: 'La corde doit être attachée en haut de l\'arbre.', besoin: 'il faut monter tout en haut', aide: 'poule' },
  { qui: 'souris', dit: 'La lanterne doit aller en haut du poteau.', besoin: 'il faut monter tout en haut', aide: 'poule' },
  { qui: 'poule', dit: 'Il faut appeler les amis de l\'autre rive, très loin.', besoin: 'il faut se faire entendre de loin', aide: 'lion' },
];
const DERNIERE = { qui: 'vache', dit: 'Il faut dire à toute la forêt que le pont est presque fini !', besoin: 'il faut se faire entendre de loin', aide: 'lion' };
const MANCHES = 8;
const IDEE = 'Coopérer, c\'est s\'entraider et réunir les forces de chacun pour réussir ensemble.';

export default {
  id: 'cooperer-pont',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 6, 9], [0, 0.5, -2]], couche: [[0, 6.2, 9.5], [0, 0.4, -1.2]] });

    // ---------- rivière, berges, pont (formes simples)
    const riviere = new THREE.Mesh(new THREE.PlaneGeometry(40, 4), new THREE.MeshLambertMaterial({ color: '#4C9BE0' }));
    riviere.rotation.x = -Math.PI / 2;
    riviere.position.set(0, 0.012, -1.6);
    riviere.receiveShadow = true;
    scene.add(riviere);
    for (const z of [0.5, -3.7]) {
      const sable = new THREE.Mesh(new THREE.PlaneGeometry(40, 0.28), new THREE.MeshLambertMaterial({ color: '#D8B98A' }));
      sable.rotation.x = -Math.PI / 2;
      sable.position.set(0, 0.014, z);
      scene.add(sable);
    }
    const vagues = [];
    const matVague = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.6 });
    for (let i = 0; i < 12; i++) {
      const v = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.05), matVague);
      v.rotation.x = -Math.PI / 2;
      v.position.set(-6 + ((i * 53) % 120) / 10, 0.02, 0.1 - ((i * 37) % 33) / 10);
      scene.add(v);
      vagues.push(v);
    }
    const bois = new THREE.MeshLambertMaterial({ color: '#8A5A33' });
    for (const x of [-0.95, 0.95]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, 4.8), bois);
      rail.position.set(x, 0.12, -1.6);
      rail.castShadow = rail.receiveShadow = true;
      scene.add(rail);
      for (const z of [0.8, -4.0]) {
        const poteau = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.7, 10), bois);
        poteau.position.set(x, 0.35, z);
        poteau.castShadow = true;
        scene.add(poteau);
      }
    }
    // Petits roseaux stylisés au bord de l'eau, hors du passage.
    const roseaux=new THREE.InstancedMesh(new THREE.ConeGeometry(.055,.38,5),new THREE.MeshLambertMaterial({color:'#6c9d4b'}),40);
    const rose=new THREE.Object3D();for(let i=0;i<40;i++){const cote=i%2?1:-1;rose.position.set(cote*(1.55+(i%5)*.11),.19,.55-Math.floor(i/2)*.22);rose.rotation.z=(i%3-1)*.20;rose.updateMatrix();roseaux.setMatrixAt(i,rose.matrix);}scene.add(roseaux);
    // drapeau d'arrivée sur l'autre rive
    const mat = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.4, 8), new THREE.MeshLambertMaterial({ color: '#23324A' }));
    mat.position.set(-1.4, 0.7, -4.3);
    const drapeau = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.32), new THREE.MeshLambertMaterial({ color: '#F2B33D', side: THREE.DoubleSide }));
    drapeau.position.set(-1.15, 1.22, -4.3);
    scene.add(mat, drapeau);

    // emplacements des 8 planches (fantômes clairs tant qu'elles ne sont pas posées)
    const SLOTS = Array.from({ length: MANCHES }, (_, i) => 0.15 - i * 0.5);
    const geoPlanche = new THREE.BoxGeometry(2.0, 0.1, 0.44);
    const fantomes = SLOTS.map((z) => {
      const f = new THREE.Mesh(geoPlanche, new THREE.MeshBasicMaterial({ color: '#FFF8EC', transparent: true, opacity: 0.3 }));
      f.position.set(0, 0.24, z);
      scene.add(f);
      return f;
    });

    // ---------- étiquettes (force de chaque ami), anneaux, flèche au-dessus de celui qui demande
    const etiquette = (texte, couleur) => {
      const c = document.createElement('canvas');
      c.width = 320; c.height = 96;
      const g = c.getContext('2d');
      const r = 28;
      g.fillStyle = '#FFF8EC'; g.strokeStyle = couleur; g.lineWidth = 8;
      g.beginPath();
      g.moveTo(r + 4, 4);
      g.arcTo(316, 4, 316, 92, r); g.arcTo(316, 92, 4, 92, r); g.arcTo(4, 92, 4, 4, r); g.arcTo(4, 4, 316, 4, r);
      g.closePath(); g.fill(); g.stroke();
      let t = 48;
      g.font = `bold ${t}px sans-serif`;
      while (g.measureText(texte).width > 280 && t > 20) { t -= 2; g.font = `bold ${t}px sans-serif`; }
      g.fillStyle = '#23324A'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(texte, 160, 50);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
      s.scale.set(1.0, 0.3, 1);
      return s;
    };
    const anneaux = {};
    for (const id of ORDRE) {
      const a = AMIS[id];
      const s = etiquette(a.etiquette, a.couleur);
      s.position.set(a.pos[0], a.taille + 0.34, a.pos[1]);
      scene.add(s);
      const an = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.56, 40), new THREE.MeshBasicMaterial({ color: '#E8731A', side: THREE.DoubleSide }));
      an.rotation.x = -Math.PI / 2;
      an.position.set(a.pos[0], 0.03, a.pos[1]);
      an.visible = false;
      scene.add(an);
      anneaux[id] = an;
    }
    const marque = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.3, 16), new THREE.MeshLambertMaterial({ color: '#E8731A' }));
    marque.rotation.x = Math.PI;
    marque.visible = false;
    scene.add(marque);
    let marqueY = 1;

    // ---------- les cinq amis (modèles officiels ; le jeu continue si l'un manque)
    const amis = {};
    await Promise.all(ORDRE.map(async (id) => {
      const a = AMIS[id];
      try {
        amis[id] = await api.animal(id, { taille: a.taille, position: [a.pos[0], 0, a.pos[1]], tourne: a.tourne, toucher: false });
      } catch (e) { amis[id] = null; }
    }));

    // Renardeau attend sur l'autre rive
    renard.groupe.position.set(1.6, 0, -4.7);
    renard.groupe.rotation.y = -0.25;
    renard.groupe.scale.setScalar(0.85);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Talk_with_Right_Hand_Open' });
    api.boutons([]);

    const tirage = [...api.melanger(SITUATIONS).slice(0, MANCHES - 1), DERNIERE];
    let manche = -1, juste = 0, poses = 0, ouvert = false, bon = -1, choixIds = [], temps = 0,reprise=false,reprises=0;

    const exposer = () => {
      window['__cooperer-pont'] = { ouvert, manche, bon, choix: [...choixIds], juste, poses,reprise,reprises,roseaux:roseaux.count };
    };

    /** Les deux amis soulèvent une planche ensemble, puis elle va se poser sur le pont. */
    const poserPlanche = (idA, idB) => {
      const n = poses++;
      const a = AMIS[idA].pos, b = AMIS[idB].pos;
      const p = new THREE.Mesh(geoPlanche, new THREE.MeshLambertMaterial({ color: n % 2 ? '#C98B4E' : '#B7793F' }));
      p.castShadow = p.receiveShadow = true;
      p.position.set((a[0] + b[0]) / 2, 0.9, (a[1] + b[1]) / 2);
      p.scale.setScalar(0.01);
      scene.add(p);
      api.tween(p.scale, { x: 1, y: 1, z: 1 }, 0.35, 'rebond');
      api.apres(0.5, () => {
        api.tween(p.position, { x: 0, y: 0.26, z: SLOTS[n] }, 0.9, 'entreeSortie').then(() => {
          fantomes[n].visible = false;
          api.etinceler(new THREE.Vector3(0, 0.4, SLOTS[n]));
        });
      });
      exposer();
    };

    const finir = () => {
      ouvert = false;
      api.boutons([]);
      marque.visible = false;
      for (const id of ORDRE) { anneaux[id].visible = false; amis[id]?.jouer('Danse'); }
      hud.consigne('Le pont est fini !');
      const s = juste > 1 ? 's' : '';
      const phrase = `Le pont est fini ! ${juste} bonne${s} réponse${s} sur ${MANCHES}. Coopérer, c'est réunir les forces de chacun.`;
      hud.question(phrase);
      api.dire(phrase);
      api.jouer(juste >= 5 ? 'Victory_Cheer' : 'Motivational_Cheer');
      exposer();
      api.terminer(juste >= 7 ? 3 : juste >= 5 ? 2 : 1, `${juste} bonne${s} réponse${s} sur ${MANCHES}. Ensemble, on réussit !`);
    };

    const nouvelle = () => {
      manche++;
      if (manche >= MANCHES) return finir();
      reprise=false;const s = tirage[manche];
      const qui = AMIS[s.qui];
      for (const id of ORDRE) anneaux[id].visible = false;
      anneaux[s.qui].material.color.set('#E8731A');
      anneaux[s.qui].visible = true;
      marqueY = qui.taille + 0.8;
      marque.position.set(qui.pos[0], marqueY, qui.pos[1]);
      marque.visible = true;
      // les quatre autres amis, toujours dans le même ordre
      choixIds = ORDRE.filter((id) => id !== s.qui);
      bon = choixIds.indexOf(s.aide);
      api.boutons(choixIds.map((id, i) => ({
        html: `<span style="font-size:clamp(12px,3.8vw,20px);line-height:1.04;display:block">${AMIS[id].emoji}<br>${AMIS[id].bouton}</span>`,
        classe: `${AMIS[id].classe} texte`,
        action: () => choisir(i),
        touche: String(i + 1),
      })));
      hud.consigne(`Planche ${manche + 1} / ${MANCHES} — qui peut aider ?`);
      hud.question(`${qui.Nom} : « ${s.dit} » Qui peut l'aider ?`);
      api.dire(`${qui.Nom} dit : ${s.dit} Qui peut l'aider ?`);
      api.jouer('Talk_with_Hands_Open');
      amis[s.qui]?.jouer('Coucou');
      api.apres(0.6, () => { ouvert = true; exposer(); });
    };

    const choisir = (i) => {
      if (!ouvert || i < 0 || i >= choixIds.length) return;
      ouvert = false;
      exposer();
      const s = tirage[manche];
      const qui = AMIS[s.qui], aide = AMIS[s.aide], choisi = AMIS[choixIds[i]];
      marque.visible = false;
      anneaux[s.aide].material.color.set('#2E8B57');
      anneaux[s.aide].visible = true;
      hud.temps((manche + 1) / MANCHES);
      if (i === bon) {
        if(!reprise)hud.score(++juste);else reprises++;
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        hud.question(`${aide.Nom} ${aide.atout}. Ensemble, ils posent la planche !`);
        api.dire(`Bravo ! ${aide.Nom} ${aide.atout}. Ensemble, ${qui.nom} et ${aide.nom} posent la planche.`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        amis[s.aide]?.reagir(true);
        amis[s.qui]?.jouer('Saut');
        poserPlanche(s.qui, s.aide);
        api.apres(5, nouvelle);
      } else {
        hud.bandeau(`C'était ${aide.nom}`, '#C0392B', 2200);
        const explication = `${choisi.Nom} ${choisi.atout}, mais ici ${s.besoin}. ${aide.Nom} ${aide.atout} !`;
        hud.question(explication);
        api.dire(`Pas tout à fait. ${explication} Ils posent la planche ensemble.`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Talk_with_Left_Hand_Raised' });
        amis[s.aide]?.jouer('Coucou');
        if(!reprise){reprise=true;api.apres(5.5,()=>{hud.question('Réessaie : qui peut aider '+qui.nom+' ?');api.dire('Réessaie, choisis l’ami qui peut aider.');ouvert=true;exposer();});}else{api.apres(1.6,()=>poserPlanche(s.qui,s.aide));api.apres(7,nouvelle);}
      }
    };

    hud.score(0);
    hud.temps(0);
    hud.consigne('Regarde la force de chaque ami.');
    hud.question(IDEE);
    api.dire(`Le pont de la coopération ! ${IDEE} Regarde la force de chaque ami.`);
    exposer();
    api.apres(7, nouvelle);

    return (dt) => {
      temps += dt;
      if (marque.visible) {
        marque.position.y = marqueY + Math.sin(temps * 4) * 0.08;
        marque.rotation.y += dt * 2;
      }
      const k = 1 + Math.sin(temps * 5) * 0.06;
      for (const id of ORDRE) if (anneaux[id].visible) anneaux[id].scale.set(k, k, 1);
      for (const v of vagues) {
        v.position.x += dt * 0.5;
        if (v.position.x > 6) v.position.x -= 12;
      }
      drapeau.rotation.y = Math.sin(temps * 2) * 0.25;
    };
  },
};
