import { niveau, direEs, boutonEcoute, APRES } from '../langues.js';
import { matiere, solPrairie, eclairage, pastille } from './decor-studio-store.js';
// jeux/numeros-estrellas.js
// Jeu — Los números : les nombres de 1 à 10 en espagnol (après la leçon 179 « Les nombres de 1 à 10 »).
// Le mot espagnol est écrit au tableau (« tres »), avec sa prononciation à la française (« tréss »).
// Renardeau la lit : sa voix est française, donc il lit la prononciation et pas le mot espagnol.
// L'enfant touche le tas qui a autant d'étoiles. Les étoiles sont rangées comme un cadre à dix cases :
// cinq en haut, cinq en bas. Huit manches, pas de chrono, pas de vies. Une erreur est toujours expliquée.
// Les étoiles sont l'objet officiel « etoile ». Les panneaux, le mur et le tableau sont des formes simples.
const NOMBRES = [
  { n: 1, mot: 'uno', dit: 'ou-no' },
  { n: 2, mot: 'dos', dit: 'doss' },
  { n: 3, mot: 'tres', dit: 'tréss' },
  { n: 4, mot: 'cuatro', dit: 'kwa-tro' },
  { n: 5, mot: 'cinco', dit: 'sinn-ko' },
  { n: 6, mot: 'seis', dit: 'sé-ïss' },
  { n: 7, mot: 'siete', dit: 'si-é-té' },
  { n: 8, mot: 'ocho', dit: 'o-tcho' },
  { n: 9, mot: 'nueve', dit: 'nou-é-vé' },
  { n: 10, mot: 'diez', dit: 'di-èss' },
];
const MANCHES = 8;
const IDEE_ECRITE = 'En espagnol, on compte : uno, dos, tres, cuatro, cinco, seis, siete, ocho, nueve, diez.';
const IDEE_DITE = 'Los números ! En espagnol, on compte comme ça : ou-no, doss, tréss, kwa-tro, sinn-ko, sé-ïss, si-é-té, o-tcho, nou-é-vé, di-èss. Lis le mot au tableau, puis touche le tas qui a autant d\'étoiles.';
const CLE = '__numeros-estrellas';

