// jeux/recette-ordre.js
// Jeu — La recette en ordre (cuisine, après la leçon « Lire une recette »).
// Un tableau de recette est dessiné en code : titre, nombre de parts, temps, ingrédients, ustensiles, puis les
// étapes numérotées, d'abord vides. Trois recettes à la suite : crêpes, salade de fruits, pain.
// L'enfant touche, parmi les gros boutons, l'étape qui vient ensuite. Le code vérifie chaque choix avec les
// étapes qui doivent être faites avant. Quand deux étapes peuvent se faire dans n'importe quel ordre, les deux
// sont acceptées, et Renardeau le dit. Une erreur est expliquée et le bouton choisi disparaît. Pas de chrono.
// Couteau, four et feu : toujours avec un adulte (écrit dans les étapes et dit par Renardeau).

const RECETTES = [
  {
    id: 'crepes', titre: 'Les crêpes',
    parts: 'Pour 4 personnes · Préparation 10 min · Cuisson 20 min',
    ingredients: '250 g de farine, 4 œufs, 50 cl de lait',
    ustensiles: 'saladier, bol, fouet, louche, poêle',
    lecture: 'Les crêpes, pour 4 personnes. On lit tout avant de commencer : 250 grammes de farine, 4 œufs et 50 centilitres de lait. Attention aux allergies aux œufs ou au lait !',
    decor: ['sachet-ferme', 'gobelet', 'bocal-ouvert'],
    fin: 'Les crêpes sont prêtes !',
    etapes: [
      { id: 'oeufs', court: '🥚 Œufs', long: 'Casser les 4 œufs dans un bol.', nom: 'casser les œufs', avant: [] },
      { id: 'farine', court: '🌾 Farine', long: 'Verser la farine dans le saladier.', nom: 'verser la farine', avant: [] },
      { id: 'melanger', court: '🥄 Mélanger', long: 'Ajouter les œufs et le lait, mélanger.', nom: 'mélanger', avant: ['oeufs', 'farine'],
        pourquoi: "Pour mélanger, il faut d'abord les œufs et la farine." },
      { id: 'cuire', court: '🍳 Cuire', long: 'Cuire les crêpes avec un adulte.', nom: 'cuire les crêpes', avant: ['melanger'],
        pourquoi: 'On cuit seulement quand la pâte est prête.' },
    ],
  },
  {
    id: 'salade', titre: 'La salade de fruits',
    parts: 'Pour 4 personnes · Préparation 15 min · Sans cuisson',
    ingredients: "2 pommes, 2 bananes, 1 orange, le jus d'un citron",
    ustensiles: 'couteau, planche, presse-agrumes, saladier',
    lecture: "Une salade de fruits pour 4 personnes. Il faut 2 pommes, 2 bananes, 1 orange et le jus d'un citron. Le couteau, c'est toujours avec un adulte.",
    decor: ['pomme', 'pomme', 'bocal-ouvert'],
    fin: 'La salade de fruits est prête !',
    etapes: [
      { id: 'laver', court: '💧 Laver', long: 'Laver les pommes.', nom: 'laver les pommes', avant: [] },
      { id: 'presser', court: '🍋 Presser', long: 'Presser le citron, avec un adulte.', nom: 'presser le citron', avant: [] },
      { id: 'couper', court: '🍎 Couper', long: 'Éplucher et couper, avec un adulte.', nom: 'couper les fruits', avant: ['laver'],
        pourquoi: 'On lave les pommes avant de les couper.' },
      { id: 'melanger', court: '🥣 Mélanger', long: 'Mélanger les fruits et le jus.', nom: 'mélanger', avant: ['couper', 'presser'],
        pourquoi: 'On mélange quand les fruits sont coupés et le citron pressé.' },
    ],
  },
  {
    id: 'pain', titre: 'Le pain',
    parts: 'Pour 1 pain · Préparation 15 min · Repos 1 h · Cuisson 30 min',
    ingredients: "500 g de farine, 30 cl d'eau, 1 sachet de levure, du sel",
    ustensiles: 'saladier, plaque, four',
    lecture: "Un pain. Il faut 500 grammes de farine, 30 centilitres d'eau, de la levure et du sel. Le four, c'est toujours avec un adulte.",
    decor: ['sachet-ferme', 'gobelet', 'sachet-ouvert'],
    fin: 'Le pain est cuit !',
    etapes: [
      { id: 'pate', court: '🥣 Pâte', long: 'Mélanger tout et pétrir la pâte.', nom: 'faire la pâte', avant: [] },
      { id: 'lever', court: '⏳ Lever', long: 'Laisser lever la pâte 1 heure.', nom: 'laisser lever la pâte', avant: ['pate'],
        pourquoi: "La pâte doit d'abord être faite pour pouvoir lever." },
      { id: 'four', court: '🔥 Allumer', long: 'Allumer le four avec un adulte.', nom: 'allumer le four', avant: ['pate'],
        pourquoi: 'On allume le four quand la pâte est faite, pas avant.' },
      { id: 'cuire', court: '🍞 Cuire', long: 'Cuire 30 minutes, avec un adulte.', nom: 'cuire le pain', avant: ['lever', 'four'],
        pourquoi: 'Pour cuire, la pâte doit avoir levé et le four être chaud.' },
    ],
  },
];
// une manche = un choix ; la dernière étape de chaque recette se place toute seule
const TOTAL = RECETTES.reduce((s, r) => s + r.etapes.length - 1, 0);
const IDEE = 'Une recette explique comment préparer un plat. Ses étapes sont numérotées dans l\'ordre.';
const COULEURS = ['', 'vert', 'bleu', 'violet'];

