// jeux/familles-instruments.js
// Jeu — Les familles d'instruments (arts, éducation musicale) : ranger chaque instrument dans sa famille.
// Un instrument dessiné en code (formes simples three.js) tourne doucement sur un socle. L'enfant choisit sa
// famille avec trois gros boutons (ou en touchant une caisse) : cordes, vents ou percussions.
// L'instrument vole ensuite dans la bonne caisse. Une erreur est toujours expliquée.
// Pas de chrono, pas de vies. Aucun personnage n'est dessiné en code : seul Renardeau est un modèle 3D.
export const FAMILLES = [
  { id: 'cordes', nom: 'Cordes', couleur: '#E8731A', classe: 'texte', emoji: '🎻' },
  { id: 'vents', nom: 'Vents', couleur: '#2864B7', classe: 'bleu texte', emoji: '🎺' },
  { id: 'percussions', nom: 'Percussions', couleur: '#2E8B57', classe: 'vert texte', emoji: '🥁' },
];
export const INSTRUMENTS = [
  { id: 'guitare', nom: 'la guitare', Nom: 'La guitare', famille: 'cordes', taille: 1.7, fait: 'La guitare a six cordes. On les pince avec les doigts et elles vibrent.' },
  { id: 'violon', nom: 'le violon', Nom: 'Le violon', famille: 'cordes', taille: 1.5, fait: 'Le violon a quatre cordes. On les frotte avec un archet et elles vibrent.' },
  { id: 'harpe', nom: 'la harpe', Nom: 'La harpe', famille: 'cordes', taille: 1.7, fait: 'La harpe a beaucoup de cordes. On les pince avec les doigts.' },
  { id: 'flute', nom: 'la flûte', Nom: 'La flûte', famille: 'vents', taille: 1.6, fait: "On souffle dans la flûte. L'air vibre à l'intérieur et fait le son." },
  { id: 'trompette', nom: 'la trompette', Nom: 'La trompette', famille: 'vents', taille: 1.5, fait: 'On souffle dans la trompette en faisant vibrer ses lèvres.' },
  { id: 'clarinette', nom: 'la clarinette', Nom: 'La clarinette', famille: 'vents', taille: 1.6, fait: "On souffle dans la clarinette. L'air la fait chanter." },
  { id: 'tambour', nom: 'le tambour', Nom: 'Le tambour', famille: 'percussions', taille: 1.3, fait: 'On frappe la peau du tambour avec des baguettes ou avec les mains.' },
  { id: 'xylophone', nom: 'le xylophone', Nom: 'Le xylophone', famille: 'percussions', taille: 1.5, fait: 'On frappe les lames du xylophone avec de petites baguettes.' },
  { id: 'triangle', nom: 'le triangle', Nom: 'Le triangle', famille: 'percussions', taille: 1.3, fait: 'On frappe le triangle avec une petite tige de métal.' },
  { id: 'maracas', nom: 'les maracas', Nom: 'Les maracas', famille: 'percussions', taille: 1.2, pluriel: true, fait: 'On secoue les maracas : les graines à l\'intérieur font du bruit.' },
];
const MANCHES = 8;
const IDEE = 'Un instrument fait du son quand quelque chose vibre. On pince ou frotte les cordes, on souffle dans les vents, on frappe ou secoue les percussions.';
const CLE='__familles-instruments';
export function tirerInstruments(melanger){
  const parFamille=FAMILLES.flatMap(f=>melanger(INSTRUMENTS.filter(n=>n.famille===f.id)).slice(0,2));
  return melanger([...parFamille,...melanger(INSTRUMENTS.filter(n=>!parFamille.includes(n))).slice(0,MANCHES-parFamille.length)]);
}

