// Jeu — Les trois caisses (CE1, ouvert par l'activité 107 « Noms, verbes, adjectifs »).
// Renardeau tient un étal de marché. Une étiquette-mot glisse sur la planche, Renardeau la lit ; l'enfant la range
// dans la caisse des noms (orange, une boîte officielle), des verbes (verte, une flèche dessinée) ou des adjectifs
// (bleue, une étoile officielle). Erreur : l'étiquette revient et Renardeau donne une phrase-test. Pas de chrono.
// Mots tirés des leçons 103 à 108 ; images /images/fr-<nom>.webp montrées seulement avec leur nom.
import { decorMarche } from '../decor-langues-studio.js';
import { CHARTE, outils, partie, rebondir, majuscule } from './francais.js';

const IDEE = 'Les mots se rangent en classes : le nom désigne, le verbe dit souvent une action ou un état, l\'adjectif dit comment c\'est.';
const CONSIGNE = 'Range chaque mot dans sa caisse : les noms, les verbes ou les adjectifs !';
const RAPPEL = 'Dans la caisse des noms : des animaux, des personnes, des objets, des sentiments. Un nom avec une majuscule, comme Marseille, est un nom propre.';

const CLASSES = [
  { nom: 'Nom', titre: 'Noms', un: 'un nom', couleur: CHARTE.orange, classe: '' },
  { nom: 'Verbe', titre: 'Verbes', un: 'un verbe', couleur: CHARTE.vert, classe: 'vert' },
  { nom: 'Adjectif', titre: 'Adjectifs', un: 'un adjectif', couleur: CHARTE.bleu, classe: 'bleu' },
];
// [mot, classe, phrase-test dite après une erreur, image éventuelle]
const MOTS = [
  ['chat', 0, 'Un chat, c\'est un animal : chat est un nom.', 'chat'],
  ['poule', 0, 'Une poule, c\'est un animal : poule est un nom.', 'poule'],
  ['maison', 0, 'On dit « une maison » : maison est un nom.', 'maison'],
  ['trousse', 0, 'Une trousse, c\'est un objet : trousse est un nom.', 'trousse'],
  ['ardoise', 0, 'Une ardoise, c\'est un objet : ardoise est un nom.', 'ardoise'],
  ['peur', 0, 'La peur, c\'est un sentiment : peur est un nom.'],
  ['ami', 0, 'Un ami, c\'est une personne : ami est un nom.'],
  ['lapin', 0, 'Un lapin, c\'est un animal : lapin est un nom.'],
  ['ballon', 0, 'Un ballon, c\'est un objet : ballon est un nom.'],
  ['Marseille', 0, 'Marseille commence par une majuscule : c\'est un nom propre, le nom d\'un lieu précis.'],
  ['Léa', 0, 'Léa commence par une majuscule : c\'est un nom propre, le prénom d\'une personne.'],
  ['chanter', 1, 'Chanter, c\'est une action : je chante. C\'est un verbe !'],
  ['dormir', 1, 'Dormir, c\'est une action : je dors. C\'est un verbe !'],
  ['coller', 1, 'Coller, c\'est une action : je colle. C\'est un verbe !'],
  ['parle', 1, 'Léo parle : parle dit ce que fait Léo. C\'est un verbe !'],
  ['miaule', 1, 'Le chat miaule : miaule dit ce que fait le chat. C\'est un verbe !'],
  ['roule', 1, 'Le ballon roule : roule dit ce que fait le ballon. C\'est un verbe !'],
  ['plier', 1, 'Plier, c\'est une action : je plie. C\'est un verbe !'],
  ['rire', 1, 'Rire, c\'est une action : je ris. C\'est un verbe !'],
  ['petit', 2, 'Petit dit comment est le chat : un petit chat. C\'est un adjectif.'],
  ['grande', 2, 'Grande dit comment est la maison : une grande maison. C\'est un adjectif.'],
  ['rond', 2, 'Rond dit comment est le ballon : un ballon rond. C\'est un adjectif.'],
  ['lourd', 2, 'Lourd dit comment c\'est : c\'est lourd ! C\'est un adjectif.'],
  ['léger', 2, 'Léger dit comment c\'est : c\'est léger ! C\'est un adjectif.'],
  ['rusé', 2, 'Rusé dit comment est le renard : un renard rusé. C\'est un adjectif.'],
  ['sévère', 2, 'Sévère dit comment est l\'ogre : un ogre sévère. C\'est un adjectif.'],
  ['invisible', 2, 'Invisible dit comment c\'est : on ne le voit pas. C\'est un adjectif.'],
];
const CONTEXTES = {chat:'Le chat dort.',poule:'La poule picore.',maison:'La maison est grande.',trousse:'Ma trousse est bleue.',ardoise:'Mon ardoise est propre.',peur:'La peur disparaît.',ami:'Mon ami arrive.',lapin:'Le lapin saute.',ballon:'Le ballon roule.',Marseille:'Nous visitons Marseille.',Léa:'Léa sourit.',chanter:'Elle aime chanter.',dormir:'Il veut dormir.',coller:'Je vais coller le papier.',parle:'Léo parle doucement.',miaule:'Le chat miaule.',roule:'Le ballon roule.',plier:'Il faut plier la feuille.',rire:'Nous allons rire.',petit:'Un petit chat dort.',grande:'Une grande maison.',rond:'Le ballon est rond.',lourd:'Un sac lourd.',léger:'Le sac est léger.',rusé:'Un renard rusé.',sévère:'Une voix sévère.',invisible:'Un objet invisible.'};
const PARTIE = [5, 5, 4]; // 14 mots : 5 noms, 5 verbes, 4 adjectifs

