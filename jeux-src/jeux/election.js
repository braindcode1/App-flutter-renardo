// Jeu — La grande élection de la forêt : les vraies règles de l'élection présidentielle française (deux tours),
// avec quatre candidats imaginaires. Renardeau commente la soirée électorale ; l'enfant vote, dépouille, revote.
// Aucune personne réelle, aucun parti : les teintes des affiches sont de simples pastels pour distinguer les candidats.
import { POLICE, etiquette as etiquetteTexte } from '../textes.js';

const CANDIDATS = [
  { id: 'chouette', civ: 'Madame', nom: 'Chouette', f: true, promesse: 'une bibliothèque dans chaque arbre', couleur: '#B9A6E0' },
  { id: 'castor', civ: 'Monsieur', nom: 'Castor', f: false, promesse: 'un pont sur chaque rivière', couleur: '#7CC6C0' },
  { id: 'herisson', civ: 'Madame', nom: 'Hérisson', f: true, promesse: 'des fleurs dans toutes les clairières', couleur: '#F4B58A' },
  { id: 'lievre', civ: 'Monsieur', nom: 'Lièvre', f: false, promesse: 'une grande course tous les dimanches', couleur: '#F0D878' },
];
const AUTRES = 12, TOTAL = AUTRES + 1, MAJORITE = Math.floor(TOTAL / 2) + 1; // 13 électeurs, il faut 7 voix

const compter = (ids, votes) => ids.map((id) => votes.filter((v) => v === id).length);
/**
 * Les 12 autres électeurs du premier tour, tirés au hasard. Avec le vote de l'enfant : personne n'a plus de la moitié
 * des voix, pas d'égalité pour la deuxième place, et chaque candidat a au moins une voix.
 */
export function tirerPremierTour(vote, ids, alea = Math.random) {
  for (let essai = 0; essai < 5000; essai++) {
    const poids = ids.map(() => 1 + alea() * 2.5);
    const somme = poids.reduce((a, b) => a + b, 0);
    const autres = Array.from({ length: AUTRES }, () => {
      let r = alea() * somme, i = 0;
      while (i < ids.length - 1 && (r -= poids[i]) > 0) i++;
      return ids[i];
    });
    const n = compter(ids, [...autres, vote]).sort((a, b) => b - a);
    if (n[0] < MAJORITE && n[1] > n[2] && n[3] >= 1) return autres;
  }
  // secours (jamais atteint en pratique) : 5, 4, 2, 2 avec le vote de l'enfant
  const plan = [5, 4, 2, 2].map((n, i) => n - (ids[i] === vote ? 1 : 0));
  return ids.flatMap((id, i) => Array(plan[i]).fill(id));
}
/**
 * Second tour : ceux qui avaient choisi un finaliste gardent leur choix, les autres choisissent au hasard.
 * 13 voix pour deux candidats : pas d'égalité possible. Le gagnant a 7 ou 8 voix (les barres tiennent à l'écran).
 */
export function tirerSecondTour(vote, autres1, finalistes, alea = Math.random) {
  let autres = [];
  for (let essai = 0; essai < 5000; essai++) {
    autres = autres1.map((v) => (finalistes.includes(v) ? v : finalistes[alea() < 0.5 ? 0 : 1]));
    if (Math.max(...compter(finalistes, [...autres, vote])) <= 8) break;
  }
  return autres;
}

