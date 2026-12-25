// Jeu — Le calendrier des fêtes (« Les fêtes », leçon 719, CE2).
// Onze fêtes de l'année arrivent une par une : l'enfant touche le bon mois ou la bonne saison, la roue des douze mois tourne
// et l'image s'y pose. Puis quatre questions : date fixe ou date qui change ? Ni chrono, ni vies. La roue est dessinée en code.
import { creerPanneau, boutons } from '../panneau.js';
import { avecVoix } from '../voix-jeu.js';
import { chargerJetons, cadrerScene } from '../jetons.js';

const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const SAISONS = { hiver: ['Hiver', '#2864B7', 'en hiver'], printemps: ['Printemps', '#2E8B57', 'au printemps'], ete: ['Été', '#A97400', 'en été'], automne: ['Automne', '#C2560C', 'en automne'] };
// une saison change vers le 21 du mois : la couleur aussi, aux deux tiers de mars, juin, septembre et décembre
const ARCS = [['hiver', 11.67, 14.67], ['printemps', 2.67, 5.67], ['ete', 5.67, 8.67], ['automne', 8.67, 11.67]];

// jeton : le nom court ; place : où l'image se pose sur la roue (0 = 1er janvier, 12 = 31 décembre) ; bon : un mois (numéro) ou
// une saison, quand la date peut tomber dans deux mois ; fixe / change : pour les questions de la fin
const FETES = {
  galette: { jeton: 'Galette', nom: 'La galette des Rois', place: 0.35, bon: 0, question: 'En quel mois mange-t-on la galette des Rois ?', indice: 'C’est juste après le jour de l’An, au tout premier mois.', dit: 'L’Épiphanie, c’est le 6 janvier, ou le premier dimanche de janvier selon les familles.' },
  crepes: { jeton: 'Crêpes', nom: 'Les crêpes de la Chandeleur', place: 1.62, bon: 1, question: 'En quel mois fait-on sauter les crêpes de la Chandeleur ?', indice: 'C’est le mois le plus court de l’année.', dit: 'La Chandeleur, c’est le 2 février. On fait sauter les crêpes !', fixe: 'La Chandeleur est toujours le 2 février : sa date est fixe.' },
  lanterne: { jeton: 'Lanterne', nom: 'Le Nouvel An lunaire', place: 1, bon: 'hiver', question: 'En quelle saison, en France, fête-t-on le Nouvel An lunaire ?', indice: 'C’est quelques semaines après Noël, quand il fait froid.', dit: 'Le Nouvel An lunaire tombe fin janvier ou en février. La Lune décide du jour !', change: 'Le Nouvel An lunaire suit la Lune : sa date change chaque année.' },
  oeufs: { jeton: 'Œufs', nom: 'Les œufs de Pâques', place: 3, bon: 'printemps', question: 'En quelle saison cherche-t-on les œufs de Pâques ?', indice: 'C’est la saison où les fleurs reviennent.', dit: 'Pâques est toujours un dimanche, entre le 22 mars et le 25 avril.', change: 'Pâques est toujours un dimanche, mais la date change chaque année.' },
  muguet: { jeton: 'Muguet', nom: 'Le brin de muguet', place: 4.25, bon: 4, question: 'En quel mois offre-t-on du muguet ?', indice: 'C’est le mois juste après avril.', dit: 'On offre du muguet le 1er mai, pour porter bonheur.', fixe: 'Le jour du muguet est toujours le 1er mai : sa date est fixe.' },
  bouquet: { jeton: 'Bouquet', nom: 'La fête des Mères', place: 5, bon: 'printemps', question: 'En quelle saison est la fête des Mères ?', indice: 'C’est la saison juste avant l’été.', dit: 'En France, la fête des Mères est un dimanche, fin mai ou début juin.', change: 'La fête des Mères est toujours un dimanche, mais la date change chaque année.' },
  musique: { jeton: 'Musique', nom: 'La fête de la Musique', place: 5.68, bon: 5, question: 'En quel mois est la fête de la Musique ?', indice: 'C’est le mois où l’été commence.', dit: 'La fête de la Musique, c’est le 21 juin, quand l’été commence.', fixe: 'La fête de la Musique est toujours le 21 juin : sa date est fixe.' },
  artifice: { jeton: 'Artifice', nom: 'La fête nationale', place: 6.5, bon: 6, question: 'En quel mois est la fête nationale, en France ?', indice: 'C’est le mois juste après juin.', dit: 'La fête nationale, c’est le 14 juillet. Le soir, on regarde le feu d’artifice.', fixe: 'La fête nationale est toujours le 14 juillet : sa date est fixe.' },
  diya: { jeton: 'Lampe', nom: 'Les lampes de Divali', place: 10.2, bon: 'automne', question: 'En quelle saison, en France, allume-t-on les lampes de Divali ?', indice: 'C’est la saison où les feuilles tombent.', dit: 'Divali, la fête des lumières, tombe en octobre ou en novembre.', change: 'Divali suit la Lune : sa date change chaque année.' },
  citrouille: { jeton: 'Citrouille', nom: 'La citrouille d’Halloween', place: 9.5, bon: 9, question: 'En quel mois est Halloween ?', indice: 'C’est le mois juste avant novembre.', dit: 'Halloween, c’est le 31 octobre, le dernier jour du mois.', fixe: 'Halloween est toujours le 31 octobre : sa date est fixe.' },
  sapin: { jeton: 'Sapin', nom: 'Le sapin de Noël', place: 11.6, bon: 11, question: 'En quel mois fête-t-on Noël ?', indice: 'C’est le dernier mois de l’année.', dit: 'Noël, c’est le 25 décembre, au début de l’hiver.', fixe: 'Noël est toujours le 25 décembre : sa date est fixe.' },
};
const TEINTES_JETON = ['#C2560C', '#7754BC', '#C0392B', '#2E8B57', '#0E7490', '#2864B7'];
const RAMADAN = { nom: 'Le Ramadan', change: 'Le Ramadan suit la Lune : chaque année, il commence environ onze jours plus tôt.' };
const ACCUEIL = 'Une année, c’est une grande ronde de fêtes. Fais tourner la roue pour poser chaque fête à sa place !';
const SUITE = 'Certaines fêtes ont une date fixe. D’autres changent de date chaque année. À toi de trouver !';
const QUESTION_DATE = 'Date fixe, ou date qui change ?';
const QUESTION_RAMADAN = 'Le Ramadan est un mois de jeûne pour des musulmans. Date fixe, ou date qui change ?';
const IDEE = 'Fixes ou pas, les fêtes reviennent chaque année, et on se retrouve.';
/** Tout ce que dit le jeu, pour l'enregistrement (tool/voix/a_enregistrer.py). */
export const PHRASES = [ACCUEIL, ...Object.values(FETES).flatMap((f) => [f.question, f.indice, f.dit, f.fixe || f.change]).filter(Boolean), SUITE, QUESTION_DATE, QUESTION_RAMADAN, RAMADAN.change];
const TOTAL = Object.keys(FETES).length + 4;
const Cap = (s) => s[0].toUpperCase() + s.slice(1);

