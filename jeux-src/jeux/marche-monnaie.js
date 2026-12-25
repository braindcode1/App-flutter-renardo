// jeux/marche-monnaie.js
// Jeu — Le marché de Renardeau (maths, leçon 135 « La monnaie »).
// Un animal achète un objet de 1 à 20 €. L'enfant pose des pièces (1 €, 2 €) et des billets (5 €, 10 €) dessinés
// en code pour faire le prix juste. Toutes les façons de faire la somme sont acceptées. Dans les trois dernières
// manches, le client donne un billet et l'enfant rend la monnaie. Trop d'argent : l'erreur est expliquée, on reprend.
// Pas de chrono, pas de vies. Aucun personnage dessiné en code : Renardeau, animaux et objets officiels seulement.
const VALEURS = [1, 2, 5, 10];
const MANCHES = 8;
const ARTICLES = [
  { nom: 'pomme', dit: 'la pomme', min: 1, max: 4 },
  { nom: 'bonbon', dit: 'le bonbon', min: 1, max: 3 },
  { nom: 'crayon', dit: 'le crayon', min: 1, max: 5 },
  { nom: 'gobelet', dit: 'le gobelet', min: 2, max: 7 },
  { nom: 'crepe', dit: 'la crêpe', min: 2, max: 7 },
  { nom: 'champignon', dit: 'le champignon', min: 2, max: 5 },
  { nom: 'lampion', dit: 'le lampion', min: 5, max: 14 },
  { nom: 'voiture', dit: 'la petite voiture', min: 6, max: 20 },
  { nom: 'boite-fermee', dit: 'la boîte à jeux', min: 8, max: 20 },
];
// prix de chaque manche ; avec `billet`, le client paye avec ce billet et l'enfant rend la monnaie
const PLAN = [
  { min: 3, max: 5 }, { min: 6, max: 9 }, { min: 11, max: 14 }, { min: 13, max: 17 }, { min: 16, max: 20 },
  { min: 1, max: 3, billet: 5 }, { min: 3, max: 7, billet: 10 }, { min: 12, max: 16, billet: 20 },
];
const CLIENTS = [
  { nom: 'cochon', dit: 'le cochon', pos: [1.9, 0, 0.7], haut: 1.25 },
  { nom: 'canard', dit: 'le canard', pos: [2.35, 0, -1.4], haut: 1.15 },
  { nom: 'mouton', dit: 'le mouton', pos: [2.85, 0, -3.4], haut: 1.3 },
];
const IDEE = 'En France, on paye en euros. Il y a des pièces de 1 € et 2 €, et des billets de 5 €, 10 €, 20 € et plus. Une somme se paye de plusieurs façons.';

const glouton = (s) => { const r = []; for (const v of [10, 5, 2, 1]) while (s >= v) { r.push(v); s -= v; } return r; };
const pareil = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
/** Une autre façon de payer la même somme (calculée), ou null s'il n'y en a pas. */
function autreFacon(combo, s) {
  const g = glouton(s);
  if (!pareil(g, combo)) return g;
  const i = combo.findIndex((v) => v > 1);
  if (i < 0) return null;
  const morceaux = { 10: [5, 5], 5: [2, 2, 1], 2: [1, 1] }[combo[i]];
  return [...combo.slice(0, i), ...morceaux, ...combo.slice(i + 1)].sort((a, b) => b - a);
}
/** « un billet de 10 €, une pièce de 2 € et 3 pièces de 1 € » */
function decrire(combo) {
  const parts = [];
  for (const v of [20, 10, 5, 2, 1]) {
    const n = combo.filter((x) => x === v).length;
    if (!n) continue;
    const billet = v >= 5;
    if (n === 1) parts.push(billet ? `un billet de ${v} €` : `une pièce de ${v} €`);
    else parts.push(`${n} ${billet ? 'billets' : 'pièces'} de ${v} €`);
  }
  return parts.length > 1 ? `${parts.slice(0, -1).join(', ')} et ${parts[parts.length - 1]}` : parts[0];
}
const maj1 = (t) => t.charAt(0).toUpperCase() + t.slice(1);