export default {
  id: 'election',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    const candidats = CANDIDATS.map((c) => ({ ...c, voix: 0 }));
    const ids = candidats.map((c) => c.id);
    const parId = (id) => candidats.find((c) => c.id === id);
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const mat = (couleur) => new THREE.MeshLambertMaterial({ color: couleur });
    const boite = (l, h, p, couleur) => new THREE.Mesh(new THREE.BoxGeometry(l, h, p), mat(couleur));

    api.foret(false);
    // Maison commune de la forêt : parquet, montants en bois, frise
    // tricolore neutre. Des décors non interactifs pour les six étapes.
    const plancher=new THREE.Mesh(new THREE.PlaneGeometry(18,18),mat('#c5a77f'));
    plancher.rotation.x=-Math.PI/2;plancher.position.y=.018;plancher.receiveShadow=true;scene.add(plancher);
    for(let i=0;i<18;i++){const joint=boite(.025,.012,16,'#a68862');joint.position.set(i-8.5,.025,0);scene.add(joint);}
    const mur=boite(15,8.2,.22,'#f1e7d2');mur.position.set(0,4.1,-3.8);scene.add(mur);
    for(const x of [-4.7,4.7]){const montant=boite(.36,8,.35,'#b58b5e');montant.position.set(x,4,-3.55);scene.add(montant);}
    const poutre=boite(15,.32,.5,'#b58b5e');poutre.position.set(0,7.9,-3.5);scene.add(poutre);
    for(const [j,c] of ['#2864b7','#fff8ec','#c0392b'].entries()){
      const bande=boite(.46,.20,.08,c);bande.position.set(-.46+j*.46,7.53,-3.4);scene.add(bande);
    }
    // Caméra horizontale : la « scène » (affiches, isoloir, urne, tableau) est à z = 0, en haut de l'écran ;
    // Renardeau et ce que l'enfant tient en main sont devant, à z = 6, en bas de l'écran.
    api.cadrer({ debout: [[0, 3.4, 12], [0, 3.4, 0]], couche: [[0, 3.6, 13.5], [0, 3.4, 0]] });
    renard.groupe.position.set(-1.05, 0, 6);
    renard.groupe.scale.setScalar(1);
    renard.groupe.rotation.y = 0.2;
    api.jouer('Idle_11');
    await Promise.race([document.fonts.load('800 40px Baloo2').catch(() => {}), new Promise((r) => setTimeout(r, 1500))]);

    // ---------- textes écrits dans un canvas → texture (textes.js)
    const etiquette = (lignes, l, h, options) => etiquetteTexte(THREE, lignes, l, h, options);

    // ---------- portraits : image du serveur local ; en secours, la teinte du candidat et son initiale
    const chargeur = new THREE.TextureLoader();
    for (const c of candidats) {
      const cv = document.createElement('canvas');
      cv.width = cv.height = 256;
      const x = cv.getContext('2d');
      x.fillStyle = c.couleur;
      x.fillRect(0, 0, 256, 256);
      x.fillStyle = '#FFF8EC';
      x.font = `800 170px ${POLICE}`;
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillText(c.nom[0], 128, 140);
      const secours = new THREE.CanvasTexture(cv);
      secours.colorSpace = THREE.SRGBColorSpace;
      c.portrait = new THREE.MeshBasicMaterial({ map: secours });
      chargeur.load(`/images/candidat-${c.id}.webp`, (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        c.portrait.map = t;
        c.portrait.needsUpdate = true;
      }, undefined, () => {});
    }
    const portrait = (c, cote) => new THREE.Mesh(new THREE.PlaneGeometry(cote, cote), c.portrait);

    // ---------- scène 1 : le panneau d'affichage et ses quatre affiches
    const panneau = new THREE.Group();
    const bois = boite(5.9, 6.05, 0.1, '#C99A5B');
    bois.position.set(0, 3.82, -0.12);
    panneau.add(bois);
    for (const x of [-2.4, 2.4]) { const pied = boite(0.22, 0.9, 0.14, '#8A5A33'); pied.position.set(x, 0.45, -0.12); panneau.add(pied); }
    const PLACES = [[-1.46, 5.32], [1.46, 5.32], [-1.46, 2.32], [1.46, 2.32]];
    candidats.forEach((c, i) => {
      const g = new THREE.Group();
      c.cadre = boite(2.9, 2.98, 0.05, '#F2B33D');
      c.cadre.position.z = -0.03;
      c.cadre.visible = false;
      const fond = boite(2.7, 2.78, 0.08, c.couleur);
      const p = portrait(c, 1.98);
      p.position.set(0, 0.3, 0.05);
      const nom = etiquette(`${c.civ} ${c.nom}`, 2.5, 0.5, { fond: '#FFF8EC' });
      nom.position.set(0, -1.05, 0.05);
      g.add(c.cadre, fond, p, nom);
      g.position.set(PLACES[i][0], PLACES[i][1], 0);
      c.affiche = g;
      panneau.add(g);
    });
    const plaque = etiquette('', 4.6, 0.72, { fond: '#F2B33D' });
    plaque.position.set(0, 1.5, 0.05);
    plaque.visible = false;
    panneau.add(plaque);
    scene.add(panneau);

    // ---------- scène 2 : l'isoloir (trois cloisons, une tablette, un rideau en deux pans)
    const isoloir = new THREE.Group();
    const fondIso = boite(4.7, 5.7, 0.1, '#F3E6CC'); fondIso.position.set(0, 3.65, -0.6);
    isoloir.add(fondIso);
    for (const x of [-2.35, 2.35]) { const cl = boite(0.1, 5.7, 1.25, '#D9C7A3'); cl.position.set(x, 3.65, 0); isoloir.add(cl); }
    const tablette = boite(4.5, 0.14, 0.95, '#C99A5B'); tablette.position.set(0, 2.5, -0.1);
    const pile = boite(1.1, 0.3, 0.6, '#E8D3A2'); pile.position.set(0, 2.72, -0.05);
    const secret = etiquette(['Le vote', 'est secret'], 2.0, 1.05, { fond: '#FFFFFF' }); secret.position.set(0, 4.75, -0.54);
    const tringle = boite(5.1, 0.1, 0.1, '#23324A'); tringle.position.set(0, 6.5, 0.65);
    isoloir.add(tablette, pile, secret, tringle);
    const rideaux = [-1, 1].map((cote) => {
      const g = new THREE.Group();
      for (let i = 0; i < 5; i++) { const pan = boite(0.27, 5.55, 0.08, i % 2 ? '#7754BC' : '#6646A8'); pan.position.x = -cote * (0.13 + i * 0.25); g.add(pan); }
      g.position.set(cote * 2.42, 3.72, 0.65);
      g.scale.x = 0.3;
      isoloir.add(g);
      return g;
    });
    isoloir.visible = false;
    scene.add(isoloir);

    // ---------- scène 3 : la table du bureau de vote et l'urne transparente
    const bureau = new THREE.Group();
    const plateau = boite(4.4, 0.2, 2.2, '#C99A5B'); plateau.position.y = 1.4;
    const nappe = boite(4.4, 1.3, 0.06, '#1F5B45'); nappe.position.set(0, 0.75, 1.1);
    const titreBureau = etiquette('Bureau de vote', 3.2, 0.6, { couleur: '#FFF8EC' }); titreBureau.position.set(0, 0.8, 1.14);
    bureau.add(plateau, nappe, titreBureau);
    bureau.visible = false;
    scene.add(bureau);

    const urne = new THREE.Group();
    const verreG = new THREE.BoxGeometry(3, 2.3, 1.8);
    const verre = new THREE.Mesh(verreG, new THREE.MeshBasicMaterial({ color: '#DDF3FF', transparent: true, opacity: 0.28, depthWrite: false }));
    verre.position.y = 1.15;
    verre.renderOrder = 2;
    const aretes = new THREE.LineSegments(new THREE.EdgesGeometry(verreG), new THREE.LineBasicMaterial({ color: '#23324A' }));
    aretes.position.y = 1.15;
    const socle = boite(3.2, 0.12, 2, '#23324A'); socle.position.y = 0.02;
    const couvercle = boite(3.2, 0.18, 2, '#F2B33D'); couvercle.position.y = 2.39;
    const fente = boite(1.5, 0.03, 0.28, '#23324A'); fente.position.y = 2.49;
    urne.add(socle, verre, aretes, couvercle, fente);
    const formeRabat = new THREE.Shape();
    formeRabat.moveTo(-0.7, 0); formeRabat.lineTo(0.7, 0); formeRabat.lineTo(0, -0.5); formeRabat.closePath();
    const rabatG = new THREE.ShapeGeometry(formeRabat);
    const matRabat = new THREE.MeshLambertMaterial({ color: '#D9BF86', side: THREE.DoubleSide });
    /** Enveloppe en papier (1,4 m × 0,9 m), rabat mobile. */
    const faireEnveloppe = () => {
      const g = new THREE.Group();
      g.add(boite(1.4, 0.9, 0.04, '#F3E3BC'));
      const rabat = new THREE.Mesh(rabatG, matRabat);
      rabat.position.set(0, 0.45, 0.03);
      g.add(rabat);
      g.userData.rabat = rabat;
      return g;
    };
    const dedans = Array.from({ length: TOTAL }, (_, i) => {
      const e = boite(1.0, 0.07, 0.62, i % 2 ? '#E8D3A2' : '#DCC48E');
      e.position.set(((i * 7) % 5 - 2) * 0.36, 0.14 + i * 0.11, ((i * 3) % 3 - 1) * 0.3);
      e.rotation.y = ((i * 37) % 10 - 5) * 0.12;
      e.rotation.z = ((i * 13) % 7 - 3) * 0.04;
      e.visible = false;
      urne.add(e);
      return e;
    });
    let dansUrne = 0;
    const ECH_SCENE = 1.25, URNE_SCENE = V(0, 1.5 * ECH_SCENE, 0), FENTE = 4 * ECH_SCENE, URNE_MAIN = V(0.78, 0.08, 6), ECH_MAIN = 0.36;
    urne.position.copy(URNE_SCENE);
    urne.visible = false;
    scene.add(urne);

    // ---------- scène 4 : le tableau des résultats (une colonne par candidat : vignette + barre qui monte)
    const tableau = new THREE.Group();
    const BASE = 2.45, UNITE = 0.45, COLONNES = [-2.3, -0.77, 0.77, 2.3];
    const barreG = new THREE.BoxGeometry(1, 1, 0.6).translate(0, 0.5, 0);
    candidats.forEach((c, i) => {
      const g = new THREE.Group();
      c.cadreCol = boite(1.58, 1.9, 0.05, '#F2B33D'); c.cadreCol.position.set(0, 1.5, -0.03); c.cadreCol.visible = false;
      const fond = boite(1.42, 1.74, 0.08, c.couleur); fond.position.y = 1.5;
      const p = portrait(c, 1.2); p.position.set(0, 1.7, 0.05);
      const nom = etiquette(c.nom, 1.3, 0.38, { fond: '#FFF8EC' }); nom.position.set(0, 0.86, 0.05);
      c.barre = new THREE.Mesh(barreG, mat(c.couleur)); c.barre.position.y = BASE; c.barre.scale.y = 0.001; c.barre.visible = false;
      c.nombre = etiquette('0', 0.9, 0.5); c.nombre.position.set(0, BASE + 0.3, 0.1);
      g.add(c.cadreCol, fond, p, nom, c.barre, c.nombre);
      g.position.x = COLONNES[i];
      c.colonne = g;
      tableau.add(g);
    });
    const fondTableau = boite(6.2, 6.5, 0.1, '#FFF8EC');
    fondTableau.position.set(0, 3.7, -0.4);
    tableau.add(fondTableau);
    for (const x of [-2.4, 2.4]) { const pied = boite(0.22, 0.6, 0.14, '#8A5A33'); pied.position.set(x, 0.3, -0.4); tableau.add(pied); }
    const ligne = new THREE.Group();
    const trait = new THREE.Mesh(new THREE.BoxGeometry(6, 0.06, 0.06), new THREE.MeshBasicMaterial({ color: '#E8731A' }));
    const texteLigne = etiquette(`${MAJORITE} voix = plus de la moitié`, 3.5, 0.42, { fond: '#E8731A', couleur: '#FFFFFF' });
    texteLigne.position.set(0, 0.3, 0.1);
    ligne.add(trait, texteLigne);
    ligne.position.set(0, BASE + MAJORITE * UNITE, 0.4);
    ligne.visible = false;
    tableau.add(ligne);
    tableau.visible = false;
    scene.add(tableau);
    const voixDe = (c, n) => {
      c.voix = n;
      c.barre.visible = n > 0;
      api.tween(c.barre.scale, { y: Math.max(0.001, n * UNITE) }, 0.3, 'rebond');
      c.nombre.userData.ecrire(String(n));
      api.tween(c.nombre.position, { y: BASE + n * UNITE + 0.3 }, 0.3, 'rebond');
    };

    // ---------- ce que l'enfant tient en main (devant, à droite de Renardeau)
    const MAIN = 0.78, ZM = 6;
    const faireSigne = (texte) => {
      const g = new THREE.Group();
      g.add(boite(1.5, 0.62, 0.1, '#E8731A'));
      const t = etiquette(texte, 1.4, 0.48, { couleur: '#FFFFFF' });
      t.position.z = 0.06;
      g.add(t);
      g.visible = false;
      scene.add(g);
      return g;
    };
    const signeVoter = faireSigne('Aller voter  ▸');
    signeVoter.position.set(MAIN, 1.05, ZM);
    const signeIsoloir = faireSigne('Isoloir  ▸');
    signeIsoloir.position.set(MAIN, 1.62, ZM);
    const bulletin = new THREE.Group();
    bulletin.add(new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.86, 0.02), new THREE.MeshBasicMaterial({ color: '#FFFFFF' })));
    const bordBulletin = boite(1.4, 0.92, 0.01, '#23324A');
    bordBulletin.position.z = -0.01;
    bulletin.add(bordBulletin);
    const imageBulletin = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.56), candidats[0].portrait);
    imageBulletin.position.set(-0.34, 0, 0.02);
    const nomBulletin = etiquette(['', ''], 0.7, 0.62);
    nomBulletin.position.set(0.29, 0, 0.02);
    bulletin.add(imageBulletin, nomBulletin);
    bulletin.visible = false;
    scene.add(bulletin);
    const ecrireBulletin = (c) => { imageBulletin.material = c.portrait; nomBulletin.userData.ecrire([c.civ, c.nom]); };
    const enveloppe = faireEnveloppe();
    enveloppe.visible = false;
    scene.add(enveloppe);
    const petites = Array.from({ length: 6 }, () => { const e = faireEnveloppe(); e.visible = false; scene.add(e); return e; });
    let iPetite = 0;
    const petite = () => petites[iPetite++ % petites.length];

    // ---------- animations maison : vols en cloche, apparitions, confettis
    const vols = [];
    const voler = (o, vers, duree = 0.5, arc = 0.8, echelle = null) => new Promise((ok) => {
      vols.push({ o, de: o.position.clone(), vers: vers.clone(), e0: o.scale.x, e1: echelle === null ? o.scale.x : echelle, arc, duree, t: 0, ok });
    });
    const montrer = (g, e = 1) => { g.visible = true; g.scale.setScalar(0.01); return api.tween(g.scale, { x: e, y: e, z: e }, 0.4, 'rebond'); };
    const cacher = async (g) => {
      if (!g.visible) return;
      await api.tween(g.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.22, 'entreeSortie');
      g.visible = false;
    };
    const COULEURS = ['#E8731A', '#2E8B57', '#2864B7', '#7754BC', '#F2B33D', '#C0392B'];
    const confettis = [];
    let fete = false;
    const lancerConfettis = () => {
      fete = true;
      const g = new THREE.PlaneGeometry(0.16, 0.24);
      for (let i = 0; i < 70; i++) {
        const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: COULEURS[i % COULEURS.length], side: THREE.DoubleSide }));
        m.position.set((Math.random() - 0.5) * 7, 7.5 + Math.random() * 6, 0.6 + Math.random() * 4.5);
        scene.add(m);
        confettis.push({ m, v: 1.6 + Math.random() * 1.8, r: 2 + Math.random() * 5, p: Math.random() * 6 });
      }
    };

    // ---------- la voix du commentateur
    const PAROLE = ['Talk_with_Hands_Open', 'Talk_with_Right_Hand_Open', 'Talk_with_Left_Hand_Raised'];
    let fil = 0, voix = 0;
    /** Renardeau dit la phrase (voix + cartouche) ; renvoie sa durée estimée, en secondes. */
    const dire = (texte, anim) => {
      const moi = ++voix;
      hud.question(texte);
      api.dire(texte);
      api.jouer(anim || PAROLE[moi % PAROLE.length]);
      const d = 0.6 + texte.length * 0.068;
      api.apres(d, () => { if (moi === voix && !api.etat.fini) api.jouer('Idle_11'); });
      return d;
    };
    /** Enchaîne des phrases ; une nouvelle suite (ou `couper()`) arrête celle qui est en cours. */
    const suite = async (...textes) => {
      const moi = ++fil;
      for (const t of textes) {
        if (moi !== fil) return;
        await api.attendre(dire(t));
      }
    };
    const couper = () => { fil++; };
    const reagir = (anim) => { voix++; api.jouer(anim, { boucle: false, puis: 'Idle_11' }); };

    // ---------- toucher : une seule attente à la fois (c'est aussi ce que lit le test automatique)
    let attente = null, etape = 'intro', score = 0, erreurs = 0;
    /** Attend que l'enfant touche l'une des cibles [nom, objet3D] ; renvoie le nom touché. */
    const toucher = (type, cibles, bon = []) => new Promise((ok) => {
      attente = { type, bon, cibles };
      let actif=true;
      const valider=(nom)=>{
        if(!actif)return;actif=false;
        for(const [,o2] of cibles)api.intouchable(o2);
        api.boutons([]);attente=null;ok(nom);
      };
      for (const [nom, o] of cibles) api.touchable(o,()=>valider(nom));
      // Les quatre candidats sont aussi accessibles au clavier et au doigt
      // sur les boutons, pendant le tri et le choix des finalistes.
      if(type==='tas'||type==='finalistes'){
        api.boutons(cibles.map(([nom],i)=>({html:'<span style="font-size:clamp(12px,3.8vw,18px)">'+parId(nom).nom+'</span>',classe:'texte '+['bleu','','violet','vert'][i],touche:String(i+1),action:()=>valider(nom)})));
      }
    });
    window.__election = () => ({
      fini: api.etat.fini, etape, score, erreurs, temps: api.etat.temps, decor:'maison-commune', accessibles: attente && ['tas','finalistes'].includes(attente.type)?attente.cibles.length:0,
      attend: attente ? attente.type : null,
      bon: attente ? attente.bon : [],
      cibles: attente ? attente.cibles.map(([nom, o]) => {
        const p = new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()).project(camera);
        return { nom, x: Math.round(((p.x + 1) / 2) * innerWidth), y: Math.round(((1 - p.y) / 2) * innerHeight) };
      }) : [],
      voix: Object.fromEntries(candidats.map((c) => [c.id, c.voix])),
    });

    const phrasePromesse = (c) => `${c.civ} ${c.nom} promet ${c.promesse}.`;
    const tourner = (y) => api.tween(renard.groupe.rotation, { y }, 0.35, 'entreeSortie');

    // ---------- 1. la campagne
    async function campagne() {
      etape = 'campagne';
      hud.consigne('1. La campagne');
      await api.attendre(dire("Bonsoir ! Ici Riko, en direct de la forêt : aujourd'hui, on élit le président !", 'Wave_One_Hand'));
      await suite("Voter, c'est choisir ensemble qui décide. Et chaque voix compte !");
      for (const c of candidats) {
        c.cadre.visible = true;
        api.tween(c.affiche.scale, { x: 1.06, y: 1.06 }, 0.25, 'rebond');
        await suite(phrasePromesse(c));
        c.cadre.visible = false;
        api.tween(c.affiche.scale, { x: 1, y: 1 }, 0.2);
      }
      hud.temps(0.1);
      montrer(signeVoter);
      suite('Touche une affiche pour réécouter. Ensuite, touche le bouton orange.');
      for (;;) {
        const n = await toucher('campagne', [...candidats.map((c) => [c.id, c.affiche]), ['voter', signeVoter]], ['voter']);
        for (const c of candidats) c.cadre.visible = false;
        if (n === 'voter') break;
        const c = parId(n);
        c.cadre.visible = true;
        couper();
        dire(phrasePromesse(c));
      }
      couper();
      cacher(signeVoter);
    }

    // ---------- 2 et 5. voter : bulletin, isoloir, enveloppe, urne
    async function voter(liste, court) {
      etape = court ? 'vote2' : 'vote1';
      if (court) suite(`Second tour ! ${liste[0].nom} ou ${liste[1].nom} ? Touche l'affiche de ton choix : c'est toi qui choisis.`);
      else suite("Premier tour ! Touche l'affiche du candidat que tu choisis.", "Il n'y a pas de bonne réponse : ton vote est secret, c'est toi qui choisis.");
      let choix = null;
      for (;;) {
        const cibles = liste.map((c) => [c.id, c.affiche]);
        if (choix) cibles.push(['isoloir', signeIsoloir], ['bulletin', bulletin]);
        const n = await toucher(court ? 'choix2' : 'choix1', cibles, choix ? ['isoloir'] : liste.map((c) => c.id));
        if (n === 'isoloir' || n === 'bulletin') break;
        choix = parId(n);
        for (const c of liste) c.cadre.visible = c === choix;
        ecrireBulletin(choix);
        bulletin.visible = true;
        bulletin.scale.setScalar(0.5);
        panneau.updateMatrixWorld();
        choix.affiche.getWorldPosition(bulletin.position);
        bulletin.position.z = 0.4;
        await voler(bulletin, V(MAIN, 0.62, ZM), 0.5, 0.6, 1);
        if (court) break;
        if (!signeIsoloir.visible) montrer(signeIsoloir);
        couper();
        dire("Voici ton bulletin. Tu peux encore changer. Ensuite, entre dans l'isoloir.");
      }
      couper();
      cacher(signeIsoloir);
      await cacher(panneau);
      for (const c of liste) c.cadre.visible = false;
      // l'isoloir : le rideau se ferme, Renardeau se retourne
      montrer(isoloir);
      api.tween(bulletin.position, { y: 1.5 }, 0.4);
      enveloppe.position.set(MAIN, 0.58, ZM + 0.02);
      enveloppe.userData.rabat.rotation.x = Math.PI * 0.92;
      montrer(enveloppe);
      await api.attendre(0.45);
      for (const r of rideaux) api.tween(r.scale, { x: 1 }, 0.5, 'entreeSortie');
      tourner(Math.PI);
      if (court) {
        dire("Isoloir, enveloppe : ton vote reste secret.");
        await api.attendre(1.2);
      } else {
        suite('Le rideau est fermé : personne ne voit ton choix. Même moi, je ne regarde pas !', "Touche ton bulletin pour le glisser dans l'enveloppe.");
        await api.attendre(0.6);
        await toucher('bulletin', [['bulletin', bulletin], ['enveloppe', enveloppe]], ['bulletin']);
        couper();
      }
      bulletin.position.z = ZM - 0.02;
      await api.tween(bulletin.position, { y: 0.58 }, 0.4, 'entreeSortie');
      bulletin.visible = false;
      await api.tween(enveloppe.userData.rabat.rotation, { x: 0 }, 0.3, 'entreeSortie');
      api.etinceler(V(MAIN, 0.9, ZM));
      if (court) await api.attendre(1.6);
      else await api.attendre(dire("Bien caché ! Maintenant, glisse ton enveloppe dans l'urne.", 'Agree_Gesture'));
      for (const r of rideaux) api.tween(r.scale, { x: 0.3 }, 0.4, 'entreeSortie');
      tourner(0.2);
      await api.attendre(0.4);
      await cacher(isoloir);
      // l'urne
      montrer(bureau, ECH_SCENE);
      urne.position.copy(URNE_SCENE);
      montrer(urne, ECH_SCENE);
      api.tween(enveloppe.position, { y: 1.0 }, 0.4);
      if (court) dire("Glisse ton enveloppe dans l'urne : touche l'urne.");
      else hud.question("Touche l'urne pour y glisser ton enveloppe.");
      await api.attendre(0.45);
      await toucher(court ? 'urne2' : 'urne1', [['urne', urne], ['enveloppe', enveloppe]], ['urne']);
      await voler(enveloppe, V(0, FENTE + 0.3, 0), 0.6, 1.2, 1);
      await api.tween(enveloppe.position, { y: FENTE - 0.9 }, 0.18, 'lineaire');
      enveloppe.visible = false;
      dedans[dansUrne++].visible = true;
      api.etinceler(V(0, FENTE + 0.2, 0.5));
      hud.bandeau('A voté !', '#2E8B57', 1400);
      await api.attendre(dire('A voté !', 'Motivational_Cheer') + 0.5);
      return choix;
    }

    /** Les 12 autres électeurs : leurs enveloppes arrivent des deux côtés et tombent dans l'urne. */
    async function autresVotent(...phrases) {
      const parole = suite(...phrases);
      for (let i = 0; i < AUTRES; i++) {
        const e = petite();
        const cote = i % 2 ? 1 : -1;
        e.userData.rabat.rotation.x = 0;
        e.position.set(cote * 4.4, 3.4 + ((i * 5) % 4) * 0.8, 0.3);
        e.scale.setScalar(0.6);
        e.visible = true;
        voler(e, V(0, FENTE + 0.3, 0), 0.5, 1, 0.6).then(() => {
          e.visible = false;
          dedans[dansUrne++].visible = true;
          hud.consigne(`${dansUrne} habitants ont voté`);
        });
        await api.attendre(0.3);
      }
      await api.attendre(0.6);
      await parole;
    }

    /** L'urne quitte la table et vient devant, à côté de Renardeau ; le tableau des résultats apparaît. */
    async function ouvrirTableau(colonnes) {
      for (const c of candidats) {
        c.colonne.visible = colonnes.includes(c);
        c.cadreCol.visible = false;
        if (colonnes.includes(c)) c.colonne.position.x = colonnes.length === 2 ? [-1.15, 1.15][colonnes.indexOf(c)] : COLONNES[candidats.indexOf(c)];
        c.voix = 0;
        c.barre.visible = false;
        c.barre.scale.y = 0.001;
        c.nombre.userData.ecrire('0');
        c.nombre.position.y = BASE + 0.3;
      }
      cacher(bureau);
      api.tween(urne.scale, { x: ECH_MAIN, y: ECH_MAIN, z: ECH_MAIN }, 0.6, 'entreeSortie');
      await api.tween(urne.position, { x: URNE_MAIN.x, y: URNE_MAIN.y, z: URNE_MAIN.z }, 0.6, 'entreeSortie');
      await montrer(tableau);
    }
    const hautUrne = () => V(MAIN, URNE_MAIN.y + 2.5 * ECH_MAIN, ZM);

    // ---------- 3. le dépouillement du premier tour : l'enfant range chaque bulletin
    async function depouiller(votes) {
      etape = 'depouillement';
      hud.consigne('3. Le dépouillement');
      await ouvrirTableau(candidats);
      await suite("Le vote est fini. On ouvre l'urne et on compte les voix : c'est le dépouillement !", 'Je lis chaque bulletin. Toi, touche le bon candidat pour le ranger !');
      let avant = null;
      for (let i = 0; i < votes.length; i++) {
        const c = parId(votes[i]);
        dedans[--dansUrne].visible = false;
        const e = petite();
        e.userData.rabat.rotation.x = 0;
        e.position.copy(hautUrne());
        e.scale.setScalar(0.3);
        e.visible = true;
        await voler(e, V(MAIN, 1.52, ZM), 0.3, 0.1, 0.8);
        e.visible = false;
        ecrireBulletin(c);
        bulletin.position.set(MAIN, 1.52, ZM);
        await montrer(bulletin);
        const texte = `${avant === c ? 'Encore ' : ''}${c.civ} ${c.nom} !`;
        voix++;
        api.dire(texte);
        api.jouer(PAROLE[i % PAROLE.length]);
        hud.consigne(`3. Dépouillement · ${i} / ${votes.length} classés`);
        hud.question(`Bulletin ${i + 1} sur ${votes.length} : ${c.civ} ${c.nom}`);
        avant = c;
        const n = await toucher('tas', candidats.map((k) => [k.id, k.colonne]), [c.id]);
        if (n === c.id) {
          hud.score(++score);
          reagir('Agree_Gesture');
          hud.bandeau('Bien rangé !', '#2E8B57', 600);
        } else {
          erreurs++;
          hud.bandeau(`C'était pour ${c.nom}`, '#C0392B', 1500);
          reagir('Confused_Scratch');
          const t = `Ce bulletin était pour ${c.civ} ${c.nom}. Je le range au bon endroit : le compte reste juste.`;
          hud.question(t);
          api.dire(t);
          await api.attendre(0.6 + t.length * 0.068);
        }
        await voler(bulletin, V(c.colonne.position.x, BASE + c.voix * UNITE + 0.2, 0.5), 0.42, 0.5, 0.45);
        bulletin.visible = false;
        voixDe(c, c.voix + 1);
        api.etinceler(V(c.colonne.position.x, BASE + c.voix * UNITE, 0.5), n === c.id ? '#F2B33D' : '#C0392B');
        hud.temps(0.3 + (0.35 * (i + 1)) / votes.length);
      }
      api.jouer('Idle_11');
      await api.attendre(0.4);
    }

    // ---------- 4. personne n'a plus de la moitié des voix : qui va au second tour ?
    async function expliquer() {
      etape = 'explication';
      hud.consigne('4. Qui va au second tour ?');
      cacher(urne);
      montrer(ligne);
      const tries = [...candidats].sort((a, b) => b.voix - a.voix);
      const finalistes = tries.slice(0, 2);
      await suite(`${TOTAL} voix en tout. Pour gagner, il faut plus de la moitié des voix : au moins ${MAJORITE}.`, `Personne n'a ${MAJORITE} voix : il faut un second tour, entre les deux premiers !`);
      suite('Touche les deux candidats qui ont le plus de voix.');
      const trouves = [];
      let fautes = 0;
      while (trouves.length < 2) {
        const restants = candidats.filter((c) => !trouves.includes(c));
        const n = await toucher('finalistes', restants.map((c) => [c.id, c.colonne]), finalistes.filter((c) => !trouves.includes(c)).map((c) => c.id));
        const c = parId(n);
        couper();
        if (finalistes.includes(c)) {
          trouves.push(c);
          c.cadreCol.visible = true;
          reagir('Agree_Gesture');
          hud.bandeau(`${c.nom} : ${c.voix} voix`, '#2E8B57', 900);
          api.etinceler(V(c.colonne.position.x, BASE + c.voix * UNITE, 0.5));
        } else {
          fautes++;
          reagir('Confused_Scratch');
          const t = `${c.civ} ${c.nom} n'a ${c.voix === 1 ? "qu'une" : `que ${c.voix}`} voix. Cherche les deux barres les plus hautes.`;
          hud.question(t);
          api.dire(t);
          if (fautes >= 2) for (const f of finalistes) if (!trouves.includes(f)) { f.cadreCol.visible = true; }
        }
      }
      await api.attendre(0.7);
      await suite(`${finalistes[0].civ} ${finalistes[0].nom} et ${finalistes[1].civ} ${finalistes[1].nom} vont au second tour !`);
      hud.bandeau('Deux semaines plus tard…', '#7754BC', 1800);
      await suite('En France, le second tour a lieu deux semaines plus tard.');
      // les finalistes dans l'ordre des affiches (pas dans l'ordre des voix)
      return candidats.filter((c) => finalistes.includes(c));
    }

    // ---------- 5. le second tour : dépouillement automatique
    async function compterSecondTour(finalistes, votes) {
      etape = 'depouillement2';
      await ouvrirTableau(finalistes);
      ligne.visible = true;
      ligne.scale.setScalar(1);
      dire("On ouvre l'urne et on recompte !");
      await api.attendre(1.2);
      for (let i = 0; i < votes.length; i++) {
        const c = parId(votes[i]);
        dedans[--dansUrne].visible = false;
        const e = petite();
        e.userData.rabat.rotation.x = 0;
        e.position.copy(hautUrne());
        e.scale.setScalar(0.3);
        e.visible = true;
        voler(e, V(c.colonne.position.x, BASE + c.voix * UNITE + 0.2, 0.5), 0.36, 0.8, 0.4).then(() => {
          e.visible = false;
          voixDe(c, c.voix + 1);
        });
        hud.temps(0.8 + (0.15 * (i + 1)) / votes.length);
        await api.attendre(0.42);
      }
      await api.attendre(0.7);
    }

    // ---------- 6. le résultat
    async function resultat(finalistes) {
      etape = 'resultat';
      hud.consigne('6. Le résultat');
      cacher(urne);
      const [gagnant, perdant] = [...finalistes].sort((a, b) => b.voix - a.voix);
      gagnant.cadreCol.visible = true;
      api.etinceler(V(gagnant.colonne.position.x, BASE + gagnant.voix * UNITE, 0.5));
      const elu = gagnant.f ? 'élue présidente' : 'élu président';
      await api.attendre(dire(`${gagnant.voix} voix sur ${TOTAL} : plus de la moitié ! ${gagnant.civ} ${gagnant.nom} est ${elu} de la forêt !`, 'Victory_Cheer'));
      await cacher(tableau);
      for (const c of candidats) c.affiche.visible = c === gagnant;
      gagnant.affiche.position.set(0, 4.25, 0);
      gagnant.affiche.scale.setScalar(1.3);
      gagnant.cadre.visible = true;
      plaque.userData.ecrire(`${gagnant.f ? 'Présidente' : 'Président'} de la forêt`);
      plaque.position.y = 1.5;
      plaque.visible = true;
      montrer(panneau);
      lancerConfettis();
      for (const [x, y, coul] of [[-2, 5.5, '#F2B33D'], [2, 5, '#E8731A'], [0, 6.3, '#7754BC'], [-1.5, 3, '#2E8B57'], [1.6, 3.2, '#2864B7']]) {
        api.etinceler(V(x, y, 1), coul);
        await api.attendre(0.25);
      }
      api.jouer('Hop_with_Arms_Raised');
      await api.attendre(dire(`${perdant.civ} ${perdant.nom} et les autres candidats lui disent bravo. Dans 5 ans, on votera de nouveau !`, 'Hop_with_Arms_Raised'));
      hud.temps(1);
      api.jouer('Victory_Cheer');
      const etoiles = erreurs <= 1 ? 3 : erreurs <= 4 ? 2 : 1;
      api.terminer(etoiles, `Tu as bien rangé ${score} bulletin${score > 1 ? 's' : ''} sur ${TOTAL}. Voter, c'est choisir ensemble qui décide : chaque voix compte !`);
    }

    async function partie() {
      hud.temps(0.02);
      await campagne();
      etape = 'faits';
      hud.consigne('2. Le premier tour');
      hud.temps(0.14);
      await suite('En France, le président de la République est élu pour 5 ans.', 'Qui vote ? Tous les citoyens de 18 ans ou plus, inscrits sur les listes électorales.');
      const vote1 = await voter(candidats, false);
      hud.temps(0.24);
      const autres1 = tirerPremierTour(vote1.id, ids);
      await autresVotent(`À leur tour, ${AUTRES} habitants de la forêt votent.`, 'Chaque personne a une seule voix, et toutes les voix comptent pareil.');
      hud.temps(0.3);
      await depouiller(api.melanger([...autres1, vote1.id]));
      const finalistes = await expliquer();
      hud.temps(0.7);
      // le second tour : il ne reste que deux affiches
      hud.consigne('5. Le second tour');
      await cacher(tableau);
      ligne.visible = false;
      for (const c of candidats) c.affiche.visible = finalistes.includes(c);
      finalistes.forEach((c, i) => c.affiche.position.set(i ? 1.46 : -1.46, 3.6, 0));
      plaque.userData.ecrire('Second tour');
      plaque.position.y = 5.95;
      plaque.visible = true;
      await montrer(panneau);
      const vote2 = await voter(finalistes, true);
      hud.temps(0.78);
      const autres2 = tirerSecondTour(vote2.id, autres1, finalistes.map((c) => c.id));
      await autresVotent('Tous les habitants de la forêt revotent, eux aussi.');
      hud.consigne('5. Le second tour : on compte');
      await compterSecondTour(finalistes, api.melanger([...autres2, vote2.id]));
      await resultat(finalistes);
    }
    partie().catch((e) => console.error(`election : ${(e && e.stack) || e}`));

    let t = 0;
    return (dt) => {
      t += dt;
      for (let i = vols.length - 1; i >= 0; i--) {
        const v = vols[i];
        v.t += dt / v.duree;
        const k = Math.min(1, v.t), kk = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
        v.o.position.lerpVectors(v.de, v.vers, kk);
        v.o.position.y += Math.sin(k * Math.PI) * v.arc;
        v.o.scale.setScalar(v.e0 + (v.e1 - v.e0) * kk);
        if (k >= 1) { vols.splice(i, 1); v.ok(); }
      }
      // les signes à toucher se balancent doucement
      signeVoter.rotation.z = Math.sin(t * 3) * 0.04;
      signeIsoloir.rotation.z = Math.sin(t * 3) * 0.04;
      if (fete) {
        for (const c of confettis) {
          c.m.position.y -= c.v * dt;
          c.m.position.x += Math.sin(t * 2 + c.p) * dt * 0.5;
          c.m.rotation.x += c.r * dt;
          c.m.rotation.z += c.r * 0.6 * dt;
          if (c.m.position.y < 0) c.m.position.y = 8 + Math.random() * 3;
        }
      }
    };
  },
};
