// jeux/balance-kilos.js
// Jeu — La balance du marché (maths, leçon 145 « Grammes et kilogrammes »).
// Une balance à plateaux, dessinée en code, est posée sur un étal du marché. Sur le plateau de gauche, un produit
// et sa masse (« Le poisson : 700 g »). L'enfant pose des masses de 100 g, 200 g, 500 g ou 1 kg sur le plateau de
// droite jusqu'à l'équilibre. Toute combinaison juste est acceptée. Si c'est trop lourd, la balance penche, Renardeau
// explique et retire la dernière masse. Pas de chrono, pas de vies. Rappel : 1 kg = 1 000 g.
// Seuls modèles 3D : Renardeau, les objets officiels (produits) et le panier animé (compagnon) ; le reste est en code.

const NB = '\u00a0';
const MASSES = [
  { g: 100, texte: `100${NB}g`, couleur: '#2E8B57', classe: 'vert', l: 0.3, h: 0.15 },
  { g: 200, texte: `200${NB}g`, couleur: '#2864B7', classe: 'bleu', l: 0.34, h: 0.19 },
  { g: 500, texte: `500${NB}g`, couleur: '#7754BC', classe: 'violet', l: 0.4, h: 0.25 },
  { g: 1000, texte: `1${NB}kg`, couleur: '#E8731A', classe: '', l: 0.46, h: 0.31 },
];

// La masse d'un produit est calculée : n × unité (en grammes).
const PRODUITS = [
  { nom: 'Les 2 pommes', modele: 'pomme', n: 2, unite: 150, taille: 0.38, fait: 'Une pomme pèse environ 150 grammes. 2 pommes : 300 grammes.' },
  { nom: 'Les 4 pommes', modele: 'pomme', n: 4, unite: 150, taille: 0.38, fait: "4 pommes de 150 grammes : 600 grammes, moins d'un kilogramme." },
  { nom: 'Le paquet de farine', modele: 'sachet-ferme', n: 1, unite: 1000, taille: 0.85, fait: 'Un paquet de farine pèse 1 kilogramme : c\'est 1 000 grammes.' },
  { nom: 'Le gros lampion', modele: 'lampion', n: 1, unite: 100, taille: 1.2, fait: "Il est gros, mais il est léger ! Un gros objet n'est pas toujours lourd." },
  { nom: 'Le poisson', modele: 'poisson', n: 1, unite: 700, taille: 0.85, fait: "700 grammes : le poisson pèse moins d'un kilogramme." },
  { nom: 'Le pot de miel', modele: 'bocal-ferme', n: 1, unite: 500, taille: 0.55, fait: "500 grammes, c'est la moitié d'un kilogramme." },
  { nom: 'La boîte de biscuits', modele: 'boite-fermee', n: 1, unite: 400, taille: 0.6, fait: "400 grammes : la boîte est plus légère qu'un paquet de farine." },
  { nom: 'Les 4 crêpes', modele: 'crepe', n: 4, unite: 50, taille: 0.4, fait: 'Une crêpe pèse environ 50 grammes. 4 crêpes : 200 grammes.' },
  { nom: 'Le gros bocal', modele: 'bocal-ferme', n: 1, unite: 1200, taille: 0.85, fait: "1 kilogramme et 200 grammes, c'est 1 200 grammes : plus d'un kilogramme !" },
];
const DISPOSITIONS = {
  1: [[0, 0]],
  2: [[-0.22, 0], [0.22, 0]],
  3: [[-0.24, 0.12], [0.24, 0.12], [0, -0.2]],
  4: [[-0.21, -0.2], [0.21, -0.2], [-0.21, 0.2], [0.21, 0.2]],
};
const MANCHES = 8;
const IDEE = `Une balance compare des masses. En équilibre, les deux plateaux ont la même masse. 1${NB}kg = 1${NB}000${NB}g.`;
const IDEE_VOIX = "La balance du marché ! Une balance compare des masses. Quand elle est en équilibre, les deux plateaux ont la même masse. Rappel : 1 kilogramme, c'est 1000 grammes.";

