// jeux/conte-en-ordre.js
// Jeu — Le conte en ordre (matière : contes, après la leçon « Comment un conte est-il construit ? »).
// Trois contes racontés avec nos mots sont découpés en 5 tableaux : début, problème, aventures, solution, fin.
// Le début est déjà écrit dans le grand livre. À chaque manche, l'enfant touche le tableau qui vient ensuite :
// il s'envole et se range sur la bonne ligne du livre. Les petits mots (un jour, soudain, alors, enfin, et depuis)
// sont écrits en orange pour guider. 3 contes × 3 choix = 9 manches. Pas de chrono, pas de vies ;
// une erreur est toujours expliquée, puis l'enfant réessaie. Toutes les formes (mur, livre, tableaux) sont
// dessinées en code ; les héros sont les animaux officiels (poule, souris, tortue).

const POLICE = 'system-ui, "Segoe UI", Roboto, Arial, sans-serif';
const ID_ETAT = '__conte-en-ordre';

const ETAPES = [
  { nom: 'Début', le: 'le début', couleur: '#2E8B57', indice: 'on présente le héros, le lieu et le moment.' },
  { nom: 'Problème', le: 'le problème', couleur: '#C0392B', indice: 'quelque chose ne va pas.' },
  { nom: 'Aventures', le: 'les aventures', couleur: '#2864B7', indice: 'le héros essaie de tout arranger.' },
  { nom: 'Solution', le: 'la solution', couleur: '#7754BC', indice: 'le problème est réglé.' },
  { nom: 'Fin', le: 'la fin', couleur: '#E8731A', indice: 'tout va mieux.' },
];

// Chaque tableau : [petit mot, suite de la phrase], dans l'ordre début, problème, aventures, solution, fin.
const CONTES = [
  {
    titre: 'La poule et le moulin', de: 'la poule et du moulin', heros: 'poule',
    t: [
      ['Il était une fois', "une petite poule près d'un moulin."],
      ['Un jour,', "le moulin s'arrête."],
      ['Alors,', 'elle va voir le hérisson, puis le castor.'],
      ['Enfin,', 'le castor enlève les branches de la rivière.'],
      ['Et depuis,', 'le moulin tourne chaque matin.'],
    ],
  },
  {
    titre: 'La souris et la pomme', de: 'la souris et de la pomme', heros: 'souris',
    t: [
      ['Il était une fois', 'une souris qui vivait dans un verger.'],
      ['Soudain,', 'sa belle pomme roule dans la mare.'],
      ['Alors,', 'elle appelle la grenouille, puis le canard.'],
      ['Enfin,', 'le canard plonge et rapporte la pomme.'],
      ['Et depuis,', 'la souris et le canard sont amis.'],
    ],
  },
  {
    titre: 'La tortue et le chapeau', de: 'la tortue et du chapeau', heros: 'tortue',
    t: [
      ['Il était une fois', 'une tortue qui aimait son chapeau.'],
      ['Un jour,', 'le vent emporte le chapeau.'],
      ['Alors,', 'elle le cherche au jardin, puis au pré.'],
      ['Enfin,', 'le mouton le trouve dans un buisson.'],
      ['Et depuis,', "elle l'attache avec un ruban."],
    ],
  },
];
const TOTAL = CONTES.length * 3;
const IDEE = 'Un conte suit souvent le même chemin : un début, un problème, des aventures, une solution et une fin.';
const MOTS = "Des petits mots comme « un jour », « alors » ou « enfin » aident à suivre l'ordre.";
const QUESTION = 'Que se passe-t-il ensuite ?';