export default {
  id: 'familles-instruments',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 3, 10.5], [0, 1.5, 0]], couche: [[0, 2.8, 11], [0, 1.4, 0]] });

    // ---------- petites briques de dessin
    const M = (c) => new THREE.MeshLambertMaterial({ color: c });
    const MB = (c) => new THREE.MeshBasicMaterial({ color: c });
    const ajouter = (g, m) => { m.castShadow = true; g.add(m); return m; };
    const boite = (g, sx, sy, sz, x, y, z, m, rz = 0) => {
      const o = ajouter(g, new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), m));
      o.position.set(x, y, z);
      o.rotation.z = rz;
      return o;
    };
    // disque tourné vers la caméra (+z)
    const disque = (g, r, h, x, y, z, m) => {
      const o = ajouter(g, new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 32), m));
      o.rotation.x = Math.PI / 2;
      o.position.set(x, y, z);
      return o;
    };
    const boule = (g, r, x, y, z, m) => {
      const o = ajouter(g, new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), m));
      o.position.set(x, y, z);
      return o;
    };
    const anneau = (g, R, r, x, y, z, m, rx = 0) => {
      const o = ajouter(g, new THREE.Mesh(new THREE.TorusGeometry(R, r, 10, 32), m));
      o.position.set(x, y, z);
      o.rotation.x = rx;
      return o;
    };
    // tube (cylindre, éventuellement évasé) de a vers b, rayon ra en a et rb en b
    const tube = (g, a, b, ra, rb, m, seg = 16) => {
      const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
      const d = B.clone().sub(A);
      const o = ajouter(g, new THREE.Mesh(new THREE.CylinderGeometry(rb, ra, d.length(), seg), m));
      o.position.copy(A).add(B).multiplyScalar(0.5);
      o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
      return o;
    };

    // ---------- les instruments, dessinés avec des formes simples
    const DESSINS = {
      guitare(g) {
        const bois = M('#E8731A'), fonce = M('#6B3A1E'), metal = M('#E6E6E6');
        disque(g, 0.42, 0.14, 0, 0.45, 0, bois);
        disque(g, 0.33, 0.14, 0, 0.98, 0, bois);
        const trou = new THREE.Mesh(new THREE.CircleGeometry(0.12, 24), MB('#23324A'));
        trou.position.set(0, 0.74, 0.075);
        g.add(trou);
        boite(g, 0.14, 0.85, 0.06, 0, 1.55, 0.02, fonce);
        boite(g, 0.22, 0.28, 0.07, 0, 2.08, 0.02, fonce);
        for (let k = 0; k < 3; k++) for (const s of [-1, 1]) boule(g, 0.03, s * 0.13, 1.99 + k * 0.08, 0.02, metal);
        boite(g, 0.32, 0.05, 0.04, 0, 0.3, 0.085, fonce);
        for (let i = 0; i < 6; i++) boite(g, 0.008, 1.72, 0.008, -0.05 + i * 0.02, 1.16, 0.095, metal);
      },
      violon(g) {
        const bois = M('#A0522D'), noir = M('#23324A'), metal = M('#E6E6E6'), clair = M('#F2E3C6'), fonce = M('#6B3A1E');
        disque(g, 0.3, 0.12, 0, 0.38, 0, bois);
        disque(g, 0.26, 0.12, 0, 0.82, 0, bois);
        boite(g, 0.07, 0.45, 0.06, 0, 1.3, 0, bois);
        boite(g, 0.08, 0.8, 0.04, 0, 1.08, 0.075, noir);
        boite(g, 0.08, 0.18, 0.07, 0, 1.6, 0, bois);
        anneau(g, 0.055, 0.02, 0, 1.73, 0, bois);
        for (const s of [-1, 1]) boite(g, 0.02, 0.16, 0.01, s * 0.13, 0.5, 0.062, noir);
        boite(g, 0.14, 0.05, 0.03, 0, 0.42, 0.075, clair);
        for (let i = 0; i < 4; i++) boite(g, 0.006, 1.15, 0.006, -0.024 + i * 0.016, 0.975, 0.1, metal);
        // l'archet, posé en travers
        tube(g, [-0.55, 0.05, 0.25], [0.5, 1.45, 0.25], 0.013, 0.013, fonce);
        tube(g, [-0.51, 0.02, 0.25], [0.54, 1.42, 0.25], 0.008, 0.008, M('#FFF8EC'));
        boite(g, 0.08, 0.06, 0.05, -0.52, 0.06, 0.25, noir, 0.93);
      },
      harpe(g) {
        const or = M('#F2B33D'), bois = M('#8A5A33'), creme = M('#FFF8EC'), rouge = M('#C0392B');
        tube(g, [-0.45, 0.05, 0], [-0.45, 1.62, 0], 0.06, 0.06, or);
        boule(g, 0.09, -0.45, 1.66, 0, or);
        tube(g, [-0.45, 1.6, 0], [0.5, 1.28, 0], 0.06, 0.05, or);
        tube(g, [-0.42, 0.08, 0], [0.5, 1.28, 0], 0.12, 0.06, bois);
        boite(g, 0.4, 0.08, 0.3, -0.3, 0.04, 0, bois);
        for (let k = 0; k < 11; k++) {
          const x = -0.36 + k * 0.07;
          const haut = 1.6 - ((x + 0.45) / 0.95) * 0.32 - 0.05;
          const bas = 0.08 + ((x + 0.42) / 0.92) * 1.2 + 0.1;
          if (haut - bas > 0.06) tube(g, [x, bas, 0], [x, haut, 0], 0.008, 0.008, k % 4 === 0 ? rouge : creme, 6);
        }
      },
      flute(g) {
        const f = new THREE.Group();
        g.add(f);
        const argent = M('#C9CED6'), noir = MB('#23324A');
        tube(f, [-0.8, 0, 0], [0.8, 0, 0], 0.04, 0.04, argent);
        boite(f, 0.12, 0.06, 0.012, -0.62, 0, 0.045, argent);
        disque(f, 0.015, 0.01, -0.62, 0, 0.055, noir);
        for (let k = 0; k < 7; k++) {
          const x = -0.25 + k * 0.13;
          disque(f, 0.027, 0.02, x, 0, 0.045, argent);
          disque(f, 0.013, 0.01, x, 0, 0.057, noir);
        }
        f.rotation.z = 0.5;
      },
      trompette(g) {
        const or = M('#F2B33D'), creme = M('#FFF8EC');
        tube(g, [-0.88, 0.1, 0], [-0.75, 0.1, 0], 0.07, 0.04, or);
        tube(g, [-0.75, 0.1, 0], [0.15, 0.1, 0], 0.045, 0.045, or);
        tube(g, [0.15, 0.1, 0], [0.62, 0.1, 0], 0.045, 0.27, or, 28);
        const fond = new THREE.Mesh(new THREE.CircleGeometry(0.23, 28), MB('#8A5A10'));
        fond.rotation.y = Math.PI / 2;
        fond.position.set(0.625, 0.1, 0);
        g.add(fond);
        tube(g, [-0.45, -0.15, 0], [0.1, -0.15, 0], 0.045, 0.045, or);
        tube(g, [-0.45, -0.15, 0], [-0.45, 0.1, 0], 0.045, 0.045, or);
        tube(g, [0.1, -0.15, 0], [0.1, 0.1, 0], 0.045, 0.045, or);
        for (const x of [-0.26, -0.14, -0.02]) {
          tube(g, [x, -0.22, 0], [x, 0.3, 0], 0.045, 0.045, or);
          tube(g, [x, 0.3, 0], [x, 0.35, 0], 0.06, 0.06, creme);
        }
      },
      clarinette(g) {
        const noir = M('#23324A'), argent = M('#C9CED6');
        tube(g, [0, 0, 0], [0, 0.25, 0], 0.18, 0.065, noir, 24);
        tube(g, [0, 0.25, 0], [0, 1.45, 0], 0.065, 0.065, noir);
        tube(g, [0, 1.45, 0], [0, 1.62, 0], 0.065, 0.03, noir);
        for (const y of [0.25, 0.7, 1.1, 1.45]) anneau(g, 0.068, 0.014, 0, y, 0, argent, Math.PI / 2);
        for (let k = 0; k < 6; k++) {
          disque(g, 0.022, 0.02, 0, 0.45 + k * 0.15, 0.065, MB('#0F1620'));
          boite(g, 0.012, 0.09, 0.012, 0.035, 0.52 + k * 0.15, 0.06, argent);
        }
      },
      tambour(g) {
        const t = new THREE.Group();
        g.add(t);
        const rouge = M('#C0392B'), peau = M('#FFF8EC'), or = M('#F2B33D'), blanc = M('#FFFFFF'), bois = M('#8A5A33');
        const corps = ajouter(t, new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.6, 36), rouge));
        corps.position.y = 0.33;
        const dessus = ajouter(t, new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.03, 36), peau));
        dessus.position.y = 0.645;
        anneau(t, 0.565, 0.035, 0, 0.63, 0, or, Math.PI / 2);
        anneau(t, 0.565, 0.035, 0, 0.04, 0, or, Math.PI / 2);
        for (let k = 0; k < 10; k++) {
          const a = (k / 10) * Math.PI * 2, b = a + Math.PI / 10;
          tube(t, [Math.cos(a) * 0.57, 0.6, Math.sin(a) * 0.57], [Math.cos(b) * 0.57, 0.07, Math.sin(b) * 0.57], 0.012, 0.012, blanc, 6);
        }
        // deux baguettes croisées au-dessus de la peau
        tube(t, [-0.5, 0.7, 0.25], [0.25, 1.4, 0.25], 0.025, 0.025, bois);
        tube(t, [0.5, 0.7, 0.3], [-0.25, 1.4, 0.3], 0.025, 0.025, bois);
        boule(t, 0.06, 0.25, 1.4, 0.25, peau);
        boule(t, 0.06, -0.25, 1.4, 0.3, peau);
        t.rotation.x = 0.3;
      },
      xylophone(g) {
        const x = new THREE.Group();
        g.add(x);
        const bois = M('#8A5A33'), couleurs = ['#C0392B', '#E8731A', '#F2B33D', '#2E8B57', '#2864B7', '#7754BC', '#C0392B'];
        for (const z of [-0.24, 0.24]) boite(x, 1.5, 0.07, 0.07, 0, 0.2, z, bois);
        couleurs.forEach((c, k) => {
          const l = 0.8 - k * 0.07;
          boite(x, 0.16, 0.05, l, -0.6 + k * 0.2, 0.26, 0, M(c));
          boule(x, 0.015, -0.6 + k * 0.2, 0.29, l / 2 - 0.08, M('#23324A'));
          boule(x, 0.015, -0.6 + k * 0.2, 0.29, -l / 2 + 0.08, M('#23324A'));
        });
        // les baguettes
        tube(x, [-0.35, 0.33, 0.55], [-0.15, 0.33, 0.05], 0.015, 0.015, bois);
        boule(x, 0.05, -0.15, 0.33, 0.05, M('#FFF8EC'));
        tube(x, [0.45, 0.33, 0.55], [0.25, 0.33, 0.05], 0.015, 0.015, bois);
        boule(x, 0.05, 0.25, 0.33, 0.05, M('#FFF8EC'));
        x.rotation.x = 0.85;
      },
      triangle(g) {
        const argent = M('#C9CED6'), rouge = M('#C0392B'), fonce = M('#5A6472');
        tube(g, [0, 1.2, 0], [-0.6, 0.15, 0], 0.035, 0.035, argent);
        tube(g, [-0.6, 0.15, 0], [0.6, 0.15, 0], 0.035, 0.035, argent);
        tube(g, [0.6, 0.15, 0], [0.09, 1.04, 0], 0.035, 0.035, argent);
        boule(g, 0.035, -0.6, 0.15, 0, argent);
        boule(g, 0.035, 0.6, 0.15, 0, argent);
        boule(g, 0.035, 0, 1.2, 0, argent);
        tube(g, [0, 1.2, 0], [0, 1.55, 0], 0.012, 0.012, rouge, 6);
        boite(g, 0.16, 0.06, 0.06, 0, 1.57, 0, rouge);
        tube(g, [0.78, 0.35, 0.18], [0.28, 0.95, 0.18], 0.02, 0.02, fonce);
      },
      maracas(g) {
        const bois = M('#8A5A33');
        [[-0.25, 0.35, '#E8731A', '#2E8B57'], [0.25, -0.35, '#7754BC', '#F2B33D']].forEach(([x, rz, c1, c2]) => {
          const m = new THREE.Group();
          tube(m, [0, 0, 0], [0, 0.55, 0], 0.045, 0.05, bois);
          boule(m, 0.26, 0, 0.75, 0, M(c1));
          anneau(m, 0.262, 0.025, 0, 0.75, 0, M(c2), Math.PI / 2);
          anneau(m, 0.2, 0.02, 0, 0.9, 0, M(c2), Math.PI / 2);
          anneau(m, 0.2, 0.02, 0, 0.6, 0, M(c2), Math.PI / 2);
          m.position.x = x;
          m.rotation.z = rz;
          g.add(m);
        });
      },
    };

    /** Met l'instrument à la bonne taille (plus grande dimension), posé sur y = 0 et centré. */
    const fabriquer = (inst) => {
      const dedans = new THREE.Group();
      DESSINS[inst.id](dedans);
      const g = new THREE.Group();
      g.add(dedans);
      const t = new THREE.Box3().setFromObject(dedans).getSize(new THREE.Vector3());
      dedans.scale.multiplyScalar(inst.taille / Math.max(t.x, t.y, t.z));
      const b = new THREE.Box3().setFromObject(dedans);
      const c = b.getCenter(new THREE.Vector3());
      dedans.position.set(-c.x, -b.min.y, -c.z);
      return g;
    };

    // ---------- la scène : une estrade, un socle, trois caisses de rangement
    const estrade = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 4.6), M('#E3C79A'));
    estrade.rotation.x = -Math.PI / 2;
    estrade.position.set(0, 0.015, 0);
    estrade.receiveShadow = true;
    scene.add(estrade);
    // Instrumentarium : fond boisé de salle de musique, panneaux acoustiques et frise.
    scene.background=new THREE.Color('#E7E1D8');
    boite(scene,11,6,.12,0,3,-2.5,M('#D4C1A3'));
    for(const x of [-2.7,2.7]){
      boite(scene,1.08,4.0,.13,x,2.25,-2.23,M('#23324A'));
      for(let k=0;k<8;k++)boite(scene,.86,.20,.10,x,.65+k*.45,-2.08,M(k%2?'#C19A63':'#E3C79A'));
    }
    for(let i=0;i<17;i++)boite(scene,.024,.012,4.6,-3.15+i*.39,.024,.2,MB('#BC9467'));
    boite(scene,6.6,.12,.15,0,4.15,-2.13,M('#8A5A33'));
    for(let i=0;i<12;i++){
      const n=new THREE.Mesh(new THREE.SphereGeometry(.055,8,6),M(FAMILLES[i%3].couleur));
      n.position.set(-2.2+i*.4,4.28,-2.02);scene.add(n);
    }

    const SOCLE = { x: 0.55, z: 0, haut: 0.82 };
    const pied = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.78, 0.7, 32), M('#D9CDB8'));
    pied.position.set(SOCLE.x, 0.35, SOCLE.z);
    pied.castShadow = pied.receiveShadow = true;
    const plateau = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.12, 32), M('#23324A'));
    plateau.position.set(SOCLE.x, 0.76, SOCLE.z);
    plateau.receiveShadow = true;
    scene.add(pied, plateau);

    const etiquette = (texte, couleur) => {
      const c = document.createElement('canvas');
      c.width = 512; c.height = 160;
      const x = c.getContext('2d');
      const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
      const mesh=new THREE.Mesh(new THREE.PlaneGeometry(.92,.29),new THREE.MeshBasicMaterial({map:t}));
      mesh.userData.maj=n=>{
        x.fillStyle='#FFF8EC';x.fillRect(0,0,512,160);
        let px=72;x.font='bold '+px+'px sans-serif';
        while(x.measureText(texte).width>470&&px>30){px-=4;x.font='bold '+px+'px sans-serif';}
        x.fillStyle=couleur;x.textAlign='center';x.textBaseline='middle';x.fillText(texte,256,57);
        x.fillStyle='#23324A';x.font='bold 43px sans-serif';x.fillText(n+' rangé'+(n>1?'s':''),256,124);
        t.needsUpdate=true;
      };mesh.userData.maj(0);return mesh;
    };

    const caisses = FAMILLES.map((f, i) => {
      const g = new THREE.Group();
      const x = (i - 1) * 1.2, z = 3.5;
      const corps = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.55, 0.8), M(f.couleur));
      corps.position.y = 0.275;
      corps.castShadow = corps.receiveShadow = true;
      const creux = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.66), MB('#23324A'));
      creux.rotation.x = -Math.PI / 2;
      creux.position.y = 0.552;
      const eti = etiquette(f.nom, f.couleur);
      eti.position.set(0, 0.28, 0.402);
      g.add(corps, creux, eti);
      g.position.set(x, 0, z);
      scene.add(g);
      api.touchable(g, () => choisir(i));
      return {g,x,z,eti,n:0};
    });

    renard.groupe.position.set(-1.75, 0, 0.3);
    renard.groupe.rotation.y = 0.35;
    renard.groupe.scale.setScalar(0.85);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    api.touchable(renard.groupe, () => {
      if (ouvert && tirage[manche]) { api.dire(question(tirage[manche])); api.jouer('Talk_with_Hands_Open'); }
    });

    api.boutons([...FAMILLES.map((f,i)=>({html:f.emoji+'<br>'+f.nom,classe:f.classe,action:()=>choisir(i),touche:String(i+1)})),
      {html:'💡 Indice',classe:'encre texte',action:()=>indice(),touche:'h'}]);

    // ---------- tirage : deux instruments de chaque famille au moins, puis deux au hasard
    const tirage=tirerInstruments(api.melanger);

    let manche = -1, juste = 0, ouvert = false, bon = -1, temps = 0, courant = null;
    const indice=()=>{if(!ouvert||!tirage[manche])return;const inst=tirage[manche];hud.question('Indice : '+inst.fait);api.dire('Indice : '+inst.fait);api.jouer('Talk_with_Right_Hand_Open');};
    const question = (inst) => `Dans quelle famille ranges-tu ${inst.nom} ?`;

    const projeter = (x, y, z) => {
      const v = new THREE.Vector3(x, y, z).project(camera);
      return [Math.round(((v.x + 1) / 2) * innerWidth), Math.round(((1 - v.y) / 2) * innerHeight)];
    };
    const exposer = () => {
      window[CLE] = {
        ouvert,manche,bon,juste,ranges:caisses.map(c=>c.n),
        caisses: caisses.map((c) => projeter(c.x, 0.3, c.z + 0.4)),
        instrument: projeter(SOCLE.x, SOCLE.haut + 0.7, SOCLE.z),
      };
    };

    /** L'instrument s'envole dans la caisse de sa famille. */
    const ranger = (g, i, delai) => {
      api.apres(delai, async () => {
        const c = caisses[i];
        await Promise.all([
          api.tween(g.position, { x: c.x, y: 1.3, z: c.z }, 0.5, 'sortie'),
          api.tween(g.scale, { x: 0.32, y: 0.32, z: 0.32 }, 0.5, 'sortie'),
        ]);
        await api.tween(g.position, { y: 0.35 }, 0.25, 'entreeSortie');
        scene.remove(g);api.intouchable(g);c.eti.userData.maj(++c.n);
        api.etinceler(new THREE.Vector3(c.x, 0.8, c.z), FAMILLES[i].couleur);
        await api.tween(c.g.scale, { y: 1.15 }, 0.12, 'sortie');
        await api.tween(c.g.scale, { y: 1 }, 0.5, 'elastique');
      });
    };

    const finir = () => {
      hud.question(null);api.boutons([]);
      hud.consigne('');
      api.jouer(juste >= 5 ? 'Victory_Cheer' : 'Motivational_Cheer', { boucle: false, puis: 'Idle_11' });
      const s = juste > 1 ? 's' : '';
      const phrase = `${juste} bonne${s} réponse${s} sur ${MANCHES}. On pince les cordes, on souffle dans les vents, on frappe les percussions !`;
      api.dire(phrase);
      exposer();
      api.terminer(juste >= 7 ? 3 : juste >= 5 ? 2 : 1, phrase);
    };

    const nouvelle = () => {
      manche++;
      if (manche >= MANCHES) return finir();
      const inst = tirage[manche];
      bon = FAMILLES.findIndex((f) => f.id === inst.famille);
      const g = fabriquer(inst);
      g.position.set(SOCLE.x, SOCLE.haut, SOCLE.z);
      g.scale.setScalar(0.01);
      scene.add(g);
      api.tween(g.scale, { x: 1, y: 1, z: 1 }, 0.5, 'rebond');
      courant=g;api.touchable(g,indice);
      hud.consigne(`Instrument ${manche + 1} / ${MANCHES} — choisis sa famille`);
      hud.question(question(inst));
      api.dire(question(inst));
      api.jouer('Talk_with_Hands_Open');
      api.apres(2.2, () => { if (ouvert) api.jouer('Listening_Gesture'); });
      api.apres(0.55, () => { ouvert = true; exposer(); });
    };

    const choisir = (i) => {
      if(!ouvert||i<0||i>=FAMILLES.length||manche<0||manche>=MANCHES)return;
      ouvert = false;
      const inst = tirage[manche];
      const fam = FAMILLES[bon];
      const verbe = inst.pluriel ? 'sont' : 'est';
      const g=courant;api.intouchable(g);courant=null;
      hud.temps((manche + 1) / MANCHES);
      if (i === bon) {
        hud.score(++juste);
        exposer();
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        hud.question(`${inst.Nom} ${verbe} dans la famille des ${fam.id}. ${inst.fait}`);
        api.dire(`Bravo ! ${inst.Nom} ${verbe} dans la famille des ${fam.id}. ${inst.fait}`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        ranger(g, bon, 0.2);
        api.apres(5.5, nouvelle);
      } else {
        exposer();
        const c = caisses[i];
        api.tween(c.g.rotation, { z: 0.12 }, 0.1, 'sortie').then(() => api.tween(c.g.rotation, { z: 0 }, 0.5, 'elastique'));
        api.tween(g.rotation, { z: 0.3 }, 0.12, 'sortie').then(() => api.tween(g.rotation, { z: 0 }, 0.6, 'elastique'));
        hud.bandeau(`Famille des ${fam.id}`, '#C0392B', 2200);
        hud.question(`${inst.fait} ${inst.Nom} ${verbe} dans la famille des ${fam.id}.`);
        api.dire(`Pas tout à fait. ${inst.fait} Alors ${inst.nom} ${verbe} dans la famille des ${fam.id}.`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        ranger(g, bon, 1.0);
        api.apres(7.5, nouvelle);
      }
    };

    hud.consigne('Écoute, puis range l\'instrument dans sa famille.');
    hud.question(IDEE);
    hud.temps(0);
    hud.score(0);
    api.dire(`Les familles d'instruments ! ${IDEE}`);
    exposer();
    api.apres(7, nouvelle);

    return (dt) => {
      temps += dt;
      // l'instrument se balance doucement pour qu'on le voie bien
      if (courant) courant.rotation.y = Math.sin(temps * 0.9) * 0.5;
    };
  },
};
