// jeux/paquets-de-dix.js
// Jeu — Les paquets de dix (maths, après la leçon « Dizaines et unités »).
// Des pommes arrivent en vrac. L'enfant fait des paquets de 10 pommes dans des paniers : une dizaine.
// Les pommes qui restent seules sont les unités. Puis il choisit le nombre obtenu parmi 3.
// Tous les nombres et les choix sont calculés par le code. Pas de chrono, pas de vies.
// Seuls modèles 3D : Renardeau et la pomme officielle. Paniers, sol et plateau sont dessinés en code.
const MANCHES = 8;
const IDEE = 'Dix pommes font un paquet de dix : une dizaine. Les pommes qui restent seules sont les unités.';

const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;
const paquets = (n) => `${n} paquet${n > 1 ? 's' : ''} de dix`;
const seules = (n) => (n > 1 ? `${n} pommes seules` : `${n} pomme seule`);

// places des 10 pommes dans un panier : 7 en cercle au fond, 3 par-dessus
const DANS_PANIER = [
  ...Array.from({ length: 7 }, (_, i) => [Math.cos((i / 7) * Math.PI * 2) * 0.24, 0.03, Math.sin((i / 7) * Math.PI * 2) * 0.24]),
  ...Array.from({ length: 3 }, (_, i) => [Math.cos((i / 3) * Math.PI * 2 + 0.5) * 0.09, 0.17, Math.sin((i / 3) * Math.PI * 2 + 0.5) * 0.09]),
];
// 9 paniers : 5 au fond, 4 devant (Renardeau se tient à droite)
const PANIERS = [
  [-2.4, -2.3], [-1.4, -2.3], [-0.4, -2.3], [0.6, -2.3], [1.6, -2.3],
  [-1.9, -1.1], [-0.9, -1.1], [0.1, -1.1], [1.1, -1.1],
];