const STYLE = `
@media (max-width: 599px), (max-height: 599px) { #question { font-size: 19px; padding: 9px 12px; } }
#mus .nom { flex: none; font-size: 23px; padding: 10px 12px; color: #7754BC; margin-top: auto; }
@media (orientation: landscape) and (max-height: 599px) {
  #bandeau { left: 23%; top: 34%; }
  #consigne { left: 46%; top: 52px; font-size: 16px; }
  #question { left: 46%; top: 76px; font-size: 17px; line-height: 1.15; padding: 6px 10px; border-width: 3px; }
  #mus { height: auto; top: 158px; bottom: 14px; gap: 8px; }
  #mus .nom { font-size: 19px; padding: 5px 10px; }
}`;

export default {
  id: 'calendrier-des-fetes',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    const avant = new Set(scene.children);
    const m = await creerPanneau(api, { sol: '#7754BC', haut: 40 });
    cadrerScene(api, { debout: [[0, -0.32, 0.12], [0, 5.27, 4.73], 3.75], couche: [[0, 0.3, 0.05], [0, 3.6, 4], 3.95] });
    const { question } = avecVoix(api, m);
    document.head.append(Object.assign(document.createElement('style'), { textContent: STYLE }));
    const jetons = await chargerJetons(api, Object.entries(FETES).map(([id, f], i) => [`fete-${id}`, f.jeton, TEINTES_JETON[i % TEINTES_JETON.length]]));
    // l'estrade devient le socle de la roue
    const R = 1.8;
    for (const o of scene.children) if (!avant.has(o) && o.geometry?.parameters?.radiusTop > 2) o.scale.set(0.78, 1, 0.78);

    // la roue : un disque peint une seule fois ; janvier devant l'enfant quand elle est au repos
    const t = document.createElement('canvas'); t.width = t.height = 1024;
    const x = t.getContext('2d'), angle = (p) => Math.PI / 2 + (p * Math.PI) / 6;
    await document.fonts?.load('800 40px Baloo2').catch(() => {});
    x.translate(512, 512);
    const secteur = (de, a, r, couleur) => { x.fillStyle = couleur; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, r, angle(de), angle(a)); x.fill(); };
    for (const [s, de, a] of ARCS) secteur(de, a, 512, SAISONS[s][1]);
    x.strokeStyle = '#FFF8EC'; x.lineWidth = 6;
    for (let k = 0; k < 12; k++) { x.beginPath(); x.moveTo(0, 0); x.lineTo(512 * Math.cos(angle(k)), 512 * Math.sin(angle(k))); x.stroke(); }
    // Fine graduation claire pour séparer les mois et repérer le défilement.
    x.strokeStyle='#EBD6A3';x.lineWidth=3;
    for(let k=0;k<48;k++){const a=angle(k/4);x.beginPath();x.moveTo(500*Math.cos(a),500*Math.sin(a));x.lineTo((k%4?489:477)*Math.cos(a),(k%4?489:477)*Math.sin(a));x.stroke();}
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
    const courbe = (texte, p, r, taille) => { // lettre par lettre, le long du bord
      x.font = `800 ${taille}px Baloo2, system-ui, sans-serif`;
      let a = angle(p) + x.measureText(texte).width / 2 / r;
      for (const c of texte) { const l = x.measureText(c).width / r; a -= l / 2; x.save(); x.rotate(a - Math.PI / 2); x.fillText(c, 0, r); x.restore(); a -= l / 2; }
    };
    MOIS.forEach((mois, k) => courbe(Cap(mois), k + 0.5, 462, 46));
    const dessus = new THREE.CanvasTexture(t);
    dessus.colorSpace = THREE.SRGBColorSpace; dessus.anisotropy = 8;
    const roue = new THREE.Group();
    roue.position.y = 0.05;
    const lambert = (color) => new THREE.MeshLambertMaterial({ color });
    const bord = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.05, R + 0.05, 0.16, 48), lambert('#F2B33D'));
    bord.position.y = 0.08;
    const disque = new THREE.Mesh(new THREE.CircleGeometry(R, 64).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: dessus }));
    disque.position.y = 0.165;
    bord.castShadow = disque.receiveShadow = true;
    roue.add(bord, disque);
    const moyeu = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.14, 32), lambert('#FFF8EC'));
    moyeu.position.y = 0.28;
    moyeu.receiveShadow = true;
    // la flèche montre le mois qui est devant
    const fleche = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.26, 4).rotateX(-Math.PI / 2), lambert('#C0392B'));
    fleche.position.set(0, 0.16, R + 0.24);
    scene.add(roue, moyeu, fleche);
    renard.groupe.position.set(0, 0.35, 0);
    renard.groupe.rotation.y = 0;
    renard.groupe.scale.setScalar(0.74);

    /** Tourne au plus court, jusqu'à mettre cette place devant l'enfant (`tours` en plus pour le plaisir). */
    const tourner = (place, duree = 1.4, tours = 0) => {
      const T = Math.PI * 2, vers = (place * Math.PI) / 6, de = roue.rotation.y;
      let d = (vers - de) % T;
      if (d > Math.PI) d -= T;
      if (d < -Math.PI) d += T;
      return api.tween(roue.rotation, { y: de + d + tours * T }, duree, 'entreeSortie');
    };
    const couche = innerWidth > innerHeight, attente = new THREE.Vector3(1.02, 1.05, 0.35);
    let flotte = null, temps = 0;
    const poses = {};
    const arriver = (id) => {
      const s = jetons.poser(`fete-${id}`, 0.01);
      s.position.copy(attente);
      scene.add(s);
      flotte = s;
      api.tween(s.scale, { x: 0.95, y: 0.95 }, 0.6, 'rebond');
    };
    const poser = async (id) => {
      const s = flotte, { place } = FETES[id];
      await tourner(place);
      flotte = null;
      roue.attach(s);
      s.rotation.set(0, 0, 0);
      const r = 1.19, a = angle(place), haut = s.position.y + 0.35;
      api.tween(s.scale, { x: 0.52, y: 0.52 }, 0.7, 'sortie');
      api.tween(s.position, { x: r * Math.cos(a), z: r * Math.sin(a) }, 0.7, 'lineaire');
      await api.tween(s.position, { y: haut }, 0.25, 'sortie');
      await api.tween(s.position, { y: 0.17 }, 0.45, 'entreeSortie');
      poses[id] = s;
      api.etinceler(new THREE.Vector3(0, 0.6, r + 0.2));
    };
    const hauteur = (h) => (couche ? Math.min(h, innerHeight * 0.2) : Math.min(h, innerHeight * 0.12));

    return m.lancer(async () => {
      hud.consigne('Le calendrier des fêtes');
      question(ACCUEIL);
      await m.bouton1('Je fais tourner la roue');
      const ordre = api.melanger(Object.keys(FETES));
      for (const [i, id] of ordre.entries()) {
        const f = FETES[id], saison = typeof f.bon === 'string';
        hud.consigne(`Fête ${i + 1} / ${ordre.length}`);
        question(f.question);
        arriver(id);
        // deux autres choix bien éloignés : aucun ne peut être vrai
        const autres = api.melanger(saison ? Object.keys(SAISONS).filter((s) => s !== f.bon) : MOIS.map((_, k) => k).filter((k) => Math.min((k - f.bon + 12) % 12, (f.bon - k + 12) % 12) > 1)).slice(0, 2);
        const choix = saison ? Object.keys(SAISONS).filter((s) => s === f.bon || autres.includes(s)) : [f.bon, ...autres].sort((a, b) => a - b);
        const taille = innerWidth < 380 || (couche && innerWidth < 800) ? 16 : 20;
        m.panneau(`<div class="carte nom">${f.nom}</div>${boutons(choix.map((k) => (saison ? [k, SAISONS[k][0], SAISONS[k][1]] : [k, Cap(MOIS[k])])), { hauteur: hauteur(82), taille })}${boutons([['indice','Indice du calendrier','#7754BC']],{hauteur:36,taille:15})}`);
        let bien=true;for(;;){const k=await m.clic(null,String(f.bon));if(k===String(f.bon))break;
          if(k==='indice'){hud.question(f.indice);m.bouton(k).disabled=true;continue;}
          bien=false;m.bouton(k).disabled=true;m.verdict(false,f.indice);
        }
        m.manche(bien, TOTAL);
        m.verdict(true, f.dit);
        await poser(id);
        await m.bouton1(i + 1 < ordre.length ? 'Fête suivante' : 'La roue est pleine !');
      }

      // date fixe ou date qui change ? Le Ramadan est toujours là, avec une autre fête mobile et deux fêtes fixes
      hud.consigne('Date fixe ou date qui change ?');
      question(SUITE);
      void tourner(0, 3, 1);
      await m.bouton1('Je suis prêt');
      const au = (c, n) => api.melanger(Object.keys(FETES).filter((k) => FETES[k][c])).slice(0, n);
      const dates = api.melanger([...au('fixe', 2), ...au('change', 1), 'ramadan']);
      for (const [i, id] of dates.entries()) {
        const f = FETES[id] || RAMADAN, bon = f.fixe ? 'fixe' : 'change';
        hud.consigne(`Question ${i + 1} / ${dates.length}`);
        question(id === 'ramadan' ? QUESTION_RAMADAN : QUESTION_DATE);
        if (poses[id]) { void tourner(f.place); void api.tween(poses[id].scale, { x: 0.8, y: 0.8 }, 0.4, 'rebond'); }
        m.panneau(`<div class="carte nom">${f.nom}</div>${boutons([['fixe', 'Date fixe', '#2864B7'], ['change', 'Date qui change', '#7754BC']], { hauteur: hauteur(100), taille: 22 })}`);
        m.manche(await m.reponse(bon, () => f[bon]), TOTAL);
        m.verdict(true, f[bon]);
        // il change de saison au fil des années : la roue fait un tour entier
        if (id === 'ramadan') void tourner((roue.rotation.y * 6) / Math.PI, 3, -1);
        await m.bouton1(i + 1 < dates.length ? 'Continuer' : 'J’ai fini');
        if (poses[id]) void api.tween(poses[id].scale, { x: 0.52, y: 0.52 }, 0.3, 'sortie');
      }
      hud.consigne('');
      void tourner(0, 5, 1);
      m.finir(m.etoiles(TOTAL), `${m.points()} bonnes réponses sur ${TOTAL} du premier coup.`, IDEE);
    }, (dt) => {
      temps += dt;
      if (flotte) flotte.position.y = attente.y + 0.05 * Math.sin(temps * 2.2);
    });
  },
};
