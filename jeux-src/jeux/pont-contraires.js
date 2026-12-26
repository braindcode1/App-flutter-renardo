// jeux/pont-contraires.js
// Jeu — Le pont des contraires (français, leçon 104 « Les contraires et les familles de mots »).
// Une rivière coule vers l'enfant. Un mot est écrit sur le panneau de la rive gauche ; trois planches flottent
// sur l'eau. L'enfant touche la planche qui porte le contraire du mot : elle vole se poser sur le pont et
// Renardeau avance d'un pas. Les pièges sont des mots de la même famille (« colle »), des mots avec « re »
// (« recoller », c'est coller encore) ou les contraires d'un autre mot. Une erreur est expliquée, puis l'enfant
// réessaie. Pas de chrono, pas de vies. Le score compte les planches trouvées du premier coup.
// Décor dessiné en code (eau, planches, panneau, poteaux) ; modèles : Renardeau et le canard officiel.

// t : 're' (re = encore), 'famille' (même famille), 'pareil' (veut presque dire la même chose),
// 'autre' (contraire d'un autre mot, donné dans `de`).
export const PAIRES = [
  { mot: 'lourd', contraire: 'léger', pieges: [{ m: 'alourdir', t: 'famille' }, { m: 'lent', t: 'autre', de: 'rapide' }] },
  { mot: 'visible', contraire: 'invisible', pieges: [{ m: 'vision', t: 'famille' }, { m: 'propre', t: 'autre', de: 'sale' }] },
  { mot: 'coller', contraire: 'décoller', pieges: [{ m: 'recoller', t: 're' }, { m: 'colle', t: 'famille' }] },
  { mot: 'monter', contraire: 'descendre', pieges: [{ m: 'remonter', t: 're' }, { m: 'montée', t: 'famille' }] },
  { mot: 'faire', contraire: 'défaire', pieges: [{ m: 'refaire', t: 're' }, { m: 'froid', t: 'autre', de: 'chaud' }] },
  { mot: 'ouvrir', contraire: 'fermer', pieges: [{ m: 'rouvrir', t: 're' }, { m: 'ouverture', t: 'famille' }] },
  { mot: 'heureux', contraire: 'malheureux', pieges: [{ m: 'content', t: 'pareil' }, { m: 'petit', t: 'autre', de: 'grand' }] },
  { mot: 'possible', contraire: 'impossible', pieges: [{ m: 'vide', t: 'autre', de: 'plein' }, { m: 'léger', t: 'autre', de: 'lourd' }] },
  { mot: 'connu', contraire: 'inconnu', pieges: [{ m: 'connaître', t: 'famille' }, { m: 'nuit', t: 'autre', de: 'jour' }] },
  { mot: 'chaud', contraire: 'froid', pieges: [{ m: 'chauffer', t: 'famille' }, { m: 'sale', t: 'autre', de: 'propre' }] },
  { mot: 'plein', contraire: 'vide', pieges: [{ m: 'triste', t: 'autre', de: 'joyeux' }, { m: 'rapide', t: 'autre', de: 'lent' }] },
  { mot: 'grand', contraire: 'petit', pieges: [{ m: 'grandir', t: 'famille' }, { m: 'léger', t: 'autre', de: 'lourd' }] },
  { mot: 'jour', contraire: 'nuit', pieges: [{ m: 'journée', t: 'famille' }, { m: 'fermer', t: 'autre', de: 'ouvrir' }] },
  { mot: 'propre', contraire: 'sale', pieges: [{ m: 'propreté', t: 'famille' }, { m: 'froid', t: 'autre', de: 'chaud' }] },
  { mot: 'allumer', contraire: 'éteindre', pieges: [{ m: 'rallumer', t: 're' }, { m: 'petit', t: 'autre', de: 'grand' }] },
];
const OBLIGES = ['lourd', 'visible', 'coller', 'heureux', 'possible']; // les exemples de la leçon sont toujours joués
const MANCHES = 8;
const PREFIXES = ['mal', 'in', 'im', 'dé'];
const IDEE = "Deux mots contraires veulent dire l'inverse, comme lourd et léger, ou visible et invisible.";
const Z_PONT = 0.3;
const Z_EAU = 6.5;
const Y0 = 0.34;
const INCLINE = 0.85;
const X_PLANCHES = [-1.48, 0, 1.48];
const XS = Array.from({ length: MANCHES }, (_, i) => -2.4 + 0.3 + i * 0.6);

/** Espaces insécables du français (jamais de « ? » seul en début de ligne). */
const nb = (t) => t.replace(/« /g, '«\u00a0').replace(/ ([»?!:;])/g, '\u00a0$1');

