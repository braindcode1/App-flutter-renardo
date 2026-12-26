import { decorApprentissage } from '../decor-apprentissages-studio.js';
// jeux/puzzle-images.js
// Jeu — Le puzzle des images (technologie, après la leçon « L'ordinateur et ses parties »).
// Une image dessinée en code est coupée en carrés mélangés. L'enfant touche deux carrés pour les échanger,
// jusqu'à refaire l'image du modèle. Trois images : 2 × 2, puis 3 × 3, puis une image en gros points de couleur,
// comme la voit un ordinateur. Pas de chrono, pas de vies. Tout est dessiné en code (aucune image externe).
const IDEE = 'Pour un ordinateur, une image est faite de petits points de couleur.';
const ORANGE = '#E8731A', VERT = '#2E8B57', BLEU = '#2864B7', OR = '#F2B33D', ROUGE = '#C0392B', SAPIN = '#1F5B45', CREME = '#FFF8EC';
const T = 768; // taille du dessin source

// ---------- les trois images (formes simples, ni personnage ni animal)
function ciel(g, haut, bas) {
  const d = g.createLinearGradient(0, 0, 0, T);
  d.addColorStop(0, haut);
  d.addColorStop(1, bas);
  g.fillStyle = d;
  g.fillRect(0, 0, T, T);
}
function nuage(g, x, y, r) {
  g.fillStyle = '#FFFFFF';
  for (const [dx, dy, k] of [[0, 0, 1], [r * 0.9, r * 0.15, 0.8], [-r * 0.9, r * 0.2, 0.75], [r * 0.4, -r * 0.45, 0.8]]) {
    g.beginPath(); g.arc(x + dx, y + dy, r * k, 0, Math.PI * 2); g.fill();
  }
}
function soleil(g, x, y, r) {
  g.strokeStyle = OR; g.lineWidth = 14; g.lineCap = 'round';
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2;
    g.beginPath(); g.moveTo(x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r * 1.3); g.lineTo(x + Math.cos(a) * r * 1.7, y + Math.sin(a) * r * 1.7); g.stroke();
  }
  g.fillStyle = OR; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
}
function maison(g) {
  ciel(g, '#7FC4F0', '#D6EEFB');
  soleil(g, 610, 140, 70);
  nuage(g, 170, 130, 55);
  g.fillStyle = '#5DAE4B'; g.fillRect(0, 560, T, 208);
  g.fillStyle = '#4A9A3C'; g.beginPath(); g.ellipse(160, 600, 260, 70, 0, 0, Math.PI * 2); g.fill();
  // la maison
  g.fillStyle = '#F4D9A6'; g.fillRect(210, 360, 330, 250);
  g.fillStyle = ROUGE; g.beginPath(); g.moveTo(180, 370); g.lineTo(375, 210); g.lineTo(570, 370); g.closePath(); g.fill();
  g.fillStyle = '#8A5A33'; g.fillRect(330, 470, 90, 140);
  g.fillStyle = OR; g.beginPath(); g.arc(405, 545, 8, 0, Math.PI * 2); g.fill();
  g.fillStyle = BLEU; g.fillRect(245, 410, 70, 70); g.fillRect(440, 410, 70, 70);
  g.strokeStyle = CREME; g.lineWidth = 8; g.strokeRect(245, 410, 70, 70); g.strokeRect(440, 410, 70, 70);
  // l'arbre
  g.fillStyle = '#8A5A33'; g.fillRect(625, 420, 40, 180);
  g.fillStyle = SAPIN; g.beginPath(); g.arc(645, 380, 95, 0, Math.PI * 2); g.fill();
  g.fillStyle = ROUGE; for (const [x, y] of [[610, 350], [680, 400], [650, 320], [600, 420]]) { g.beginPath(); g.arc(x, y, 13, 0, Math.PI * 2); g.fill(); }
  // fleurs
  for (const [x, c] of [[70, ORANGE], [130, '#7754BC'], [590, ORANGE], [720, OR]]) {
    g.fillStyle = VERT; g.fillRect(x - 3, 660, 6, 50);
    g.fillStyle = c; g.beginPath(); g.arc(x, 655, 18, 0, Math.PI * 2); g.fill();
  }
}
function bateau(g) {
  ciel(g, '#F6B36B', '#FCE3C0');
  soleil(g, 150, 200, 80);
  nuage(g, 560, 120, 50);
  const mer = g.createLinearGradient(0, 470, 0, T);
  mer.addColorStop(0, '#2C86C9'); mer.addColorStop(1, '#174E8A');
  g.fillStyle = mer; g.fillRect(0, 470, T, 300);
  // la coque et les voiles
  g.fillStyle = '#8A5A33'; g.beginPath(); g.moveTo(230, 500); g.lineTo(600, 500); g.lineTo(540, 590); g.lineTo(290, 590); g.closePath(); g.fill();
  g.fillStyle = '#5E3A1E'; g.fillRect(405, 210, 16, 295);
  g.fillStyle = CREME; g.beginPath(); g.moveTo(400, 220); g.lineTo(400, 480); g.lineTo(250, 480); g.closePath(); g.fill();
  g.fillStyle = ORANGE; g.beginPath(); g.moveTo(426, 250); g.lineTo(426, 480); g.lineTo(560, 480); g.closePath(); g.fill();
  g.fillStyle = ROUGE; g.beginPath(); g.moveTo(421, 210); g.lineTo(480, 228); g.lineTo(421, 246); g.closePath(); g.fill();
  // vagues
  g.strokeStyle = '#BFE3FA'; g.lineWidth = 9; g.lineCap = 'round';
  for (const [x, y] of [[80, 640], [300, 690], [560, 650], [650, 720], [120, 730]]) {
    g.beginPath(); g.arc(x, y, 30, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
    g.beginPath(); g.arc(x + 55, y, 30, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
  }
  // une île
  g.fillStyle = '#E9C988'; g.beginPath(); g.ellipse(690, 480, 110, 32, 0, Math.PI, 0); g.fill();
  g.fillStyle = VERT; g.beginPath(); g.arc(690, 420, 40, 0, Math.PI * 2); g.fill();
}
function montgolfiere(g) {
  ciel(g, '#8FD3F5', '#E7F6FD');
  nuage(g, 150, 160, 50);
  nuage(g, 640, 300, 45);
  g.fillStyle = '#69B85A'; g.beginPath(); g.ellipse(180, 768, 330, 170, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#4A9A3C'; g.beginPath(); g.ellipse(620, 768, 300, 140, 0, 0, Math.PI * 2); g.fill();
  // le ballon à bandes
  const cx = 384, cy = 300, r = 175;
  const bandes = [ROUGE, OR, BLEU, OR, ROUGE, VERT];
  g.save(); g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.clip();
  bandes.forEach((c, k) => { g.fillStyle = c; g.fillRect(cx - r + (k * 2 * r) / bandes.length, cy - r, (2 * r) / bandes.length + 1, 2 * r); });
  g.restore();
  g.fillStyle = ROUGE; g.beginPath(); g.moveTo(cx - 120, cy + 125); g.lineTo(cx + 120, cy + 125); g.lineTo(cx + 40, cy + 230); g.lineTo(cx - 40, cy + 230); g.closePath(); g.fill();
  g.strokeStyle = '#5E3A1E'; g.lineWidth = 5;
  for (const dx of [-38, 38]) { g.beginPath(); g.moveTo(cx + dx, cy + 228); g.lineTo(cx + dx * 0.9, cy + 290); g.stroke(); }
  g.fillStyle = '#8A5A33'; g.fillRect(cx - 45, cy + 285, 90, 60);
  // des sapins
  for (const [x, y, s] of [[90, 640, 1], [660, 660, 0.9], [560, 690, 0.7]]) {
    g.fillStyle = SAPIN; g.beginPath(); g.moveTo(x, y - 110 * s); g.lineTo(x + 50 * s, y); g.lineTo(x - 50 * s, y); g.closePath(); g.fill();
  }
}

const MANCHES = [
  { n: 2, dessin: maison, titre: 'La maison', points: false },
  { n: 3, dessin: bateau, titre: 'Le bateau', points: false },
  { n: 3, dessin: montgolfiere, titre: 'La montgolfière', points: true },
];

export function nombreEchanges(o) {
 const vu=new Array(o.length).fill(false);let cycles=0;
 for(let k=0;k<o.length;k++){if(vu[k])continue;cycles++;for(let j=k;!vu[j];j=o[j])vu[j]=true;}
 return o.length-cycles;
}
export function melangePuzzle(n,melanger){
 const ids=Array.from({length:n*n},(_,i)=>i),assez=o=>n===2?o.every((p,k)=>p!==k):o.filter((p,k)=>p===k).length<=2&&nombreEchanges(o)>=5;
 for(let i=0;i<32;i++){const o=melanger(ids.slice());if(assez(o))return o;}
 return ids.slice(1).concat(ids[0]);
}
export default {
  id: 'puzzle-images',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.foret(false);
    decorApprentissage(api, 'puzzle-images');
    api.cadrer({ debout: [[0, 2.6, 10.5], [0, 2.3, 0]], couche: [[0, 2.5, 9.5], [0, 2.3, 0]] });

    const TAILLE = 3.6, CENTRE = new THREE.Vector3(0, 2.95, 0);
    // le chevalet : socle en bois derrière le puzzle
    const bois = new THREE.MeshLambertMaterial({ color: '#8a5a33' });
    const fond = new THREE.Mesh(new THREE.BoxGeometry(TAILLE + 0.3, TAILLE + 0.3, 0.12), bois);
    fond.position.set(CENTRE.x, CENTRE.y, -0.12);
    fond.receiveShadow = true;
    scene.add(fond);
    for (const x of [-1.2, 1.2]) {
      const pied = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.4, 0.14), bois);
      pied.position.set(x, 0.65, -0.2);
      pied.castShadow = true;
      scene.add(pied);
    }

    // Renardeau, petit, en bas à gauche ; un poussin compagnon à droite
    renard.groupe.position.set(-1.55, 0, 1.6);
    renard.groupe.scale.setScalar(0.62);
    renard.groupe.rotation.y = 0.35;
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    const ami = await api.animal('poussin', { taille: 0.5, position: [1.7, 0, 1.6], tourne: -0.3, toucher: true });

    // le modèle : petite image en bas, au centre
    const modele = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95), new THREE.MeshBasicMaterial({ color: '#ffffff' }));
    modele.position.set(0, 0.5, 1.2);
    const cadreModele = new THREE.Mesh(new THREE.PlaneGeometry(1.07, 1.07), new THREE.MeshBasicMaterial({ color: CREME }));
    cadreModele.position.set(0, 0.5, 1.19);
    scene.add(cadreModele, modele);

    let manche = -1, n = 0, pieces = [], ordre = [], choisi = -1, coups = 0, coupsMin = 0, enPlus = 0;
    let ouvert = false, fini = false, tour = 0, reussies = 0, indice=-1;
    const cote = () => TAILLE / n;
    const caseVers = (k) => new THREE.Vector3(CENTRE.x - TAILLE / 2 + cote() * ((k % n) + 0.5), CENTRE.y + TAILLE / 2 - cote() * (Math.floor(k / n) + 0.5), 0);

    const ecran = (v) => { const p = v.clone().project(camera); return [Math.round(((p.x + 1) / 2) * innerWidth), Math.round(((1 - p.y) / 2) * innerHeight)]; };
    const exposer = () => {
      window.__puzzle = { ouvert, fini, manche, tour, choisi, coups, correct:ordre.filter((p,k)=>p===k).length, indice, ordre: [...ordre], points: ordre.map((_, k) => ecran(caseVers(k))) };
    };

    function source(m) {
      const c = document.createElement('canvas');
      c.width = c.height = T;
      m.dessin(c.getContext('2d'));
      if (!m.points) return c;
      // l'image en gros points de couleur (24 × 24), comme les pixels d'un écran
      const petit = document.createElement('canvas');
      petit.width = petit.height = 24;
      petit.getContext('2d').drawImage(c, 0, 0, 24, 24);
      const g = c.getContext('2d');
      g.imageSmoothingEnabled = false;
      g.clearRect(0, 0, T, T);
      g.drawImage(petit, 0, 0, T, T);
      g.strokeStyle = 'rgba(35,50,74,0.18)';
      g.lineWidth = 2;
      for (let k = 1; k < 24; k++) { const p = (k * T) / 24; g.beginPath(); g.moveTo(p, 0); g.lineTo(p, T); g.moveTo(0, p); g.lineTo(T, p); g.stroke(); }
      return c;
    }
    const texture = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

    function vider() {
      for (const p of pieces) { api.intouchable(p.mesh); scene.remove(p.groupe); p.face.map?.dispose(); }
      pieces = [];
    }

    // nombre minimum d'échanges pour ranger : n² moins le nombre de cycles
    function minimum(o) { return nombreEchanges(o); }

    function marquer() {
      ordre.forEach((piece, k) => { pieces[piece].bord.material.color.set(piece === k ? VERT : CREME); });
    }

    async function lancerManche() {
      manche++;
      if (manche >= MANCHES.length) return finir();
      const m = MANCHES[manche];
      n = m.n;
      vider();
      const c = source(m);
      modele.material.map?.dispose();
      modele.material.map = texture(c);
      modele.material.needsUpdate = true;
      const s = cote();
      for (let k = 0; k < n * n; k++) {
        const morceau = document.createElement('canvas');
        morceau.width = morceau.height = 256;
        const L = T / n;
        morceau.getContext('2d').drawImage(c, (k % n) * L, Math.floor(k / n) * L, L, L, 0, 0, 256, 256);
        const face = new THREE.MeshBasicMaterial({ map: texture(morceau) });
        const tranche = new THREE.MeshLambertMaterial({ color: '#E8DCC4' });
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(s * 0.94, s * 0.94, 0.1), [tranche, tranche, tranche, tranche, face, tranche]);
        mesh.castShadow = true;
        const bord = new THREE.Mesh(new THREE.PlaneGeometry(s * 0.99, s * 0.99), new THREE.MeshBasicMaterial({ color: CREME }));
        bord.position.z = -0.06;
        const groupe = new THREE.Group();
        groupe.add(bord, mesh);
        scene.add(groupe);
        pieces.push({ groupe, mesh, face, bord });
        api.touchable(mesh, () => toucher(k));
      }
      // assez mélangé : aucune pièce à sa place pour 2 × 2 ; au plus deux pièces à leur place et 5 échanges au moins pour 3 × 3
      ordre=melangePuzzle(n,api.melanger);indice=-1;
      coups = 0;
      coupsMin = minimum(ordre);
      ordre.forEach((piece, k) => {
        const g = pieces[piece].groupe;
        g.position.copy(caseVers(k));
        g.scale.setScalar(0.01);
        api.tween(g.scale, { x: 1, y: 1, z: 1 }, 0.35, 'rebond');
      });
      marquer();
      choisi = -1;
      hud.consigne(`Image ${manche + 1} / ${MANCHES.length} : ${m.titre}`);
      hud.question(m.points ? 'Cette image est faite de gros points de couleur. Refais-la !' : 'Touche deux carrés pour les échanger.');
      hud.temps(1 - manche / MANCHES.length);
      api.dire(m.points ? 'Regarde : cette image est faite de gros points de couleur, comme les pixels d\'un écran. Refais-la !' : `Refais l'image : ${m.titre.toLowerCase()}. Touche deux carrés pour les échanger.`);
      await api.attendre(0.5);
      ouvert = true;
      tour++;
      exposer();
    }

    async function toucher(piece) {
      if (!ouvert || fini) return;
      const k = ordre.indexOf(piece);
      const g = pieces[piece].groupe;
      if (choisi === -1) {
        choisi = k;
        api.tween(g.position, { z: 0.3 }, 0.15, 'sortie');
        api.tween(g.scale, { x: 1.06, y: 1.06, z: 1 }, 0.15, 'sortie');
        pieces[piece].bord.material.color.set(ORANGE);
        exposer();
        return;
      }
      const a = choisi, b = k;
      choisi = -1;
      const ga = pieces[ordre[a]].groupe;
      if (a === b) {
        api.tween(ga.position, { z: 0 }, 0.15, 'sortie');
        api.tween(ga.scale, { x: 1, y: 1, z: 1 }, 0.15, 'sortie');
        marquer();
        exposer();
        return;
      }
      ouvert = false;
      coups++;indice=-1;
      [ordre[a], ordre[b]] = [ordre[b], ordre[a]];
      const va = caseVers(a), vb = caseVers(b);
      api.tween(ga.scale, { x: 1, y: 1, z: 1 }, 0.25, 'sortie');
      await Promise.all([
        api.tween(ga.position, { x: vb.x, y: vb.y, z: 0 }, 0.3, 'entreeSortie'),
        api.tween(g.position, { x: va.x, y: va.y, z: 0 }, 0.3, 'entreeSortie'),
      ]);
      marquer();
      const bien = [a, b].filter((q) => ordre[q] === q).length;
      if (bien) api.etinceler(caseVers(ordre[a] === a ? a : b).add(new THREE.Vector3(0, 0, 0.3)), VERT);
      if (ordre.every((p, q) => p === q)) return gagner();
      ouvert = true;
      tour++;
      exposer();
    }

    async function gagner() {
      reussies++;
      hud.score(reussies);
      enPlus += coups - coupsMin;
      hud.bandeau('Bravo !');
      api.jouer('Victory_Cheer', { boucle: false, puis: 'Idle_11' });
      ami?.reagir(true);
      for (const p of pieces) p.bord.material.color.set(VERT);
      api.dire(manche === 2 ? 'Bravo ! Tu as refait l\'image point par point.' : 'Bravo, l\'image est refaite !');
      exposer();
      await api.attendre(2.2);
      void lancerManche();
    }

    function finir() {
      fini = true;
      ouvert = false;
      hud.question(null);
      hud.temps(0);
      exposer();
      const etoiles = enPlus <= 3 ? 3 : enPlus <= 10 ? 2 : 1;
      api.dire(`Tu as refait les trois images ! ${IDEE}`);
      api.terminer(etoiles, 'Trois images refaites ! Pour un ordinateur, une image, ce sont des points de couleur.');
    }

    hud.score(0);
    api.boutons([{html:'Indice',classe:'bleu texte',touche:'i',action:()=>{
      if(!ouvert||fini)return;
      indice=ordre.findIndex((v,i)=>v!==i);
      if(indice>=0){const p=pieces[ordre[indice]];p.bord.material.color.set('#F2B33D');hud.question('Observe cette pièce : elle doit changer de place.');api.dire('Observe cette pièce. Compare-la au modèle.');exposer();}
    }}]);
    hud.vies(null);
    api.dire(`${IDEE} Coupe-la en morceaux, mélange-les… et refais l'image !`);
    exposer();
    api.apres(1.2, lancerManche);
    return () => {};
  },
};
