// jeux/enquete-foret.js
// Jeu — L'enquête de la forêt (logique, après la leçon « Déduire avec des indices »).
// Un goûter disparaît. Quatre animaux officiels sont suspects. À chaque indice (« Le gourmand a des plumes »),
// l'enfant touche les animaux qui ne vont pas avec l'indice pour les écarter. Quand il n'en reste qu'un, c'est
// forcément lui. On vérifie ensuite que chaque indice est respecté.
// Le code calcule tout : les indices de chaque enquête sont tirés puis vérifiés (une seule solution possible).
// Les animaux douteux pour un indice (« la tortue vit-elle à la ferme ? ») ne reçoivent jamais cet indice.
// Pas de chrono, pas de vies. Décor dessiné en code (anneaux, panneaux, nappe, assiette).

const NOMS = ['souris', 'poule', 'poussin', 'mouton', 'cochon', 'canard', 'tortue', 'loup', 'lion', 'vache'];
const ANIMAUX = {
  souris: { nom: 'la souris', f: true },
  poule: { nom: 'la poule', f: true },
  poussin: { nom: 'le poussin', f: false },
  mouton: { nom: 'le mouton', f: false },
  cochon: { nom: 'le cochon', f: false },
  canard: { nom: 'le canard', f: false },
  tortue: { nom: 'la tortue', f: true },
  loup: { nom: 'le loup', f: false },
  lion: { nom: 'le lion', f: false },
  vache: { nom: 'la vache', f: true },
};
const sauf = (...n) => NOMS.filter((a) => !n.includes(a));
// oui : l'indice est vrai ; non : il est faux ; les autres animaux sont douteux (indice jamais donné avec eux).
const CRITERES = [
  { id: 'plumes', oui: ['poule', 'poussin', 'canard'], non: sauf('poule', 'poussin', 'canard'), a: 'a des plumes', pas: "n'a pas de plumes" },
  { id: 'pattes', oui: sauf('poule', 'poussin', 'canard'), non: ['poule', 'poussin', 'canard'], a: 'a quatre pattes', pas: 'a seulement deux pattes' },
  { id: 'sabots', oui: ['mouton', 'cochon', 'vache'], non: sauf('mouton', 'cochon', 'vache'), a: 'a des sabots', pas: "n'a pas de sabots" },
  { id: 'ferme', oui: ['poule', 'poussin', 'mouton', 'cochon', 'canard', 'vache'], non: ['loup', 'lion'], a: 'vit à la ferme', pas: 'ne vit pas à la ferme' },
  { id: 'petit', oui: ['souris', 'poussin'], non: ['mouton', 'cochon', 'loup', 'lion', 'vache'], a: "est plus petit qu'un chat", af: "est plus petite qu'un chat", pas: "est plus grand qu'un chat", pasf: "est plus grande qu'un chat" },
  { id: 'carapace', oui: ['tortue'], non: sauf('tortue'), a: 'a une carapace', pas: "n'a pas de carapace" },
  { id: 'laine', oui: ['mouton'], non: sauf('mouton'), a: 'a de la laine', pas: "n'a pas de laine" },
  { id: 'viande', oui: ['loup', 'lion'], non: ['mouton', 'vache'], a: 'mange de la viande', pas: 'ne mange pas de viande' },
  ...[
    ['souris', 'fait « couic »', 'ne fait pas « couic »'],
    ['poule', 'fait « cot-cot »', 'ne fait pas « cot-cot »'],
    ['poussin', 'fait « piou-piou »', 'ne fait pas « piou-piou »'],
    ['mouton', 'fait « bêê »', 'ne fait pas « bêê »'],
    ['cochon', 'fait « groin-groin »', 'ne fait pas « groin-groin »'],
    ['canard', 'fait « coin-coin »', 'ne fait pas « coin-coin »'],
    ['loup', 'hurle « ahouuu »', 'ne hurle pas « ahouuu »'],
    ['lion', 'rugit', 'ne rugit pas'],
    ['vache', 'fait « meuh »', 'ne fait pas « meuh »'],
  ].map(([n, a, pas]) => ({ id: `cri-${n}`, cri: true, oui: [n], non: sauf(n), a, pas })),
];
const GOUTERS = [
  { objet: 'crepe', nom: 'la crêpe' },
  { objet: 'pomme', nom: 'la pomme' },
  { objet: 'bonbon', nom: 'le bonbon' },
];
const MANCHES = 6;
const IDEE = "On peut trouver sans deviner : à chaque indice, on écarte ceux qui ne vont pas. Quand il n'en reste qu'un, c'est forcément lui !";

