// jeux/permis-velo.js
// Jeu — Le permis vélo (sécurité, leçon 369 « À vélo : casque et règles »).
// 1) On équipe et on vérifie le vélo avec l'adulte : casque, freins, lumières, sonnette, gilet (5 manches,
//    l'enfant choisit le bon équipement d'après un indice).
// 2) Le vélo suit la piste du permis : feu rouge, feu vert, l'adulte qui dit « Arrête-toi », le STOP, tourner
//    (5 manches). Pas de chrono, pas de vies ; chaque erreur est expliquée et la bonne conduite est montrée.
// Le vélo, le feu, le panneau STOP et la piste sont dessinés en code avec des formes simples.
export const EQUIP = [
  {
    id: 'casque', nom: 'Le casque', role: 'il protège la tête',
    indice: "Il protège ta tête. Il est obligatoire avant 12 ans. Qu'est-ce que c'est ?",
    fait: 'Le casque est bien attaché et ne bouge pas. Obligatoire avant 12 ans, même assis derrière un adulte.',
  },
  {
    id: 'freins', nom: 'Les freins', role: "ils servent à s'arrêter",
    indice: "Tu les serres avec tes mains pour t'arrêter. Que vérifies-tu ?",
    fait: "Avec l'adulte, tu vérifies que les deux freins marchent bien.",
  },
  {
    id: 'lumieres', nom: 'Les lumières', role: "elles s'allument pour qu'on te voie",
    indice: "Elles s'allument devant et derrière le vélo. Que vérifies-tu ?",
    fait: 'Les lumières s\'allument. Les catadioptres, de petits réflecteurs, renvoient la lumière des phares.',
  },
  {
    id: 'sonnette', nom: 'La sonnette', role: 'elle fait dring pour prévenir les gens',
    indice: "Elle fait « dring » pour prévenir les gens. Qu'est-ce que c'est ?",
    fait: 'La sonnette sonne bien : les gens savent que tu arrives.',
  },
  {
    id: 'gilet', nom: 'Le gilet', role: 'il se voit de loin',
    indice: "Tu l'enfiles comme une veste. Il est jaune et se voit de loin.",
    fait: 'Un gilet rétroréfléchissant aide à être visible. Il est obligatoire hors ville la nuit ou si la visibilité est mauvaise.',
  },
];

// Piste : le premier choix de chaque manche est la bonne réponse (les boutons sont mélangés ensuite).
export const STATIONS = [
  {
    id: 'feu', panneau: 'feu', arret: 0,
    manches: [
      { q: 'Le feu est rouge. Que fais-tu ?', choix: ["Je m'arrête", 'Je passe', 'Je sonne'], fait: "Au feu rouge, on s'arrête et on attend le vert." },
      { q: 'Le feu passe au vert. Avant de repartir, que fais-tu ?', choix: ['Je regarde', 'Je fonce', 'Je recule'], fait: 'Au vert, je regarde quand même autour de moi, puis je repars doucement.', vert: true },
    ],
  },
  {
    id: 'adulte', panneau: null, arret: -0.6,
    manches: [
      { q: "L'adulte te dit : « Arrête-toi ! » Que fais-tu ?", choix: ["Je m'arrête", 'Je continue', "J'accélère"], fait: "Je roule toujours avec un adulte, et je m'arrête dès qu'il me le demande." },
    ],
  },
  {
    id: 'stop', panneau: 'stop', arret: 0,
    manches: [
      { q: "Un panneau STOP. Personne n'arrive. Que fais-tu ?", choix: ["Je m'arrête", 'Je ralentis', 'Je passe'], fait: "Au STOP, on s'arrête toujours, même s'il n'y a personne. On regarde des deux côtés, puis on repart." },
    ],
  },
  {
    id: 'tourner', panneau: 'route', arret: 0,
    manches: [
      { q: 'Tu veux tourner à gauche. Que fais-tu ?', choix: ['Bras tendu', 'Je fonce', 'Je zigzague'], fait: 'Avec l’adulte, je vérifie autour et derrière moi, je signale avec mon bras puis je tourne seulement quand la voie est libre.' },
    ],
  },
];
const TOTAL = EQUIP.length + STATIONS.reduce((n, s) => n + s.manches.length, 0); // 10
const IDEE = 'Le permis vélo ! À vélo, je porte toujours un casque. Et avant de partir, je vérifie mon vélo avec un adulte.';
const PRET = "Ton vélo est prêt ! Tu mets ton casque bien attaché et ton gilet. En route, doucement, avec l'adulte.";
const RETENIR = "Casque attaché, vélo vérifié avec l'adulte, et au feu rouge comme au STOP, je m'arrête.", FINALE = `Bravo pour ton permis vélo ! ${RETENIR}`;
/** Les phrases à enregistrer (tool/permis/voix.py les lit ici ; la première, IDEE, est dite par « jeu-permis-velo »). */
export const PHRASES = { pret: PRET, fin: FINALE, ...Object.fromEntries([...EQUIP.map((e) => [e.id, e.indice, e.fait]), ...STATIONS.flatMap((s) => s.manches.map((m, i) => [`${s.id}${i + 1}`, m.q, m.fait]))].flatMap(([id, q, fait]) => [[`${id}-q`, q], [`${id}-fait`, fait]])) };
const COULEURS = ['bleu', 'violet', 'vert', 'encre'];

