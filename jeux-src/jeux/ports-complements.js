// Jeu — Les trois ports (CM2, ouvert par l'activité 124 « Quand ? Où ? Pourquoi ? Les compléments circonstanciels »).
// Renardeau garde un phare. Un voilier arrive avec une phrase sur sa voile ; le complément à classer est surligné en or.
// L'enfant l'envoie au port « Quand ? » (temps), « Où ? » (lieu) ou « Pourquoi ? » (cause) : la lanterne du port
// (objet officiel « lampion ») s'allume. Erreur : le voilier hésite et Renardeau pose la question à voix haute.
// Voiliers 9 à 12 : plusieurs compléments, à envoyer l'un après l'autre. Phrases tirées de la leçon 124 ou écrites
// pour le jeu. Le phare, l'eau, les quais et le voilier sont dessinés en code ; les mots aussi.
import { decorPorts } from '../decor-langues-studio.js';
import { CHARTE, outils, partie, rebondir, majuscule } from './francais.js';

const IDEE = 'Le complément de temps répond à quand, le complément de lieu à où, le complément de cause à pourquoi.';
const CONSIGNE = 'Lis le complément sur la voile, puis envoie le bateau au bon port : Quand ? Où ? ou Pourquoi ?';

const PORTS = {
  temps: { bouton: 'Quand ?', question: 'quand', couleur: CHARTE.orange, classe: '' },
  lieu: { bouton: 'Où ?', question: 'où', couleur: CHARTE.vert, classe: 'vert' },
  cause: { bouton: 'Pourquoi ?', question: 'pourquoi', couleur: CHARTE.bleu, classe: 'bleu' },
};
const TYPES = Object.keys(PORTS);
// phrase (compléments entre crochets), type de chaque complément, début de la question posée après une erreur
const SIMPLES = [
  ['[Hier,] Léa a lu une fable.', ['temps'], ['Léa a lu une fable']],
  ['[Chaque matin,] le boulanger prépare le pain.', ['temps'], ['Le boulanger prépare le pain']],
  ['[En hiver,] les oiseaux cherchent des graines.', ['temps'], ['Les oiseaux cherchent des graines']],
  ['Nous chanterons [demain].', ['temps'], ['Nous chanterons']],
  ['[Au printemps,] les poules picorent.', ['temps'], ['Les poules picorent']],
  ['Le facteur apporte une lettre [tous les jours].', ['temps'], ['Le facteur apporte une lettre']],
  ['Les enfants lisent [dans la classe].', ['lieu'], ['Les enfants lisent']],
  ['Léo joue [au parc].', ['lieu'], ['Léo joue']],
  ['Le renard se cache [dans la forêt].', ['lieu'], ['Le renard se cache']],
  ['Le chat dort [sous la table].', ['lieu'], ['Le chat dort']],
  ['Les poules picorent [au fond du jardin].', ['lieu'], ['Les poules picorent']],
  ['Les enfants jouent [sur la plage].', ['lieu'], ['Les enfants jouent']],
  ['Léo est rentré [à cause de la pluie].', ['cause'], ['Léo est rentré']],
  ['Le petit renard a gagné [grâce à son courage].', ['cause'], ['Le petit renard a gagné']],
  ['Le lapin s\'est caché [par peur].', ['cause'], ['Le lapin s\'est caché']],
  ['Les oiseaux tremblent [à cause du froid].', ['cause'], ['Les oiseaux tremblent']],
  ['Le bateau avance [grâce au vent].', ['cause'], ['Le bateau avance']],
];
const PLUSIEURS = [
  ['[Hier,] les enfants sont restés [dans la classe] [à cause de la pluie].', ['temps', 'lieu', 'cause'], ['Les enfants sont restés']],
  ['[En hiver,] les oiseaux s\'abritent [dans la forêt].', ['temps', 'lieu'], ['Les oiseaux s\'abritent']],
  ['Le chat s\'est caché [sous la table] [par peur].', ['lieu', 'cause'], ['Le chat s\'est caché']],
  ['[Chaque matin,] le bateau quitte le port [grâce au vent].', ['temps', 'cause'], ['Le bateau quitte le port']],
];
const PAR_TYPE = { temps: 3, lieu: 3, cause: 2 }; // les 8 premiers voiliers
const OR = CHARTE.or, ATTENTE = '#C9DBF5', FAIT = '#BFE5C9';

