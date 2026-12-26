// jeux/primaires-melange.js
// Jeu — Le mélange des couleurs (arts plastiques, après la leçon « Mélanger les couleurs »).
// Trois pots de couleurs primaires (rouge, jaune, bleu) sont posés devant l'enfant, et un grand bocal en verre est
// au fond. Le tableau de Renardeau montre la couleur à fabriquer (orange, vert ou violet). L'enfant touche deux pots :
// chacun lance une goutte de peinture dans le bocal, et les deux couleurs se mélangent sous ses yeux.
// 9 manches, sans chrono ni vies. Une erreur est toujours expliquée (« Rouge et bleu, ça fait du violet. Pour faire
// du vert, mélange le jaune et le bleu. »). Pots, bocal, chevalet et tableau sont dessinés en code avec des formes
// simples. Aucun personnage n'est dessiné en code.
const COULEURS = {
  rouge: { hex: '#C0392B' },
  jaune: { hex: '#F2B33D' },
  bleu: { hex: '#2864B7' },
};
const POTS = ['rouge', 'jaune', 'bleu'];
const MELANGES = {
  orange: { nom: 'orange', article: "de l'orange", hex: '#E8731A', pots: ['rouge', 'jaune'] },
  vert: { nom: 'vert', article: 'du vert', hex: '#2E8B57', pots: ['jaune', 'bleu'] },
  violet: { nom: 'violet', article: 'du violet', hex: '#7754BC', pots: ['rouge', 'bleu'] },
};
const MANCHES = 9;
const IDEE = 'Le rouge, le jaune et le bleu sont les couleurs primaires. En mélangeant deux d\'entre elles, on obtient une nouvelle couleur.';
const resultat = (a, b) => Object.values(MELANGES).find((m) => m.pots.includes(a) && m.pots.includes(b));
const cap = (s) => s[0].toUpperCase() + s.slice(1);