export default {
  id: 'permis-velo',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 2.6, 8], [0, 0.9, 0]], couche: [[0, 2.4, 7.5], [0, 0.9, 0]] });

    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
    const base = (c) => new THREE.MeshBasicMaterial({ color: c });
    const maille = (geo, m) => { const o = new THREE.Mesh(geo, m); o.castShadow = true; return o; };
    const tube = (a, b, r, m) => {
      const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
      const d = B.clone().sub(A);
      const t = maille(new THREE.CylinderGeometry(r, r, d.length(), 10), m);
      t.position.copy(A).addScaledVector(d, 0.5);
      t.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
      return t;
    };
    const sol = (l, p, couleur, x, y, z) => {
      const o = new THREE.Mesh(new THREE.PlaneGeometry(l, p), mat(couleur));
      o.rotation.set(-Math.PI / 2, 0, 0);
      o.position.set(x, y, z);
      o.receiveShadow = true;
      scene.add(o);
      return o;
    };

    // ---------- la piste
    sol(40, 1.5, '#7D8794', 0, 0.01, 0.5);
    for (const z of [-0.25, 1.25]) {
      const bord = new THREE.Mesh(new THREE.PlaneGeometry(40, 0.06), base('#FFFFFF'));
      bord.rotation.set(-Math.PI / 2, 0, 0);
      bord.position.set(0, 0.015, z);
      scene.add(bord);
    }
    const ligne = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.01, 1.5), base('#FFFFFF'));
    ligne.position.set(1.18, 0.015, 0.5);
    ligne.visible = false;
    scene.add(ligne);
    const routeGauche = sol(1.4, 8, '#7D8794', 1.4, 0.012, -4.25);
    routeGauche.visible = false;

    // Circuit d'entraînement : allée colorée, plots et un portique de vérification des équipements.
    for(let i=0;i<7;i++){const x=-3+i;const b=maille(new THREE.ConeGeometry(.115,.36,12),mat('#F2A33B'));b.position.set(x,.18,1.37);scene.add(b);const a=maille(new THREE.BoxGeometry(.24,.04,.24),mat('#F7E5D2'));a.position.set(x,.02,1.37);scene.add(a);}
    const checkC=document.createElement('canvas');checkC.width=640;checkC.height=110;const checkG=checkC.getContext('2d');const checkT=new THREE.CanvasTexture(checkC);checkT.colorSpace=THREE.SRGBColorSpace;
    const liste=new THREE.Mesh(new THREE.PlaneGeometry(3.8,.66),new THREE.MeshBasicMaterial({map:checkT}));liste.position.set(0,2.0,-2.2);scene.add(liste);
    for(const x of [-1.6,1.6]){const p=maille(new THREE.BoxGeometry(.09,1.7,.1),mat('#516C7C'));p.position.set(x,.85,-2.24);scene.add(p);}
    const afficherChecklist=(n)=>{checkG.fillStyle='#213C50';checkG.fillRect(0,0,640,110);checkG.fillStyle='#FFF8EC';checkG.font='bold 30px sans-serif';checkG.textAlign='center';checkG.fillText('VÉLO VÉRIFIÉ AVEC UN ADULTE',320,34);for(let i=0;i<5;i++){checkG.fillStyle=i<n?'#81DDB0':'#637B8D';checkG.fillRect(50+i*110,58,98,36);}checkT.needsUpdate=true;};afficherChecklist(0);
    // ---------- le feu
    const gris = mat('#9AA3AF');
    const feu = new THREE.Group();
    feu.add(maille(new THREE.CylinderGeometry(0.05, 0.05, 1.2, 10), gris));
    feu.children[0].position.set(0, 0.6, 0);
    const boitier = maille(new THREE.BoxGeometry(0.34, 0.9, 0.22), mat('#23324A'));
    boitier.position.set(0, 1.6, 0);
    feu.add(boitier);
    const FEUX = [
      { y: 1.88, on: '#FF3B2F', off: '#4A2B2B' },
      { y: 1.6, on: '#FFB020', off: '#4A3D22' },
      { y: 1.32, on: '#33D17A', off: '#22402F' },
    ].map((f) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.04, 24), base(f.off));
      m.rotation.set(Math.PI / 2, 0, 0);
      m.position.set(0, f.y, 0.12);
      feu.add(m);
      return { ...f, m };
    });
    const couleurFeu = (k) => FEUX.forEach((f, i) => f.m.material.color.set(i === k ? f.on : f.off));
    feu.position.set(1.6, 0, -0.55);
    feu.visible = false;
    scene.add(feu);

    // ---------- le panneau STOP (octogone rouge bordé de blanc)
    const stop = new THREE.Group();
    const mat2 = maille(new THREE.CylinderGeometry(0.04, 0.04, 1.4, 10), gris);
    mat2.position.set(0, 0.7, 0);
    stop.add(mat2);
    const octo = (r, couleur, z) => {
      const g = new THREE.CylinderGeometry(r, r, 0.03, 8);
      g.rotateY(Math.PI / 8);
      g.rotateX(Math.PI / 2);
      const o = maille(g, mat(couleur));
      o.position.set(0, 1.45, z);
      stop.add(o);
    };
    octo(0.42, '#FFFFFF', 0.0);
    octo(0.37, '#C0392B', 0.02);
    const toile = document.createElement('canvas');
    toile.width = 256; toile.height = 100;
    const ctx = toile.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 82px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('STOP', 128, 54);
    const tex = new THREE.CanvasTexture(toile);
    tex.colorSpace = THREE.SRGBColorSpace;
    const mot = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.234), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
    mot.position.set(0, 1.45, 0.045);
    stop.add(mot);
    stop.position.set(1.6, 0, -0.55);
    stop.visible = false;
    scene.add(stop);

    // ---------- le vélo (avance vers +x), dessiné en code
    const R = 0.34, ECHELLE = 1.2;
    const velo = new THREE.Group();
    const bleu = mat('#2864B7'), encre = mat('#23324A'), argent = mat('#B8C0CC');
    const Rh = [-0.52, R, 0], Fh = [0.52, R, 0], B = [-0.05, 0.32, 0], S = [-0.2, 0.8, 0], H = [0.36, 0.8, 0], H2 = [0.4, 0.66, 0];
    for (const [a, b] of [[Rh, B], [Rh, S], [B, S], [S, H], [B, H2], [H, H2]]) velo.add(tube(a, b, 0.03, bleu));
    velo.add(tube(H2, Fh, 0.025, bleu));
    velo.add(tube(S, [-0.23, 0.9, 0], 0.022, gris));
    const selle = maille(new THREE.BoxGeometry(0.28, 0.06, 0.13), encre);
    selle.position.set(-0.24, 0.92, 0);
    velo.add(selle);
    velo.add(tube(H, [0.33, 0.98, 0], 0.022, gris));
    const guidon = maille(new THREE.CylinderGeometry(0.022, 0.022, 0.5, 10), gris);
    guidon.rotation.set(Math.PI / 2, 0, 0);
    guidon.position.set(0.33, 0.98, 0);
    velo.add(guidon);
    for (const z of [-0.22, 0.22]) {
      const p = maille(new THREE.CylinderGeometry(0.032, 0.032, 0.1, 10), encre);
      p.rotation.set(Math.PI / 2, 0, 0);
      p.position.set(0.33, 0.98, z);
      velo.add(p);
    }
    const pedalier = maille(new THREE.CylinderGeometry(0.08, 0.08, 0.03, 16), gris);
    pedalier.rotation.set(Math.PI / 2, 0, 0);
    pedalier.position.set(B[0], B[1], 0.04);
    velo.add(pedalier);
    const porte = maille(new THREE.BoxGeometry(0.4, 0.03, 0.15), gris);
    porte.position.set(-0.5, 0.76, 0);
    velo.add(porte);
    velo.add(tube(Rh, [-0.62, 0.76, 0], 0.015, gris));

    // roues (avec rayons pour voir qu'elles tournent) et catadioptres cachés
    const catas = [];
    const roues = [Rh, Fh].map((c) => {
      const g = new THREE.Group();
      g.add(maille(new THREE.TorusGeometry(R, 0.05, 10, 32), encre));
      g.add(maille(new THREE.TorusGeometry(R - 0.05, 0.015, 6, 32), argent));
      for (let k = 0; k < 3; k++) {
        const r = maille(new THREE.BoxGeometry(2 * (R - 0.05), 0.02, 0.02), argent);
        r.rotation.set(0, 0, (k * Math.PI) / 3);
        g.add(r);
      }
      const moyeu = maille(new THREE.CylinderGeometry(0.04, 0.04, 0.12, 10), gris);
      moyeu.rotation.set(Math.PI / 2, 0, 0);
      g.add(moyeu);
      for (const s of [1, -1]) {
        const ca = maille(new THREE.BoxGeometry(0.07, 0.035, 0.05), base('#FF9A2E'));
        ca.position.set(s * 0.17, 0, 0);
        ca.visible = false;
        g.add(ca);
        catas.push(ca);
      }
      g.position.set(c[0], c[1], 0);
      velo.add(g);
      return g;
    });

    // freins : deux poignées et deux patins (gris, puis verts une fois vérifiés)
    const freinMat = mat('#9AA3AF');
    const poignees = [-0.17, 0.17].map((z) => {
      const l = maille(new THREE.BoxGeometry(0.11, 0.022, 0.03), freinMat);
      l.position.set(0.39, 0.95, z);
      velo.add(l);
      return l;
    });
    for (const x of [0.5, -0.5]) {
      const p = maille(new THREE.BoxGeometry(0.05, 0.04, 0.12), freinMat);
      p.position.set(x, 0.67, 0);
      velo.add(p);
    }
    // lumières : éteintes au début
    const lampeAvant = maille(new THREE.CylinderGeometry(0.055, 0.055, 0.1, 16), base('#5B6270'));
    lampeAvant.rotation.set(0, 0, Math.PI / 2);
    lampeAvant.position.set(0.44, 0.88, 0);
    velo.add(lampeAvant);
    const lampeArriere = maille(new THREE.BoxGeometry(0.06, 0.07, 0.08), base('#4A2B2B'));
    lampeArriere.position.set(-0.72, 0.76, 0);
    velo.add(lampeArriere);
    const halos = [[0.5, 0.88, '#FFF3A0'], [-0.76, 0.76, '#FF5A4A']].map(([x, y, c]) => {
      const h = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.35, depthWrite: false }));
      h.position.set(x, y, 0);
      h.visible = false;
      velo.add(h);
      return h;
    });
    // sonnette, casque, gilet : apparaissent quand on les trouve
    const sonnette = new THREE.Group();
    const or = mat('#F2B33D');
    const pied = maille(new THREE.CylinderGeometry(0.02, 0.02, 0.04, 8), gris);
    sonnette.add(pied);
    const cloche = maille(new THREE.SphereGeometry(0.05, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), or);
    cloche.position.set(0, 0.02, 0);
    sonnette.add(cloche);
    sonnette.position.set(0.33, 1.01, 0.13);
    const casque = new THREE.Group();
    casque.add(maille(new THREE.SphereGeometry(0.19, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat('#E8731A')));
    const bord = maille(new THREE.TorusGeometry(0.19, 0.016, 8, 28), encre);
    bord.rotation.set(Math.PI / 2, 0, 0);
    casque.add(bord);
    const visiere = maille(new THREE.BoxGeometry(0.1, 0.02, 0.18), encre);
    visiere.position.set(0.19, 0.02, 0);
    casque.add(visiere);
    casque.position.set(-0.24, 0.95, 0);
    const gilet = new THREE.Group();
    gilet.add(maille(new THREE.BoxGeometry(0.36, 0.06, 0.24), mat('#F4E04D')));
    for (const z of [-0.06, 0.06]) {
      const b = maille(new THREE.BoxGeometry(0.37, 0.065, 0.03), mat('#DDE3EA'));
      b.position.set(0, 0, z);
      gilet.add(b);
    }
    gilet.position.set(-0.5, 0.8, 0);
    for (const o of [sonnette, casque, gilet]) { o.visible = false; velo.add(o); }

    velo.scale.setScalar(ECHELLE);
    velo.position.set(0, 0, 0.5);
    scene.add(velo);

    const apparaitre = (o) => {
      o.visible = true;
      o.scale.setScalar(0.01);
      api.tween(o.scale, { x: 1, y: 1, z: 1 }, 0.5, 'rebond');
    };
    const POINTS = { casque: [-0.24, 1.05, 0], freins: [0.39, 0.96, 0], lumieres: [0.44, 0.88, 0.1], sonnette: [0.33, 1.04, 0.13], gilet: [-0.5, 0.82, 0] };
    const pret = new Set();
    const installer = (id) => {
      pret.add(id);afficherChecklist(pret.size);
      if (id === 'casque') apparaitre(casque);
      if (id === 'gilet') apparaitre(gilet);
      if (id === 'sonnette') {
        apparaitre(sonnette);
        api.apres(0.5, () => api.tween(sonnette.rotation, { z: 0.4 }, 0.1).then(() => api.tween(sonnette.rotation, { z: 0 }, 0.5, 'elastique')));
      }
      if (id === 'freins') {
        freinMat.color.set('#2E8B57');
        for (const l of poignees) api.tween(l.rotation, { z: -0.35 }, 0.2).then(() => api.tween(l.rotation, { z: 0 }, 0.4, 'rebond'));
      }
      if (id === 'lumieres') {
        lampeAvant.material.color.set('#FFF3A0');
        lampeArriere.material.color.set('#FF3B2F');
        for (const h of halos) h.visible = true;
        for (const c of catas) apparaitre(c);
      }
      api.etinceler(velo.localToWorld(new THREE.Vector3(...POINTS[id])));
    };

    // ---------- Renardeau, moniteur de la piste, et un petit poussin
    renard.groupe.position.set(-1.6, 0, -1.6);
    renard.groupe.rotation.set(0, 0.35, 0);
    renard.groupe.scale.setScalar(0.95);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    const ami = await api.animal('poussin', { taille: 0.4, position: [-2.25, 0, -0.85], tourne: 0.4 }).catch(() => null);

    // ---------- déroulé
    let ouvert = false, fini = false, manche = -1, bon = -1, nChoix = 0, juste = 0, question = IDEE,essai=0,station=null;
    const exposer = () => { window['__permis-velo'] = { ouvert, fini, manche, bon, n: nChoix,essai,pret:[...pret],station,veloX:velo.position.x }; };
    api.touchable(renard.groupe, () => { if (ouvert) { api.dire(question); api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' }); } });
    api.boutons([]);

    /** Pose une question avec des boutons-mots ; renvoie l'indice du bouton touché. */
    const demander = (q, choix, juste1, etape,reprise=false) => new Promise((ok) => {
      if(!reprise){manche++;essai=0;}else essai++;
      question = q;
      bon = juste1;
      nChoix = choix.length;
      hud.consigne(`Manche ${manche + 1} / ${TOTAL} — ${etape}`);
      hud.question(q);
      api.dire(q);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.boutons(choix.map((t, i) => ({
        html: t,
        classe: `${COULEURS[i % COULEURS.length]} texte`,touche:String(i+1),
        action: () => {
          if (!ouvert) return;
          ouvert = false;
          exposer();
          api.boutons([]);
          ok(i);
        },
      })));
      api.apres(0.4, () => { ouvert = true; exposer(); });
    });

    const bravo = (texte) => {
      if(essai===0)hud.score(++juste);
      hud.bandeau('Bravo !', '#2E8B57', 1000);
      hud.question(texte);
      api.dire(texte); // « Bravo ! » est écrit au bandeau ; la voix dit l'explication, qui est enregistrée
      api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
      ami?.reagir(true);
    };
    const oups = (bandeau, texte, dit) => {
      hud.bandeau(bandeau, '#C0392B', 2200);
      hud.question(texte);
      api.dire(dit);
      api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
      ami?.reagir(false);
    };

    // 1) équiper et vérifier le vélo
    async function equiper() {
      hud.jauge('Vélo prêt : 0 / 5', 0);
      for (const e of api.melanger(EQUIP)) {
        const choix = api.melanger([e, ...api.melanger(EQUIP.filter((x) => x !== e)).slice(0, 2)]);
        let i=await demander(e.indice,choix.map(c=>c.nom.replace(/^L[ae]s? /i,'')),choix.indexOf(e),'équipe ton vélo');
        while(choix[i]!==e){const f=choix[i];const t=`${f.nom} : ${f.role}. Ici, il faut ${e.nom.toLowerCase()}. Réessaie !`;oups('Réessaie',t,t);await api.attendre(3.8);i=await demander(e.indice,choix.map(c=>c.nom.replace(/^L[ae]s? /i,'')),choix.indexOf(e),'équipe ton vélo',true);}
        installer(e.id);hud.temps((manche+1)/TOTAL);hud.jauge(`Vélo prêt : ${pret.size} / 5`,pret.size/5);bravo(e.fait);await api.attendre(4);

      }
    }

    const montrer = (p) => {
      feu.visible = p === 'feu';
      stop.visible = p === 'stop';
      ligne.visible = p === 'feu' || p === 'stop';
      routeGauche.visible = p === 'route';
    };

    // 2) la piste : feu, adulte, stop, tourner
    async function piste() {
      hud.jauge(null);
      hud.consigne('La piste du permis vélo');
      hud.question(PRET);
      api.dire(PRET);
      api.jouer('Motivational_Cheer', { boucle: false, puis: 'Idle_11' });
      for (const o of [casque, gilet]) api.tween(o.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.4).then(() => { o.visible = false; });
      await api.attendre(2.5);
      await api.tween(velo.position, { x: 3.9 }, 2.2, 'entreeSortie');

      for (const s of STATIONS) {
        station=s.id;montrer(s.panneau);
        if (s.panneau === 'feu') couleurFeu(0);
        velo.rotation.set(0, 0, 0);
        velo.position.set(-3.8, 0, 0.5);
        await api.tween(velo.position, { x: s.arret }, 2.4, 'sortie');
        for (const m of s.manches) {
          if (m.vert) { couleurFeu(2); await api.attendre(0.4); }
          const choix = api.melanger(m.choix);
          let i=await demander(m.q,choix,choix.indexOf(m.choix[0]),'la piste');
          while(choix[i]!==m.choix[0]){oups('On attend',`Pas tout à fait. ${m.fait}`,m.fait);await api.attendre(4);i=await demander(m.q,choix,choix.indexOf(m.choix[0]),'la piste',true);}
          hud.temps((manche+1)/TOTAL);bravo(m.fait);api.etinceler(new THREE.Vector3(velo.position.x,1.4,.6));await api.attendre(4);

        }
        if (s.id === 'tourner') {
          await api.tween(velo.position, { x: 1.4 }, 1.6, 'entreeSortie');
          await api.tween(velo.rotation, { y: Math.PI / 2 }, 0.7, 'entreeSortie');
          await api.tween(velo.position, { z: -7 }, 3, 'lineaire');
        } else {
          await api.tween(velo.position, { x: 3.9 }, 2.2, 'entreeSortie');
        }
      }
    }

    function finir() {
      fini = true;
      ouvert = false;
      exposer();
      hud.question(null);
      hud.consigne('');
      api.boutons([]);
      hud.temps(1);
      api.jouer(juste >= 5 ? 'Victory_Cheer' : 'Motivational_Cheer');
      ami?.jouer('Saut');
      const phrase = `${juste} sur ${TOTAL} ! ${RETENIR}`;
      api.dire(FINALE);
      api.terminer(juste >= 8 ? 3 : juste >= 5 ? 2 : 1, phrase);
    }

    hud.consigne('Le permis vélo');
    hud.question(IDEE);
    hud.temps(0);
    hud.score(0);
    api.dire(IDEE);
    exposer();
    api.apres(6, async () => {
      await equiper();
      await piste();
      finir();
    });

    const avant = new THREE.Vector3().copy(velo.position);
    return () => {
      // les roues et le pédalier tournent quand le vélo avance
      const d = velo.position.distanceTo(avant);
      avant.copy(velo.position);
      if (d > 0 && d < 1) {
        for (const r of roues) r.rotation.z -= d / (R * ECHELLE);
        pedalier.rotation.y -= d * 2;
      }
    };
  },
};