/** « [Hier,] Léa… » → segments du texte et liste des compléments (sans la virgule). */
export const decouper = (texte) => {
  const segments = [], complements = [];
  texte.split(/(\[[^\]]+\])/).filter(Boolean).forEach((m) => {
    if (m.startsWith('[')) {
      complements.push({ seg: segments.length, t: m.slice(1, -1).replace(/,$/, '') });
      segments.push({ t: m.slice(1, -1) });
    } else if(m.trim()) segments.push({ t: m.trim() });
  });
  return { segments, complements };
};

export default {
  id: 'ports-complements',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    const o = await outils(api);
    scene.fog = null;
    api.cadrer({ debout: [[0, 5.0, 10.4], [0, 1.9, -1.2]], couche: [[0, 5.0, 12], [0, 1.9, -1.2]] });

    // ---------- la baie, l'îlot du phare (Renardeau en est le gardien)
    const eau=o.sol(90, 90, '#3FA7D6');
    const ilot = o.cylindre(1.0, 1.2, 0.4, '#9AA3B2', 20);
    ilot.position.set(-2.0, 0.2, -1.4);
    scene.add(ilot);
    for (let i = 0; i < 5; i++) {
      const anneau = o.cylindre(0.34 - i * 0.03, 0.37 - i * 0.03, 0.5, i % 2 ? '#FFFFFF' : CHARTE.rouge, 16);
      anneau.position.set(-2.35, 0.65 + i * 0.5, -1.75);
      scene.add(anneau);
    }
    const lanterne = o.cylindre(0.22, 0.22, 0.35, CHARTE.or, 12);
    lanterne.position.set(-2.35, 3.1, -1.75);
    const chapeau = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.4, 12), new THREE.MeshLambertMaterial({ color: CHARTE.rouge }));
    chapeau.position.set(-2.35, 3.47, -1.75);
    scene.add(lanterne, chapeau);
    renard.groupe.position.set(-1.55, 0.4, -1.1);
    renard.groupe.scale.setScalar(0.9);
    renard.groupe.rotation.y = 0.3;

    // ---------- les trois ports au fond, chacun avec sa lanterne (lampion officiel) et son panneau
    await api.chargerObjets(['lampion'], 0.55);
    const X_PORTS = [-1.7, 0.2, 2.1], Z_PORTS = -4.4;
    const ports = TYPES.map((type, k) => {
      const d = PORTS[type];
      const g = new THREE.Group();
      const quai = o.boite(1.6, 0.5, 1.0, '#B9BEC6');
      quai.position.y = 0.25;
      const bord = o.boite(1.6, 0.12, 0.12, d.couleur);
      bord.position.set(0, 0.5, 0.5);
      const mat = o.boite(0.1, 2.6, 0.1, '#8a5a33');
      mat.position.set(0, 1.8, -0.2);
      const lampion = api.copie('lampion');
      lampion.position.set(0, 3.1, -0.2);
      const halo = new THREE.Mesh(new THREE.SphereGeometry(0.45, 18, 12), new THREE.MeshBasicMaterial({ color: CHARTE.or, transparent: true, opacity: 0.5 }));
      halo.position.set(0, 3.38, -0.2);
      halo.visible = false;
      const panneau = o.panneau(d.bouton, { l: 1.55, h: 0.55, px: 120, fond: d.couleur, encre: '#FFFFFF' });
      panneau.position.set(0, 2.2, 0.12);
      g.add(quai, bord, mat, lampion, halo, panneau);
      g.position.set(X_PORTS[k], 0, Z_PORTS);
      scene.add(g);
      return { g, halo, type };
    });

    const eauTexture=decorPorts(api,eau,ports);
    // ---------- le voilier : coque, mât et grande voile où la phrase est écrite
    const bateau = new THREE.Group();
    const profil = new THREE.Shape([[-0.9, 0.34], [0.9, 0.34], [0.6, 0], [-0.6, 0]].map(([x, y]) => new THREE.Vector2(x, y)));
    const coque = new THREE.Mesh(new THREE.ExtrudeGeometry(profil, { depth: 0.5, bevelEnabled: false }), new THREE.MeshLambertMaterial({ color: CHARTE.rouge }));
    coque.position.z = -0.25;
    coque.castShadow = true;
    const mat = o.cylindre(0.05, 0.05, 2.2, '#8a5a33', 8);
    mat.position.set(0, 1.3, -0.15);
    const voile = o.panneau('', { l: 3.6, h: 1.55, px: 120, fond: CHARTE.creme, bord: '#E2D3B5', rayon: 0.22, marge: 0.12 });
    voile.position.set(0, 1.25, 0.0);
    voile.rotation.x = -0.15;
    bateau.add(coque, mat, voile);
    scene.add(bateau);
    const Z_BATEAU = 2.4;
    bateau.position.set(-6, 0, Z_BATEAU);

    const p = partie(api, { total: 12, seuils: [10, 6] });
    const simples = api.melanger(TYPES.flatMap((t) => api.melanger(SIMPLES.filter((s) => s[1][0] === t)).slice(0, PAR_TYPE[t])));
    const voiliers = [...simples, ...api.melanger(PLUSIEURS)];
    ports.forEach((port, k) => api.touchable(port.g, () => p.choisir(k)));

    hud.consigne('Les trois ports');
    api.apres(0.2, async () => {
      await p.intro(`${IDEE} ${CONSIGNE}`);
      hud.question(null);
      for (const [n, [texte, types, [debut]]] of voiliers.entries()) {
        const { segments, complements } = decouper(texte);
        const ecrire = (actuel) => voile.userData.ecrire(segments.map((s, i) => {
          const c = complements.findIndex((x) => x.seg === i);
          if (c < 0) return s;
          return { t: s.t, fond: c < actuel ? FAIT : c === actuel ? OR : ATTENTE };
        }));
        ports.forEach((port) => { port.halo.visible = false; });
        ecrire(0);
        bateau.visible = true;
        bateau.scale.setScalar(1);
        bateau.rotation.y = 0;
        bateau.position.set(-6, 0, Z_BATEAU);
        await api.tween(bateau.position, { x: 0 }, 0.9, 'sortie');
        const lu = texte.replace(/[[\]]/g, '');
        hud.consigne(`Voilier ${n + 1} / ${voiliers.length} — le complément en or`);
        void p.dire(lu, { afficher: false, attendre: false });
        let erreurs = 0;
        for (const [k, c] of complements.entries()) {
          ecrire(k);
          hud.consigne(`Voilier ${n+1}/${voiliers.length} · complément ${k+1}/${complements.length} en or`);
          hud.question(null);
          const type = types[k];
          window.__portsStudio={complement:c.t,segment:segments[c.seg].t,actuel:k,total:complements.length,type};
          const dernier = k === complements.length - 1;
          erreurs += await p.demander({
            choix: TYPES.map((t) => ({ texte: PORTS[t].bouton, classe: PORTS[t].classe })), bon: TYPES.indexOf(type),
            points: ports.map((port) => o.ecran(port.g.position.clone().setY(2.2))),
            quandBon: async (i) => {
              const port = ports[i];
              port.halo.visible = true;
              api.etinceler(port.g.position.clone().setY(3.4));
              ecrire(k + 1);
              await p.dire(`Oui ! « ${majuscule(c.t)} » répond à la question ${PORTS[type].question} ?`);
              {
                await Promise.all([
                  api.tween(bateau.position, { x: port.g.position.x, z: Z_PORTS + 1.0 }, 1.0, 'entreeSortie'),
                  api.tween(bateau.scale, { x: 0.45, y: 0.45, z: 0.45 }, 1.0, 'entreeSortie'),
                ]);
                if(dernier) bateau.visible = false;
                else await Promise.all([api.tween(bateau.position,{x:0,z:Z_BATEAU},.65,'entreeSortie'),api.tween(bateau.scale,{x:1,y:1,z:1},.65)]);
              }
            },
            quandFaux: async () => {
              await api.tween(bateau.rotation, { y: 0.5 }, 0.3, 'entreeSortie');
              await api.tween(bateau.rotation, { y: 0 }, 0.4, 'rebond');
              await rebondir(api, bateau, 0.15);
              await p.dire(`${debut} ${PORTS[type].question} ? ${majuscule(c.t)} : c'est un complément de ${type} !`);
            },
          });
        }
        hud.question(null);
        p.compter(erreurs);
      }
      p.finir((j) => `${j} voilier${j > 1 ? 's' : ''} sur ${voiliers.length} bien guidé${j > 1 ? 's' : ''} du premier coup. Quand ? c'est le temps, où ? le lieu, pourquoi ? la cause !`);
    });

    // le voilier se balance sur les vagues
    let t = 0;
    return (dt) => {
      t += dt;
      eauTexture.offset.x=(t*.025)%1;
      bateau.rotation.z = Math.sin(t * 1.4) * 0.03;
      ports.forEach((port, k) => { port.halo.scale.setScalar(1 + Math.sin(t * 4 + k) * 0.08); });
    };
  },
};