const val = (c, a) => (c.oui.includes(a) ? true : c.non.includes(a) ? false : null);
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const nb = (t) => t.replace(/ ([:!?;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
/** Ce que l'animal fait pour ce critère (accordé au féminin si besoin). */
const fait = (c, a) => {
  const f = ANIMAUX[a].f;
  return val(c, a) ? (f && c.af) || c.a : (f && c.pasf) || c.pas;
};

export default {
  id: 'enquete-foret',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 6.2, 9.2], [0, 0.7, -0.6]], couche: [[0, 4.8, 10], [0, 0.9, -0.6]] });

    /** Chaîne d'indices (2 ou 3) qui ne laisse que `cul` parmi S ; null si aucune n'est trouvée. */
    function chaine(S, cul) {
      for (let essai = 0; essai < 80; essai++) {
        let rest = [...S];
        const ind = [];
        while (rest.length > 1 && ind.length < 3) {
          const cand = [];
          for (const c of CRITERES) {
            if (ind.some((i) => i.c === c)) continue;
            if (rest.some((a) => val(c, a) === null)) continue;
            const pol = val(c, cul);
            const elim = rest.filter((a) => val(c, a) !== pol).length;
            if (elim === 0) continue;
            if (ind.length === 0 && rest.length - elim < 2) continue; // le premier indice n'élimine pas tout
            const poids = (c.cri ? 1 : 3) * (elim <= 2 ? 2 : 1);
            for (let p = 0; p < poids; p++) cand.push(c);
          }
          if (!cand.length) break;
          const c = cand[api.hasard(cand.length)];
          const pol = val(c, cul);
          ind.push({ c, pol });
          rest = rest.filter((a) => val(c, a) === pol);
        }
        if (rest.length !== 1 || ind.length < 2) continue;
        // vérification : un douteux compterait comme possible ; il ne doit rester que le gourmand
        const survivants = S.filter((a) => ind.every((i) => val(i.c, a) !== !i.pol));
        if (survivants.length === 1 && survivants[0] === cul) return ind;
      }
      return null;
    }

    // quatre suspects dont chacun peut être trouvé par une vraie déduction
    let S = null, secours = null;
    for (let e = 0; e < 400 && !S; e++) {
      const q = api.melanger(NOMS).slice(0, 4);
      const ch = q.map((a) => chaine(q, a));
      if (ch.every(Boolean)) { S = q; secours = ch; }
    }
    if (!S) { S = ['poule', 'mouton', 'loup', 'tortue']; secours = S.map((a) => chaine(S, a)); }

    const base = api.melanger([0, 1, 2, 3]);
    const extra = api.melanger([0, 1, 2, 3]).slice(0, 2);
    if (extra[0] === base[3]) extra.reverse();
    const ordre = [...base, ...extra];

    // ---------- décor
    const PLACES = [[-1.6, -1.6], [1.6, -1.6], [-1.45, 2.2], [1.45, 2.2]];
    const COULEURS = ['#E8731A', '#2864B7', '#7754BC', '#2E8B57'];
    const anneaux = [], panneaux = [], cibles = [];

    function ecrire(p, texte, mode) {
      const g = p.c.getContext('2d');
      const W = p.c.width, H = p.c.height;
      g.clearRect(0, 0, W, H);
      g.fillStyle = mode === 'ecarte' ? '#D9D4CC' : mode === 'trouve' ? '#F2B33D' : '#FFF8EC';
      g.strokeStyle = '#23324A';
      g.lineWidth = 8;
      g.beginPath();
      if (typeof g.roundRect === 'function') g.roundRect(6, 6, W - 12, H - 12, 22); else g.rect(6, 6, W - 12, H - 12);
      g.fill();
      g.stroke();
      let t = 46;
      g.font = `800 ${t}px sans-serif`;
      while (g.measureText(texte).width > W - 50 && t > 20) { t -= 2; g.font = `800 ${t}px sans-serif`; }
      g.fillStyle = mode === 'ecarte' ? '#7A8494' : '#23324A';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(texte, W / 2, H / 2 + 2);
      if (mode === 'ecarte') {
        g.strokeStyle = '#C0392B';
        g.lineWidth = 10;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(26, H - 24);
        g.lineTo(W - 26, 24);
        g.stroke();
      }
      p.tex.needsUpdate = true;
    }

    PLACES.forEach(([x, z], i) => {
      const anneau = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.8, 0.1, 32), new THREE.MeshLambertMaterial({ color: COULEURS[i] }));
      anneau.position.set(x, 0.05, z);
      anneau.receiveShadow = true;
      scene.add(anneau);
      anneaux.push(anneau);

      const c = document.createElement('canvas');
      c.width = 320;
      c.height = 110;
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 0.43), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
      m.position.set(x, 0.32, z + 1.05);
      m.rotation.set(-0.55, 0, 0);
      scene.add(m);
      const p = { c, tex, m };
      panneaux.push(p);
      ecrire(p, cap(ANIMAUX[S[i]].nom), 'normal');

      // zone de toucher invisible autour de l'animal
      const zone = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.3, 1.4), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false }));
      zone.position.set(x, 0.65, z);
      scene.add(zone);
      api.touchable(zone, () => toucher(i));
      cibles.push(zone);
    });

    // nappe de pique-nique et assiette vide
    const nappe = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.0), new THREE.MeshLambertMaterial({ color: '#C0392B' }));
    nappe.rotation.set(-Math.PI / 2, 0, 0);
    nappe.position.set(0, 0.015, 3.4);
    nappe.receiveShadow = true;
    scene.add(nappe);
    const carreaux=[];
    for(let i=0;i<6;i++)for(let j=0;j<4;j++)if((i+j)%2===0){const m=new THREE.Mesh(new THREE.PlaneGeometry(.20,.20),new THREE.MeshBasicMaterial({color:'#e4ae99'}));m.rotation.x=-Math.PI/2;m.position.set(-.6+i*.24,.021,3.04+j*.24);scene.add(m);carreaux.push(m);}
    for (const dx of [-0.35, 0.35]) {
      const bande = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 1.0), new THREE.MeshLambertMaterial({ color: '#FFF8EC' }));
      bande.rotation.set(-Math.PI / 2, 0, 0);
      bande.position.set(dx, 0.02, 3.4);
      scene.add(bande);
    }
    const assiette = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.34, 0.07, 32), new THREE.MeshLambertMaterial({ color: '#FFFFFF' }));
    assiette.position.set(0, 0.06, 3.4);
    assiette.castShadow = true;
    scene.add(assiette);
    for (let k = 0; k < 5; k++) {
      const miette = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 6), new THREE.MeshLambertMaterial({ color: '#C8964B' }));
      miette.position.set(Math.cos(k * 1.3) * 0.2, 0.11, 3.4 + Math.sin(k * 1.3) * 0.15);
      scene.add(miette);
    }

    await api.chargerObjets(GOUTERS.map((g) => g.objet), 0.5);

    const amis = await Promise.all(S.map((a, i) => Promise.resolve(api.animal(a, { taille: 0.95, position: [PLACES[i][0], 0, PLACES[i][1]], tourne: 0, toucher: false })).catch(() => null)));

    renard.groupe.position.set(0, 0, -4.2);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });

    // ---------- état
    let manche = -1, juste = 0, ouvert = false, fini = false, ind = [], k = 0, restants = [0, 1, 2, 3], aEcarter = [], erreurs = 0, etape = 0, courant = '',indices=0,indiceDonne=false;
    const point = (i) => {
      const v = new THREE.Vector3(PLACES[i][0], 0.55, PLACES[i][1]).project(camera);
      return [Math.round(((v.x + 1) / 2) * innerWidth), Math.round(((1 - v.y) / 2) * innerHeight)];
    };
    const exposer = () => {
      etape++;
      const e = {
        ouvert, fini, manche, indice: k, etape,
        aEcarter: [...aEcarter],
        garder: restants.filter((i) => !aEcarter.includes(i)),
        restants: [...restants],indices,carreaux:carreaux.length,
        points: [0, 1, 2, 3].map(point),
      };
      window.__enqueteForet = e;
      window['__enquete-foret'] = e;
    };

    const redire = () => { if (ouvert && courant) { api.dire(courant); api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' }); } };
    api.touchable(renard.groupe, redire);
    const comparer=()=>{if(!ouvert||indiceDonne||!aEcarter.length)return;indiceDonne=true;indices++;const i=aEcarter[0];hud.question('Compare : observe cet animal et relis l’indice.');api.dire('Observe cet animal et compare avec l’indice.');api.etinceler(new THREE.Vector3(PLACES[i][0],.85,PLACES[i][1]+.3),'#F2B33D');exposer();};
    api.boutons([{html:'<span style="font-size:18px">🔁 Relire</span>',classe:'bleu texte',action:redire,touche:' '},{html:'<span style="font-size:18px">Comparer</span>',classe:'texte violet',action:comparer}]);

    const montrer = () => {
      indiceDonne=false;const { c, pol } = ind[k];
      const texte = `Le gourmand ${pol ? c.a : c.pas}.`;
      aEcarter = restants.filter((i) => val(c, S[i]) !== pol);
      courant = `Indice ${k + 1} : ${texte}`;
      hud.question(nb(courant));
      const aide = manche === 0 && k === 0 ? ' Touche les animaux qui ne vont pas avec cet indice.' : '';
      api.dire(`Indice ${k + 1}. ${texte}${aide}`);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.apres(0.5, () => { if (fini) return; ouvert = true; exposer(); });
    };

    const conclure = () => {
      const i = restants[0], a = S[i], info = ANIMAUX[a];
      const lui = info.f ? 'elle' : 'lui', pron = info.f ? 'elle' : 'il';
      ecrire(panneaux[i], cap(info.nom), 'trouve');
      api.etinceler(new THREE.Vector3(PLACES[i][0], 1.0, PLACES[i][1] + 0.4));
      const verifs = ind.map(({ c }) => `${pron} ${fait(c, a)}`);
      hud.question(nb(`Il ne reste que ${info.nom} : c'est forcément ${lui} ! On vérifie : ${verifs.map((v) => `✔ ${v}`).join(' ')}`));
      api.dire(`Il ne reste que ${info.nom}. C'est forcément ${lui} ! On vérifie les indices : ${verifs.join(', et ')}. Chaque indice est respecté.`);
      if (erreurs === 0) hud.score(++juste);
      hud.temps((manche + 1) / MANCHES);
      hud.bandeau(`C'est ${info.nom} !`, '#2E8B57', 1500);
      amis[i]?.jouer('FouRire');
      api.jouer('Clapping_Run', { boucle: false, puis: 'Idle_11' });
      api.apres(7, nouvelle);
    };

    const suite = () => {
      if (fini) return;
      if (restants.length === 1) conclure();
      else { k++; montrer(); }
    };

    function toucher(i) {
      if (!ouvert || !restants.includes(i)) return;
      const a = S[i], info = ANIMAUX[a], c = ind[k].c;
      const lui = info.f ? 'elle' : 'lui';
      if (aEcarter.includes(i)) {
        aEcarter = aEcarter.filter((x) => x !== i);
        restants = restants.filter((x) => x !== i);hud.consigne(`Enquête ${manche+1}/${MANCHES} · ${restants.length} suspects`);
        ecrire(panneaux[i], cap(info.nom), 'ecarte');
        anneaux[i].material.color.set('#9AA3AF');
        amis[i]?.reagir(true);
        api.etinceler(new THREE.Vector3(PLACES[i][0], 0.8, PLACES[i][1] + 0.4), '#2E8B57');
        hud.bandeau(`Pas ${lui} !`, '#2E8B57', 800);
        api.dire(`${cap(info.nom)} ${fait(c, a)} : ce n'est pas ${lui}.`);
        if (!aEcarter.length) {
          ouvert = false;
          exposer();
          api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
          api.apres(2.4, suite);
        } else exposer();
      } else {
        // erreur : cet animal va avec l'indice, il reste suspect ; on l'explique sans moquerie
        erreurs++;
        ouvert = false;
        exposer();
        const expl = `${cap(info.nom)} ${fait(c, a)}, comme le gourmand. ${info.f ? 'Elle' : 'Il'} reste sur la liste ! Écarte ceux qui ne vont pas avec l'indice.`;
        amis[i]?.reagir(false);
        hud.bandeau(`${cap(info.nom)} reste !`, '#C0392B', 1800);
        hud.question(nb(expl));
        api.dire(expl);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        api.apres(4.5, () => {
          if (fini) return;
          hud.question(nb(courant));
          ouvert = true;
          exposer();
        });
      }
    }

    function nouvelle() {
      if (fini) return;
      manche++;
      if (manche >= MANCHES) return finir();
      const cul = ordre[manche];
      ind = chaine(S, S[cul]) || secours[cul];
      k = 0;
      restants = [0, 1, 2, 3];
      aEcarter = [];
      erreurs = 0;
      courant = '';
      S.forEach((a, i) => { ecrire(panneaux[i], cap(ANIMAUX[a].nom), 'normal'); anneaux[i].material.color.set(COULEURS[i]); });
      // le goûter apparaît sur l'assiette… puis disparaît
      const g = GOUTERS[manche % GOUTERS.length];
      const o = api.copie(g.objet);
      o.position.set(0, 0.1, 3.4);
      o.scale.setScalar(0.01);
      scene.add(o);
      api.tween(o.scale, { x: 1, y: 1, z: 1 }, 0.4, 'rebond')
        .then(() => api.attendre(0.9))
        .then(() => api.tween(o.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.35, 'sortie'))
        .then(() => { scene.remove(o); api.etinceler(new THREE.Vector3(0, 0.4, 3.4), '#7754BC'); });
      hud.consigne(`Enquête ${manche + 1} / ${MANCHES} : écarte les suspects`);
      const phrase = `${cap(g.nom)} a disparu ! Qui est le gourmand ?`;
      hud.question(nb(phrase));
      api.dire(`Enquête ${manche + 1}. ${phrase}`);
      api.jouer('Talk_with_Left_Hand_Raised', { boucle: false, puis: 'Idle_11' });
      ouvert = false;
      exposer();
      if (!ind) { api.apres(2, nouvelle); return; }
      api.apres(3, montrer);
    }

    function finir() {
      fini = true;
      ouvert = false;
      exposer();
      hud.question(null);
      hud.consigne('');
      api.boutons([]);
      api.jouer(juste >= 3 ? 'Victory_Cheer' : 'Motivational_Cheer', { boucle: false });
      const s = juste > 1 ? 's' : '';
      api.terminer(juste >= 5 ? 3 : juste >= 3 ? 2 : 1, `${juste} enquête${s} sans erreur sur ${MANCHES}. Quand il ne reste qu'une possibilité, c'est forcément la bonne !`);
    }

    hud.consigne("L'enquête de la forêt");
    hud.question(nb(IDEE));
    hud.temps(0);
    hud.score(0);
    api.dire(`L'enquête de la forêt ! ${IDEE}`);
    exposer();
    api.apres(7, nouvelle);

    let t = 0;
    return (dt) => {
      t += dt;
      // les panneaux des suspects encore en lice se balancent un tout petit peu
      panneaux.forEach((p, i) => {
        const bouge = restants.includes(i) && ouvert ? Math.sin(t * 3 + i) * 0.03 : 0;
        p.m.rotation.set(-0.55, 0, bouge);
      });
    };
  },
};