export default {
  id: 'marche-monnaie',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 4.4, 9], [0, 1.3, 0]], couche: [[0, 3.6, 9.5], [0, 1.4, 0]] });

    const voix = (t) => t.replace(/(\d+)\s?€/g, (_, n) => `${n} ${n === '1' ? 'euro' : 'euros'}`)
      .replace(/ − /g, ' moins ').replace(/ = /g, ' égale ').replace(/ \+ /g, ' plus ').replace(/€/g, 'euros');
    const dire = (t) => api.dire(voix(t));
    const ecrire = (t) => hud.question(t === null ? null : t.replace(/ ([€:!?;])/g, '\u00a0$1'));
    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
    const ajouter = (geo, couleur, x, y, z, parent = scene) => {
      const m = new THREE.Mesh(geo, mat(couleur));
      m.position.set(x, y, z);
      m.castShadow = true;
      m.receiveShadow = true;
      parent.add(m);
      return m;
    };

    // ---------- place du marché et étal
    const place = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), mat('#E9D3A6'));
    place.rotation.set(-Math.PI / 2, 0, 0);
    place.position.set(0, 0.01, 1.2);
    place.receiveShadow = true;
    scene.add(place);
    const BOIS = '#C98B4E';
    ajouter(new THREE.BoxGeometry(2.6, 0.12, 1.0), '#B97A3E', 0, 0.89, 0.3);
    ajouter(new THREE.BoxGeometry(2.5, 0.83, 0.06), BOIS, 0, 0.415, 0.77);
    ajouter(new THREE.BoxGeometry(2.5, 0.83, 0.06), BOIS, 0, 0.415, -0.17);
    for (const x of [-1.25, 1.25]) {
      ajouter(new THREE.CylinderGeometry(0.05, 0.05, 2.5, 10), '#8A5A33', x, 1.25, 0.78);
      ajouter(new THREE.CylinderGeometry(0.05, 0.05, 2.9, 10), '#8A5A33', x, 1.45, -0.15);
    }
    const toit = new THREE.Group();
    toit.position.set(0, 2.62, 0.3);
    toit.rotation.set(0.28, 0, 0);
    scene.add(toit);
    // Petits fanions de la promenade du marché.
    const fanions=[];
    for(let i=0;i<8;i++){const m=new THREE.Mesh(new THREE.ConeGeometry(.15,.23,3),mat(['#e8731a','#2e8b57','#2864b7','#f2b33d'][i%4]));m.rotation.z=Math.PI;m.position.set(-1.05+i*.30,2.31,.99);scene.add(m);fanions.push(m);}
    for (let i = 0; i < 6; i++) {
      const c = i % 2 ? '#FFF8EC' : '#E8731A';
      ajouter(new THREE.BoxGeometry(0.46, 0.06, 1.25), c, -1.15 + i * 0.46, 0, 0, toit);
      ajouter(new THREE.BoxGeometry(0.46, 0.18, 0.03), c, -1.15 + i * 0.46, -0.1, 0.63, toit);
    }

    // étiquette du prix, suspendue sous le toit
    const toile = document.createElement('canvas');
    toile.width = 256; toile.height = 128;
    const texPrix = new THREE.CanvasTexture(toile);
    texPrix.colorSpace = THREE.SRGBColorSpace;
    const ecrirePrix = (t) => {
      const g = toile.getContext('2d');
      g.fillStyle = '#FFF8EC'; g.fillRect(0, 0, 256, 128);
      g.lineWidth = 12; g.strokeStyle = '#E8731A'; g.strokeRect(6, 6, 244, 116);
      g.fillStyle = '#23324A'; g.font = 'bold 78px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(t, 128, 70);
      texPrix.needsUpdate = true;
    };
    ecrirePrix('€');
    const etiquette = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.42), new THREE.MeshBasicMaterial({ map: texPrix }));
    etiquette.position.set(0.62, 2.05, 0.86);
    scene.add(etiquette);
    for (const dx of [-0.3, 0.3]) ajouter(new THREE.BoxGeometry(0.02, 0.22, 0.02), '#23324A', 0.62 + dx, 2.36, 0.86);

    // ---------- pièces et billets dessinés en code
    const OR = '#E9B949', ARGENT = '#C9CED6';
    const BILLETS = { 5: '#9DB0A8', 10: '#D9675A', 20: '#5B8FD0' };
    const faces = {};
    const face = (cle, l, h, dessin) => {
      if (faces[cle]) return faces[cle];
      const c = document.createElement('canvas');
      c.width = l; c.height = h;
      const g = c.getContext('2d');
      g.textAlign = 'center'; g.textBaseline = 'middle';
      dessin(g, l, h);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return (faces[cle] = new THREE.MeshBasicMaterial({ map: t }));
    };
    const geoTranche = new THREE.CylinderGeometry(0.22, 0.22, 0.05, 36).rotateX(Math.PI / 2);
    const geoPiece = new THREE.CircleGeometry(0.22, 40);
    const geoBillet = new THREE.BoxGeometry(0.62, 0.34, 0.02);
    const geoFaceBillet = new THREE.PlaneGeometry(0.6, 0.33);
    function monnaie(v) {
      const g = new THREE.Group();
      if (v <= 2) {
        const [anneau, centre] = v === 1 ? [OR, ARGENT] : [ARGENT, OR];
        const t = new THREE.Mesh(geoTranche, mat(anneau));
        t.castShadow = true;
        g.add(t);
        const f = new THREE.Mesh(geoPiece, face(`p${v}`, 256, 256, (c) => {
          c.fillStyle = anneau; c.beginPath(); c.arc(128, 128, 128, 0, Math.PI * 2); c.fill();
          c.fillStyle = centre; c.beginPath(); c.arc(128, 128, 86, 0, Math.PI * 2); c.fill();
          c.fillStyle = '#23324A';
          c.font = 'bold 112px sans-serif'; c.fillText(String(v), 128, 118);
          c.font = 'bold 44px sans-serif'; c.fillText('€', 128, 196);
        }));
        f.position.set(0, 0, 0.026);
        g.add(f);
      } else {
        const couleur = BILLETS[v];
        const corps = new THREE.Mesh(geoBillet, mat(couleur));
        corps.castShadow = true;
        g.add(corps);
        const f = new THREE.Mesh(geoFaceBillet, face(`b${v}`, 320, 176, (c, l, h) => {
          c.fillStyle = couleur; c.fillRect(0, 0, l, h);
          c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(14, 14, l - 28, h - 28);
          c.strokeStyle = '#23324A'; c.lineWidth = 4; c.strokeRect(14, 14, l - 28, h - 28);
          c.fillStyle = '#23324A'; c.font = 'bold 86px sans-serif'; c.fillText(`${v} €`, l / 2, h / 2 + 4);
        }));
        f.position.set(0, 0, 0.011);
        g.add(f);
      }
      return g;
    }

    // ---------- tapis incliné (face à la caméra) où l'on pose la monnaie
    ajouter(new THREE.BoxGeometry(3.0, 0.5, 0.5), BOIS, 0, 0.25, 4.1);
    const plateau = new THREE.Group();
    plateau.position.set(0, 0.95, 3.8);
    plateau.rotation.set(-0.59, 0, 0);
    scene.add(plateau);
    ajouter(new THREE.BoxGeometry(3.1, 1.5, 0.06), '#8A5A33', 0, 0, -0.02, plateau);
    ajouter(new THREE.BoxGeometry(2.95, 1.35, 0.06), '#2E8B57', 0, 0, 0.01, plateau);
    const LARGE = 2.75, HAUT = 1.2, CASE = 0.7;
    let posees = [], sortantes = [];
    const piece = (v) => {
      const o = monnaie(v);
      o.position.set(0, -1.0, 0.07);
      o.scale.setScalar(0.01);
      plateau.add(o);
      return { v, o, x: 0, y: -1.0, s: 0.01 };
    };
    /** Range la monnaie posée en grille (les plus grosses valeurs d'abord), plus petite s'il y en a beaucoup. */
    const ranger = () => {
      const n = posees.length;
      if (!n) return;
      let cell = 0, cols = 1;
      for (let c = 1; c <= n; c++) {
        const k = Math.min(LARGE / c, HAUT / Math.ceil(n / c), CASE);
        if (k > cell + 1e-6) { cell = k; cols = c; }
      }
      const rows = Math.ceil(n / cols);
      posees.sort((a, b) => b.v - a.v);
      posees.forEach((p, i) => {
        const r = Math.floor(i / cols), c = i % cols;
        const dansLigne = r === rows - 1 ? n - r * cols : cols;
        p.x = (c - (dansLigne - 1) / 2) * cell;
        p.y = ((rows - 1) / 2 - r) * cell;
        p.s = cell / CASE;
      });
    };
    const vider = () => {
      for (const p of posees) { p.s = 0; p.y -= 0.3; }
      sortantes.push(...posees);
      posees = [];
    };

    // ---------- Renardeau (le marchand) et les clients
    renard.groupe.position.set(-1.85, 0, 0.5);
    renard.groupe.rotation.set(0, 0.35, 0);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    await api.chargerObjets(ARTICLES.map((a) => a.nom), 0.85);
    const clients = await Promise.all(CLIENTS.map(async (c) => ({
      ...c,
      ami: await api.animal(c.nom, { taille: 0.85, position: c.pos, tourne: -0.5 }).catch(() => null),
    })));
    const fleche = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.34, 16), mat('#F2B33D'));
    fleche.rotation.set(Math.PI, 0, 0);
    fleche.visible = false;
    scene.add(fleche);
    let flecheY = 1.2;

    // ---------- déroulé
    let manche = -1, juste = 0, erreurs = 0, ouvert = false, fini = false, temps = 0;
    let sequence=0,annulations=0;
    let pose = 0, cible = 0, prix = 0, billet = 0, mode = 'payer', client = clients[0], art = ARTICLES[0];
    let article = null, billetClient = null, consigneDite = IDEE;

    const exposer = () => {
      window['__marche-monnaie'] = { ouvert, fini, manche, mode, prix, cible, pose, valeurs: VALEURS, total: MANCHES,annulations,fanions:fanions.length };
    };
    const majJauge = () => {
      if (mode === 'payer') hud.jauge(`Posé : ${pose}\u00a0€ sur ${cible}\u00a0€`, pose / cible);
      else hud.jauge(`${prix}\u00a0€ + ${pose}\u00a0€ rendus = ${prix + pose}\u00a0€`, Math.min(1, (prix + pose) / billet));
    };

    const nouvelle = () => {
      manche++;
      if (manche >= MANCHES) return finir();
      erreurs = 0;
      pose = 0;
      vider();
      const plan = PLAN[manche];
      prix = plan.min + api.hasard(plan.max - plan.min + 1);
      billet = plan.billet || 0;
      mode = billet ? 'rendre' : 'payer';
      cible = billet ? billet - prix : prix;
      const choix = ARTICLES.filter((a) => a.min <= prix && prix <= a.max && a !== art);
      art = choix.length ? choix[api.hasard(choix.length)] : ARTICLES.find((a) => a.nom === 'voiture');
      client = clients[manche % clients.length];

      if (article) scene.remove(article);
      article = api.copie(art.nom);
      article.position.set(-0.4, 0.95, 0.3);
      article.scale.setScalar(0.01);
      scene.add(article);
      api.tween(article.scale, { x: 1, y: 1, z: 1 }, 0.5, 'rebond');
      ecrirePrix(`${prix} €`);
      if (billetClient) { scene.remove(billetClient); billetClient = null; }
      if (billet) {
        billetClient = monnaie(billet);
        billetClient.position.set(0.65, 1.14, 0.5);
        billetClient.rotation.set(-0.2, 0, 0);
        billetClient.scale.setScalar(0.01);
        scene.add(billetClient);
        api.tween(billetClient.scale, { x: 1.05, y: 1.05, z: 1.05 }, 0.5, 'rebond');
      }
      flecheY = client.haut;
      fleche.position.set(client.pos[0], flecheY, client.pos[2]);
      fleche.visible = true;

      let q;
      if (mode === 'payer') {
        q = `Aide ${client.dit} à payer ${art.dit} : ${prix} €.`;
        hud.consigne(`Manche ${manche + 1} / ${MANCHES} — le prix juste`);
        consigneDite = manche === 0 ? `${q} Touche les pièces et les billets.` : q;
      } else {
        q = `${maj1(art.dit)} coûte ${prix} €. ${maj1(client.dit)} donne ${billet} €. Rends la monnaie !`;
        hud.consigne(`Manche ${manche + 1} / ${MANCHES} — rends la monnaie`);
        consigneDite = manche === 5 ? `À toi de tenir la caisse ! ${q} Compte de ${prix} € jusqu'à ${billet} €.` : q;
      }
      ecrire(q);
      majJauge();
      dire(consigneDite);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.apres(0.6, () => { ouvert = true; exposer(); });
      exposer();
    };

    const reussir = () => {
      ouvert = false;
      exposer();
      const combo = posees.map((p) => p.v).sort((a, b) => b - a);
      if (erreurs === 0) hud.score(++juste);
      hud.temps((manche + 1) / MANCHES);
      hud.bandeau(erreurs === 0 ? 'Bravo !' : 'Bien joué !', '#2E8B57', 1000);
      api.etinceler(new THREE.Vector3(0, 1.4, 4.2));
      client.ami?.reagir(true);
      api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
      let t;
      if (mode === 'payer') {
        const autre = autreFacon(combo, cible);
        t = `${cible} € : ${decrire(combo)}.` + (autre ? ` On peut aussi donner ${decrire(autre)}.` : '');
      } else {
        t = `De ${prix} € à ${billet} €, il y a ${cible} €. Tu as rendu ${decrire(combo)}.`;
      }
      ecrire(t);
      dire(`Bravo ! ${t}`);
      // l'objet acheté part chez le client
      const a = article;
      api.tween(a.position, { x: client.pos[0] - 0.35, y: 0.5, z: client.pos[2] + 0.3 }, 0.8, 'entreeSortie');
      api.tween(a.scale, { x: 0.45, y: 0.45, z: 0.45 }, 0.8, 'sortie');
      api.apres(7, nouvelle);
    };

    const trop = () => {
      ouvert = false;
      erreurs++;
      exposer();
      const t = mode === 'payer'
        ? `Tu as posé ${pose} € : c'est trop. ${maj1(art.dit)} coûte ${cible} € tout juste. On recommence !`
        : `Tu as rendu ${pose} € : c'est trop. De ${prix} € à ${billet} €, il y a ${cible} €. On recommence !`;
      hud.bandeau("Trop d'argent", '#C0392B', 1600);
      ecrire(t);
      dire(t);
      client.ami?.reagir(false);
      api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
      api.apres(5, () => {
        vider();
        pose = 0;
        majJauge();
        ecrire(mode === 'payer' ? `Aide ${client.dit} à payer ${art.dit} : ${prix} €.` : `${maj1(art.dit)} coûte ${prix} €. ${maj1(client.dit)} donne ${billet} €. Rends la monnaie !`);
        ouvert = true;
        exposer();
      });
    };

    const poser = (v) => {
      if (!ouvert) return;
      const p=piece(v);p.ordre=++sequence;posees.push(p);
      pose += v;
      ranger();
      majJauge();
      if (pose === cible) return reussir();
      if (pose > cible) return trop();
      dire(`${pose} € ; il manque ${cible-pose} €.`);
      exposer();
    };

    const annuler=()=>{if(!ouvert||!posees.length)return;const p=posees.reduce((a,b)=>a.ordre>b.ordre?a:b);posees=posees.filter(x=>x!==p);p.s=0;p.y-=.3;sortantes.push(p);pose-=p.v;annulations++;ranger();majJauge();dire(`Retiré : ${p.v} €. Il manque ${cible-pose} €.`);exposer();};
    const finir = () => {
      fini = true;
      ouvert = false;
      fleche.visible = false;
      exposer();
      ecrire(null);
      hud.jauge(null);
      hud.consigne('');
      api.boutons([]);
      api.jouer(juste >= 5 ? 'Victory_Cheer' : 'Motivational_Cheer');
      clients[0].ami?.jouer('Danse');
      api.terminer(juste >= 7 ? 3 : juste >= 5 ? 2 : 1, `${juste} sur ${MANCHES} du premier coup ! Une somme en euros se paye de plusieurs façons.`);
    };

    const CLASSES = { 1: 'texte', 2: 'violet texte', 5: 'bleu texte', 10: 'rouge texte' };
    api.boutons([...VALEURS.map((v,i)=>({html:`<span style="font-size:clamp(15px,4.7vw,22px)">${v} €</span>`,classe:CLASSES[v],action:()=>poser(v),touche:String(i+1)})),{html:'<span style="font-size:12px">↶<br>Retirer</span>',classe:'texte violet',action:annuler,touche:'Backspace'}]);
    api.touchable(renard.groupe, () => { if (ouvert) { dire(consigneDite); api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' }); } });

    // présentation : une pièce ou un billet de chaque sorte sur le tapis
    hud.consigne('Le marché de Riko');
    hud.score(0);
    hud.temps(0);
    ecrire(IDEE);
    dire(`Bienvenue au marché ! ${IDEE}`);
    for (const v of VALEURS) posees.push(piece(v));
    ranger();
    exposer();
    api.apres(8, nouvelle);

    return (dt) => {
      temps += dt;
      if (article && ouvert) article.rotation.y += dt * 0.5;
      if (fleche.visible) fleche.position.setY(flecheY + Math.sin(temps * 3) * 0.08);
      const k = 1 - Math.exp(-dt * 12);
      for (const p of posees.concat(sortantes)) {
        const o = p.o;
        o.position.set(o.position.x + (p.x - o.position.x) * k, o.position.y + (p.y - o.position.y) * k, o.position.z);
        o.scale.setScalar(Math.max(0.001, o.scale.x + (p.s - o.scale.x) * k));
      }
      sortantes = sortantes.filter((p) => {
        if (p.o.scale.x < 0.03) { plateau.remove(p.o); return false; }
        return true;
      });
    };
  },
};