/** Pourquoi le mot touché n'est pas le contraire (calculé à partir du type de piège). */
export const pourquoi = (it, p) => {
  if (p.t === 're') return `Re veut dire « encore » : ${p.m}, c'est ${it.mot} encore. Ce n'est pas le contraire.`;
  if (p.t === 'famille') return `« ${p.m} » est de la même famille que « ${it.mot} ». Il parle de la même chose, ce n'est pas l'inverse.`;
  if (p.t === 'pareil') return `« ${p.m} » veut presque dire la même chose que « ${it.mot} ». Cherche l'inverse.`;
  return `« ${p.m} » est le contraire de « ${p.de} ». Cherche le contraire de « ${it.mot} ».`;
};
/** Le petit morceau ajouté au début du mot, s'il y en a un (« in » dans invisible). */
export const morceau = (it) => PREFIXES.find((p) => it.contraire === p + it.mot);

export default {
  id: 'pont-contraires',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 6, 13.5], [0, 1, 1]], couche: [[0, 4.8, 12], [0, 1, 1]] });
    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });

    // ---------- textes peints dans un canvas
    function peindre(ctx, w, h, texte, fond, bord) {
      ctx.fillStyle = bord;
      ctx.fillRect(0, 0, w, h);
      const m = Math.round(h * 0.07);
      ctx.fillStyle = fond;
      ctx.fillRect(m, m, w - 2 * m, h - 2 * m);
      const police = (n) => `800 ${n}px "Nunito", "Trebuchet MS", Arial, sans-serif`;
      let t = Math.round(h * 0.6);
      ctx.font = police(t);
      while (t > 12 && ctx.measureText(texte).width > w * 0.86) { t -= 3; ctx.font = police(t); }
      ctx.fillStyle = '#23324A';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(texte, w / 2, h / 2 + t * 0.04);
    }
    function ecriteau(texte, w, h, fond, bord) {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      const ecrire = (t) => { peindre(c.getContext('2d'), w, h, t, fond, bord); tex.needsUpdate = true; };
      ecrire(texte);
      return { tex, ecrire };
    }

    // ---------- la rivière, ses bords et ses petites vagues
    const eau = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 70), mat('#4FA3E0'));
    eau.rotation.set(-Math.PI / 2, 0, 0);
    eau.position.set(0, 0.015, -20);
    eau.receiveShadow = true;
    scene.add(eau);
    for (const x of [-2.46, 2.46]) {
      const bord = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 70), mat('#8A5A33'));
      bord.position.set(x, 0.07, -20);
      bord.receiveShadow = true;
      scene.add(bord);
    }
    const vagues = [];
    for (let i = 0; i < 16; i++) {
      const v = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.07), new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.55 }));
      v.rotation.set(-Math.PI / 2, 0, 0);
      v.position.set(-2 + ((i * 7) % 9) * 0.5, 0.025, -22 + i * 2.2);
      scene.add(v);
      vagues.push(v);
    }

    // Berges paysagées, galets, roseaux et repères de construction (8 planches).
    for(const x of [-2.8,2.8])for(let i=0;i<9;i++){
      const g=new THREE.Mesh(new THREE.DodecahedronGeometry(.2,0),mat(i%2?'#BAB8AA':'#8F9A91'));g.scale.set(1,.5,1.15);g.position.set(x,.09,-6+i*1.35);scene.add(g);
      if(i%2===0)for(let j=0;j<3;j++){const f=new THREE.Mesh(new THREE.CylinderGeometry(.025,.04,.5,5),mat('#6D9A54'));f.rotation.z=(j-1)*.27;f.position.set(x+(j-1)*.12,.25,-6+i*1.35);scene.add(f);}
    }
    const reperePont=XS.map(x=>{const f=new THREE.Mesh(new THREE.BoxGeometry(.48,.025,.79),new THREE.MeshLambertMaterial({color:'#D0E5F0',transparent:true,opacity:.38}));f.position.set(x,.035,Z_PONT);scene.add(f);return f;});
    // ---------- poteaux du pont
    for (const x of [-2.55, 2.55]) {
      for (const z of [Z_PONT - 0.75, Z_PONT + 0.75]) {
        const poteau = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 1.0, 10), mat('#8A5A33'));
        poteau.position.set(x, 0.5, z);
        poteau.castShadow = true;
        scene.add(poteau);
      }
    }

    // ---------- le panneau de la rive gauche, qui porte le mot
    const panneau = ecriteau('Contraires', 640, 260, '#FFF8EC', '#8A5A33');
    const panneauG = new THREE.Group();
    const dos = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.06, 0.1), mat('#A86F3B'));
    dos.castShadow = true;
    const facePanneau = new THREE.Mesh(new THREE.PlaneGeometry(2.36, 0.96), new THREE.MeshBasicMaterial({ map: panneau.tex }));
    facePanneau.position.set(0, 0, 0.056);
    panneauG.add(dos, facePanneau);
    panneauG.position.set(-2.5, 2.35, -1);
    scene.add(panneauG);
    for (const x of [-3.35, -2.65]) {
      const pied = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 1.9, 10), mat('#8A5A33'));
      pied.position.set(x, 0.95, -1.06);
      pied.castShadow = true;
      scene.add(pied);
    }

    // ---------- Renardeau sur la rive gauche, le canard sur l'eau
    renard.groupe.position.set(-3.0, 0, Z_PONT);
    renard.groupe.scale.setScalar(0.9);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    let ami = null;
    try { ami = await api.animal('canard', { taille: 0.6, position: [1.7, 0, 3.2], tourne: -0.4, toucher: false }); } catch (e) { ami = null; }
    api.boutons([]);

    // ---------- état de la partie
    const obliges = PAIRES.filter((p) => OBLIGES.includes(p.mot));
    const autres = api.melanger(PAIRES.filter((p) => !OBLIGES.includes(p.mot))).slice(0, MANCHES - obliges.length);
    const tirage = api.melanger([...obliges, ...autres]);
    let manche = -1, juste = 0, erreurs = 0, ouvert = false, fini = false, bon = -1, item = null, temps = 0;
    let planches = [];

    const ecran = (v) => {
      const p = v.clone().project(camera);
      return [Math.round(((p.x + 1) / 2) * innerWidth), Math.round(((1 - p.y) / 2) * innerHeight)];
    };
    const exposer = () => {
      window['__pont-contraires'] = {
        ouvert, fini, manche, bon, item, erreurs, repere:reperePont.filter(x=>!x.visible).length,
        points: planches.map((p) => (p.vole || p.grise ? null : ecran(p.g.position))),
      };
    };
    const question = () => nb(`Le contraire de « ${item.mot} » ?`);

    /** Une planche qui flotte, avec un mot écrit dessus, inclinée vers l'enfant. */
    function creerPlanche(c, x, i) {
      const g = new THREE.Group();
      const bois = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.12, 0.72), mat('#B9814A'));
      bois.castShadow = true;
      const ecr = ecriteau(c.m, 512, 236, '#FFF8EC', '#8A5A33');
      const face = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.6), new THREE.MeshBasicMaterial({ map: ecr.tex }));
      face.rotation.set(-Math.PI / 2, 0, 0);
      face.position.set(0, 0.062, 0);
      g.add(bois, face);
      g.position.set(x, Y0, Z_EAU);
      g.rotation.set(INCLINE, 0, 0);
      g.scale.setScalar(0.01);
      scene.add(g);
      api.tween(g.scale, { x: 1, y: 1, z: 1 }, 0.5, 'rebond');
      const p = { ...c, g, bois, face, tex: ecr.tex, i, vole: false, grise: false };
      api.touchable(g, () => toucher(p));
      return p;
    }
    const couler = (q) => {
      q.vole = true;
      api.intouchable(q.g);
      api.tween(q.g.position, { y: -0.2 }, 0.5, 'entreeSortie');
      api.tween(q.g.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.5, 'entreeSortie').then(() => { scene.remove(q.g); q.tex.dispose(); });
    };

    /** Renardeau marche jusqu'à x (de profil), puis se retourne vers l'enfant. */
    async function marcher(x, y) {
      const g = renard.groupe;
      const dx = x - g.position.x;
      api.tween(g.rotation, { y: dx >= 0 ? Math.PI / 2 : -Math.PI / 2 }, 0.2, 'sortie');
      api.jouer('Walking');
      await api.tween(g.position, { x, y }, Math.max(0.6, Math.abs(dx) * 1.2), 'lineaire');
      api.jouer('Idle_11');
      await api.tween(g.rotation, { y: 0 }, 0.25, 'sortie');
    }

    const nouvelle = () => {
      manche++;
      if (manche >= MANCHES) { void traverser(); return; }
      item = tirage[manche];
      erreurs = 0;
      const pieges = item.pieges.filter((p) => p.m !== item.contraire && p.m !== item.mot).slice(0, 2);
      const choix = api.melanger([{ m: item.contraire, juste: true }, ...pieges.map((p) => ({ ...p, juste: false }))]);
      planches = choix.map((c, i) => creerPlanche(c, X_PLANCHES[i], i));
      bon = choix.findIndex((c) => c.juste);
      panneau.ecrire(item.mot);
      panneauG.scale.set(0.85, 0.85, 0.85);
      api.tween(panneauG.scale, { x: 1, y: 1, z: 1 }, 0.5, 'rebond');
      api.boutons([{html:"🔊 Mot",classe:"bleu texte",touche:" ",action:()=>{if(ouvert)api.dire(question());}}]);
      hud.consigne(`Planche ${manche + 1} / ${MANCHES} : touche le contraire`);
      hud.question(question());
      api.dire(`Le contraire de ${item.mot} ?`);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.apres(0.6, () => { ouvert = true; exposer(); });
    };

    async function toucher(p) {
      if (!ouvert || fini || p.grise || p.vole) return;
      ouvert = false;
      exposer();
      if (p.juste) {
        if (erreurs === 0) hud.score(++juste);
        hud.temps((manche + 1) / MANCHES);
        p.vole = true;
        api.intouchable(p.g);
        for (const q of planches) if (q !== p) couler(q);
        exposer();
        hud.bandeau(erreurs === 0 ? 'Bravo !' : 'Bien joué !', '#2E8B57', 900);
        const mo = morceau(item);
        const phrase = `Oui ! « ${item.mot} » et « ${item.contraire} » sont contraires.` + (mo ? ` On a mis « ${mo} » au début du mot.` : '');
        hud.question(nb(phrase));
        api.dire(phrase);
        ami?.reagir(true);
        api.etinceler(p.g.position.clone());
        // la planche vole se poser sur le pont, dans le sens du chemin
        const xs = XS[manche];reperePont[manche].visible=false;
        api.tween(p.g.rotation, { x: 0, y: Math.PI / 2 }, 0.8, 'entreeSortie');
        api.tween(p.g.scale, { x: 0.92, y: 0.8, z: 0.78 }, 0.8, 'entreeSortie');
        api.tween(p.g.position, { y: 1.0 }, 0.4, 'sortie').then(() => api.tween(p.g.position, { y: 0.06 }, 0.4, 'entreeSortie'));
        await api.tween(p.g.position, { x: xs, z: Z_PONT }, 0.8, 'entreeSortie');
        api.etinceler(new THREE.Vector3(xs, 0.3, Z_PONT));
        await marcher(xs, 0.08);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        await api.attendre(1.6);
        nouvelle();
        return;
      }
      // erreur : la planche devient grise, on explique pourquoi, puis l'enfant réessaie
      erreurs++;
      p.grise = true;
      api.intouchable(p.g);
      p.bois.material.color.set('#9AA3AF');
      p.face.material.color.set('#C9CED6');
      api.tween(p.g.position, { y: Y0 - 0.14 }, 0.4, 'sortie');
      exposer();
      hud.bandeau('Pas tout à fait', '#C0392B', 1500);
      const e = pourquoi(item, p);
      hud.question(nb(e));
      api.dire(e);
      api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
      ami?.reagir(false);
      await api.attendre(3.4);
      if (fini) return;
      hud.question(question());
      api.dire(`Essaie encore : le contraire de ${item.mot} ?`);
      ouvert = true;
      exposer();
    }

    async function traverser() {
      fini = true;
      ouvert = false;
      planches = [];
      exposer();
      hud.consigne('');api.boutons([]);
      hud.question('Le pont est fini !');
      hud.temps(1);
      await marcher(3.1, 0);
      api.jouer('Victory_Cheer', { boucle: false, puis: 'Idle_11' });
      ami?.jouer('Danse');
      api.etinceler(new THREE.Vector3(3.1, 1.2, Z_PONT));
      hud.bandeau('Le pont est fini !', '#2E8B57', 1400);
      const phrase = `Le pont est fini ! ${juste} sur ${MANCHES} du premier coup. Les contraires veulent dire l'inverse.`;
      hud.question(nb(phrase));
      api.dire(phrase);
      api.terminer(juste >= 7 ? 3 : juste >= 5 ? 2 : 1, phrase);
    }

    // toucher le panneau fait réentendre la question
    api.touchable(panneauG, () => {
      if (!ouvert || !item) return;
      api.dire(`Le contraire de ${item.mot} ?`);
      api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' });
    });

    hud.consigne('Le pont des contraires');
    hud.question(nb(IDEE));
    hud.temps(0);
    hud.score(0);
    api.dire(`${IDEE} Touche le contraire du mot pour construire le pont.`);
    exposer();
    api.apres(5.5, nouvelle);

    return (dt) => {
      temps += dt;
      for (const v of vagues) {
        v.position.z += dt * 0.9;
        if (v.position.z > 12) v.position.z -= 35.2;
      }
      // les planches flottent doucement sur l'eau
      for (const p of planches) {
        if (!p.vole && !p.grise) p.g.position.y = Y0 + Math.sin(temps * 2 + p.i * 1.7) * 0.04;
      }
    };
  },
};
