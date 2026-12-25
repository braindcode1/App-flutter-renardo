// Jeu — Le collier des accords (CE2, ouvert par l'activité 113 « Les accords dans le groupe nominal »).
// Une image est montrée une fois (singulier) ou trois fois (pluriel). Le début du groupe nominal est déjà enfilé ;
// l'enfant complète la chaîne perle par perle (perle : objet officiel « bille ») en choisissant la bonne forme.
// Erreur : la perle rebondit et Renardeau dit la règle en une phrase. À la fin, la chaîne s'illumine et la voix lit
// le groupe. Mots écrits en code ; images /images/fr-<nom>.webp ; le fil et la table sont dessinés en code.
import { decorCollier } from '../decor-langues-studio.js';
import { CHARTE, outils, partie, rebondir, majuscule } from './francais.js';

const IDEE = 'Dans le groupe nominal, le déterminant, le nom et l\'adjectif s\'accordent ensemble : c\'est la chaîne d\'accords.';
const CONSIGNE = 'Regarde combien il y en a, puis enfile les bonnes perles pour écrire le groupe nominal !';

const eau = 'Après -eau, le pluriel prend un x.';
// image, combien (1 ou 3), mots : texte déjà enfilé, ou [bonne forme, formes proposées, règle dite après une erreur]
const GROUPES = [
  ['cheval', 3, ['des', ['chevaux', ['cheval', 'chevals', 'chevaux'], 'Un cheval, des chevaux : -al devient -aux.'],
    ['joyeux', ['joyeux', 'joyeuse', 'joyeuses'], 'Des chevaux, c\'est masculin pluriel : joyeux garde son x, sans e.']]],
  ['oiseau', 3, ['des', ['oiseaux', ['oiseaus', 'oiseaux'], `Un oiseau, des oiseaux. ${eau}`],
    ['bleus', ['bleu', 'bleus'], 'Des oiseaux, c\'est le pluriel : l\'adjectif prend un s, bleus.']]],
  ['ballon', 1, ['un', 'ballon', ['rond', ['rond', 'ronde'], 'Un ballon, c\'est masculin : rond, sans e.']]],
  ['balle', 1, ['une', 'balle', ['ronde', ['rond', 'ronde'], 'Une balle, c\'est féminin : on ajoute un e, ronde.']]],
  ['ballon', 3, ['des', ['ballons', ['ballon', 'ballons'], 'Il y a plusieurs ballons : on ajoute un s.'],
    ['ronds', ['rond', 'ronds', 'rondes'], 'Des ballons, c\'est masculin pluriel : ronds, avec un s et sans e.']]],
  ['velo', 3, ['de', ['jolis', ['joli', 'jolis'], 'De jolis vélos : au pluriel, l\'adjectif prend un s, lui aussi.'],
    ['vélos', ['vélo', 'vélos'], 'Il y a plusieurs vélos : on ajoute un s.']]],
  ['olive', 3, ['des', ['olives', ['olive', 'olives'], 'Une olive, des olives : au pluriel, on ajoute un s.']]],
  ['pomme', 3, ['des', ['pommes', ['pomme', 'pommes'], 'Une pomme, des pommes : au pluriel, on ajoute un s.'],
    ['rouges', ['rouge', 'rouges'], 'Des pommes rouges : au pluriel, l\'adjectif prend un s, lui aussi.']]],
  ['gateau', 3, ['des', ['gâteaux', ['gâteaus', 'gâteaux'], `Un gâteau, des gâteaux. ${eau}`]]],
  ['bocal', 3, ['des', ['bocaux', ['bocals', 'bocaux'], 'Un bocal, des bocaux : -al devient -aux.']]],
  ['lapin', 3, ['trois', ['lapins', ['lapin', 'lapins'], 'Trois lapins : il y en a plusieurs, on ajoute un s, même si on ne l\'entend pas.']]],
  ['chat', 1, ['un', ['petit', ['petit', 'petits', 'petites'], 'Un chat, c\'est masculin singulier : petit, sans e ni s.'], 'chat']],
  ['chat', 3, ['les', ['petits', ['petit', 'petits', 'petites'], 'Les chats, c\'est masculin pluriel : petits, avec un s.'],
    ['chats', ['chat', 'chats'], 'Il y a plusieurs chats : on ajoute un s.']]],
];
const MANCHES = 8;
const COULEURS = [CHARTE.orange, CHARTE.violet, CHARTE.vert];
const BOUTONS = ['', 'violet', 'vert'];