const milliers = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, NB);
/** 700 → « 700 g » ; 1200 → « 1 kg 200 g ». */
const ecrit = (g) => {
  if (g < 1000) return `${g}${NB}g`;
  const k = Math.floor(g / 1000), r = g % 1000;
  return r ? `${k}${NB}kg ${r}${NB}g` : `${k}${NB}kg`;
};
/** Pour la voix : « 700 grammes », « 1 kilogramme 200 grammes ». */
const dit = (g) => {
  if (g < 1000) return `${g} grammes`;
  const k = Math.floor(g / 1000), r = g % 1000;
  const kg = `${k} kilogramme${k > 1 ? 's' : ''}`;
  return r ? `${kg} ${r} grammes` : kg;
};
const pourVoix = (t) => t.replace(/(\d)[ \u00a0](\d{3})/g, '$1$2').replace(/\u00a0/g, ' ');

function arrondi(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}
/** Écrit un texte centré dans un canvas : cartouche arrondi (panneaux) ou fond plein (masses). */
function dessiner(c, texte, fond, plein) {
  const g = c.getContext('2d');
  const W = c.width, H = c.height;
  g.clearRect(0, 0, W, H);
  if (plein) {
    g.fillStyle = fond;
    g.fillRect(0, 0, W, H);
  } else {
    arrondi(g, 6, 6, W - 12, H - 12, H * 0.22);
    g.fillStyle = fond;
    g.fill();
    g.lineWidth = 10;
    g.strokeStyle = '#FFF8EC';
    g.stroke();
  }
  let s = Math.round(H * 0.58);
  g.font = `800 ${s}px sans-serif`;
  while (g.measureText(texte).width > W * 0.84 && s > 12) {
    s -= 4;
    g.font = `800 ${s}px sans-serif`;
  }
  g.fillStyle = '#FFF8EC';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(texte, W / 2, H / 2 + H * 0.03);
}

