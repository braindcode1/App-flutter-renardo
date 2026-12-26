// jeux/marche-saisons.js
// Jeu — Le marché des saisons (cuisine, après la leçon « Les fruits et légumes de saison »).
// Quatre paniers dessinés en code : printemps et été sur l'étal, automne et hiver devant.
// Un produit apparaît sur la cagette. L'enfant touche le panier de sa saison, ou le bouton de la saison.
// Quand plusieurs saisons conviennent (fraise, cerise, pomme, poireau), elles sont toutes acceptées.
// Une erreur est toujours expliquée, puis le produit va dans le bon panier. Pas de chrono, pas de vies.
// La pomme est un objet officiel. Les autres fruits et légumes sont des formes simples three.js.
// Le panier animé officiel sert de compagnon : il ne compte jamais comme réponse.

const SAISONS = [
  { id: 'printemps', nom: 'Printemps', dire: 'au printemps', Dire: 'Au printemps', couleur: '#2E8B57', classe: 'vert texte', x: -1.25, y: 1.36, z: -1.2 },
  { id: 'ete', nom: 'Été', dire: 'en été', Dire: 'En été', couleur: '#E8731A', classe: 'texte', x: 1.25, y: 1.36, z: -1.2 },
  { id: 'automne', nom: 'Automne', dire: 'en automne', Dire: 'En automne', couleur: '#C0392B', classe: 'rouge texte', x: -1.15, y: 0, z: 2.6 },
  { id: 'hiver', nom: 'Hiver', dire: 'en hiver', Dire: 'En hiver', couleur: '#2864B7', classe: 'bleu texte', x: 1.15, y: 0, z: 2.6 },
];

// La saison habituelle en France ; plusieurs saisons quand elles conviennent toutes.
const PRODUITS = [
  { id: 'fraise', nom: 'la fraise', de: 'de la fraise', saisons: ['printemps', 'ete'], fait: 'Les fraises arrivent au printemps, et on en mange encore en été.' },
  { id: 'cerise', nom: 'la cerise', de: 'de la cerise', saisons: ['printemps', 'ete'], fait: "Les cerises mûrissent à la fin du printemps et au début de l'été." },
  { id: 'melon', nom: 'le melon', de: 'du melon', saisons: ['ete'], fait: "Le melon a besoin de beaucoup de chaleur : c'est un fruit d'été." },
  { id: 'pomme', nom: 'la pomme', de: 'de la pomme', saisons: ['automne', 'hiver'], fait: "On cueille les pommes en automne, et elles se gardent tout l'hiver." },
  { id: 'poire', nom: 'la poire', de: 'de la poire', saisons: ['automne'], fait: 'Les poires se récoltent en automne, comme les pommes.' },
  { id: 'citrouille', nom: 'la citrouille', de: 'de la citrouille', saisons: ['automne'], fait: 'La citrouille, comme le potiron, se récolte en automne.' },
  { id: 'poireau', nom: 'le poireau', de: 'du poireau', saisons: ['automne', 'hiver'], fait: "Le poireau aime le frais : on le récolte en automne et en hiver." },
  { id: 'orange', nom: "l'orange", de: "de l'orange", saisons: ['hiver'], fait: "L'orange mûrit en hiver, comme la clémentine." },
];
const TOTAL = PRODUITS.length;
const IDEE = 'Les fruits et les légumes poussent chacun à leur saison, quand il fait assez chaud ou assez frais pour eux.';
const DECALAGES = [[-0.22, 0.05], [0.22, 0.05], [0, -0.22], [0, 0.25], [-0.25, -0.2], [0.25, -0.2]];

