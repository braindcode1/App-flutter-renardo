import { niveau, direEs, APRES } from '../langues.js';
import { matiere, solPrairie, eclairage, pastille } from './decor-studio-store.js';
// jeux/semana-train.js
// Jeu — El tren de la semana : remettre les wagons du train dans l'ordre des jours en espagnol
// (leçon 187 « Los días de la semana »). Un train de trois wagons arrive sur un viaduc. Chaque wagon porte un jour
// écrit en espagnol, et une place est vide. L'enfant touche le bon jour parmi trois gros boutons. Le wagon se pose
// alors à sa place. Une erreur est toujours expliquée en français. Il n'y a ni chrono ni vies.
// Les wagons, le viaduc et les rails sont dessinés en code. Le petit train officiel (objet animé) sert de compagnon.
const JOURS = [
  { es: 'lunes', fr: 'lundi', couleur: '#E8731A' },
  { es: 'martes', fr: 'mardi', couleur: '#2E8B57' },
  { es: 'miércoles', fr: 'mercredi', couleur: '#2864B7' },
  { es: 'jueves', fr: 'jeudi', couleur: '#7754BC' },
  { es: 'viernes', fr: 'vendredi', couleur: '#C0392B' },
  { es: 'sábado', fr: 'samedi', couleur: '#F2B33D' },
  { es: 'domingo', fr: 'dimanche', couleur: '#1F5B45' },
];
const MANCHES = 8;
const PLACES = [-1.9, 0, 1.9];
const SEMAINE = JOURS.map((j) => j.es).join(' · ');

