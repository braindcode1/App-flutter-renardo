// Jeu — La grue des phrases (CM1, ouvert par l'activité 118 « Le complément qu'on peut déplacer »).
// Une phrase est posée sur le quai en gros blocs (un bloc = un bouton). L'enfant choisit le morceau qu'on peut
// déplacer (phrases 1 à 4) ou enlever (phrases 5 à 8) sans abîmer la phrase : la grue de Renardeau le soulève et le
// pose à l'autre bout, ou le jette dans la benne, et la phrase transformée est relue. Autre bloc : la grue le soulève à
// peine, la phrase « boite », la voix lit la phrase abîmée et Renardeau explique. Phrases écrites pour le jeu, sur le
// modèle de la leçon 118. La grue, le quai, la benne et les blocs sont dessinés en code ; les mots aussi.
import { decorGrue } from '../decor-langues-studio.js';
import { CHARTE, outils, partie, trembler, majuscule } from './francais.js';

const IDEE = 'Un complément circonstanciel indique souvent quand, où ou pourquoi ; on peut souvent le déplacer ou le supprimer.';
const CONSIGNE = 'Avec la grue, attrape le morceau de phrase qu\'on peut déplacer ou enlever sans abîmer la phrase !';

// blocs, rôle de chaque bloc (cc = complément circonstanciel), phrase après déplacement (phrases 1 à 4) ou après
// suppression (phrases 5 à 8) : un tableau de blocs par complément circonstanciel, rangé par indice de bloc
const PHRASES = [
  [['Chaque matin,', 'le boulanger', 'prépare', 'le pain.'], ['cc', 'sujet', 'verbe', 'cod'], { 0: ['Le boulanger', 'prépare', 'le pain', 'chaque matin.'] }],
  [['Les enfants', 'déposent', 'le ballon', 'dans la cour.'], ['sujet', 'verbe', 'cod', 'cc'], { 3: ['Dans la cour,', 'les enfants', 'déposent', 'le ballon.'] }],
  [['En hiver,', 'les oiseaux', 'cherchent', 'des graines.'], ['cc', 'sujet', 'verbe', 'cod'], { 0: ['Les oiseaux', 'cherchent', 'des graines', 'en hiver.'] }],
  [['Léa', 'lit', 'une fable', 'avant de dormir.'], ['sujet', 'verbe', 'cod', 'cc'], { 3: ['Avant de dormir,', 'Léa', 'lit', 'une fable.'] }],
  [['Sous la table,', 'le chat', 'dort.'], ['cc', 'sujet', 'verbe'], { 0: ['Le chat', 'dort.'] }],
  [['Le facteur', 'apporte', 'une lettre', 'tous les jours.'], ['sujet', 'verbe', 'cod', 'cc'], { 3: ['Le facteur', 'apporte', 'une lettre.'] }],
  [['Au printemps,', 'les poules', 'picorent', 'dans la ferme.'], ['cc', 'sujet', 'verbe', 'cc'], { 0: ['Les poules', 'picorent', 'dans la ferme.'], 3: ['Au printemps,', 'les poules', 'picorent.'] }],
  [['Nous', 'chanterons', 'demain.'], ['sujet', 'verbe', 'cc'], { 2: ['Nous', 'chanterons.'] }],
];
const DEPLACER = 4;
const COULEURS = [CHARTE.orange, CHARTE.bleu, CHARTE.violet, CHARTE.sapin];
const BOUTONS = ['', 'bleu', 'violet', 'encre'];
const LARGE = 4.5, ECART = 0.1, H_BLOC = 0.82, Y_QUAI = 0.6, Z_BLOCS = 0.7;

const sansPoint = (t) => t.replace(/[.,]$/, '');
const phrase = (blocs) => majuscule(blocs.join(' '));
/** La phrase privée d'un bloc (elle est abîmée : on la lit telle quelle, avec un point final). */
const abimee = (blocs, i) => `${sansPoint(phrase(blocs.filter((_, k) => k !== i)))}.`;
const pourquoi = (role, t) => ({
  sujet: `Sans « ${sansPoint(t)} », on ne sait plus qui fait l'action !`,
  verbe: 'Sans le verbe, la phrase ne veut plus rien dire !',
  cod: `« ${sansPoint(t)} » complète le verbe : l’enlever ferait perdre une information essentielle.`,
}[role]);

