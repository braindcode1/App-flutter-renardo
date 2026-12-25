import { decorApprentissage } from '../decor-apprentissages-studio.js';
// jeux/voyage-pomme.js
// Jeu — Le voyage de la pomme (biologie, leçon 208 « Le trajet des aliments : la digestion »).
// Un tube digestif schématique est dessiné en code sur un grand tableau : bouche, œsophage, estomac, intestin grêle,
// gros intestin et anus, avec les poumons à côté (les aliments n'y vont jamais) et un vaisseau sanguin.
// Dix manches : pour chaque étape, l'enfant choisit d'abord où va la pomme, puis ce qui se passe dans cet organe.
// La pomme officielle voyage, rapetisse, et ses nutriments partent dans le sang. Pas de chrono, pas de vies.
// Une erreur est toujours expliquée, puis la pomme continue son voyage.

const ETAPES = [
  { id: 'bouche', nom: 'Bouche', le: 'la bouche', dans: 'dans la bouche', route: 'Tout commence dans la bouche.', role: 'broie' },
  { id: 'oesophage', nom: 'Œsophage', court:'Œsoph.', le: "l'œsophage", dans: "dans l'œsophage", route: "Tu avales : la pomme descend dans l'œsophage.", role: 'descend' },
  { id: 'estomac', nom: 'Estomac', le: "l'estomac", dans: "dans l'estomac", route: "L'œsophage mène la pomme jusqu'à l'estomac.", role: 'malaxe' },
  { id: 'grele', nom: 'Intestin grêle', court:'Grêle', le: "l'intestin grêle", dans: "dans l'intestin grêle", route: "Après l'estomac, la pomme va dans l'intestin grêle.", role: 'sang' },
  { id: 'gros', nom: 'Gros intestin', court:'Gros int.', le: 'le gros intestin', dans: 'dans le gros intestin', route: 'Ce qui ne sert pas va ensuite dans le gros intestin.', role: 'restes' },
];
const ROLES = {
  broie: { btn: 'On broie', fait: 'Dans la bouche, les dents broient et la salive mouille la nourriture.', ailleurs: 'On broie dans la bouche, avec les dents.' },
  descend: { btn: 'Ça descend', fait: "L'œsophage est un tuyau : les aliments y descendent jusqu'à l'estomac.", ailleurs: "Les aliments descendent dans l'œsophage." },
  malaxe: { btn: 'Ça malaxe', fait: "L'estomac malaxe les aliments, comme un pétrin.", ailleurs: "C'est l'estomac qui malaxe." },
  sang: { btn: 'Vers le sang', fait: "Dans l'intestin grêle, les nutriments passent dans le sang. Le sang les apporte à tout le corps.", ailleurs: "Les nutriments passent dans le sang dans l'intestin grêle." },
  restes: { btn: 'Les restes', fait: "Ce qui ne sert pas va dans le gros intestin, puis sort par l'anus : ce sont les selles.", ailleurs: 'Les restes vont dans le gros intestin.' },
  respire: { btn: 'On respire', ailleurs: "On respire avec les poumons : normalement les aliments empruntent l'œsophage." },
};
const IDEE = 'La digestion transforme les aliments en tout petits morceaux utiles à ton corps. Guide la pomme dans le tube digestif !';
const nb = (t) => t.replace(/ ([:!?;»])/g, '\u00a0$1');