export default {
  id: 'primaires-melange',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 4.4, 12], [0, 2.0, 0]], couche: [[0, 3.8, 12], [0, 1.8, 0]] });

    // ---------- atelier : un grand tapis clair
    const tapis = new THREE.Mesh(new THREE.PlaneGeometry(8, 9), new THREE.MeshLambertMaterial({ color: '#F4E6CC' }));
    tapis.rotation.x = -Math.PI / 2;
    tapis.position.set(0, 0.015, 0.5);
    tapis.receiveShadow = true;
    scene.add(tapis);
    // Palette de pastilles colorées, rappel de l'atelier des peintres.
    const pastilles=[];
    for(const [i,c] of ['#d3584e','#efd36c','#4f83c9','#e58b48','#5da86b','#9469ba'].entries()){
      const p=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.025,16),new THREE.MeshLambertMaterial({color:c}));p.position.set(i<3?-2.8:2.8,.028,1.3+(i%3)*.65);scene.add(p);pastilles.push(p);
    }

    /** Petite étiquette écrite (texture dessinée en code). */
    const etiquette = (texte, l, h) => {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = Math.round((256 * h) / l);
      const g = c.getContext('2d');
      g.fillStyle = '#FFFFFF';
      g.fillRect(0, 0, c.width, c.height);
      g.strokeStyle = '#23324A';
      g.lineWidth = 6;
      g.strokeRect(3, 3, c.width - 6, c.height - 6);
      g.fillStyle = '#23324A';
      g.font = `bold ${Math.round(c.height * 0.62)}px sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(texte, 128, c.height / 2 + 2);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return new THREE.Mesh(new THREE.PlaneGeometry(l, h), new THREE.MeshBasicMaterial({ map: tex }));
    };

    // ---------- les trois pots de peinture, devant
    const R = 0.6, H = 0.95;
    const pots = POTS.map((id, i) => {
      const x = (i - 1) * 1.6, z = 3;
      const hex = COULEURS[id].hex;
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      const corps = new THREE.Group(); // pivot au sol, pour pencher le pot vers le bocal
      g.add(corps);
      const boite = new THREE.Mesh(new THREE.CylinderGeometry(R, R * 0.92, H, 40), new THREE.MeshLambertMaterial({ color: '#FFF8EC' }));
      boite.position.y = H / 2;
      boite.castShadow = true;
      const bande = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.012, R + 0.005, 0.26, 40), new THREE.MeshLambertMaterial({ color: hex }));
      bande.position.y = H - 0.14;
      const surface = new THREE.Mesh(new THREE.CircleGeometry(R * 0.95, 40), new THREE.MeshLambertMaterial({ color: hex }));
      surface.rotation.x = -Math.PI / 2;
      surface.position.y = H - 0.04;
      const bord = new THREE.Mesh(new THREE.TorusGeometry(R, 0.045, 10, 40), new THREE.MeshLambertMaterial({ color: '#FFF8EC' }));
      bord.rotation.x = Math.PI / 2;
      bord.position.y = H;
      const nom = etiquette(id.toUpperCase(), 0.8, 0.3);
      nom.position.set(0, 0.38, R + 0.02);
      corps.add(boite, bande, surface, bord, nom);
      scene.add(g);
      // anneau au sol (pot choisi, ou bonne réponse montrée) : à part, pour ne pas agrandir la zone de toucher
      const anneauMat = new THREE.MeshBasicMaterial({ color: '#F2B33D', side: THREE.DoubleSide });
      const anneau = new THREE.Mesh(new THREE.RingGeometry(0.68, 0.84, 40), anneauMat);
      anneau.rotation.x = -Math.PI / 2;
      anneau.position.set(x, 0.03, z);
      anneau.visible = false;
      scene.add(anneau);
      return { id, x, z, g, corps, anneau, anneauMat };
    });

    // ---------- le bocal à mélange, au fond, sur une table
    const JX = 0, JZ = -2, JY = 1.6;
    const bois = new THREE.MeshLambertMaterial({ color: '#8A5A33' });
    const plateau = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.12, 40), bois);
    plateau.position.set(JX, JY - 0.06, JZ);
    plateau.castShadow = plateau.receiveShadow = true;
    const pied = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, JY - 0.1, 16), bois);
    pied.position.set(JX, (JY - 0.1) / 2, JZ);
    pied.castShadow = true;
    const socle = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.8, 0.1, 32), bois);
    socle.position.set(JX, 0.05, JZ);
    scene.add(plateau, pied, socle);

    const peintureMat = new THREE.MeshLambertMaterial({ color: '#FFFFFF' });
    const geoPeinture = new THREE.CylinderGeometry(0.86, 0.84, 1, 40);
    geoPeinture.translate(0, 0.5, 0);
    const peinture = new THREE.Mesh(geoPeinture, peintureMat);
    peinture.position.set(JX, JY + 0.05, JZ);
    peinture.scale.y = 0.001;
    peinture.visible = false;
    scene.add(peinture);
    const verreMat = new THREE.MeshLambertMaterial({ color: '#DFF3FF', transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false });
    const verre = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.88, 1.3, 40, 1, true), verreMat);
    verre.position.set(JX, JY + 0.65, JZ);
    const fond = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.88, 0.05, 40), verreMat);
    fond.position.set(JX, JY + 0.025, JZ);
    const rebord = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.05, 10, 40), new THREE.MeshLambertMaterial({ color: '#FFFFFF' }));
    rebord.rotation.x = Math.PI / 2;
    rebord.position.set(JX, JY + 1.3, JZ);
    scene.add(verre, fond, rebord);
    const couleurVoulue = new THREE.Color('#FFFFFF');

    // ---------- le chevalet avec le tableau de la couleur à fabriquer, à droite
    const toile = document.createElement('canvas');
    toile.width = 256;
    toile.height = 300;
    const ctx = toile.getContext('2d');
    const texTableau = new THREE.CanvasTexture(toile);
    texTableau.colorSpace = THREE.SRGBColorSpace;
    const tache = (x, y, r, c) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      for (let k = 0; k <= 30; k++) {
        const a = (k / 30) * Math.PI * 2;
        const rr = r * (1 + 0.1 * Math.sin(a * 5));
        ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
      }
      ctx.fill();
    };
    const dessinerTableau = (cible) => {
      ctx.fillStyle = '#FFF8EC';
      ctx.fillRect(0, 0, 256, 300);
      ctx.strokeStyle = '#23324A';
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, 248, 292);
      ctx.fillStyle = '#23324A';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = 'bold 40px sans-serif';
      if (!cible) {
        ctx.fillText('Primaires', 128, 50);
        ['#C0392B', '#F2B33D', '#2864B7'].forEach((c, i) => tache(54 + i * 74, 160, 32, c));
        ctx.font = 'bold 34px sans-serif';
        ctx.fillStyle = '#23324A';
        ctx.fillText('+  +  = ?', 128, 252);
      } else {
        ctx.fillText('Fais :', 128, 46);
        tache(128, 148, 74, cible.hex);
        ctx.fillStyle = '#23324A';
        ctx.font = 'bold 50px sans-serif';
        ctx.fillText(cible.nom.toUpperCase(), 128, 258);
      }
      texTableau.needsUpdate = true;
    };
    const chevalet = new THREE.Group();
    chevalet.position.set(2.3, 0, -2);
    chevalet.rotation.y = -0.15;
    for (const s of [-1, 1]) {
      const patte = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.5, 0.08), bois);
      patte.position.set(s * 0.6, 1.72, -0.05);
      patte.rotation.z = -s * 0.08;
      patte.castShadow = true;
      chevalet.add(patte);
    }
    const arriere = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.4, 0.08), bois);
    arriere.position.set(0, 1.6, -0.5);
    arriere.rotation.x = -0.2;
    const tablette = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.08, 0.22), bois);
    tablette.position.set(0, 1.66, 0.02);
    const dos = new THREE.Mesh(new THREE.BoxGeometry(1.62, 1.9, 0.05), bois);
    dos.position.set(0, 2.62, 0.02);
    const tableau = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.76), new THREE.MeshBasicMaterial({ map: texTableau }));
    tableau.position.set(0, 2.62, 0.06);
    chevalet.add(arriere, tablette, dos, tableau);
    scene.add(chevalet);
    dessinerTableau(null);

    // ---------- Renardeau, à gauche du bocal
    renard.groupe.position.set(-2.3, 0, -1.2);
    renard.groupe.rotation.y = 0.35;
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    api.boutons([]);

    // ---------- déroulé
    const tirer = () => {
      const t = [];
      for (let k = 0; k < 3; k++) {
        let bloc = api.melanger(Object.keys(MELANGES));
        if (t.length && bloc[0] === t[t.length - 1]) bloc = [bloc[1], bloc[0], bloc[2]];
        t.push(...bloc);
      }
      return t;
    };
    const tirage = tirer();
    let manche = -1, juste = 0, ouvert = false, occupe = false, choix = [],reprise=false,reprises=0;
    const vols = [];
    const geoGoutte = new THREE.SphereGeometry(0.26, 20, 14);

    const exposer = () => {
      camera.updateMatrixWorld();
      window['__primaires-melange'] = {
        ouvert, occupe, manche, choix: choix.length,reprise,reprises,pastilles:pastilles.length,
        bons: manche >= 0 && manche < MANCHES ? MELANGES[tirage[manche]].pots.map((c) => POTS.indexOf(c)) : [],
        points: pots.map((p) => {
          const v = new THREE.Vector3(p.x, 0.5, p.z).project(camera);
          return [Math.round(((v.x + 1) / 2) * innerWidth), Math.round(((1 - v.y) / 2) * innerHeight)];
        }),
      };
    };

    const questionManche = () => `Fais ${MELANGES[tirage[manche]].article} !`;
    api.touchable(renard.groupe, () => {
      if (ouvert && manche >= 0) {
        api.dire(`${questionManche()} Quelles deux couleurs faut-il mélanger ?`);
        api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' });
      }
    });

    /** Une goutte de peinture vole du pot jusqu'au bocal ; la peinture monte et change de couleur. */
    const verser = (i) => new Promise((ok) => {
      const p = pots[i];
      api.tween(p.corps.rotation, { x: -0.45 }, 0.15, 'sortie').then(() => api.tween(p.corps.rotation, { x: 0 }, 0.5, 'elastique'));
      const goutte = new THREE.Mesh(geoGoutte, new THREE.MeshLambertMaterial({ color: COULEURS[p.id].hex }));
      goutte.position.set(p.x, H + 0.2, p.z);
      goutte.castShadow = true;
      scene.add(goutte);
      vols.push({
        m: goutte, de: goutte.position.clone(), vers: new THREE.Vector3(JX, JY + 1.5, JZ), t: 0, duree: 0.7,
        fin: () => {
          scene.remove(goutte);
          const n = choix.length;
          peinture.visible = true;
          if (n === 1) {
            couleurVoulue.set(COULEURS[p.id].hex);
            peintureMat.color.copy(couleurVoulue);
          } else {
            couleurVoulue.set(resultat(pots[choix[0]].id, pots[choix[1]].id).hex);
          }
          api.tween(peinture.scale, { y: n === 1 ? 0.5 : 1.0 }, 0.45, 'sortie');
          api.etinceler(new THREE.Vector3(JX, JY + 0.4 + 0.5 * n, JZ + 0.7), COULEURS[p.id].hex);
          api.apres(0.5, ok);
        },
      });
    });

    const finir = () => {
      hud.question(null);
      hud.consigne('');
      hud.temps(1);
      api.jouer(juste >= 5 ? 'Victory_Cheer' : 'Motivational_Cheer', { boucle: false, puis: 'Idle_11' });
      const s = juste > 1 ? 's' : '';
      const phrase = `${juste} mélange${s} réussi${s} sur ${MANCHES}. Deux couleurs primaires font une nouvelle couleur !`;
      api.dire(phrase);
      api.terminer(juste >= 8 ? 3 : juste >= 5 ? 2 : 1, phrase);
    };

    const nouvelle = () => {
      manche++;
      if (manche >= MANCHES) return finir();
      reprise=false;choix = [];
      for (const p of pots) { p.anneau.visible = false; p.anneauMat.color.set('#F2B33D'); }
      // on vide le bocal
      if (peinture.visible) api.tween(peinture.scale, { y: 0.001 }, 0.4, 'entreeSortie').then(() => { if (!choix.length) peinture.visible = false; });
      const cible = MELANGES[tirage[manche]];
      dessinerTableau(cible);
      hud.consigne(`Manche ${manche + 1} / ${MANCHES} — touche deux pots`);
      hud.question(questionManche());
      api.dire(`${questionManche()} Quelles deux couleurs faut-il mélanger ?`);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.apres(0.6, () => { ouvert = true; exposer(); });
    };

    const juger = () => {
      ouvert = false;
      const [a, b] = choix.map((i) => pots[i].id);
      const m = resultat(a, b);
      const cible = MELANGES[tirage[manche]];
      hud.temps((manche + 1) / MANCHES);
      const phrase = `${cap(a)} et ${b}, ça fait ${m.article}.`;
      hud.consigne(`${cap(a)} + ${b} = ${m.nom}`);
      if (m === cible) {
        if(!reprise)hud.score(++juste);else reprises++;
        hud.bandeau(`Bravo, ${m.nom} !`, '#2E8B57', 1200);
        hud.question(phrase);
        api.dire(`Bravo ! ${phrase}`);
        api.etinceler(new THREE.Vector3(JX, JY + 1.6, JZ + 0.6));
        api.jouer(juste % 2 ? 'Victory_Cheer' : 'Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        api.apres(3.5, nouvelle);
      } else {
        const [c1, c2] = cible.pots;
        const aide = `Pour faire ${cible.article}, mélange le ${c1} et le ${c2}.`;
        hud.bandeau(`Ça fait ${m.article}`, '#C0392B', 2200);
        hud.question(`${phrase} ${aide}`);
        api.dire(`Regarde : ${phrase} ${aide}`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        // on montre les deux bons pots
        for (const p of pots) {
          const bon = cible.pots.includes(p.id);
          p.anneau.visible = bon;
          p.anneauMat.color.set('#2E8B57');
          if (bon) api.tween(p.g.position, { y: 0.4 }, 0.25, 'sortie').then(() => api.tween(p.g.position, { y: 0 }, 0.45, 'rebond'));
        }
        if(!reprise){reprise=true;api.apres(5,()=>{choix=[];for(const p of pots){p.anneau.visible=false;p.anneauMat.color.set('#F2B33D');}peinture.visible=false;peinture.scale.y=.001;hud.question('Réessaie : '+questionManche());api.dire('Refais le mélange avec les deux bonnes couleurs.');ouvert=true;exposer();});}else api.apres(6,nouvelle);
      }
    };

    const toucherPot = (i) => {
      if (!ouvert || occupe) return;
      if (choix.includes(i)) {
        hud.bandeau('Choisis un autre pot', '#2864B7', 1100);
        api.dire('Ce pot est déjà dans le bocal. Choisis une autre couleur.');
        return;
      }
      choix.push(i);
      occupe = true;
      pots[i].anneau.visible = true;
      if (choix.length === 1) hud.consigne(`${cap(pots[i].id)} + … = ?`);
      exposer();
      void verser(i).then(() => {
        occupe = false;
        if (choix.length === 2) juger();
        exposer();
      });
    };
    pots.forEach((p, i) => api.touchable(p.g, () => toucherPot(i)));

    hud.consigne('Écoute Riko, puis touche deux pots.');
    hud.question(IDEE);
    hud.temps(0);
    hud.score(0);
    api.dire(`Le mélange des couleurs ! ${IDEE}`);
    exposer();
    api.apres(6, nouvelle);

    return (dt) => {
      for (let k = vols.length - 1; k >= 0; k--) {
        const v = vols[k];
        v.t += dt / v.duree;
        const t = Math.min(1, v.t);
        v.m.position.lerpVectors(v.de, v.vers, t);
        v.m.position.y += Math.sin(Math.PI * t) * 1.5;
        if (v.t >= 1) { vols.splice(k, 1); v.fin(); }
      }
      peintureMat.color.lerp(couleurVoulue, Math.min(1, dt * 3));
    };
  },
};