export default {
  id: 'numeros-estrellas',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.foret(false);
    solPrairie(api,'#8CA67C');eclairage(api,{ciel:'#E6F0F6',sol:'#B6BD90',soleil:'#FFF0D7',amb:1.04,key:1.55});
    api.cadrer({ debout: [[0, 5.85, 11], [0, 5.85, 0]], couche: [[0, 5.0, 13.5], [0, 5.0, 0]] });
    await api.chargerObjets(['etoile'], 0.78);

    // L'étoile doit faire face à la caméra.
    // Le côté le plus mince du modèle doit se trouver selon l'axe z.
    const ref = api.copie('etoile');
    const t = new THREE.Box3().setFromObject(ref).getSize(new THREE.Vector3());
    const hEt = t.y;
    const mini = Math.min(t.x, t.y, t.z);
    const orient = mini === t.y ? [Math.PI / 2, 0, 0] : mini === t.x ? [0, Math.PI / 2, 0] : [0, 0, 0];
    const lambert = (c) => new THREE.MeshStandardMaterial({ color:c,roughness:.78 });

    // Le grand mur vert sapin porte les trois panneaux.
    const mur = new THREE.Mesh(new THREE.BoxGeometry(5.7, 7.9, 0.2), matiere(THREE,'#1F5B45','bois',[8,9],.78));
    mur.position.set(0, 5.75, -0.3);
    mur.receiveShadow = true;
    scene.add(mur);
    for (const x of [-2.4, 2.4]) {
      const pied = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 1.9, 10), lambert('#8a5a33'));
      pied.position.set(x, 0.95, -0.3);
      scene.add(pied);
    }

    // Trois panneaux. Chacun montre un tas d'étoiles, rangé en cadre de dix cases.
    const caseX = (i) => ((i % 5) - 2) * 0.95;
    const caseY = (i) => (i < 5 ? 0.48 : -0.48);
    const COULEURS = ['#E8731A', '#2864B7', '#7754BC'];
    const rangees = [8.25, 5.8, 3.35].map((y, k) => {
      const g = new THREE.Group();
      g.position.set(0, y, 0);
      const bordMat=matiere(THREE,'#FFFFFF','bois',[5,2],.79);bordMat.color.set(COULEURS[k]);
      const bord = new THREE.Mesh(new THREE.BoxGeometry(5.35, 2.3, 0.1), bordMat);
      bord.position.z = -0.02;
      const panMat=matiere(THREE,'#FFFFFF','tissu',[5,2],.9);panMat.color.set('#FFF8EC');
      const pan = new THREE.Mesh(new THREE.BoxGeometry(5.1, 2.05, 0.14), panMat);
      pan.position.z = 0.04;
      pan.receiveShadow = true;
      g.add(bord, pan);
      const rond = new THREE.CircleGeometry(0.36, 24);
      const rondMat = matiere(THREE,'#EADFC8','pierre',[2,2],.9);
      for (let i = 0; i < 10; i++) {
        const c = new THREE.Mesh(rond, rondMat);
        c.position.set(caseX(i), caseY(i), 0.115);
        c.receiveShadow = true;
        g.add(c);
      }
      // Ligne médiane en laiton : deux rangées de cinq clairement séparées.
      const ligne=new THREE.Mesh(new THREE.BoxGeometry(4.55,.026,.015),lambert('#C6A877'));ligne.position.set(0,0,.13);g.add(ligne);
      scene.add(g);
      api.touchable(g, () => choisir(k));
      return { g, y, couleur: COULEURS[k], bordMat, panMat, etoiles: [], n: 0 };
    });

    /** Remplace le tas d'un panneau par `n` étoiles, qui apparaissent une à une. */
    const poserTas = (r, n) => {
      for (const h of r.etoiles) r.g.remove(h);
      r.etoiles = [];
      r.n = n;
      for (let i = 0; i < n; i++) {
        const e = api.copie('etoile');
        e.position.y = -hEt / 2;
        const w = new THREE.Group();
        w.rotation.set(...orient);
        w.add(e);
        const h = new THREE.Group();
        h.add(w);
        h.position.set(caseX(i), caseY(i), 0.34);
        h.scale.setScalar(0.01);
        r.g.add(h);
        r.etoiles.push(h);
        api.apres(i * 0.06, () => api.tween(h.scale, { x: 1, y: 1, z: 1 }, 0.4, 'rebond'));
      }
    };

    /** Les étoiles d'un tas sautent l'une après l'autre, comme si on les comptait. */
    const compter = (r) => {
      r.etoiles.forEach((h, i) => api.apres(i * 0.16, () =>
        api.tween(h.scale, { x: 1.35, y: 1.35, z: 1.35 }, 0.12, 'sortie').then(() => api.tween(h.scale, { x: 1, y: 1, z: 1 }, 0.25, 'rebond'))));
    };

    // Le petit tableau : il montre le mot espagnol et sa prononciation.
    const toile = document.createElement('canvas');
    toile.width = 512;
    toile.height = 352;
    const ctx = toile.getContext('2d');
    const tex = new THREE.CanvasTexture(toile);
    tex.colorSpace = THREE.SRGBColorSpace;
    const ecrire = (mot, aide = '') => {
      ctx.fillStyle = '#1F5B45';
      ctx.fillRect(0, 0, 512, 352);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#FFF8EC';
      let f = 150;
      ctx.font = `bold ${f}px sans-serif`;
      while (ctx.measureText(mot).width > 470 && f > 40) { f -= 6; ctx.font = `bold ${f}px sans-serif`; }
      ctx.fillText(mot, 256, aide ? 145 : 176);
      if (aide) {
        ctx.fillStyle = '#F2B33D';
        let a = 56;
        ctx.font = `bold ${a}px sans-serif`;
        while (ctx.measureText(aide).width > 480 && a > 24) { a -= 4; ctx.font = `bold ${a}px sans-serif`; }
        ctx.fillText(aide, 256, 285);
      }
      tex.needsUpdate = true;
    };
    const cadre = new THREE.Mesh(new THREE.BoxGeometry(2.05, 1.45, 0.08), lambert('#8a5a33'));
    cadre.position.set(1.6, 1.05, 0.85);
    cadre.castShadow = true;
    const tableau = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.3), new THREE.MeshBasicMaterial({ map: tex }));
    tableau.position.set(1.6, 1.05, 0.9);
    scene.add(cadre, tableau);
    for (const x of [1.0, 2.2]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.34, 8), lambert('#8a5a33'));
      p.position.set(x, 0.17, 0.85);
      scene.add(p);
    }

    renard.groupe.position.set(-1.3, 0, 0.8);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    api.boutons([]);

    // CP : de 1 à 5 et deux tas ; CE1 : tas bien différents ; CM1 : nombres voisins ; CM2 : on écoute sans lire ;
    // 6e : une manche sur deux, une petite addition dite en espagnol.
    const niv = niveau(api), NT = niv === 1 ? 2 : 3, sansLire = niv >= 5;
    rangees.forEach((r, k) => { r.g.visible = k < NT; });
    const somme = (m) => { const n = tirage[m].n; return niv === 6 && m % 2 === 1 && n > 1 ? [NOMBRES[Math.floor(n / 2) - 1], NOMBRES[Math.ceil(n / 2) - 1]] : null; };
    const direNombre = () => {
      const s = somme(manche);
      if (!s) { direEs(api, tirage[manche].mot); return; }
      const tour = manche;
      direEs(api, s[0].mot);
      api.apres(1.5, () => { if (ouvert && manche === tour) direEs(api, s[1].mot); });
    };
    // Toujours rencontrer les bornes 1 et 10 ; six autres nombres différents par partie.
    const tirage=niv === 1 ? [...api.melanger(NOMBRES.slice(0, 5)), ...api.melanger(NOMBRES.slice(0, 5)).slice(0, 3)] : api.melanger([NOMBRES[0],NOMBRES[9],...api.melanger(NOMBRES.slice(1,9)).slice(0,MANCHES-2)]);
    let manche = -1, juste = 0, ouvert = false, bon = -1, temps = 0;

    const reDire = () => {
      if (!ouvert) return;
      direNombre();
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
    };
    api.touchable(renard.groupe, reDire);
    api.touchable(tableau, reDire);

    const exposer = () => {
      window[CLE] = {
        ouvert, bon, manche, total: MANCHES, nombre:tirage[manche]?.n??0,
        points: rangees.slice(0, NT).map((r) => {
          const v = new THREE.Vector3(0, r.y, 0.1).project(camera);
          return [Math.round((v.x + 1) / 2 * innerWidth), Math.round((1 - v.y) / 2 * innerHeight)];
        }),
      };
    };

    const finir = () => {
      api.boutons([]);
      hud.question(null);
      hud.consigne('');
      ecrire('¡Bravo!', 'uno → diez');
      api.jouer(juste >= 5 ? 'Victory_Cheer' : 'Motivational_Cheer');
      const s = juste > 1 ? 's' : '';
      api.dire(`Tu as trouvé ${juste} nombre${s} sur ${MANCHES}. En espagnol, tu sais compter de ou-no à di-èss !`);
      api.terminer(juste >= 7 ? 3 : juste >= 5 ? 2 : 1, `${juste} bonne${s} réponse${s} sur ${MANCHES}. Tu sais compter de uno à diez en espagnol !`);
    };

    const nouvelle = () => {
      manche++;
      exposer();
      if (manche >= MANCHES) return finir();
      const q = tirage[manche];
      // On met deux autres tas proches du bon nombre : il faut vraiment compter.
      const autres = api.melanger(NOMBRES.filter((x) => { const e = Math.abs(x.n - q.n); return niv === 1 ? e > 0 && x.n <= 5 : niv === 2 ? e >= 2 : e > 0 && e <= (niv >= 4 ? 2 : 3); })).slice(0, NT - 1);
      const choix = api.melanger([q, ...autres]);
      rangees.forEach((r, k) => {
        if (k >= NT) return;
        r.panMat.color.set('#FFF8EC');
        r.bordMat.color.set(r.couleur);
        poserTas(r, choix[k].n);
      });
      bon = choix.indexOf(q);
      const s = somme(manche);
      ecrire(s ? s.map((x) => x.mot).join(' + ') : sansLire ? '🔊 ¿ ?' : q.mot, s ? '= ?' : sansLire ? 'écoute bien' : niv >= 3 ? '' : `on dit : ${q.dit}`);
      api.boutons(boutonEcoute(reDire));
      api.tween(tableau.scale, { x: 1.12, y: 1.12 }, 0.15, 'sortie').then(() => api.tween(tableau.scale, { x: 1, y: 1 }, 0.35, 'rebond'));
      hud.question(null);
      hud.consigne(`Manche ${manche + 1} / ${MANCHES} — ${s ? 'compte en espagnol' : sansLire ? 'écoute le nombre' : `« ${q.mot} »`} : touche le bon tas`);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.apres(0.8, () => { ouvert = true; exposer(); direNombre(); });
    };

    const choisir = (k) => {
      if (!ouvert || k < 0 || k >= NT) return;
      ouvert = false;
      exposer();
      const q = tirage[manche];
      const r = rangees[bon];
      ecrire(q.mot, `= ${q.n}`);
      direEs(api, q.mot, APRES);
      hud.temps((manche + 1) / MANCHES);
      r.bordMat.color.set('#F2B33D');
      api.tween(r.g.position, { z: 0.45 }, 0.2, 'sortie').then(() => api.tween(r.g.position, { z: 0 }, 0.45, 'rebond'));
      compter(r);
      if (k === bon) {
        hud.score(++juste);
        api.etinceler(new THREE.Vector3(0, r.y + 0.6, 0.8));
        hud.bandeau('¡Muy bien!', '#2E8B57', 1100);
        hud.question(`« ${q.mot} », c'est ${q.n}.`);
        api.dire(`Bravo ! ${q.dit}, c'est ${q.n}.`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        api.apres(4.5, nouvelle);
      } else {
        const faux = rangees[k];
        faux.panMat.color.set('#EDB6AA');
        api.tween(faux.g.rotation, { z: 0.04 }, 0.1, 'sortie').then(() => api.tween(faux.g.rotation, { z: 0 }, 0.5, 'elastique'));
        const s = faux.n > 1 ? 's' : '';
        hud.bandeau(`C'était ${q.n} étoile${q.n > 1 ? 's' : ''}`, '#C0392B', 2200);
        hud.question(`Ce tas a ${faux.n} étoile${s}. « ${q.mot} », c'est ${q.n} : regarde le tas qui brille.`);
        api.dire(`Pas tout à fait : ce tas a ${faux.n} étoile${s}. ${q.dit}, c'est ${q.n}. Regarde le tas qui brille.`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        api.apres(6.5, nouvelle);
      }
    };

    // Présentation : le tableau dit bonjour, les trois panneaux montrent uno, dos et tres.
    hud.consigne('Lis le mot, puis touche le bon tas. Touche Riko pour réécouter.');
    hud.question(IDEE_ECRITE);
    hud.temps(0);
    hud.score(0);
    ecrire('¡Hola!', 'uno, dos, tres…');
    rangees.forEach((r, k) => { if (k < NT) poserTas(r, k + 1); });
    ['uno', 'dos', 'tres'].slice(0, NT).forEach((mot, k) => direEs(api, mot, 4 + k * 1.3));
    exposer();
    api.dire(IDEE_DITE);
    api.apres(9, nouvelle);

    return (dt) => {
      temps += dt;
      // Les étoiles se balancent un peu, sans se retourner, pour rester faciles à compter.
      for (const r of rangees) r.etoiles.forEach((h, i) => { h.rotation.y = Math.sin(temps * 1.6 + i * 0.7) * 0.3; });
    };
  },
};