export default {
  id: 'grue-phrases',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    const o = await outils(api);
    scene.fog = null;
    api.cadrer({ debout: [[0, 4.9, 8.9], [0, 2.75, 0]], couche: [[0, 4.6, 11], [0, 2.9, 0]] });

    // ---------- la mer, le quai, la benne
    o.sol(80, 80, '#3FA7D6', -0.2);
    const quai = o.boite(14, Y_QUAI + 0.2, 4.2, '#B9BEC6');
    quai.position.set(0, (Y_QUAI - 0.2) / 2, -0.3);
    scene.add(quai);
    decorGrue(api,quai);
    const mission=o.panneau('← DÉPLACER →',{l:2.1,h:.42,px:110,fond:'#FFF1D1'});mission.position.set(1.3,4.2,-1.3);scene.add(mission);
    const benne = new THREE.Group();
    const fondB = o.boite(1.3, 0.08, 0.8, CHARTE.or);
    fondB.position.y = 0.04;
    benne.add(fondB);
    for (const [l, p, x, z] of [[1.3, 0.08, 0, 0.36], [1.3, 0.08, 0, -0.36], [0.08, 0.8, 0.61, 0], [0.08, 0.8, -0.61, 0]]) {
      const cote = o.boite(l, 0.6, p, CHARTE.or);
      cote.position.set(x, 0.3, z);
      benne.add(cote);
    }
    benne.position.set(1.65, Y_QUAI, -1.5);
    benne.visible = false;
    scene.add(benne);

    // ---------- la grue : tour, cabine (Renardeau la conduit), flèche, chariot, câble et crochet
    const X_TOUR = -2.05, X_REPOS = 1.2;
    const tour = o.boite(0.32, 4.6, 0.32, CHARTE.or);
    tour.position.set(X_TOUR, Y_QUAI + 2.3, -1.4);
    scene.add(tour);
    const plancher = o.boite(1.2, 0.1, 1.0, CHARTE.encre);
    plancher.position.set(X_TOUR + 0.2, 3.45, -1.0);
    const toit = o.boite(1.3, 0.1, 1.1, CHARTE.or);
    toit.position.set(X_TOUR + 0.2, 4.75, -1.0);
    const dos = o.boite(1.2, 1.3, 0.08, '#FFE7B0');
    dos.position.set(X_TOUR + 0.2, 4.1, -1.48);
    scene.add(plancher, toit, dos);
    for (const x of [-0.38, 0.78]) {
      const montant = o.boite(0.08, 1.3, 0.08, CHARTE.or);
      montant.position.set(X_TOUR + x, 4.1, -0.52);
      scene.add(montant);
    }
    renard.groupe.position.set(X_TOUR + 0.2, 3.5, -1.0);
    renard.groupe.scale.setScalar(0.68);
    const Y_FLECHE = 5.25;
    const fleche = o.boite(5.4, 0.22, 0.26, CHARTE.or);
    fleche.position.set(0.35, Y_FLECHE, -1.4);
    scene.add(fleche);
    const chariot = new THREE.Group();
    const roues = o.boite(0.4, 0.18, 0.42, CHARTE.encre);
    chariot.add(roues);
    const cable = o.cylindre(0.02, 0.02, 1, CHARTE.encre, 6);
    cable.position.y = -0.5;
    chariot.add(cable);
    const crochet = o.boite(0.3, 0.12, 0.12, CHARTE.rouge);
    chariot.add(crochet);
    chariot.position.set(X_REPOS, Y_FLECHE - 0.18, Z_BLOCS);
    scene.add(chariot);
    // le câble descend jusqu'à la hauteur y (dans la scène)
    const longueur = { l: 1 };
    const majCable = () => {
      cable.scale.y = longueur.l;
      cable.position.y = -longueur.l / 2;
      crochet.position.y = -longueur.l;
    };
    majCable();
    const descendreA = (y, d = 0.35) => api.tween(longueur, { l: chariot.position.y - y }, d, 'entreeSortie');

    // ---------- les blocs de la phrase
    let blocs = [];
    const disposer = (textes) => {
      const brut = textes.map((t) => Math.min(1.7, Math.max(0.85, 0.4 + 0.12 * Math.max(t.length / 2, ...t.split(' ').map((m) => m.length)))));
      const total = brut.reduce((a, b) => a + b, 0) + ECART * (textes.length - 1);
      const k = Math.min(1, LARGE / total);
      let x = -(total * k) / 2;
      return brut.map((w) => { const l = w * k; const c = x + l / 2; x += l + ECART * k; return { l, x: c }; });
    };
    const poser = (textes, vert = false, accent = -1) => {
      for (const b of blocs) { scene.remove(b.g); api.intouchable(b.g); }
      const places = disposer(textes);
      blocs = textes.map((t, i) => {
        const { l, x } = places[i];
        const g = new THREE.Group();
        const corps = o.boite(l, H_BLOC, 0.5, (vert && (accent===-1||accent===i)) ? CHARTE.vert : COULEURS[i]);
        corps.position.y = H_BLOC / 2;
        const face = o.panneau(t, { l: l - 0.1, h: H_BLOC - 0.1, px: 120, fond: CHARTE.creme, rayon: 0.1, marge: 0.05 });
        face.position.set(0, H_BLOC / 2, 0.26);
        const numero=o.panneau(String(i+1),{l:.38,h:.28,px:55,marge:.02,fond:'#FFF4D8',bord:'#795D31',rayon:.07});
        numero.position.set(0,H_BLOC+.13,.26);g.add(corps, face,numero);
        g.position.set(x, Y_QUAI, Z_BLOCS);
        scene.add(g);
        api.touchable(g, () => p.choisir(i));
        return { g, x, t };
      });
    };
    const soulever = async (b, haut) => {
      await api.tween(chariot.position, { x: b.x }, 0.4, 'entreeSortie');
      await descendreA(Y_QUAI + H_BLOC);
      await Promise.all([api.tween(b.g.position, { y: Y_QUAI + haut }, 0.4, 'sortie'), descendreA(Y_QUAI + H_BLOC + haut, 0.4)]);
    };
    const porter = async (b, x, y, z = Z_BLOCS) => {
      await Promise.all([api.tween(chariot.position, { x, z }, 0.5, 'entreeSortie'), api.tween(b.g.position, { x, z }, 0.5, 'entreeSortie')]);
      await Promise.all([api.tween(b.g.position, { y }, 0.35, 'entreeSortie'), descendreA(y + H_BLOC, 0.35)]);
    };
    const remonter = async () => {
      await descendreA(Y_FLECHE - 1.2, 0.3);
      await api.tween(chariot.position, { x: X_REPOS, z: Z_BLOCS }, 0.4, 'entreeSortie');
    };

    const p = partie(api, { total: PHRASES.length, seuils: [7, 4] });

    hud.consigne('La grue des phrases');
    api.apres(0.2, async () => {
      await p.intro(`${IDEE} ${CONSIGNE}`);
      for (const [n, [textes, roles, apres]] of PHRASES.entries()) {
        const deplacer = n < DEPLACER;
        if (n === DEPLACER) {
          benne.visible = true;mission.userData.ecrire('ENLEVER');
          await p.dire('Maintenant, la grue enlève le morceau : il part dans la benne !');
        }
        poser(textes);
        hud.consigne(`Phrase ${n + 1} / ${PHRASES.length} — ${deplacer ? 'quel numéro peut bouger ?' : 'quel numéro peut partir ?'}`);
        await p.dire(phrase(textes));
        const reponse=p.demander({
          choix: textes.map((t, i) => ({ texte: String(i+1), classe: BOUTONS[i] })), bon: (i) => roles[i] === 'cc',
          points: blocs.map((b) => o.ecran(new THREE.Vector3(b.x, Y_QUAI + H_BLOC / 2, Z_BLOCS))),
          quandBon: async (i) => {
            const b = blocs[i];
            const nouveaux = apres[i];
            await soulever(b, 1.5);
            if (deplacer) {
              // les autres blocs glissent à leur nouvelle place ; le complément est posé à l'autre bout
              const places = disposer(nouveaux);
              const bout = i === 0 ? places.length - 1 : 0;
              const autres = blocs.filter((_, k) => k !== i);
              const cibles = places.filter((_, k) => k !== bout);
              await Promise.all(autres.map((a, k) => api.tween(a.g.position, { x: cibles[k].x }, 0.5, 'entreeSortie')));
              await porter(b, places[bout].x, Y_QUAI);
            } else {
              await porter(b, benne.position.x, Y_QUAI + 0.15, benne.position.z);
              b.g.visible = false;
              api.etinceler(benne.position.clone().setY(Y_QUAI + 0.8));
              const places = disposer(nouveaux);
              await Promise.all(blocs.filter((_, k) => k !== i).map((a, k) => api.tween(a.g.position, { x: places[k].x }, 0.4, 'entreeSortie')));
            }
            await remonter();
            poser(nouveaux, true, deplacer?(i===0?nouveaux.length-1:0):-1);
            api.etinceler(new THREE.Vector3(0, Y_QUAI + 1.2, Z_BLOCS));
            await p.dire(`${phrase(nouveaux)} La phrase garde son action principale !`);
          },
          quandFaux: async (i) => {
            const b = blocs[i];
            await soulever(b, 0.35);
            await trembler(api, blocs.filter((_, k) => k !== i).map((a) => a.g));
            await p.dire(`${abimee(textes, i)} Il manque une information de la phrase !`);
            await p.dire(pourquoi(roles[i], textes[i]));
            await Promise.all([api.tween(b.g.position, { y: Y_QUAI }, 0.3, 'rebond'), descendreA(Y_QUAI + H_BLOC, 0.3)]);
            await remonter();
          },
        });
        document.querySelectorAll('#bas button').forEach((btn,i)=>btn.setAttribute('aria-label',textes[i]));
        p.compter(await reponse);
      }
      p.finir((j) => `${j} phrase${j > 1 ? 's' : ''} sur ${PHRASES.length} réussie${j > 1 ? 's' : ''} du premier coup. Le complément circonstanciel peut souvent être déplacé ou supprimé !`);
    });

    return () => majCable();
  },
};