export default {
  id: 'collier-accords',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    const o = await outils(api);
    scene.fog = null;
    scene.background = new THREE.Color('#F6E7CF');
    api.cadrer({ debout: [[0, 4.9, 8.6], [0, 3.55, 0]], couche: [[0, 4.6, 11], [0, 3.4, 0]] });

    // ---------- l'atelier : plancher, mur, établi avec quelques perles en vrac
    o.sol(40, 40, '#C99A62');
    const mur = o.boite(30, 12, 0.1, '#F1DDBA');
    mur.position.set(0, 6, -2.2);
    scene.add(mur);
    decorCollier(api);
    const etabli = o.boite(3.0, 0.14, 1.1, '#A06A38');
    etabli.position.set(1.15, 1.0, 0.2);
    scene.add(etabli);
    for (const x of [-0.25, 2.55]) {
      const pied = o.boite(0.14, 0.95, 0.9, '#6B4223');
      pied.position.set(x, 0.47, 0.2);
      scene.add(pied);
    }
    await api.chargerObjets(['bille'], 0.56);
    for (const [x, z] of [[0.3, 0.0], [0.6, 0.4], [1.9, 0.1], [1.5, 0.5], [2.2, 0.45]]) {
      const b = api.copie('bille');
      b.scale.setScalar(0.6);
      b.position.set(x, 1.07, z);
      scene.add(b);
    }
    renard.groupe.position.set(-1.55, 0, 0.5);
    renard.groupe.rotation.y = 0.25;

    // ---------- le fil du collier, tendu entre deux crochets
    const Y_FIL = 3.55, Y_IMG = 5.35;
    const fil = o.cylindre(0.025, 0.025, 5.2, CHARTE.encre, 8);
    fil.rotation.z = Math.PI / 2;
    fil.position.set(0, Y_FIL, 0);
    scene.add(fil);
    for (const x of [-2.6, 2.6]) {
      const crochet = o.cylindre(0.09, 0.09, 0.3, '#8a5a33', 10);
      crochet.position.set(x, Y_FIL, 0);
      scene.add(crochet);
    }

    // ---------- le panneau des images : une seule, ou trois côte à côte
    const imgs = await o.images([...new Set(GROUPES.map((g) => g[0]))]);
    const cadre = o.boite(4.75, 1.72, 0.1, CHARTE.bleu);
    cadre.castShadow = false;
    cadre.position.set(0, Y_IMG, -0.4);
    scene.add(cadre);
    const vignettes = [0, 1, 2].map(() => {
      const v = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 1.48), imgs.cheval);
      v.position.set(0, Y_IMG, -0.33);
      scene.add(v);
      return v;
    });
    const montrer = (img, n) => vignettes.forEach((v, i) => {
      v.material = imgs[img];
      v.visible = i < n;
      v.position.x = n === 1 ? 0 : (i - 1) * 1.54;
    });

    // ---------- les perles et leurs étiquettes
    const perles = [0, 1, 2].map((i) => {
      const b = api.copie('bille');
      const halo = new THREE.Mesh(new THREE.SphereGeometry(0.44, 20, 14), new THREE.MeshBasicMaterial({ color: CHARTE.or, transparent: true, opacity: 0.45 }));
      halo.position.y = 0.28;
      halo.visible = false;
      b.add(halo);
      const etiquette = o.panneau('', { l: 1.5, h: 0.74, px: 170, fond: '#FFFFFF', bord: COULEURS[i] });
      const role=o.panneau('',{l:1.48,h:.42,px:108,marge:.025,rayon:.09,fond:'#FFF1D1'});
      scene.add(b, etiquette,role);
      return { b, halo, etiquette, role,x: 0 };
    });
    const placer = (n,img) => {
      const roles=n===2?['Déterminant','Nom']:['Déterminant',...(['velo','chat'].includes(img)?['Adjectif','Nom']:['Nom','Adjectif'])];
      const xs = n === 3 ? [-1.58, 0, 1.58] : [-0.85, 0.85];
      perles.forEach((q, i) => {
        q.x = xs[i] ?? 0;
        q.b.visible = false;
        q.halo.visible = false;
        q.etiquette.visible = q.role.visible = i < n;
        q.role.position.set(q.x,Y_FIL-1.48,.05);q.role.userData.ecrire(roles[i]||'');
        q.etiquette.position.set(q.x, Y_FIL - 0.86, 0.05);
        q.etiquette.userData.ecrire('?', { encre: '#9AA3B2' });
        q.b.position.set(q.x, Y_FIL - 0.28, 0);
        q.b.userData.y = Y_FIL - 0.28;
      });
    };
    const enfiler = async (p, mot, glisser) => {
      p.b.visible = true;
      if (glisser) {
        p.b.position.x = 2.6;
        await api.tween(p.b.position, { x: p.x }, 0.45, 'sortie');
      }
      p.halo.visible = true;
      p.etiquette.userData.ecrire(mot, { encre: CHARTE.encre });
    };

    const p = partie(api, { total: MANCHES, seuils: [7, 4] });
    const tirage = api.melanger([...api.melanger(GROUPES.filter(g=>g[1]===1)).slice(0,3),...api.melanger(GROUPES.filter(g=>g[1]>1)).slice(0,5)]);

    hud.consigne('Le collier des accords');
    api.apres(0.2, async () => {
      await p.intro(`${IDEE} ${CONSIGNE}`);
      for (const [n, [img, combien, mots]] of tirage.entries()) {
        montrer(img, combien);
        placer(mots.length,img);
        hud.consigne(`Groupe ${n + 1} / ${MANCHES} — ${combien === 1 ? 'un seul' : 'plusieurs'}`);
        let erreurs = 0, commence = false;
        for (const [i, m] of mots.entries()) {
          const perle = perles[i];
          if (typeof m === 'string') { await enfiler(perle, m, commence); continue; }
          if (!commence) { commence = true; await p.dire(combien === 1 ? 'Il y en a un seul. Choisis la bonne perle !' : 'Il y en a plusieurs. Choisis la bonne perle !'); }
          const [ok, formes, regle] = m;
          hud.consigne(`Groupe ${n+1}/${MANCHES} · ${combien===1?'singulier':'pluriel'} · perle ${i+1}/${mots.length}`);
          perle.etiquette.userData.ecrire('?', { encre: COULEURS[i] });
          hud.question(null);
          erreurs += await p.demander({
            choix: formes.map((f) => ({ texte: f, classe: BOUTONS[i] })), bon: formes.indexOf(ok),
            quandBon: async () => {
              await enfiler(perle, ok, true);
              api.etinceler(perle.b.position.clone().setY(Y_FIL));
            },
            quandFaux: async (k) => {
              perle.etiquette.userData.ecrire(formes[k], { encre: CHARTE.rouge });
              perle.b.visible = true;
              await rebondir(api, perle.b, 0.6);
              perle.b.visible = false;
              perle.etiquette.userData.ecrire('?', { encre: COULEURS[i] });
              await p.dire(regle);
            },
          });
        }
        // la chaîne s'illumine du déterminant au dernier mot, puis la voix lit le groupe
        const texte = mots.map((m) => (typeof m === 'string' ? m : m[0])).join(' ');
        for (const perle of perles.slice(0, mots.length)) {
          await api.tween(perle.b.scale, { x: 1.35, y: 1.35, z: 1.35 }, 0.15, 'sortie');
          await api.tween(perle.b.scale, { x: 1, y: 1, z: 1 }, 0.15, 'rebond');
        }
        await p.dire(`${majuscule(texte)} !`);
        p.compter(erreurs);
      }
      p.finir((j) => `${j} groupe${j > 1 ? 's' : ''} sur ${MANCHES} sans erreur. Le déterminant, le nom et l'adjectif s'accordent ensemble !`);
    });

    let t = 0;
    return (dt) => {
      t += dt;
      perles.forEach((q, i) => { q.halo.material.opacity = 0.3 + Math.sin(t * 3 + i) * 0.12; });
    };
  },
};