/** Espaces insécables du français. */
const nb = (t) => t.replace(/ ([:!?;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');

/** Coupe un texte en lignes qui tiennent dans `largeur` (police déjà choisie). */
function decouper(g, texte, largeur) {
  const out = [];
  let l = '';
  for (const m of texte.split(' ')) {
    const t = l ? `${l} ${m}` : m;
    if (!l || g.measureText(t).width <= largeur) l = t;
    else { out.push(l); l = m; }
  }
  if (l) out.push(l);
  return out;
}
/** Cherche la plus grande taille de police pour que le texte tienne (au plus `lignesMax` lignes). */
function ajuster(g, texte, largeur, hauteur, max, min, lignesMax, poids) {
  let ls = [];
  for (let t = max; t >= min; t -= 2) {
    g.font = `${poids} ${t}px ${POLICE}`;
    ls = decouper(g, texte, largeur);
    if (ls.length <= lignesMax && ls.length * t * 1.15 <= hauteur + t * 0.15 && ls.every((x) => g.measureText(x).width <= largeur)) return { t, ls };
  }
  return { t: min, ls };
}
function arrondi(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.lineTo(x + w - r, y);
  g.quadraticCurveTo(x + w, y, x + w, y + r);
  g.lineTo(x + w, y + h - r);
  g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  g.lineTo(x + r, y + h);
  g.quadraticCurveTo(x, y + h, x, y + h - r);
  g.lineTo(x, y + r);
  g.quadraticCurveTo(x, y, x + r, y);
  g.closePath();
}

export default {
  id: 'conte-en-ordre',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.foret(false);
    const YC = 5.74;
    api.cadrer({ debout: [[0, YC, 10.5], [0, YC, 0]], couche: [[0, 4.8, 13], [0, 4.6, 0]] });

    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
    const texture = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

    // ---------- décor : grand mur de conte, grand livre ouvert
    const mur = new THREE.Mesh(new THREE.BoxGeometry(7.8, 8.6, 0.2), mat('#1F5B45'));
    mur.position.set(0, 4.3, -0.5);
    mur.receiveShadow = true;
    const corniche = new THREE.Mesh(new THREE.BoxGeometry(8, 0.25, 0.4), mat('#F2B33D'));
    corniche.position.set(0, 8.65, -0.45);
    const couverture = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.3, 0.14), mat('#E8731A'));
    couverture.position.set(0, 6.09, -0.05);
    couverture.castShadow = true;
    const pages = new THREE.Mesh(new THREE.BoxGeometry(5.36, 3.12, 0.06), mat('#FFF8EC'));
    pages.position.set(0, 6.09, 0.05);
    const dos = new THREE.Mesh(new THREE.BoxGeometry(0.05, 3.12, 0.01), mat('#D9CDB8'));
    dos.position.set(0, 6.09, 0.085);
    scene.add(mur, corniche, couverture, pages, dos);
    // Fermoirs dorés sur les quatre coins du grand livre.
    const fermoirs=[];for(const x of [-2.66,2.66])for(const y of [4.57,7.61]){const m=new THREE.Mesh(new THREE.SphereGeometry(.07,10,8),new THREE.MeshBasicMaterial({color:'#F2B33D'}));m.position.set(x,y,.10);m.scale.z=.5;scene.add(m);fermoirs.push(m);}

    // cinq lignes du livre : début, problème, aventures, solution, fin
    const LIGNES_Y = [7.29, 6.69, 6.09, 5.49, 4.89];
    const lignes = LIGNES_Y.map((y) => {
      const c = document.createElement('canvas');
      c.width = 1536;
      c.height = 184;
      const tex = texture(c);
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 0.6), new THREE.MeshBasicMaterial({ map: tex }));
      mesh.position.set(0, y, 0.095);
      scene.add(mesh);
      return { mesh, ctx: c.getContext('2d'), tex };
    });

    // quatre tableaux (cartes) à toucher
    const Z_CARTE = 0.3;
    const PLACES = [[-1.42, 3.62], [1.42, 3.62], [-1.42, 2.1], [1.42, 2.1]];
    const cartes = [0, 1, 2, 3].map((k) => {
      const c = document.createElement('canvas');
      c.width = 768;
      c.height = 390;
      const tex = texture(c);
      const groupe = new THREE.Group();
      const cadre = new THREE.Mesh(new THREE.BoxGeometry(2.68, 1.42, 0.1), mat('#23324A'));
      cadre.castShadow = true;
      const face = new THREE.Mesh(new THREE.PlaneGeometry(2.56, 1.3), new THREE.MeshBasicMaterial({ map: tex }));
      face.position.set(0, 0, 0.055);
      groupe.add(cadre, face);
      groupe.visible = false;
      scene.add(groupe);
      api.touchable(groupe, () => choisir(k));
      return { groupe, cadre, face, ctx: c.getContext('2d'), tex, etape: -1, texte: null, eliminee: false };
    });

    // ---------- personnages : Renardeau et les héros des contes (animaux officiels)
    renard.groupe.position.set(-1.5, 0, 0.6);
    renard.groupe.scale.setScalar(0.85);
    renard.groupe.rotation.set(0, 0.25, 0);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    api.boutons([]);
    const HEROS = [['poule', 0.5], ['souris', 1.4], ['tortue', 2.25]];
    const liste = await Promise.all(HEROS.map(([n, x]) => Promise.resolve(api.animal(n, { taille: 0.7, position: [x, 0, 0.7], tourne: -0.2, toucher: true })).catch(() => null)));
    const amis = {};
    HEROS.forEach(([n], i) => { amis[n] = liste[i]; });

    // ---------- état
    let conte = -1, manche = -1, prochaine = 1, ouvert = false, fini = false, juste = 0, erreurs = 0, bon = -1, temps = 0,indices=0,indiceDonne=false;
    let rempli = [false, false, false, false, false];

    const ecran = (v) => {
      const p = v.clone().project(camera);
      return [Math.round(((p.x + 1) / 2) * innerWidth), Math.round(((1 - p.y) / 2) * innerHeight)];
    };
    const exposer = () => {
      window[ID_ETAT] = {
        ouvert, fini, manche, conte, erreurs, bon, juste,indices,fermoirs:fermoirs.length,
        points: cartes.map((ca) => (ca.groupe.visible && !ca.eliminee ? ecran(ca.groupe.position) : null)),
      };
    };

    // ---------- dessins
    function dessinerLignes() {
      lignes.forEach((l, i) => {
        const g = l.ctx, W = 1536, H = 184, e = ETAPES[i];
        const actif = i === prochaine && conte >= 0 && !fini;
        g.clearRect(0, 0, W, H);
        g.fillStyle = actif ? '#FBE3B4' : '#FFF8EC';
        g.fillRect(0, 0, W, H);
        g.fillStyle = e.couleur;
        arrondi(g, 10, 26, 390, 132, 44);
        g.fill();
        g.fillStyle = '#FFFFFF';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        ajuster(g, e.nom, 350, 120, 66, 40, 1, 900);
        g.fillText(e.nom, 205, 94);
        g.textAlign = 'left';
        const x0 = 430, larg = W - x0 - 20;
        const t = conte >= 0 && conte < CONTES.length ? CONTES[conte].t[i] : null;
        if (t && rempli[i]) {
          const a = ajuster(g, `${t[0]} ${t[1]}`, larg, H - 16, 66, 36, 2, 800);
          const pas = a.t * 1.15, y0 = H / 2 - ((a.ls.length - 1) * pas) / 2;
          a.ls.forEach((ln, k) => {
            let x = x0, reste = ln;
            if (k === 0 && ln.startsWith(t[0])) {
              g.fillStyle = '#E8731A';
              g.fillText(t[0], x, y0);
              x += g.measureText(`${t[0]} `).width;
              reste = ln.slice(t[0].length + 1);
            }
            g.fillStyle = '#23324A';
            g.fillText(reste, x, y0 + k * pas);
          });
        } else {
          g.font = `700 58px ${POLICE}`;
          g.fillStyle = actif ? '#E8731A' : 'rgba(35,50,74,0.35)';
          g.fillText(actif ? 'Que se passe-t-il ? …' : '· · · · ·', x0, H / 2);
        }
        l.tex.needsUpdate = true;
      });
    }

    function dessinerCarte(ca) {
      const g = ca.ctx, W = 768, H = 390, [mot, reste] = ca.texte;
      g.clearRect(0, 0, W, H);
      g.fillStyle = '#FFF8EC';
      g.fillRect(0, 0, W, H);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      ajuster(g, mot, W - 60, 90, 80, 44, 1, 900);
      g.fillStyle = '#E8731A';
      g.fillText(mot, W / 2, 72);
      const a = ajuster(g, reste, W - 60, H - 150, 64, 34, 3, 700);
      g.fillStyle = '#23324A';
      const pas = a.t * 1.15, y0 = 255 - ((a.ls.length - 1) * pas) / 2;
      a.ls.forEach((ln, k) => g.fillText(ln, W / 2, y0 + k * pas));
      ca.tex.needsUpdate = true;
    }

    // ---------- déroulé
    async function ranger(ca, i) {
      const y = LIGNES_Y[i];
      await Promise.all([
        api.tween(ca.groupe.position, { x: 0.6, y, z: 0.4 }, 0.55, 'entreeSortie'),
        api.tween(ca.groupe.scale, { x: 0.35, y: 0.35, z: 0.35 }, 0.55, 'entreeSortie'),
      ]);
      ca.groupe.visible = false;
      rempli[i] = true;
      dessinerLignes();
      api.etinceler(new THREE.Vector3(0.6, y, 0.5));
    }

    async function nouveauConte() {
      conte++;
      if (conte >= CONTES.length) { finir(); return; }
      const c = CONTES[conte];
      rempli = [true, false, false, false, false];
      prochaine = 1;
      cartes.forEach((ca) => { ca.groupe.visible = false; });
      dessinerLignes();
      const debut = `${c.t[0][0]} ${c.t[0][1]}`;
      hud.consigne(`Conte ${conte + 1} / ${CONTES.length} : ${c.titre}`);
      hud.question(nb(debut));
      api.dire(`Voici le conte de ${c.de}. ${debut}`);
      api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' });
      amis[c.heros]?.jouer('Coucou');
      api.etinceler(new THREE.Vector3(0, LIGNES_Y[0], 0.3), '#2E8B57');
      exposer();
      await api.attendre(5);
      if (!fini) nouvelleManche();
    }

    function nouvelleManche() {
      const c = CONTES[conte];
      manche++;indiceDonne=false;
      erreurs = 0;
      const choix = api.melanger([1, 2, 3, 4].filter((i) => i >= prochaine));
      const places = choix.length === 4 ? PLACES : choix.length === 3 ? [PLACES[0], PLACES[1], [0, PLACES[2][1]]] : [PLACES[0], PLACES[1]];
      cartes.forEach((ca, k) => {
        if (k >= choix.length) { ca.groupe.visible = false; return; }
        ca.etape = choix[k];
        ca.texte = c.t[choix[k]];
        ca.eliminee = false;
        ca.cadre.material.color.set('#23324A');
        ca.face.material.color.set('#FFFFFF');
        dessinerCarte(ca);
        ca.groupe.position.set(places[k][0], places[k][1], Z_CARTE);
        ca.groupe.rotation.set(0, 0, 0);
        ca.groupe.scale.setScalar(0.01);
        ca.groupe.visible = true;
        api.tween(ca.groupe.scale, { x: 1, y: 1, z: 1 }, 0.45, 'rebond');
      });
      bon = choix.indexOf(prochaine);
      dessinerLignes();
      hud.question(nb(QUESTION));
      api.dire(`${QUESTION} Touche le bon tableau.`);
      const [b]=api.boutons([{html:'<span style="font-size:16px">Indice des mots</span>',classe:'texte violet',action:()=>{if(!ouvert||indiceDonne)return;indiceDonne=true;indices++;const t=ETAPES[prochaine].indice;hud.question(nb(t));api.dire(t);exposer();}}]);b.style.height='48px';
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      exposer();
      api.apres(0.6, () => { if (!fini) { ouvert = true; exposer(); } });
    }

    async function terminerConte() {
      const c = CONTES[conte];
      const derniere = cartes.find((ca) => ca.groupe.visible && ca.etape === 4);
      const phrase = `${c.t[4][0]} ${c.t[4][1]}`;
      hud.question(nb(phrase));
      api.dire(phrase);
      if (derniere) await ranger(derniere, 4);
      else { rempli[4] = true; }
      prochaine = 5;
      dessinerLignes();
      await api.attendre(2.4);
      hud.bandeau('Le conte est en ordre !', '#2E8B57', 1600);
      const bilan = 'Début, problème, aventures, solution, fin : le conte est en ordre !';
      hud.question(nb(bilan));
      api.dire(bilan);
      api.jouer('Hop_with_Arms_Raised', { boucle: false, puis: 'Idle_11' });
      amis[c.heros]?.reagir(true);
      api.etinceler(new THREE.Vector3(0, 6.1, 0.4));
      await api.attendre(4);
      if (!fini) nouveauConte();
    }

    async function choisir(k) {
      const ca = cartes[k];
      if (!ouvert || fini || !ca.groupe.visible || ca.eliminee) return;
      ouvert = false;
      exposer();
      const c = CONTES[conte];
      if (ca.etape === prochaine) {
        if (erreurs === 0) hud.score(++juste);
        hud.temps((manche + 1) / TOTAL);
        hud.bandeau(erreurs === 0 ? 'Bravo !' : 'Bien joué !', '#2E8B57', 900);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        const phrase = `${ca.texte[0]} ${ca.texte[1]}`;
        hud.question(nb(phrase));
        api.dire(phrase);
        await ranger(ca, prochaine);
        prochaine++;
        dessinerLignes();
        await api.attendre(2.4);
        if (fini) return;
        if (prochaine === 4) await terminerConte();
        else nouvelleManche();
        return;
      }
      // erreur : le tableau devient gris, on explique avec les petits mots, puis l'enfant réessaie
      erreurs++;
      ca.eliminee = true;
      ca.cadre.material.color.set('#9AA3AF');
      ca.face.material.color.set('#BFC5CE');
      api.tween(ca.groupe.rotation, { z: 0.12 }, 0.1, 'sortie').then(() => api.tween(ca.groupe.rotation, { z: 0 }, 0.5, 'elastique'));
      exposer();
      const e = ETAPES[ca.etape], a = ETAPES[prochaine];
      const expl = `« ${ca.texte[0].replace(/,$/, '')} » annonce ${e.le}. Il faut d'abord ${a.le} : ${a.indice}`;
      hud.bandeau('Essaie encore', '#C0392B', 1300);
      hud.question(nb(expl));
      api.dire(expl);
      api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
      amis[c.heros]?.reagir(false);
      await api.attendre(4.2);
      if (fini) return;
      hud.question(nb(QUESTION));
      ouvert = true;
      exposer();
    }

    function finir() {
      fini = true;
      ouvert = false;
      cartes.forEach((ca) => { ca.groupe.visible = false; });api.boutons([]);
      exposer();
      hud.question(null);
      hud.consigne('');
      hud.temps(1);
      api.jouer(juste >= 4 ? 'Victory_Cheer' : 'Motivational_Cheer', { boucle: false, puis: 'Idle_11' });
      Object.values(amis).forEach((ami) => ami?.jouer('Danse'));
      const phrase = `${juste} sur ${TOTAL} du premier coup ! Un conte suit son chemin : début, problème, aventures, solution, fin.`;
      api.dire(phrase);
      api.terminer(juste >= 7 ? 3 : juste >= 4 ? 2 : 1, phrase);
    }

    // toucher Renardeau : il lit les tableaux proposés (pour les petits lecteurs)
    api.touchable(renard.groupe, () => {
      if (!ouvert) return;
      const textes = cartes.filter((ca) => ca.groupe.visible && !ca.eliminee).map((ca) => `${ca.texte[0]} ${ca.texte[1]}`);
      api.dire(`${QUESTION} ${textes.join(' Ou bien : ')}`);
      api.jouer('Talk_with_Left_Hand_Raised', { boucle: false, puis: 'Idle_11' });
    });

    // ---------- présentation
    hud.score(0);
    hud.temps(0);
    hud.consigne('Le conte en ordre');
    hud.question(nb(`${IDEE} ${MOTS}`));
    api.dire(`${IDEE} ${MOTS}`);
    dessinerLignes();
    exposer();
    api.apres(8, nouveauConte);

    return (dt) => {
      temps += dt;
      // la ligne à remplir respire doucement
      lignes.forEach((l, i) => {
        const s = i === prochaine && conte >= 0 && !fini ? 1 + 0.02 * Math.sin(temps * 5) : 1;
        l.mesh.scale.set(s, s, 1);
      });
    };
  },
};