export default {
  id: 'marche-saisons',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 4.2, 9], [0, 1.3, 0]], couche: [[0, 3.6, 10], [0, 1.3, 0]] });

    const M = (c) => new THREE.MeshLambertMaterial({ color: c });
    const forme = (geo, c, x = 0, y = 0, z = 0) => {
      const m = new THREE.Mesh(geo, M(c));
      m.position.set(x, y, z);
      m.castShadow = true;
      return m;
    };
    const baton = (a, b, r, c) => {
      const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
      const d = B.clone().sub(A);
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 6), M(c));
      m.position.copy(A).addScaledVector(d, 0.5);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
      m.castShadow = true;
      return m;
    };
    const feuille = (x, y, z, c = '#3E8E3A') => { const f = forme(new THREE.SphereGeometry(1, 10, 8), c, x, y, z); f.scale.set(0.16, 0.035, 0.08); return f; };

    // ---------- le marché : sol, étal, auvent rayé, cagette
    const sol = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 7.5), M('#E9D8B4'));
    sol.rotation.x = -Math.PI / 2;
    sol.position.set(0, 0.005, 0.8);
    sol.receiveShadow = true;
    scene.add(sol);
    const table = forme(new THREE.BoxGeometry(4.0, 1.3, 1.2), '#A86F3C', 0, 0.65, -1.2);
    table.receiveShadow = true;
    const plateau = forme(new THREE.BoxGeometry(4.15, 0.06, 1.3), '#C8955A', 0, 1.33, -1.2);
    plateau.receiveShadow = true;
    scene.add(table, plateau);
    // Fanions de saison aux couleurs du marché.
    const fanions=[];
    for(let i=0;i<8;i++){const m=forme(new THREE.ConeGeometry(.14,.22,3),['#e3a9c5','#f2b33d','#e8731a','#7f9ec4'][i%4],-1.75+i*.5,2.38,-1.2);m.rotation.z=Math.PI;scene.add(m);fanions.push(m);}
    for (const x of [-2.05, 2.05]) scene.add(forme(new THREE.CylinderGeometry(0.06, 0.06, 2.6, 8), '#8A5A33', x, 1.3, -1.6));
    for (let k = 0; k < 8; k++) scene.add(forme(new THREE.BoxGeometry(0.52, 0.3, 0.55), k % 2 ? '#FFF8EC' : '#E8731A', -1.82 + k * 0.52, 2.6, -1.55));
    const cagette = forme(new THREE.BoxGeometry(1.0, 0.45, 0.75), '#B98B55', 0, 0.225, 0.9);
    cagette.receiveShadow = true;
    scene.add(cagette);
    for (const y of [0.12, 0.32]) scene.add(forme(new THREE.BoxGeometry(1.02, 0.05, 0.77), '#8A5A33', 0, y, 0.9));

    // ---------- panneaux des saisons (texte et petit dessin dans un canvas)
    function icone(g, id, cx, cy) {
      g.fillStyle = g.strokeStyle = '#FFF8EC';
      g.lineCap = 'round';
      if (id === 'printemps') {
        for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; g.beginPath(); g.arc(cx + Math.cos(a) * 26, cy + Math.sin(a) * 26, 19, 0, Math.PI * 2); g.fill(); }
        g.fillStyle = '#F2B33D'; g.beginPath(); g.arc(cx, cy, 16, 0, Math.PI * 2); g.fill();
      } else if (id === 'ete') {
        g.beginPath(); g.arc(cx, cy, 28, 0, Math.PI * 2); g.fill();
        g.lineWidth = 8;
        for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; g.beginPath(); g.moveTo(cx + Math.cos(a) * 38, cy + Math.sin(a) * 38); g.lineTo(cx + Math.cos(a) * 56, cy + Math.sin(a) * 56); g.stroke(); }
      } else if (id === 'automne') {
        g.beginPath(); g.ellipse(cx, cy, 52, 28, -0.7, 0, Math.PI * 2); g.fill();
        g.strokeStyle = '#C0392B'; g.lineWidth = 6;
        g.beginPath(); g.moveTo(cx - 40, cy + 34); g.lineTo(cx + 34, cy - 30); g.stroke();
      } else {
        g.lineWidth = 8;
        for (let k = 0; k < 3; k++) {
          const a = (k / 3) * Math.PI;
          const dx = Math.cos(a) * 50, dy = Math.sin(a) * 50;
          g.beginPath(); g.moveTo(cx - dx, cy - dy); g.lineTo(cx + dx, cy + dy); g.stroke();
          for (const s of [-1, 1]) {
            const bx = cx + s * dx * 0.6, by = cy + s * dy * 0.6;
            for (const t of [-0.6, 0.6]) { const b = a + (s < 0 ? Math.PI : 0) + t * 1.2; g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + Math.cos(b) * 16, by + Math.sin(b) * 16); g.stroke(); }
          }
        }
      }
    }
    function panneau(s, l, h) {
      const c = document.createElement('canvas');
      c.width = 512; c.height = 176;
      const g = c.getContext('2d');
      const r = 36, x0 = 6, y0 = 6, w = 500, hh = 164;
      g.beginPath();
      g.moveTo(x0 + r, y0); g.lineTo(x0 + w - r, y0); g.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + r);
      g.lineTo(x0 + w, y0 + hh - r); g.quadraticCurveTo(x0 + w, y0 + hh, x0 + w - r, y0 + hh);
      g.lineTo(x0 + r, y0 + hh); g.quadraticCurveTo(x0, y0 + hh, x0, y0 + hh - r);
      g.lineTo(x0, y0 + r); g.quadraticCurveTo(x0, y0, x0 + r, y0); g.closePath();
      g.fillStyle = s.couleur; g.fill();
      g.lineWidth = 8; g.strokeStyle = '#FFF8EC'; g.stroke();
      icone(g, s.id, 92, 88);
      g.fillStyle = '#FFF8EC';
      g.font = '800 72px Nunito, "Trebuchet MS", sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(s.nom, 330, 94, 320);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      return new THREE.Mesh(new THREE.PlaneGeometry(l, h), new THREE.MeshBasicMaterial({ map: t, transparent: true }));
    }

    // ---------- les quatre paniers (osier dessiné en code)
    const paniers = SAISONS.map((s, i) => {
      const g = new THREE.Group();
      const cote = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.55, 0.6, 28, 1, true), new THREE.MeshLambertMaterial({ color: '#C8955A', side: THREE.DoubleSide }));
      cote.position.set(0, 0.3, 0);
      cote.castShadow = true;
      const fond = new THREE.Mesh(new THREE.CircleGeometry(0.55, 28), M('#6B4A2B'));
      fond.rotation.x = -Math.PI / 2;
      fond.position.set(0, 0.02, 0);
      const bord = forme(new THREE.TorusGeometry(0.7, 0.06, 8, 32), s.couleur, 0, 0.6, 0);
      bord.rotation.x = Math.PI / 2;
      g.add(cote, fond, bord);
      for (const [y, r] of [[0.2, 0.6], [0.4, 0.65]]) {
        const tresse = forme(new THREE.TorusGeometry(r, 0.022, 6, 32), '#9C6B3A', 0, y, 0);
        tresse.rotation.x = Math.PI / 2;
        g.add(tresse);
      }
      const pan = panneau(s, 1.4, 0.48);
      pan.position.set(0, 0.3, 0.72);
      g.add(pan);
      g.position.set(s.x, s.y, s.z);
      scene.add(g);
      api.touchable(g, () => choisir(i));
      return { s, groupe: g, contenu: 0 };
    });

    // ---------- les produits : pomme officielle, les autres en formes simples
    let pommeOfficielle = false;
    try { await api.chargerObjets(['pomme'], 0.9); pommeOfficielle = true; } catch (e) { pommeOfficielle = false; }

    const fabriquer = {
      fraise() {
        const g = new THREE.Group();
        const corps = forme(new THREE.ConeGeometry(0.38, 0.75, 20), '#D93030', 0, 0.4, 0);
        corps.rotation.x = Math.PI;
        const dessus = forme(new THREE.SphereGeometry(0.38, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), '#D93030', 0, 0.775, 0);
        dessus.scale.set(1, 0.35, 1);
        g.add(corps, dessus);
        for (let k = 0; k < 14; k++) {
          const t = 0.3 + (k % 3) * 0.22, a = k * 2.4, h = t * 0.75, r = 0.38 * t + 0.01;
          g.add(forme(new THREE.SphereGeometry(0.025, 6, 6), '#F2D46B', Math.sin(a) * r, 0.025 + h, Math.cos(a) * r));
        }
        g.add(forme(new THREE.ConeGeometry(0.3, 0.12, 7), '#3E8E3A', 0, 0.93, 0));
        g.add(forme(new THREE.CylinderGeometry(0.03, 0.03, 0.14, 6), '#2E6B2E', 0, 1.02, 0));
        return g;
      },
      cerise() {
        const g = new THREE.Group();
        g.add(forme(new THREE.SphereGeometry(0.2, 18, 14), '#B3122E', -0.2, 0.2, 0));
        g.add(forme(new THREE.SphereGeometry(0.2, 18, 14), '#B3122E', 0.2, 0.22, 0.06));
        g.add(baton([-0.2, 0.38, 0], [0, 0.95, 0], 0.018, '#5E7A2E'));
        g.add(baton([0.2, 0.4, 0.06], [0, 0.95, 0], 0.018, '#5E7A2E'));
        g.add(feuille(0.15, 0.93, 0));
        return g;
      },
      melon() {
        const g = new THREE.Group();
        const boule = new THREE.Group();
        boule.add(forme(new THREE.SphereGeometry(0.42, 28, 20), '#CFD99A'));
        for (let k = 0; k < 6; k++) {
          const t = forme(new THREE.TorusGeometry(0.42, 0.016, 6, 40), '#8DA35A');
          t.rotation.y = (k * Math.PI) / 6;
          boule.add(t);
        }
        boule.scale.set(1, 0.9, 1);
        boule.position.set(0, 0.38, 0);
        g.add(boule, forme(new THREE.CylinderGeometry(0.035, 0.035, 0.12, 6), '#5E7A2E', 0, 0.8, 0));
        return g;
      },
      pomme() {
        if (pommeOfficielle) return api.copie('pomme');
        const g = new THREE.Group();
        const b = forme(new THREE.SphereGeometry(0.4, 24, 18), '#C0392B', 0, 0.37, 0);
        b.scale.set(1, 0.9, 1);
        g.add(b, baton([0, 0.68, 0], [0.04, 0.88, 0], 0.025, '#6B4A2B'), feuille(0.14, 0.82, 0));
        return g;
      },
      poire() {
        const g = new THREE.Group();
        const profil = [[0, 0], [0.22, 0.02], [0.33, 0.12], [0.35, 0.25], [0.3, 0.4], [0.2, 0.52], [0.15, 0.62], [0.13, 0.72], [0.08, 0.8], [0, 0.83]]
          .map(([r, y]) => new THREE.Vector2(r, y));
        g.add(forme(new THREE.LatheGeometry(profil, 24), '#C9C437'));
        g.add(baton([0, 0.8, 0], [0.04, 0.98, 0], 0.025, '#6B4A2B'), feuille(0.14, 0.92, 0));
        return g;
      },
      citrouille() {
        const g = new THREE.Group();
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2;
          const l = forme(new THREE.SphereGeometry(0.32, 18, 14), '#E8731A', Math.sin(a) * 0.22, 0.25, Math.cos(a) * 0.22);
          l.scale.set(0.55, 0.78, 1);
          l.rotation.y = a;
          g.add(l);
        }
        g.add(forme(new THREE.CylinderGeometry(0.045, 0.06, 0.2, 7), '#4E7A2E', 0, 0.56, 0));
        g.scale.setScalar(0.82);
        const tout = new THREE.Group();
        tout.add(g);
        return tout;
      },
      poireau() {
        const g = new THREE.Group();
        g.add(forme(new THREE.CylinderGeometry(0.09, 0.09, 0.06, 10), '#D8CFA8', 0, 0.03, 0));
        g.add(forme(new THREE.CylinderGeometry(0.11, 0.11, 0.45, 14), '#F4F1E4', 0, 0.28, 0));
        g.add(forme(new THREE.CylinderGeometry(0.11, 0.11, 0.22, 14), '#B6D67A', 0, 0.61, 0));
        [-0.35, 0, 0.35].forEach((r, k) => {
          const f = forme(new THREE.BoxGeometry(0.14, 0.5, 0.03), '#3E7D3A', r * 0.25, 0.92, 0);
          f.rotation.set(0, k * 0.5, r);
          g.add(f);
        });
        return g;
      },
      orange() {
        const g = new THREE.Group();
        g.add(forme(new THREE.SphereGeometry(0.4, 24, 18), '#F39C12', 0, 0.4, 0));
        g.add(forme(new THREE.CylinderGeometry(0.03, 0.03, 0.06, 6), '#5E7A2E', 0, 0.81, 0), feuille(0.13, 0.82, 0));
        return g;
      },
    };

    // ---------- Renardeau et le panier compagnon
    renard.groupe.position.set(-1.95, 0, 0.6);
    renard.groupe.rotation.y = 0.35;
    renard.groupe.scale.setScalar(0.92);
    api.jouer('Wave_One_Hand');
    api.touchable(renard.groupe, () => {
      if (ouvert) { api.dire(`Où ranges-tu ${tirage[manche].nom} ?`); api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' }); }
    });
    let ami = null;
    try { ami = await api.objet('panier', { taille: 0.75, position: [1.95, 0, 0.6], tourne: -0.35, toucher: true }); } catch (e) { ami = null; }

    api.boutons(SAISONS.map((s, i) => ({ html: `<span style="font-size:clamp(11px,3.2vw,18px);line-height:1.12;display:block;overflow-wrap:anywhere">${s.nom}</span>`, classe: s.classe, action: () => choisir(i), touche: String(i + 1) })));

    const tirage = api.melanger(PRODUITS);
    let manche = -1, juste = 0, ouvert = false, fini = false, courant = null,reprise=false,reprises=0;

    const ecran = (v) => { const q = v.clone().project(camera); return [Math.round(((q.x + 1) / 2) * innerWidth), Math.round(((1 - q.y) / 2) * innerHeight)]; };
    const bonnesDe = (p) => p.saisons.map((id) => SAISONS.findIndex((s) => s.id === id));
    const exposer = () => {
      const p = manche >= 0 && manche < TOTAL ? tirage[manche] : null;
      window.__marcheSaisons = window['__marche-saisons'] = {
        ouvert, fini, manche, total: TOTAL,
        produit: p ? p.id : null,reprise,reprises,fanions:fanions.length,
        bonnes: p ? bonnesDe(p) : [],
        points: SAISONS.map((s) => ecran(new THREE.Vector3(s.x, s.y + 0.3, s.z + 0.72))),
      };
    };

    /** Le produit saute dans un panier et y reste (plus petit). */
    async function voler(item, k) {
      const p = paniers[k];
      const off = DECALAGES[p.contenu++ % DECALAGES.length];
      const haut = Math.max(item.position.y, p.s.y) + 1.4;
      api.tween(item.scale, { x: 0.55, y: 0.55, z: 0.55 }, 0.8, 'entreeSortie');
      await api.tween(item.position, { y: haut }, 0.3, 'sortie');
      await api.tween(item.position, { x: p.s.x + off[0], y: p.s.y + 0.22, z: p.s.z + off[1] }, 0.55, 'entreeSortie');
      api.etinceler(new THREE.Vector3(p.s.x, p.s.y + 0.8, p.s.z + 0.3), '#F2B33D');
    }

    const finir = () => {
      fini = true;
      ouvert = false;
      api.boutons([]);
      hud.consigne('');
      hud.question('Un fruit de saison a mûri au soleil : il est souvent plus savoureux.');
      api.dire('Un fruit de saison a mûri au soleil : il est souvent plus savoureux.');
      exposer();
      api.jouer(juste >= 5 ? 'Victory_Cheer' : 'Motivational_Cheer');
      ami?.jouer('Danse');
      api.terminer(juste >= 7 ? 3 : juste >= 5 ? 2 : 1, `${juste} sur ${TOTAL} du premier coup ! Chaque fruit et chaque légume a sa saison.`);
    };

    const nouvelle = () => {
      manche++;reprise=false;
      if (manche >= TOTAL) return finir();
      const p = tirage[manche];
      courant = fabriquer[p.id]();
      courant.position.set(0, 0.45, 0.9);
      courant.scale.setScalar(0.01);
      scene.add(courant);
      api.tween(courant.scale, { x: 1, y: 1, z: 1 }, 0.5, 'rebond');
      hud.consigne(`Produit ${manche + 1} / ${TOTAL} : touche un panier`);
      const q = `Où ranges-tu ${p.nom} ?`;
      hud.question(q);
      api.dire(q);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.apres(0.5, () => { ouvert = true; exposer(); });
    };

    function choisir(i) {
      if (!ouvert || fini || i < 0) return;
      ouvert = false;
      exposer();
      const p = tirage[manche];
      const s = SAISONS[i];
      const bonnes = bonnesDe(p);
      const item = courant;
      courant = null;
      hud.temps((manche + 1) / TOTAL);
      if (bonnes.includes(i)) {
        if(!reprise)hud.score(++juste);else reprises++;
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        hud.question(`Bravo ! ${p.fait}`);
        api.dire(`Bravo ! ${p.fait}`);
        api.jouer(juste % 3 === 0 ? 'Hop_with_Arms_Raised' : 'Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        ami?.reagir(true);
        voler(item, i);
        api.apres(4.5, nouvelle);
      } else {
        const liste = bonnes.map((k) => SAISONS[k].dire).join(' ou ');
        const texte = `${s.Dire}, ce n'est pas la saison ${p.de}. ${p.fait}`;
        const g = paniers[i].groupe;
        api.tween(g.rotation, { z: 0.12 }, 0.1, 'sortie').then(() => api.tween(g.rotation, { z: 0 }, 0.5, 'elastique'));
        hud.bandeau(`Plutôt ${liste}`, '#C0392B', 2200);
        hud.question(texte);
        api.dire(`Pas tout à fait. ${texte}`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Talk_with_Left_Hand_Raised' });
        ami?.reagir(false);
        if(!reprise){reprise=true;courant=item;for(const k of bonnes)api.etinceler(new THREE.Vector3(SAISONS[k].x,SAISONS[k].y+.8,SAISONS[k].z+.3),'#F2B33D');api.apres(5,()=>{hud.question('Réessaie : où ranges-tu '+p.nom+' ?');api.dire('Choisis un panier de saison.');ouvert=true;exposer();});}else{voler(item,bonnes[0]);api.apres(6.5,nouvelle);}
      }
    }

    hud.consigne('Range chaque produit dans le panier de sa saison.');
    hud.question(IDEE);
    hud.temps(0);
    hud.score(0);
    api.dire(`Le marché des saisons ! ${IDEE} Range chaque produit dans le panier de sa saison.`);
    exposer();
    api.apres(6, nouvelle);

    return (dt) => {
      // le produit tourne doucement sur la cagette pour bien le voir
      if (courant) courant.rotation.y += dt * 0.7;
    };
  },
};