export default {
  id: 'caisses-mots',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    const o = await outils(api);
    scene.fog = null;
    api.cadrer({ debout: [[0, 4.3, 9.3], [0, 2.45, 0]], couche: [[0, 4.2, 12], [0, 2.5, 0]] });

    // ---------- le marché : pavés, étal (planches et toile rayée), Renardeau derrière
    o.sol(60, 60, '#E9D7B4');
    const etal = new THREE.Group();
    const comptoir = o.boite(5.6, 0.14, 1.1, '#A06A38');
    comptoir.position.set(0, 0.8, -0.9);
    const devant = o.boite(5.6, 0.74, 0.08, '#B07A45');
    devant.position.set(0, 0.37, -0.36);
    etal.add(comptoir, devant);
    for (const x of [-2.7, 2.7]) {
      const montant = o.boite(0.14, 3.6, 0.14, '#8a5a33');
      montant.position.set(x, 1.8, -1.3);
      etal.add(montant);
    }
    for (let i = 0; i < 8; i++) {
      const bande = o.boite(0.72, 0.08, 1.4, i % 2 ? '#FFFFFF' : CHARTE.rouge);
      bande.position.set(-2.52 + i * 0.72, 3.62, -0.8);
      bande.rotation.x = 0.28;
      etal.add(bande);
    }
    scene.add(etal);
    decorMarche(api);
    renard.groupe.position.set(-1.85, 0, -1.75);
    renard.groupe.scale.setScalar(1.15);

    // ---------- les trois caisses, devant l'étal
    await api.chargerObjets(['boite-fermee', 'etoile'], 0.55);
    const X = [-1.5, 0, 1.5];
    const caisses = CLASSES.map((c, k) => {
      const g = new THREE.Group();
      const fondC = o.boite(1.36, 0.08, 1.0, c.couleur);
      fondC.position.y = 0.04;
      g.add(fondC);
      for (const [l, p, x, z] of [[1.36, 0.08, 0, 0.46], [1.36, 0.08, 0, -0.46], [0.08, 1.0, 0.64, 0], [0.08, 1.0, -0.64, 0]]) {
        const cote = o.boite(l, 0.8, p, c.couleur);
        cote.position.set(x, 0.4, z);
        g.add(cote);
      }
      const titre = o.panneau(c.titre, { l: 1.26, h: 0.46, px: 110, fond: CHARTE.creme });
      titre.position.set(0, 0.42, 0.51);
      g.add(titre);
      g.userData.titre=titre;g.userData.total=0;
      // le petit signe de la caisse
      let signe;
      if (k === 0) signe = api.copie('boite-fermee');
      else if (k === 2) signe = api.copie('etoile');
      else {
        const forme = new THREE.Shape([[-0.3, 0.08], [0.08, 0.08], [0.08, 0.2], [0.32, 0], [0.08, -0.2], [0.08, -0.08], [-0.3, -0.08]].map(([x, y]) => new THREE.Vector2(x, y)));
        signe = new THREE.Mesh(new THREE.ExtrudeGeometry(forme, { depth: 0.08, bevelEnabled: false }), new THREE.MeshLambertMaterial({ color: CHARTE.creme }));
        signe.position.y = 0.25;
      }
      signe.position.set(0.38, 0.8 + signe.position.y, 0);
      g.add(signe);
      g.position.set(X[k], 0, 1.4);
      scene.add(g);
      return g;
    });

    const X_ETIQ = 0.15, Y_ETIQ = 1.35;
    // ---------- l'étiquette-mot qui glisse sur le comptoir, et le petit panneau de l'image
    const etiquette = o.panneau('', { l: 2.6, h: 0.9, px: 200, fond: '#FFFFFF', bord: CHARTE.encre, rayon: 0.25 });
    etiquette.position.set(0.55, Y_ETIQ, -0.75);
    etiquette.userData.y = Y_ETIQ;
    scene.add(etiquette);
    const imgs = await o.images(MOTS.filter((m) => m[3]).map((m) => m[3]));
    const tableau = new THREE.Group();
    const bordImg = o.boite(2.1, 2.1, 0.08, CHARTE.orange);
    const image = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), imgs.chat);
    image.position.z = 0.05;
    tableau.add(bordImg, image);
    tableau.position.set(0.15, 4.75, -1.2);
    tableau.visible = false;
    scene.add(tableau);

    const p = partie(api, { total: PARTIE.reduce((a, b) => a + b, 0), seuils: [12, 8] });
    let courant = null;
    const ecouter = () => { if (courant) void p.dire(CONTEXTES[courant], { afficher: false, attendre: false }); };
    api.touchable(etiquette, ecouter);
    caisses.forEach((c, k) => api.touchable(c, () => p.choisir(k)));
    const extra = [{ html: '🔊', classe: 'violet', action: ecouter, touche: ' ' }];

    const tirage = api.melanger(CLASSES.flatMap((_, k) => api.melanger(MOTS.filter((m) => m[1] === k)).slice(0, PARTIE[k])));

    hud.consigne('Les trois caisses');
    api.apres(0.2, async () => {
      await p.intro(`${IDEE} ${CONSIGNE}`);
      await p.dire(RAPPEL);
      for (const [n, [mot, k, test, img]] of tirage.entries()) {
        courant = mot;
        etiquette.userData.ecrire(mot);
        etiquette.visible = true;
        etiquette.scale.setScalar(1);
        etiquette.position.set(4.5, Y_ETIQ, -0.75);
        tableau.visible = !!img;
        if (img) image.material = imgs[img];
        await api.tween(etiquette.position, { x: X_ETIQ }, 0.6, 'sortie');
        hud.consigne(`Mot ${n + 1} / ${tirage.length} — dans quelle caisse ?`);
        hud.question(`Dans « ${CONTEXTES[mot]} », classe « ${mot} ».`);
        void p.dire(CONTEXTES[mot], { afficher: false, attendre: false });
        p.compter(await p.demander({
          choix: CLASSES.map((c) => ({ texte: c.nom, classe: c.classe })), bon: k, points: X.map((x) => o.ecran(new THREE.Vector3(x, 0.5, 1.4))), extra,
          quandBon: async (i) => {
            const cible = caisses[i].position;
            const d=caisses[i].userData;d.titre.userData.ecrire(`${CLASSES[i].titre} · ${++d.total}`);
            await api.tween(etiquette.position, { x: cible.x, y: 2.4, z: 0.6 }, 0.35, 'sortie');
            await Promise.all([
              api.tween(etiquette.position, { y: 0.5, z: cible.z }, 0.3, 'entreeSortie'),
              api.tween(etiquette.scale, { x: 0.3, y: 0.3, z: 0.3 }, 0.3),
            ]);
            etiquette.visible = false;
            api.etinceler(new THREE.Vector3(cible.x, 0.9, cible.z));
            await rebondir(api, caisses[i], 0.18);
            await p.dire(`Oui ! ${majuscule(mot)}, c'est ${CLASSES[k].un}.`);
          },
          quandFaux: async (i) => {
            await api.tween(etiquette.position, { x: X[i] * 0.6, y: 1.1 }, 0.25, 'sortie');
            await api.tween(etiquette.position, { x: X_ETIQ, y: Y_ETIQ }, 0.35, 'rebond');
            await p.dire(test);
            hud.question(`Dans « ${CONTEXTES[mot]} », classe « ${mot} ».`);
          },
        }));
        tableau.visible = false;
      }
      p.finir((j) => `${j} mot${j > 1 ? 's' : ''} sur ${tirage.length} bien rangé${j > 1 ? 's' : ''} du premier coup. Le nom désigne, le verbe indique une action ou un état, l'adjectif dit comment c'est !`);
    });

    let t = 0;
    return (dt) => {
      t += dt;
      etiquette.rotation.z = Math.sin(t * 1.6) * 0.02;
    };
  },
};
