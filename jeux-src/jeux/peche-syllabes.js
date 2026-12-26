// Jeu — La pêche aux syllabes (CP, ouvert par l'activité 100 « Les sons et les lettres »).
// Renardeau pêche au bout d'un ponton. Une image montre un mot, Renardeau le dit ; des poissons (objet officiel)
// portent des syllabes écrites en code. Manches 1 à 6 : pêcher la première syllabe du mot. Manches 7 à 10
// (« J'assemble ») : toucher les deux syllabes du mot dans l'ordre. Découpages de l'oral, comme dans la leçon.
// Images : /images/fr-<mot>.webp ; l'étang, le ponton et le seau sont dessinés en code.
import { decorEtang } from '../decor-langues-studio.js';
import { CHARTE, outils, partie, rebondir, majuscule } from './francais.js';

const IDEE = 'Un mot se découpe en syllabes : mo-to, la-pin. Pour lire, on assemble les syllabes.';
const CONSIGNE = 'Regarde l\'image et écoute le mot. Pêche le poisson qui porte sa première syllabe !';

// mot → image et syllabes (découpage de l'oral)
const MOTS = {
  moto: ['moto', 'mo', 'to'], lapin: ['lapin', 'la', 'pin'],
  robot: ['robot', 'ro', 'bot'], vélo: ['velo', 'vé', 'lo'], tomate: ['tomate', 'to', 'mate'],
  bateau: ['bateau', 'ba', 'teau'], cadeau: ['cadeau', 'ca', 'deau'], soleil: ['soleil', 'so', 'leil'],
  domino: ['domino', 'do', 'mi', 'no'], canard: ['canard', 'ca', 'nard'], chameau: ['chameau', 'cha', 'meau'],
  chocolat: ['chocolat', 'cho', 'co', 'lat'], radis: ['radis', 'ra', 'dis'], sapin: ['sapin', 'sa', 'pin'],
  banane: ['banane', 'ba', 'nane'], melon: ['melon', 'me', 'lon'], lavabo: ['lavabo', 'la', 'va', 'bo'],
};
const DEUX = ['moto', 'lapin', 'robot', 'vélo', 'bateau', 'cadeau', 'soleil', 'canard', 'chameau', 'radis', 'sapin', 'melon'];
const LEURRES = ['lu', 'li', 'mu'];
const PREMIERES = 6, MANCHES = 10;
const VOYELLE = (s) => (s.match(/[aeiouyéè]/) || [''])[0];
// deux syllabes qui se ressemblent trop au début (« ca » et « cha », « pi » et « pin ») ne sont jamais proposées ensemble
const proches = (a, b) => a === b || (a[0] === b[0] && (a[1] === 'h' || b[1] === 'h' || VOYELLE(a) === VOYELLE(b)));

