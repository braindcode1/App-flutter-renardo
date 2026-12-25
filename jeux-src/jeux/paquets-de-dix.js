import { decorApprentissage } from '../decor-apprentissages-studio.js';
// jeux/paquets-de-dix.js
// Jeu — Les paquets de dix (maths, après la leçon « Dizaines et unités »).
// Des pommes arrivent en vrac sur une nappe. L'enfant fait des paquets de 10 : chaque paquet part dans un panier,
// et chaque panier est une dizaine. Quand il reste moins de dix pommes, elles se rangent en ligne : ce sont les
// unités. L'enfant choisit ensuite le nombre de pommes parmi 3 (le bon, les chiffres inversés, un voisin).
// Pas de chrono, pas de vies. Une erreur est toujours expliquée. Paniers et nappe sont dessinés en code ;
// les pommes sont l'objet officiel « pomme », le pommier est l'objet animé officiel « arbre » (décor).
const MANCHES = 6;
export const uniteDistincte=(d,tirage)=>{const a=1+tirage(8);return a>=d?a+1:a;};

const IDEE = "Dix pommes, c'est une dizaine. Dans 47, le 4 compte les paquets de dix et le 7 compte les pommes toutes seules.";

export default {
  id: 'paquets-de-dix',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    api.foret(false);
    decorApprentissage(api, 'paquets-de-dix');
    api.cadrer({ debout: [[0, 8, 9], [0, 0.5, 0]], couche: [[0, 6.5, 9.5], [0, 0.5, 0]] });

    await api.chargerObjets(['pomme'], 0.24);
    const pommier = await api.objet('arbre', { taille: 1.9, position: [-2.5, 0, -3.3], tourne: 0.3 });

    // ---------- la nappe du tas de pommes (on peut aussi la toucher pour faire un paquet)
    const TAS = new THREE.Vector3(-0.6, 0, -1.3);
    const nappe = new THREE.Mesh(new THREE.CircleGeometry(1.45, 40), new THREE.MeshLambertMaterial({ color: '#F1D9A7' }));
    nappe.rotation.x = -Math.PI / 2;
    nappe.position.set(TAS.x, 0.015, TAS.z);
    nappe.receiveShadow = true;
    scene.add(nappe);

    // ---------- 9 paniers (au plus 9 dizaines), en 3 rangées de 3 ; 10 places chacun (2 rangs de 5)
    const bois = new THREE.MeshLambertMaterial({ color: '#B8793A' });
    const bord = new THREE.MeshLambertMaterial({ color: '#8A5A33' });
    const L = 1.3, P = 0.62, H = 0.2, E = 0.05;
    const piece = (l, h, p, mat, x, y, z) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(l, h, p), mat);
      m.position.set(x, y, z);
      m.castShadow = true;
      m.receiveShadow = true;
      return m;
    };
    const paniers = [];
    for (let k = 0; k < 9; k++) {
      const g = new THREE.Group();
      g.add(piece(L, 0.05, P, bois, 0, 0.025, 0));
      g.add(piece(L, H, E, bois, 0, H / 2, P / 2 - E / 2));
      g.add(piece(L, H, E, bois, 0, H / 2, -P / 2 + E / 2));
      g.add(piece(E, H, P, bois, L / 2 - E / 2, H / 2, 0));
      g.add(piece(E, H, P, bois, -L / 2 + E / 2, H / 2, 0));
      g.add(piece(L + 0.04, 0.04, 0.07, bord, 0, H, P / 2 - E / 2));
      const x = ((k % 3) - 1) * 1.5, z = 0.7 + Math.floor(k / 3) * 0.85;
      g.position.set(x, 0, z);
      g.visible = false;
      scene.add(g);
      paniers.push({ g, x, z });
    }
    /** Place j (0 à 9) du panier k. */
    const caseDe = (k, j) => ({ x: paniers[k].x + ((j % 5) - 2) * 0.235, y: 0.05, z: paniers[k].z + (Math.floor(j / 5) - 0.5) * 0.27 });

    // ---------- réserve de 99 pommes
    const pommes = [];
    for (let i = 0; i < 99; i++) {
      const o = api.copie('pomme');
      o.visible = false;
      scene.add(o);
      pommes.push(o);
    }

    // ---------- Renardeau, à droite du tas
    renard.groupe.position.set(2.3, 0, -2.6);
    renard.groupe.rotation.y = -0.45;
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });

    // ---------- tirage : 6 nombres de 11 à 99, dizaines toutes différentes (de plus en plus grandes),
    // unités de 1 à 9, différentes des dizaines (pour que le nombre « inversé » soit un vrai piège)
    const tirage = api.melanger([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, MANCHES).sort((a, b) => a - b).map((dz) => {
      const un=uniteDistincte(dz,api.hasard);
      return { d: dz, u: un };
    });

    /** Le bon nombre, le nombre aux chiffres inversés et un voisin, sans doublon, mélangés. */
    const propositions = (d, u) => {
      const n = 10 * d + u;
      const inverse = 10 * u + d;
      const ok = (x) => x >= 11 && x <= 99 && x % 10 !== 0 && x !== n && x !== inverse;
      const voisins = [10 * (d + 1) + u, 10 * (d - 1) + u, n + 1, n - 1].filter(ok);
      return api.melanger([n, inverse, api.melanger(voisins)[0]]);
    };

    const s = (k) => (k > 1 ? 's' : '');
    let manche = -1, juste = 0, phase = 'attente', libre = false, erreur=false;
    let d = 0, u = 0, n = 0, faits = 0, tas = [], choix = [], bon = -1;

    const exposer = () => {
      window.__paquetsDeDix = { manche, phase, libre, n, bon, choix: [...choix], paniers: faits, erreur };
    };

    const resume = () => `${d} panier${s(d)} de dix et ${u} pomme${s(u)} toute${s(u)} seule${s(u)} : ${d} dizaine${s(d)} et ${u} unité${s(u)}, c'est ${n}.`;
    const expliquer = (x) => {
      if (x === 10 * u + d) return `On écrit d'abord les dizaines, puis les unités. ${resume()}`;
      if (Math.floor(x / 10) !== d) return `Compte bien les paniers : il y en a ${d}. ${resume()}`;
      return `Compte bien les pommes toutes seules : il y en a ${u}. ${resume()}`;
    };

    /** Une pomme vole vers une place, en faisant un petit saut. */
    const voler = (o, c) => {
      api.tween(o.position, { x: c.x, z: c.z }, 0.45, 'entreeSortie');
      api.tween(o.position, { y: 1.1 }, 0.22, 'sortie').then(() => api.tween(o.position, { y: c.y }, 0.23, 'entreeSortie'));
    };

    const finir = () => {
      phase = 'fin';
      libre = false;
      exposer();
      hud.question(null);
      hud.consigne('');
      api.boutons([]);
      api.jouer(juste >= 3 ? 'Victory_Cheer' : 'Motivational_Cheer');
      api.terminer(juste >= 5 ? 3 : juste >= 3 ? 2 : 1,
        `${juste} sur ${MANCHES} ! Un paquet de dix, c'est une dizaine. Les pommes seules, ce sont les unités.`);
    };

    const nouvelle = () => {
      manche++; erreur=false;
      if (manche >= MANCHES) return finir();
      ({ d, u } = tirage[manche]);
      n = 10 * d + u;
      faits = 0;
      choix = [];
      bon = -1;
      // les pommes arrivent en vrac, en couches de plus en plus petites
      tas = [];
      for (let i = 0; i < n; i++) {
        const couche = i < 50 ? 0 : i < 80 ? 1 : 2;
        const r = [1.2, 0.85, 0.5][couche] * Math.sqrt(Math.random());
        const a = Math.random() * Math.PI * 2;
        const o = pommes[i];
        o.position.set(TAS.x + Math.cos(a) * r, 0.02 + couche * 0.17, TAS.z + Math.sin(a) * r * 0.9);
        o.rotation.set(0, Math.random() * Math.PI * 2, 0);
        o.scale.setScalar(0.01);
        o.visible = true;
        api.apres(Math.random() * 0.4, () => api.tween(o.scale, { x: 1, y: 1, z: 1 }, 0.35, 'rebond'));
        tas.push(o);
      }
      hud.consigne(`Manche ${manche + 1} / ${MANCHES}`);
      hud.question('Range les pommes par paquets de 10.');
      api.dire(manche === 0
        ? "Range les pommes par paquets de dix : touche le bouton ou le tas. Chaque panier, c'est une dizaine."
        : 'Range les pommes par paquets de dix.');
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.boutons([{ html: '🧺 Paquet de 10', classe: 'texte', action: paquet, touche: ' ' }]);
      phase = 'paquets';
      exposer();
      api.apres(0.8, () => { libre = true; exposer(); });
    };

    function paquet() {
      if (!libre || phase !== 'paquets' || tas.length < 10) return;
      libre = false;
      exposer();
      const k = faits++;
      const p = paniers[k];
      p.g.scale.setScalar(0.01);
      p.g.visible = true;
      api.tween(p.g.scale, { x: 1, y: 1, z: 1 }, 0.3, 'rebond');
      const dix = tas.splice(tas.length - 10, 10);
      dix.forEach((o, j) => api.apres(0.12 + j * 0.035, () => voler(o, caseDe(k, j))));
      hud.bandeau(`${faits} dizaine${s(faits)}`, '#2864B7', 800);
      if (faits % 3 === 1) api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
      api.apres(0.12 + 9 * 0.035 + 0.5, () => {
        api.etinceler(new THREE.Vector3(p.x, 0.45, p.z));
        if (tas.length >= 10) { libre = true; exposer(); } else unites();
      });
    }

    const unites = () => {
      phase = 'unites';
      exposer();
      api.boutons([]);
      // les pommes qui restent se rangent en ligne, faciles à compter
      tas.forEach((o, j) => voler(o, { x: TAS.x + (j - (tas.length - 1) / 2) * 0.3, y: 0.02, z: TAS.z + 0.2 }));
      hud.question('Pas assez de pommes pour un paquet de 10 : ce sont les unités.');
      api.dire(manche === 0
        ? 'Il ne reste pas assez de pommes pour faire un paquet de dix. Elles restent toutes seules : ce sont les unités.'
        : 'Pas assez pour un paquet : ce sont les unités.');
      api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' });
      api.apres(manche === 0 ? 5 : 3, demander);
    };

    const demander = () => {
      choix = propositions(d, u);
      bon = choix.indexOf(n);
      phase = 'nombre';
      hud.question('Combien de pommes en tout ? Paniers = dizaines, pommes seules = unités.');
      api.dire(manche === 0
        ? 'Combien de pommes en tout ? Les paniers sont les dizaines, les pommes toutes seules sont les unités.'
        : 'Combien de pommes en tout ?');
      api.jouer('Listening_Gesture', { boucle: false, puis: 'Idle_11' });
      const couleurs = ['bleu', 'violet', 'encre'];
      api.boutons(choix.map((x, i) => ({ html: String(x), classe: couleurs[i], action: () => repondre(i), touche: String(i + 1) })));
      libre = true;
      exposer();
    };

    const repondre = (i) => {
      if (!libre || phase !== 'nombre') return;
      libre = false;
      phase = 'bilan';
      exposer();
      api.boutons([]);
      hud.temps((manche + 1) / MANCHES);
      if (i === bon) {
        if(!erreur) hud.score(++juste);
        hud.bandeau(`Bravo ! ${n}`, '#2E8B57', 1200);
        hud.question(`${d} dizaine${s(d)} et ${u} unité${s(u)} : ${n} = ${d * 10} + ${u}`);
        api.dire(`Bravo ! ${d} dizaine${s(d)} et ${u} unité${s(u)}, ça fait ${n}. ${n}, c'est ${d * 10} plus ${u}.`);
        api.jouer('Hop_with_Arms_Raised', { boucle: false, puis: 'Idle_11' });
        pommier?.reagir(true);
        for (let k = 0; k < faits; k++) api.etinceler(new THREE.Vector3(paniers[k].x, 0.5, paniers[k].z));
        api.apres(5, finManche);
      } else {
        const x = choix[i];
        const e = expliquer(x);
        hud.bandeau(`C'était ${n}`, '#C0392B', 2200);
        hud.question(e);
        api.dire(`Tu as choisi ${x}. ${e}`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        pommier?.reagir(false);
        erreur=true;api.apres(3.2,()=>{
          phase='nombre';hud.question('À toi : dizaines puis unités.');
          const couleurs=['bleu','violet','encre'];api.boutons(choix.map((x,j)=>({html:String(x),classe:couleurs[j],action:()=>repondre(j),touche:String(j+1)})));
          libre=true;exposer();
        });
      }
    };

    const finManche = async () => {
      for (const o of pommes) if (o.visible) api.tween(o.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.3, 'sortie');
      for (const p of paniers) if (p.g.visible) api.tween(p.g.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.3, 'sortie');
      await api.attendre(0.4);
      for (const o of pommes) { o.visible = false; o.scale.setScalar(1); }
      for (const p of paniers) { p.g.visible = false; p.g.scale.setScalar(1); }
      nouvelle();
    };

    api.touchable(nappe, () => paquet());

    hud.score(0);
    hud.temps(0);
    hud.consigne('Les paquets de dix');
    hud.question(IDEE);
    api.boutons([]);
    api.dire(`Les paquets de dix ! ${IDEE}`);
    exposer();
    api.apres(6.5, nouvelle);

    return () => {};
  },
};