export default {
  id: 'recette-ordre',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 3.2, 10], [0, 3.2, 0]], couche: [[0, 3.3, 9.5], [0, 3.0, 0]] });
    await api.chargerObjets(['sachet-ferme', 'sachet-ouvert', 'gobelet', 'bocal-ouvert', 'pomme', 'crepe'], 0.45);

    // ---------- tableau de la recette (dessiné en code, texte dans un canvas)
    const W = 1000, H = 680, LARG = 5.0, HAUT = 3.4, CY = 3.35;
    const can = document.createElement('canvas');
    can.width = W; can.height = H;
    const ctx = can.getContext('2d');
    const tex = new THREE.CanvasTexture(can);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    const cadre = new THREE.Mesh(new THREE.BoxGeometry(LARG + 0.2, HAUT + 0.2, 0.1), new THREE.MeshLambertMaterial({ color: '#1F5B45' }));
    cadre.position.set(0, CY, -0.06);
    cadre.castShadow = true;
    const feuille = new THREE.Mesh(new THREE.PlaneGeometry(LARG, HAUT), new THREE.MeshBasicMaterial({ map: tex }));
    feuille.position.set(0, CY, 0.01);
    scene.add(cadre, feuille);
    for (const x of [-2.2, 2.2]) {
      const pied = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, CY - HAUT / 2, 12), new THREE.MeshLambertMaterial({ color: '#1F5B45' }));
      pied.position.set(x, (CY - HAUT / 2) / 2, -0.08);
      scene.add(pied);
    }

    // ---------- table de cuisine (formes simples)
    const bois = new THREE.MeshLambertMaterial({ color: '#8a5a33' });
    const plateau = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.1, 1.1), new THREE.MeshLambertMaterial({ color: '#E8C99A' }));
    plateau.position.set(0.6, 0.85, 1.3);
    plateau.castShadow = plateau.receiveShadow = true;
    scene.add(plateau);
    for (const [x, z] of [[-0.6, 0.85], [1.8, 0.85], [-0.6, 1.75], [1.8, 1.75]]) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.8, 0.1), bois);
      p.position.set(x, 0.4, z);
      scene.add(p);
    }
    const nappe = new THREE.Mesh(new THREE.BoxGeometry(2.62, 0.02, 0.3), new THREE.MeshLambertMaterial({ color: '#C0392B' }));
    nappe.position.set(0.6, 0.91, 1.3);
    scene.add(nappe);
    const dessous=[];
    for(let i=0;i<6;i++)for(let j=0;j<2;j++){const a=new THREE.Mesh(new THREE.BoxGeometry(.16,.022,.12),new THREE.MeshLambertMaterial({color:(i+j)%2?'#fff8ec':'#d99e90'}));a.position.set(.1+i*.18,.925,1.23+j*.13);scene.add(a);dessous.push(a);}

    let decor = null;
    const poserDecor = (noms) => {
      if (decor) scene.remove(decor);
      decor = new THREE.Group();
      noms.forEach((n, i) => {
        const o = api.copie(n);
        o.position.set(-0.05 + i * 0.6, 0.92, 1.25);
        decor.add(o);
      });
      scene.add(decor);
    };

    // ---------- Renardeau, à côté de la table
    renard.groupe.position.set(-1.5, 0, 2.2);
    renard.groupe.scale.setScalar(0.8);
    renard.groupe.rotation.set(0, 0.35, 0);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    api.touchable(renard.groupe, () => { if (ouvert) { api.dire(question()); api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' }); } });
    api.boutons([]);

    // ---------- état
    let r = -1, rec = RECETTES[0], faites = [], ordre = [], offerts = [], exclus = new Set();
    let manche = -1, juste = 0, erreurs = 0, ouvert = false, fini = false, essai = 0,indices=0,indiceEssai=-1;

    const LIGNE = (i) => 300 + i * 95;
    const ecrire = (t, x, y, taille, couleur, poids, max) => {
      let s = taille;
      ctx.font = `${poids} ${s}px "Nunito", system-ui, sans-serif`;
      while (ctx.measureText(t).width > max && s > 18) { s -= 2; ctx.font = `${poids} ${s}px "Nunito", system-ui, sans-serif`; }
      ctx.fillStyle = couleur;
      ctx.fillText(t, x, y);
    };
    const dessiner = () => {
      ctx.fillStyle = '#FFF8EC';
      ctx.fillRect(0, 0, W, H);
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ecrire(rec.titre, 36, 58, 64, '#E8731A', 800, W - 72);
      ecrire(rec.parts, 36, 122, 32, '#2864B7', 700, W - 72);
      ecrire(`Ingrédients : ${rec.ingredients}`, 36, 172, 32, '#23324A', 600, W - 72);
      ecrire(`Ustensiles : ${rec.ustensiles}`, 36, 220, 32, '#23324A', 600, W - 72);
      ctx.fillStyle = '#E8731A';
      ctx.fillRect(36, 250, W - 72, 5);
      rec.etapes.forEach((_, i) => {
        const y = LIGNE(i);
        const e = faites[i];
        if (!e && i === faites.length && ouvert) { ctx.fillStyle = '#FCE3C8'; ctx.fillRect(24, y - 42, W - 48, 84); }
        ctx.fillStyle = e ? '#2E8B57' : '#9AA3AF';
        ctx.beginPath();
        ctx.arc(76, y, 32, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.font = '800 38px "Nunito", system-ui, sans-serif';
        ctx.fillText(String(i + 1), 76, y + 2);
        ctx.textAlign = 'left';
        ecrire(e ? e.long : '?', 130, y, 44, e ? '#23324A' : '#9AA3AF', 700, W - 170);
      });
      tex.needsUpdate = true;
    };
    const pointLigne = (i) => new THREE.Vector3(-1.2, CY + HAUT / 2 - (LIGNE(i) / H) * HAUT, 0.3);

    const possible = (e) => e.avant.every((id) => faites.some((f) => f.id === id));
    const restantes = () => rec.etapes.filter((e) => !faites.includes(e));
    const question = () => (faites.length === 0 ? 'Étape 1 : par quoi commence-t-on ?' : `Étape ${faites.length + 1} : et ensuite ?`);

    const exposer = () => {
      const els = [...document.querySelectorAll('#bas button')];
      window.__recette = {
        ouvert, fini, manche, essai,indices,dessous:dessous.length,
        bons: offerts.map((e, i) => (possible(e) ? i : -1)).filter((i) => i >= 0),
        points: els.slice(0,offerts.length).map((b) => { const q = b.getBoundingClientRect(); return [Math.round(q.left + q.width / 2), Math.round(q.top + q.height / 2)]; }),
      };
    };

    const finir = () => {
      fini = true;
      ouvert = false;
      api.boutons([]);
      hud.question(null);
      hud.consigne('');
      hud.temps(1);
      api.jouer(juste >= TOTAL / 2 ? 'Victory_Cheer' : 'Motivational_Cheer');
      const s = juste > 1 ? 's' : '';
      api.terminer(juste >= 7 ? 3 : juste >= 5 ? 2 : 1,
        `${juste} étape${s} trouvée${s} du premier coup sur ${TOTAL}. Une recette se lit en entier, puis étape par étape !`);
      exposer();
    };

    const ouvrir = () => {
      if (fini) return;
      offerts = ordre.filter((e) => !exclus.has(e.id) && !faites.includes(e));
      api.boutons([...offerts.map(e=>({html:`<span style="font-size:clamp(12px,4vw,20px);line-height:1.04;display:block;overflow-wrap:anywhere">${e.court}</span>`,classe:`${COULEURS[rec.etapes.indexOf(e)]} texte`,action:()=>choisir(e)})),{html:'<span style="font-size:12px">Indice</span>',classe:'texte violet',action:()=>{if(!ouvert||indiceEssai===essai)return;indiceEssai=essai;indices++;const faux=offerts.find(e=>!possible(e));const t=faux?faux.pourquoi:'Regarde les étapes déjà faites et les ingrédients.';hud.question(t);api.dire(t);exposer();}}]);
      hud.question(question());
      ouvert = true;
      essai++;
      dessiner();
      exposer();
    };

    const nouvelleManche = () => {
      manche++;
      erreurs = 0;
      exclus = new Set();
      ordre = api.melanger(restantes());
      hud.consigne(`${rec.titre} — choix ${manche + 1} / ${TOTAL}`);
      api.dire(question());
      ouvrir();
    };

    const finRecette = (derniere) => {
      faites.push(derniere);
      dessiner();
      api.etinceler(pointLigne(faites.length - 1));
      const t = `Pour finir : ${derniere.long.charAt(0).toLowerCase()}${derniere.long.slice(1)} ${rec.fin}`;
      hud.question(t);
      api.dire(t);
      hud.bandeau(rec.fin, '#2E8B57', 1600);
      api.jouer('Hop_with_Arms_Raised', { boucle: false, puis: 'Idle_11' });
      if (rec.id === 'crepes') {
        const c = api.copie('crepe');
        c.position.set(0.6, 0.92, 1.7);
        c.scale.setScalar(0.01);
        decor.add(c);
        api.tween(c.scale, { x: 1, y: 1, z: 1 }, 0.5, 'rebond');
      } else if (rec.id === 'pain') {
        api.objet('pain', { taille: 0.5, position: [0.6, 0.92, 1.7] }).then((p) => p?.reagir(true)).catch(() => {});
      }
      api.etinceler(new THREE.Vector3(0.6, 1.4, 1.7));
      api.apres(5, nouvelleRecette);
    };

    const choisir = (e) => {
      if (!ouvert || fini) return;
      ouvert = false;
      api.boutons([]);
      if (possible(e)) {
        const autres = restantes().filter((x) => x !== e && possible(x));
        faites.push(e);
        dessiner();
        exposer();
        if (erreurs === 0) hud.score(++juste);
        hud.temps((manche + 1) / TOTAL);
        hud.bandeau(erreurs === 0 ? 'Bravo !' : 'Bien joué !', '#2E8B57', 900);
        api.etinceler(pointLigne(faites.length - 1));
        let t = `Étape ${faites.length} : ${e.long}`;
        if (autres.length) t += ` Tu pouvais aussi ${autres[0].nom} d'abord : les deux ordres marchent.`;
        hud.question(t);
        api.dire(t);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        const reste = restantes();
        api.apres(4, () => (reste.length === 1 ? finRecette(reste[0]) : nouvelleManche()));
      } else {
        erreurs++;
        exclus.add(e.id);
        dessiner();
        exposer();
        const t = `Pas encore ! ${e.pourquoi}`;
        hud.question(t);
        api.dire(t);
        hud.bandeau('Pas encore', '#C0392B', 1400);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        api.apres(4, ouvrir);
      }
    };

    function nouvelleRecette() {
      r++;
      if (r >= RECETTES.length) return finir();
      rec = RECETTES[r];
      faites = [];
      poserDecor(rec.decor);
      ouvert = false;
      dessiner();
      api.boutons([]);
      hud.consigne(`Recette ${r + 1} / ${RECETTES.length} : ${rec.titre}`);
      hud.question('Lis toute la recette avant de commencer.');
      api.dire(rec.lecture);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      exposer();
      api.apres(6, nouvelleManche);
    }

    hud.consigne('La recette en ordre');
    hud.question(IDEE);
    hud.temps(0);
    hud.score(0);
    hud.vies(null);
    api.dire(`${IDEE} Le couteau, le four et le feu : toujours avec un adulte.`);
    poserDecor(rec.decor);
    dessiner();
    exposer();
    api.apres(5, nouvelleRecette);

    return () => {};
  },
};