export default {
  id: 'peche-syllabes',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    const o = await outils(api);
    scene.fog = null;
    api.cadrer({ debout: [[0, 5.2, 11.2], [0, 2.9, 0]], couche: [[0, 4.6, 12.5], [0, 3.0, 0]] });

    // ---------- l'étang, la berge, le ponton, le seau
    o.sol(60, 60, '#8fd16a');
    const eau = new THREE.Mesh(new THREE.CircleGeometry(5.2, 48), new THREE.MeshLambertMaterial({ color: '#3FA7D6' }));
    eau.rotation.x = -Math.PI / 2;
    eau.position.set(0.4, 0.03, 2.4);
    eau.scale.set(1, 0.62, 1);
    scene.add(eau);
    for (let i = 0; i < 6; i++) {
      const planche = o.boite(0.34, 0.08, 1.7, i % 2 ? '#B07A45' : '#A06A38');
      planche.position.set(-3.0 + i * 0.36, 0.32, 1.2);
      scene.add(planche);
    }
    for (const [x, z] of [[-3.0, 0.5], [-1.3, 0.5], [-3.0, 1.9], [-1.3, 1.9]]) {
      const pieu = o.cylindre(0.07, 0.07, 0.5, '#6B4223', 8);
      pieu.position.set(x, 0.2, z);
      scene.add(pieu);
    }
    renard.groupe.position.set(-2.55, 0.36, 1.0);
    renard.groupe.rotation.y = 0.35;
    const seau = o.cylindre(0.32, 0.24, 0.46, CHARTE.bleu);
    seau.position.set(-1.55, 0.59, 1.35);
    scene.add(seau);
    const POS_SEAU = new THREE.Vector3(-1.55, 1.0, 1.35);
    // quelques nénuphars
    for (const [x, z] of [[2.6, 1.4], [-0.2, 3.6], [3.0, 3.4]]) {
      const n = new THREE.Mesh(new THREE.CircleGeometry(0.28, 16), new THREE.MeshLambertMaterial({ color: '#2E8B57' }));
      n.rotation.x = -Math.PI / 2;
      n.position.set(x, 0.05, z);
      scene.add(n);
    }

    const eauTexture = decorEtang(api, eau);
    // ---------- le panneau de l'image, au-dessus de l'étang ; on le touche pour réentendre le mot
    const imgs = await o.images(Object.values(MOTS).map((m) => m[0]));
    const cadre = new THREE.Group();
    const fond = o.boite(2.5, 3.05, 0.12, CHARTE.orange);
    const image = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), imgs.moto);
    image.position.set(0, 0.32, 0.07);
    const mot = o.panneau('', { l: 2.2, h: 0.5, px: 100 });
    mot.position.set(0, -1.17, 0.07);
    cadre.add(fond, image, mot);
    cadre.position.set(0.85, 5.1, -0.6);
    scene.add(cadre);
    const poteau = o.boite(0.16, 3.7, 0.12, '#8a5a33');
    poteau.position.set(0.85, 1.85, -0.75);
    scene.add(poteau);

    // ---------- les poissons (objet officiel) et leurs étiquettes
    await api.chargerObjets(['poisson'], 0.85);
    const poissons = [0, 1, 2, 3].map(() => {
      const p = api.copie('poisson');
      p.rotation.y = Math.PI / 2;
      const etiquette = o.panneau('', { l: 1.05, h: 0.62, px: 150, fond: '#FFFFFF', bord: CHARTE.bleu });
      const zone=new THREE.Mesh(new THREE.BoxGeometry(1.04,1.95,.68),new THREE.MeshBasicMaterial({visible:false}));
      scene.add(p, etiquette,zone);
      return { p, etiquette,zone, x: 0, z: 2.6, actif: false, nage: true };
    });
    let nb = 3;
    const placer = (n) => {
      nb = n;
      const xs = n === 3 ? [-0.85, 0.55, 1.95] : [-1.25, -0.1, 1.05, 2.2];
      poissons.forEach((f, i) => {
        f.actif = i < n;
        f.p.visible = f.etiquette.visible = f.zone.visible = f.actif;
        f.x = xs[i] ?? 0;
        f.z = i % 2 ? 1.75 : 2.35;
        f.nage = true;
        f.p.position.set(f.x, 0.05, f.z);f.zone.position.set(f.x,.98,f.z);
        f.p.scale.setScalar(1);
      });
    };

    const p = partie(api, { total: MANCHES, seuils: [8, 5] });
    let courant = null;
    const ecouter = () => { if (courant) void p.dire(courant, { afficher: false, attendre: false }); };
    api.touchable(cadre, ecouter);
    const extra = [{ html: '🔊', classe: 'bleu', action: ecouter, touche: ' ' }];
    let correspondance = [];
    const selection = (idx) => { const i = correspondance.indexOf(idx); if (i >= 0 && poissons[idx].actif) p.choisir(i); };
    poissons.forEach((f,i)=>{api.touchable(f.p,()=>selection(i));api.touchable(f.etiquette,()=>selection(i));api.touchable(f.zone,()=>selection(i));});
    const points = () => correspondance.map(i => o.ecran(new THREE.Vector3(poissons[i].x, 1.05, poissons[i].z)));

    const pecher = async (f) => {
      f.nage = false;
      api.etinceler(f.p.position.clone().setY(0.8));
      await api.tween(f.p.position, { x: (f.x + POS_SEAU.x) / 2, y: 2.4 }, 0.35, 'sortie');
      await api.tween(f.p.position, { x: POS_SEAU.x, y: POS_SEAU.y, z: POS_SEAU.z }, 0.35, 'entreeSortie');
      await api.tween(f.p.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.2);
      f.p.visible = f.etiquette.visible = f.zone.visible = false;
      api.etinceler(POS_SEAU, CHARTE.vert);
    };
    const replonger = async (f) => {
      f.nage = false;
      await api.tween(f.p.position, { y: -0.5 }, 0.35, 'entreeSortie');
      await api.tween(f.p.position, { y: 0.05 }, 0.4, 'sortie');
      f.nage = true;
    };
    const montrer = (syl, avant = []) => mot.userData.ecrire([
      ...avant.map((s) => ({ t: s, fond: '#BFE5C9' })),
      ...(syl ? [{ t: syl }] : []),
    ]);

    const tirage = (pris) => api.melanger(Object.keys(MOTS).filter((m) => !pris.includes(m)));
    const deja = [];

    // manches 1 à 6 : la première syllabe
    const premiere = async (m) => {
      const [img, att, ...reste] = MOTS[m];
      const pool = api.melanger([...new Set([...Object.values(MOTS).map((x) => x[1]), ...LEURRES])]);
      const leurres = [];
      for (const s of pool) if (leurres.length < 2 && !proches(s, att) && !leurres.some((l) => proches(l, s))) leurres.push(s);
      const syl = api.melanger([att, ...leurres]);
      placer(syl.length);
      correspondance = syl.map((_,i)=>i);
      syl.forEach((s, i) => poissons[i].etiquette.userData.ecrire(s));
      image.material = imgs[img];
      montrer('');
      courant = m;
      hud.consigne(`Mot ${p.etat.manche + 1} / ${MANCHES} — sa première syllabe ?`);
      await p.dire(m);
      return p.demander({
        choix: syl.map((s) => ({ texte: s })), bon: syl.indexOf(att), points: points(), extra,
        quandBon: async (i) => {
          await pecher(poissons[i]);
          mot.userData.ecrire([{ t: att, fond: '#BFE5C9' }, { t: reste.join('-') }]);
          await p.dire(`${[att, ...reste].join('… ')} : ${m} !`);
        },
        quandFaux: async (i) => {
          await replonger(poissons[i]);
          await p.dire(`${majuscule(m)} commence par ${att}, pas par ${syl[i]}.`);
          await p.dire(m, { afficher: false });
        },
      });
    };

    // manches 7 à 10 : j'assemble les deux syllabes, dans l'ordre
    const assembler = async (m) => {
      const [img, a, b] = MOTS[m];
      const autres = api.melanger(DEUX.filter((x) => x !== m)).flatMap((x) => MOTS[x].slice(1));
      const leurres = [];
      for (const s of autres) if (leurres.length < 1 && ![a, b, ...leurres].some((l) => proches(l, s))) leurres.push(s);
      const syl = api.melanger([a, b, ...leurres]);
      placer(syl.length);
      syl.forEach((s, i) => poissons[i].etiquette.userData.ecrire(s));
      image.material = imgs[img];
      montrer('');
      courant = m;
      hud.consigne(`Mot ${p.etat.manche + 1} / ${MANCHES} — j'assemble les syllabes`);
      await p.dire(`J'assemble ! Touche les deux syllabes de ${m}, dans l'ordre.`);
      let erreurs = 0;
      for (const [k, cible] of [a, b].entries()) {
        correspondance = syl.map((_,i)=>i).filter(i=>poissons[i].actif);
        const options = correspondance.map(i=>syl[i]);
        hud.consigne(`Mot ${p.etat.manche+1} / ${MANCHES} — syllabe ${k+1} / 2`);
        window.__pecheStudio={phase:'assembler',restants: options.length,etape:k,options};
        erreurs += await p.demander({
          choix: options.map((s) => ({ texte: s })), bon: options.indexOf(cible), points: points(), extra,
          quandBon: async (i) => {
            const idx=correspondance[i];
            await pecher(poissons[idx]);
            poissons[idx].actif = false;
            montrer('', k ? [a, b] : [a]);
            await p.dire(k ? `${a}… ${b} : ${m} !` : `${a}…`);
          },
          quandFaux: async (i) => {
            await replonger(poissons[correspondance[i]]);
            await p.dire(k ? `Après ${a}, on entend ${b} : ${a}-${b}.` : `${majuscule(m)} commence par ${a}.`);
          },
        });
      }
      return erreurs;
    };

    placer(3);
    hud.consigne('La pêche aux syllabes');
    api.apres(0.2, async () => {
      await p.intro(`${IDEE} ${CONSIGNE}`);
      for (let n = 0; n < MANCHES; n++) {
        const m = n < PREMIERES ? tirage(deja)[0] : tirage(deja).find((x) => DEUX.includes(x));
        deja.push(m);
        p.compter(await (n < PREMIERES ? premiere(m) : assembler(m)));
        if (n === PREMIERES - 1) await p.dire('Bravo ! Maintenant, tu vas assembler les syllabes pour fabriquer le mot.');
      }
      p.finir((j) => `${j} mot${j > 1 ? 's' : ''} sur ${MANCHES} réussi${j > 1 ? 's' : ''} du premier coup. Un mot se découpe en syllabes : pour lire, on les assemble !`);
    });

    // les poissons nagent sur place et sautent hors de l'eau l'un après l'autre ; les étiquettes les suivent
    let t = 0;
    return (dt) => {
      t += dt;
      eauTexture.offset.x=(t*.025)%1;
      const saute = Math.floor(t / 1.3) % 4;
      const phase = (t % 1.3) / 1.3;
      poissons.forEach((f, i) => {
        if (f.nage && f.actif) {
          const saut = i === saute ? Math.sin(phase * Math.PI) * 0.7 : 0;
          f.p.position.y = 0.05 + saut + Math.sin(t * 2 + i) * 0.04;
          f.p.rotation.z = i === saute ? (0.5 - phase) * 0.8 : 0;
        }
        f.etiquette.position.set(f.p.position.x, f.p.position.y + 1.0, f.p.position.z);
      });
    };
  },
};