export default {
  id: 'voyage-pomme',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    api.foret(false);
    decorApprentissage(api, 'voyage-pomme');
    api.cadrer({ debout: [[0.55, 5.05, 11.5], [0.55, 4.75, 0]], couche: [[0.55, 4.3, 9.6], [0.55, 4.0, 0]] });
    await api.chargerObjets(['pomme'], 0.5);

    const lambert = (c) => { const m = new THREE.MeshLambertMaterial({ color: c }); m.emissive.set('#ffffff'); m.emissiveIntensity = 0; return m; };
    const ajouter = (m) => { m.castShadow = true; scene.add(m); return m; };
    /** Cylindre entre deux points (œsophage, vaisseau sanguin). */
    const tige = (a, b, r, mat) => {
      const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, A.distanceTo(B), 16), mat);
      m.position.copy(A).add(B).multiplyScalar(0.5);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
      return ajouter(m);
    };
    /** Tuyau souple qui suit des points (intestins). */
    const tuyau = (pts, r, mat, z) => {
      const c = new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, z)), false, 'centripetal');
      return ajouter(new THREE.Mesh(new THREE.TubeGeometry(c, 260, r, 12, false), mat));
    };
    /** Étiquette de texte posée sur le tableau. */
    const ecrire = (texte, l, h, x, y) => {
      const lignes = texte.split('\n');
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = Math.max(64, Math.round((512 * h) / l));
      const g = c.getContext('2d');
      let px = Math.floor((c.height / lignes.length) * 0.8);
      g.font = `800 ${px}px sans-serif`;
      const large = Math.max(...lignes.map((t) => g.measureText(t).width));
      if (large > c.width * 0.94) { px = Math.floor((px * c.width * 0.94) / large); g.font = `800 ${px}px sans-serif`; }
      g.fillStyle = '#23324A';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      lignes.forEach((t, i) => g.fillText(t, c.width / 2, ((i + 0.5) * c.height) / lignes.length));
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(l, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
      m.position.set(x, y, -0.07);
      scene.add(m);
      return m;
    };
    const trait = (a, b) => {
      const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...a), new THREE.Vector3(...b)]);
      scene.add(new THREE.Line(g, new THREE.LineBasicMaterial({ color: '#23324A' })));
    };

    // ---------- le tableau
    const cadre = new THREE.Mesh(new THREE.BoxGeometry(5.05, 6.55, 0.12), new THREE.MeshLambertMaterial({ color: '#1F5B45' }));
    cadre.position.set(0.75, 3.9, -0.22);
    const fond = new THREE.Mesh(new THREE.BoxGeometry(4.85, 6.35, 0.06), new THREE.MeshLambertMaterial({ color: '#FFF8EC' }));
    fond.position.set(0.75, 3.9, -0.13);
    fond.receiveShadow = true;
    scene.add(cadre, fond);
    for (const x of [-1.3, 2.8]) {
      const pied = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.7, 10), new THREE.MeshLambertMaterial({ color: '#1F5B45' }));
      pied.position.set(x, 0.35, -0.25);
      scene.add(pied);
    }

    // ---------- les organes (formes simples)
    const mats = {
      bouche: lambert('#C0392B'), oesophage: lambert('#E89AA0'), estomac: lambert('#E8731A'), grele: lambert('#F2B33D'),
      gros: lambert('#7754BC'), anus: lambert('#23324A'), poumons: lambert('#9FC3E6'), sang: lambert('#C0392B'),
    };
    // bouche : lèvres, gorge sombre et dents
    const levres = ajouter(new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.09, 14, 40), mats.bouche));
    levres.scale.set(1, 0.6, 1);
    levres.position.set(0.4, 6.3, 0.05);
    const gorge = new THREE.Mesh(new THREE.CircleGeometry(0.3, 32), new THREE.MeshBasicMaterial({ color: '#5A1F24' }));
    gorge.scale.set(1, 0.6, 1);
    gorge.position.set(0.4, 6.3, 0.02);
    scene.add(gorge);
    const matDent = new THREE.MeshLambertMaterial({ color: '#ffffff' });
    for (let i = 0; i < 4; i++) {
      for (const y of [6.39, 6.21]) {
        const d = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.07, 0.03), matDent);
        d.position.set(0.4 + (i - 1.5) * 0.11, y, 0.05);
        scene.add(d);
      }
    }
    // œsophage, poumons de chaque côté
    tige([0.4, 6.12, 0], [0.4, 4.38, 0], 0.1, mats.oesophage);
    for (const x of [-0.35, 1.15]) {
      const lobe = ajouter(new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), mats.poumons));
      lobe.scale.set(0.28, 0.45, 0.12);
      lobe.position.set(x, 5.1, -0.02);
    }
    // estomac
    const estomac = ajouter(new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), mats.estomac));
    estomac.scale.set(0.6, 0.38, 0.2);
    estomac.rotation.set(0, 0, -0.35);
    estomac.position.set(0.85, 4.05, 0.05);
    // intestin grêle (long tuyau replié) et gros intestin autour
    tuyau([[1.2, 3.72], [1.15, 3.25], [0.6, 3.1], [0.1, 3.05], [0.05, 2.88], [0.6, 2.78], [1.3, 2.75], [1.35, 2.57], [0.6, 2.47],
      [0.1, 2.45], [0.05, 2.27], [0.6, 2.17], [1.3, 2.15], [1.5, 2.0], [1.68, 1.92]], 0.075, mats.grele, 0.14);
    tuyau([[1.68, 1.92], [1.75, 2.1], [1.75, 3.25], [1.62, 3.45], [0.7, 3.47], [-0.25, 3.45], [-0.4, 3.28], [-0.4, 2.05],
      [-0.25, 1.72], [0.3, 1.55], [0.45, 1.35], [0.45, 1.08]], 0.15, mats.gros, 0.02);
    const anus = ajouter(new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.045, 10, 24), mats.anus));
    anus.position.set(0.45, 0.98, 0.05);
    // vaisseau sanguin qui part de l'intestin grêle vers tout le corps
    tige([1.4, 3.0, -0.04], [2.95, 3.0, -0.04], 0.065, mats.sang);
    tige([2.95, 3.0, -0.04], [2.95, 6.55, -0.04], 0.065, mats.sang);
    const coude = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), mats.sang);
    coude.position.set(2.95, 3.0, -0.04);
    const fleche = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.25, 16), mats.sang);
    fleche.position.set(2.95, 6.65, -0.04);
    scene.add(coude, fleche);

    // étiquettes
    ecrire('Bouche', 1.0, 0.36, 1.4, 6.3);
    ecrire('Œsophage', 1.25, 0.34, 1.5, 5.82);
    trait([0.86, 5.78, 0.05], [0.52, 5.62, 0.05]);
    ecrire('Poumons', 1.1, 0.34, -1.0, 5.75);
    ecrire('Estomac', 1.1, 0.36, -0.65, 4.15);
    ecrire('Gros\nintestin', 0.95, 0.62, -1.1, 2.65);
    ecrire('Intestin\ngrêle', 1.05, 0.62, 2.45, 2.45);
    trait([1.93, 2.45, 0.25], [1.3, 2.5, 0.25]);
    ecrire('Anus', 0.75, 0.34, 1.0, 0.98);
    ecrire('Sang', 0.75, 0.36, 2.45, 6.2);

    // ---------- la pomme (objet officiel) : groupe → pivot (rotation, balancement) → modèle
    const S = {
      depart: [-1.15, 6.3], bouche: [0.4, 6.3], oesophage: [0.4, 5.55], oesoBas: [0.4, 4.75],
      estomac: [0.85, 4.05], grele: [0.7, 2.6], gros: [-0.4, 2.7], anus: [0.45, 0.98],
    };
    const grp = new THREE.Group();
    const pivot = new THREE.Group();
    const pomme = api.copie('pomme');
    const bp = new THREE.Box3().setFromObject(pomme);
    pomme.position.set(0, -(bp.min.y + bp.max.y) / 2, 0);
    pivot.add(pomme);
    grp.add(pivot);
    grp.position.set(S.depart[0], S.depart[1], 0.5);
    scene.add(grp);
    const aller = (n, d = 0.9) => api.tween(grp.position, { x: S[n][0], y: S[n][1] }, d, 'entreeSortie');
    const reduire = (k, d = 0.4) => api.tween(grp.scale, { x: k, y: k, z: k }, d, 'rebond');

    // ---------- Renardeau, sur un petit socle à gauche du tableau
    const socle = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.55, 0.15, 28), new THREE.MeshLambertMaterial({ color: '#D9CDB8' }));
    socle.position.set(-2.05, 0.075, 0.4);
    socle.receiveShadow = true;
    scene.add(socle);
    renard.groupe.position.set(-2.05, 0.15, 0.4);
    renard.groupe.scale.setScalar(1.05);
    renard.groupe.rotation.set(0, 0.45, 0);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });

    // ---------- déroulé
    const manches = [];
    ETAPES.forEach((e, k) => { manches.push({ type: 'route', k }); manches.push({ type: 'role', k }); });
    let m = -1, juste = 0, ouvert = false, fini = false, bon = -1, choix = [], els = [], question = '', surbrillance = [], t = 0, erreur=false;

    const exposer = () => {
      const d = { ouvert, fini, manche: m, bon, nb: choix.length, type: manches[m]?.type || null, erreur };
      window['__voyage-pomme'] = d;
      window.__voyagePomme = d;
    };

    api.touchable(renard.groupe, () => {
      if (ouvert) { api.dire(question); api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' }); }
    });
    api.boutons([]);

    async function animerRole(r) {
      if (r === 'broie') {
        for (let i = 0; i < 4; i++) await api.tween(pivot.rotation, { z: i % 2 ? -0.35 : 0.35 }, 0.12, 'sortie');
        api.tween(pivot.rotation, { z: 0 }, 0.15);
        api.etinceler(grp.position.clone(), '#2864B7');
        await reduire(0.65);
      } else if (r === 'descend') {
        await aller('oesoBas', 0.8);
      } else if (r === 'malaxe') {
        api.tween(estomac.scale, { x: 0.5, y: 0.46 }, 0.3, 'sortie').then(() => api.tween(estomac.scale, { x: 0.6, y: 0.38 }, 0.6, 'elastique'));
        await api.tween(pivot.rotation, { z: Math.PI * 4 }, 1.0, 'entreeSortie');
        pivot.rotation.set(0, 0, 0);
        await reduire(0.5, 0.3);
      } else if (r === 'sang') {
        surbrillance.push('sang');
        const geo = new THREE.SphereGeometry(0.07, 10, 8);
        const mat = new THREE.MeshBasicMaterial({ color: '#F2B33D' });
        const voyages = [];
        for (let i = 0; i < 7; i++) {
          const p = new THREE.Mesh(geo, mat);
          p.position.set(0.7 + ((i % 3) - 1) * 0.15, 2.6 + ((i % 2) - 0.5) * 0.15, 0.3);
          scene.add(p);
          voyages.push(api.attendre(i * 0.12)
            .then(() => api.tween(p.position, { x: 1.4, y: 3.0, z: 0.25 }, 0.35, 'sortie'))
            .then(() => api.tween(p.position, { x: 2.95 }, 0.35, 'lineaire'))
            .then(() => api.tween(p.position, { y: 6.6 }, 0.9, 'entreeSortie'))
            .then(() => scene.remove(p)));
        }
        reduire(0.35, 0.8);
        await Promise.all(voyages);
        api.etinceler(new THREE.Vector3(2.95, 6.7, 0.3), '#C0392B');
      } else if (r === 'restes') {
        surbrillance.push('anus');
        await aller('anus', 0.9);
        api.etinceler(new THREE.Vector3(0.45, 0.98, 0.5));
        await api.tween(grp.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.4, 'sortie');
        grp.visible = false;
      }
    }

    const finir = () => {
      fini = true;
      ouvert = false;
      surbrillance = [];
      exposer();
      api.boutons([]);
      hud.consigne('');
      const phrase = `${juste} sur ${manches.length} ! Les nutriments de la pomme sont passés dans le sang.`;
      hud.question(nb(phrase));
      api.dire(`${phrase} La digestion va de la bouche jusqu'à l'anus.`);
      api.jouer(juste >= 5 ? 'Victory_Cheer' : 'Motivational_Cheer', { boucle: false, puis: 'Idle_11' });
      api.terminer(juste >= 8 ? 3 : juste >= 5 ? 2 : 1, phrase);
    };

    const nouvelle = () => {
      m++; erreur=false;
      if (m >= manches.length) return finir();
      const { type, k } = manches[m];
      const e = ETAPES[k];
      if (type === 'route') {
        surbrillance = [];
        const autres = api.melanger(ETAPES.map((x, j) => ({ btn: x.court||x.nom, j })).filter((c) => c.j !== k && c.j !== k - 1)).slice(0, 2);
        choix = api.melanger([{ btn: e.court||e.nom, j: k }, { btn: 'Poumons', j: -1 }, ...autres]);
        bon = choix.findIndex((c) => c.j === k);
        question = k === 0 ? 'Voici la pomme ! Par où entre-t-elle ?' : `Après ${ETAPES[k - 1].le}, où va la pomme ?`;
      } else {
        surbrillance = [e.id];
        const autres = api.melanger(Object.keys(ROLES).filter((x) => x !== e.role)).slice(0, 3);
        choix = api.melanger([e.role, ...autres]).map((r) => ({ btn: ROLES[r].btn, role: r }));
        bon = choix.findIndex((c) => c.role === e.role);
        question = `Que se passe-t-il ${e.dans} ?`;
      }
      els = api.boutons(choix.map((c, i) => ({ html: c.btn, classe: 'texte', action: () => repondre(i), touche: String(i + 1) })));
      hud.consigne(`Étape ${m + 1} / ${manches.length} — ${type === 'route' ? 'où va la pomme ?' : 'que se passe-t-il ?'}`);
      hud.question(nb(question));
      api.dire(question);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.apres(0.4, () => { ouvert = true; exposer(); });
    };

    async function repondre(i) {
      if (!ouvert || fini || i < 0 || i >= choix.length) return;
      ouvert = false;
      exposer();
      const { type, k } = manches[m];
      const e = ETAPES[k];
      const ok = i === bon;
      els.forEach((el, j) => {
        if (j === bon) el.classList.add('vert');
        else if (j === i) el.classList.add('rouge');
        else el.style.opacity = '0.45';
      });
      let texte;
      if (type === 'route') {
        if (ok) texte = e.route;
        else {
          const c = choix[i];
          const debut = c.j === -1 ? "Normalement, les aliments descendent dans l'œsophage, pas vers les poumons !"
            : c.j > k ? `Pas encore ${ETAPES[c.j].dans} !` : `La pomme est déjà passée ${ETAPES[c.j].dans}.`;
          texte = `${debut} ${e.route}`;
        }
      } else {
        texte = ok ? ROLES[e.role].fait : `${ROLES[choix[i].role].ailleurs} ${ROLES[e.role].fait}`;
      }
      hud.temps((m + 1) / manches.length);
      hud.question(nb(texte));
      if (ok) {
        if(!erreur) hud.score(++juste);
        hud.bandeau('Bravo !', '#2E8B57', 900);
        api.dire(`Bravo ! ${texte}`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
      } else {
        hud.bandeau(`C'était : ${choix[bon].btn}`, '#C0392B', 1800);
        api.dire(`Pas tout à fait. ${texte}`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        erreur=true;await api.attendre(3.2);
        els.forEach(el=>{el.classList.remove('vert','rouge');el.style.opacity='';});hud.question(nb(question));ouvert=true;exposer();return;
      }
      if (type === 'route') {
        surbrillance = [e.id];
        await aller(e.id === 'oesophage' ? 'oesophage' : e.id);
        api.etinceler(grp.position.clone());
      } else {
        await animerRole(e.role);
      }
      await api.attendre(ok ? 2.4 : 4.6);
      nouvelle();
    }

    hud.consigne('Le voyage de la pomme');
    hud.question(nb(IDEE));
    hud.temps(0);
    hud.score(0);
    api.dire(IDEE);
    exposer();
    api.apres(5.5, nouvelle);

    return (dt) => {
      t += dt;
      // la pomme flotte doucement ; l'organe où elle se trouve brille
      pivot.position.set(0, Math.sin(t * 3) * 0.04, 0);
      const k = 0.2 + 0.15 * Math.sin(t * 5);
      for (const [id, mat] of Object.entries(mats)) mat.emissiveIntensity = surbrillance.includes(id) ? k : 0;
    };
  },
};