export default {
  id: 'semana-train',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    api.foret(false);
    solPrairie(api,'#87A66F');eclairage(api,{ciel:'#E5EDF4',sol:'#B4B58B',soleil:'#FFF0D2',amb:1.05,key:1.6});
    api.cadrer({ debout: [[0, 3.0, 11.2], [0, 2.5, 0]], couche: [[0, 3.2, 12], [0, 2.2, 0]] });

    // ---------- viaduc et rails (formes simples)
    const pierre=matiere(THREE,'#D9CDB8','pierre',[6,4],.94);
    const tablier = new THREE.Mesh(new THREE.BoxGeometry(16, 0.35, 1.5), pierre);
    tablier.position.set(0, 2.325, 0);
    tablier.castShadow = tablier.receiveShadow = true;
    scene.add(tablier);
    for (const x of [-3, 0, 3]) {
      const pilier = new THREE.Mesh(new THREE.BoxGeometry(0.8, 2.15, 1.2), pierre);
      pilier.position.set(x, 1.075, 0);
      pilier.castShadow = pilier.receiveShadow = true;
      scene.add(pilier);
    }
    const bois=matiere(THREE,'#8A5A33','bois',[1,4],.9);
    for (let i = -16; i <= 16; i++) {
      const t = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.04, 0.9), bois);
      t.position.set(i * 0.5, 2.52, 0);
      scene.add(t);
    }
    const acier=new THREE.MeshStandardMaterial({color:'#3A4753',metalness:.54,roughness:.48});
    // Arches maçonnées et corniche du viaduc, au fond de la scène.
    for(const x of [-1.5,1.5]){
      const a=new THREE.Mesh(new THREE.TorusGeometry(1.14,.11,8,24,Math.PI),matiere(THREE,'#AFA390','pierre',[4,2],.93));a.position.set(x,.96,.78);scene.add(a);
    }
    for(const z of [-.79,.79]){
      const b=new THREE.Mesh(new THREE.BoxGeometry(16,.12,.08),matiere(THREE,'#B09A78','pierre',[12,1],.91));b.position.set(0,2.46,z);scene.add(b);
    }
    for (const z of [-0.32, 0.32]) {
      const r = new THREE.Mesh(new THREE.BoxGeometry(16, 0.06, 0.08), acier);
      r.position.set(0, 2.56, z);
      scene.add(r);
    }

    // ---------- panneaux écrits (texture dessinée sur un canvas, aucune image externe)
    const panneau = (texte, fond, encre, l = 1.6, h = 0.55) => {
      const c = document.createElement('canvas');
      c.width = 512; c.height = 176;
      const g = c.getContext('2d');
      g.fillStyle = fond;
      g.fillRect(0, 0, 512, 176);
      g.strokeStyle = encre;
      g.lineWidth = 10;
      g.strokeRect(5, 5, 502, 166);
      let px = 112;
      g.font = `bold ${px}px sans-serif`;
      while (g.measureText(texte).width > 460 && px > 40) { px -= 4; g.font = `bold ${px}px sans-serif`; }
      g.fillStyle = encre;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(texte, 256, 94);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return new THREE.Mesh(new THREE.PlaneGeometry(l, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
    };

    const caisses=JOURS.map(j=>matiere(THREE,j.couleur,'bois',[3,2],.62));
    const laiton=new THREE.MeshStandardMaterial({color:'#D0B17A',metalness:.55,roughness:.48});
    /** Un wagon (bas du wagon à y = 0 du groupe) avec le jour écrit en espagnol sur le devant. */
    const wagon = (jour) => {
      const g = new THREE.Group();
      const caisse = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.95, 1.0), caisses[jour]);
      caisse.position.y = 0.775;
      caisse.castShadow = true;
      const toit = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.12, 1.1), acier);
      toit.position.y = 1.31;
      toit.castShadow = true;
      const ecrit = panneau(JOURS[jour].es, '#FFF8EC', '#23324A');
      ecrit.position.set(0, 0.8, 0.505);
      g.add(caisse, toit, ecrit);
      const bande=new THREE.Mesh(new THREE.BoxGeometry(1.68,.065,.025),new THREE.MeshStandardMaterial({color:'#DBB265',metalness:.35,roughness:.48}));bande.position.set(0,.4,.515);g.add(bande);
      for (const x of [-0.55, 0.55]) {
        const roue = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 1.06, 20), acier);
        roue.rotation.x = Math.PI / 2;
        roue.position.set(x, 0.22, 0);
        g.add(roue);
        const moyeu=new THREE.Mesh(new THREE.CylinderGeometry(.077,.077,.06,14),laiton);moyeu.rotation.x=Math.PI/2;moyeu.position.set(x,.22,.555);g.add(moyeu);
      }
      for (const x of [-0.9, 0.9]) {
        const attache = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.2), acier);
        attache.position.set(x, 0.38, 0);
        g.add(attache);
      }
      return g;
    };

    /** La place vide : un cadre orange léger et un « ? » qui flotte. */
    const fantome = () => {
      const g = new THREE.Group();
      const geo = new THREE.BoxGeometry(1.72, 0.95, 1.0);
      const voile = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: '#FFF8EC', transparent: true, opacity: 0.25 }));
      voile.position.y = 0.775;
      const cadre = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: '#E8731A' }));
      cadre.position.y = 0.775;
      const q = panneau('?', 'rgba(255,248,236,0.95)', '#E8731A', 0.8, 0.55);
      q.position.set(0, 0.8, 0.51);
      g.add(voile, cadre, q);
      g.userData.q = q;
      return g;
    };

    /** Un train de trois places (trou = place vide, ou -1), qui attend hors de l'écran à droite. */
    const construire = (jours, trou) => {
      const g = new THREE.Group();
      g.position.set(9, 2.5, 0);
      const slots = PLACES.map((x, i) => {
        const o = i === trou ? fantome() : wagon(jours[i]);
        o.position.x = x;
        g.add(o);
        return o;
      });
      scene.add(g);
      return { g, slots };
    };

    // ---------- Renardeau et le petit train compagnon
    renard.groupe.position.set(-1.3, 0, 2.8);
    renard.groupe.rotation.y = 0.25;
    renard.groupe.scale.setScalar(0.9);
    api.jouer('Wave_One_Hand');
    const loco = await api.objet('train', { taille: 0.8, position: [1.45, 0, 2.8], tourne: -0.5, toucher: true });

    // ---------- tirage : chaque jour est la réponse au moins une fois, plus un jour en plus (8 manches)
    const reponses = api.melanger([0, 1, 2, 3, 4, 5, 6]);
    const restants=reponses.filter(j=>j!==reponses[6]);
    reponses.push(restants[api.hasard(restants.length)]); // tirage borné même avec un hasard constant
    // CP : « quel jour vient après ? », deux choix et le français ; CM1 et plus : quatre choix ; CM2 et 6e : on écoute les wagons
    const niv = niveau(api), nb = [3, 2, 3, 3, 4, 4, 4][niv];
    const tirage = reponses.map((a) => {
      const possibles = [0, 1, 2].filter((p) => a - p >= 0 && a - p <= 4);
      const ps = niv === 1 && a >= 2 ? [2] : possibles;
      const p = ps[api.hasard(ps.length)];
      return { a, p, s: a - p };
    });

    /** Les jours déjà sur le train, dits dans l'ordre par la voix espagnole. */
    const direTrain = () => {
      const m = tirage[manche], tour = manche;
      [0, 1, 2].filter((p) => p !== m.p).forEach((p, k) => api.apres(0.1 + k * 1.5, () => { if (manche === tour && (ouvert || !k)) direEs(api, JOURS[m.s + p].es); }));
    };

    const textes = (m) => {
      const J = JOURS;
      let r;
      if (m.p === 2) r = { ecrit: `Quel jour vient après « ${J[m.s + 1].es} » ?`, dit: `Quel jour vient après ${J[m.s + 1].fr} ?`, regle: `Après ${J[m.s + 1].fr} vient ${J[m.a].fr}.` };
      else if (m.p === 0) r = { ecrit: `Quel jour vient avant « ${J[m.s + 1].es} » ?`, dit: `Quel jour vient avant ${J[m.s + 1].fr} ?`, regle: `Avant ${J[m.s + 1].fr} vient ${J[m.a].fr}.` };
      else r = { ecrit: `Quel jour va entre « ${J[m.s].es} » et « ${J[m.s + 2].es} » ?`, dit: `Quel jour va entre ${J[m.s].fr} et ${J[m.s + 2].fr} ?`, regle: `Entre ${J[m.s].fr} et ${J[m.s + 2].fr}, il y a ${J[m.a].fr}.` };
      if (m.a === 0) r.regle += ' La semaine commence le lundi.';
      if (m.a === 6) r.regle += ' Dimanche est le dernier jour de la semaine.';
      return r;
    };

    let manche = -1, juste = 0, ouvert = false, fini = false, choix = [], train = null, temps = 0;

    const exposer = () => {
      const m = tirage[manche];
      const etat = {
        ouvert, manche, fini,
        bon: m ? choix.indexOf(m.a) : -1,
        choix: choix.map((i) => JOURS[i].es), jour:m?JOURS[m.a].es:null,
      };
      window.__semanaTrain = etat;
      window['__semana-train'] = etat;
    };

    api.touchable(renard.groupe, () => {
      if (ouvert) { direTrain(); api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' }); }
    });

    const finir = () => {
      fini = true;
      ouvert = false;
      exposer();
      api.boutons([]);
      hud.consigne('');
      hud.question(SEMAINE);
      hud.temps(1);
      const s = juste > 1 ? 's' : '';
      api.jouer(juste >= 5 ? 'Victory_Cheer' : 'Motivational_Cheer', { boucle: false, puis: 'Idle_11' });
      loco?.jouer('Danse');
      api.dire(`${juste} wagon${s} bien placé${s} ! En espagnol aussi, la semaine commence le lundi et finit le dimanche.`);
      api.terminer(juste >= 7 ? 3 : juste >= 5 ? 2 : 1, `${juste} wagon${s} bien placé${s} sur ${MANCHES}. La semaine va de lunes à domingo !`);
    };

    const nouvelle = () => {
      manche++;
      ouvert = false;
      if (train) {
        const ancien = train;
        api.tween(ancien.g.position, { x: -10 }, 0.9, 'entreeSortie').then(() => scene.remove(ancien.g));
      }
      if (manche >= MANCHES) { train = null; return finir(); }
      const m = tirage[manche];
      const t = construire([m.s, m.s + 1, m.s + 2], m.p);
      train = t;
      api.apres(0.4, () => api.tween(t.g.position, { x: 0 }, 1.0, 'sortie'));

      // le bon jour, le jour voisin le plus proche (hors du train), et un autre au hasard
      const pool = JOURS.map((_, i) => i).filter((i) => i < m.s || i > m.s + 2);
      pool.sort((u, v) => Math.abs(u - m.a) - Math.abs(v - m.a));
      choix = api.melanger([m.a, pool[0], ...api.melanger(pool.slice(1))].slice(0, nb));
      const couleurs = ['bleu texte', 'vert texte', 'violet texte', 'texte'];
      api.boutons(choix.map((j, k) => ({ html: niv && niv < 3 ? `${JOURS[j].es}<br><small>${JOURS[j].fr}</small>` : JOURS[j].es, classe: couleurs[k], action: () => choisir(k), touche: String(k + 1) })));

      const tx = textes(m);
      hud.consigne(`Wagon ${manche + 1} / ${MANCHES} — touche le jour qui manque`);
      hud.question(niv >= 5 ? 'Écoute les jours du train : lequel manque ?' : tx.ecrit);
      direTrain();
      api.jouer(manche % 2 ? 'Talk_with_Left_Hand_Raised' : 'Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.apres(1.5, () => { ouvert = true; exposer(); });
      exposer();
    };

    const choisir = async (k) => {
      if (!ouvert || fini) return;
      ouvert = false;
      exposer();
      const m = tirage[manche];
      const c = choix[k];
      const t = train;
      const x = PLACES[m.p];
      const tx = textes(m);
      direEs(api, JOURS[m.a].es, APRES);
      hud.temps((manche + 1) / MANCHES);

      const poserBon = async () => {
        const w = wagon(m.a);
        w.position.set(x, 3, 0);
        t.g.add(w);
        await api.tween(w.position, { y: 0 }, 0.5, 'sortie');
        t.g.remove(t.slots[m.p]);
        api.etinceler(new THREE.Vector3(x, 3.4, 0.7));
      };

      if (c === m.a) {
        hud.score(++juste);
        hud.bandeau('¡Muy bien!', '#2E8B57', 1000);
        hud.question(`${JOURS[m.a].es} = ${JOURS[m.a].fr}`);
        api.dire(`Bravo ! ${tx.regle}`);
        api.jouer(juste % 2 ? 'Agree_Gesture' : 'Hop_with_Arms_Raised', { boucle: false, puis: 'Idle_11' });
        loco?.reagir(true);
        api.apres(3.4, nouvelle);
        await poserBon();
      } else {
        hud.bandeau(`C'était ${JOURS[m.a].es}`, '#C0392B', 2200);
        hud.question(`« ${JOURS[c].es} », c'est ${JOURS[c].fr}. Il fallait « ${JOURS[m.a].es} » : ${JOURS[m.a].fr}.`);
        api.dire(`Pas tout à fait : tu as choisi ${JOURS[c].fr}. ${tx.regle}`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        loco?.reagir(false);
        api.apres(6, nouvelle);
        // le wagon choisi essaie la place, ne va pas, et repart ; puis le bon wagon se pose
        const w = wagon(c);
        w.position.set(x, 3, 0);
        t.g.add(w);
        await api.tween(w.position, { y: 0.55 }, 0.4, 'sortie');
        await api.tween(w.rotation, { z: 0.2 }, 0.12, 'sortie');
        await api.tween(w.rotation, { z: -0.2 }, 0.15, 'sortie');
        await api.tween(w.rotation, { z: 0 }, 0.3, 'elastique');
        await api.tween(w.position, { y: 4 }, 0.4, 'entreeSortie');
        t.g.remove(w);
        await poserBon();
      }
    };

    // ---------- présentation : le début de la semaine, wagons complets
    api.boutons([]);
    hud.score(0);
    hud.temps(0);
    hud.consigne('Remets les wagons dans l\'ordre des jours.');
    hud.question(SEMAINE);
    api.dire('Le train de la semaine ! En espagnol aussi, la semaine commence le lundi et finit le dimanche. Remets chaque wagon à sa place.');
    train = construire([0, 1, 2], -1);
    api.tween(train.g.position, { x: 0 }, 1.2, 'sortie');
    exposer();
    api.apres(6, nouvelle);

    return (dt) => {
      temps += dt;
      if (train) for (const o of train.slots) if (o.userData.q) o.userData.q.position.y = 0.8 + Math.sin(temps * 3) * 0.05;
    };
  },
};