export default {
  id: 'balance-kilos',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 3.4, 9.8], [0, 2.85, 0]], couche: [[0, 3.1, 8.6], [0, 2.5, 0]] });

    await api.chargerObjets([...new Set(PRODUITS.map((p) => p.modele))], 1);

    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
    const boite = (l, h, p, c) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(l, h, p), mat(c));
      m.castShadow = true;
      m.receiveShadow = true;
      return m;
    };

    // ---------- l'étal du marché
    const TABLE_Y = 1.06;
    const dessus = boite(4.3, 0.12, 1.7, '#B9804A');
    dessus.position.set(0, TABLE_Y - 0.06, 0);
    scene.add(dessus);
    for (const x of [-1.95, 1.95]) {
      for (const z of [-0.7, 0.7]) {
        const pied = boite(0.12, TABLE_Y - 0.12, 0.12, '#8A5A33');
        pied.position.set(x, (TABLE_Y - 0.12) / 2, z);
        scene.add(pied);
      }
    }
    const nappe = boite(4.3, 0.5, 0.04, '#FFF8EC');
    nappe.position.set(0, TABLE_Y - 0.33, 0.87);
    scene.add(nappe);
    // Étal : cagettes empilées autour du comptoir, sans gêner les plateaux.
    const cagettes=[];
    for(const x of [-2.4,2.4]){const g=new THREE.Group();for(let i=0;i<3;i++){const l=new THREE.Mesh(new THREE.BoxGeometry(.58,.10,.46),new THREE.MeshLambertMaterial({color:i%2?'#c9a477':'#a98256'}));l.position.y=.12+i*.11;g.add(l);}g.position.set(x,0,-.8);scene.add(g);cagettes.push(g);}
    for (let i = 0; i < 8; i++) {
      const bande = boite(0.64, 0.12, 1.6, i % 2 ? '#FFF8EC' : '#E8731A');
      bande.position.set(-2.24 + i * 0.64, 4.75, -1.6);
      bande.rotation.set(0.25, 0, 0);
      scene.add(bande);
    }
    for (const x of [-2.5, 2.5]) {
      const poteau = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.7, 10), mat('#1F5B45'));
      poteau.position.set(x, 2.35, -1.2);
      scene.add(poteau);
    }

    // ---------- la balance à plateaux
    const PIVOT = new THREE.Vector3(0, 2.6, 0), BRAS = 1.6;
    const socle = boite(1.0, 0.1, 0.6, '#23324A');
    socle.position.set(0, TABLE_Y + 0.05, 0);
    const colonne = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, PIVOT.y - TABLE_Y, 16), mat('#23324A'));
    colonne.position.set(0, (PIVOT.y + TABLE_Y) / 2, 0);
    colonne.castShadow = true;
    const cadran = new THREE.Mesh(new THREE.CircleGeometry(0.5, 32, 0, Math.PI), new THREE.MeshBasicMaterial({ color: '#FFF8EC', side: THREE.DoubleSide }));
    cadran.position.set(0, PIVOT.y, -0.12);
    const repere = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.16), new THREE.MeshBasicMaterial({ color: '#2E8B57' }));
    repere.position.set(0, PIVOT.y + 0.4, -0.11);
    scene.add(socle, colonne, cadran, repere);

    const fleau = new THREE.Group();
    fleau.position.copy(PIVOT);
    fleau.add(boite(BRAS * 2 + 0.1, 0.12, 0.14, '#F2B33D'));
    const aiguille = boite(0.05, 0.5, 0.04, '#C0392B');
    aiguille.position.set(0, 0.25, 0);
    fleau.add(aiguille);
    const axe = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), mat('#23324A'));
    axe.position.set(0, 0, 0.08);
    fleau.add(axe);
    scene.add(fleau);

    const panneau = (l, h) => {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = Math.round((512 * h) / l);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(l, h), new THREE.MeshBasicMaterial({ map: t, transparent: true }));
      return { mesh, ecrire: (texte, fond = '#23324A') => { dessiner(c, texte, fond, false); t.needsUpdate = true; } };
    };
    const fairePlateau = () => {
      const g = new THREE.Group();
      const tige = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.42, 10), mat('#23324A'));
      tige.position.set(0, -0.21, 0);
      const disque = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.66, 0.08, 40), mat('#F2B33D'));
      disque.castShadow = disque.receiveShadow = true;
      const etiq = panneau(1.15, 0.42);
      etiq.mesh.position.set(0, -0.3, 0.82);
      g.add(tige, disque, etiq.mesh);
      scene.add(g);
      return { g, etiq };
    };
    const gauche = fairePlateau(), droite = fairePlateau();
    const contenuG = new THREE.Group();
    contenuG.position.set(0, 0.04, 0);
    gauche.g.add(contenuG);
    gauche.etiq.ecrire('?', '#23324A');
    droite.etiq.ecrire(ecrit(0), '#23324A');

    let angle = 0, vitesse = 0;
    const charge = { g: 0, d: 0 };
    const placer = () => {
      const c = Math.cos(angle), s = Math.sin(angle);
      fleau.rotation.set(0, 0, angle);
      gauche.g.position.set(-BRAS * c, PIVOT.y - BRAS * s + 0.42, 0);
      droite.g.position.set(BRAS * c, PIVOT.y + BRAS * s + 0.42, 0);
    };
    placer();

    // ---------- les masses (briques colorées, étiquetées sur la face avant)
    const masseGeo = MASSES.map((m) => new THREE.BoxGeometry(m.l, m.h, m.l * 0.8));
    const masseMats = MASSES.map((m) => {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = Math.round((256 * m.h) / m.l);
      dessiner(c, m.texte, m.couleur, true);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      const face = new THREE.MeshLambertMaterial({ map: t });
      const cote = mat(m.couleur);
      return [cote, cote, cote, cote, face, cote];
    });
    const SLOTS = [0, -0.48, 0.48];
    const hauteurs = [0, 0, 0];
    const posees = [];
    const poserMasse = (i) => {
      const m = MASSES[i];
      let s = 0;
      for (let k = 1; k < 3; k++) if (hauteurs[k] < hauteurs[s] - 1e-6) s = k;
      const mesh = new THREE.Mesh(masseGeo[i], masseMats[i]);
      mesh.castShadow = true;
      const y = 0.04 + hauteurs[s] + m.h / 2;
      hauteurs[s] += m.h;
      mesh.position.set(SLOTS[s], y + 1.2, 0);
      droite.g.add(mesh);
      api.tween(mesh.position, { y }, 0.3, 'sortie');
      const entree={m,mesh,s,comptee:false};posees.push(entree);
      api.apres(.3,()=>{if(posees.includes(entree)){entree.comptee=true;charge.d=posees.filter(p=>p.comptee).reduce((a,p)=>a+p.m.g,0);}});
    };
    const viderMasses = () => {
      for (const p of posees) droite.g.remove(p.mesh);
      posees.length = 0;
      hauteurs.fill(0);
      charge.d = 0;
    };

    // ---------- Renardeau et le panier compagnon
    renard.groupe.position.set(-0.6, 0, 2.1);
    renard.groupe.scale.setScalar(0.85);
    renard.groupe.rotation.set(0, 0.25, 0);
    const ami = await api.objet('panier', { taille: 0.6, position: [1.2, 0, 2.3], tourne: -0.3, toucher: true });

    // ---------- déroulé
    const tirage = (() => {
      const lampion = PRODUITS.find((p) => p.modele === 'lampion');
      const autres = api.melanger(PRODUITS.filter((p) => p !== lampion)).slice(0, MANCHES - 1);
      return api.melanger([lampion, ...autres]);
    })();
    let manche = -1, juste = 0, cible = 0, total = 0, erreurs = 0, ouvert = false, reussie = false, fini = false,annulations=0;
    let produit = null;

    const exposer = () => {
      const etat = { manche, ouvert, reussie, fini, cible, total, erreurs, juste, masses: MASSES.map((m) => m.g),annulations,cagettes:cagettes.length };
      window.__balanceKilos = etat;
      window['__balance-kilos'] = etat;
    };

    const poserProduit = (p) => {
      if (produit) contenuG.remove(produit);
      const h = new THREE.Group();
      for (const [x, z] of DISPOSITIONS[p.n]) {
        const o = api.copie(p.modele);
        o.scale.setScalar(p.taille);
        o.position.set(x, 0, z);
        h.add(o);
      }
      h.scale.setScalar(0.01);
      contenuG.add(h);
      produit = h;
      api.tween(h.scale, { x: 1, y: 1, z: 1 }, 0.5, 'rebond');
    };

    const majEtiquette = () => {
      droite.etiq.ecrire(ecrit(total), total > cible ? '#C0392B' : total === cible ? '#2E8B57' : '#23324A');
    };
    const question = () => {
      const p = tirage[manche];
      return `${p.nom} : ${ecrit(cible)}${cible >= 1000 ? ` = ${milliers(cible)}${NB}g` : ''}. Équilibre la balance !`;
    };
    /** « 500 g + 200 g », ou « 6 × 100 g » quand il y a beaucoup de masses pareilles. */
    const calcul = () => {
      const parties = [];
      for (const m of [...MASSES].reverse()) {
        const c = posees.filter((p) => p.m === m).length;
        if (!c) continue;
        if (c <= 3) for (let k = 0; k < c; k++) parties.push(ecrit(m.g));
        else parties.push(`${c} × ${ecrit(m.g)}`);
      }
      return `${parties.join(' + ')} = ${ecrit(cible)}`;
    };

    const finir = () => {
      fini = true;
      ouvert = false;
      exposer();
      hud.question(null);
      hud.consigne('');
      api.boutons([]);
      api.jouer(juste >= 4 ? 'Victory_Cheer' : 'Motivational_Cheer');
      const s = juste > 1 ? 's' : '';
      api.terminer(juste >= 6 ? 3 : juste >= 4 ? 2 : 1,
        `${juste} balance${s} équilibrée${s} du premier coup sur ${MANCHES}. Retiens : 1${NB}kg = 1${NB}000${NB}g !`);
    };

    const nouvelle = () => {
      manche++;
      if (manche >= MANCHES) return finir();
      viderMasses();
      total = 0;
      erreurs = 0;
      reussie = false;
      const p = tirage[manche];
      cible = p.n * p.unite;
      charge.g = 0;
      poserProduit(p);
      api.apres(0.3, () => { charge.g = cible; });
      gauche.etiq.ecrire(ecrit(cible), '#1F5B45');
      majEtiquette();
      hud.consigne(`Manche ${manche + 1} / ${MANCHES} — pose des masses`);
      hud.question(question());
      api.dire(`${p.nom} : ${dit(cible)}. Pose des masses sur l'autre plateau.`);
      api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' });
      api.apres(0.5, () => { ouvert = true; exposer(); });
      exposer();
    };

    const reussite = () => {
      ouvert = false;
      reussie = true;
      if (erreurs === 0) hud.score(++juste);
      hud.temps((manche + 1) / MANCHES);
      const p = tirage[manche];
      hud.question(`${calcul()}. ${p.fait}`);
      api.dire(pourVoix(`Bravo, la balance est en équilibre ! ${p.fait}`));
      api.jouer(erreurs === 0 ? 'Victory_Cheer' : 'Agree_Gesture', { boucle: false, puis: 'Idle_11' });
      api.apres(0.4, () => {
        hud.bandeau('Équilibre !', '#2E8B57', 1100);
        api.etinceler(new THREE.Vector3(0, PIVOT.y + 0.6, 0.3));
        ami?.reagir(true);
      });
      api.apres(5, nouvelle);
    };

    const depassement = () => {
      ouvert = false;
      erreurs++;
      const avant = total;
      const p = tirage[manche];
      hud.bandeau('Trop lourd !', '#C0392B', 1400);
      hud.question(`${ecrit(avant)}, c'est plus que ${ecrit(cible)}. Le plateau des masses descend.`);
      api.dire(`Oh, trop lourd ! ${dit(avant)}, c'est plus que ${dit(cible)}. Le plateau des masses descend. J'enlève la dernière masse.`);
      api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
      api.apres(0.5, () => ami?.reagir(false));
      api.apres(3.4, () => {
        const d = posees.pop();
        if (d) {
          total -= d.m.g;
          hauteurs[d.s] -= d.m.h;
          charge.d -= d.m.g;
          api.tween(d.mesh.position, { y: d.mesh.position.y + 1.2 }, 0.3, 'sortie').then(() => droite.g.remove(d.mesh));
        }
        majEtiquette();
        const reste = cible - total;
        hud.question(`${p.nom} : ${ecrit(cible)}. Il manque encore ${ecrit(reste)}.`);
        api.dire(`Il manque encore ${dit(reste)}.`);
        ouvert = true;
        exposer();
      });
    };

    const ajouter = (i) => {
      if (!ouvert || fini) return;
      total += MASSES[i].g;
      poserMasse(i);
      majEtiquette();
      if (total === cible) reussite();
      else if (total > cible) depassement();
      exposer();
    };

    const annuler=()=>{if(!ouvert||fini||!posees.length)return;const d=posees.pop();total-=d.m.g;hauteurs[d.s]-=d.m.h;charge.d=posees.filter(p=>p.comptee).reduce((a,p)=>a+p.m.g,0);droite.g.remove(d.mesh);annulations++;majEtiquette();hud.question(`Masse retirée. Il manque ${ecrit(cible-total)}.`);api.dire(`Il manque ${dit(cible-total)}.`);exposer();};
    api.boutons([...MASSES.map((m, i) => ({
      html: `<span style="font-size:clamp(13px,4vw,20px)">${m.texte}</span>`,
      classe: `${m.classe} texte`.trim(),
      action: () => ajouter(i),
      touche: String(i + 1),
    })),{html:'<span style="font-size:12px">↶<br>Retirer</span>',classe:'texte violet',action:annuler,touche:'Backspace'}]);
    api.touchable(renard.groupe, () => {
      if (!ouvert) return;
      api.dire(pourVoix(`${tirage[manche].nom} : ${dit(cible)}. Sur l'autre plateau, il y a ${dit(total)}.`));
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
    });

    hud.consigne('La balance du marché');
    hud.question(IDEE);
    hud.temps(0);
    hud.score(0);
    api.dire(IDEE_VOIX);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Talk_with_Hands_Open' });
    api.apres(4.5, () => api.jouer('Idle_11'));
    exposer();
    api.apres(7, nouvelle);

    return (dt) => {
      const diff = charge.d - charge.g;
      const vise = diff === 0 ? 0 : -Math.sign(diff) * Math.min(0.24, 0.08 + Math.abs(diff) / 5000);
      vitesse += (vise - angle) * 40 * dt;
      vitesse *= Math.exp(-7 * dt);
      angle = Math.max(-0.3, Math.min(0.3, angle + vitesse * dt));
      placer();
    };
  },
};