export default {
  id: 'paquets-de-dix',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 8.5, 7.5], [0, 0, -0.3]], couche: [[0, 7, 8], [0, 0, -0.3]] });
    await api.chargerObjets(['pomme'], 0.27);

    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });

    // sol : une aire claire pour les pommes en vrac
    const aire = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 3.1), mat('#f1d9a7'));
    aire.rotation.set(-Math.PI / 2, 0, 0);
    aire.position.set(0, 0.005, 1.55);
    aire.receiveShadow = true;
    scene.add(aire);

    // étiquette ronde « 10 » dessinée dans un canvas
    const etiquette = (texte, fond) => {
      const c = document.createElement('canvas');
      c.width = c.height = 128;
      const g = c.getContext('2d');
      g.fillStyle = fond;
      g.beginPath(); g.arc(64, 64, 58, 0, Math.PI * 2); g.fill();
      g.lineWidth = 8; g.strokeStyle = '#FFF8EC'; g.stroke();
      g.fillStyle = '#FFF8EC';
      g.font = 'bold 62px sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(texte, 64, 68);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false }));
      s.renderOrder = 5;
      return s;
    };

    // les paniers (dessinés en code)
    const paniers = PANIERS.map(([x, z]) => {
      const g = new THREE.Group();
      const paroi = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.34, 0.26, 24, 1, true), new THREE.MeshLambertMaterial({ color: '#B07A3E', side: THREE.DoubleSide }));
      paroi.position.set(0, 0.13, 0);
      const fond = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.03, 24), mat('#8A5A33'));
      fond.position.set(0, 0.015, 0);
      const bord = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.035, 8, 28), mat('#8A5A33'));
      bord.rotation.set(Math.PI / 2, 0, 0);
      bord.position.set(0, 0.26, 0);
      for (const m of [paroi, fond, bord]) { m.castShadow = true; m.receiveShadow = true; }
      g.add(paroi, fond, bord);
      g.position.set(x, 0, z);
      scene.add(g);
      const label = etiquette('10', '#E8731A');
      label.position.set(x, 0.66, z);
      label.visible = false;
      scene.add(label);
      return { x, z, label };
    });

    // plateau des unités
    const plateau = new THREE.Mesh(new THREE.BoxGeometry(1, 0.04, 0.5), mat('#FFF8EC'));
    plateau.position.set(0, 0.02, 1.55);
    plateau.receiveShadow = true;
    plateau.visible = false;
    scene.add(plateau);

    // 99 pommes, réutilisées à chaque manche
    const pommes = Array.from({ length: 99 }, () => {
      const p = api.copie('pomme');
      p.visible = false;
      scene.add(p);
      api.touchable(p, () => { if (libres.includes(p)) paquet(); });
      return p;
    });
    // places en vrac : 12 colonnes × 9 rangées
    const PLACES = [];
    for (let r = 0; r < 9; r++) for (let c = 0; c < 12; c++) PLACES.push([-2.2 + c * 0.4, 0.35 + r * 0.3]);

    renard.groupe.position.set(2.65, 0, -1.8);
    renard.groupe.rotation.set(0, -0.5, 0);
    renard.groupe.scale.setScalar(0.9);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });

    // tirage : 8 nombres de 11 à 99, dizaines toutes différentes, unités de 1 à 9
    const dizaines = api.melanger([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, MANCHES);
    const tirage = dizaines.map((d) => { const u = 1 + api.hasard(9); return { d, u, n: d * 10 + u }; });

    /** Trois choix différents : le bon, le nombre aux chiffres inversés, et un voisin (±1 ou ±10). */
    const choixPour = ({ n, d, u }) => {
      const out = [n];
      const inverse = u * 10 + d;
      if (inverse !== n) out.push(inverse);
      const voisins = api.melanger([n + 10, n - 10, n + 1, n - 1]).filter((c) => c >= 11 && c <= 99 && !out.includes(c));
      while (out.length < 3) out.push(voisins.shift());
      return api.melanger(out);
    };

    let manche = -1, phase = 'intro', occupe = false, juste = 0, nPaquets = 0, libres = [], choix = [], bon = -1;

    const ecran = (v) => {
      const p = v.clone().project(camera);
      return [Math.round(((p.x + 1) / 2) * innerWidth), Math.round(((1 - p.y) / 2) * innerHeight)];
    };
    const exposer = () => {
      const t = tirage[manche] || {};
      window.__paquets = {
        phase, occupe, manche, bon, n: t.n, d: t.d, u: t.u, juste,
        pomme: libres.length ? ecran(libres[0].position.clone().add(new THREE.Vector3(0, 0.12, 0))) : null,
      };
    };

    const consignePaquet = () => hud.consigne(`Manche ${manche + 1} / ${MANCHES} · ${paquets(nPaquets)}`);

    async function paquet() {
      if (phase !== 'paquet' || occupe || libres.length < 10) return;
      occupe = true;
      exposer();
      const pan = paniers[nPaquets++];
      const dix = libres.splice(libres.length - 10, 10);
      dix.forEach((o, i) => {
        const [ox, oy, oz] = DANS_PANIER[i];
        const fx = pan.x + ox, fz = pan.z + oz;
        api.apres(i * 0.03, () => {
          api.tween(o.position, { x: (o.position.x + fx) / 2, y: 1.3, z: (o.position.z + fz) / 2 }, 0.22, 'sortie')
            .then(() => api.tween(o.position, { x: fx, y: oy, z: fz }, 0.22, 'entreeSortie'));
        });
      });
      api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
      await api.attendre(0.8);
      pan.label.visible = true;
      pan.label.scale.set(0.01, 0.01, 1);
      api.tween(pan.label.scale, { x: 0.46, y: 0.46 }, 0.35, 'rebond');
      api.etinceler(new THREE.Vector3(pan.x, 0.5, pan.z));
      consignePaquet();
      occupe = false;
      if (libres.length < 10) ranger();
      else exposer();
    }

    async function ranger() {
      phase = 'range';
      api.boutons([]);
      exposer();
      const { d, u } = tirage[manche];
      const largeur = u * 0.42 + 0.2;
      plateau.scale.set(largeur, 1, 1);
      plateau.visible = true;
      libres.forEach((o, i) => {
        api.tween(o.position, { x: (i - (u - 1) / 2) * 0.42, y: 0.04, z: 1.55 }, 0.45, 'entreeSortie');
      });
      hud.consigne(`${paquets(d)} et ${seules(u)}`);
      api.dire(`Il reste ${seules(u)} : pas assez pour un paquet. Ce sont les unités.`);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      await api.attendre(1.6);
      demander();
    }

    function demander() {
      const t = tirage[manche];
      choix = choixPour(t);
      bon = choix.indexOf(t.n);
      const couleurs = ['bleu', 'vert', 'violet'];
      api.boutons(choix.map((c, i) => ({ html: String(c), classe: couleurs[i], action: () => choisir(i), touche: String(i + 1) })));
      hud.question('Combien de pommes en tout ?');
      api.dire(`${paquets(t.d)} et ${seules(t.u)}. Combien de pommes en tout ?`);
      phase = 'choix';
      exposer();
    }

    function choisir(i) {
      if (phase !== 'choix') return;
      phase = 'bilan';
      api.boutons([]);
      exposer();
      const { n, d, u } = tirage[manche];
      hud.temps((manche + 1) / MANCHES);
      if (i === bon) {
        hud.score(++juste);
        hud.bandeau('Bravo !', '#2E8B57', 1100);
        hud.question(`${n} = ${d * 10} + ${u} : ${pluriel(d, 'dizaine')} et ${pluriel(u, 'unité')}.`);
        api.dire(`Bravo ! ${n}, c'est ${pluriel(d, 'dizaine')} et ${pluriel(u, 'unité')} : ${d * 10} plus ${u}.`);
        api.jouer('Victory_Cheer', { boucle: false, puis: 'Idle_11' });
        api.etinceler(new THREE.Vector3(0, 0.5, 1.55));
        api.apres(4.5, nouvelle);
      } else {
        const c = choix[i], cd = Math.floor(c / 10), cu = c % 10;
        hud.bandeau(`C'était ${n}`, '#C0392B', 2200);
        hud.question(`${c}, c'est ${pluriel(cd, 'dizaine')} et ${pluriel(cu, 'unité')}. Ici : ${pluriel(d, 'dizaine')} et ${pluriel(u, 'unité')}, donc ${n}.`);
        api.dire(`Pas tout à fait. ${c}, ce serait ${pluriel(cd, 'dizaine')} et ${pluriel(cu, 'unité')}. Ici, il y a ${paquets(d)} et ${seules(u)}, donc ${n}. Le premier chiffre compte les paquets de dix.`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        api.apres(6.5, nouvelle);
      }
    }

    function nouvelle() {
      manche++;
      if (manche >= MANCHES) return finir();
      const { n } = tirage[manche];
      hud.question(null);
      for (const p of pommes) p.visible = false;
      for (const pan of paniers) pan.label.visible = false;
      plateau.visible = false;
      nPaquets = 0;
      libres = pommes.slice(0, n);
      const places = api.melanger(PLACES);
      libres.forEach((p, i) => {
        const [x, z] = places[i];
        p.position.set(x + (Math.random() - 0.5) * 0.1, 2.6 + Math.random(), z + (Math.random() - 0.5) * 0.08);
        p.rotation.set(0, Math.random() * Math.PI * 2, 0);
        p.visible = true;
        api.apres(i * 0.012, () => api.tween(p.position, { y: 0 }, 0.4, 'sortie'));
      });
      phase = 'arrivee';
      exposer();
      hud.consigne(`Manche ${manche + 1} / ${MANCHES} : des pommes en vrac !`);
      api.apres(n * 0.012 + 0.6, () => {
        phase = 'paquet';
        consignePaquet();
        api.boutons([{ html: '🧺 Paquet de 10', classe: 'texte', action: paquet, touche: ' ' }]);
        if (manche === 0) api.dire('Touche « Paquet de 10 » pour ranger dix pommes dans un panier.');
        else api.dire('Fais des paquets de dix.');
        exposer();
      });
    }

    function finir() {
      phase = 'fin';
      exposer();
      hud.question(null);
      hud.consigne('');
      api.boutons([]);
      api.jouer(juste >= 4 ? 'Victory_Cheer' : 'Motivational_Cheer');
      const s = juste > 1 ? 's' : '';
      api.terminer(juste >= 7 ? 3 : juste >= 4 ? 2 : 1,
        `${juste} bonne${s} réponse${s} sur ${MANCHES}. Le premier chiffre compte les dizaines, le second les unités !`);
    }

    api.touchable(renard.groupe, () => {
      if (phase === 'paquet') api.dire('Fais des paquets de dix pommes.');
      else if (phase === 'choix') api.dire('Combien de pommes en tout ? Compte les paquets de dix, puis les pommes seules.');
    });

    api.boutons([]);
    hud.score(0);
    hud.temps(0);
    hud.consigne('Les paquets de dix');
    hud.question(IDEE);
    api.dire(`Les paquets de dix ! ${IDEE} Quand on a dix unités, on les échange contre une dizaine.`);
    exposer();
    api.apres(6, nouvelle);

    return () => {};
  },
};
